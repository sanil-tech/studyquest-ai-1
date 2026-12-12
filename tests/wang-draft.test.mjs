import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {WANG_MISSIONS as m,WANG_STOPS,WANG_CUBA} from "../src/data/kssr/wangTahun1.mjs";
const valid=new Set(["5 sen","10 sen","20 sen","50 sen","RM1","RM5","RM10"]);
const amount=g=>g.reduce((s,v)=>s+parseInt(v.replace("RM","")),0);
test("lima misi mengikut katalog dan aliran Jejak Suku",()=>{
 assert.deepEqual(m.map(l=>l.title),["Kenali Wang","Nilai Wang","Tukar Wang","Dapat Wang dan Catat Wang","Selesaikan"]);
 assert.deepEqual(WANG_STOPS,["Misi","Teroka","Cuba","Ingat","Pengukuhan"]);
});
for(const l of m)test(l.title+" · 5 teras, 5 bonus, dan Cuba berpandu",()=>{
 assert.equal(l.core.length,5);assert.equal(l.bonus.length,5);assert.ok(l.teach.length>=3);
 assert.ok(l.open.every(v=>valid.has(v))&&l.end.every(v=>valid.has(v)));
 assert.ok(l.story&&l.challenge&&l.result&&l.skill&&l.cards.length>=3);
 for(const q of [l.practice,...l.core,...l.bonus]){
  assert.equal(q.choices.filter(v=>v===q.answer).length,1);
  assert.ok(q.ask&&q.hint&&q.why&&q.show.flat().every(v=>valid.has(v)));
  if(q.choices[0]==="Kumpulan A"){
   const flat=q.show.flat();
   assert.ok(flat.every(v=>v.startsWith("RM"))||flat.every(v=>v.endsWith("sen")));
   const [a,b,c]=q.show.map(amount);
   assert.notEqual(b,c);assert.equal(q.answer==="Kumpulan A"?b:c,a);
   assert.ok(a<=(flat[0].startsWith("RM")?10:100));
  }
  if(q.ask==="Berapa nilai wang ini?")assert.equal(parseInt(q.answer.replace("RM","")),amount(q.show[0]));
 }
});
test("laluan admin dan ganjaran hanyalah pratonton",()=>{
 const app=readFileSync("src/App.jsx","utf8"), page=readFileSync("src/pages/AdminWangPreview.jsx","utf8");
 assert.match(app,/<Route element=\{<AdminRoute \/>\}>[\s\S]*?admin\/content-studio\/wang/);
 assert.match(page,/previewMissionAward/);assert.match(page,/preview=\{true\}/);
 assert.doesNotMatch(page,/base44\.entities|base44\.functions/);
});
test("pembukaan ringkas, watak sejajar dengan gambar, penutup tidak guna semula babak pembukaan",()=>{
 const [kenali,nilai,tukar,catat,selesaikan]=m;
 assert.match(kenali.story,/Aina.*buku dan pensel.*kaunter.*bercampur/);
 assert.doesNotMatch(kenali.story+kenali.result,/Adam|\bunit\b/);
 assert.deepEqual(m.filter(x=>x.openingArt).map(x=>x.id),["kenali-wang"]);
 assert.match(nilai.story,/pemadam.*40 sen.*buku nota.*RM6/);
 assert.match(tukar.story,/20 sen.*syiling kecil.*nilai wangnya/);
 assert.doesNotMatch(tukar.story,/10 sen/);
 assert.match(catat.story,/RM5.*hadiah.*RM1.*penanda buku/);
 assert.match(selesaikan.story,/pensel 50 sen.*pemadam 20 sen.*80 sen/);
 for (const x of m) {
  assert.ok(x.story.split(/\s+/).length <= 25,x.id);
  assert.ok(x.challenge.split(/\s+/).length <= 21,x.id);
 }
 const story=readFileSync("src/components/wang/WangStory.jsx","utf8");
 assert.match(story,/!ending&&lesson\.openingArt/);
});
test("Cuba berpandu meliputi kelima-lima misi, berbeza daripada Pengukuhan",()=>{
 assert.deepEqual(m.map(x=>WANG_CUBA[x.id].length),[3,3,3,5,3]);
 for(const x of m) for(const q of WANG_CUBA[x.id]){
  assert.ok(q.ask&&q.hint&&q.why&&q.show.flat().every(v=>valid.has(v)));
  assert.equal(q.choices.filter(v=>v===q.answer).length,1);
  if(q.ask==="Berapa nilai wang ini?") assert.equal(Number(q.answer.match(/\d+/)[0]),amount(q.show[0]));
  if(q.choices[0]==="Kumpulan A") {
    const [a,b,c]=q.show.map(amount);
    assert.equal(q.answer==="Kumpulan A"?b:c,a);
    assert.notEqual(q.answer==="Kumpulan A"?c:b,a);
  }
 }
 const [syiling,kertas,banding]=WANG_CUBA["kenali-wang"];
 assert.equal(syiling.answer,"20 sen");
 assert.equal(kertas.answer,"RM5");
 assert.deepEqual(banding.show,[["10 sen"],["RM10"]]);
 assert.equal(banding.answer,"B");
});
test("Wang tersedia membolehkan kumpulan 40 sen; pertukaran tunjuk kedua-dua sisi",()=>{
 const nilai=m.find(x=>x.id==="nilai-wang");
 assert.equal(nilai.open.filter(x=>x==="20 sen").length,2);
 const tukar=m.find(x=>x.id==="tukar-wang");
 for(const step of tukar.teach.slice(1)){
  assert.deepEqual(step.labels,["Sebelum","Selepas"]);
  assert.equal(amount(step.groups[0]),amount(step.groups[1]));
 }
});
test("Contoh dan Cuba mencatat Dapat, Belanja dan Simpan tanpa bocor kotak semasa",()=>{
 const catat=m.find(x=>x.id==="dapat-dan-catat-wang");
 assert.deepEqual(catat.teach.findLast(x=>x.ledger).ledger.entries,{dapat:"RM5",belanja:"RM1",simpan:"RM4"});
 const items=WANG_CUBA[catat.id].filter(x=>x.ledger);
 assert.deepEqual(items.map(q=>[q.ledger.field,q.answer]),[["dapat","RM5"],["belanja","RM1"],["simpan","RM4"]]);
 assert.ok(items.every(q=>!(q.ledger.field in q.ledger.entries)));
});
test("Pratonton mengikuti semua latihan Cuba sebelum Ingat",()=>{
 const page=readFileSync("src/pages/AdminWangPreview.jsx","utf8");
 assert.match(page,/data=\{cuba\[cubaIndex\]\}/);
 assert.match(page,/cubaIndex===cuba\.length-1\?go\(3\):setCubaIndex/);
 assert.match(readFileSync("src/components/wang/WangQuestion.jsx","utf8"),/data\.ledger.*WangLedger/);
});
test("Kad Ingat bukan tiga tetap; semak liputan khusus dan foto ketujuh-tujuh nilai",()=>{
 assert.ok(m.every(x=>x.cards.length > 3));
 assert.equal(new Set(m[0].cards.flatMap(c=>c[2])).size,7);
 assert.match(m[1].cards.map(c=>c[1]).join(" "),/100 sen.*satu ringgit/);
 assert.ok(m[2].teach.some(s=>s.labels?.[0]==="Sebelum"&&amount(s.groups[0])===100&&amount(s.groups[1])===100));
 assert.ok(m[3].cards.some(c=>c[1].includes("wang saku")||c[1].includes("Wang saku")));
 assert.ok(WANG_CUBA[m[3].id].some(q=>q.answer==="Pensel"));
 assert.ok(m[4].cards.some(c=>c[1].includes("sama atau lebih")));
});
test("Kenali Wang menutup cerita dengan ilustrasi baharu, dan foto wang sebenar kekal",()=>{
 const kenali=m[0];
 assert.equal(kenali.closingArt,"school-bookshop-sorted");
 assert.equal(m.filter(lesson=>lesson.closingArt).length,1);
 const story=readFileSync("src/components/wang/WangStory.jsx","utf8");
 assert.match(story,/ending&&lesson\.closingArt/);
 assert.match(story,/useClosingArt\?closingBookshop:useShopArt\?shop/);
 assert.match(story,/<WangVisual/);
 const art=readFileSync("src/assets/images/kenali-wang-babak-penutup.webp");
 assert.equal(art.subarray(8,12).toString(),"WEBP");
});
test("Empat misi tambahan ada dua panel berasingan dan menggunakan foto sebenar sebagai fokus wang",()=>{
 const story=readFileSync("src/components/wang/WangStory.jsx","utf8");
 for(const name of ["nilai-wang","tukar-wang","catat-wang","selesaikan"]){
  const img=readFileSync("src/assets/images/"+name+"-babak-pasang.webp");
  assert.equal(img.subarray(8,12).toString(),"WEBP");
 }
 assert.match(story,/marginLeft:ending\?"-100%":"0"/);
 assert.match(story,/Lihat wang selepas misi/);
 assert.match(story,/groups=\{money.groups\}/);
 assert.match(readFileSync("src/components/wang/WangVisual.jsx","utf8"),/<MoneyPhoto/);
});
test("Semak semua 67 latihan dan soalan: rujukan visual, pembahagian kumpulan dan jawapan",()=>{
 let totalCount=0, tradeCount=0;
 const token="(?:RM[0-9]+|[0-9]+ sen)";
 const equation=new RegExp("("+token+"(?:\\s*[+−-]\\s*"+token+")+)\\s*=\\s*("+token+")","g");
 for(const lesson of m) for(const q of [...WANG_CUBA[lesson.id],...lesson.core,...lesson.bonus]){
  totalCount++;
  assert.doesNotMatch([q.ask,q.hint,q.why].join(" "),/wang di atas|seperti di bawah|seperti di atas|\bunit\b/i);
  assert.ok(q.ledger || q.show.length>0&&q.show.every(g=>g.length&&g.every(v=>valid.has(v))),q.ask);
  assert.equal(q.choices.filter(v=>v===q.answer).length,1);
  if(q.labels) assert.equal(q.labels.length,q.show.length,q.ask);
  if(q.type==="wang-exchange"){
   tradeCount++;
   assert.match(q.ask,/Wang asal/);
   assert.deepEqual(q.labels,["Wang asal","Kumpulan A","Kumpulan B"]);
   const [source,a,b]=q.show.map(amount);
   assert.equal(q.answer==="Kumpulan A"?a:b,source);
   assert.notEqual(q.answer==="Kumpulan A"?b:a,source);
  }
  for(const [,lhs,rhs] of q.why.matchAll(equation)){
   const ts=lhs.split(/[+−-]/).map(x=>x.trim());
   const number=s=>parseInt(s.replace("RM",""));
   assert.ok(ts.every(x=>x.startsWith("RM")===rhs.startsWith("RM")));
   let t=number(ts[0]);[...lhs.matchAll(/[+−-]/g)].forEach(([x],i)=>t+=(x==="+"?1:-1)*number(ts[i+1]));
   assert.equal(t,number(rhs),q.why);
  }
 }
 assert.equal(totalCount,67);
 assert.equal(tradeCount,13);
});
test("Soalan baki dan harga mempunyai foto sumber, bukan syiling bercampur tanpa label",()=>{
 const s=m[4], c=m[3];
 assert.deepEqual(s.core.find(q=>q.ask.includes("80 sen")).show.map(amount),[80,70]);
 assert.deepEqual(s.bonus.find(q=>q.ask.includes("60 sen")).show.map(amount),[60,70]);
 assert.deepEqual(s.bonus.find(q=>q.ask.includes("RM10. Berapa baki")).show.map(amount),[10,6]);
 assert.deepEqual(c.bonus.find(q=>q.ask.includes("ruang Dapat")).show.map(amount),[5,2]);
});
test("Nota, kad dan dua babak setiap misi mempunyai rujukan yang tersedia",()=>{
 let notes=0, cards=0, scenes=0;
 for(const lesson of m){
  for(const text of [lesson.story,lesson.challenge,lesson.result,lesson.skill]) {
   assert.ok(text.trim());
   assert.doesNotMatch(text,/wang di atas|gambar di atas|seperti di bawah|\bunit\b/i);
  }
  for(const frame of lesson.teach){
   notes++;
   assert.ok(frame.say.trim()&&frame.groups.length&&frame.groups.every(g=>g.length&&g.every(x=>valid.has(x))));
   if(frame.labels)assert.equal(frame.labels.length,frame.groups.length);
  }
  for(const [front,back,coins] of lesson.cards){
   cards++;
   assert.ok(front.trim()&&back.trim()&&coins.length&&coins.every(x=>valid.has(x)));
  }
  scenes+=2;
  assert.ok(lesson.open.length&&lesson.end.length&&[...lesson.open,...lesson.end,...(lesson.endExtra||[])].every(x=>valid.has(x)));
 }
 assert.deepEqual([notes,cards,scenes],[19,23,10]);
});
test("Tiga Kad Ingat tukaran asingkan dua kumpulan yang benar-benar sama nilai",()=>{
 const [a,b,c,d]=m.find(x=>x.id==="tukar-wang").cards.map(x=>x[3]);
 assert.deepEqual(a.equal,[["20 sen"],["10 sen","10 sen"]]);
 assert.deepEqual(b.equal,[["RM10"],["RM5","RM5"]]);
 assert.deepEqual(c.equal,[["10 sen"],["5 sen","5 sen"]]);
 for(const {equal:[left,right]} of [a,b,c])assert.equal(amount(left),amount(right));
 assert.deepEqual(d.equal,[["50 sen","50 sen"],["RM1"]]);
 const eq=readFileSync("src/components/wang/WangEquality.jsx","utf8");
 assert.match(eq,/>=<\/span>/);
 assert.match(eq,/sama nilai/);
 assert.match(eq,/side\(before,labels\[0\],0\)/);
 assert.match(eq,/side\(after,labels\[1\],1\)/);
});
test("Seratus sen sama dengan RM1 dalam nota dan kad, tanpa menukar skop latihan tukaran",()=>{
 const [_,nilai,tukar]=m;
 const sen=g=>g.reduce((sum,v)=>sum+(v.startsWith("RM")?100*Number(v.slice(2)):parseInt(v)),0);
 for(const groups of [nilai.teach.find(t=>t.equal).groups,nilai.cards.find(c=>c[3]?.equal)[3].equal,tukar.cards.at(-1)[3].equal]){
  assert.deepEqual(groups,[["50 sen","50 sen"],["RM1"]]);
  assert.equal(sen(groups[0]),sen(groups[1]));
 }
 assert.match(tukar.cards.at(-1)[1],/boleh ditukar dengan wang kertas jika jumlah nilainya sama/);
 for(const q of [...WANG_CUBA[tukar.id],...tukar.core,...tukar.bonus]) assert.equal(new Set(q.show.flat().map(x=>x.startsWith("RM"))).size,1);
});
test("Soalan kad tukaran hanya memaparkan kumpulan asal; kumpulan jawapan di belakang",()=>{
 const equalCards=m.flatMap(x=>x.cards).filter(x=>x[3]?.equal);
 assert.equal(equalCards.length,5);
 for(const [prompt,, ,v] of equalCards){
  assert.match(prompt,/\?$/);
  assert.deepEqual(v.promptGroups,[v.equal[0]]);
  assert.notDeepEqual(v.promptGroups,v.equal);
 }
});
