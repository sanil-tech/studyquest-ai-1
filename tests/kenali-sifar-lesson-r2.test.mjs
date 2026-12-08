import test from "node:test";
import assert from "node:assert/strict";
import { ZERO_QUESTIONS_R2, ZERO_FLASH_R2, ZERO_MISSION_QUESTION } from "../base44/shared/kenaliSifarLessonReview.mjs";
import { zeroAudioPlan, zeroVersionScripts } from "../base44/shared/kenaliSifarAudioPlan.mjs";
import { getPublishedKenaliSifarJourney } from "../src/lib/kenaliSifarPublishedJourney.js";
import { validateKenaliSifarQuestionBank } from "../src/lib/kenaliSifarDraftValidation.js";
const archived = {"STORY_HOOK":{"story_text":"Di beranda rumah, Aina dan Adam meletakkan bakul masing-masing di atas meja. Adam menjenguk ke dalam bakulnya.","help_continuation":"Berapakah bilangan epal di dalam bakul Adam?","image_url":""},"LEARNING_OBJECTIVE":{"i_can_statement":"Saya boleh menerangkan bahawa sifar bermaksud tiada objek.","tp_badge":"TP3","sp_code":"1.2.1","sp_title":"Menerangkan konsep sifar sebagai tiada objek"},"CONCEPT_CPA":{"concrete":{"title":"Lihat bekas sebenar","explanation":"Letak dua pensel dalam kotak, kemudian keluarkan satu demi satu sehingga kotak itu kosong.","visual":null},"pictorial":{"title":"Lihat rajah","explanation":"Aina ada bakul berisi epal. Adam ada bakul tanpa epal di dalamnya.","visual":null},"abstract":{"title":"Kenali simbol","explanation":"Bakul itu tetap ada, tetapi tiada isi. Kita tulis simbol 0 untuk sifar.","key_term":"Sifar","key_definition":"Tiada objek."}},"WORKED_EXAMPLE":{"problem_statement":"Ada sebuah kotak pensel kosong di atas meja.","visual":null,"solution_steps":["Lihat kotak pensel itu.","Periksa sama ada terdapat pensel di dalamnya.","Katakan sifar kerana kotak itu tidak mempunyai pensel."],"common_mistake":"Menganggap bekas kosong bermaksud tiada bekas.","correct_reasoning":"Bekas masih wujud sebagai satu bekas, tetapi bilangan isinya ialah sifar."},"INTERACTIVE_PRACTICE":{"widget_type":"drag_and_drop","instruction":"Seret label ke kategori yang betul.","seed_data":{"items":[{"id":"1","label":"Tiga buku","category":"ada_objek"},{"id":"2","label":"Tiada pensel","category":"sifar"},{"id":"3","label":"Dua pemadam","category":"ada_objek"},{"id":"4","label":"Bakul kosong","category":"sifar"}],"targets":[{"category":"ada_objek","title":"Ada Objek"},{"category":"sifar","title":"Sifar Objek"}]}},"KNOWLEDGE_CHECK":{"bank_id":"ai-mat-121-kenali_sifar","quiz_round_size":5,"questions":[{"stem":"Dalam cerita tadi, apakah yang ada di dalam bakul Adam?","visual":null,"options":["Lima epal","Satu epal","Sifar epal","Dua epal"],"correct_index":2,"explanation":"Bakul Adam kosong, jadi bilangannya ialah sifar.","round":"core","tp_level":"","misconception_tag":"isi_vs_bekas"},{"stem":"Simbol yang manakah menunjukkan tiada objek?","visual":null,"options":["1","0","2","5"],"correct_index":1,"explanation":"Simbol 0 bermaksud sifar atau tiada objek.","round":"core","tp_level":"","misconception_tag":"simbol_sifar"},{"stem":"Jika sebuah kotak tidak berisi apa-apa, berapakah bilangan isinya?","visual":null,"options":["Sifar","Satu","Dua","Tiga"],"correct_index":0,"explanation":"Tiada objek di dalam kotak bermaksud sifar.","round":"core","tp_level":"","misconception_tag":"konsep_sifar"},{"stem":"Antara berikut, yang manakah menunjukkan konsep sifar?","visual":null,"options":["Sebuah bakul ada epal","Sebuah bakul tiada epal","Sebuah bakul ada banyak epal","Sebuah bakul ada lima epal"],"correct_index":1,"explanation":"Bakul yang tiada epal menunjukkan konsep sifar.","round":"core","tp_level":"","misconception_tag":"konsep_sifar"},{"stem":"Apakah maksud sifar?","visual":null,"options":["Ada satu objek","Ada banyak objek","Ada dua objek","Tiada objek langsung"],"correct_index":3,"explanation":"Sifar bermaksud tiada objek di dalam bekas.","round":"core","tp_level":"","misconception_tag":"definisi_sifar"},{"stem":"Terdapat sebuah beg kosong. Berapa bilangan pen di dalamnya?","visual":null,"options":["Sifar","Satu","Lima","Tiga"],"correct_index":0,"explanation":"Beg kosong bermaksud sifar pen.","round":"practice","tp_level":"","misconception_tag":"aplikasi_sifar"},{"stem":"Pilih situasi yang menunjukkan bilangan sifar.","visual":null,"options":["Satu buku di atas meja","Tiada pembaris di dalam bekas","Dua pensel di dalam kotak","Lima guli di dalam mangkuk"],"correct_index":1,"explanation":"Tiada pembaris bermaksud sifar.","round":"practice","tp_level":"","misconception_tag":"aplikasi_sifar"},{"stem":"Bekas yang manakah mewakili simbol 0?","visual":null,"options":["Bekas yang penuh","Bekas yang ada satu objek","Bekas yang tiada isi","Bekas yang ada lima objek"],"correct_index":2,"explanation":"Simbol 0 digunakan untuk bekas yang tiada isi.","round":"practice","tp_level":"","misconception_tag":"simbol_sifar"},{"stem":"Jika kamu mengeluarkan semua pensel dari kotak, berapakah bilangan pensel yang tinggal?","visual":null,"options":["Sifar","Satu","Dua","Tiga"],"correct_index":0,"explanation":"Apabila semua dikeluarkan, tiada apa yang tinggal, iaitu sifar.","round":"practice","tp_level":"","misconception_tag":"konsep_sifar"},{"stem":"Apakah yang membezakan bekas dengan sifar objek?","visual":null,"options":["Bekas hilang","Tiada perbezaan","Bekas itu masih ada tetapi tiada isi","Bekas itu menjadi sifar"],"correct_index":2,"explanation":"Bekas tetap ada, cuma isinya sifar.","round":"practice","tp_level":"","misconception_tag":"isi_vs_bekas"}]},"KEY_TAKEAWAY":{"topic_title":"Kenali Sifar","sp_code":"1.2.1","summary_points":["Bekas ialah tempat menyimpan objek.","Jika tiada apa-apa di dalam, isinya sifar.","Simbol sifar ditulis sebagai 0."],"memory_tip":"Ingat sifar ialah tiada objek di dalam bekas.","flashcards":[{"term":"Bekas","definition":"Tempat untuk meletakkan objek."},{"term":"Sifar","definition":"Keadaan apabila tiada objek di dalam bekas."},{"term":"Simbol 0","definition":"Tanda untuk menunjukkan sifar."}]},"MISSION_COMPLETE":{"celebration_message":"Tahniah, {student_name}! Kamu telah selesai mengulang kaji Kenali Sifar.","badge_name":"Kenali Sifar","total_xp":0,"total_coins":0}};
function shell(src) {
  return {lesson_version_id:"sifar-r2-fixture",blocks:Object.entries(src).map(([block_type,payload])=>({block_type,payload}))};
}
test("saved baseline yields one pedagogical journey with exact objects, flashcards and 5+5",()=>{
 const journey=getPublishedKenaliSifarJourney(shell(archived),{allowDraft:true});
 assert.equal(journey.opening.question,ZERO_MISSION_QUESTION);
 assert.deepEqual(journey.practiceCards.map(x=>[x.item,x.count]),[["buku",3],["pensel",0],["pemadam",2],["epal",0]]);
 assert.equal(journey.concepts.length,4);
 assert.deepEqual(journey.flashcards.map(x=>x.visual.count),[0,0,2]);
 assert.deepEqual(journey.flashcards.map(x=>x.prompt),ZERO_FLASH_R2.map(x=>x.prompt));
 assert.deepEqual(journey.coreQuestions.map(q=>q.choices[q.correct]),["0","0","1","2","0"]);
 assert.equal(journey.optionalQuestions.length,5);
 assert.match(journey.coreQuestions[2].hint,/kira bakul/);
});
test("edited source is not overwritten and unknown legacy diagrams are never guessed",()=>{
 const edit=structuredClone(archived);
 edit.KNOWLEDGE_CHECK.questions[2].explanation="Perhatikan isi kotak kosong.";
 const journey=getPublishedKenaliSifarJourney(shell(edit),{allowDraft:true});
 assert.equal(journey.coreQuestions[2].feedback,"Perhatikan isi kotak kosong.");
 assert.equal(journey.practiceCards[0].showIllustration,false);
});
test("new bank accepts visual contrast and rejects bad counts or a missing hint",()=>{
 assert.equal(validateKenaliSifarQuestionBank(ZERO_QUESTIONS_R2,{revised:true}).valid,true);
 const bad=structuredClone(ZERO_QUESTIONS_R2);
 bad[2].visual.count=6;
 bad[3].correct_index=0;
 bad[0].hint="";
 const result=validateKenaliSifarQuestionBank(bad,{revised:true});
 assert.equal(result.valid,false);
 assert.equal(result.errors.length,4);
});
test("51-slot reviewed audio agrees with visible text and does not resume an obsolete clip",async()=>{
 const input=structuredClone(archived), s=shell(input);
 const plan=await zeroAudioPlan(s.blocks);
 const scripts=zeroVersionScripts(s.blocks);
 assert.equal(Object.keys(plan).length,51);
 assert.equal(scripts["mission-welcome"], "Sedia untuk misi pertama? Jom ikut Suku Penyu ke beranda dan kenali maksud sifar.");
 assert.equal(scripts["core-round-intro"], "Jom jawab lima soalan. Ini latihan, bukan ujian.");
 assert.equal(scripts["basket-reveal-answer"], "Tiada epal dalam bakul Adam. Bilangannya sifar.");
 assert.equal(scripts["pencil-box-complete"], "Sifar batang pensel dalam kotak. Kotak masih ada. Tiada pensel di dalamnya. Itulah sifar.");
 assert.match(scripts["mission-r2"],/Ada epal atau tiada epal/);
 assert.match(scripts["quiz-2"],/Berapa buah bakul/);
 assert.match(scripts["flash-1-front"],/Berapa buah kotak/);
 input.STORY_HOOK.suku_audio={"quiz-2":{hash:"old"},"mission-r2":{hash:plan["mission-r2"]},recap:{hash:plan.recap}};
 const journey=getPublishedKenaliSifarJourney(shell(input),{allowDraft:true});
 assert.equal(journey.sukuAudio["quiz-2"],undefined);
 assert.equal(journey.sukuAudio["mission-r2"].hash,plan["mission-r2"]);
 assert.equal(journey.sukuAudio.recap.hash,plan.recap);
});

test("Teroka narration does not restart when playback state re-renders the lesson shell", async () => {
  const { readFile } = await import("node:fs/promises");
  const shell = await readFile(new URL("../src/components/lesson/LessonShellRenderer.jsx", import.meta.url), "utf8");
  const journey = await readFile(new URL("../src/components/lesson/KenaliSifarJourney.jsx", import.meta.url), "utf8");
  assert.match(shell,/const kenaliSifarJourney = useMemo\(\(\) =>\s*getPublishedKenaliSifarJourney/);
  const auto = journey.split("function SukuAuto")[1].split("function playCelebrationBeforeVoice")[0];
  assert.match(auto,/\[clip, text, savedUrl\]/);
  assert.match(auto,/manifestRef\.current/);
  assert.doesNotMatch(auto,/\[clip, text, manifest\]/);
});

test("pembaca awal uses canonical v6 material but records 13 targeted voice changes and locks practice until done", async () => {
  const { makeKenaliSifarAccessibleDraft, mayContinueZeroTeroka, zeroQuizHint } =
    await import("../base44/shared/kenaliSifarAccessibleReview.mjs");
  const v6 = shell(structuredClone(archived));
  const oldPlan = await zeroAudioPlan(v6.blocks);
  v6.blocks[0].payload.suku_audio = oldPlan;
  const nextBlocks = makeKenaliSifarAccessibleDraft(v6.blocks.map((b, i) => ({ ...b, order_number: i + 1 })));
  const v7 = getPublishedKenaliSifarJourney({ lesson_version_id: "v7-fixture", blocks: nextBlocks });
  const nextPlan = await zeroAudioPlan(nextBlocks);
  const scripts = zeroVersionScripts(nextBlocks);
  assert.equal(v7.accessible, true);
  assert.equal(Object.keys(oldPlan).length, 51);
  assert.equal(Object.keys(nextPlan).length, 61);
  assert.deepEqual(Object.keys(nextPlan).filter(key => oldPlan[key] !== nextPlan[key]).sort(),
    ["concept-3", "quiz-4", "quiz-9", ...Array.from({length:10}, (_, i) => "quiz-" + i + "-hint")].sort());
  assert.equal(v7.coreQuestions[4].visual.count, 0);
  assert.equal(v7.optionalQuestions[4].choices[v7.optionalQuestions[4].correct], "Bakul kosong");
  [...v7.coreQuestions, ...v7.optionalQuestions].forEach((q, i) => {
    assert.equal(scripts["quiz-" + i + "-hint"], zeroQuizHint(q));
  });
  for (const i of [0, 1, 3]) {
    assert.equal(mayContinueZeroTeroka(i, {}, true), false);
    assert.equal(mayContinueZeroTeroka(i, { [i]: true }, true), true);
  }
  assert.equal(mayContinueZeroTeroka(2, {}, true), true);
  assert.equal(mayContinueZeroTeroka(0, {}, false), true);
});
