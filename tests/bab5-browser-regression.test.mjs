import {test} from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {build} from "esbuild";

test("Cuba renders for both Bab 5 Studio missions with and without a timed audio master",async()=>{
 const code=await build({stdin:{resolveDir:process.cwd(),contents:`
 import React from "react";
 import {renderToString} from "react-dom/server";
 import {CalendarPractice,CalendarStory} from "./src/components/lesson/CalendarTimePanels.jsx";
 import {KALENDAR_DRAFT,SOLVE_TIME_DRAFT} from "./src/data/kssr/bab5KalendarDraf.mjs";
 export function story(ending){return renderToString(React.createElement(CalendarStory,{ending,media:SOLVE_TIME_DRAFT.story.sukuJourney}));}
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
 const opening=m.exports.story(false), ending=m.exports.story(true);
 const scene=html=>html.match(/data-story-panel="true" src="([^"]+)"/)?.[1];
 assert.ok(scene(opening));
 assert.equal(scene(opening),scene(ending));
 assert.match(opening,/Tiga kad kosong/);
 assert.equal((opening.match(/aria-label="Belum diisi"/g)||[]).length,3);
 assert.doesNotMatch(opening,/pukul 7 suku pagi|Ahad|April/);
 assert.match(ending,/Tiga kad siap/);
 assert.doesNotMatch(ending,/Belum diisi/);
 const cards=html=>[...html.matchAll(/data-invitation-card="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(cards(opening),["Waktu","Hari","Bulan"]);
 assert.deepEqual(cards(ending),cards(opening));
 for(const value of ["pukul 7 suku pagi","Ahad","April"])assert.ok(ending.includes(value),value);
});
