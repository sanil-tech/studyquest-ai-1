import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {voiceScripts, reviewQuestionTracks, quiz} from "../src/lib/kp2027KenaliTwenty.mjs";
import {twentyRecorded} from "../src/lib/kp2027KenaliTwentyRecorded.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("Student branch only replaces the original verified published lesson outside admin preview",()=>{
 const lesson=read("src/pages/LessonPage.jsx"),view=read("src/components/lesson/Kp2027TwentyReview.jsx");
 assert.match(lesson,/6b1809819764159d77cc0d40/);
 assert.match(lesson,/const showKp2027Twenty = !isPreviewMode && topicId===NUMBER_PRODUCTION_TOPIC && twentyView.kind==="twenty"/);
 assert.match(lesson,/showKp2027Twenty \? \(/);
 assert.match(view,/canOpenKp2027Kenali\(studentId,data\)/);
 assert.match(view,/preview=\{false\}/);
 assert.doesNotMatch(view,/base44\.entities|completeKenaliTwentyPractice|onCoreComplete|onBonusComplete/);
 assert.match(view,/Kembali ke peta/);
 assert.match(lesson,/writingTo=\{.*TULIS_LESSON_ID/);
 assert.doesNotMatch(read("src/App.jsx"),/\/admin\/content-studio\/kenali-11-20/);
});
test("Approved scripts and question 4 voice are intact",()=>{
 const s=voiceScripts();
 for(const k of Object.keys(s))assert.equal(twentyRecorded[k]?.script,s[k]);
 assert.deepEqual(reviewQuestionTracks(quiz[3]).map(q=>q.key),["question-symbol","ordinal-0","ordinal-1","ordinal-2"]);
});
