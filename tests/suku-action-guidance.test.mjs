import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {sukuActionPriority} from "../src/lib/sukuActionTarget.mjs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("required child actions are recognized, not settings or previous navigation",()=>{
 for(const label of ["Contoh seterusnya","Cuba sendiri","Tunjuk buah yang tinggal","Pusing kad","Soalan seterusnya","Mula pengembaraan","Pergi ke Ingat"]) assert.ok(sukuActionPriority(label)>0,label);
 for(const label of ["Dengar semula arahan Suku","Ulang soalan","Senyapkan suara Suku","Hidupkan suara Suku","Kembali ke peta","Kad sebelumnya","Tutup","Cuba bonus","Batal"])assert.equal(sukuActionPriority(label),0,label);
});
test("the cue uses natural narration completion and does not focus, click or expose a single answer",()=>{
 const ui=read("src/components/lesson/SukuActionGuide.jsx");
 assert.match(ui,/node\.ended/);
 assert.match(ui,/addEventListener\("ended",end,true\)/);
 assert.match(ui,/phase==="ended"\)show\(null\)/);
 assert.match(ui,/return \{node:group,kind:"group"\}/);
 assert.doesNotMatch(ui,/\.(?:focus|click)\(/);
 const css=read("src/components/lesson/suku-next-cue.css");
 assert.match(css,/prefers-reduced-motion: no-preference/);
 assert.match(css,/sq-suku-nudge \.68s ease-in-out 1/);
});
