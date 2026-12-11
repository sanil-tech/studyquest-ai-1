import test from "node:test";
import assert from "node:assert/strict";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {buildMissionPraise} from "../src/data/kssr/tambahTolakPujian.mjs";

test("all chapter missions celebrate an actual story outcome and a specific skill",()=>{
  const messages=ADD_SUB_CHAPTER.map(({id})=>buildMissionPraise(id,"Nisa"));
  assert.ok(messages.every(m=>m.greeting==="Syabas, Nisa!"&&m.achievement&&m.learning));
  assert.equal(new Set(messages.map(m=>m.achievement)).size,12);
  assert.equal(new Set(messages.map(m=>m.learning)).size,12);
  assert.match(buildMissionPraise("tolak-lagi","  Aisyah  ").achievement,/7 jalur reben/);
  assert.match(buildMissionPraise("tolak-lagi","Aisyah").learning,/1 ikat reben.*10 jalur longgar/);
  assert.equal(buildMissionPraise("tolak-lagi"," ").greeting,"Syabas!");
  assert.equal(buildMissionPraise("tolak-lagi").greeting,"Syabas!");
  assert.equal(buildMissionPraise("tiada","Nisa"),null);
});

import {sukuGreeting,sukuMissionChallenge,localMalayMissionVoice} from "../src/lib/sukuMissionCopy.mjs";
import {ADD_SUB_STORIES} from "../src/data/kssr/tambahTolakCeritaTahun1.mjs";
test("each opening addresses the same pupil in greeting and invitation",()=>{
  for(const {id} of ADD_SUB_CHAPTER){
    const original=ADD_SUB_STORIES[id].challenge;
    assert.equal(sukuGreeting(" Aisyah "),"Hai, Aisyah! Apa khabar?");
    assert.equal(sukuMissionChallenge(original," Aisyah "),"Aisyah, jom "+original[0].toLowerCase()+original.slice(1));
    assert.equal(sukuMissionChallenge(original," "),original);
  }
});
test("spoken pupil names may only use a local Malay voice, preferring Malaysia",()=>{
  const malaysia={lang:"ms-MY",localService:true};
  const malay={lang:"ms",localService:true};
  const remote={lang:"ms-MY",localService:false};
  const indonesian={lang:"id-ID",localService:true};
  assert.equal(localMalayMissionVoice([remote,indonesian,malay,malaysia]),malaysia);
  assert.equal(localMalayMissionVoice([remote,indonesian,malay]),malay);
  assert.equal(localMalayMissionVoice([remote,indonesian]),undefined);
});
