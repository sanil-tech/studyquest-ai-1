import test from "node:test";
import assert from "node:assert/strict";
import {bab5Drafts,checkBab5StoryPreflight,bab5ClockGeometry} from "../src/data/kssr/bab5StoryPreflight.mjs";
import {decideStoryDiagramReview,preflightVersion} from "../src/lib/storyDiagramPreflight.mjs";
const sample=(i)=>structuredClone(bab5Drafts[i]), check=(i,t=sample(i))=>checkBab5StoryPreflight(t,i);
test("five actual Studio adapters derive every current story assessment and stay closed for visual without an exact receipt",async()=>{
 for(let i=0;i<5;i++){
  const d=bab5Drafts[i], r=check(i,d);
  assert.equal(r.authoring,true,JSON.stringify(r.errors));
  assert.deepEqual(r.ledger.filter(q=>q.options).map(q=>q.answer),d.questions.map(q=>q.options[q.correct_index]));
  assert.deepEqual([r.ledger.filter(x=>x.phase==="Pengukuhan").length,r.ledger.filter(x=>x.phase==="Bonus").length],[5,5]);
  assert.equal(r.assetsReady,true);
  const version=await preflightVersion(r.packet);
  assert.equal(decideStoryDiagramReview(r,{version}).canReview,false);
  assert.equal(decideStoryDiagramReview(r,{version,receipt:{version,engine:"browser",pass:true}}).canReview,false);
 }
});
test("clock geometry moves the hour hand continuously; invalid clock state is rejected",()=>{
 assert.deepEqual(bab5ClockGeometry({hour:12,minute:30}),{minuteDegrees:180,hourDegrees:15,longNumber:6});
 assert.deepEqual(bab5ClockGeometry({hour:8,minute:15}),{minuteDegrees:90,hourDegrees:247.5,longNumber:3});
 assert.equal(bab5ClockGeometry({hour:0,minute:15}),null);
 const d=sample(2);d.questions[1].clock_view.reading.minute=30;
 assert.ok(check(2,d).errors.some(x=>x.startsWith("teras-2: jawapan")));
 const jam=sample(1);jam.questions[2].clock_view.quarters=4;
 assert.equal(check(1,jam).authoring,false);
});
test("calendar wrap and early-answer reveal: a filled blank or a skipped day fails closed",()=>{
 const answer=sample(3);answer.questions[5].visual.items[2]="Jumaat";
 assert.ok(check(3,answer).errors.some(x=>x.startsWith("bonus-1: jawapan")));
 const strip=sample(3);strip.questions[0].visual.items[1]="Isnin";
 assert.ok(check(3,strip).errors.some(x=>x.startsWith("teras-1: Jalur")));
 const drill=sample(3);drill.practice.seed_data.items[1].visit=["Sabtu","Isnin"];drill.practice.seed_data.items[1].steps=["Terus ke Isnin."];
 assert.ok(check(3,drill).errors.some(x=>x.startsWith("cuba-1: tindakan")));
});
test("same clock drawing cannot assert morning instead of evening; wrong chart labels and moved sequence reject the old key",()=>{
 const scene=sample(4);scene.questions[1].visual.scene="pagi";
 assert.ok(check(4,scene).errors.some(x=>x.startsWith("teras-2: jawapan")));
 const table=sample(4);table.questions[4].visual.items[1][1]="Pukul 5 petang";
 assert.ok(check(4,table).errors.some(x=>x.startsWith("teras-5: jawapan")));
 const tiles=sample(0);tiles.questions[4].assessed_visual.tiles.reverse();
 assert.ok(check(0,tiles).errors.some(x=>x.startsWith("teras-5: jawapan")));
});
test("shared backdrop for invitation story is paired by deterministic empty/filled state, not counted as two bitmaps",async()=>{
 const d=sample(4),r=check(4,d);
 assert.equal(r.packet.spec.art.opening.url,r.packet.spec.art.ending.url);
 assert.notEqual(r.packet.spec.art.opening.state,r.packet.spec.art.ending.state);
 assert.equal(r.packet.spec.props.sameBackdropDeterministicCards,true);
 d.story.sukuJourney.missionCards.reverse();assert.equal(check(4,d).authoring,false);
 const same=sample(3);same.story.sukuJourney.storyArt.ending.url=same.story.sukuJourney.storyArt.opening.url;
 assert.equal(check(3,same).authoring,false);
 const modified=sample(2);const before=await preflightVersion(check(2,modified).packet);
 modified.story.helpContinuation+=" Perhatikan muka jam.";
 assert.notEqual(await preflightVersion(check(2,modified).packet),before);
});
