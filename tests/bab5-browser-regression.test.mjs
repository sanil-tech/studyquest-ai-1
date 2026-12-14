import {test} from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {build} from "esbuild";

test("Cuba renders for both Bab 5 Studio missions with and without a timed audio master",async()=>{
 const code=await build({stdin:{resolveDir:process.cwd(),contents:`
 import React from "react";
 import {renderToString} from "react-dom/server";
 import {CalendarPractice} from "./src/components/lesson/CalendarTimePanels.jsx";
 import {KALENDAR_DRAFT,SOLVE_TIME_DRAFT} from "./src/data/kssr/bab5KalendarDraf.mjs";
 export function render(key){
   const d=key==="calendar"?KALENDAR_DRAFT:SOLVE_TIME_DRAFT;
   return renderToString(React.createElement(CalendarPractice,{
     media:d.story.sukuJourney,tasks:d.practice.seed_data.items,
   }));
 }
 `},bundle:true,write:false,platform:"node",format:"cjs",jsx:"automatic",loader:{".css":"empty"},
 alias:{"@/components":"./src/components","@/data":"./src/data","@/lib":"./src/lib"},logLevel:"silent"});
 const m={exports:{}};
 new Function("module","exports","require",code.outputFiles[0].text)(m,m.exports,createRequire(import.meta.url));
 for(const key of ["calendar","solve"]){
  const html=m.exports.render(key);
  assert.match(html.replaceAll("<!-- -->",""),/Cuba 1/);
  assert.match(html,/Pilihan jawapan/);
 }
});
