import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {INITIAL_TIME_DIAL,selectTimeDial,TIME_PERIODS,TIME_DIAL_CLIPS,panelIndexForImage,clockHandAngles} from '../src/lib/kenaliWaktuDial.mjs';

test('Every time choice changes the scene and can replay; only the four in order pass',()=>{
 let s=selectTimeDial(INITIAL_TIME_DIAL,3);
 assert.deepEqual(s,{chosen:3,ordered:0,pick:1});
 s=selectTimeDial(s,0);
 assert.deepEqual(s,{chosen:0,ordered:1,pick:2});
 s=selectTimeDial(s,0);
 assert.equal(s.ordered,1);
 assert.equal(s.pick,3);
 s=selectTimeDial(s,2);
 assert.equal(s.chosen,2);
 assert.equal(s.ordered,1);
 for(const i of [1,2,3])s=selectTimeDial(s,i);
 assert.equal(s.ordered,4);
 assert.equal(selectTimeDial(s,0).ordered,4);
 assert.strictEqual(selectTimeDial(s,-1),s);
});
test('All four images map to the same scene set and have distinct Leda clips',()=>{
 const sprite=readFileSync('public/kenali-waktu/pantai-empat-waktu-v2.svg','utf8');
 assert.match(sprite,/viewBox="0 0 1100 2000"/);
 TIME_PERIODS.forEach((p,i)=>{
  assert.equal(panelIndexForImage('/kenali-waktu/'+p.id+'.svg'),i);
  assert.ok(sprite.includes('href="#scene-'+i+'" y="'+(500*i)+'"'));
  assert.match(TIME_DIAL_CLIPS[p.id],/^https:\/\/media\.base44\.com\//);
 });
 assert.equal(new Set(Object.values(TIME_DIAL_CLIPS)).size,5);
 assert.equal(panelIndexForImage('/kenali-waktu/misi.svg'),-1);
});

test('Tombol menunjukkan waktu contoh pada kedudukan jarum jam yang betul',()=>{
 assert.deepEqual(TIME_PERIODS.map(x=>x.hour),[7,12,18,20]);
 assert.deepEqual(TIME_PERIODS.map(x=>clockHandAngles(x.hour,x.minute)),[
  {hour:210,minute:0},{hour:0,minute:0},{hour:180,minute:0},{hour:240,minute:0}
 ]);
 assert.deepEqual(clockHandAngles(3,30),{hour:105,minute:180});
});

test('Petunjuk Kad Ingat tidak membocorkan perkataan jawapan pada muka kad',()=>{
 assert.equal(TIME_PERIODS.length,4);
 const pattern=/\b(?:pagi|tengah hari|petang|malam)\b/i;
 for(const p of TIME_PERIODS) assert.doesNotMatch(p.frontCue,pattern);
 const ui=readFileSync('src/components/lesson/ReviewedStudioJourney.jsx','utf8');
 assert.match(ui,/shown\?<><span[^\n]*data-memory-answer/);
 assert.match(ui,/Waktu apakah ini\?/);
});

test('Cuba puts the scene and time choices before the example clock at all widths',()=>{
 const ui=readFileSync('src/components/lesson/KenaliWaktuDial.jsx','utf8');
 const ordered=['<KenaliWaktuScene index={chosen??0}', 'data-time-dial-value', 'aria-label="Tombol waktu"', 'role="status"', '<ClockFace period={active}', 'Pergi ke Ingat'];
 let cursor=-1;
 for(const key of ordered){
  const at=ui.indexOf(key);
  assert.ok(at>cursor,key+' is missing or out of order');
  cursor=at;
 }
});

test('Giliran kamu has a neutral illustrated background per period and keeps labelled selection',()=>{
 const ui=readFileSync('src/components/lesson/KenaliWaktuRoutineChoice.jsx','utf8');
 const parent=readFileSync('src/components/lesson/ReviewedStudioJourney.jsx','utf8');
 for(const period of TIME_PERIODS) assert.ok(ui.includes(period.id+':{sky:')||ui.includes('"'+period.id+'":{sky:'));
 assert.match(ui,/aria-pressed=\{selected\}/);
 assert.match(ui,/<svg aria-hidden="true"/);
 assert.match(ui,/\{period.title\}<\/span>/);
 assert.match(parent,/TIME_PERIODS.map\(p=><KenaliWaktuRoutineChoice/);
 assert.match(parent,/onChoose=\{\(\)=>setRoutine\(s=>\(\{id:p.id,pick:s.pick\+1\}\)\)\}/);
});
