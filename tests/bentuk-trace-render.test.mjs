import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {readFileSync} from "node:fs";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {build} from "esbuild";
const spec=JSON.parse(readFileSync(new URL("../src/data/kssr/draf-visual-bab7.json",import.meta.url),"utf8"))["kenali-bentuk-2d"].cuba[0];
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
});
