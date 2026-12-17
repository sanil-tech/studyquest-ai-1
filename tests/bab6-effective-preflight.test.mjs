import test from "node:test";
import assert from "node:assert/strict";
import {readStudioPreflight} from "../scripts/check-story-diagram-preflight.mjs";
import {checkKenaliJisimEffective,effectiveBab6Preview} from "../src/data/kssr/bab6EffectivePreview.mjs";
import {buildStudioDraftSpec} from "../src/data/kssr/draftStudioAdapter.mjs";
import {readFileSync} from "node:fs";
const read=n=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url)));
const drafts=read("draf-studio-bab6");
test("Effective Bab6 preflight verifies seven authoring packs and reports current runtime mapping",()=>{
 const rows=drafts.map(d=>readStudioPreflight({mission:d.id}));
 assert.equal(rows.length,7);
 assert(rows.every(x=>x.authoring&&x.assetsReady),JSON.stringify(rows.map(x=>x.errors)));
 const counts=rows.reduce((a,x)=>{for(const [k,v] of Object.entries(x.runtimeAudioInventory))a[k]=(a[k]??0)+v;return a;},{});
 assert.deepEqual(counts,{total:731,solo:590,grouped:141,unmapped:0,praise:15});
});
test("Stale ledger or early announcement fails despite valid geometry; live data stays unchanged",()=>{
 const d=drafts.find(d=>d.id==="kenali-jisim");
 const s=buildStudioDraftSpec(d,{topicNumber:6,topic:"Panjang, Jisim dan Isi Padu Cecair",skTitle:"Unit Bukan Piawai",diagrams:"sukatan-v1",clips:read("sukatanLedaClips")[d.id],draftPreviewAssets:read("bab6Leda38DraftClips")[d.id],draftPreviewTakes:read("bab6Leda38DraftTakes")[d.id]});
 const {media}=effectiveBab6Preview(s.story.sukuJourney,s.questions);
 assert.deepEqual(checkKenaliJisimEffective(media),[]);
 const stale=structuredClone(media);stale.preflight.cards["teroka-0"].end="Kotak berisi buku lebih berat";
 assert.match(checkKenaliJisimEffective(stale).join(" "),/teroka-0: lejar semantik/);
 const early=structuredClone(media);early.explore[2].say="Betik lebih berat. Mangga lebih ringan.";
 assert.match(checkKenaliJisimEffective(early).join(" "),/data cerita/);
 assert.equal(d.teroka[0].visual.objects[0],"Kotak berisi buku");
 assert.equal(effectiveBab6Preview(s.story.sukuJourney,s.questions,{live:true}).media,s.story.sukuJourney);
});
