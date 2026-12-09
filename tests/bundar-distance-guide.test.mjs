import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
const source=readFileSync(new URL("../src/components/lesson/BundarDistanceGuide.jsx",import.meta.url),"utf8");
const mod={exports:{}};
new Function("require","module","exports",transformSync(source,{loader:"jsx",format:"cjs"}).code)(createRequire(import.meta.url),mod,mod.exports);
const show=(start,number,reveal)=>renderToStaticMarkup(React.createElement(mod.exports.default,{start,number,reveal}));
test("64 matches the 60–70 line; 4 is shorter than 6",()=>{
  const html=show(60,64,true);
  assert.match(html,/4 langkah ke 60/);
  assert.match(html,/6 langkah ke 70/);
  assert.match(html,/64 lebih dekat dengan 60/);
  assert.doesNotMatch(html,/Sama jauh/);
});
test("the tie rule is shown only on reveal for the 25 example",()=>{
  const preview=show(20,25,false);
  const reveal=show(20,25,true);
  assert.match(preview,/5 langkah ke 20/);
  assert.match(preview,/5 langkah ke 30/);
  assert.doesNotMatch(preview,/pilih 30|Bundarkan kepada 30/);
  assert.match(reveal,/Sama jauh\. Pilih 30/);
});
