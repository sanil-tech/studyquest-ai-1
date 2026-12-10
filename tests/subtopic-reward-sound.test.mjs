import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {waitForRewardSound} from "../src/lib/subtopicRewardSound.mjs";
function fixture(){
 let now=0,busy=false,plays=0,next=0;
 const tasks=new Map();
 const advance=until=>{
  for(;;){
   const entry=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0];
   if(!entry||entry[1].at>until)break;
   tasks.delete(entry[0]);now=entry[1].at;entry[1].fn();
  }now=until;
 };
 const start=()=>waitForRewardSound({busy:()=>busy,play:()=>plays++,time:()=>now,timer:(fn,n)=>(tasks.set(++next,{fn,at:now+n}),next),clear:id=>tasks.delete(id)});
 return {start,advance,setBusy:x=>busy=x,count:()=>plays};
}
test("reward sound waits for narration, and starts only after a quiet gap",()=>{
 const f=fixture();f.setBusy(true);f.start();f.advance(8000);assert.equal(f.count(),0);
 f.setBusy(false);f.advance(8410);assert.equal(f.count(),0);
 f.setBusy(true);f.advance(8620);f.setBusy(false);
 f.advance(9199);assert.equal(f.count(),0);f.advance(9240);assert.equal(f.count(),1);f.advance(15000);assert.equal(f.count(),1);
});
test("changing screen, muting or a stuck player suppresses the sound",()=>{
 const f=fixture(),cancel=f.start();f.advance(220);cancel();f.advance(1000);assert.equal(f.count(),0);
 const g=fixture();g.setBusy(true);g.start();g.advance(30000);g.setBusy(false);g.advance(40000);assert.equal(g.count(),0);
});
test("both quiet original effects are bundled and the hatch is the longer clip",()=>{
 const load=name=>readFileSync(new URL("../src/assets/audio/"+name,import.meta.url));
 const coin=load("studyquest-syiling-ting.wav"),hatch=load("studyquest-numerix-menetas.wav");
 for(const wav of [coin,hatch]){
  assert.equal(wav.toString("ascii",0,4),"RIFF");
  assert.equal(wav.readUInt32LE(24),24000);
  let peak=0;for(let i=44;i<wav.length;i+=2)peak=Math.max(peak,Math.abs(wav.readInt16LE(i)));
  assert.ok(peak>1500&&peak<0.32*32767);
 }
 assert.ok(hatch.length>coin.length);
});
