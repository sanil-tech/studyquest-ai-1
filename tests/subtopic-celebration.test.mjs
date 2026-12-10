import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {rewardPresentation} from "../src/lib/subtopicRewardPresentation.mjs";
const backend=readFileSync(new URL("../base44/shared/subtopicCompletionReward.mjs",import.meta.url),"utf8");
const ui=readFileSync(new URL("../src/components/lesson/SubtopicRewardNotice.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/components/lesson/subtopicRewardNotice.css",import.meta.url),"utf8");
const inFlight={status:"awarded",xp:15,coins:5,celebration:{receipt:"tx",xpBefore:105,xpAfter:120,coinsBefore:8,coinsAfter:13}};
test("a new reward renders from an exact server receipt; reads or pending rewards cannot fake a balance",()=>{
 assert.equal(rewardPresentation(inFlight).xpAfter,120);
 for(const r of [{...inFlight,status:"pending_review"},{...inFlight,status:"already_completed"},{...inFlight,celebration:{...inFlight.celebration,xpAfter:135}},{...inFlight,celebration:{...inFlight.celebration,coinsBefore:0}}])assert.equal(rewardPresentation(r),null);
 assert.match(backend,/celebration: \{ receipt: ledger.id, xpBefore: total_xp-xp/);
});
test("egg cracks only on a stage crossing and optionally shows a static result",()=>{
 assert.match(ui,/before.currentStage.stage===1&&after.currentStage.stage>=2/);
 assert.match(ui,/matchMedia\("\(prefers-reduced-motion: reduce\)"\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(ui,/Laluan Rahsia selesai!/);
 assert.match(ui,/Kembali ke peta/);
});
