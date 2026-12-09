import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

test("the wooden recall sign starts unknown and reveals 29 only on request", () => {
  const require = createRequire(import.meta.url);
  const source = readFileSync(new URL("../src/components/lesson/NumberNeighborsRecall.jsx", import.meta.url), "utf8");
  const js = transformSync(source, { loader: "jsx", format: "cjs" }).code;
  const mod = { exports: {} };
  new Function("require", "module", "exports", js)(require, mod, mod.exports);
  const Card = mod.exports.default;
  const markup = (revealed) => renderToStaticMarkup(React.createElement(Card, { revealed }));
  const front = markup(false);
  assert.match(front, />\?<\/text>[\s\S]*>30<\/text>/);
  assert.doesNotMatch(front, />29<|Papan 29/);
  const back = markup(true);
  assert.match(back, />29<\/text>[\s\S]*>30<\/text>/);
  assert.match(back, /Papan 29 di sebelah kiri papan 30/);
  const journey = readFileSync(new URL("../src/components/lesson/SusunanNomborPreview.jsx", import.meta.url), "utf8");
  assert.match(journey, /onReveal=\{\(\)=>H\(v=>!v\)\}[\s\S]*<NumberNeighborsRecall revealed=\{hint\}/);
});
