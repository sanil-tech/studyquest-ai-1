import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {missionRecapProfile,missionRecapAvatar} from '../src/lib/missionRecapAvatar.mjs';
const student={id:'s1',app_role:'student',selected_avatar:'🦉'};
const parent={id:'p1',app_role:'parent',avatar_emoji:'😊'};
const child={id:'s2',selectedAvatar:'🤖'};
const preset=id=>id==='css-avatar:bst_01'?{emoji:'🦊',bg:'from-orange-500'}:null;
test('use only the signed-in learner or the linked child selected in active child mode',()=>{
 assert.equal(missionRecapProfile({user:student,isChildMode:true,child}),student);
 assert.equal(missionRecapProfile({user:parent,isChildMode:true,child}),child);
 assert.equal(missionRecapProfile({user:parent,child}),null);
 assert.equal(missionRecapProfile({user:{...student,is_admin:true}}),null);
 assert.equal(missionRecapProfile({user:{...student,app_role:'teacher'}}),null);
 assert.equal(missionRecapProfile({user:student,disabled:true}),null);
});
test('use a known preset or an emoji, otherwise leave the recap placeholder',()=>{
 assert.deepEqual(missionRecapAvatar(student,preset),{emoji:'🦉',bg:''});
 assert.deepEqual(missionRecapAvatar({profile_picture_url:'css-avatar:bst_01',avatar_emoji:'😊'},preset),{emoji:'🦊',bg:'from-orange-500'});
 assert.deepEqual(missionRecapAvatar(child,preset),{emoji:'🤖',bg:''});
 assert.equal(missionRecapAvatar({selectedAvatar:null,avatar:'🦧'},preset),null);
 for(const input of [null,{}, {profile_picture_url:'https://example.com/a.jpg'},{avatar_emoji:'Admin 🦊'},{selected_avatar:'css-avatar:nonexistent'}]){
  assert.equal(missionRecapAvatar(input,preset),null);
 }
});
test('the recap avatar is scoped to learner lessons and preview renders the placeholder',()=>{
 const page=readFileSync(new URL('../src/pages/LessonPage.jsx',import.meta.url),'utf8');
 const recap=readFileSync(new URL('../src/components/lesson/SukuMissionSuccess.jsx',import.meta.url),'utf8');
 assert.match(page,/disabled:isPreviewMode\|\|Boolean\(devSample\)/);
 assert.match(page,/<MissionRecapAvatarProvider profile=\{recapProfile\}>[\s\S]*?<\/MissionRecapAvatarProvider>/);
 assert.match(recap,/<aside data-mission-recap[\s\S]*?<MissionRecapAvatar\/>/);
});
