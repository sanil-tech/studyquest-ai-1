import test from "node:test";
import assert from "node:assert/strict";
import { KENALI_SIFAR_TEROKA, KENALI_SIFAR_TEROKA_REVISION, TEROKA_EXPECTED_AUDIO_HASHES,
  reviewKenaliSifarTeroka, reviewedTerokaPlaybackManifest } from "../base44/shared/kenaliSifarTerokaReview.mjs";
import { zeroAudioPlan, zeroVersionScripts } from "../base44/shared/kenaliSifarAudioPlan.mjs";

const oldConcept = {
  concrete: { title:"Lihat bekas sebenar", explanation:"Letak dua pensel dalam kotak, kemudian keluarkan satu demi satu sehingga kotak itu kosong.", visual:null },
  pictorial: { title:"Lihat rajah", explanation:"Aina ada bakul berisi epal. Adam ada bakul tanpa epal di dalamnya.", visual:null },
  abstract: { title:"Kenali simbol", explanation:"Bakul itu tetap ada, tetapi tiada isi. Kita tulis simbol 0 untuk sifar." },
};
const oldExample = {problem_statement:"Ada sebuah kotak pensel kosong di atas meja.", visual:null,
  solution_steps:["Lihat kotak pensel itu.","Periksa sama ada terdapat pensel di dalamnya.","Katakan sifar kerana kotak itu tidak mempunyai pensel."]};

function blocksFor(concept, example) {
  return [
    { block_type:"CONCEPT_CPA", payload:concept },
    { block_type:"WORKED_EXAMPLE", payload:example },
    { block_type:"KEY_TAKEAWAY", payload:{ summary_points:["Ringkasan"], flashcards:Array.from({length:3}, (_,i)=>({term:"Kad "+i,definition:"Jawapan "+i})) } },
    { block_type:"KNOWLEDGE_CHECK", payload:{ questions:Array.from({length:10}, (_,i)=>({stem:"Soalan "+i, options:["merah","biru"],explanation:"Penjelasan "+i})) } },
  ];
}

test("Teroka review is repeatable and does not overwrite custom text, steps or diagrams", () => {
  const orig = structuredClone([oldConcept,oldExample]);
  const changed = reviewKenaliSifarTeroka(oldConcept,oldExample);
  assert.equal(changed.revision,KENALI_SIFAR_TEROKA_REVISION);
  assert.deepEqual([oldConcept,oldExample],orig);
  assert.equal(changed.concept.concrete.explanation,"Tekan satu pensel untuk mengeluarkannya.");
  assert.equal(changed.example.problem_statement,"Berapa biji guli di dalam mangkuk?");
  assert.deepEqual(reviewKenaliSifarTeroka(changed.concept,changed.example),changed);
  const changedVisual = {...oldExample,visual:{type:"compare_groups"}};
  assert.equal(reviewKenaliSifarTeroka(oldConcept,changedVisual).example,changedVisual);
  assert.equal(reviewKenaliSifarTeroka(oldConcept,{...oldExample,solution_steps:"invalid"}).revision,null);
});

test("Teroka review shares its exact spoken text with the 47-clip plan and hides obsolete audio", async () => {
  const blocks=blocksFor(oldConcept,oldExample);
  const plan=await zeroAudioPlan(blocks);
  assert.equal(Object.keys(plan).length,47);
  for (const [key,hash] of Object.entries(TEROKA_EXPECTED_AUDIO_HASHES)) assert.equal(plan[key],hash,key);
  const scripts=zeroVersionScripts(blocks);
  assert.equal(scripts["concept-0"],KENALI_SIFAR_TEROKA.concrete.explanation);
  assert.equal(scripts["concept-3"],KENALI_SIFAR_TEROKA.example.problem_statement);
  const oldManifest={"concept-0":{hash:"previous"}, "practice-feedback-empty":{hash:"shared-existing"},
    "worked-step-2":{hash:plan["worked-step-2"]}, "quiz-1":{hash:plan["quiz-1"]}};
  const filtered=reviewedTerokaPlaybackManifest(oldManifest,KENALI_SIFAR_TEROKA_REVISION);
  assert.equal(filtered["concept-0"],undefined);
  assert.equal(filtered["practice-feedback-empty"],oldManifest["practice-feedback-empty"]);
  assert.equal(filtered["worked-step-2"],oldManifest["worked-step-2"]);
  assert.equal(filtered["quiz-1"],oldManifest["quiz-1"]);
  assert.ok(oldManifest["concept-0"]);
});
