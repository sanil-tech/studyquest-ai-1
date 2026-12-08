
import assert from "node:assert/strict";
import test from "node:test";
import { zeroAudioPlan, zeroVersionScripts, readZeroAudioManifest, validZeroAudioAsset } from "../base44/shared/kenaliSifarAudioPlan.mjs";
import { inspectKenaliSifarAudio, prepareKenaliSifarAudio, zeroDraftAudioSignature } from "../src/lib/kenaliSifarAudioPublisher.js";

const appId = "6a3f271e41dc4ee0d0d5abdf";
function fixture() {
  return [
    { block_type:"STORY_HOOK", payload:{story_text:"Cerita."} },
    { block_type:"CONCEPT_CPA", payload:{concrete:{ explanation:"Satu" }, pictorial:{ explanation:"Dua" }, abstract:{ explanation:"Tiga" }} },
    { block_type:"WORKED_EXAMPLE",payload:{problem_statement:"Lihat bekas."} },
    { block_type:"KEY_TAKEAWAY",payload:{summary_points:["Ingat sifar."],flashcards:Array.from({length:3},(_,i)=>({term:"Istilah "+i,definition:"Makna "+i}))} },
    { block_type:"KNOWLEDGE_CHECK",payload:{questions:Array.from({length:10},(_,i)=>({stem:i===0?"Bagaimanakah kita menyebut angka 0?":"Berapa biji di kotak "+i+"?",options:["2","0","1","3"],explanation:"Tiada isi, jadi bilangannya 0."}))} },
  ].map((row,i)=>({...row,id:"row"+i,lesson_version_id:"draft-a",status:"draft"}));
}

test("plan binds saved clips to the actual spoken content, not to a shared SP or question position alone", async () => {
  const rows=fixture();
  const before=await zeroAudioPlan(rows);
  assert.equal(Object.keys(before).length, 43);
  const scripts=zeroVersionScripts(rows);
  assert.doesNotMatch(scripts["quiz-0"].split("Pilihan jawapan.")[0],/sifar/i);
  assert.match(scripts["quiz-0"],/2\. sifar\. 1\. 3\./);
  assert.match(scripts["quiz-0-feedback"],/bilangannya sifar/);
  rows[4].payload.questions[3].options[0]="4";
  const after=await zeroAudioPlan(rows);
  assert.deepEqual(Object.keys(before).filter(k=>before[k]!==after[k]),["quiz-3"]);
  assert.equal(await zeroAudioPlan(rows.slice(0,-1)), null);
});

test("admin preparation resumes from saved files; changed text or a foreign media URL cannot count", async () => {
  const rows=fixture();
  const plan=await zeroAudioPlan(rows);
  const keys=Object.keys(plan);
  const goal = Object.fromEntries(keys.slice(0,3).map(k=>[k,plan[k]]));
  const safe=(hash)=>({url:"https://media.base44.com/files/public/"+appId+"/"+hash+".wav", hash, voice:"leda"});
  rows[0].payload.suku_audio={ [keys[0]]:safe(plan[keys[0]]) };
  const previous={ [keys[1]]:safe(plan[keys[1]]) };
  const wav=Buffer.alloc(46);
  wav.write("RIFF"); wav.write("WAVE",8);
  let generations=0, writes=0, uploads=0, fail=true;
  const base44={
    functions:{invoke:async(_name,{clip})=>{
      if (!clip) return {data:{plan:goal,previous}};
      generations++;
      if (fail) throw Error("provider quota");
      return {data:{audioBase64:wav.toString("base64"),voiceVariant:"leda",hash:goal[clip]}};
    }},
    integrations:{Core:{UploadPublicFile:async({file})=>{
      uploads++;
      const hash=file.name.slice(5,-4);
      return {file_url:safe(hash).url};
    }}},
    entities:{LessonBlock:{
      update:async(_id,{payload})=>{ writes++; rows[0].payload=structuredClone(payload); },
      get:async()=>structuredClone(rows[0]),
    }},
  };
  const signature=zeroDraftAudioSignature(rows);
  const first=await prepareKenaliSifarAudio({base44,versionId:"draft-a",blocks:rows});
  assert.equal(first.saved,2);
  assert.equal(first.complete,false);
  assert.equal(writes,1);
  fail=false;
  const second=await prepareKenaliSifarAudio({base44,versionId:"draft-a",blocks:structuredClone(rows)});
  assert.equal(second.complete,true);
  assert.equal(generations,2);
  assert.equal(uploads,1);
  assert.equal(writes,2);
  assert.equal(zeroDraftAudioSignature(rows),signature);
  const saved=readZeroAudioManifest(rows);
  assert.equal(validZeroAudioAsset(saved[keys[0]],plan[keys[0]],appId),true);
  assert.equal(validZeroAudioAsset({...saved[keys[0]],voice:"sunny"},plan[keys[0]],appId),false);
  assert.equal(validZeroAudioAsset({...saved[keys[0]],url:"https://media.base44.com/files/public/other-id/a.wav"},plan[keys[0]],appId),false);
  assert.equal(validZeroAudioAsset({...saved[keys[0]],url:`https://base44.app/api/apps/${appId}/files/mp/public/${appId}/clip.wav`},plan[keys[0]],appId),true);
  assert.equal(validZeroAudioAsset({...saved[keys[0]],url:`https://base44.app/api/apps/other-id/files/mp/public/other-id/clip.wav`},plan[keys[0]],appId),false);
});

test("prepareKenaliSifarAudio auto-retries transient Leda quota error when retryDelaysMs is configured", async () => {
  const rows = fixture();
  const plan = await zeroAudioPlan(rows);
  const [firstKey] = Object.keys(plan);
  const goal = { [firstKey]: plan[firstKey] };
  const wav = Buffer.alloc(46);
  wav.write("RIFF");
  wav.write("WAVE", 8);
  let attempts = 0;
  const labels = [];
  const base44 = {
    functions: {
      invoke: async (_name, { clip }) => {
        if (!clip) return { data: { plan: goal, previous: {} } };
        attempts++;
        if (attempts === 1) throw new Error("Janaan Leda tergendala.");
        return { data: { audioBase64: wav.toString("base64"), voiceVariant: "leda", hash: goal[clip] } };
      },
    },
    integrations: {
      Core: {
        UploadPublicFile: async ({ file }) => ({
          file_url: `https://base44.app/api/apps/${appId}/files/mp/public/${appId}/${file.name}`,
        }),
      },
    },
    entities: {
      LessonBlock: {
        update: async (_id, { payload }) => { rows[0].payload = structuredClone(payload); },
        get: async () => structuredClone(rows[0]),
      },
    },
  };
  const res = await prepareKenaliSifarAudio({
    base44,
    versionId: "draft-a",
    blocks: rows,
    retryDelaysMs: [10],
    onProgress: (p) => labels.push(p.label),
  });
  assert.equal(res.complete, true);
  assert.equal(res.saved, 1);
  assert.equal(attempts, 2);
  assert.ok(labels.some((l) => l.includes("Menunggu had kadar suara Leda")));
});

test("audio checklist audits each flashcard side and each question narration independently", async () => {
  const rows=fixture();
  rows[2].payload.solution_steps=["Langkah 1: Lihat bekas.", "Langkah 2: Kira."];
  rows.push({block_type:"INTERACTIVE_PRACTICE",payload:{seed_data:{items:[{label:"Bakul kosong",category:"sifar"}]}}});
  const plan=await zeroAudioPlan(rows);
  const media=(key,voice="leda")=>({url:"https://media.base44.com/files/public/"+appId+"/"+key+".wav",hash:plan[key],voice});
  rows[0].payload.suku_audio={"flash-0-front":media("flash-0-front"),"quiz-0":media("quiz-0"),"quiz-0-feedback":media("quiz-0-feedback","honey")};
  const first=await inspectKenaliSifarAudio(rows, appId);
  assert.equal(first.saved,2);
  assert.equal(first.total,45);
  assert.equal(first.complete,false);
  const row=(status,id)=>status.groups.flatMap(group=>group.rows).find(r=>r.id===id);
  assert.deepEqual(row(first,"flash-0").parts.map(p=>p.status),["saved","missing"]);
  assert.deepEqual(row(first,"question-0").parts.map(p=>p.status),["saved","stale"]);
  assert.equal(row(first,"worked-step-2").parts[0].status,"missing");
  assert.equal(row(first,"practice-0").parts[0].status,"built-in");
  assert.equal(first.groups.find(g=>g.title.startsWith("Pengukuhan")).rows.length,5);
  assert.equal(first.groups.find(g=>g.title.startsWith("Laluan Rahsia")).rows.length,5);
  assert.ok(Object.keys(plan).every(key=>first.groups.some(g=>g.rows.some(r=>r.parts.some(p=>p.key===key)))));
  rows[4].payload.questions[0].options[0]="5";
  const edited=await inspectKenaliSifarAudio(rows, appId);
  assert.equal(row(edited,"question-0").parts[0].status,"stale");
  assert.equal(edited.saved,1);
  assert.equal(await inspectKenaliSifarAudio(rows.slice(0,4),appId),null);
});
