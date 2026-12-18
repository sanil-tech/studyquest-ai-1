import test from "node:test";
import assert from "node:assert/strict";
import {edgeCountStep,visibleEdgeIndices,modelEdgeLength} from "../src/data/kssr/bentukEdgeCount.mjs";
test("edge count visits four top, four bottom and four upright edges once each",()=>{
 const seen = new Set();
 for(let n=1;n<=12;n++){
  const {total,group,shown}=edgeCountStep(n);
  assert.equal(total,n);
  assert.equal(group,n<=4?"atas":n<=8?"bawah":"tegak");
  const ids=visibleEdgeIndices(group,shown);
  assert.equal(ids.length,shown); assert.ok(!seen.has(ids.at(-1))); seen.add(ids.at(-1));
 }
 assert.equal(seen.size,12);
 assert.deepEqual(edgeCountStep(0),{total:0,group:"atas",shown:0});
 assert.deepEqual(visibleEdgeIndices("tapak",12),[]);
});
test("3D highlights use the true segment length, not an extended guide line",()=>{
 for(const [a,b,d] of [[[0,0,0],[1.94,0,0],1.94],[[0,-.465,0],[0,.465,0],.93],[[0,0,-.6],[0,0,.6],1.2]]){
  assert.equal(modelEdgeLength(a,b),d);
 }
});
