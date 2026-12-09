import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { patternQuestions } from "../base44/shared/polaNomborDraft.mjs";

const require = createRequire(import.meta.url);
const read = name => readFileSync(new URL("../src/components/lesson/" + name + ".jsx", import.meta.url), "utf8");

test("the final picture choice permits retry, then completes exactly once", () => {
  const question = patternQuestions.find(q => q.id === "guided-step");
  let refIndex = 0, stateIndex = 0, solved = 0;
  const state=[];
  const refs = [];
  const react = {
    ...React, useEffect() {}, useId: () => "final-label",
    useRef(value) { const i = refIndex++; return refs[i] ?? (refs[i] = { current: value }); },
    useState(initial) { const i=stateIndex++; if(!(i in state))state[i]=initial; return [state[i],n=>{state[i]=n;}]; },
  };
  const js = transformSync(read("PatternMissionChoice"), { loader:"jsx", format:"cjs" }).code;
  const mod = { exports: {} };
  new Function("require","module","exports",js)(name => name === "react" ? react : require(name),mod,mod.exports);
  function getView() {
    refIndex = 0; stateIndex=0;
    return mod.exports.default({
      solution:question.answer, choices:[27,29,28],
      children:React.createElement("img",{src:"opening.webp",alt:"Lima label, satu kosong"}),
      onSolved(){ solved++; },
    });
  }
  const view = getView();
  const group = React.Children.toArray(view.props.children).find(x=>x.props?.role==="group");
  const choices = group.props.children;
  assert.match(renderToStaticMarkup(view),/Lima label, satu kosong/);
  assert.doesNotMatch(renderToStaticMarkup(view),/Cuba lagi/);
  choices[0].props.onClick();
  assert.equal(solved,0);
  assert.match(renderToStaticMarkup(getView()),/Cuba lagi/);
  choices[2].props.onClick();
  choices[2].props.onClick();
  assert.equal(solved,1);
});

test("Pola first completes core questions, then solves the label, then offers celebration or bonus", () => {
  const journey = read("PolaNomborDraftPreview");
  assert.match(journey,/atMissionEnd=stage===6&&!bonus&&index===patternCore.length/);
  assert.match(journey,/atMissionEnd&&!missionSolved\?<PatternMissionChoice/);
  assert.match(journey,/<StoryIllustration highlightBlank\/>[\s\S]*?:missionSolved&&<div[\s\S]*?<SukuMissionSuccess/);
  assert.match(journey,/stage===7&&missionSolved&&<SukuMissionSuccess/);
});
