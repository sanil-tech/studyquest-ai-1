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

import {bentukIslandCatalog, BENTUK_RELEASE_MARKER, islandMissionAction} from "../src/lib/adventureIslandMaps.mjs";
test("Pulau Bentuk shows only a single, marked, published SP 7.1.1 mission",()=>{
 const v={id:"lesson11",topic_id:"bab7",topic_name:"Bentuk — Bentuk 3D",sp_code:"7.1.1",subject_name:"Matematik",content_status:"published",published_version_id:"v11",source_textbook_version:BENTUK_RELEASE_MARKER};
 const rows=bentukIslandCatalog([{...v,sp_code:"7.1.2"},{...v,id:"draft",content_status:"draft"},v],"bab7");
 assert.deepEqual(rows.map(x=>x.lesson.id),["lesson11"]);
 assert.deepEqual(bentukIslandCatalog([v],"bab6"),[]);
 assert.deepEqual(bentukIslandCatalog([v,{...v,id:"duplicate"}],"bab7"),[]);
 assert.deepEqual(bentukIslandCatalog([{...v,source_textbook_version:"legacy"}],"bab7"),[]);
 assert.equal(islandMissionAction("math","bab7",rows[0].lesson.id,"not_started","bentuk").to,"/study/bentuk?topicId=bab7&lessonId=lesson11");
});
