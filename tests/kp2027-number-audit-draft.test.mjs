import assert from "node:assert/strict";
import test from "node:test";
import {arrangements,orderDemos,orderPractice,getOrder,ordinalPractice,names,ordinalOptions,pairs,bondPractice} from "../src/data/kp2027NomborReview.mjs";
test("order sequence directions and steps cover only ones and tens",()=>{
 for(const q of [...orderDemos,...orderPractice]){
  assert.ok([1,-1,10,-10].includes(q.delta));
  assert.equal(q.values[q.index],q.answer);
  assert.equal(new Set([q.answer,...q.wrong]).size,3);
  assert.ok(q.values.every(n=>n>=0&&n<=100));
 }
 assert.deepEqual(new Set(orderPractice.slice(0,5).map(q=>q.delta)),new Set([1,-1,10,-10]));
 for(const q of arrangements)assert.deepEqual(getOrder(q.direction,q.list),q.answer);
});
test("orthographic positions use words from first to tenth exactly once and one key",()=>{
 assert.equal(new Set(ordinalPractice).size,10);
 assert.deepEqual([...ordinalPractice].sort((a,b)=>a-b),Array.from({length:10},(_,i)=>i+1));
 for(const n of ordinalPractice)assert.equal(ordinalOptions(n).filter(x=>x===names[n-1]).length,1);
});
test("all bonds have one-digit parts, totals up to 18 and a unique answer",()=>{
 for(let n=1;n<=18;n++) for(const [a,b] of pairs(n)){assert.equal(a+b,n);assert.ok(a<=9&&b<=9&&a>=0&&b>=0);}
 assert.deepEqual(pairs(18),[[9,9]]);assert.ok(pairs(6).some(([a,b])=>a===6&&b===0));
 for(const q of bondPractice){const a=q.total-q.left;assert.ok(pairs(q.total).some(p=>p[0]===q.left&&p[1]===a));assert.equal(new Set([a,...q.wrong]).size,3);}
});
