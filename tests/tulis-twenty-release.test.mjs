import test from "node:test";
import assert from "node:assert/strict";
import { buildTulisDraft } from "../base44/shared/tulisTwenty.mjs";
import { readTulisRows, completeTulisAudio, tulisCoreCorrect, tulisBankRows } from "../base44/shared/tulisTwentyRelease.mjs";
import { TULIS_APP,tulisAudioPlan } from "../base44/shared/tulisTwentyAudio.mjs";
const items=[[13,"angka"],[11,"perkataan"],[20,"perkataan"],[15,"angka"],[17,"perkataan"],[12,"angka"],[14,"perkataan"],[16,"angka"],[18,"perkataan"],[19,"angka"]].map(([number,format])=>({number,format}));
const blocks=buildTulisDraft({items});
const rows=blocks.map((b,i)=>({order_number:i+1,block_type:b.block_type,payload:b.content}));
test("release rejects missing, duplicate or edited block; validates typed core only",()=>{
  const view=readTulisRows(rows);
  assert.ok(view);
  assert.equal(readTulisRows(rows.slice(0,7)),null);
  assert.equal(readTulisRows([rows[0],...rows]),null);
  const answers=["13","sebelas","dua puluh","15","tujuh belas"];
  assert.equal(tulisCoreCorrect(view,answers),true);
  assert.equal(tulisCoreCorrect(view,["13","sebelas","duapuluh","15","tujuh belas"]),false);
  assert.equal(tulisCoreCorrect(view,[0,1,2,3,0]),false);
  const bank=tulisBankRows(view,"lesson","version");
  assert.equal(bank.length,10);
  assert.ok(bank.every(r=>r.question_type==="short_answer"&&r.status==="draft"));
});
test("release requires each of the 51 saved assets",async ()=>{
  const view=readTulisRows(rows);
  assert.equal(await completeTulisAudio(view),false);
  const manifest=Object.fromEntries(Object.entries(await tulisAudioPlan(view.blocks)).map(([k,hash])=>[k,{voice:"leda",hash,url:"https://media.base44.com/files/public/"+TULIS_APP+"/"+k+".wav"}]));
  assert.equal(await completeTulisAudio({...view,sukuAudio:manifest}),true);
  delete manifest.misi;
  assert.equal(await completeTulisAudio({...view,sukuAudio:manifest}),false);
});
