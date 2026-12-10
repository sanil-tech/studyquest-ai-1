import test from "node:test";
import assert from "node:assert/strict";
import canonical from "../base44/shared/reviewedNumberBankSnapshot.mjs";
import { correctNumberCore } from "../base44/shared/reviewedNumberStorage.mjs";
import { correctReviewedComparisonCore } from "../base44/shared/reviewedNumberRelease.mjs";
import { practiceQuestions } from "../base44/shared/numberCuratedQuestions.mjs";
import { makeTenQuestion } from "../base44/shared/kenaliTenLearning.mjs";
import { buildTwentyBank,TWENTY_REVIEWED_PLAN } from "../base44/shared/kenaliTwentyLearning.mjs";
import { buildTulisDraft } from "../base44/shared/tulisTwenty.mjs";
import { tulisCoreCorrect,readTulisRows } from "../base44/shared/tulisTwentyRelease.mjs";
for (const [mission,bank] of Object.entries(canonical)) {
  if (mission==="compare")continue;
  test(mission+" grades exactly five separate bonus answers",()=>{
    const bonus=bank.slice(5).map(x=>x.correct);
    assert.equal(correctNumberCore(mission,bonus,5),true);
    assert.equal(correctNumberCore(mission,bonus.slice(1),5),false);
    assert.equal(correctNumberCore(mission,["not an answer",...bonus.slice(1)],5),false);
  });
}
test("comparison grades bonus options from questions 6–10",()=>{
  const bonus=practiceQuestions("compare").slice(5).map(q=>q.choices.indexOf(q.answer));
  assert.equal(correctReviewedComparisonCore(bonus,5),true);
  assert.equal(correctReviewedComparisonCore([-1,...bonus.slice(1)],5),false);
});
test("1–10 and 11–20 distinguish bonus from the core in published format",()=>{
  assert.equal(makeTenQuestion({count:8,skill:"count"},5).round,"practice");
  const bank=buildTwentyBank(TWENTY_REVIEWED_PLAN);
  assert.equal(bank[4].round,"core");
  assert.equal(bank[5].round,"optional");
});
test("writing bonus waits for all five correctly written answers",()=>{
  const items=[[13,"angka"],[11,"perkataan"],[20,"perkataan"],[15,"angka"],[17,"perkataan"],[12,"angka"],[14,"perkataan"],[16,"angka"],[18,"perkataan"],[19,"angka"]].map(([number,format])=>({number,format}));
  const view=readTulisRows(buildTulisDraft({items}).map((b,i)=>({order_number:i+1,block_type:b.block_type,payload:b.content})));
  const bonus=["12","empat belas","16","lapan belas","19"];
  assert.equal(tulisCoreCorrect(view,bonus,5),true);
  assert.equal(tulisCoreCorrect(view,["12","empatbelas",...bonus.slice(2)],5),false);
});
