import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import test from "node:test";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {build} from "esbuild";
import {prepareMassPreview,equalMassState,MASS_GUIDE_COPY} from "../src/lib/sukatanMassPreview.mjs";
const file=JSON.parse(readFileSync("src/data/kssr/draf-studio-bab6.json","utf8")).find(v=>v.id==="ukur-jisim");
const authoredClips=JSON.parse(readFileSync("src/data/kssr/sukatanLedaClips.json","utf8"))["ukur-jisim"];
const clipLinks=Object.fromEntries(Object.entries(authoredClips).map(([k,v])=>[k,v.url]));
const raw={kind:"ukur-jisim",explore:file.teroka,practice:file.cuba,opening:file.opening,closing:file.closing,clips:clipLinks,choiceTakes:{"cuba-1-2":{url:"old group"}}};
const media=prepareMassPreview(raw);
const result=await build({entryPoints:["src/components/lesson/SukatanDiagram.jsx"],bundle:true,write:false,format:"cjs",platform:"node",external:["react"],loader:{".css":"empty",".jpg":"empty",".webp":"empty",".png":"empty",".svg":"empty"}});
const module={exports:{}};new Function("module","exports","require",result.outputFiles[0].text)(module,module.exports,createRequire(import.meta.url));
const Diagram=module.exports.default;
const render=(spec,extra={})=>renderToStaticMarkup(React.createElement(Diagram,{spec,visualTheme:"ukur-jisim",...extra}));
test("perubahan pedagogi hanya pratonton; bahan dan bilangan unit kekal",()=>{
 assert.equal(prepareMassPreview(raw,true),raw);
 assert.equal(prepareMassPreview({...raw,kind:"kenali-jisim"}).massPreview,undefined);
 assert.match(media.explore[1].say,/Berapa kiub.*kedua-dua piring sama tinggi.*kira/);
 assert.match(media.explore[2].say,/setiap kiub sama jisim/);
 assert.equal(raw.explore[0].say,file.teroka[0].say);
 assert.equal(media.practice[0].steps[0].say,MASS_GUIDE_COPY.practice);
 assert.equal(media.practice[0].steps.filter(x=>x.target==="Tambah satu kiub").length,5);
 assert.equal(media.practice[0].steps.at(-1).target,"Sudah seimbang");
 for(const k of ["cuba-1-2-pilihan-0","cuba-1-2-pilihan-1","teroka-0","teroka-1","teroka-2","cuba-0-0","cuba-0-5"])assert.equal(media.clips[k],undefined);
 assert.equal(media.choiceTakes["cuba-1-2"],undefined);
 assert.equal(media.clips["cuba-1-2"],raw.clips["cuba-1-2"]);
 assert.equal(media.clips.opening,undefined);
 assert.equal(media.clips.closing,undefined);
 assert.match(media.opening.caption,/dua kantung.*Hanya satu/);
 assert.match(media.opening.text,/Suku menunjuk penimbang/);
 assert.match(media.closing.caption,/kantung hijau di dalam dulang/);
 assert.match(media.closing.text,/tiga kiub, merah dengan lima/);
 assert.match(media.closing.text,/semua kiub sama berat/i);
 assert.equal(prepareMassPreview(raw,true).clips.opening,raw.clips.opening);
});
test("semua 20 rajah subtopik menggunakan gaya baharu, tema live tidak ditukar",()=>{
 const diagrams=["teroka","cuba","ingat","core","bonus"].flatMap(k=>file[k].map(v=>v.visual));
 assert.equal(diagrams.length,20);
 for (const spec of diagrams) {
  assert.match(render(spec),new RegExp("data-mass-visual=\x22"+spec.mode+"\x22"),spec.mode);
  assert.doesNotMatch(render(spec,{visualTheme:undefined}),/data-mass-visual=/);
 }
 const prop=render(file.cuba[1].visual,{phase:2,task:file.cuba[1]});
 assert.equal([...prop.matchAll(/data-weight-count="(\d+)"/g)].map(x=>x[1]).join(","),"4,2");
 assert.equal((prop.match(/data-jisim-prop="box"/g)||[]).length,2);
 const sets=render(file.core[3].visual);
 assert.match(sets,/data-weight-count/);
 assert.equal((sets.match(/data-mass-evidence="level-pans"/g)||[]).length,1);
 assert.equal((sets.match(/data-mass-evidence="different-pans"/g)||[]).length,2);
 assert.match(sets,/Kiub kayu dan kiub logam/);assert.match(sets,/Paras air berbeza/);
 const choices=render(file.core[2].visual);
 assert.match(choices,/data-mass-scale="true"/);
 assert.deepEqual([...choices.matchAll(/data-weight-count="(\d+)"/g)].map(x=>Number(x[1])),[4,5,6]);
 assert.equal((choices.match(/data-jisim-prop="pouch"/g)||[]).length,3);
 assert.doesNotMatch(choices,/Piring kiri|Piring kanan|data-balance-line/);
 for(let i=0;i<3;i++)assert.equal(media.clips["soalan-2-pilihan-"+i],undefined);
 assert.equal(media.clips["soalan-2-stem"],raw.clips["soalan-2-stem"]);
});
test("kiub bertambah satu demi satu; lima dan hanya lima mengimbangkan kantung merah",()=>{
 const v=file.cuba[0];
 for(let i=0;i<=5;i++){
  const state=equalMassState(i,5);const svg=render(v.visual,{task:v,phase:i});
  assert.equal(state.balanced,i===5);
  assert.match(svg,new RegExp("data-weight-count=\x22"+i+"\x22"));
  assert.equal(svg.includes("data-balance-line"),i===5);
  assert.match(svg,i===5?/Kedua-dua piring sama tinggi/:/Piring kantung lebih rendah/);
 }
 assert.equal(equalMassState(6,5).count,5);
 const empty=render(file.teroka[0].visual,{demoWeight:{object:false,count:0}});
 assert.match(empty,/Dua piring kosong sama tinggi/);assert.doesNotMatch(empty,/data-jisim-prop="pouch"/);
 const bag=render(file.teroka[0].visual,{demoWeight:{object:true,count:0}});
 assert.match(bag,/data-jisim-prop="pouch"/);
 const bonus=render(file.bonus[1].visual);
 assert.match(bonus,/data-weight-count="4"/);assert.match(bonus,/data-weight-count="6"/);
 assert.match(bonus,/#859DAE/);assert.match(bonus,/#D6AC68/);
});
