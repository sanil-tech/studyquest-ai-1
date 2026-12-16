import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import {buildStudioDraftSpec} from "../src/data/kssr/draftStudioAdapter.mjs";
import {prepareJisimFruitStudy,JISIM_FRUIT_SCRIPTS} from "../src/data/kssr/bab6JisimFruitStory.mjs";
import {applyBab6StudioAudioCorrections} from "../src/data/kssr/applyBab6StudioAudioCorrections.mjs";
const dir="../src/data/kssr/";
const read=name=>JSON.parse(fs.readFileSync(new URL(dir+name+".json",import.meta.url)));
const d=read("draf-studio-bab6").find(m=>m.id==="kenali-jisim");
const c=read("sukatanLedaClips")["kenali-jisim"];
const s=buildStudioDraftSpec(d,{topicNumber:6,topic:"Panjang, Jisim dan Isi Padu Cecair",skTitle:"Unit Bukan Piawai",diagrams:"sukatan-v1",clips:c});
const old=s.story.sukuJourney;
test("the mission is fruit, same-size boxes demonstrate why weight must be checked, then weigh the same fruit",()=>{
 const now=prepareJisimFruitStudy(old);
 assert.match(now.opening.text,/betik.+mangga/iu);
 assert.match(now.explore[0].say,/kotak ini sama saiz.+Kotak merah ada mangga.+Kotak hijau kosong.+tak semestinya sama berat.+timbang betik dan mangga/iu);
 assert.deepEqual(now.explore[0].visual.objects,["Kotak merah berisi mangga","Kotak hijau kosong"]);
 assert.strictEqual(now.explore[1],old.explore[1]);
 assert.strictEqual(now.explore[2],old.explore[2]);
 assert.equal(now.explore[3].visual.left,now.practice[1].visual.left);
 assert.equal(now.explore[3].visual.right,now.practice[1].visual.right);
 assert.equal(now.explore[3].visual.tilt,0);
 assert.match(now.cards[3].back,/mangga/iu);
 assert.match(now.closing.text,/mangga lebih ringan/iu);
 for(const [k,v] of Object.entries(JISIM_FRUIT_SCRIPTS)){assert.equal(now.scripts[k],v);assert.equal(now.clips[k],undefined);}
});
test("live, released and changed-source drafts do not receive the overlay; assessment stays unchanged",()=>{
 assert.strictEqual(prepareJisimFruitStudy(old,{live:true}),old);
 const released={...old,releaseReady:true};assert.strictEqual(prepareJisimFruitStudy(released),released);
 const changed=structuredClone(old);changed.explore[0].visual.objects=["Lain"];assert.strictEqual(prepareJisimFruitStudy(changed),changed);
 const a=applyBab6StudioAudioCorrections(old,s.questions);assert.strictEqual(a.questions,s.questions);
 for(const key of ["opening","teroka-1","teroka-2","cuba-0-0","closing"]){
  assert.equal(a.media.scripts[key],old.scripts[key]);
 }
 assert.equal(applyBab6StudioAudioCorrections(old,s.questions,{live:true}).media,old);
});

test("guided second placement hides the completed red box or papaya, and reads only the remaining object",async()=>{
 const {prepareJisimPlacementPreview,jisimPlacementAudio}=await import("../src/data/kssr/bab6JisimFruitStory.mjs");
 const before=applyBab6StudioAudioCorrections(old,s.questions).media;
 const now=prepareJisimPlacementPreview(before);
 for(const [i,first,next] of [[0,"Betik","Mangga"],[1,"Kotak merah","Kotak hijau"]]){
  const prefix="cuba-"+i+"-1";
  assert.deepEqual(now.practice[i].steps[0].options,[first,next]);
  assert.deepEqual(now.practice[i].steps[1].options,[next]);
  assert.deepEqual(now.practice[i].steps[2],before.practice[i].steps[2]);
  assert.equal(now.scripts[prefix+"-pilihan-0"],next+".");
  assert.equal(now.scripts[prefix+"-pilihan-1"],undefined);
  const plan=jisimPlacementAudio(now,i,1,now.practice[i].steps[1]);
  assert.equal(plan.length,2);assert.equal(plan[1].url,before.clips[prefix+"-pilihan-1"]);
  assert.notEqual(plan[1].url,before.clips[prefix+"-pilihan-0"]);
 }
 assert.strictEqual(prepareJisimPlacementPreview(before,true),before);
});
