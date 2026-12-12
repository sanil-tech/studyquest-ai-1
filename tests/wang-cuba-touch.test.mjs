import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {WANG_MISSIONS,WANG_CUBA} from "../src/data/kssr/wangTahun1.mjs";
import {WANG_CUBA_MONEY,WANG_CUBA_TOUCH,newWangTouch,stepWangTouch,wangTouchCue,wangTouchTotal,wangPaymentQuestion,valueSen} from "../src/data/kssr/wangCubaTouch.mjs";
import {WANG_CUBA_SCRIPT,WANG_CUBA_AUDIO} from "../src/data/kssr/wangCubaTouchAudio.mjs";

const piece=index=>({type:"piece",index});
const category=value=>({type:"category",value});
const field=value=>({type:"field",value});
const assertCue=(spec,state)=>{const cue=wangTouchCue(spec,state);assert.ok(WANG_CUBA_SCRIPT[cue],cue);assert.match(WANG_CUBA_AUDIO[cue],/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/.*\.audio$/);return cue};
test("every one of the 17 hands-on prompts is solvable and has matching Leda instructions",()=>{
 assert.deepEqual(Object.keys(WANG_CUBA_AUDIO).sort(),Object.keys(WANG_CUBA_SCRIPT).sort());
 const matches={"nilai-wang":[[0,1,2]],"tukar-wang":[[1,2],[1,2],[0]],selesaikan:[null,[0,1],null]};
 for(const m of WANG_MISSIONS){
  const specs=WANG_CUBA_TOUCH[m.id];
  assert.equal(specs.length,WANG_CUBA[m.id].length);
  for(const [i,spec] of specs.entries()){
   let result=newWangTouch();
   const act=a=>{result=stepWangTouch(spec,result,a);assertCue(spec,result);};
   assertCue(spec,result);
   assert.ok((spec.pieces||[]).every(v=>WANG_CUBA_MONEY.includes(v)));
   assert.ok((spec.source||[]).every(v=>WANG_CUBA_MONEY.includes(v)));
   if(spec.kind==="ledger"){act(field(spec.field));assert.equal(WANG_CUBA[m.id][i].ledger.field,spec.field);}
   else if(spec.kind==="baki-simpan"){act({type:"balance",value:spec.balance});act(field("simpan"));assert.equal(spec.balance,WANG_CUBA[m.id][i].answer);}
   else if(spec.kind==="sort"){
    spec.pieces.forEach((v,j)=>{act(piece(j));assert.equal(result.picked,j);act(category(v.endsWith("sen")?"duit":"kertas"));});
   }else{
    (matches[m.id]?.[i]||spec.pieces.map((_,k)=>k)).forEach(j=>act(piece(j)));
    if(spec.target!==undefined)assert.equal(wangTouchTotal(spec,result),spec.target);
   }
   assert.equal(result.done,true,m.id+" "+i);
   assert.strictEqual(stepWangTouch(spec,result,piece(0)),result);
  }
 }
});
test("Kenali Wang asks pupils to transfer the same distinction to new denominations",()=>{
 const practice=WANG_CUBA_TOUCH["kenali-wang"][2];
 const question=WANG_CUBA["kenali-wang"][2];
 assert.deepEqual(practice.pieces,["5 sen","RM5"]);
 assert.deepEqual(question.show,[["10 sen"],["RM10"]]);
 assert.deepEqual(question.choices,["A","B"]);
 assert.equal(question.answer,"B");
 assert.match(question.why,/wang kertas RM10.*duit syiling 10 sen/);
});
test("Nilai Wang chooses coins to make 40 sen, with cumulative Leda cues and a recoverable overshoot",()=>{
 const spec=WANG_CUBA_TOUCH["nilai-wang"][0];
 assert.deepEqual(spec.pieces,["20 sen","10 sen","10 sen","50 sen"]);
 let s=newWangTouch();
 assert.equal(assertCue(spec,s),"target40");
 const play=(i,total,cue,done=false)=>{
  s=stepWangTouch(spec,s,piece(i));
  assert.equal(wangTouchTotal(spec,s),total);assert.equal(assertCue(spec,s),cue);assert.equal(s.done,done);
 };
 play(3,50,"targetTooMuch");play(3,0,"target40");
 play(0,20,"total20");play(1,30,"total30");play(2,40,"target40Done",true);
 for(const order of [[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
  let trial=newWangTouch();
  for(const i of order){trial=stepWangTouch(spec,trial,piece(i));assertCue(spec,trial);}
  assert.equal(trial.done,true);
 }
 s=newWangTouch();play(1,10,"total10");
});
test("wrong sort and ledger entries remain retryable without losing touched items",()=>{
 const sort=WANG_CUBA_TOUCH["kenali-wang"][2];
 const empty=newWangTouch();
 assert.strictEqual(stepWangTouch(sort,empty,category("kertas")),empty);
 let state=stepWangTouch(sort,empty,piece(1));
 state=stepWangTouch(sort,state,category("duit"));
 assert.equal(state.notice,"wrongSort");
 assert.equal(state.picked,1);
 assert.deepEqual(state.moved,[]);
 state=stepWangTouch(sort,state,category("kertas"));
 assert.deepEqual(state.moved,[1]);assert.equal(state.done,false);
 const catat=WANG_CUBA_TOUCH["dapat-dan-catat-wang"][2];
 const wrong=stepWangTouch(catat,empty,field("dapat"));
 assert.equal(wrong.notice,"wrongLedger");assert.equal(wrong.done,false);
 assert.equal(stepWangTouch(catat,wrong,field("belanja")).done,true);
});
test("Catat Wang requires finding the balance before recording what Aina saves",()=>{
 const spec=WANG_CUBA_TOUCH["dapat-dan-catat-wang"][3];
 let state=newWangTouch();
 assert.equal(assertCue(spec,state),"savingsBalance");
 assert.strictEqual(stepWangTouch(spec,state,field("simpan")),state);
 state=stepWangTouch(spec,state,{type:"balance",value:"RM5"});
 assert.equal(assertCue(spec,state),"savingsBalanceWrong");assert.equal(state.done,false);
 state=stepWangTouch(spec,state,{type:"balance",value:"RM4"});
 assert.equal(state.balance,"RM4");assert.equal(assertCue(spec,state),"savingsRecord");assert.equal(state.done,false);
 state=stepWangTouch(spec,state,field("belanja"));
 assert.equal(assertCue(spec,state),"savingsFieldWrong");assert.equal(state.done,false);
 state=stepWangTouch(spec,state,field("simpan"));
 assert.equal(state.done,true);assert.equal(state.balance,"RM4");assert.equal(assertCue(spec,state),"savingsDone");
});
test("Tukar Wang explains each valid replacement before comparing twenty-sen coins",()=>{
 const spec=WANG_CUBA_TOUCH["tukar-wang"][2];
 assert.equal(spec.showEquality,true);
 assert.deepEqual(spec.source,["50 sen","50 sen"]);
 for(const [chosen,cue] of [[[0],"exchange100Note"],[[1,2,3,4,5],"exchange100Coins"]]){
  let state=newWangTouch();
  for(const i of chosen)state=stepWangTouch(spec,state,piece(i));
  assert.equal(state.done,true);
  assert.equal(wangTouchTotal(spec,state),100);
  assert.equal(assertCue(spec,state),cue);
 }
 let state=newWangTouch();
 for(const i of [1,0])state=stepWangTouch(spec,state,piece(i));
 assert.equal(state.done,false);assert.equal(assertCue(spec,state),"wrongExchange");
 state=stepWangTouch(spec,state,piece(1));
 assert.equal(assertCue(spec,state),"exchange100Note");
 assert.equal(WANG_CUBA["tukar-wang"][2].ask,"Kumpulan syiling dua puluh sen yang manakah sama nilai dengan Wang asal?");
 assert.equal(WANG_CUBA["tukar-wang"][2].answer,"Kumpulan A");
});
test("a ringgit can substitute two 50 sen, and an overpayment can be undone",()=>{
 assert.equal(valueSen("RM1"),valueSen("50 sen")*2);
 assert.ok(Number.isNaN(valueSen("RM3")));
 const ex=WANG_CUBA_TOUCH["tukar-wang"][2];
 let state=newWangTouch();
 for(let i=1;i<=5;i++)state=stepWangTouch(ex,state,piece(i));
 assert.equal(state.done,true);assert.equal(wangTouchTotal(ex,state),100);
 const pay=WANG_CUBA_TOUCH.selesaikan[1];
 state=newWangTouch();
 for(const i of [2,0,1])state=stepWangTouch(pay,state,piece(i));
 assert.equal(state.notice,"wrongExchange");
 assert.equal(assertCue(pay,state),"paymentTooMuch");
 assert.equal(wangTouchTotal(pay,state),80);
 state=stepWangTouch(pay,state,piece(2));
 assert.equal(state.done,true);assert.equal(wangTouchTotal(pay,state),70);
 const question=wangPaymentQuestion(WANG_CUBA.selesaikan[1],pay,state);
 assert.deepEqual(question.show,[["10 sen"],["50 sen","20 sen"]]);
 assert.deepEqual(question.labels,["Dalam dompet","Wang dibayar"]);
 assert.equal(question.answer,"10 sen");
});
test("student and teacher preview use distinct controls only for Cuba",()=>{
 for(const file of ["WangStudent","AdminWangPreview"]){
  const page=readFileSync("src/pages/"+file+".jsx","utf8");
  assert.match(page,/stage===2&&[\s\S]*?<WangCuba/);
  assert.match(page,/stage===4&&[\s\S]*?<WangQuestion/);
 }
 const component=readFileSync("src/components/wang/WangCuba.jsx","utf8");
 assert.doesNotMatch(component,/base44\.|localStorage|onCompletePractice/);
 assert.match(component,/<MoneyPhoto/);
 assert.match(component,/clipUrl=\{clip\}/);
 assert.match(component,/WANG_CUBA_SCRIPT\[cue\]/);
});
