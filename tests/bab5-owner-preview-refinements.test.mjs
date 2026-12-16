import test from "node:test";
import assert from "node:assert/strict";
import {KALENDAR_DRAFT,SOLVE_TIME_DRAFT,moveCalendarCursor} from "../src/data/kssr/bab5KalendarDraf.mjs";
import {applyBab5OwnerPreview,calendarPracticeDay} from "../src/lib/bab5OwnerPreview.mjs";
import {spokenChoicePlan,spokenOptionsOnlyPlan} from "../src/lib/spokenChoicePlan.mjs";
import recordings from "../src/data/kssr/bab5OwnerPreviewLeda.json" with {type:"json"};
const parts=d=>({STORY_HOOK:{suku_journey:d.story.sukuJourney},INTERACTIVE_PRACTICE:d.practice,KNOWLEDGE_CHECK:{questions:d.questions}});
test("preview only: Lusa stays hidden through wrong taps and appears only on arrival",()=>{
 const original=parts(KALENDAR_DRAFT), draft=applyBab5OwnerPreview(original,true);
 assert.equal(applyBab5OwnerPreview(original,false),original);
 const t=draft.INTERACTIVE_PRACTICE.seed_data.items[1];
 let i=0;
 assert.deepEqual([0,1,2].map(n=>calendarPracticeDay(t,n,i)),["Sabtu","Ahad",null]);
 i=moveCalendarCursor(i,2,t.steps.length);
 assert.equal(i,0);
 assert.equal(calendarPracticeDay(t,2,i),null);
 i=moveCalendarCursor(i,1,t.steps.length);
 assert.equal(i,1);
 assert.equal(calendarPracticeDay(t,2,i),null);
 i=moveCalendarCursor(i,2,t.steps.length);
 assert.equal(i,2);
 assert.equal(calendarPracticeDay(t,2,i),"Isnin");
 assert.equal(original.INTERACTIVE_PRACTICE.seed_data.items[1].revealOnArrival,undefined);
});
test("distinct scenarios preserve clock answers and keep only matching audio in owner preview",()=>{
 const original=parts(SOLVE_TIME_DRAFT), draft=applyBab5OwnerPreview(original,true,{});
 const media=draft.STORY_HOOK.suku_journey, old=original.STORY_HOOK.suku_journey;
 assert.equal(applyBab5OwnerPreview(original,false),original);
 assert.deepEqual(media.missionCards,old.missionCards);
 assert.deepEqual(media.explore[0].beats[0].visual,old.explore[0].beats[0].visual);
 assert.match(media.explore[0].beats[0].copy,/mengisi bekas air/);
 assert.match(draft.INTERACTIVE_PRACTICE.seed_data.items[1].prompt,/memilih buku cerita/);
 assert.match(draft.KNOWLEDGE_CHECK.questions[0].stem,/di sekolah/);
 assert.deepEqual(draft.KNOWLEDGE_CHECK.questions.map(q=>[q.options,q.correct_index,q.visual]),original.KNOWLEDGE_CHECK.questions.map(q=>[q.options,q.correct_index,q.visual]));
 const pending=["teroka-0-0","cuba-1-stem","soalan-0-stem"];
 assert.deepEqual(media.previewPendingNarration,pending);
 assert.equal(media.releaseState,"review-only");
 assert.deepEqual(Object.keys(old.clips).filter(k=>!media.clips[k]).sort(),[...pending].sort());
 for(const slot of pending)assert.notEqual(media.scripts[slot],old.scripts[slot]);
 for(const [k,url] of Object.entries(media.clips)) {assert.equal(url,old.clips[k]);assert.equal(media.scripts[k],old.scripts[k]);}
 for(const [prefix,q] of [["soalan-0",draft.KNOWLEDGE_CHECK.questions[0]],["cuba-1",draft.INTERACTIVE_PRACTICE.seed_data.items[1]]]){
  assert.equal(spokenChoicePlan(media.clips,prefix,q.options),null);
  assert.deepEqual(spokenOptionsOnlyPlan(media.clips,prefix,q.options).map(x=>x.option),[0,1,2]);
 }
});
test("three verified Leda files fill only exact draf slots; stale evidence remains pending",()=>{
 const original=parts(SOLVE_TIME_DRAFT);
 const media=applyBab5OwnerPreview(original,true).STORY_HOOK.suku_journey;
 const old=original.STORY_HOOK.suku_journey;
 assert.deepEqual(media.previewPendingNarration,[]);
 assert.equal(media.releaseState,"review-only");
 assert.deepEqual(Object.keys(media.clips).sort(),Object.keys(media.scripts).sort());
 assert.equal(Object.keys(media.clips).length,108);
 assert.deepEqual(Object.keys(media.clips).filter(k=>media.clips[k]!==old.clips[k]).sort(),Object.keys(recordings).sort());
 for(const [key, rec] of Object.entries(recordings)){
  assert.equal(rec.script,media.scripts[key]);
  assert.equal(rec.url,media.clips[key]);
  assert.match(rec.sha256,/^[a-f0-9]{64}$/);
 }
 assert.deepEqual(spokenChoicePlan(media.clips,"soalan-0",original.KNOWLEDGE_CHECK.questions[0].options).map(x=>x.option),[null,0,1,2]);
 const stale={...recordings,"soalan-0-stem":{...recordings["soalan-0-stem"],script:"Skrip lama."}};
 const blocked=applyBab5OwnerPreview(original,true,stale).STORY_HOOK.suku_journey;
 assert.deepEqual(blocked.previewPendingNarration,["soalan-0-stem"]);
 assert.equal(blocked.clips["soalan-0-stem"],undefined);
});
