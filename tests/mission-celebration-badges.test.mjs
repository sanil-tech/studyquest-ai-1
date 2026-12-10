import test from "node:test";
import assert from "node:assert/strict";
import { missionCelebrationBadges, evaluateAchievements, buildStatsFromData } from "../src/lib/achievements.js";
import { hasFirstMissionBadge } from "../base44/shared/firstMissionBadge.mjs";

test("15 XP from a quiz does not unlock Langkah Pertama; completion does", () => {
  const earned = data => evaluateAchievements(buildStatsFromData(data)).find(x => x.id === "first_mission").earned;
  assert.equal(earned({ progress: { total_xp: 15 } }), false);
  assert.equal(earned({ firstMissionCompleted: true, progress: { total_xp: 0 } }), true);
  assert.equal(hasFirstMissionBadge({}, [{ completion_status: "in_progress" }]), false);
  assert.equal(hasFirstMissionBadge({}, [{ completion_status: "completed" }]), true);
  assert.equal(hasFirstMissionBadge({ first_mission_completed: true }, []), true);
});

test("a first mission and a newly crossed XP threshold can celebrate together", () => {
  const keys = x => missionCelebrationBadges(x).map(a => a.id);
  assert.deepEqual(keys({ badge: "first_mission", xpBefore: 0, xpAfter: 15 }), ["first_mission"]);
  assert.deepEqual(keys({ badge: "first_mission", xpBefore: 90, xpAfter: 105 }), ["first_mission", "xp_100"]);
  assert.deepEqual(keys({ xpBefore: 100, xpAfter: 115 }), []);
  assert.deepEqual(keys({ badge: "first_mission", xpBefore: 15, xpAfter: 15 }), []);
  assert.deepEqual(keys(null), []);
});
