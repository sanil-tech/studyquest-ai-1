import test from 'node:test';
import assert from 'node:assert/strict';
import {KALENDAR_DRAFT,SOLVE_TIME_DRAFT} from '../src/data/kssr/bab5KalendarDraf.mjs';
import {calendarFrameAt,calendarOptionAt,calendarMasterFor,calendarContinuousTake} from '../src/lib/calendarAuditTiming.mjs';
import {approvedBab5Media,bab5ReleaseForKind} from '../base44/shared/bab5Release.mjs';
const m=KALENDAR_DRAFT.story.sukuJourney,P=m.calendarPresentation;
test("Teroka has exactly three timed scenes; date and month narration advances by audio clock",()=>{
 assert.deepEqual(P.scenes.map(x=>x.id),["hari","relatif","bulan"]);
 assert.equal(SOLVE_TIME_DRAFT.story.sukuJourney.calendarPresentation,undefined);
 for(const s of P.scenes){
  assert.equal(s.starts.length,s.parts.length);assert.equal(s.starts[0],0);
  for(let i=1;i<s.starts.length;i++){assert.ok(s.starts[i]>s.starts[i-1]);assert.equal(calendarFrameAt(s.starts,s.starts[i]+.001),i);}
 }
 const day=P.scenes[0];assert.deepEqual(day.parts.slice(1,8),["Isnin.","Selasa.","Rabu.","Khamis.","Jumaat.","Sabtu.","Ahad."]);
 const months=P.scenes[2];assert.equal(months.parts.slice(1,13).length,12);
});
test("13 question masters match exact audio script, and highlight only within ordered word ranges",()=>{
 assert.equal(Object.keys(P.deck).length,13);
 for(const [k,g] of Object.entries(P.deck)){
  assert.equal(calendarMasterFor(P,m.scripts,k),g);
  assert.equal(calendarOptionAt(g.cues,0),null);
  g.cues.forEach(([start,end],i)=>{assert.ok(end>start);assert.equal(calendarOptionAt(g.cues,(start+end)/2),i);assert.equal(calendarOptionAt(g.cues,end),null);});
 }
 assert.equal(calendarMasterFor(P,{...m.scripts,"soalan-0-stem":"changed"},"soalan-0"),null);
});
test("transfer tasks use a shifted seven-day run and an unseen incomplete timetable",()=>{
 const [q]=KALENDAR_DRAFT.questions,b=KALENDAR_DRAFT.questions.at(-1);
 assert.equal(q.visual.items[0],"Sabtu");
 assert.equal(q.options[q.correct_index],"Jumaat");
 assert.deepEqual(b.visual.items[1],["Hari belum diisi","Lakar peta"]);
 assert.equal(b.options[b.correct_index],"Sabtu");
 assert.match(m.scripts["soalan-9-stem"],/Hari belum diisi: Lakar peta/);
});
test("release gate rejects a shifted cue or unrelated narration master",async()=>{
 const p=bab5ReleaseForKind(m.kind), copy=structuredClone(m);
 assert.equal(await approvedBab5Media(p,m),true);
 copy.calendarPresentation.deck["soalan-0"].cues[0][0]+=1;
 assert.equal(await approvedBab5Media(p,copy),false);
});

test("Calendar narration adapts to the shared production choice player without changing cue windows",()=>{
 for(const [key,record] of Object.entries(P.deck)){
  assert.deepEqual(calendarContinuousTake(P,m.scripts,key),{url:record.url,windows:record.cues});
 }
 assert.equal(calendarContinuousTake(P,{...m.scripts,"soalan-0-stem":"changed"},"soalan-0"),undefined);
 assert.equal(calendarContinuousTake(undefined,m.scripts,"soalan-0"),undefined);
});
