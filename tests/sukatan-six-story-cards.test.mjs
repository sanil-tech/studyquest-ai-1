import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {test} from "node:test";
import React from "react";
import {transform} from "esbuild";
import {renderToStaticMarkup} from "react-dom/server";
import {sukatanDraftArt} from "../src/components/lesson/sukatanStoryDraftArt.mjs";
const root=new URL("../",import.meta.url);
const recap=[{object:"Tali A",measure:"5 klip"},{object:"Beg D",measure:"3 kiub"},{object:"Jag B",measure:"4 cawan"}];
test("all three draft pairs in the approved style have distinct assets, keep instructional labels accessible, and stay draft only",async()=>{
 const kinds=["kenali-cecair","sukat-cecair","selesaikan-sukatan"];
 const source=await readFile(new URL("src/components/lesson/SukatanStoryHero.jsx",root),"utf8");
 const input=source.replace('from "react"', 'from '+JSON.stringify(import.meta.resolve("react"))).replace(/^import portrait from .*?;$/m,'const portrait="/suku.jpg";');
 const {code}=await transform(input,{loader:"jsx",format:"esm"});
 const {default:Hero}=await import("data:text/javascript;base64,"+Buffer.from(code).toString("base64"));
 const seen=new Set(), gallery={};
 for(const kind of kinds)for(const ending of [false,true]){
  assert.equal(sukatanDraftArt(kind,ending,true),undefined);
  const scene=sukatanDraftArt(kind,ending,false);
  const file=await readFile(new URL("public"+scene.url,root));
  assert.equal(file.toString("ascii",8,12),"WEBP");
  assert.ok(file.length>30000&&file.length<160000);
  const sha=createHash("sha256").update(file).digest("hex");
  assert.ok(!seen.has(sha));seen.add(sha);
  const markup=renderToStaticMarkup(React.createElement(Hero,{kind,ending,scene,draftChoices:ending&&kind==="selesaikan-sukatan"?recap:undefined}));
  assert.ok(markup.includes(scene.url)&&markup.includes('width="1056" height="594"'));
  if(kind==="kenali-cecair"){
   assert.match(markup,ending?/Jag A: setengah/:/Jag A: kosong/);
   assert.match(markup,/Jag B: suku/);assert.match(markup,/Jag C: setengah/);assert.match(markup,/Jag D: penuh/);
  }
  if(kind==="selesaikan-sukatan"){
   for(const {object,measure} of recap)assert.equal(markup.includes(object+": "+measure),ending);
   assert.doesNotMatch(markup,/<img[^>]+(?:5 klip|3 kiub|4 cawan)/);
  }
  gallery[kind+"-"+(ending?"akhir":"mula")]=markup;
 }
 assert.equal(seen.size,6);
 assert.equal(sukatanDraftArt("kenali-panjang",false,false),undefined);
 if(process.env.SQ_SIX_RENDER_OUTPUT)await writeFile(process.env.SQ_SIX_RENDER_OUTPUT,JSON.stringify(gallery));
});
