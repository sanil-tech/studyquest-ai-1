import test from "node:test";
import assert from "node:assert/strict";
import {practiceQuestions} from "../base44/shared/numberCuratedQuestions.mjs";
import {correctReviewedComparisonCore,matchesReviewedComparisonBank} from "../base44/shared/reviewedNumberRelease.mjs";
const quiz=practiceQuestions("compare");
const answers=quiz.slice(0,5).map(q=>q.choices.indexOf(q.answer));
const bank=quiz.map((q,i)=>({question_id:"v-compare-"+(i+1),
  lesson_id:"l",lesson_version_id:"v",standard_pembelajaran:"1.1.1",status:"draft",
  question_type:"mcq",question:q.stem,correct_answer:q.answer,explanation:q.explanation,options_json:JSON.stringify(q.choices)}));
test("comparison completion requires exactly the five correct core selections, not bonus",()=>{
 assert.equal(correctReviewedComparisonCore(answers),true);
 assert.equal(correctReviewedComparisonCore(answers.slice(0,4)),false);
 assert.equal(correctReviewedComparisonCore([...answers,1]),false);
 assert.equal(correctReviewedComparisonCore([(answers[0]+1)%3,...answers.slice(1)]),false);
});
test("comparison bank verifies version, status and exact rendered choice order",()=>{
 assert.equal(matchesReviewedComparisonBank("l","v",[...bank].reverse(),"draft"),true);
 assert.equal(matchesReviewedComparisonBank("l","v",bank,"published"),false);
 assert.equal(matchesReviewedComparisonBank("l","other",bank,"draft"),false);
 assert.equal(matchesReviewedComparisonBank("l","v",[{...bank[0],options_json:JSON.stringify([...quiz[0].choices].reverse())},...bank.slice(1)],"draft"),false);
});
