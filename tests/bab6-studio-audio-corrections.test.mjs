import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {buildStudioDraftSpec} from "../src/data/kssr/draftStudioAdapter.mjs";
import {prepareMassPreview,prepareMassQuestions} from "../src/lib/sukatanMassPreview.mjs";
import {applyBab6StudioAudioCorrections as useCorrections} from "../src/data/kssr/applyBab6StudioAudioCorrections.mjs";
const read=n=>JSON.parse(fs.readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url),"utf8"));
const all=read("draf-studio-bab6"),legacy=read("sukatanLedaClips"),pack=read("bab6StudioAudioCorrections");
const get=id=>{
 const draft=all.find(x=>x.id===id), s=buildStudioDraftSpec(draft,{topicNumber:6,topic:"Panjang, Jisim dan Isi Padu Cecair",skTitle:"Unit Bukan Piawai",diagrams:"sukatan-v1",clips:legacy[id]});
 const media=prepareMassPreview(s.story.sukuJourney);
 return {media,questions:prepareMassQuestions(media,s.questions)};
};
const run=id=>{const b=get(id);return useCorrections(b.media,b.questions);};
test("Bab6 corrections bind only in Studio audition; skip live and unknown lessons",()=>{
 for(const id of Object.keys(pack)){
  const x=get(id), w=useCorrections(x.media,x.questions,{live:true});
  assert.equal(w.media,x.media);assert.equal(w.questions,x.questions);
  const z=useCorrections({...x.media,releaseReady:true},x.questions);assert.equal(z.media.draftAudioCorrections,undefined);
 }
 const x=get("kenali-cecair"), z=useCorrections(x.media,x.questions);assert.equal(z.media,x.media);
});
test("Betik shares one replacement in four named slots; Mangga and unrelated prompts remain byte-identical",()=>{
 const before=get("kenali-jisim").media, now=run("kenali-jisim").media;
 const four=["cuba-0-0-pilihan-0","cuba-0-1-pilihan-0","cuba-0-2-pilihan-1","soalan-2-pilihan-1"];
 assert.equal(new Set(four.map(k=>now.clips[k])).size,1);
 for(const k of four){assert.notEqual(now.clips[k],before.clips[k]);assert.equal(now.scripts[k],"Betik.");}
 for(const [k,v] of Object.entries(before.scripts).filter(([,v])=>v==="Mangga."))assert.equal(now.clips[k],before.clips[k],k);
});
test("Paket/Gambar options use grouped audio in displayed order without reviving the rejected separate URLs",()=>{
 const b=get("ukur-jisim"), a=run("ukur-jisim");
 for(const [k,count] of [["cuba-1-2",2],["soalan-2",3]]){
  const x=a.media.choiceTakes[k], take=pack["ukur-jisim"].takes[k];
  assert.equal(x.url,take.url);assert.equal(x.windows.length,count);assert.equal(x.intro,b.media.clips[x.stemKey]);
  assert.equal(x.windows.every(([l,h],i)=>h>l&&h<=take.duration&&(!i||x.windows[i-1][1]<=l)),true);
  for(let i=0;i<count;i++)assert.equal(a.media.clips[k+"-pilihan-"+i],undefined);
 }
 assert.equal(a.media.clips.opening,pack["ukur-jisim"].clips.opening.url);
 assert.match(a.media.scripts.opening,/Bunyi air sungai/);
 assert.deepEqual(a.questions.map(q=>q.correct_index),b.questions.map(q=>q.correct_index));
});
test("Ukur Panjang keeps Kayu A correct with approved A,B,C files; lima and tindih use previously prepared Leda",()=>{
 const b=get("ukur-panjang"),a=run("ukur-panjang");
 assert.deepEqual(a.questions[5].options,["Kayu A","Kayu B","Kayu C"]);
 assert.equal(a.questions[5].options[a.questions[5].correct_index],b.questions[5].options[b.questions[5].correct_index]);
 for(let i=0;i<3;i++)assert.equal(a.media.clips["soalan-5-pilihan-"+i],pack["ukur-panjang"].clips["soalan-5-pilihan-"+i].url);
 assert.equal(a.media.clips["soalan-7-pilihan-0"],pack["ukur-panjang"].clips["soalan-7-pilihan-0"].url);
 assert.equal(a.media.clips.closing,pack["ukur-panjang"].clips.closing.url);
});
test("Kenali Panjang new ribbon/trees and master take use exact current words; no unrelated bank changes",()=>{
 const b=get("kenali-panjang"),a=run("kenali-panjang");
 assert.deepEqual(a.questions,b.questions);assert.equal(a.media.pendingRibbonAudio.length,0);
 assert.equal(a.media.choiceTakes["soalan-0"].windows.length,3);
 assert.equal(a.media.choiceTakes["soalan-0"].intro,null);assert.equal(a.media.clips["soalan-0-stem"],undefined);
 assert.equal(a.media.clips["teroka-3"],b.media.clips["teroka-3"]);
});
test("a stale script, invalid timing or spoofed URL cannot replace audio",()=>{
 const x=get("ukur-jisim"), fake=structuredClone(pack);
 fake["ukur-jisim"].clips.opening.text="Skrip lama";
 fake["ukur-jisim"].clips.closing.url="https://example.com/a.wav";
 fake["ukur-jisim"].takes["soalan-2"].windows=[[0,1],[.5,2],[4,6]];
 const y=useCorrections(x.media,x.questions,{manifest:fake});
 assert.equal(y.media.clips.opening,undefined);assert.equal(y.media.clips.closing,undefined);assert.equal(y.media.choiceTakes["soalan-2"],undefined);
});
test("the reben feedback has its own exact Leda clip, separate from the alignment instruction",()=>{
 const b=get("kenali-panjang"), a=run("kenali-panjang"), k="teroka-reben-rapat-disahkan";
 assert.equal(a.media.scripts[k],"Kedua-dua hujung kiri kini pada garisan mula yang sama.");
 assert.equal(a.media.clips[k],pack["kenali-panjang"].clips[k].url);
 assert.notEqual(a.media.clips[k],a.media.clips["teroka-0"]);
 assert.equal(useCorrections(b.media,b.questions,{live:true}).media.clips[k],undefined);
 const stale=structuredClone(pack);stale["kenali-panjang"].clips[k].text="Skrip lain.";
 assert.equal(useCorrections(b.media,b.questions,{manifest:stale}).media.clips[k],undefined);
});
test("nine exact interactive clips fill the previously silent affordances and do not enter live payloads",async()=>{
 const {BAB6_INTERACTION_SCRIPTS,bab6InteractionCue,bab6CubeStatus}=await import("../src/data/kssr/bab6InteractionAudio.mjs");
 let count=0;
 for(const [kind,scripts] of Object.entries(BAB6_INTERACTION_SCRIPTS)){
  const before=get(kind), draft=run(kind).media, live=useCorrections(before.media,before.questions,{live:true}).media;
  for(const [slot,text] of Object.entries(scripts)){
   count++;assert.equal(draft.scripts[slot],text);assert.equal(draft.clips[slot],pack[kind].clips[slot].url);assert.equal(live.clips[slot],undefined);
   assert.equal(pack[kind].clips[slot].text,text);
  }
 }
 assert.equal(count,9);
 assert.equal(bab6InteractionCue(),null);
 assert.equal(bab6InteractionCue({ribbonStage:"compare"}),null);
 assert.equal(bab6InteractionCue({ribbonStage:"compare",ribbonRecapReady:true}),"teroka-reben-rumusan");
 assert.equal(bab6InteractionCue({fruitIllustration:true}),null);
 assert.equal(bab6InteractionCue({fruitIllustration:true,fruitPlaced:true}),"teroka-buah-diletak");
 assert.equal(bab6InteractionCue({massSetup:true,massObject:true}),"teroka-kantung-diletak");
 assert.equal(bab6InteractionCue({massBalance:true,count:0,target:5}),null);
 assert.deepEqual([1,2,3,4,5].map(n=>bab6InteractionCue({massBalance:true,count:n,target:5})),["teroka-kiub-1","teroka-kiub-2","teroka-kiub-3","teroka-kiub-4","teroka-kiub-seimbang-5"]);
 assert.equal(bab6InteractionCue({massBalance:true,count:4,target:4}),null);
 assert.match(bab6CubeStatus(5,5),/sama berat dengan 5 kiub/);
});
