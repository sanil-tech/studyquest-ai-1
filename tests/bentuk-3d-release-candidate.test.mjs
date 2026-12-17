import test from "node:test";
import assert from "node:assert/strict";
import {buildBentukReleaseCandidate} from "../scripts/studyquest/prepare-bentuk-3d-release.mjs";
import {ISLAND_SECRETS} from "../src/data/islandSecrets.mjs";
test("Pulau Bentuk uses a distinct Sabah island secret without changing Pulau Masa",()=>{
 assert.equal(ISLAND_SECRETS.time.name,"Pulau Sulug");
 assert.equal(ISLAND_SECRETS.bentuk.name,"Pulau Tiga");
 const names=Object.values(ISLAND_SECRETS).map(x=>x.name);
 assert.equal(new Set(names).size,names.length);
});
test("approved Bentuk 3D seed preserves three Teroka, four Cuba, 5+5 questions and 111 audio slots",async()=>{
 const c=await buildBentukReleaseCandidate();
 assert.equal(c.approved.media.explore.length,3);
 assert.equal(c.approved.media.practice.length,4);
 assert.equal(c.approved.media.cards.length,6);
 assert.equal(c.scriptCount,111);
 assert.deepEqual(c.approved.media.practice[2].items,["Tin","Topi pesta","Dadu"]);
 assert.ok(c.approved.media.practice[0].feedback.startsWith("Wah, pandainya!"));
 assert.deepEqual(c.approved.questions.map(x=>x.round),[...Array(5).fill("core"),...Array(5).fill("practice")]);
 assert.equal(c.privateBank.length,10);
 for (const [i,q] of c.approved.questions.entries()){
  assert.equal("correct_index" in q,false);
  assert.equal("explanation" in q,false);
  assert.equal("feedbackRows" in q.visual,false);
  assert.ok(c.privateBank[i].successAudio);
  assert.equal("soalan-"+i+"-betul" in c.approved.media.clips,false);
 }
 assert.doesNotMatch(c.approved.questions[4].visual.accessibleBrief,/piramid/i);
 assert.doesNotMatch(c.approved.questions[6].visual.accessibleBrief,/silinder/i);
 assert.doesNotMatch(c.approved.questions[7].visual.accessibleBrief,/sfera/i);
 assert.deepEqual(c.privateBank[9].afterRows,[["kotak-pensel"]]);
 assert.match(c.packageHash,/^[a-f0-9]{64}$/);
});
