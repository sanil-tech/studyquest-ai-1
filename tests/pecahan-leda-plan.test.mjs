import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {pecahanLedaPlan,PECAHAN_LEDA_PROFILE,spokenPecahan} from "../src/data/kssr/pecahanLedaPlan.mjs";
import {FRAC_CHAPTER} from "../src/data/kssr/pecahanTahun1.mjs";
test("Leda ms-MY scripts cover all three missions and every visible stage",()=>{
 assert.equal(PECAHAN_LEDA_PROFILE.voice,"Leda");
 assert.equal(PECAHAN_LEDA_PROFILE.locale,"ms-MY");
 assert.deepEqual(FRAC_CHAPTER.map(x=>pecahanLedaPlan.filter(r=>r.mission===x.id).length),[53,54,59]);
 assert.equal(pecahanLedaPlan.length,new Set(pecahanLedaPlan.map(r=>r.id)).size);
 assert.ok(pecahanLedaPlan.every(r=>!/[0-9]+[\s]*\/[\s]*[0-9]+/.test(r.script)));
 assert.ok(pecahanLedaPlan.every(r=>!/[{<>}]|\b(?:Ari|Morry|Nisa)\b/i.test(r.script)));
 assert.equal(pecahanLedaPlan.filter(r=>r.group==="Pengukuhan"||r.group==="Bonus").length,90);
 assert.equal(spokenPecahan("1/2, 2/4 dan ¾"),"satu perdua, dua perempat dan tiga perempat");
});
test("lorekan clips match the one-then-two visual sequence and scripts stay in review",()=>{
 const rows=pecahanLedaPlan.filter(r=>r.id.startsWith("dua-tiga-perempat--teroka-1-"));
 assert.equal(rows.length,3);
 assert.match(rows[1].script,/bahagian pertama.*satu bahagian berlorek/i);
 assert.match(rows[2].script,/satu lagi.*dua daripada empat/i);
 const page=readFileSync(new URL("../src/pages/AdminPecahanPreview.jsx",import.meta.url),"utf8");
 assert.match(page,/\{!test&&<ScriptReview lesson=\{lesson\} clips=\{clips\}\/>\}/);
 assert.doesNotMatch(page,/texttospeech\.googleapis|speechSynthesis|studentNameVoice/);
});

test("the fixed server manifest matches every reviewed script and is restricted to the draf",async()=>{
 const fixed=await import("../base44/shared/pecahanLedaFixedDraft.mjs");
 assert.deepEqual(fixed.pecahanLedaPlan,pecahanLedaPlan);
 assert.deepEqual(fixed.PECAHAN_LEDA_PROFILE,PECAHAN_LEDA_PROFILE);
 const backend=readFileSync(new URL("../base44/functions/preparePecahanLedaDraft/entry.ts",import.meta.url),"utf8");
 assert.match(backend,/requireRole\(client,\["admin"\]\)/);
 assert.match(backend,/X-Data-Env"\)===\"prod"/);
 assert.match(backend,/voice:"Leda",input:script/);
 assert.doesNotMatch(backend,/StudentNameVoice\.|entities\.User\.get/);
 const page=readFileSync(new URL("../src/pages/AdminPecahanPreview.jsx",import.meta.url),"utf8");
 assert.match(page,/clipForStep=\{clipForStep\}/);
 assert.match(page,/<StageNarration slot="opening" story\/>/);
 assert.match(page,/<StageNarration slot="closing" story onEnded=\{onCelebrate\} fallback=/);
});
