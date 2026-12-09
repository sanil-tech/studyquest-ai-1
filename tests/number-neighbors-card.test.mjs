import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

test("Teroka displays 30 first, then introduces each neighbour before advancing", () => {
  const require = createRequire(import.meta.url);
  const source = readFileSync(new URL("../src/components/lesson/NumberNeighborsCard.jsx", import.meta.url), "utf8");
  const js = transformSync(source, { loader: "jsx", format: "cjs" }).code;
  let step = 0;
  let advances = 0;
  const mod = { exports: {} };
  new Function("require", "module", "exports", js)(
    name => name === "react" ? { ...React, useState: () => [step, value => { step = value; }] } : require(name),
    mod,
    mod.exports,
  );
  // Each simulated click is followed by a real React markup render.
  function render() {
    const view = mod.exports.default({ onNext: () => { advances += 1; }, renderAudio: slot => slot });
    const [audio] = view.props.children;
    const [board, hint, button] = view.props.children.slice(2);
    return { html: renderToStaticMarkup(board), hint: hint.props.children, button, audio };
  }
  const start = render();
  assert.equal(start.audio, "jiran-0");
  assert.match(start.html, />30<\/div>/);
  assert.doesNotMatch(start.html, />(29|31)</);
  assert.equal(start.button.props.children, "Lihat nombor sebelum 30");
  start.button.props.onClick();
  const left = render();
  assert.equal(left.audio, "jiran-1");
  assert.match(left.html, />29<\/div>[\s\S]*>30<\/div>/);
  assert.doesNotMatch(left.html, />31</);
  assert.match(left.hint, /sebelah kiri/);
  assert.equal(left.button.props.children, "Lihat nombor selepas 30");
  left.button.props.onClick();
  const both = render();
  assert.equal(both.audio, "jiran-2");
  assert.match(both.html, />29<\/div>[\s\S]*>30<\/div>[\s\S]*>31<\/div>/);
  assert.match(both.hint, /30 di antara 29 dengan 31/);
  assert.equal(both.button.props.children, "Lompat pada laluan");
  assert.equal(advances, 0);
  both.button.props.onClick();
  assert.equal(advances, 1);
});
