import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { build } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
const require=createRequire(import.meta.url);
const {outputFiles}=await build({entryPoints:["src/components/lesson/DataDiagram.jsx"],bundle:true,platform:"node",format:"cjs",external:["react"],loader:{".css":"empty"},write:false});
const mod={exports:{}};
new Function("module","exports","require",outputFiles[0].text)(mod,mod.exports,require);
function story(ending, mission="bab8-kumpul-data"){
 return renderToStaticMarkup(React.createElement(mod.exports.DataStoryFrame,{mission,ending}));
}
function counts(markup){return Object.fromEntries(["mangga","pisang"].map(c=>[c,[...markup.matchAll(new RegExp(`data-story-category="${c}"`,"g"))].length]));}
test("Kumpul Data: the same eight fruit move from the table to the two matching baskets",()=>{
 const start=story(false), end=story(true);
 for(const m of [start,end]) {
  assert.deepEqual(counts(m),{mangga:6,pisang:2});
  assert.equal(new Set([...m.matchAll(/data-story-fruit="([^"]+)"/g)].map(a=>a[1])).size,8);
  assert.match(m,/viewBox="0 0 300 140"/);
 }
 assert.match(start,/data-story-loose/);
 assert.doesNotMatch(start.split('data-story-basket="basket-mangga"')[1],/data-story-fruit/);
 assert.doesNotMatch(end,/data-story-loose/);
 const [,,mangga,pisang]=end.split(/(data-story-basket="basket-mangga")|data-story-basket="basket-pisang"/).filter(x=>x!==undefined);
 assert.deepEqual(counts(mangga),{mangga:6,pisang:0});
 assert.deepEqual(counts(pisang),{mangga:0,pisang:2});
 assert.deepEqual([...start.matchAll(/aria-label="Belum diisi"/g)].length,2);
 assert.doesNotMatch(start,/data-gundal-lima/);
 assert.match(end,/data-gundal-lima/);
 assert.match(end,/>6<\/td>/);
 assert.match(end,/>2<\/td>/);
});
test("the other two Data missions retain their existing story renderers",()=>{
 assert.match(story(true,"bab8-piktograf"),/1 gambar murid = 1 orang/);
 assert.match(story(true,"bab8-selesaikan"),/Cara murid ke sekolah/);
 assert.doesNotMatch(story(true,"bab8-selesaikan"),/data-data-fruit-story/);
});
