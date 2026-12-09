import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ANGGARAN_STORY, ANGGARAN_STEPS } from "../base44/shared/kenaliAnggaranLearning.mjs";

const read = name => readFileSync(new URL("../src/components/lesson/" + name + ".jsx", import.meta.url),"utf8");
test("matching jars show exact groups of 10, 16, 20 without announcing 16 before counting",()=>{
  const mod = {exports:{}};
  const js = transformSync(read("AnggaranJars"),{loader:"jsx",format:"cjs"}).code;
  new Function("require","module","exports",js)(createRequire(import.meta.url),mod,mod.exports);
  const html = renderToStaticMarkup(React.createElement(mod.exports.default,{
    anchors:ANGGARAN_STORY.anchorCounts, actual:ANGGARAN_STORY.target, phase:"lihat",
  }));
  const jars = [...html.matchAll(/<figure data-est-jar="([^"]+)"[\s\S]*?<\/figure>/g)];
  assert.deepEqual(jars.map(j=>j[1]),["low","suku","high"]);
  assert.deepEqual(jars.map(j=>(j[0].match(/data-bottle-cap/g)||[]).length),[10,16,20]);
  assert.equal((html.match(/balang-suku-kaca\.webp/g)||[]).length,3);
  assert.match(jars[1][0],/Balang Suku/);
  assert.doesNotMatch(jars[1][0],/16 penutup/);
});
test("the tray is reserved for the exact-count reveal",()=>{
  const view = read("KenaliAnggaranDraftPreview");
  assert.match(view,/step===3\?<CountKitTray count=\{ANGGARAN_STORY.target\}\/>:<AnggaranJars/);
  assert.match(view,/counted\?<CountKitTray[\s\S]*?<AnggaranJars/);
  assert.doesNotMatch(ANGGARAN_STEPS.slice(0,3).map(s=>s.text).join(" "),/dulang/);
  assert.match(ANGGARAN_STEPS[3].text,/tuang penutup ke dulang/);
});
