import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {MASS_RECORD_TEACHER as t,massRecordDiagramMatches,massRecordClipMatches,massRecordTeacherBeat,massRecordTeacherState,massRecordManual} from "../src/data/kssr/bab6MassRecordTeacherCue.mjs";
const data=n=>JSON.parse(fs.readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url)));
test("weighing record opts in only with exact authored diagram and WAV",()=>{
 const d=data("draf-studio-bab6").find(x=>x.id==="ukur-jisim").teroka[2].visual;
 const clip=data("bab6StudioAudioCorrections")["ukur-jisim"].clips["teroka-2"];
 assert.equal(massRecordDiagramMatches(d),true);
 assert.equal(massRecordDiagramMatches({...d,rows:[d.rows[1],d.rows[0]]}),false);
 assert.equal(massRecordClipMatches(clip.url,clip.text,clip.text),true);
 assert.equal(massRecordClipMatches(clip.url,clip.text.trim()+".",clip.text),false);
 assert.equal(clip.wavSha256,t.wavSha256);
});
test("red and green counts reveal on their words, conclusion follows the same-unit comparison",()=>{
 const state=n=>massRecordTeacherState(massRecordTeacherBeat(n));
 assert.deepEqual(state(.3),{focus:[],count:0,caption:0});
 assert.deepEqual(state(.31),{focus:[0],count:0,caption:0});
 assert.deepEqual(state(1.96),{focus:[0],count:1,caption:1});
 assert.deepEqual(state(3.23),{focus:[1],count:1,caption:1});
 assert.deepEqual(state(4.76),{focus:[1],count:2,caption:2});
 assert.deepEqual(state(6.01),{focus:[0,1],count:2,caption:3});
 assert.equal(state(13.679).caption,3);
 assert.deepEqual(state(13.68),{focus:[1],count:2,caption:4});
 assert.deepEqual(massRecordManual.map(x=>massRecordTeacherState(x).caption),[0,1,2,3,4]);
});
