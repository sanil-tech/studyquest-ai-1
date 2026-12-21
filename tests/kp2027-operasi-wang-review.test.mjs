import assert from "node:assert/strict";
import {test} from "node:test";
import {units,total} from "../src/lib/kp2027OperasiWangDraft.mjs";
test("four drafts cover the ten SP and each includes five core practice questions",()=>{
 const codes=new Set();
 for(const u of Object.values(units)){
  assert.equal(u.core.length,5);
  assert.ok(u.steps.length>1);
  for(const item of [...u.steps,u.practice,...u.core,...u.bonus])codes.add(item.sp);
  for(const q of [u.practice,...u.core,...u.bonus]){
    assert.equal(new Set(q.choices).size,q.choices.length);
    assert.equal(q.choices.filter(a=>a===q.answer).length,1);
  }
 }
 assert.deepEqual([...codes].sort(),["2.1.1","2.1.2","2.1.3","2.2.1","2.2.2","2.2.3","3.1.1","3.2.1","3.2.2","3.2.3"]);
});
test("addition and subtraction stay within 30; answers match their equations",()=>{
 for(const key of ["tambah","tolak"]){
  for(const item of [...units[key].steps,...units[key].core,...units[key].bonus,units[key].practice]){
   const exp=item.equation??item.expanded;
   const [a,sign,b,c]=exp.match(/^(\d+) ([+−]) (\d+) = (\d+)$/).slice(1);
   assert.ok([a,b,c].every(x=>+x>=0&&+x<=30));
   assert.equal(+c,sign==="+"?+a + +b:+a - +b);
   if(item.choices)assert.equal(+c,item.answer);
  }
 }
});
test("money assets are valid; trade and comparison stay within matching categories",()=>{
 for(const u of [units["kenali-wang"],units["nilai-wang"]]){
  for(const f of u.steps)for(const group of [...f.before,...f.after])assert.ok(total(group));
  for(const q of [...u.core,...u.bonus,u.practice]){
   if(q.sp==="3.1.1")continue;
   const values=q.visual.map(total);
   assert.ok(values.every(v=>v.value<=(v.unit==="RM"?10:100)));
   assert.equal(new Set(values.map(v=>v.unit)).size,1);
   if(q.sp==="3.2.2")assert.equal(values[0].value,values[1].value);
   if(q.sp==="3.2.3")assert.notEqual(values[0].value,values[1].value);
  }
 }
 assert.equal(total(["50sen","RM1"]),null);
 const q=units["nilai-wang"].steps.at(-1);
 assert.notEqual(q.before[0].length,q.before[1].length);
 assert.equal(total(q.before[0]).value,total(q.before[1]).value);
});