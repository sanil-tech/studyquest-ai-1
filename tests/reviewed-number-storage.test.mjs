import test from "node:test";
import assert from "node:assert/strict";
import canonical from "../base44/shared/reviewedNumberBankSnapshot.mjs";
import {snapshot} from "../scripts/build-reviewed-number-bank.mjs";
import {numberBankRows,matchesNumberBank,correctNumberCore} from "../base44/shared/reviewedNumberStorage.mjs";
test("all nine stored practice packages track the rendered source exactly",()=>{
 assert.deepEqual(canonical,snapshot());
 for(const [m,qs] of Object.entries(canonical)){
  const rows=numberBankRows(m,"lesson","version","1.9.1");
  assert.equal(matchesNumberBank(m,"lesson","version","1.9.1",rows,"draft"),true);
  assert.equal(matchesNumberBank(m,"lesson","other","1.9.1",rows,"draft"),false);
  assert.equal(matchesNumberBank(m,"lesson","version","1.9.1",rows.map((r,i)=>i===0?{...r,correct_answer:"a mismatch"}:r),"draft"),false);
  const right=qs.slice(0,5).map(q=>q.correct);
  assert.equal(correctNumberCore(m,right),true);
  assert.equal(correctNumberCore(m,[null,...right.slice(1)]),false);
  assert.equal(correctNumberCore(m,[...right,right[0]]),false);
 }
});
