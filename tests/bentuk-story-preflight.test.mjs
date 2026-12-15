import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {checkBentukStoryPreflight,bentukProfiles} from "../src/data/kssr/bentukStoryPreflight.mjs";
import {preflightVersion,decideStoryDiagramReview} from "../src/lib/storyDiagramPreflight.mjs";
const read=n=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url),"utf8"));
const [ds,vs,arts,stems,clips,takes]=["draf-studio-bab7","draf-visual-bab7","bentukStoryMedia","bentukPreflightQuestionStems","bentukLedaClips","bentukGroupedTakes"].map(read);
const clone=id=>structuredClone([ds.find(d=>d.id===id),vs[id],arts[id],stems[id],clips[id],takes[id]]);
const id3="pola-bentuk-3d", id2="pola-bentuk-2d", end="selesaikan-bentuk";
test("all nine authoring misi read the actual Studio drafts and 90 independent answers",()=>{
 for(const id of Object.keys(bentukProfiles)){
  const args=clone(id), c=checkBentukStoryPreflight(...args);
  assert.equal(c.authoring,true,JSON.stringify(c.errors));
  assert.equal(c.ledger.filter(r=>r.options).length,10);
  const a=c.packet.spec.art;
  assert.equal(a.opening.url,a.ending.url);assert.equal(a.opening.panel,"top");assert.equal(a.ending.panel,"bottom");
  assert.equal(decideStoryDiagramReview(c,{scope:"visual"}).canReview,false);
 }
 assert.equal(Object.keys(bentukProfiles).length,9);
 assert.equal(checkBentukStoryPreflight({id:"unknown"}).authoring,false);
});
test("answer and ordered slots fail closed if the art/state disagrees",()=>{
 const a=clone(id3);a[0].core[0].answer="Kon";
 assert.ok(checkBentukStoryPreflight(...a).errors.some(e=>e.startsWith("teras-1: jawapan")));
 const b=clone(id2);b[1].core[0].tokens[0]="segi-empat-sama";
 assert.ok(checkBentukStoryPreflight(...b).errors.some(e=>e.startsWith("teras-1: jawapan")));
 const c=clone(id2);c[0].cuba[1].tapOrder.reverse();
 assert.ok(checkBentukStoryPreflight(...c).errors.some(e=>e.startsWith("cuba-1: pilihan")));
});
test("trace rejects early reveal, accepts valid seven-sided pairs in both orders, and rejects a locked order",()=>{
 const a=clone(end);a[1].core[0].stage="done";
 assert.ok(checkBentukStoryPreflight(...a).errors.some(e=>e.startsWith("teras-1:")));
 const noFeedback=clone("kenali-bentuk-2d");delete noFeedback[1].cuba[0].showResult;
 assert.ok(checkBentukStoryPreflight(...noFeedback).errors.some(e=>e.startsWith("cuba-0:")));
 const b=clone(end);b[0].cuba[3].completion.orderIndependent=false;
 assert.ok(checkBentukStoryPreflight(...b).errors.some(e=>e.startsWith("cuba-3: pilihan")));
 const c=clone(end);c[0].cuba[3].completion.acceptedPairs[0]=["Segi empat tepat","Segi empat sama"];
 assert.ok(checkBentukStoryPreflight(...c).errors.some(e=>e.startsWith("cuba-3: pilihan")));
});
test("reworded stem is unsupported and art-fingerprint cannot be reused after change",async ()=>{
 const a=clone(id3);a[0].core[0].ask="Cari blok pada petak lain.";
 assert.ok(checkBentukStoryPreflight(...a).errors.some(e=>e.startsWith("teras-1: jawapan")));
 const b=clone(id3), before=checkBentukStoryPreflight(...b);
 b[2].pairUrl=b[2].pairUrl.replace("bab7-pola-misi-pair","bab7-pola-pasangan-baharu");
 const after=checkBentukStoryPreflight(...b);
 assert.notEqual(await preflightVersion(before.packet),await preflightVersion(after.packet));
 assert.equal(decideStoryDiagramReview(after,{scope:"visual",version:await preflightVersion(after.packet),receipt:{version:await preflightVersion(before.packet)}}).canReview,false);
});
