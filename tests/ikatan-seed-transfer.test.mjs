import test from "node:test";
import assert from "node:assert/strict";
import { seedTransferDelta, boundedSeedTransfer } from "../src/components/engine/seedTransfer.mjs";
test("every one-digit number bond preserves total across both gesture directions", () => {
  for (let total=1; total<=18; total++) {
    const min=Math.max(0,total-9), max=Math.min(total,9);
    for(let a=min;a<=max;a++) for (const delta of [-1,1]) {
      const next=boundedSeedTransfer(a,delta,total);
      assert.equal(next, a+delta>=min&&a+delta<=max?a+delta:a);
      assert.ok(next>=0&&next<=9&&total-next>=0&&total-next<=9);
    }
  }
});
test("valid cross-basket drag and tap move one seed; release elsewhere or cancel does not", () => {
  for(const from of ["a","b"]) {
    const opposite=from==="a"?"b":"a", delta=from==="a"?-1:1;
    for (const [target,moved,enabled,cancelled,expected] of [
      [opposite,true,true,false,delta],[from,true,true,false,0],[null,true,true,false,0],
      [from,false,true,false,delta],[null,false,true,false,0],[opposite,true,false,false,0],
      [opposite,true,true,true,0],
    ]) assert.equal(seedTransferDelta({from,target,moved,enabled,cancelled}),expected);
  }
});
