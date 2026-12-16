import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {RIBBON_TEACHER,ribbonTeacherClipMatches,ribbonTeacherBeat,ribbonTextDepth,ribbonVisualFocus} from "../src/data/kssr/bab6RibbonTeacherCue.mjs";
const data=name=>JSON.parse(fs.readFileSync(new URL("../src/data/kssr/"+name+".json",import.meta.url)));
test("the pointer timeline belongs to one immutable approved clip and matching author copy",()=>{
 const clip=data("bab6StudioAudioCorrections")["kenali-panjang"].clips["teroka-1"];
 const copy=data("draf-studio-bab6").find(m=>m.id==="kenali-panjang").teroka[1].say;
 assert.equal(clip.wavSha256,RIBBON_TEACHER.wavSha256);
 assert.equal(ribbonTeacherClipMatches(clip.url,clip.text,copy),true);
 assert.equal(ribbonTeacherClipMatches(clip.url+"?v=2",clip.text,copy),false);
 assert.equal(ribbonTeacherClipMatches(clip.url,clip.text+" baharu",copy),false);
 assert.equal(ribbonTeacherClipMatches(clip.url,clip.text,copy+" baharu"),false);
});
test("both endpoints are equally marked on lihat, blue stays unrevealed until explanation",()=>{
 const observed=[[-1,null,1],[.259,null,1],[.26,"start",1],[1.96,null,1],[3.159,null,1],[3.16,"ends",2],[4.44,null,2],[4.969,null,2],[4.97,"blue",3],[9.52,null,3],[12.28,null,3]];
 for(const [time,focus,depth] of observed){assert.equal(ribbonVisualFocus(ribbonTeacherBeat(time)),focus,String(time));assert.equal(ribbonTextDepth(ribbonTeacherBeat(time)),depth,String(time));}
});
