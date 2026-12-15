import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import DataDiagram,{DataStoryFrame} from '../src/components/lesson/DataDiagram.jsx';
import {buildStudioDraftSpec} from '../src/data/kssr/draftStudioAdapter.mjs';
const data=JSON.parse(readFileSync(new URL('../src/data/kssr/draf-studio-bab8.json',import.meta.url),'utf8'));
const render=(component,props)=>renderToStaticMarkup(React.createElement(component,props));
test('all 3 misi build playable Studio specs without publish permission',()=>{
 for(const x of data){
  const s=buildStudioDraftSpec(x,{topicNumber:8,topic:'Data',skTitle:'Data',diagrams:'data-v1'});
  assert.equal(s.story.sukuJourney.releaseReady,false);
  assert.equal(s.story.sukuJourney.diagrams,'data-v1');
  assert.equal(s.practice.seed_data.items.length,3);
  assert.equal(s.questions.length,10);
  assert.deepEqual(s.story.sukuJourney.clips,{});
 }
});
test('tally shows four upright and one cross for five but hides counts in practice',()=>{
 const task=data[0].cuba[1];
 const progress=render(DataDiagram,{spec:task.visual,task,selected:task.tapOrder.slice(0,4),done:false});
 assert.match(progress,/Belum diisi/);
 assert.doesNotMatch(progress,/data-gundal-lima/);
 const html=render(DataDiagram,{spec:task.visual,task,selected:task.tapOrder.slice(0,5),done:true});
 assert.equal((html.match(/data-gundal-lima/g)||[]).length,1);
 assert.doesNotMatch(html,/Belum diisi/);
 assert.match(html,/>5<\/td>/);
 assert.match(html,/empat garis tegak dan satu garis silang/);
});
test('pictograph preserves zero and shows equal unit icons',()=>{
 const html=render(DataDiagram,{spec:data[1].core[4].visual});
 assert.match(html,/Tiada gambar/);
 assert.equal((html.match(/aria-label="Gambar murid"/g)||[]).length,4);
});
test('Cuba objects are tappable: fruit moves into basket and chart cells fill one at a time',()=>{
 const sort=data[0].cuba[0], assembly=data[1].cuba[0];
 const basket=render(DataDiagram,{spec:sort.visual,task:sort,onPick:()=>{},selected:[sort.tapOrder[0]]});
 assert.doesNotMatch(basket,/aria-label="mangga 1"/);
 assert.match(basket,/aria-label="mangga 2"/);
 const filled=render(DataDiagram,{spec:assembly.visual,task:assembly,onPick:()=>{},selected:['petak 1']});
 assert.match(filled,/aria-label="petak 1" aria-pressed="true" disabled/);
 assert.match(filled,/aria-label="petak 2" aria-pressed="false"/);
});
test('Misi and Misi Berjaya keep the same visual context with visible changes',()=>{
 for(const m of data){
  const opening=render(DataStoryFrame,{mission:m.id});
  const closing=render(DataStoryFrame,{mission:m.id,ending:true});
  const heading=/font-black text-amber-950">([^<]+)/;
  assert.equal(opening.match(heading)?.[1],closing.match(heading)?.[1]);
  assert.notEqual(opening,closing);
  assert.match(opening,/data-story-panel/);assert.match(closing,/data-story-panel/);
 }
});

import {buildDataStudioSpec} from '../src/data/kssr/dataStudioSpec.mjs';
test('Bab8 script slots use Malay number speech and exact-text public WAV binding only',()=>{
 const m=data[1], scripts=buildDataStudioSpec(m).story.sukuJourney.scripts;
 assert.match(scripts["cuba-0-0-pilihan-0"],/^petak pertama\.$/);
 assert.match(scripts["cuba-0-2"],/petak kosong/);
 const url="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/sample.wav";
 const clips=buildDataStudioSpec(m,{
  opening:{text:scripts.opening,url},
  closing:{text:scripts.closing+" stale",url},
  "bonus-intro":{text:scripts["bonus-intro"],url:url.replace("media.base44.com","other.example")},
  "bonus-done":{text:scripts["bonus-done"],url:url.replace(".wav",".mp3")},
  "soalan-1-stem":url, unknown:{text:"x",url}
 }).story.sukuJourney.clips;
 assert.deepEqual(clips,{opening:url});
});
test('visual choice cue follows spoken option, not correct answer',()=>{
 const a=data[1].cuba[0], opts={spec:a.visual,task:a,onPick:()=>{},selected:[],groupCue:"ready"};
 for(const current of a.items){
  const html=render(DataDiagram,{...opts,talking:current});
  assert.ok(html.includes('aria-label="'+current+'" data-suku-option-speaking="true"'));
  assert.equal((html.match(/data-suku-option-speaking="true"/g)||[]).length,1);
  assert.match(html,/data-suku-actions="ready"/);
 }
});
