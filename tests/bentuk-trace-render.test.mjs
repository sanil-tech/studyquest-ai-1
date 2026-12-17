import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {readFileSync} from "node:fs";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {build} from "esbuild";
const lesson=JSON.parse(readFileSync(new URL("../src/data/kssr/draf-visual-bab7.json",import.meta.url),"utf8"))["kenali-bentuk-2d"];
const cuba=lesson.cuba;
const spec=cuba[0];
test("actual BentukDiagram markup does not reveal the traced circle until Cuba succeeds",async ()=>{
 const root=fileURLToPath(new URL("..",import.meta.url));
 const {outputFiles}=await build({
  entryPoints:[root+"/src/components/lesson/BentukDiagram.jsx"],bundle:true,write:false,platform:"node",format:"cjs",
  absWorkingDir:root,alias:{"@":root+"/src"},external:["react","react-dom"]
 });
 const module={exports:{}};
 new Function("require","module","exports",outputFiles[0].text)(createRequire(import.meta.url),module,module.exports);
 const component=module.exports.default;
 const view=done=>renderToStaticMarkup(React.createElement(component,{spec,done}));
 const blank=view(false), resolved=view(true);
 assert.match(blank,/Kertas untuk surihan/);
 assert.doesNotMatch(blank,/Kad bulat/);
 assert.match(resolved,/Kad bulat/);
 assert.doesNotMatch(resolved,/Kertas untuk surihan/);
 const pair=done=>renderToStaticMarkup(React.createElement(component,{spec:cuba[1],done}));
 assert.match(pair(false),/Kad bulat/);
 assert.doesNotMatch(pair(false),/data-bentuk-feedback-grid/);
 assert.doesNotMatch(pair(true),/Kad bulat/);
 assert.equal((pair(true).match(/<polygon/g)??[]).length,2);
 assert.equal((pair(true).match(/fill="#f9aa66"/g)??[]).length,2);
 const answerOnly=reviewed=>renderToStaticMarkup(React.createElement(component,{spec:lesson.core[1],reviewed}));
 assert.equal(answerOnly(false),"");
 assert.match(answerOnly(true),/Segi tiga dengan ketiga-tiga sisi lurus disorot/);
 assert.match(answerOnly(true),/M36 11L10 63H62Z/);
 assert.match(pair(true),/segi tiga kecil.*scale\(\.72\)/);
});

test("Bentuk 3D feedback has only the objects pupils were asked to select",()=>{
 const draft=JSON.parse(readFileSync(new URL("../src/data/kssr/draf-visual-bab7.json",import.meta.url),"utf8"))["kenali-bentuk-3d"];
 assert.deepEqual(draft.cuba.map(spec=>spec.feedbackRows),[[["dadu"]],[["kotak-kasut"]],[["topi-pesta","tin"]],[["bola","piramid-persegi"]]]);
 for(const spec of draft.cuba){
  assert.ok(spec.solidModels);
  assert.equal(spec.rows.flat().length,3);
  assert.ok(spec.feedbackRows.flat().every(token=>spec.rows.flat().includes(token)));
 }
});
