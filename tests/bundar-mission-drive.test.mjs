import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const read=name=>readFileSync(new URL("../src/components/"+name+".jsx",import.meta.url),"utf8");
function fixture(reduced=false) {
  const state=[], refs=[], tasks=[];
  let si=0,ri=0,arrivals=0;
  const react={...React,useEffect(){},useState(initial){
    const i=si++; if(!(i in state))state[i]=initial;
    return [state[i],value=>{state[i]=value;}];
  },useRef(initial){const i=ri++; return refs[i]??(refs[i]={current:initial});}};
  const mod={exports:{}};
  const js=transformSync(read("lesson/BundarMissionDrive"),{loader:"jsx",format:"cjs"}).code;
  new Function("require","module","exports","window","setTimeout","clearTimeout",js)(
    name=>name==="react"?react:createRequire(import.meta.url)(name),mod,mod.exports,
    {matchMedia:()=>({matches:reduced})},(fn,ms)=>tasks.push({fn,ms}),()=>{});
  function draw(){si=0;ri=0;return mod.exports.default({onArrive:()=>{arrivals++;}});}
  return {draw,tasks,arrivals:()=>arrivals};
}
function stations(node) {
 if(!node||typeof node!=="object")return [];
 if(node.type==="button")return [node];
 return React.Children.toArray(node.props?.children).flatMap(stations);
}
test("wrong station leaves car at 27; the right station moves 28, 29, 30 before completing",()=>{
  const view=fixture();
  const [left,right]=stations(view.draw());
  left.props.onClick();
  assert.match(renderToStaticMarkup(view.draw()),/Kereta pada nombor 27[\s\S]*Cuba lagi/);
  assert.equal(view.tasks.length,0);
  right.props.onClick();
  right.props.onClick();
  assert.equal(view.tasks.length,4);
  for(const [i,n] of [28,29,30].entries()){
    view.tasks[i].fn();
    assert.match(renderToStaticMarkup(view.draw()),new RegExp("Kereta pada nombor "+n));
    assert.equal(view.arrivals(),0);
  }
  view.tasks[3].fn();
  assert.equal(view.arrivals(),1);
});
test("reduced motion completes immediately; only rounding needs the driving game",()=>{
  const view=fixture(true);
  stations(view.draw())[1].props.onClick();
  assert.equal(view.tasks.length,0);
  assert.equal(view.arrivals(),1);
  assert.match(read("admin/NumberChapterReview"),/offer\?\(!comparison&&!roundSolved\?<BundarMissionDrive/);
});
