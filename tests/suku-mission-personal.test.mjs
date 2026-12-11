import test from "node:test";
import assert from "node:assert/strict";
import {missionNicknameForUser,sukuGreeting,sukuCompliment,missionInvitation,NUMBER_MISSION_ACHIEVEMENT} from "../src/lib/sukuMissionCopy.mjs";
import {NUMBER_RELEASE} from "../base44/shared/reviewedNumberRelease.mjs";
import {NUMBER_MISSION_SUCCESS} from "../base44/shared/numberMissionSuccess.mjs";

test("Suku greets the verified child nickname, never the guardian or admin name",()=>{
  assert.equal(sukuGreeting(missionNicknameForUser({id:"qa",app_role:"student",nickname:"  Mia  "})), "Hai, Mia! Apa khabar?");
  for(const user of [null,{id:"qa",app_role:"student",full_name:"Nama penuh"}, {id:"parent",app_role:"parent",nickname:"Penjaga"}, {id:"admin",app_role:"student",is_admin:true,nickname:"Admin"}]){
    assert.equal(sukuGreeting(missionNicknameForUser(user)), "Hai! Apa khabar?");
  }
  assert.equal(missionNicknameForUser({id:"qa",role:"student",nickname:"Mia"},true),"");
  assert.equal(sukuCompliment(""),"Syabas!");
  assert.equal(missionInvitation("Hai, saya Suku Penyu. Jom kira!"),"Jom kira!");
});
test("all 14 published number missions have specific praise and an existing learning recap",()=>{
  const missions=[...Object.keys(NUMBER_RELEASE),"zero","ten","twenty","writeTwenty"];
  assert.equal(missions.length,14);
  assert.deepEqual(Object.keys(NUMBER_MISSION_ACHIEVEMENT).sort(),missions.sort());
  for(const key of missions)assert.ok(NUMBER_MISSION_ACHIEVEMENT[key]&&NUMBER_MISSION_SUCCESS[key].recap);
});
