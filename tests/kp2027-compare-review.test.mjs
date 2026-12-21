import assert from "node:assert/strict";
import {test} from "node:test";
import {core,bonus,practice,demos,expected,groups} from "../src/lib/kp2027CompareDraft.mjs";
test("all questions are within 100, have unique options and exactly one correct choice",()=>{
 for(const q of [...core,...bonus,practice]){
  assert.ok(q.values.every(x=>Number.isInteger(x)&&x>=0&&x<=100));
  assert.equal(new Set(q.options).size,q.options.length);
  assert.equal(q.options.filter(x=>x===expected(q)).length,1);
 }
 assert.deepEqual(core.map(expected),["Sama banyak",25,63,24,87]);
 assert.deepEqual(bonus.map(expected),[100,12,"Tidak sama banyak",67,83]);
});
test("representation conserves quantity, including 100 and equal sets",()=>{
 for(const {values} of [...demos,...core,...bonus,practice])for(const x of values){
  const {trays,loose}=groups(x);assert.ok(loose>=0&&loose<=9);assert.equal(trays*10+loose,x);
 }
 assert.deepEqual(groups(100),{trays:10,loose:0});
 assert.equal(demos[0].values[0],demos[0].values[1]);
});
