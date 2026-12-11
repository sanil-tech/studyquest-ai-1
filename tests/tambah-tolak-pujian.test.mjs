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
