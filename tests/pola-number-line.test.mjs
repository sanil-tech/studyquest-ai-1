import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const read = path => readFileSync(new URL("../src/components/lesson/" + path, import.meta.url), "utf8");
const mod = { exports: {} };
const js = transformSync(read("PatternNumberLine.jsx"), { loader:"jsx", format:"cjs" }).code;
new Function("require","module","exports",js)(require,mod,mod.exports);
const markup = (values, showSteps) => renderToStaticMarkup(React.createElement(mod.exports.default,{values,showSteps}));

test("recall line shows one tick per integer, starts at 42 and only names the step on reveal",()=>{
  const before = markup([42,40,38,36],false);
  assert.equal((before.match(/<line /g)||[]).length,7);
  assert.match(before,/Mula di 42/);
  assert.doesNotMatch(before,/−2|Turun 2/);
  assert.match(before,/M350 70 Q[\d.]+ 7 [\d.]+ 67/);
  const after = markup([42,40,38,36],true);
  assert.equal((after.match(/>−2<\/text>/g)||[]).length,3);
  assert.match(after,/Turun 2 langkah setiap kali/);
});

test("Teroka +2 and -5 have accurate intervals; the recall gate shares the number line",()=>{
  assert.equal((markup([22,24,26],true).match(/<line /g)||[]).length,5);
  assert.equal((markup([34,29,24,19],true).match(/<line /g)||[]).length,16);
  assert.match(read("PolaNomborDraftPreview.jsx"),/<PatternNumberLine values=\{q.terms\} showSteps=\{shown\}/);
  assert.match(read("PolaNomborDraftPreview.jsx"),/<PatternNumberLine values=\{lesson.visual\}/);
});
