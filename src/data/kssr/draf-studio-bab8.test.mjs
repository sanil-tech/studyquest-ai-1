import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const d=JSON.parse(readFileSync(new URL('./draf-studio-bab8.json', import.meta.url),'utf8'));
const [data,picto,solve]=d;
test('order and standards follow Bab 8',()=>{
 assert.deepEqual(d.map(x=>[x.title,...x.sp]),[['Kumpul Data','8.1.1'],['Kenali Piktograf','8.2.1'],['Selesaikan','8.3.1']]);
});
for(const m of d){
 test(m.title+' has one answer per item and 5+5',()=>{
  assert.equal(m.core.length,5);assert.equal(m.bonus.length,5);
  for(const q of [...m.core,...m.bonus]){assert.ok(q.ask&&q.hint&&q.why);assert.equal(new Set(q.choices).size,3);assert.equal(q.choices.filter(x=>x===q.answer).length,1);}
 });
 test(m.title+' tasks use distinct actionable targets with clues',()=>{
  assert.equal(m.cuba.length,3);assert.equal(m.ingat.length,3);
  for(const t of m.cuba){assert.ok(t.prompt&&t.feedback&&t.hint&&t.visual);assert.equal(new Set(t.tapOrder).size,t.tapOrder.length);assert.ok(t.tapOrder.every(x=>t.items.includes(x)));}
 });
 test(m.title+' audio manifest covers opening, teaching, options, feedback and closing',()=>{
  assert.equal(m.opening.greeting,m.audioScripts.greeting);assert.equal(m.closing.text,m.audioScripts.closing);assert.ok(m.audioScripts.mission);
  m.teroka.forEach((x,i)=>assert.equal(m.audioScripts['teroka-'+i],x.say));
  m.ingat.forEach((x,i)=>assert.equal(m.audioScripts['ingat-semak-'+i],x.back));
  m.cuba.forEach((x,i)=>assert.equal(m.audioScripts['cuba-petunjuk-'+i],x.hint));
  assert.equal(Object.keys(m.audioScripts).filter(x=>/^soalan-\d+-pilihan-\d+$/.test(x)).length,30);
  assert.ok(Object.values(m.audioScripts).every(x=>x.trim().length&&!x.includes('{nama}')));
 });
}
test('data tallies match fruit and include five plus one without showing answer',()=>{
 assert.deepEqual(data.teroka[3].visual.groups,{Mangga:6,Pisang:2});
 const v=data.core[4].visual;assert.equal(v.five,'four-vertical-one-diagonal');assert.equal(v.groups.Cawan,6);assert.equal(v.revealCounts,false);
});
test('pictographs have common unit symbol, zero row and fresh larger/tied Cuba examples',()=>{
 for(const q of [...picto.core,...picto.bonus])if(q.visual.kind==='pictograph'){assert.equal(q.visual.symbol,'murid');assert.ok(q.visual.hideCounts);assert.ok(q.visual.key.includes('1 orang'));}
 assert.equal(picto.core[4].visual.groups.Biru,0);
 assert.equal(picto.cuba[1].visual.groups.Pisang,4);assert.equal(picto.cuba[1].answer,'Pisang');
 assert.equal(picto.cuba[2].visual.groups.Merah,picto.cuba[2].visual.groups.Biru);
});
test('Selesaikan has both textbook approaches and no swapped graph arithmetic',()=>{
 const labels=solve.teroka[0].visual.objects;
 assert.equal(labels.filter(x=>x==='bas sekolah').length,6);assert.equal(labels.filter(x=>x==='basikal').length,2);assert.equal(labels.filter(x=>x==='jalan kaki').length,1);
 assert.equal(solve.core[0].answer,'Bas sekolah');
 assert.equal(Number(solve.core[1].answer),solve.core[1].visual.groups.Bola+solve.core[1].visual.groups.Gasing);
 assert.equal(Number(solve.core[2].answer),solve.core[2].visual.groups['Layang-layang']-solve.core[2].visual.groups.Gasing);
 assert.equal(solve.core[3].visual.revealCounts,false);
});
test('Kumpul Data shows the count after Cuba completion only', async () => {
 const {dataTallyCountVisible: visible} = await import('./dataTallyVisibility.mjs');
 for(const task of data.cuba.slice(1)){
  assert.equal(task.visual.revealCounts,false);
  assert.equal(visible(task.visual),false);
  assert.equal(visible(task.visual,false),false);
  assert.equal(visible(task.visual,true),true);
 }
 assert.equal(visible(data.core[4].visual,true),false);
 assert.equal(visible(data.teroka[3].visual,false),true);
});

test('Selesaikan Misi heading matches the school transport story and does not enter the opening audio', async () => {
 const {buildDataStudioSpec} = await import('./dataStudioSpec.mjs');
 assert.equal(solve.opening.title,'Cara Kita Datang ke Sekolah');
 const opening = buildDataStudioSpec(solve).story.sukuJourney.scripts.opening;
 assert.ok(opening.includes(solve.opening.text));
 assert.ok(opening.includes(solve.opening.task));
 assert.ok(!opening.includes(solve.opening.title));
});
