import {test} from "node:test";
import assert from "node:assert/strict";
import {preflightVersion,decideStoryDiagramReview,validateStoryDiagramPreflight} from "../src/lib/storyDiagramPreflight.mjs";
import {readStudioPreflight,studioPreflightVersion} from "../scripts/check-story-diagram-preflight.mjs";

const check=readStudioPreflight();const version=await studioPreflightVersion(check);
const receipt={version,artifact:"fixture-test",suiteHash:"a".repeat(64),engine:"browser",screens:[320,390,768,1024].map(width=>({width,pass:true})),cases:Object.fromEntries(check.packet.spec.renderCases.map(id=>[id,{pass:true}])),motion:{normal:true,reduced:true},actualGeometry:true};
test("rintis berasaskan kurikulum mempunyai 23 kad, jawapan berpunca daripada rajah dan skop PO sahaja",()=>{
 assert.deepEqual(check.errors,[]);
 assert.equal(check.ledger.length,23);
 assert.equal(check.ledger.filter(r=>r.phase==="Pengukuhan").length,5);
 assert.equal(check.ledger.filter(r=>r.phase==="Bonus").length,5);
 assert.equal(check.packet.spec.scope,"po-preview-successor");
 assert.equal(check.ledger.find(r=>r.id==="cuba-0").diagram.objectId,"red");
 assert.match(check.ledger.find(r=>r.id==="misi-berjaya").copy.text,/tiga kiub, merah dengan lima/);
});
test("ujian sumber sahaja, saiz hilang, gerakan dikurangkan hilang, dan hash lapuk tidak membuka gate",()=>{
 assert.equal(decideStoryDiagramReview(check,{version}).canReview,false);
 assert.equal(decideStoryDiagramReview(check,{version,receipt:{...receipt,screens:receipt.screens.slice(1)}}).canReview,false);
 assert.equal(decideStoryDiagramReview(check,{version,receipt:{...receipt,motion:{normal:true}}}).canReview,false);
 assert.equal(decideStoryDiagramReview(check,{version,receipt:{...receipt,version:"0".repeat(64)}}).canReview,false);
 assert.equal(decideStoryDiagramReview(check,{version,receipt:{...receipt,actualGeometry:false}}).canReview,false);
 assert.equal(decideStoryDiagramReview(check,{version,receipt,scope:"full"}).canReview,false);
 assert.equal(decideStoryDiagramReview(check,{version,receipt}).status,"Sedia Disemak (visual/pedagogi sahaja)");
});
test("hash berubah jika kapsyen, ambang timbang atau logik aset dipinda",async()=>{
 const p=structuredClone(check.packet);p.ledger.find(r=>r.id==="misi").copy.caption+=" Perubahan";
 assert.notEqual(await preflightVersion(p),await preflightVersion(check.packet));
 assert.notEqual(await preflightVersion({content:p,rendererSources:["svg-a"]}),await preflightVersion({content:p,rendererSources:["svg-b"]}));
});
test("soalan salah, aset penutup tidak berpasangan dan kiub terapung tersenarai sebagai regresi",()=>{
 assert.ok(check.packet.spec.renderCases.includes("balance-anchor"));
 assert.ok(check.packet.spec.renderCases.includes("asset-fallback"));
 const draft={kind:"x",preflight:{...check.packet.spec,art:{...check.packet.spec.art,ending:{...check.packet.spec.art.ending,reference:"wrong"}}},spCodes:["6.1.2","6.1.3"],opening:{greeting:"Hai"},closing:{},explore:[],practice:[],cards:[]};
 const a=validateStoryDiagramPreflight(draft,[]);
 assert.equal(a.authoring,false);assert.match(a.errors.join(" "),/penutup mesti merujuk/);
});
