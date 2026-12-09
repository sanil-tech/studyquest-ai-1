import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ANGGARAN_STORY, ANGGARAN_STEPS } from "../base44/shared/kenaliAnggaranLearning.mjs";

const url = name => new URL("../src/components/lesson/" + name + ".jsx", import.meta.url);
const read = name => readFileSync(url(name),"utf8");
function component(name) {
  const mod={exports:{}};
  const js=buildSync({entryPoints:[fileURLToPath(url(name))],write:false,bundle:true,format:"cjs",external:["react"]}).outputFiles[0].text;
  new Function("require","module","exports",js)(createRequire(import.meta.url),mod,mod.exports);
  return mod.exports.default;
}
test("matching jars show three comparable heaps without marks for individual caps",()=>{
  const html=renderToStaticMarkup(React.createElement(component("AnggaranJars"),{
    anchors:ANGGARAN_STORY.anchorCounts, actual:ANGGARAN_STORY.target, phase:"lihat",
  }));
  const jars=[...html.matchAll(/<figure data-est-jar="([^"]+)"[\s\S]*?<\/figure>/g)];
  assert.deepEqual(jars.map(j=>j[1]),["low","suku","high"]);
  assert.deepEqual(jars.map(j=>(j[0].match(/data-est-pile/g)||[]).length),[1,1,1]);
  assert.equal((html.match(/balang-suku-kaca\.webp/g)||[]).length,3);
  assert.equal((html.match(/anggaran-penutup-botol\.webp/g)||[]).length,3);
  assert.match(jars[1][0],/Balang Suku/);
  assert.doesNotMatch(html,/<circle|data-bottle-cap|16 penutup/);
  assert.match(jars[0][0],/10 penutup/);
  assert.match(jars[2][0],/20 penutup/);
});
test("pile height is comparable between samples, but its marks do not encode one per object",()=>{
  const Pile=component("AnggaranPile");
  const renders=[10,16,20].map(count=>renderToStaticMarkup(React.createElement("svg",null,React.createElement(Pile,{count,capacity:20,x:21,width:118,bottom:174,maxHeight:103}))));
  const height=renders.map(svg=>Number(svg.match(/V([\d.]+)/)[1]));
  assert.ok(height[0]>height[1]&&height[1]>height[2]);
  assert.deepEqual(renders.map(svg=>[...svg.matchAll(/<path /g)].length),[4,4,4]);
  assert.deepEqual(renders.map(svg=>[...svg.matchAll(/<image /g)].length),[1,1,1]);
  for (const object of ["blok","pemadam","guli"]) {
    const svg=renderToStaticMarkup(React.createElement("svg",null,React.createElement(Pile,{count:16,capacity:20,x:21,width:118,bottom:174,maxHeight:103,object})));
    assert.ok(svg.includes("anggaran-"+object+".webp"));
  }
});
test("Teroka and the final task only show individual items after the count step; Cuba uses the same rule",()=>{
  const view=read("KenaliAnggaranDraftPreview");
  assert.match(view,/step===3\?<CountKitTray count=\{ANGGARAN_STORY.target\}\/>:<AnggaranJars/);
  assert.match(view,/counted\?<CountKitTray[\s\S]*?<AnggaranJars/);
  assert.match(view,/count=\{actual\} obscure=\{!reveal\}/);
  assert.match(view,/<Trays anchors=\{ANGGARAN_PRACTICE.anchors\}[\s\S]*?reveal=\{revealed\}/);
  assert.match(view,/obscure\?<AnggaranPile[^>]*\/>:Array\.from\(\{length:count\}/);
  assert.doesNotMatch(ANGGARAN_STEPS.slice(0,3).map(s=>s.text).join(" "),/dulang/);
  assert.match(ANGGARAN_STEPS[3].text,/tuang penutup ke dulang/);
});
test("the exact-count diagram and mission ending share the bottle-cap cutout",()=>{
  const study=read("KenaliAnggaranDraftPreview");
  const ending=read("NumberFinaleScene");
  assert.match(study,/obscure\?<AnggaranPile[\s\S]*?Array\.from\(\{length:count\}[\s\S]*?object==="penutup botol"\?<image href=\{BOTTLE_CAP_ART\}/);
  assert.match(ending,/type==="penutup"\?<image href=\{BOTTLE_CAP_ART\}/);
  assert.match(ending,/case "estimate":[\s\S]*?n=\{16\}[^>]*type="penutup"/);
});
