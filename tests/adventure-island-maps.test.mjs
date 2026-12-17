import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { islandMissionAction, islandMissionStops, isFirstIsland, TIME_ISLAND_TOPIC, timeIslandCatalog, adventureChapterKey } from "../src/lib/adventureIslandMaps.mjs";
import { missionMapPath, matchingMissionMapChapter } from "../src/lib/missionMapNavigation.mjs";
import { NUMBER_PRODUCTION_TOPIC } from "../base44/shared/reviewedNumberRelease.mjs";
import { NUMBER_TEXTBOOK_STOPS } from "../src/lib/numberLiveCatalog.mjs";
import { ADD_SUB_TOPIC, ADD_SUB_RELEASE_ORDER, addSubTitle } from "../base44/shared/reviewedAddSubRelease.mjs";
import manifest from "../base44/shared/reviewedAddSubManifest.mjs";
import { ADD_SUB_STORY_MEDIA } from "../src/data/kssr/tambahTolakCeritaMedia.mjs";

test("Bab 1 and Bab 2 preserve textbook order even when data arrives out of order",()=>{
  const numbers=NUMBER_TEXTBOOK_STOPS.map(topic_name=>({id:topic_name,topic_name}));
  assert.deepEqual(islandMissionStops(numbers.reverse(),"number").map(x=>x.stop),Array.from({length:14},(_,i)=>i+1));
  const ops=ADD_SUB_RELEASE_ORDER.map(m=>({id:m,topic_id:ADD_SUB_TOPIC,subject_name:"Matematik",topic_name:addSubTitle(m),sp_code:manifest[m].sp}));
  assert.deepEqual(islandMissionStops(ops.reverse(),"add-sub").map(x=>x.mission),ADD_SUB_RELEASE_ORDER);
  assert.equal(Object.keys(ADD_SUB_STORY_MEDIA).length,12);
});
test("each URL preserves exact lesson selection, resume and review rules",()=>{
  const review=islandMissionAction("math",ADD_SUB_TOPIC,"lesson","completed","add-sub");
  assert.equal(review.verb,"Ulang kaji");
  assert.equal(review.to,`/study/math/${ADD_SUB_TOPIC}?lessonId=lesson&ulang=1`);
  assert.equal(islandMissionAction("math",ADD_SUB_TOPIC,"lesson","in_progress","add-sub").verb,"Sambung misi");
  assert.equal(islandMissionAction("math",ADD_SUB_TOPIC,"lesson","unknown","add-sub").verb,"Buka misi");
  assert.doesNotMatch(islandMissionAction("math",NUMBER_PRODUCTION_TOPIC,"lesson","completed","number").to,/ulang/);
});
test("returning from a mission keeps that island open, with independent Year 1 gating",()=>{
  for(const id of [NUMBER_PRODUCTION_TOPIC,ADD_SUB_TOPIC]){
    assert.equal(isFirstIsland(id),true);
    const url=new URL(missionMapPath("math",id),"https://example.test");
    assert.equal(matchingMissionMapChapter([{id}],url.searchParams.get("bab")),id);
  }
  const study=readFileSync(new URL("../src/pages/StudyPage.jsx",import.meta.url),"utf8");
  assert.match(study,/grade\?\.stage === "primary" && grade\.number === 1/);
  assert.match(study,/if \(islandTopic\) return/);
  assert.match(study,/AdventureIslandPicker links=\{links\}/);
});

test("each island has a separate geography fact and opening it is not a navigation",async()=>{
  const {ISLAND_SECRETS}=await import("../src/data/islandSecrets.mjs");
  assert.deepEqual(Object.values(ISLAND_SECRETS).map(row=>row.name),["Pulau Gaya","Pulau Manukan","Pulau Mamutik","Pulau Sapi","Pulau Sulug","Pulau Sepanggar","Pulau Tiga"]);
  const component=readFileSync(new URL("../src/components/student/NumberAdventureTrail.jsx",import.meta.url),"utf8");
  assert.match(component,/<button type="button" className="ai-secret-trigger"/);
  assert.match(component,/\.showModal\(\)/);
  assert.match(component,/<form method="dialog">/);
  const keys = [...component.matchAll(/^  \["Pulau [^"]+"[^\n]+,"([^"]+)"\],$/gm)].map(row=>row[1]);
  assert.ok(keys.length>=6,"every cover in the live island template is checked");
  for (const key of keys) {
    assert.ok(ISLAND_SECRETS[key]?.name && ISLAND_SECRETS[key]?.fact, "Missing Rahsia Suku for "+key);
  }
  assert.match(ISLAND_SECRETS.sukatan.artNote,/ilustrasi rekaan/);

});

test("Bab 5 maps only named published missions and keeps their textbook order",()=>{
 const record=(id,name,sp,extra={})=>({id,topic_name:"Masa dan Waktu — "+name,sp_code:sp,topic_id:TIME_ISLAND_TOPIC,
  published_version_id:"v-"+id,content_status:"published",...extra});
 const data=[
  record("future","Sebut dan Tulis Waktu","5.2.3",{content_status:"draft"}),
  record("jam","Kenali Jam dan Masa","5.2.2"),
  record("legacy","","",{topic_name:"Masa dan Waktu"}),
  record("waktu","Kenali Waktu","5.1.1"),
  record("wrong-topic","Selesaikan","5.3.1",{topic_id:"other"}),
 ];
 const stops=islandMissionStops(data,"time");
 assert.equal(adventureChapterKey(TIME_ISLAND_TOPIC),"time");
 assert.deepEqual(timeIslandCatalog(data).map(x=>x.stop),[1,2]);
 assert.deepEqual(stops.map(x=>x.lesson.id),["waktu","jam"]);
 const url=missionMapPath("math",TIME_ISLAND_TOPIC);
 assert.match(url,/\?bab=/);
 assert.match(islandMissionAction("math",TIME_ISLAND_TOPIC,stops[1].lesson.id,"completed","time").to,/\?lessonId=jam$/);
});

test("Pulau Sukatan uses its own aerial art, not the temporary flat map placeholder",()=>{
  const src=readFileSync(new URL("../src/components/student/NumberAdventureTrail.jsx",import.meta.url),"utf8");
  assert.match(src,/import pulauSukatan from "@\/assets\/images\/pulau-sukatan-peta\.jpg"/);
  assert.match(src,/\["Pulau Sukatan","Panjang, Jisim dan Isi Padu Cecair",pulauSukatan,/);
  assert.doesNotMatch(src,/pulau-sukatan\.svg/);
  const art=readFileSync(new URL("../src/assets/images/pulau-sukatan-peta.jpg",import.meta.url));
  assert.ok(art.length>30000&&art.length<400000);
  assert.deepEqual([...art.subarray(0,3)],[255,216,255]);
});
