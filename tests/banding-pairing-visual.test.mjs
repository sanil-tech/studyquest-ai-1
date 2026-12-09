import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {bandingPairingState,markBandingSeed} from "../src/lib/bandingPairing.mjs";
test("pairing guides A then B, never counts a first seed as a completed pair, and keeps two seeds unused",()=>{
 let marks=[0,0];
 const tap=(side,index)=>marks=markBandingSeed(marks,4,6,side,index);
 assert.equal(bandingPairingState(marks,4,6).next,0);
 const start=marks; assert.equal(tap(1,0),start);
 for(let i=0;i<4;i++){
  const prior=marks;
  assert.equal(tap(0,i+1),prior);
  tap(0,i);
  assert.deepEqual(bandingPairingState(marks,4,6),{pairs:i,limit:4,done:false,next:1});
  const partial=marks;
  assert.equal(tap(0,i),partial);
  tap(1,i);
 }
 assert.deepEqual(marks,[4,4]);
 assert.equal(bandingPairingState(marks,4,6).done,true);
 const done=marks;
 assert.equal(tap(1,4),done);
 assert.equal(6-marks[1],2);
});
test("the next seed has a visible pointer and matched seeds share a pair number",()=>{
 const view=readFileSync(new URL("../src/components/lesson/LebihKurangJourney.jsx",import.meta.url),"utf8");
 assert.match(view,/data-next=\{available\}/);
 assert.match(view,/available\?<Hand/);
 assert.match(view,/paired\?<span className="lk-pair-badge"[^>]*>\{i\+1\}/);
 assert.match(view,/Lihat baki benih/);
});

test("the pairing directions have their own visual spacing below Jejak Suku",()=>{
 const view=readFileSync(new URL("../src/components/lesson/LebihKurangJourney.jsx",import.meta.url),"utf8");
 const css=readFileSync(new URL("../src/components/lesson/lebihKurangJourney.css",import.meta.url),"utf8");
 assert.match(view,/lk-section lk-pairing/);
 assert.match(css,/\.lk-body>\.lk-pairing\{margin-block-start:1rem;row-gap:\.9rem\}/);
 assert.match(css,/\.lk-pairing \.lk-pair-steps\{width:100%;max-width:none\}/);
});
