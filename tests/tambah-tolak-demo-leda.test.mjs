import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {addSubDemoVoicePlan} from "../src/data/kssr/tambahTolakDemoLedaPlan.mjs";
import {getAddSubDemoVoice,demoLedaCoverage} from "../src/data/kssr/tambahTolakDemoLedaAssets.mjs";

test("every demonstration frame has a matching recording, including practice replay",()=>{
 const plan=addSubDemoVoicePlan(), urls=new Set();
 for(const {id,slots} of plan)for(const [key,script] of Object.entries(slots)){
   const [base,frame]=key.split("-langkah-");
   const clip=getAddSubDemoVoice(id,base,Number(frame)-1);
   assert.equal(clip?.script,script,id+":"+key);
   assert.ok(clip.url.startsWith("https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/"));
   urls.add(clip.url);
 }
 assert.equal(demoLedaCoverage(),120);
 assert.match(getAddSubDemoVoice("tambah-lagi","teroka-3",3).script,/dua puluh tambah satu puluh bersamaan tiga puluh/);
 assert.equal(urls.size,78);
 const first=getAddSubDemoVoice("tolak-lagi","cuba",0);
 assert.match(first.script,/lima puluh dan tiga sa/);
 assert.match(getAddSubDemoVoice("tolak-lagi","cuba",2).script,/sepuluh.*tiga.*tiga belas/);
 assert.match(getAddSubDemoVoice("tolak-lagi","cuba",3).script,/lapan.*lima/);
});
test("voice waits for the new visual and drives the next frame only on end",()=>{
 const c=readFileSync(new URL("../src/components/AddSubDemonstration.jsx",import.meta.url),"utf8");
 assert.match(c,/DEMO_VISUAL_SETTLE_MS=550/);
 assert.match(c,/onEnded=\{ended\}/);
 assert.match(c,/if\(!playing\|\|usable\)return/);
 assert.match(c,/clearNext\(\);media.current\?\.pause\(\)/);
});
