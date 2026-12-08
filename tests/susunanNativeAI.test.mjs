import test from "node:test";
import assert from "node:assert/strict";
import { parseSusunanQuestion,isSusunanScope } from "../src/lib/susunanNativeAI.mjs";
const q={mode:"missing",direction:"menurun",sequence:[20,18,null,14],step:2,question:"Isi ruang kosong.",options:[15,16,17],hint:"Bilang turun dua.",explanation:"Dua kurang daripada lapan belas ialah enam belas."};
test("calculated answer is independent of provider answer index",()=>{
 const r=parseSusunanQuestion({...q,correct_index:0});
 assert.equal(r.correct_index,1); assert.equal(r.correct_answer,"16"); assert.deepEqual(r.completed,[20,18,16,14]);
});
test("rejects incorrect direction, duplicate options, answer hints and inconsistent steps",()=>{
 for(const bad of [{direction:"menaik"},{options:[16,16,18]},{hint:"Jawapannya 16."},{sequence:[20,19,null,14]}]) assert.equal(parseSusunanQuestion({...q,...bad}),null);
});
test("ordering requires the same three labels and recomputes correct sorting",()=>{
 const a={...q,mode:"order",sequence:[21,18,20],options:["18, 20, 21","21, 18, 20","21, 20, 18"]};
 assert.equal(parseSusunanQuestion(a).correct_index,2);
 assert.equal(parseSusunanQuestion({...a,options:["18, 20, 22","21, 18, 20","21, 20, 18"]}),null);
});
test("shared SP metadata does not activate on a different subtopic",()=>{
 const m={subject:"Matematik",grade:"Tahun 1",topic:"Nombor hingga 100",sp_code:"1.5.1",subtopic:"Susunan Nombor"};
 assert.ok(isSusunanScope(m));assert.equal(isSusunanScope({...m,subtopic:"Pola Nombor"}),false);
});
