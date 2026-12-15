import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {test} from "node:test";
import React from "react";
import {transform} from "esbuild";
import {renderToStaticMarkup} from "react-dom/server";
import {sukatanDraftArt} from "../src/components/lesson/sukatanStoryDraftArt.mjs";
const root=new URL("../",import.meta.url);
test("Air untuk pokok uses only the approved draft hero paths; alternate missions and live remain unchanged",async()=>{
 const open=sukatanDraftArt("sukat-cecair",false,false), done=sukatanDraftArt("sukat-cecair",true,false);
 assert.equal(sukatanDraftArt("sukat-cecair",false,true),undefined);
 assert.equal(sukatanDraftArt("sukat-cecair",true,true),undefined);
 assert.equal(sukatanDraftArt("kenali-cecair",true,false),undefined);
 assert.equal(sukatanDraftArt("selesaikan-sukatan",true,false),undefined);
 for(const [asset,expected] of [
  [open,"aea20f69fd835b658689fcb9b1d970568036ac1d056b284b4d8398c5b3575551"],
  [done,"e7e1f3064d5b0971a216a9a539d458a5befc1754a3a719b854590019e101cd98"]
 ]){
  const buffer=await readFile(new URL("public"+asset.url,root));
  assert.equal(createHash("sha256").update(buffer).digest("hex"),expected);
  assert.equal(buffer.toString("ascii",8,12),"WEBP");
 }
 const source=await readFile(new URL("src/components/lesson/SukatanStoryHero.jsx",root),"utf8");
 const input=source.replace('from "react"', 'from '+JSON.stringify(import.meta.resolve("react"))).replace(/^import portrait from .*?;$/m,'const portrait="/suku.jpg";');
 const {code}=await transform(input,{loader:"jsx",format:"esm"});
 const {default:Hero}=await import("data:text/javascript;base64,"+Buffer.from(code).toString("base64"));
 const render=(ending,scene)=>renderToStaticMarkup(React.createElement(Hero,{kind:"sukat-cecair",ending,scene}));
 const start=render(false,open),end=render(true,done),fallback=render(true,undefined);
 assert.match(start,/1056.*594/);
 assert.match(start,/Bekas A: tinggi dan sempit/);
 assert.match(start,/Bekas B: rendah dan lebar/);
 assert.doesNotMatch(start,/4 cawan|6 cawan/);
 assert.match(end,/Sukatan dengan cawan yang sama/);
 assert.match(end,/Bekas A: 4 cawan/);
 assert.match(end,/Bekas B: 6 cawan/);
 assert.match(fallback,/data-sukatan-story-layout/);
 if(process.env.SQ_AIR_RENDER_OUTPUT){
  const {writeFile}=await import("node:fs/promises");
  await writeFile(process.env.SQ_AIR_RENDER_OUTPUT, JSON.stringify({start,end}));
 }
});
