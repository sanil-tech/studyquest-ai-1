import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {preflightVersion,decideStoryDiagramReview,validateStoryDiagramPreflight,verifyExistingAudio} from "../src/lib/storyDiagramPreflight.mjs";
import {diagramProblem,deriveDiagramAnswer} from "../src/lib/storyDiagramContracts.mjs";
import {readStudioPreflight,studioPreflightVersion} from "../scripts/check-story-diagram-preflight.mjs";
const read=p=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+p,import.meta.url)));
const check=readStudioPreflight(), version=await studioPreflightVersion(check), hash="a".repeat(64);
const assets=Object.fromEntries(Object.values(check.packet.spec.art).map(a=>[a.assetId,{url:a.url,sha256:hash}]));
const buildEvidence={buildHash:hash,suiteHash:hash,assets:Object.fromEntries(Object.keys(assets).map(id=>[id,hash]))};
const screens=[320,390,768,1024].flatMap(width=>["normal","reduce"].map(motion=>({width,observedWidth:width,scrollWidth:width,motion,mediaMatches:motion==="reduce",cssOverride:false,screenshotSha256:hash})));
const receipt={version,assets,artifact:"fixture-test",buildHash:hash,suiteHash:hash,engine:"browser",screens,cases:Object.fromEntries(check.packet.spec.renderCases.map(id=>[id,{pass:true,evidenceSha256:hash}])),geometry:[{expected:3,observed:3,unique:3,inBounds:3,maxOffsetPx:3}]};
const verdict=(data=receipt,replaces={})=>decideStoryDiagramReview(check,{version,receipt:data,buildEvidence,...replaces});
test("rintis Kurikulum: 23 kad, 20 rajah, 5+5 dan skop tidak boleh terbit",()=>{
 assert.deepEqual(check.errors,[]);assert.equal(check.ledger.length,23);
 assert.equal(check.ledger.filter(r=>r.phase==="Pengukuhan").length,5);
 assert.equal(check.ledger.filter(r=>r.phase==="Bonus").length,5);
 assert.equal(check.packet.spec.scope,"po-preview-successor");
 assert.equal(check.ledger.find(r=>r.id==="cuba-0").diagram.objectId,"red");
 assert.match(check.ledger.find(r=>r.id==="misi-berjaya").copy.text,/tiga kiub, merah dengan lima/);
});
test("tujuh misi Bab6 menggunakan kontrak sedia ada dan semua 70 jawapan diperoleh daripada rajah",()=>{
 const ids=read("draf-studio-bab6.json").map(m=>m.id);assert.equal(ids.length,7);
 for(const mission of ids){
  const s=readStudioPreflight({chapter:6,mission});
  assert.deepEqual(s.errors,[],mission);assert.ok(s.authoring&&s.assetsReady);
  for(const r of s.ledger.filter(r=>r.options))assert.equal(deriveDiagramAnswer(r.state.rule,r.diagram),r.answer);
 }
 assert.equal(readStudioPreflight({chapter:5,mission:"ukur-jisim"}).authoring,false);
 assert.equal(readStudioPreflight({chapter:4,mission:"ukur-jisim"}).authoring,false);
});
test("hanya bukti versi, binaan, sut, aset sebenar, koordinat dan gerakan asli boleh lulus visual",()=>{
 assert.equal(verdict(null).canReview,false);
 assert.equal(verdict({...receipt,screens:receipt.screens.slice(1)}).canReview,false);
 assert.equal(verdict({...receipt,screens:receipt.screens.map(s=>({...s,mediaMatches:false,cssOverride:true}))}).canReview,false);
 assert.equal(verdict({...receipt,version:"0".repeat(64)}).canReview,false);
 assert.equal(verdict({...receipt,geometry:[]}).canReview,false);
 assert.equal(verdict({...receipt,geometry:[{...receipt.geometry[0],maxOffsetPx:20}]}).canReview,false);
 assert.equal(verdict({...receipt,geometry:[{...receipt.geometry[0],inBounds:2}]}).canReview,false);
 assert.equal(verdict({...receipt,cases:{"balance-anchor":{pass:true}}}).canReview,false);
 assert.equal(verdict(receipt,{buildEvidence:{...buildEvidence,suiteHash:"c".repeat(64)}}).canReview,false);
 assert.equal(verdict({...receipt,assets:{}}).canReview,false);
 assert.equal(verdict(receipt,{scope:"full"}).canReview,false);
 assert.equal(verdict().status,"Sedia Disemak (visual/pedagogi sahaja)");
});
test("aset terancang dibenarkan sebelum penjanaan tetapi tidak dianggap sedia disemak",()=>{
 const original=check.packet.spec;
 const spec={...original,art:{...original.art,ending:{...original.art.ending,url:null,assetState:"planned",prompt:"Sudut sama, kantung hijau di dulang."}}};
 const d={kind:"x",preflight:spec,spCodes:spec.curriculum.sp,opening:{greeting:"Hai"},closing:{},explore:[],practice:[],cards:[]};
 const a=validateStoryDiagramPreflight(d,[]);assert.equal(a.assetsReady,false);
 assert.doesNotMatch(a.errors.join(" "),/penutup mesti merujuk/);
 assert.match(decideStoryDiagramReview({...check,assetsReady:false},{version,receipt,buildEvidence}).errors.join(" "),/aset sebenar/);
});
test("hash berubah jika kapsyen, geometri, prop atau pemapar dipinda",async()=>{
 const p=structuredClone(check.packet);
 for(const mutate of [x=>x.ledger.find(r=>r.id==="misi").copy.caption+=" X",x=>x.ledger.find(r=>r.id==="cuba-0").diagram.total++,x=>x.spec.props.red+=" X"]){
  mutate(p);assert.notEqual(await preflightVersion(p),await preflightVersion(check.packet));
 }
 assert.notEqual(await preflightVersion({content:p,rendererSources:["svg-a"]}),await preflightVersion({content:p,rendererSources:["svg-b"]}));
});
test("jenis tidak diketahui, kepadatan palsu, banding paras tidak seiras dan kebocoran jejak ditolak",()=>{
 const v=(kind,mode,rest)=>({kind,mode,...rest});
 assert.match(diagramProblem(v("fake","record",{})),/belum disokong/);
 assert.match(diagramProblem(v("body","body-compare",{total:100,object:"Meja",rows:[{label:"Jengkal kecil",amount:5,unitSize:21}]})),/tidak sah/);
 assert.match(diagramProblem(v("volume","levels",{quarters:4,identical:false,shape:"straight-sided",rows:[{label:"A",amount:4}]})),/tidak sah/);
 assert.match(diagramProblem({kind:"shape-trace",form:"kubus",result:"segi-empat-sama",stage:"trace",showResult:"always"}),/tidak sah/);
 assert.equal(deriveDiagramAnswer({kind:"most"},v("volume","pour",{total:4,placed:1})),null);
 assert.equal(deriveDiagramAnswer({kind:"greatest"},v("length","align",{rows:[{label:"A",amount:4},{label:"B",amount:7}]})),"B");
 assert.equal(diagramProblem(v("clock","analogue",{hour:12,minute:0,origin:"center"})),null);
 assert.match(diagramProblem(v("clock","analogue",{hour:14,minute:60,origin:"center"})),/tidak sah/);
 assert.equal(diagramProblem({kind:"data",mode:"pictograph",unit:1,title:"Dalam kelas",series:[{id:"a",label:"A",count:0}]}),null);
});
test("96 padanan fail tidak menyamar sebagai sebutan diluluskan; skrip lapuk gagal padan",async()=>{
 const manifest=read("storyDiagramAudioEvidence.json"), verified=await verifyExistingAudio(check,manifest);
 assert.equal(verified.verifiedAudioSlots,96);assert.equal(verified.audioPending.length,12);assert.equal(verified.audioVoiceReview,"not_verified");
 const stale=structuredClone(manifest);stale.slots["bonus-done"].scriptSha256=hash;
 assert.equal((await verifyExistingAudio(check,stale)).verifiedAudioSlots,95);
});
