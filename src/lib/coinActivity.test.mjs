import test from 'node:test';
import assert from 'node:assert/strict';
import { coinActivity } from './coinActivity.mjs';
import { malaysiaRecordDateTime } from './recordTime.mjs';

test('shows the mission as the title and keeps the chapter and date',()=>{
 const item=coinActivity({type:'earn',amount:5,reason:'Tamat subtopik: Nombor hingga 100 — Susunan Nombor'});
 assert.deepEqual([item.title,item.topic,item.sign,item.amount],['Susunan Nombor','Nombor hingga 100','+',5]);
 assert.match(malaysiaRecordDateTime('2026-12-10T07:46:00Z'),/3:46.*MYT/);
});
test('retains custom labels and preserves deductions and zero',()=>{
 assert.deepEqual(coinActivity({type:'spend',amount:10,reason:'Tebus avatar'}),{earned:false,amount:10,sign:'−',title:'Tebus avatar',topic:null,accessibleAmount:'10 syiling digunakan'});
 assert.equal(coinActivity({amount:0}).sign,'');
});
