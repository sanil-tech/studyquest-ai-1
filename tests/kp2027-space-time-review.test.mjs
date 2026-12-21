import assert from "node:assert/strict";
import {test} from "node:test";
import {DAYS,MONTHS,LESSONS,SHAPES,ROUTINE,clockAngles,calendarMonth,weekday} from "../src/lib/kp2027SpaceTimeReview.mjs";
test("separate notes have five core and five bonus with unique valid answers",()=>{
 for(const note of Object.values(LESSONS)){
  assert.equal(note.core.length,5);
  assert.equal(note.bonus.length,5);
  assert.equal(new Set([...note.core,...note.bonus].map(q=>q.id)).size,10);
  for(const q of [...note.core,...note.bonus]) {
   assert.equal(q.options.filter(x=>x===q.answer).length,1);
   assert.equal(new Set(q.options).size,q.options.length);
  }
 }
});
test("clock teaching uses whole hours and four periods in order",()=>{
 assert.deepEqual(ROUTINE.map(x=>x.period),["Pagi","Tengah hari","Petang","Malam"]);
 for(let h=1;h<=12;h++)assert.deepEqual(clockAngles(h),{short:(h%12)*30,long:0});
 assert.deepEqual(clockAngles(7),{short:210,long:0});
});
test("Gregorian examples calculate exact days, lengths and column positions",()=>{
 assert.equal(DAYS.length,7);assert.equal(MONTHS.length,12);
 assert.equal(calendarMonth(2027,1).count,28);
 assert.equal(calendarMonth(2028,1).count,29);
 assert.equal(weekday(2027,0,12),"Selasa");
 assert.equal(weekday(2027,0,9),"Sabtu");
 assert.equal(weekday(2027,0,31),"Ahad");
 assert.deepEqual(calendarMonth(2027,0).cells.filter((x,i)=>x&&i%7===5),[2,9,16,23,30]);
});
test("2D shape properties include one curved side and zero vertices for circle",()=>{
 assert.deepEqual(SHAPES.map(s=>s.slice(2,4)),[[4,4],[4,4],[3,3],[1,0]]);
 assert.deepEqual(LESSONS.ruang.core.map(q=>q.answer),["segi-tiga","4","segi-empat-sama","bulatan","3"]);
});
