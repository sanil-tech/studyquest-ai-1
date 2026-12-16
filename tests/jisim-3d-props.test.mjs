import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildSync } from "esbuild";

const {outputFiles:[{text:code}]}=buildSync({entryPoints:["src/components/lesson/Jisim3DProps.jsx"],bundle:true,write:false,format:"cjs",platform:"node",external:["react"]});
const extracted = { exports:{} };
new Function("module","exports","require",code)(extracted,extracted.exports,createRequire(import.meta.url));
const {Jisim3DProp,hasJisim3DProp} = extracted.exports;
const tag=(label, extra={})=>React.createElement(Jisim3DProp,{label,...extra});
const draw=(...props)=>renderToStaticMarkup(React.createElement("svg",null,...props));

test("semua prop rajah Kenali Jisim dipetakan, label piring kosong bukan objek",()=>{
 const drafts=JSON.parse(readFileSync(new URL("../src/data/kssr/draf-studio-bab6.json",import.meta.url),"utf8"));
 const m=drafts.find(x=>x.id==="kenali-jisim");
 assert.ok(m);
 const labels=new Set(Object.values(m).filter(Array.isArray).flatMap(items=>items.flatMap(entry=>{
  const v=entry.visual;
  return v?.objects??v?.labels??(v?.left?[v.left,v.right]:[]);
 })));
 assert.ok(labels.has("Kotak berisi buku"));
 assert.ok(labels.has("Penimbang dua piring"));
 for(const label of labels){
  if(["Kiri","Kanan"].includes(label))assert.equal(hasJisim3DProp(label),false);
  else{
   assert.equal(hasJisim3DProp(label),true,label);
   assert.match(draw(tag(label)),/data-jisim-prop=/);
  }
 }
 assert.equal(hasJisim3DProp("toString"),false);
});

test("kedua-dua kotak mempunyai siluet dan saiz sama; buku hanya muncul apabila diizinkan",()=>{
 const filled=draw(tag("Kotak berisi buku",{showContents:true}));
 const empty=draw(tag("Kotak kosong",{showContents:true}));
 const shellPaths=(svg)=>[...svg.replace(/<g data-jisim-visible-contents="books".*?<\/g>/,"").matchAll(/<path d="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(shellPaths(filled),shellPaths(empty));
 assert.match(filled,/data-jisim-visible-contents="books"/);
 assert.doesNotMatch(empty,/data-jisim-visible-contents=/);
 assert.doesNotMatch(draw(tag("Kotak berisi buku")),/data-jisim-visible-contents=/);
 assert.doesNotMatch(draw(tag("Kotak merah",{showContents:true})),/data-jisim-visible-contents=/);
});

test("prop hiasan tidak mengambil alih klik, label, atau posisi pan; gradien unik",()=>{
 const stacked=draw(tag("Betik",{x:85,y:88}),tag("Mangga",{x:255,y:88}));
 assert.match(stacked,/translate\(85 88\).*translate\(255 88\)/);
 assert.equal((stacked.match(/pointer-events="none"/g)||[]).length,2);
 assert.equal((stacked.match(/aria-hidden="true"/g)||[]).length,2);
 const ids=[...stacked.matchAll(/<linearGradient id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,2);
 assert.doesNotMatch(stacked,/<(?:text|title)\b|Betik|Mangga|lebih berat|lebih ringan|sama berat/);
 assert.equal((stacked.match(/<image\b/g)||[]).length,2);
});

test("atlas buah digunakan pada label BM tanpa mengubah skop sentuhan",()=>{
 for(const label of ["Betik","Mangga","Jambu","Pir","Patung","Batu kecil"]){
  const svg=draw(tag(label));
  assert.match(svg,/https:\/\/media\.base44\.com\/images\/public\//,label);
  assert.match(svg,/pointer-events="none"/,label);
 }
});

test("kotak mangga dan kotak kosong menggunakan cangkerang sama; isi hanya pada kotak merah",()=>{
 const red=draw(tag("Kotak merah berisi mangga",{showContents:true}));
 const green=draw(tag("Kotak hijau kosong",{showContents:true}));
 const paths=s=>Array.from(s.matchAll(/<path d="([^"]+)"/g),x=>x[1]);
 assert.match(red,/data-jisim-visible-contents="mango"/);
 assert.doesNotMatch(green,/data-jisim-visible-contents/);
 assert.doesNotMatch(draw(tag("Kotak merah berisi mangga")),/data-jisim-visible-contents/);
 for(const d of paths(green))assert.ok(paths(red).includes(d),d);
});
