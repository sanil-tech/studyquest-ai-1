import test from "node:test";
import assert from "node:assert/strict";
import {WANG_MISSIONS} from "../src/data/kssr/wangTahun1.mjs";
import {WANG_LEDA_PLAN,spokenWang} from "../src/data/kssr/wangLedaPlan.mjs";
import {WANG_TEROKA_CUES} from "../src/data/kssr/wangCuePlan.mjs";
import {WANG_BANK,validWangAnswers,wangProgressOperation} from "../base44/shared/wangProgress.mjs";
test("jawapan produksi tepat pada semua pilihan misi Wang",()=>{
 for(const m of WANG_MISSIONS)for(const kind of ["core","bonus"]){
  assert.equal(WANG_BANK[m.id].title,m.title);
  const keys=m[kind].map(q=>q.choices.indexOf(q.answer));
  assert.ok(validWangAnswers(m.id,kind,keys));
  assert.ok(!validWangAnswers(m.id,kind,keys.slice(1)));
  assert.ok(!validWangAnswers(m.id,kind,[(keys[0]+1)%m[kind][0].choices.length,...keys.slice(1)]));
 }
});
test("pelan suara tepat, unik pada slot dan tiada nama akaun murid",()=>{
 assert.equal(WANG_LEDA_PLAN.length,276);
 assert.equal(new Set(WANG_LEDA_PLAN.map(x=>x.id)).size,276);
 assert.equal(spokenWang("50 sen + 50 sen = RM1"),"lima puluh sen tambah lima puluh sen sama dengan satu ringgit");
 assert.ok(WANG_LEDA_PLAN.every(x=>x.text&&!/student_name|Morry|\d/.test(x.text)));
 assert.equal(WANG_TEROKA_CUES["kenali-wang"].flat().filter(x=>x.target).length,9);
});
test("katalog Wang tidak dibuka sehingga rekod pelajaran semua diterbitkan",async()=>{
 let progressRead=0;
 const db={User:{get:async()=>({id:"demo",is_child_account:true,app_role:"student",school_year:"Tahun 1"})},
 Lesson:{filter:async()=>[]},LessonProgress:{filter:async()=>{progressRead++}}};
 const r=await wangProgressOperation(db,"demo",{mode:"catalog"});
 assert.equal(r.status,404);assert.equal(progressRead,0);
});

test("bonus Kenali Wang: susunan pelbagai, audio dan markah kekal padan",async()=>{
 const {wangQuestionPresentation}=await import("../src/data/kssr/wangQuestionPresentation.mjs");
 const {WANG_ANSWER_PLAN}=await import("../src/data/kssr/wangAnswerCuePlan.mjs");
 const {WANG_AUDIO_CORRECTIONS}=await import("../src/data/kssr/wangAudioCorrections.mjs");
 const {WANG_ANSWER_AUDIO}=await import("../src/data/kssr/wangAnswerCueAudio.mjs");
 const audio={...WANG_ANSWER_AUDIO,...WANG_AUDIO_CORRECTIONS};
 const mission=WANG_MISSIONS[0];
 const positions=[],recorded=[];
 mission.bonus.forEach((q,i)=>{
  const {options}=wangQuestionPresentation(mission.id,"bonus-"+i,q.choices);
  assert.deepEqual(options.map(o=>o.value).sort(),[...q.choices].sort());
  for(const {value,audioSlot} of options){
   const id=mission.id+"--"+audioSlot;
   assert.ok(WANG_ANSWER_PLAN.some(x=>x.id===id));
   assert.ok(audio[id]);
   assert.equal(Number(audioSlot.split("-").at(-1)),q.choices.indexOf(value));
  }
  const correct=options.findIndex(o=>o.value===q.answer);
  positions.push(correct); recorded.push(q.choices.indexOf(options[correct].value));
 });
 assert.deepEqual(positions,[0,1,2,0,1]);
 assert.ok(validWangAnswers(mission.id,"bonus",recorded));
 const q=WANG_MISSIONS[1].bonus[0];
 assert.deepEqual(wangQuestionPresentation(WANG_MISSIONS[1].id,"bonus-0",q.choices).options.map(x=>x.value),q.choices);
});

test("latihan keperluan dan kehendak: gambar dua pilihan mengikut objek sebenar",async()=>{
 const {readFileSync}=await import("node:fs");
 const {WANG_CUBA}=await import("../src/data/kssr/wangTahun1.mjs");
 const {wangStationeryPanel}=await import("../src/data/kssr/wangQuestionPresentation.mjs");
 const mission="dapat-dan-catat-wang", q=WANG_CUBA[mission][4];
 assert.deepEqual(q.choices.map(x=>wangStationeryPanel(mission,"cuba-4",x)),[0,1]);
 assert.equal(wangStationeryPanel(mission,"cuba-2","Pensel"),null);
 assert.equal(wangStationeryPanel("kenali-wang","cuba-3","Pensel"),null);
 const asset=readFileSync("src/assets/images/catat-wang-pensel-pelekat.jpg");
 assert.deepEqual([...asset.subarray(0,3)],[255,216,255]);
 assert.equal(q.answer,"Pensel");
});

test("Cuba Catat Wang: wang saku, catatan dan wang terhad sepadan dengan audio",async()=>{
 const {WANG_CUBA}=await import("../src/data/kssr/wangTahun1.mjs");
 const {WANG_LIVE_AUDIO}=await import("../src/data/kssr/wangLiveAudio.mjs");
 const {WANG_ANSWER_PLAN}=await import("../src/data/kssr/wangAnswerCuePlan.mjs");
 const {WANG_ANSWER_AUDIO}=await import("../src/data/kssr/wangAnswerCueAudio.mjs");
 const {WANG_AUDIO_CORRECTIONS}=await import("../src/data/kssr/wangAudioCorrections.mjs");
 const clips={...WANG_LIVE_AUDIO,...WANG_ANSWER_AUDIO,...WANG_AUDIO_CORRECTIONS};
 const mission="dapat-dan-catat-wang";
 const cuba=WANG_CUBA[mission];
 assert.deepEqual(cuba.map(x=>x.answer),["Wang saku","RM5","RM1","RM4","Pensel"]);
 assert.match(cuba[0].ask,/Ibu beri Aina RM1.*di sekolah/);
 assert.match(cuba.at(-1).ask,/cukup untuk beli satu barang sahaja/);
 assert.match(cuba.at(-1).why,/Pelekat boleh dibeli kemudian/);
 const slots=[...WANG_LEDA_PLAN,...WANG_ANSWER_PLAN].filter(x=>x.id.startsWith(mission+"--cuba-"));
 assert.equal(slots.length,31);
 for(const {id} of slots)assert.ok(clips[id],id);
 const stem=i=>WANG_ANSWER_PLAN.find(x=>x.id===mission+"--cuba-"+i+"-stem").text;
 assert.match(stem(0),/satu ringgit/);
 assert.match(stem(1),/hadiah lima ringgit/);
 assert.match(stem(4),/cukup untuk beli satu barang sahaja/);
 assert.notEqual(clips[mission+"--cuba-0-stem"],clips[mission+"--cuba-1-stem"]);
});

test("butang Wang dibaca dalam keadaan biasa dan belum boleh ditekan",async()=>{
 const {WANG_PRIMARY,WANG_BUTTON}=await import("../src/components/wang/wangButtons.mjs");
 const {readFileSync}=await import("node:fs");
 for(const variant of [WANG_PRIMARY,WANG_BUTTON]){
  const base=variant.split(" ").filter(x=>x.startsWith("bg-"));
  assert.equal(base.length,1);
  assert.match(variant,/disabled:bg-\[/);
  assert.match(variant,/disabled:text-\[/);
  assert.doesNotMatch(variant,/disabled:opacity/);
 }
 for(const [src,labels] of Object.entries({
  WangFlashcards:["Kad seterusnya","Pergi ke Pengukuhan"],
  WangTeach:["Pergi ke Cuba"],
  WangQuestion:["primaryText"]
 })){
  const file=readFileSync("src/components/wang/"+src+".jsx","utf8");
  assert.match(file,/className=\{WANG_PRIMARY\}/);
  for(const label of labels)assert.ok(file.includes(label));
 }
});

test("Catat Wang: Kad Ingat menunjukkan ruangan tanpa membocorkan jawapan",()=>{
 const [receive,pay]=WANG_MISSIONS.find(m=>m.id==="dapat-dan-catat-wang").cards;
 const [, , , r]=receive;
 const [, , , p]=pay;
 assert.match(receive[0],/Aina terima hadiah RM5.*Di ruang mana/);
 assert.match(pay[0],/Aina bayar RM1.*Di ruang mana/);
 assert.deepEqual(r.ledgerFront,{});
 assert.deepEqual(r.ledgerBack,{field:"dapat",entries:{dapat:"RM5"}});
 assert.deepEqual(p.ledgerFront,{entries:{dapat:"RM5"}});
 assert.deepEqual(p.ledgerBack,{field:"belanja",entries:{dapat:"RM5",belanja:"RM1"}});
 assert.equal(r.ledgerFront.field,undefined);
 assert.equal(p.ledgerFront.field,undefined);
});

test("kad Belanja bersambung kepada Baki dan Simpan, tanpa mendedahkan jumlah pada muka kad",()=>{
 const [receive,pay,save]=WANG_MISSIONS.find(m=>m.id==="dapat-dan-catat-wang").cards;
 assert.deepEqual(receive[3].ledgerBack.entries,pay[3].ledgerFront.entries);
 assert.deepEqual(pay[3].ledgerBack.entries,save[3].ledgerFront.entries);
 assert.deepEqual(save[3].ledgerBack,{field:"simpan",entries:{dapat:"RM5",belanja:"RM1",simpan:"RM4"}});
 assert.doesNotMatch(save[0],/RM4|empat ringgit/);
 assert.match(save[1],/RM5 tolak RM1 jadi RM4.*baki.*wang yang tinggal.*ruang Simpan/);
});

test("Pengukuhan Catat Wang: tiga ruangan sebenar, jawapan Belanja dan audio sepadan",async()=>{
 const {WANG_ANSWER_PLAN}=await import("../src/data/kssr/wangAnswerCuePlan.mjs");
 const {WANG_ANSWER_AUDIO}=await import("../src/data/kssr/wangAnswerCueAudio.mjs");
 const m=WANG_MISSIONS.find(x=>x.id==="dapat-dan-catat-wang");
 const q=m.core[1], prefix=m.id+"--core-1";
 assert.match(q.ask,/Adam bayar 50 sen.*catat bayaran itu/);
 assert.deepEqual(q.choices,["Dapat","Belanja","Simpan"]);
 assert.equal(q.answer,"Belanja");
 assert.equal(WANG_BANK[m.id].core[1],q.choices.indexOf(q.answer));
 assert.equal(WANG_ANSWER_PLAN.find(x=>x.id===prefix+"-choice-2").text,"Simpan.");
 for(const slot of ["stem","choice-0","choice-1","choice-2"])assert.ok(WANG_ANSWER_AUDIO[prefix+"-"+slot],slot);
});

test("sapaan Wang mengambil nama murid yang sepadan, bukan nama penjaga",async()=>{
 const {resolveWangNickname,wangSceneCopy}=await import("../src/lib/wangMissionCopy.mjs");
 const studentId="murid", user={id:"penjaga",app_role:"parent",nickname:"Penjaga"};
 const child={id:studentId,name:"Nisa"};
 assert.equal(resolveWangNickname({user,child,studentId,studentProfile:user}),"Nisa");
 assert.equal(resolveWangNickname({user,child,studentId,studentProfile:{id:studentId,nickname:"Nisa Baru"}}),"Nisa Baru");
 assert.equal(resolveWangNickname({user,studentId,child:{id:"lain",name:"Salah"}}),"");
 assert.equal(resolveWangNickname({user:{id:studentId,app_role:"student",nickname:"Nisa"},studentId}),"Nisa");
 for(const m of WANG_MISSIONS){
  const start=wangSceneCopy(m," Nisa ",false),end=wangSceneCopy(m,"Nisa",true);
  assert.equal(start.title,"Hai, Nisa! Apa khabar?");
  assert.match(start.focus,/^Nisa, /);
  assert.doesNotMatch(start.focus,/jom jom/i);
  assert.equal(end.title,"Syabas, Nisa!");
  assert.equal(end.focus,m.skill);
  assert.equal(wangSceneCopy(m,"",false).focus,m.challenge);
  assert.equal(wangSceneCopy(m,"",true).title,"Syabas!");
 }
});

test("ulang kaji Wang has animated congratulations without claiming or showing rewards",async()=>{
 const {readFileSync}=await import("node:fs");
 const {WANG_REVIEW_AUDIO}=await import("../src/data/kssr/wangReviewAudio.mjs");
 const live=readFileSync("src/pages/WangStudent.jsx","utf8");
 const reward=readFileSync("src/components/lesson/MissionEndReward.jsx","utf8");
 const notice=readFileSync("src/components/lesson/SubtopicRewardNotice.jsx","utf8");
 const scene=readFileSync("src/components/wang/WangReviewEnding.jsx","utf8");
 assert.match(WANG_REVIEW_AUDIO,/^https:\/\/media\.base44\.com\/files\/public\//);
 assert.match(live,/if\(review\)\{doneSet\(true\);return;\}[\s\S]*?await run\(bonus\?"bonus":"complete"/);
 assert.match(live,/if\(!review\)await run\("save"/);
 assert.match(scene,/<WangStory[^>]+ending review/);
 assert.match(scene,/<MissionEndReward review/);
 assert.match(reward,/review\?<ReviewCongratulations nickname=\{nickname\}\/>:<SubtopicRewardNotice/);
 assert.match(reward,/!review&&onBonus/);
 assert.match(reward,/!review&&onNext/);
 const simple=notice.split("export function ReviewCongratulations")[1].split("function AdventureXpFlight")[0];
 assert.match(simple,/AdventureConfetti/);
 assert.match(simple,/Kamu sudah selesai ulang kaji/);
 assert.doesNotMatch(simple,/CoinBalance|Companion|receipt|\.xp|\.coins|RewardSound/);
});

test("artwork for all five Wang cards loads at map entry, including Tukar and Catat",async()=>{
 const {readFileSync}=await import("node:fs");
 const map=readFileSync("src/components/wang/WangMissionMap.jsx","utf8");
 assert.match(map,/<img src=\{s\.art\} alt="" loading="eager"/);
 assert.doesNotMatch(map,/loading=[^\n]*lazy/);
 for(const [id,file] of [["tukar-wang","tukar-wang-babak-pasang.webp"],["dapat-dan-catat-wang","catat-wang-babak-pasang.webp"]]){
  assert.ok(map.includes('"'+id+'":{art:'),id);
  assert.equal(readFileSync("src/assets/images/"+file).subarray(8,12).toString(),"WEBP");
 }
});
