import test from "node:test";
import assert from "node:assert/strict";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {ADD_SUB_TOUCH,ADD_SUB_TOUCH_COPY,addSubTouchIntro,addSubTouchStart,addSubTouchSequence,addSubTouchCue,addSubTouchMove,addSubTouchResult} from "../src/data/kssr/tambahTolakLatihanSentuh.mjs";
import {ADD_SUB_TOUCH_AUDIO} from "../src/data/kssr/tambahTolakLatihanSentuhAudio.mjs";
test("every taught operation has a guided and a fresh independent touch exercise; the scored bank stays 5+5",()=>{
 assert.deepEqual(Object.keys(ADD_SUB_TOUCH),ADD_SUB_CHAPTER.map(x=>x.id));
 const results=[[5,7],[8,11],[37,47],[32,34],[3,5],[7,9],[23,34],[35,46],[5,4],[27,38],[6,15],[8,5]];
 for(const [i,m] of ADD_SUB_CHAPTER.entries()){
  assert.equal(m.core.length,5);assert.equal(m.bonus.length,5);
  const examples=ADD_SUB_TOUCH[m.id];
  assert.notDeepEqual(examples[0],examples[1]);
  assert.deepEqual(examples.map(addSubTouchResult),results[i]);
  for(const ex of examples){
   const seq=addSubTouchSequence(ex);
   assert.ok(seq.length>=2);
   let state=addSubTouchStart();
   assert.deepEqual(addSubTouchMove(ex,state,"invalid"),{steps:0,wrong:true});
   for(const input of seq){assert.ok(ADD_SUB_TOUCH_COPY[addSubTouchCue(ex,input)]);state=addSubTouchMove(ex,state,input);}
   assert.equal(state.steps,seq.length);
   assert.equal(addSubTouchMove(ex,state,seq[0]),state);
  }
 }
});
test("the required repeated-addition example counts three groups of five; groups of four remain in bonus",()=>{
 const exercise=ADD_SUB_TOUCH["tambah-berulang"][1];
 assert.deepEqual([exercise.a,exercise.b],[3,5]);
 assert.deepEqual(addSubTouchSequence(exercise),["group-add","group-add","group-add"]);
 assert.equal(addSubTouchResult(exercise),15);
 const topic=ADD_SUB_CHAPTER.find(m=>m.id==="tambah-berulang");
 assert.ok(topic.bonus.some(q=>q.proof?.mode==="repeat+"&&q.proof.values.length===3&&q.proof.values.every(n=>n===4)));
});
test("successive subtraction teaches groups of two and follows with a fresh five-by-five question",()=>{
 const [guided,solo]=ADD_SUB_TOUCH["tolak-berturut"];
 assert.deepEqual([guided.a,guided.b,guided.n],[12,2,2]);
 assert.deepEqual([solo.a,solo.b,solo.n],[15,5,2]);
 const {practice}=ADD_SUB_CHAPTER.find(m=>m.id==="tolak-berturut");
 assert.deepEqual(practice.proof.values,[20,5,5]);
 assert.equal(practice.answer,"10");
});
test("tens carry and borrowing are actual actions, not labels",()=>{
 const carry=addSubTouchSequence(ADD_SUB_TOUCH["tambah-lagi"][0]);
 assert.equal(carry.indexOf("make-ten"),12);
 assert.ok(carry.indexOf("ten-add")>carry.indexOf("make-ten"));
 const borrow=addSubTouchSequence(ADD_SUB_TOUCH["tolak-lagi"][0]);
 assert.deepEqual(borrow,["open-ten",...Array(7).fill("sa-sub")]);
});
test("all heard instructions use exact stored script and a valid app asset",()=>{
 const expected={...ADD_SUB_TOUCH_COPY,...Object.fromEntries(Object.entries(ADD_SUB_TOUCH).flatMap(([id, examples])=>examples.map((x,i)=>[id+"-"+i,addSubTouchIntro(x)])))};
 assert.equal(Object.keys(expected).length,39);
 for(const [key,word] of Object.entries(expected)){
  const [url,recordedScript]=ADD_SUB_TOUCH_AUDIO[key];
  assert.match(url,/^https:\/\/media\.base44\.com\/files\/public\/.+\.audio$/);
  assert.equal(recordedScript,word,key);
 }
});
