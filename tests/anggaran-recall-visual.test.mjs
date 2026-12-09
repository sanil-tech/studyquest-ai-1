import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ANGGARAN_FLASH, ANGGARAN_STEPS, ANGGARAN_VOICE } from "../base44/shared/kenaliAnggaranLearning.mjs";

const file=name=>new URL("../src/components/lesson/"+name+".jsx",import.meta.url);
test("each recall card asks one question; its picture or statements are available before answer",()=>{
  assert.deepEqual(ANGGARAN_FLASH.map(x=>x.id),["tutup","rujukan","tepat"]);
  assert.match(ANGGARAN_FLASH[0].front,/Anggarkan/);
  assert.match(ANGGARAN_FLASH[1].front,/lebih penuh/);
  assert.deepEqual(ANGGARAN_FLASH[2].context.map(x=>x.name),["Aina","Adam"]);
  assert.match(ANGGARAN_VOICE.clips["tepat-front"],/Aina berkata.*Adam berkata.*Siapa yang menganggar/);
  assert.match(ANGGARAN_VOICE.clips["rujukan-back"],/empat penutup/);
  assert.match(ANGGARAN_STEPS[2].text,/di tengah.*15.*lebih dekat dengan 20/);
  const view=readFileSync(file("KenaliAnggaranDraftPreview"),"utf8");
  assert.match(view,/card===0&&<AnggaranJars/);
  assert.match(view,/card===1&&<AnggaranCapCompare revealed=\{revealed\}/);
  assert.match(view,/flash.context.map/);
});
test("two equally sized jars show eight caps; only checking shows the four pair lines",()=>{
  const mod={exports:{}};
  const code=buildSync({entryPoints:[fileURLToPath(file("AnggaranCapCompare"))],write:false,bundle:true,format:"cjs",external:["react"],alias:{"@":fileURLToPath(new URL("../src",import.meta.url))}}).outputFiles[0].text;
  new Function("require","module","exports",code)(createRequire(import.meta.url),mod,mod.exports);
  const render=revealed=>renderToStaticMarkup(React.createElement(mod.exports.default,{revealed}));
  const before=render(false), after=render(true);
  assert.equal((before.match(/balang-suku-kaca\.webp/g)||[]).length,2);
  assert.equal((before.match(/penutup-botol-rajah\.webp/g)||[]).length,8);
  assert.doesNotMatch(before,/data-cap-pair|4 penutup/);
  assert.equal((after.match(/data-cap-pair/g)||[]).length,4);
  assert.equal((after.match(/penutup-botol-rajah\.webp/g)||[]).length,8);
  assert.match(after,/4 penutup besar[\s\S]*4 penutup kecil/);
});
