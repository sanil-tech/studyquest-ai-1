import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { childSetupInput, childSetupIssue, childSetupReceipt } from "../base44/shared/childOnboarding.mjs";

const compiled=await build({entryPoints:["base44/functions/createChildAccount/entry.ts"],bundle:true,platform:"node",format:"esm",write:false,
  plugins:[{name:"mock-sdk",setup(b){
    b.onResolve({filter:/^npm:@base44\/sdk/},()=>({path:"sdk",namespace:"record-fixture"}));
    b.onLoad({filter:/.*/,namespace:"record-fixture"},()=>({contents:"export const createClientFromRequest = req => globalThis.familySetupFixture(req);"}));
  }}]});
const {default: handler}=await import("data:text/javascript;base64,"+Buffer.from(compiled.outputFiles[0].contents).toString("base64"));
const payload = { nickname:"Murid QA baharu", fullName:"Murid Contoh", grade:"Tingkatan 2", school_name:"Sekolah Ujian", class_name:"2 QA",
  pin:"0381", pin_confirmation:"0381", setup_key:"b8b47311-988a-4af5-bc60-c901ee97875f" };
const owner={id:"guardian",profile_completed:true,app_role:"parent",parent_pin_hash:"test-guardian-pin-ready"};

function fixture(actor = owner, failAt = null) {
  let serial=0, registered=0, didFail=false;
  const rows={User:[{...owner}],ParentChildRelationship:[],Wallet:[],Progress:[]};
  if (actor && actor.id !== owner.id) rows.User.push(structuredClone(actor));
  const db=Object.fromEntries(Object.entries(rows).map(([name,bucket])=>[name,{
    async get(id){return structuredClone(bucket.find(r=>r.id===id));},
    async filter(q,_sort,max=100){return structuredClone(bucket.filter(r=>Object.entries(q).every(([k,v])=>r[k]===v)).slice(0,max));},
    async update(id,p){const row=bucket.find(r=>r.id===id);Object.assign(row,p);return structuredClone(row);},
    async updateMany(q,p){const row=bucket.find(r=>r.id===q.id); if(row) row.linked_student_ids=[...new Set([...(row.linked_student_ids||[]),p.$addToSet.linked_student_ids])];return {updated:row?1:0};},
    async create(p) {
      if (name===failAt && !didFail) { didFail=true; throw Error("temporary write failure"); }
      const row={...p,id:name+"-"+ ++serial}; bucket.push(row); return structuredClone(row);
    },
  }]));
  globalThis.familySetupFixture=()=>({auth:{
    async me(){return actor;},
    async register({email,password,full_name}){registered++;assert.ok(!password.includes(payload.pin));await db.User.create({email,full_name,role:"user"});},
  },asServiceRole:{entities:db}});
  return {rows,count:()=>registered, async call(data){const r=await handler(new Request("https://fixture.test",{method:"POST",body:JSON.stringify(data)}));return {status:r.status,...await r.json()};}};
}

test("an explicit level and matching four-digit PIN are required",()=>{
  assert.equal(childSetupInput({nickname:"A",pin:"0123",pinConfirmation:"0123"}).field,"grade");
  assert.equal(childSetupInput({nickname:"A",grade:"Tahun 9",pin:"0123",pinConfirmation:"0123"}).field,"grade");
  assert.equal(childSetupInput({nickname:"A",grade:"Tahun 1",pin:"0123",pinConfirmation:"1230"}).field,"pinConfirmation");
  assert.equal(childSetupInput({nickname:"A",grade:"Tingkatan 5",pin:"0123",pinConfirmation:"0123"}).pin,"0123");
});
test("existing children only need action if level or PIN is missing",()=>{
  assert.equal(childSetupIssue({education_level:"Tahun 1",pin_ready:true}),null);
  assert.equal(childSetupIssue({education_level:"Tahun 1",pin_ready:false}),"pin");
  assert.equal(childSetupIssue({education_level:"",pin_ready:true}),"level");
});
test("no registration if guardian is unauthenticated, not parent, or PIN incomplete",async()=>{
  for (const [actor,status] of [[null,401],[{id:"other",app_role:"student"},403],[{id:"other",app_role:"parent",profile_completed:true},409]]) {
    const f=fixture(actor);
    assert.equal((await f.call(payload)).status,status);
    assert.equal(f.count(),0);
  }
});
test("a wrong confirmation never provisions a child",async()=>{
  const f=fixture();
  const result=await f.call({...payload,pin_confirmation:"0382"});
  assert.equal(result.status,400);
  assert.equal(f.count(),0);
});
test("successful enrollment persists level, school/class and active link, returns no PIN, and repeated submit reuses the child",async()=>{
  const f=fixture();
  const first=await f.call(payload), again=await f.call(payload);
  assert.equal(first.success,true);
  assert.equal(again.student.id,first.student.id);
  assert.equal(f.count(),1);
  const child=f.rows.User.find(r=>r.id===first.student.id);
  assert.equal(child.linked_parent_id,"guardian");
  assert.equal(child.education_level,"Tingkatan 2");
  assert.equal(child.school_name,"Sekolah Ujian");assert.equal(child.class_name,"2 QA");
  assert.equal(child.child_login_pin,null);
  assert.equal(f.rows.ParentChildRelationship[0].status,"active");
  assert.equal(f.rows.Wallet.length,1);assert.equal(f.rows.Progress.length,1);
  for(const field of ["pin","pin_hash","child_login_pin","email"])assert.equal(Object.hasOwn(first.student,field),false);
  assert.equal(childSetupReceipt(first,{grade:payload.grade,nickname:payload.nickname}).id,child.id);
});
test("if a relationship write fails, no success is shown; retry resumes without a second account",async()=>{
  const f=fixture(owner,"ParentChildRelationship");
  const first=await f.call(payload);
  assert.equal(first.success,false);assert.equal(childSetupReceipt(first,{grade:payload.grade,nickname:payload.nickname}),null);
  assert.equal(f.rows.ParentChildRelationship.length,0);
  const second=await f.call(payload);
  assert.equal(second.success,true);
  assert.equal(f.count(),1);assert.equal(f.rows.Wallet.length,1);assert.equal(f.rows.Progress.length,1);
});
