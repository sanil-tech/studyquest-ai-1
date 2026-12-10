import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {transform} from "esbuild";

const raw = await readFile(new URL("../base44/functions/submitAssessment/entry.ts", import.meta.url), "utf8");
const body = raw.replace(/^import[\s\S]*?from ["'][^"']+["'];\s*/gm, "").replace("export default async function", "return async function");
const {code} = await transform(`function bind(createClientFromRequest,analysePerformance,verifyStudentAccess,console){\n${body}\n}`, {loader:"ts"});
const bind = new Function(code+"\nreturn bind;")();
const pupil="qa-pupil", quiz="qa-quiz";
const answers=[{question_id:"q1",selected_option_id:"A"},{question_id:"q2",selected_option_id:"C"}];

function fixture(ledgerFailure=false) {
  const db={
    Assessment:[{id:quiz,passing_score:50,reward_xp:50,reward_coins:10}],
    QuestionBank:[{id:"q1",assessment_id:quiz,correct_answer:"A"},{id:"q2",assessment_id:quiz,correct_answer:"C"}],
    Wallet:[{id:"w",student_id:pupil,balance:0}],Progress:[{id:"p",student_id:pupil,total_xp:0}],
    QuizAttempt:[],CoinTransaction:[],
  };
  let n=0;
  const entities=new Proxy({}, {get:(_,k)=>({
    get:async id=>structuredClone((db[k]??[]).find(x=>x.id===id)),
    filter:async q=>structuredClone((db[k]??[]).filter(x=>Object.entries(q).every(([field,val])=>x[field]===val))),
    create:async row=>{
      if(k==="CoinTransaction"&&ledgerFailure)throw Error("ledger down in fixture");
      const r={...row,id:"r"+ ++n}; (db[k]??=[]).push(r);return structuredClone(r);
    },
    update:async(id,patch)=>{
      const r=(db[k]??[]).find(x=>x.id===id);assert.ok(r);Object.assign(r,patch);return structuredClone(r);
    },
  })});
  const client={auth:{me:async()=>({id:pupil})},asServiceRole:{entities}};
  const handler=bind(()=>client,()=>null,async(_req,_client,_db,id)=>({authorized:id===pupil}),{error(){},warn(){}});
  return {db, totals:()=>[db.Wallet[0].balance,db.Progress[0].total_xp,db.CoinTransaction.length,db.QuizAttempt.length],
    submit:async(a=answers, expectedStatus=200)=>{
      const r=await handler(new Request("https://localhost/qa",{method:"POST",body:JSON.stringify({student_id:pupil,assessment_id:quiz,answers:a,duration_seconds:90})}));
      const data=await r.json();
      assert.equal(r.status,expectedStatus,JSON.stringify(data));
      return data;
    },
  };
}

test("first pass credits and logs one 10-coin award and 50 XP",async()=>{
  const f=fixture(), r=await f.submit();
  assert.deepEqual([r.score,r.coins_earned,r.xp_earned,r.reward_settled],[100,10,50,true]);
  assert.deepEqual(f.totals(),[10,50,1,1]);
  assert.equal(f.db.CoinTransaction[0].reference_id,r.attempt_id);
});
test("duplicate including concurrently reordered answers adds nothing; genuine retake yields XP only",async()=>{
  const f=fixture();
  const [one,two]=await Promise.all([f.submit(),f.submit([...answers].reverse())]);
  assert.equal(two.attempt_id,one.attempt_id);
  assert.deepEqual([two.is_duplicate,two.coins_earned,two.xp_earned],[true,0,0]);
  const retake=await f.submit(answers.slice(0,1));
  assert.deepEqual([retake.score,retake.coins_earned,retake.xp_earned],[50,0,5]);
  const duplicate=await f.submit([answers[0],{question_id:"q2",selected_option_id:""}]);
  assert.equal(duplicate.is_duplicate,true);
  assert.deepEqual(f.totals(),[10,55,1,2]);
});
test("legacy attempts continue to prevent duplicates even without submission hash",async()=>{
  const f=fixture();
  f.db.QuizAttempt.push({id:"old",student_id:pupil,assessment_id:quiz,score:100,answers_json:JSON.stringify(answers)});
  assert.equal((await f.submit()).is_duplicate,true);
  assert.deepEqual(f.totals(),[0,0,0,1]);
});
test("partial reward stays pending and retry does not credit the wallet twice",async()=>{
  const f=fixture(true), r=await f.submit();
  assert.deepEqual([r.reward_settled,r.reward_status,r.coins_earned,r.xp_earned],[false,"pending_review",0,0]);
  const repeat=await f.submit();
  assert.equal(repeat.reward_status,"pending_review");
  assert.deepEqual(f.totals(),[10,0,0,1]);
});

test("a quiz without linked questions grants no participation XP and records no attempt",async()=>{
  const f=fixture();
  f.db.QuestionBank=[];
  const r=await f.submit(answers,404);
  assert.equal(r.success,false);
  assert.deepEqual(f.totals(),[0,0,0,0]);
});
