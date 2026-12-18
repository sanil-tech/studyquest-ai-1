import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import { decideFamilyReward, familyTransactions } from "../base44/shared/familyRewards.mjs";
import { latestParentActivity } from "../base44/shared/latestParentActivity.mjs";

const fixtureSecret = "qa-only-memory-secret";
globalThis.Deno = { env: { get: key => key === "CHILD_SESSION_SECRET" ? fixtureSecret : undefined } };
const sessionBuild = await build({entryPoints:["base44/shared/authGuard.ts"], platform:"node", format:"esm", bundle:true, write:false});
const { signChildSessionToken } = await import("data:text/javascript;base64," + Buffer.from(sessionBuild.outputFiles[0].contents).toString("base64"));
const bundled = await build({
  entryPoints:["base44/functions/familyPortal/entry.ts"], platform:"node", format:"esm", bundle:true, write:false,
  plugins:[{name:"mock-base44", setup(b){
    b.onResolve({ filter:/^npm:@base44\/sdk/ },() => ({ path:"fixture-client",namespace:"qa" }));
    b.onLoad({ filter:/.*/,namespace:"qa" },() => ({ contents:"export const createClientFromRequest = req => globalThis.fixtureClient(req);" }));
  }}],
});
const { default: handler } = await import("data:text/javascript;base64," + Buffer.from(bundled.outputFiles[0].contents).toString("base64"));

function fixture() {
  let s=0;
  const records={
    User:[{id:"parent"},{id:"outsider"},{id:"child",app_role:"student",linked_parent_id:"parent",nickname:"Aina",is_active:true}],
    ParentChildRelationship:[{id:"link",parent_id:"parent",child_id:"child",status:"active"}],
    Wallet:[{id:"w",student_id:"child",balance:15}],
    RewardRequest:[], Notification:[],
    Reward:[{id:"r1",parent_id:"parent",student_id:"child",title:"Melukis bersama",coin_cost:5,status:"active"},
      {id:"r2",parent_id:"parent",student_id:"child",title:"Masa membaca",coin_cost:5,status:"active"},
      {id:"hidden",parent_id:"parent",student_id:"child",title:"Rahsia",coin_cost:12,status:"inactive"}],
  };
  let interrupt=false;
  const matches = (r, query) => Object.entries(query).every(([k,v]) => {
    if (v === null) return r[k] == null;
    if (v?.$exists !== undefined) return (r[k] !== undefined) === v.$exists;
    if (v?.$in) return v.$in.includes(r[k]);
    return r[k] === v;
  });
  const db=Object.fromEntries(Object.entries(records).map(([name,rows])=>[name,{
    async filter(q,_sort,max=100){return structuredClone(rows.filter(r=>matches(r,q)).slice(0,max));},
    async get(id){return structuredClone(rows.find(r=>r.id===id));},
    async create(data){const row={ ...data,id:"new-"+ ++s,created_date:new Date().toISOString() };rows.push(row);return structuredClone(row);},
    async update(id,partial){const row=rows.find(r=>r.id===id);Object.assign(row,partial);return structuredClone(row);},
    async updateMany(query,updates) {
      if (name==="RewardRequest" && updates.$set?.status==="approved" && interrupt) {interrupt=false;throw new Error("QA disconnect");}
      const rowsMatched = rows.filter(r=>matches(r,query));
      for(const r of rowsMatched){Object.assign(r,updates.$set);for(const [k,v] of Object.entries(updates.$inc||{}))r[k]+=v;}
      return {success:true,updated:rowsMatched.length};
    }
  }]));
  globalThis.fixtureClient=req=>({ auth:{me:async()=>db.User.get(req.headers.get("qa-user"))},asServiceRole:{entities:db} });
  const call=async (payload, user=null)=>{
    const response=await handler(new Request("https://fixture.test",{method:"POST",headers:user?{"qa-user":user}:{},body:JSON.stringify(payload)}));
    return {code:response.status,...await response.json()};
  };
  return { records,db,call,interrupt:()=>interrupt=true };
}

test("parent-backed and direct PIN requests, separate inboxes, approval retry and rejection",async()=>{
  const f=fixture(), token=await signChildSessionToken("child");
  const request=reward_id=>({action:"request",viewer:"student",student_id:"child",child_session_token:token,reward_id,submission:"click-"+reward_id});
  assert.equal((await f.call(request("hidden"))).code,409);
  const approve=(await f.call(request("r1"),"parent")).request;
  assert.equal((await f.call(request("r1"))).request.id,approve.id);
  const reject=(await f.call(request("r2"))).request;
  assert.equal(f.records.Wallet[0].balance,15);
  assert.equal((await f.call({action:"inbox"},"parent")).unread,2);
  assert.equal((await f.call({action:"approve",request_id:approve.id},"outsider")).code,404);
  assert.equal((await f.call({action:"list"},"parent")).requests.length,2);
  const asyncApproval=()=>f.call({action:"approve",request_id:approve.id,note:"Bagus!"},"parent");
  f.interrupt();
  assert.equal((await asyncApproval()).code,500);
  assert.equal(f.records.Wallet[0].balance,10);
  const result=await Promise.all([asyncApproval(),asyncApproval()]);
  assert.ok(result.every(x=>x.status==="approved"));
  assert.equal(familyTransactions(f.records.Wallet[0],[]).length,1);
  assert.equal(familyTransactions(f.records.Wallet[0],[])[0].amount,5);
  assert.equal((await f.call({action:"reject",request_id:reject.id},"parent")).status,"rejected");
  assert.equal(f.records.Wallet[0].balance,10);
  const scope={ viewer:"student", student_id:"child",child_session_token:token };
  const childInbox=await f.call({action:"inbox",...scope});
  assert.deepEqual(childInbox.notifications.map(n=>n.type).sort(),["reward_approved","reward_rejected"]);
  await f.call({action:"read",...scope,ids:childInbox.notifications.map(n=>n.id)});
  assert.equal((await f.call({action:"inbox",...scope})).unread,0);
});

test("two different decisions cannot make the same wallet negative",async()=>{
  const f=fixture();
  const base={student_id:"child",family_parent_id:"parent",reward_id:"r1",reward_title:"QA",coin_cost:10,status:"pending",family_approval_started:false};
  const r1=await f.db.RewardRequest.create({...base,family_submission:"a"});
  const r2=await f.db.RewardRequest.create({...base,family_submission:"b"});
  const results=await Promise.allSettled([r1,r2].map(r=>decideFamilyReward(f.db,r,"parent","approve","")));
  assert.equal(results.filter(x=>x.status==="fulfilled").length,1);
  assert.equal(f.records.Wallet[0].balance,5);
  assert.equal(familyTransactions(f.records.Wallet[0],[]).length,1);
});

test("recent mission appears even if the student never had a legacy study session",()=>{
  const t="2026-12-10T07:46:36.754Z";
  assert.deepEqual(latestParentActivity([{completed_at:t}],[]),{kind:"mission",date:t});
  assert.deepEqual(latestParentActivity([{completed_at:t}],[{created_date:"2026-12-10T07:50:00"}]),{kind:"session",date:"2026-12-10T07:50:00"});
});

test("familyPortal uses O(1) entity_list filter queries even with 10 children and returns 429 on rate limit", async () => {
  const f = fixture();
  for (let i = 1; i <= 10; i++) {
    const cid = `child-${i}`;
    f.records.User.push({ id: cid, app_role: "student", linked_parent_id: "parent", nickname: `Murid ${i}`, is_active: true });
    f.records.ParentChildRelationship.push({ id: `link-${i}`, parent_id: "parent", child_id: cid, status: "active" });
    f.records.RewardRequest.push({
      id: `req-${i}`,
      student_id: cid,
      family_parent_id: "parent",
      reward_id: "r1",
      reward_title: `Ganjaran ${i}`,
      coin_cost: 5,
      status: "pending",
      family_parent_read: false,
      created_date: `2026-12-18T00:${String(i).padStart(2, "0")}:00.000Z`,
    });
  }
  let filterCalls = 0;
  for (const entity of Object.values(f.db)) {
    const orig = entity.filter.bind(entity);
    entity.filter = async (...args) => {
      filterCalls++;
      return orig(...args);
    };
  }

  const inbox = await f.call({ action: "inbox" }, "parent");
  assert.equal(inbox.code, 200);
  assert.equal(inbox.unread, 10);
  assert.ok(filterCalls <= 5, `expected <=5 entity_list filter calls for inbox with 11 children, got ${filterCalls}`);

  filterCalls = 0;
  const list = await f.call({ action: "list" }, "parent");
  assert.equal(list.code, 200);
  assert.equal(list.requests.length, 10);
  assert.ok(filterCalls <= 4, `expected <=4 entity_list filter calls for list with 11 children, got ${filterCalls}`);

  f.db.ParentChildRelationship.filter = async () => {
    throw new Error("Rate limit exceeded: entity_list allows 140 requests per 60s. Retry after 20s.");
  };
  const busyRes = await handler(new Request("https://fixture.test", {
    method: "POST",
    headers: { "qa-user": "parent" },
    body: JSON.stringify({ action: "inbox" }),
  }));
  const busyBody = await busyRes.json();
  assert.equal(busyRes.status, 429);
  assert.equal(busyBody.success, false);
  assert.equal(busyBody.code, "RATE_LIMIT_EXCEEDED");
});
