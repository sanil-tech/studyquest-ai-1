import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {build} from "esbuild";
import {createRequire} from "node:module";
const {outputFiles:[{text}]}=await build({entryPoints:["src/components/lesson/SukatanDiagram.jsx"],bundle:true,write:false,format:"cjs",platform:"node",external:["react"],loader:{".css":"empty",".jpg":"empty",".webp":"empty",".png":"empty",".svg":"empty"}});
const module={exports:{}};
new Function("module","exports","require",text)(module,module.exports,createRequire(import.meta.url));
const {default:Diagram,RibbonTeachingDiagram}=module.exports;
const missions=JSON.parse(readFileSync("src/data/kssr/draf-studio-bab6.json","utf8"));
const areas=["teroka","cuba","ingat","core","bonus"];
const view=(C,p)=>renderToStaticMarkup(React.createElement(C,p));
for(const id of ["kenali-panjang","kenali-jisim"])test(id+" : semua 20 rajah berada dalam tema pratonton yang tepat",()=>{
 const mission=missions.find(m=>m.id===id);
 const specs=areas.flatMap(k=>mission[k].map(s=>s.visual));
 assert.equal(specs.length,20);
 for(const [i,spec] of specs.entries()){
  const base=view(Diagram,{spec});
  const rich=view(Diagram,{spec,visualTheme:id});
  assert.match(rich,/Rajah sukatan/);
  if(id==="kenali-panjang"){assert.match(rich,/data-panjang-(surface|prop)/,String(i));assert.doesNotMatch(base,/data-panjang-(surface|prop)/);}
  else if(spec.showObjects!==false){assert.match(rich,/data-jisim-prop=/,String(i));assert.doesNotMatch(base,/data-jisim-prop=/);}
  assert.equal((base.match(/data-piring=/g)||[]).length,(rich.match(/data-piring=/g)||[]).length,"pan count");
  for(const row of spec.rows||[]){assert.ok(rich.includes(row.label));}
 }
});
test("reben mula teranjak, guna satu garisan dan kekal panjang apabila digerakkan",()=>{
 const [align,compare]=missions[0].teroka.map(v=>v.visual);
 const before=view(RibbonTeachingDiagram,{spec:align,aligned:false});
 const after=view(RibbonTeachingDiagram,{spec:align,aligned:true});
 const finish=view(RibbonTeachingDiagram,{spec:compare,aligned:false});
 const lengths=html=>[...html.matchAll(/data-ribbon-length="(\d+)"/g)].map(m=>Number(m[1]));
 assert.deepEqual(lengths(before),lengths(after));
 assert.deepEqual(lengths(after),lengths(finish));
 assert.equal((after.match(/data-ribbon-origin="shared"/g)||[]).length,1);
 assert.match(before,/data-ribbon-aligned="no"/);
 assert.match(after,/data-ribbon-aligned="yes"/);
 assert.doesNotMatch(before,/data-ribbon-end/);
 assert.equal((finish.match(/data-ribbon-end=/g)||[]).length,2);
});

test("Teroka 2: piring kosong mendatar dahulu, kemudian dua buah dan lengan jelas",()=>{
  const spec=missions.find(x=>x.id==="kenali-jisim").teroka[1].visual;
  const drawDemo=demoWeigh=>view(Diagram,{spec,visualTheme:"kenali-jisim",showEmptyBaseline:true,demoWeigh});
  const empty=drawDemo(0), filled=drawDemo(2);
  assert.match(empty,/Penimbang kosong\. Kedua-dua piring sama tinggi\./);
  assert.match(empty,/Piring kiri.*Piring kanan/);
  assert.doesNotMatch(empty,/data-jisim-prop=/);
  assert.equal((empty.match(/translateY\(0px\)/g)||[]).length,2);
  assert.match(filled,/Dua buah di atas penimbang\. Perhatikan kedudukan kedua-dua piring\./);
  assert.doesNotMatch(filled,/Piring betik turun|Piring mangga naik/);
  assert.match(filled,/data-jisim-prop="papaya".*data-jisim-prop="mango"/);
  assert.match(filled,/translateY\(15px\).*translateY\(-15px\)/);
  assert.match(filled,/gradientUnits="userSpaceOnUse"/);
  assert.equal((filled.match(/clip-path="url\(#jisim[^"]+-cell\)"/g)||[]).length,2);
});
