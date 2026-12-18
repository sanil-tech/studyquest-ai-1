import assert from "node:assert/strict";
import {test} from "node:test";
import {mkdtemp,rm,writeFile,access} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFile} from "node:child_process";
import {setTimeout as delay} from "node:timers/promises";
import {openLab,prepareOffline,fetchRows} from "./fixtures/studyquest/onboarding-progress-lab.mjs";
const path=fileURLToPath(new URL("./fixtures/studyquest/onboarding-progress-worker.mjs",import.meta.url));
const scope={app:"qa-studyquest",env:"test",pupil:"synthetic-a",lesson:"bentuk-3d",version:"candidate-v1",kind:"verified-progress"};
const fixture=async t=>{
 const dir=await mkdtemp(join(tmpdir(),"studyquest-onboarding-"));
 const j=join(dir,"journal.sqlite"),p=join(dir,"progress.sqlite");
 const db=openLab(j,p);
 t.after(async()=>{db.close();await rm(dir,{recursive:true,force:true});});
 const worker=(s=scope,fault="",flag="",start="")=>new Promise(resolve=>{
  execFile(process.execPath,[path,j,p,JSON.stringify(s),fault,flag,start],{timeout:14000},(e,stdout)=>resolve({code:e?.code??0,result:stdout.trim()?JSON.parse(stdout):null}));
 });
 return {dir,db,worker};
};
test("eight OS processes observe absent state simultaneously; exactly one canonical write",async t=>{
 const {dir,db,worker}=await fixture(t); const start=join(dir,"go");
 const paths=Array.from({length:8},(_,i)=>join(dir,"ready-"+i));
 const children=paths.map(flag=>worker(scope,"",flag,start));
 async function waitflag(flag){const until=Date.now()+7000;while(Date.now()<until){
  if(await access(flag).then(()=>true,()=>false))return;await delay(20);
 }throw Error("Worker did not reach race barrier");}
 await Promise.all(paths.map(waitflag));await writeFile(start,"go");
 const out=await Promise.all(children);
 assert.equal(out.filter(x=>x.code===0).length,8);
 const [row]=fetchRows(db.progress,scope);
 assert.equal(fetchRows(db.progress,scope).length,1);
 assert.equal(out.filter(x=>x.result.state==="ready").every(x=>x.result.recordId===row.id),true);
 assert.equal((await worker()).result.recordId,row.id);
 assert.equal(db.claims.prepare("SELECT COUNT(*) n FROM claim").get().n,1);
 assert.equal(row.reward_state,null);
});
test("real worker exits before claim: retry writes once",async t=>{
 const {worker,db}=await fixture(t);
 assert.equal((await worker(scope,"crash-before-claim")).code,84);
 assert.equal((await worker()).result.state,"ready");
 assert.equal(fetchRows(db.progress,scope).length,1);
});
test("real worker exits after durable claim and before create: retries never create",async t=>{
 const {worker,db}=await fixture(t);
 assert.equal((await worker(scope,"crash-after-claim")).code,85);
 const out=await Promise.all([worker(),worker(),worker()]);
 assert.equal(out.every(x=>x.result.state==="needs_review"),true);
 assert.equal(fetchRows(db.progress,scope).length,0);
});
test("real worker exits after commit before acknowledgment: retries reconcile one existing row",async t=>{
 const {worker,db}=await fixture(t);
 assert.equal((await worker(scope,"crash-after-create")).code,86);
 const out=await Promise.all([worker(),worker(),worker()]);
 assert.equal(out.every(x=>x.result.state==="ready"),true);
 assert.equal(fetchRows(db.progress,scope).length,1);
 assert.equal(new Set(out.map(x=>x.result.recordId)).size,1);
});
test("ambiguity may resolve with a late write but never schedules a second create",async t=>{
 const {worker,db}=await fixture(t);
 assert.equal((await worker(scope,"absent-after-timeout")).result.state,"needs_review");
 assert.equal((await worker()).result.state,"needs_review");
 db.progress.prepare("INSERT INTO progress VALUES(?,?,?,?,?,?,?,NULL)").run("confirmed-late",scope.app,scope.env,scope.pupil,scope.lesson,scope.version,scope.kind);
 assert.equal((await worker()).result.recordId,"confirmed-late");
 assert.equal(fetchRows(db.progress,scope).length,1);
});
test("future pupil and next published lesson reuse one dispatcher without touching existing progress",async t=>{
 const {worker,db}=await fixture(t);
 const existing=await worker();const ptr=existing.result.recordId;
 const next={...scope,lesson:"next-approved-mission"};
 const other={...scope,pupil:"synthetic-b"};
 assert.equal((await worker(next)).result.state,"ready");
 assert.equal((await worker(other)).result.state,"ready");
 assert.equal((await worker()).result.recordId,ptr);
 assert.equal(db.progress.prepare("SELECT COUNT(*) n FROM progress").get().n,3);
});
test("invalid environment, inactive account, higher year, draft and stale version fail closed",async t=>{
 const {worker,db}=await fixture(t);
 assert.equal((await worker({...scope,env:"production"})).result.state,"denied");
 for(const options of [{stage:"draft"},{active:false},{year:2},{enabled:false}])
  assert.equal((await prepareOffline(db,scope,options)).state,"denied");
 assert.equal((await worker()).result.state,"ready");
 assert.equal((await worker({...scope,version:"candidate-v2"})).result.state,"needs_review");
 assert.equal(fetchRows(db.progress,scope).length,1);
});
test("duplicate or conflicting canonical rows block access and no extra row is written",async t=>{
 const {worker,db}=await fixture(t);
 await worker();
 db.progress.prepare("INSERT INTO progress VALUES(?,?,?,?,?,?,?,NULL)").run("duplicate",scope.app,scope.env,scope.pupil,scope.lesson,scope.version,scope.kind);
 assert.equal((await worker()).result.state,"needs_review");
 assert.equal(fetchRows(db.progress,scope).length,2);
});
test("competing revisions of the same lesson share the slot and never create two records",async t=>{
 const {dir,db,worker}=await fixture(t);const gate=join(dir,"go-revision");
 const flags=[join(dir,"version-a"),join(dir,"version-b")];const newScope={...scope,version:"candidate-v2"};
 const children=[worker(scope,"",flags[0],gate),worker(newScope,"",flags[1],gate)];
 for(const f of flags){
  const until=Date.now()+7000;let seen=false;while(Date.now()<until){
   if(await access(f).then(()=>true,()=>false)){seen=true;break;}await delay(20);
  }assert.equal(seen,true);
 }
 await writeFile(gate,"go");
 const out=await Promise.all(children);
 assert.equal(fetchRows(db.progress,scope).length,1);
 assert.equal(out.filter(x=>x.result.state==="ready").length,1);
 assert.equal(out.filter(x=>x.result.state==="needs_review").length,1);
});
