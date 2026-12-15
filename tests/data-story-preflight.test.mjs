import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {checkDataStoryPreflight} from "../src/data/kssr/dataStoryPreflight.mjs";
import {decideStoryDiagramReview,preflightVersion} from "../src/lib/storyDiagramPreflight.mjs";
const read=n=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url),"utf8"));
const drafts=read("draf-studio-bab8"), copy=i=>structuredClone(drafts[i]);
const clips=read("dataLedaClips"), takes=read("dataGroupedTakes");
test("all three Data drafts use the existing authoring template, derive all 30 answers, and require a valid build receipt even with actual art",()=>{
 for(const m of drafts){
  const result=checkDataStoryPreflight(m,{clips:clips[m.id],takes:takes[m.id]});
  assert.equal(result.authoring,true,JSON.stringify(result.errors));
  assert.deepEqual(result.ledger.filter(x=>x.options).map(x=>x.answer),[...m.core,...m.bonus].map(q=>q.answer));
  assert.equal(result.ledger.length,m.teroka.length===5?24:23);
  assert.equal(result.assetsReady,true);
  assert.equal(decideStoryDiagramReview(result,{scope:"visual"}).canReview,false);
 }
});
test("narrative or chart edits require an independent derivation; do not trust the answer key",()=>{
 const collection=copy(0);collection.core[1].answer=collection.core[1].choices.find(k=>k!==collection.core[1].answer);
 assert.ok(checkDataStoryPreflight(collection).errors.some(e=>e.startsWith("teras-2: jawapan")));
 const symbols=copy(1);symbols.core[1].visual.groups.Pisang=3;
 assert.ok(checkDataStoryPreflight(symbols).errors.some(e=>e.startsWith("teras-2: jawapan")));
 const story=copy(2);story.bonus[3].ask="Semua murid bertukar tempat duduk. Adakah jumlah berubah?";
 assert.ok(checkDataStoryPreflight(story).errors.some(e=>e.startsWith("bonus-4: jawapan")));
});
test("decode repeated unlabelled items, but reject colliding explicit IDs and early numeric disclosure",()=>{
 const malformed=copy(0);malformed.core[0].answer="Pilihan yang tidak wujud";
 assert.equal(checkDataStoryPreflight(malformed).authoring,false);
 const dup=copy(0);dup.core[0].visual.objects=["A: botol","A: tin","C: botol"];
 assert.ok(checkDataStoryPreflight(dup).errors.some(e=>e.includes("ID label")));
 const tally=copy(0);tally.core[4].visual.revealCounts=true;
 assert.ok(checkDataStoryPreflight(tally).errors.some(e=>e.startsWith("teras-5: jawapan")));
 const picture=copy(1);picture.core[1].visual.hideCounts=false;
 assert.ok(checkDataStoryPreflight(picture).errors.some(e=>e.startsWith("teras-2: jawapan")));
});
test("wrong symbol scale and unsupported renderer state fail closed; text or plan changes change version",async ()=>{
 const chart=copy(1);chart.core[0].visual.key="1 gambar murid = 2 orang";
 assert.equal(checkDataStoryPreflight(chart).authoring,false);
 const bad=copy(2);bad.teroka[0].visual.kind="guess";
 assert.equal(checkDataStoryPreflight(bad).authoring,false);
 const m=copy(0), a=checkDataStoryPreflight(m); m.opening.task+=" Mulakan di meja.";
 const b=checkDataStoryPreflight(m); assert.notEqual(await preflightVersion(a.packet),await preflightVersion(b.packet));
});
