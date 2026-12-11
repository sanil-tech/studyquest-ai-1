import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import {buildAddSubDemo} from "../src/data/kssr/tambahTolakDemo.mjs";
import { ADD_SUB_CHAPTER } from "../src/data/kssr/tambahTolakTahun1.mjs";
import { ADD_SUB_MEMORY_CARDS } from "../src/data/kssr/tambahTolakKadIngat.mjs";
import { ADD_SUB_STORIES } from "../src/data/kssr/tambahTolakCeritaTahun1.mjs";
import { ADD_SUB_LEDA_AUDIO } from "../src/data/kssr/tambahTolakLedaAudio.mjs";
import { sukuMissionChallenge } from "../src/lib/sukuMissionCopy.mjs";
test("all twelve admin-preview pages render their own Misi and five stops",async()=>{
  const b=await build({
    stdin:{contents:'import React from "react"; import {renderToString} from "react-dom/server"; import { StaticRouter } from "react-router-dom/server.js"; import Page,{PublishedAddSubJourney} from "./src/pages/AdminAddSubPreview.jsx"; import Carry from "./src/components/StudyQuestCarryColumn.jsx"; import Borrow from "./src/components/StudyQuestBorrowColumn.jsx"; import Ribbon from "./src/components/StudyQuestRibbonRecall.jsx"; import Diagram from "./src/components/StudyQuestQuestionDiagram.jsx"; export const renderDiagram=(diagram,answer,answerKind)=>renderToString(React.createElement(Diagram,{diagram,confirmedAnswer:answer,answerKind})); export const renderRibbon=(kind,values)=>renderToString(React.createElement(Ribbon,{kind,values})); export const renderBorrow=column=>renderToString(React.createElement(Borrow,{column})); export const renderCarry=column=>renderToString(React.createElement(Carry,{column})); export const renderStudent=(path,student)=>renderToString(React.createElement(StaticRouter,{location:path},React.createElement(PublishedAddSubJourney,{student}))); export const render=path=>renderToString(React.createElement(StaticRouter,{location:path},React.createElement(Page)));',resolveDir:process.cwd()},
    bundle:true,write:false,platform:"node",format:"cjs",jsx:"automatic",loader:{".jpg":"dataurl",".css":"empty",".wav":"empty",".mp3":"empty",".webp":"empty"},
    alias:{"@/data":"./src/data","@/assets":"./src/assets","@/components":"./src/components"},logLevel:"silent",
  });
  const mod={exports:{}};
  new Function("module","exports","require",b.outputFiles[0].text)(mod,mod.exports,(await import("node:module")).createRequire(import.meta.url));
  const ribbonsEnd=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tolak-lagi&hentian=pengukuhan&paparan=penutup");
  for(const snippet of ["Nama contoh murid","Syabas, Nisa!","Kamu bantu Aina dapatkan 7 jalur reben.","Hari ini kamu belajar","Buka 1 ikat reben untuk mendapat 10 jalur longgar."]){
    assert.ok(ribbonsEnd.includes(snippet),snippet);
  }
  const ledaDashboard=mod.exports.render("/admin/content-studio/tambah-dan-tolak?semak-audio=1");
  assert.ok(ledaDashboard.includes('id="semakan-leda" open=""'));
  assert.equal((ledaDashboard.match(/data-leda-review-player=/g)||[]).length,25);
  assert.ok(ledaDashboard.includes("Lihat skrip bacaan"));
  const ledOpening=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tolak-lagi");
  assert.ok(ledOpening.includes("Dengar sapaan Leda dengan nama Nisa"));
  assert.ok(ribbonsEnd.includes("Dengar penutup Leda dengan nama Nisa")&&!ribbonsEnd.includes("Dengar sapaan Leda dengan nama Nisa"));
  const bonusPreview=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tolak-lagi&hentian=pengukuhan&bonus=1&paparan=penutup");
  assert.ok(!bonusPreview.includes("Nama contoh murid")&&!bonusPreview.includes("Syabas, Nisa!"));
  const trialFlow=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tolak-lagi&ujian-murid=1&hentian=pengukuhan&paparan=penutup");
  assert.ok(trialFlow.includes("Ujian laluan murid.")&&trialFlow.includes("Kamu di sini: Misi"));
  assert.equal((trialFlow.match(/data-status="locked"/g)||[]).length,4);
  assert.ok(!trialFlow.includes("Catatan semakan guru")&&!trialFlow.includes("Nama contoh murid"));
  const studentView=mod.exports.renderStudent("/study/fake/fake?hentian=pengukuhan&paparan=penutup",{lessonVersionId:"qa-version",mission:"tolak-lagi",nickname:"Murid QA"});
  for(const text of ["Cuba","Hai, Murid QA!", "Suara Suku" ,"Jom Teroka","Kembali ke peta"])assert.ok(studentView.includes(text),text);
  for(const text of ["Admin Studio","Draf semakan","DSKP","Nama contoh murid","Sampel Nisa","Misi Berjaya"])assert.ok(!studentView.includes(text),text);
  assert.equal((studentView.match(/data-status="locked"/g)||[]).length,4);
  const resumed=mod.exports.renderStudent("/study/fake/fake",{lessonVersionId:"qa-version",mission:"tolak-lagi",nickname:"QA",checkpoint:{stage:2,furthest:2,index:0,flipped:false,bonus:false,answers:[]}});
  assert.ok(resumed.includes("Kamu di sini: Cuba")&&resumed.includes('data-leda-note-slot="Soalan dan pilihan"'));
  const cupcakeClosing=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tolak-berturut&hentian=pengukuhan&paparan=penutup");
  const classroomNotesStart=cupcakeClosing.indexOf("Catatan semakan guru");
  const classroomNotesEnd=cupcakeClosing.indexOf("</details>",classroomNotesStart);
  for(const text of ["Empat-empat ialah pengayaan daripada DSKP asal", "Cerdas Ria", "Bermain berpasangan."]){
    const at=cupcakeClosing.indexOf(text);
    assert.ok(at>classroomNotesStart&&at<classroomNotesEnd,text);
  }
  const pencilOpen=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tambah-mudah");
  assert.ok(pencilOpen.includes("Tambah-Mudah-Pembuka-Pensel-24-dan-13.webp"));
  assert.ok(pencilOpen.includes("Setiap pek berisi 10 batang.")&&!pencilOpen.includes("Kotak-37.webp"));
  const pencilEnd=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tambah-mudah&hentian=pengukuhan&paparan=penutup");
  assert.ok(pencilEnd.includes("Tambah-Mudah-Penutup-Kotak-37.webp")&&pencilEnd.includes("kotak pensel kuning berlabel 37"));
  const intro=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tambah-mudah&hentian=teroka");
  assert.ok(intro.includes("Bilang 10 pensel.") && intro.includes("Mainkan demonstrasi"));
  assert.match(intro,/border-\[#174E37\] bg-\[#174E37\] text-white/);
  assert.ok(!intro.includes("10 + 3 = 13"),"other example stays hidden on step one");
  const plate=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=kenali-tambah&hentian=teroka&kad=2");
  assert.ok(plate.includes('data-container="plate"')&&plate.includes('data-container="tray"'));
  assert.ok(plate.includes("Pinggan Aina")&&plate.includes("Dulang Adam"));
  const memory=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=kenali-tambah&hentian=ingat&kad=2");
  assert.ok(memory.includes("Jejak Suku")&&memory.includes("Kamu di sini: Ingat"));
  assert.ok(memory.includes("Kad 2 daripada 5") || /Kad<!-- --> 2|Kad <!-- -->2/.test(memory));
  assert.ok(memory.includes("Simbol dua garis mendatar")&&memory.includes("Apakah maksud tanda ini?"));
  assert.ok(!memory.includes("Nilai di sebelah kiri sama dengan nilai di sebelah kanan."),"answer not rendered before reveal");
  const berryOpen=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=kenali-tambah");
  assert.ok(berryOpen.includes("Kenali-Tambah-Misi-Label-3-dan-2.webp"));
  assert.ok(berryOpen.includes("Tiga strawberi di pinggan Aina berlabel 3 dan dua strawberi di dulang Adam berlabel 2"));
  assert.ok(berryOpen.includes("Tetamu mahu semua strawberi dihidang dalam satu pinggan.")&&berryOpen.includes("Suku memegang kad kosong."));
  const ending=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=kenali-tambah&hentian=pengukuhan&paparan=penutup");
  assert.ok(ending.includes("Misi Berjaya")&&ending.includes("Kenali-Tambah-Penutup-Lima-Strawberi.webp"));
  assert.ok(ending.includes("Aina meletakkan kad berangka 5")&&ending.includes("Adam hidangkan satu pinggan berisi lima strawberi"));
  const ribbon=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tolak-lagi&hentian=ingat");
  assert.equal((ribbon.match(/data-ribbon-bundle=/g)||[]).length,4);
  assert.equal((ribbon.match(/data-ribbon-strip=/g)||[]).length,2);
  assert.equal((ribbon.match(/data-ribbon-target=/g)||[]).length,7);
  assert.ok(ribbon.includes("Kotak Suku: ")&&ribbon.includes("untuk hiasan.")&&!ribbon.includes("Suku perlu buka satu ikat dahulu"));
  const exchange=mod.exports.renderRibbon("ribbon-exchange",[42]);
  assert.equal((exchange.match(/data-ribbon-bundle=/g)||[]).length,3);
  assert.equal((exchange.match(/data-ribbon-strip=/g)||[]).length,12);
  assert.ok(exchange.includes("jalur daripada ikat yang dibuka")&&exchange.includes("jalur longgar dari awal"));
  const shared=mod.exports.renderRibbon("ribbon-remove",[42,7]);
  assert.equal((shared.match(/data-ribbon-bundle=/g)||[]).length,3);
  assert.equal((shared.match(/data-ribbon-strip=/g)||[]).length,12);
  assert.ok(shared.includes("7 jalur untuk Aina")&&shared.includes("5 jalur longgar tinggal"));
  const carry=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tambah-lagi&hentian=teroka&kad=3");
  assert.ok(carry.includes('data-column-carry="start"')&&carry.includes("Kira dalam lajur"));
  assert.ok(!carry.includes('data-carry-marker='),"the carried 1 stays hidden at the opening step");
  const carryFrames=buildAddSubDemo({kind:"column",values:[27,"+",8,35]},"tambah-lagi").map(s=>s.columnCarry);
  const onesHtml=mod.exports.renderCarry(carryFrames[1]), transferHtml=mod.exports.renderCarry(carryFrames[2]), totalHtml=mod.exports.renderCarry(carryFrames[3]);
  assert.ok(onesHtml.includes('data-result-sa="15"')&&!onesHtml.includes('data-carry-marker='));
  assert.ok(transferHtml.includes('data-carry-marker="1"')&&transferHtml.includes('data-result-sa="5"')&&transferHtml.includes('data-result-puluh=""'));
  assert.ok(totalHtml.includes('data-result-puluh="3"')&&totalHtml.includes('data-result-sa="5"'));
  const borrow=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=tolak-lagi&hentian=teroka&kad=3");
  assert.ok(borrow.includes('data-column-borrow="start"')&&!borrow.includes('data-borrow-sa="12"'));
  const frames=buildAddSubDemo({kind:"column",values:[42,"−",7,35]},"tolak-lagi");
  assert.deepEqual(frames.map(f=>f.columnBorrow.phase),["start","blocked","exchange","ones","total"]);
  assert.ok(frames[1].lead.includes("2 sa tak cukup untuk tolak 7 sa"));
  assert.deepEqual(frames[2].groups.map(g=>g.total),[30,12]);
  const exchanges=frames.map(f=>mod.exports.renderBorrow(f.columnBorrow));
  assert.ok(exchanges[2].includes('data-borrow-puluh="3"')&&exchanges[2].includes('data-borrow-sa="12"')&&!exchanges[2].includes('data-borrow-result-sa="5"'));
  assert.ok(exchanges[3].includes('data-borrow-result-sa="5"')&&exchanges[3].includes('data-borrow-result-puluh=""'));
  assert.ok(exchanges[4].includes('data-borrow-result-sa="5"')&&exchanges[4].includes('data-borrow-result-puluh="3"'));
  const equal=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=kenali-tambah&hentian=pengukuhan&soalan=4");
  assert.ok(equal.includes('data-question-diagram="symbol-gap"'));
  assert.ok(equal.includes("Kotak tanda belum diisi")&&equal.includes("4 + 1"));
  assert.ok(equal.includes('data-choice-size="symbol"')&&equal.includes('data-answer-target="symbol" data-filled="false"'));
  assert.ok(equal.includes("Pilih satu tanda.")&&equal.includes("Tanda sama dengan"));
  const normal=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=kenali-tambah&hentian=pengukuhan&soalan=5");
  assert.ok(normal.includes('data-choice-size="number"')&&normal.includes("Pilih satu nombor."));
  const operation={kind:"panels",operator:"□",panels:[{label:"Boneka Aina",n:6,icon:"🧸"},{label:"Diberi kepada Aina",n:2,icon:"🧸"}]};
  const operationBlank=mod.exports.renderDiagram(operation,undefined,"operation");
  assert.ok(operationBlank.includes('data-answer-target="operation" data-filled="false"')&&!operationBlank.includes("Tambah"));
  for(const word of ["Tambah","Tolak","Tiada perubahan"]){
    const solved=mod.exports.renderDiagram(operation,word,"operation");
    assert.ok(solved.includes('data-answer-target="operation" data-filled="true"')&&solved.includes("Operasi dipilih: "+word));
    assert.ok(solved.includes("sq-operation-value min-h-12 w-max")&&!solved.includes("size-12 text-[2rem]"));
  }
  const regularSymbol=mod.exports.renderDiagram(operation,"+","symbol");
  assert.ok(regularSymbol.includes('data-answer-target="symbol" data-filled="true"'));
  const word=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi=cerita-tambah-tolak&hentian=cuba");
  assert.ok(word.includes('data-choice-size="text"'));
  for(const lesson of ADD_SUB_CHAPTER){
    const fixture={lessonVersionId:"qa-"+lesson.id,mission:lesson.id,nickname:"Murid QA"};
    const views=[
      fixture,
      ...[1,2,3,4].map(stage=>({...fixture,checkpoint:{stage,furthest:stage,index:0,flipped:false,bonus:false,answers:[]}})),
      {...fixture,completed:true},
    ];
    const namedOpening=mod.exports.renderStudent("/study/fake/fake",fixture);
    const story=ADD_SUB_STORIES[lesson.id];
    if(["tambah-lagi","kenali-tolak","tolak-lagi"].includes(lesson.id)){
      assert.equal(story.exactOpeningReadAlong,true);
      assert.ok(namedOpening.includes("Hai, Murid QA! Apa khabar?"));
      assert.ok(namedOpening.includes(story.opening)&&namedOpening.includes('data-suku-mission-invitation="">'+story.challenge+'</p>'));
      assert.equal("Hai! Apa khabar? "+story.opening+" "+story.challenge,ADD_SUB_LEDA_AUDIO[lesson.id].opening.script);
      const originalAsset={"tolak-lagi":"5af26256d6f6469244f7832486a19cf6","tambah-lagi":"eef2a4f2a400301ed9bf4a780bad38a8","kenali-tolak":"94b9f69513d6aad7677737d0f8067a70"};
      assert.ok(ADD_SUB_LEDA_AUDIO[lesson.id].opening.url.includes(originalAsset[lesson.id]));
    }else{
      assert.match(namedOpening,/data-suku-mission-invitation="">Murid QA, jom /);
    }
    for(const [stage,student] of views.entries()){
      const pupil=mod.exports.renderStudent("/study/fake/fake",student);
      const voice=pupil.indexOf('aria-label="Suara Suku" aria-pressed="true"');
      assert.ok(voice>=0&&voice<pupil.indexOf("<h2"),lesson.id+":"+stage+" switch above title");
      assert.equal((pupil.match(/aria-label="Suara Suku"/g)||[]).length,1);
      assert.doesNotMatch(pupil,/<audio[^>]+\bcontrols=/);
      assert.doesNotMatch(pupil,/Lihat skrip bacaan|Dengar bacaan peranti|· Leda/);
      if(stage>0&&stage<5)assert.match(pupil,/<audio[^>]+hidden=""/);
    }

    const html=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi="+lesson.id);
    const endingHtml=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi="+lesson.id+"&hentian=pengukuhan&paparan=penutup");
    assert.ok(endingHtml.includes("Pesanan Suku")&&endingHtml.includes("Misi Berjaya")&&endingHtml.includes(ADD_SUB_STORIES[lesson.id].closingAlt),lesson.id);
    assert.ok(html.includes("Hai, Nisa! Apa khabar?")&&html.includes("Nama contoh murid"));
    assert.ok(html.includes(lesson.title)&&html.includes(ADD_SUB_STORIES[lesson.id].opening)&&html.includes(story.exactOpeningReadAlong?story.challenge:sukuMissionChallenge(story.challenge,"Nisa"))&&html.includes("Jom Teroka")&&html.includes("Muat turun nota"),lesson.id);
    for(const [i] of lesson.worked.entries()){
      const taught=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi="+lesson.id+"&hentian=teroka&kad="+(i+1));
      assert.ok(taught.includes('data-leda-note-slot="Penerangan Teroka"'),lesson.id+":"+i);
    }
    for(const [i,card] of ADD_SUB_MEMORY_CARDS[lesson.id].entries()){
      const dish=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi="+lesson.id+"&hentian=ingat&kad="+(i+1));
      assert.ok(dish.includes(card.front)&&dish.includes("Lihat jawapan")&&dish.includes('data-leda-note-slot="Soalan Kad Ingat"'),lesson.id+":"+card.id);
      assert.ok(!dish.includes('id="sq-flashcard-answer"'),lesson.id+":"+card.id+" reveals answer too early");
    }
    const groups=[["cuba",false,1],["pengukuhan",false,5],["pengukuhan",true,5]];
    for(const [stop,bonus,n] of groups)for(let q=1;q<=n;q++){
      const questionHtml=mod.exports.render("/admin/content-studio/tambah-dan-tolak?misi="+lesson.id+"&hentian="+stop+"&soalan="+q+(bonus?"&bonus=1":""));
      assert.ok(questionHtml.includes('data-question-diagram='),lesson.id+" "+stop+" "+bonus+" "+q);
      assert.ok(questionHtml.includes('data-leda-note-slot="Soalan dan pilihan"'),lesson.id+" missing Leda");
      assert.ok(!questionHtml.includes('data-leda-note-slot="Petunjuk"')&&!questionHtml.includes('data-leda-note-slot="Maklum balas"'));

    }
    for(const stage of ["Misi","Teroka","Cuba","Ingat","Pengukuhan"])assert.ok(html.includes(stage),lesson.id);
  }
});
