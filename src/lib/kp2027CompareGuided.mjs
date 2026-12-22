import {core,bonus,practice,recall,demos,opening,partTwoCopy as c} from "./kp2027CompareDraft.mjs";
import {compareVoicePlan as voice,numberSpoken} from "./kp2027CompareVoicePlan.mjs";
const f=(text,focus=null)=>({text,focus});
const s=(text)=>String(text).replace(/\b\d+\b/g,x=>numberSpoken(+x));
const gap=(text,tags)=>text.match(/[^.!?]+[.!?]*/g).map((x,i)=>f(x.trim().replace(/^\p{Ll}/u,c=>c.toUpperCase()),tags[i]??null));
const seq=(...args)=>args.map(([text,cue])=>f(text,cue));
const read=recall.map((x,i)=>f(x.prompt,["supply:0,1",null,"puluh:0,1","puluh:1"][i]));
export const guidedRecall=[
 {ask:[read[0]],answer:[f(recall[0].answer,"supply:0,1")]},
 {ask:[read[1]],answer:gap(recall[1].answer,["puluh:0,1","puluh:1","puluh:0","supply:1","puluh:0,1"])},
 {ask:[read[2]],answer:gap(recall[2].answer,["sa:0,1","sa:1","sa:0","supply:1"])},
 {ask:[read[3]],answer:gap(recall[3].answer,["puluh:1","angka:1","angka:0,1"])}
];
// Keep this utterance as one Leda take. Offsets are media seconds, not wall time.
export const missionCue=[{text:voice.misi,timeline:[
 {from:1.12,to:2.76,focus:"basket:0,1,2"},
 {from:5.34,to:6.12,focus:"label:0"},
 {from:6.66,to:7.50,focus:"label:1"},
 {from:8.02,to:8.82,focus:"label:2"}
]}];
export const finishCue=gap(opening.finish,[null,"basket:1","basket:2","label:0",null]);
export const pairCue=[
 [f(demos[0].answer,"pair-group:0,1")],
 seq(["Bekalan pertama masih ada benih tanpa pasangan.","pair-left:0"],["Jadi, bekalan pertama ada lebih banyak benih dan bekalan kedua ada lebih sedikit.","pair-group:0,1"],["Tujuh lebih daripada tiga.","pair-number:0,1"],["Tiga kurang daripada tujuh.","pair-number:0,1"])
];
const count=(side)=>["Satu.","Dua.","Tiga.","Empat."].map((text,i)=>f(text,"unit:"+side+","+i));
export const spacingCue=[...seq(["Jom kira bekalan pertama.","seed-row:0"]),...count(0),...seq(["Sekarang, bekalan kedua.","seed-row:1"]),...count(1),f(demos[2].answer,"seed-row:0,1")];
export const guidedDemo={
 workIntro:seq(["Wah, banyaknya benih!",null],["Kedua-dua bekalan ada lebih daripada dua puluh benih.","supply:0,1"],["Kalau kira satu-satu, lama juga. Ada cara lebih cepat tak?",null],["Jom lihat Rumah Puluh!","puluh:0,1"],["Satu dulang penuh ada sepuluh benih.","first-tray:0"],["Bandingkan bilangan dulang penuh dahulu.","puluh:0,1"]),
 pairWhole:gap(c.count29,[null,"puluh:0","puluh:0"]),
 // Use the complete take so “walaupun” connects the two clauses.
 rightWhole:[{text:c.count34,timeline:[
  {from:0,to:4.12,focus:"puluh:1"},
  {from:4.64,to:6.57,focus:"puluh:0,1"},
  {from:6.97,to:10.24,focus:"sa:0"}
 ]}],
 tieIntro:seq([c.tieOpen,"puluh:0,1"],["Apabila puluh sama, lihat kedua-dua dulang.","puluh:0,1"],["Kemudian bandingkan benih di luar dulang.","sa:0,1"]),
 tieResult:gap(c.tieDone,[null,"sa:1","sa:0","angka:0,1"]).concat(f(c.tieNumbers,"angka:0,1")),
 small:gap(c.small,[null,"puluh:2","angka:2"]),
 threeTie:gap(c.threeTie,["puluh:0,1","sa:0,1"]),
 large:gap(c.large,[null,"sa:1","angka:1"]),
 recap:seq(["Empat puluh tujuh paling besar.","angka:1"],["Yang paling kecil ialah nombor tiga puluh lapan.","angka:2"],["Kita lihat puluh dahulu.","puluh:0,1,2"],["Apabila puluh sama, kita lihat sa.","sa:0,1"]),
};
const tags={
 cuba:["puluh:0,1"],"t-sama":["supply:0,1","supply:0,1","supply:0,1"],
 "t-jarak":["supply:0,1","supply:0,1","supply:0,1"],
 "t-banyak":["supply:1","supply:0","supply:0,1"],
 "t-sifar":["sa:1","supply:0,1"],
 "t-puluh":["puluh:0,1"],
 "t-sa":["puluh:0,1","sa:0,1"],
 "t-digit":["angka:0","angka:1","angka:0,1"],
 "t-ratus":["angka:1","angka:0","angka:0,1"],
 "t-terbesar":["angka:0,2,1","angka:0,2","angka:2"],
 "t-terkecil":["angka:1","angka:0,2","angka:1"],
 "b-aplikasi":["supply:0","puluh:0","puluh:1"],
 "b-penaakulan":[null,"sa:0,1","supply:0,1"],
 "b-pindahan":["puluh:2","puluh:0,1","angka:2"]
};
const specialFeedback={
 "t-terbesar":seq(["Lapan puluh satu dan lapan puluh tujuh ada lapan puluh.","angka:0,2"],["Tujuh puluh enam hanya ada tujuh puluh.","angka:1"],["Lapan puluh tujuh ada lebih banyak sa daripada lapan puluh satu.","angka:0,2"],["Jadi, lapan puluh tujuh paling besar.","angka:2"]),
 "b-penaakulan":seq(["Puluh sama.","puluh:0,1"],["Tetapi benih di luar berbeza.","sa:0,1"],["Bekalan pertama tiada benih di luar.","sa:0"],["Bekalan kedua ada satu benih di luar.","sa:1"],["Tidak sama banyak.","supply:0,1"]),
};
const hint={
 sama:["supply","supply"],jarak:["seed-row","seed-row"],banyak:["seed-row","seed-row"],sifar:["supply","supply"],puluh:["puluh","puluh"],sa:["puluh","sa"],digit:[null,"puluh"],ratus:[null,"puluh:1"],terbesar:[null,"puluh"],terkecil:[null,"puluh"],aplikasi:["puluh","puluh"],penaakulan:["puluh","sa"],pindahan:["puluh","puluh"]
};
export function guidedQuestion(q,attempt,ok){
 const script=voice.soalan.find(x=>x.id===q.id), many=q.values.map((_,i)=>i).join(",");
 const target=(t)=>t==null?null:t.includes(":")?t:t+":"+many;
 if(ok){
  if(specialFeedback[q.id])return specialFeedback[q.id];
  if(q.id==="t-jarak")return [f(script.afterCorrect,"seed-row:0,1")];
  const body=script.afterCorrect.replace(/^Wah, betul!\s*/,"");
  const lanes=tags[q.id]??[];
  return [f("Wah, betul!"),...gap(body,lanes)];
 }
 if(!attempt)return script.read;
 const focus=hint[q.concept]?.[attempt===1?0:1];
 const full=attempt===1?script.afterWrong:script.afterRepeatedWrong;
 const [p,...rest]=full.match(/[^.!?]+[.!?]*/g).map(x=>x.trim());
 // Preserve the short correction as a separate neutral phrase; focus diagrams only once visible.
 const hints=(q.numeric&&attempt===1)?[f(full, null)]:
  q.concept==="sa"&&attempt===1||q.concept==="penaakulan"&&attempt===1?
   [f(p),...rest.map((x,i)=>f(x,target(i===0?"puluh":"sa")))]:
  q.concept==="digit"&&attempt>=2?
   [f(p),f("Lihat rajah."),f("Bandingkan kumpulan sepuluh.","puluh:"+many),f("Kemudian lihat benih di luar dulang.","sa:"+many)]:
  q.concept==="terbesar"&&attempt>=2||q.concept==="terkecil"&&attempt>=2?
   [f(p),f("Lihat rajah."),f("Bandingkan dulang penuh.","puluh:"+many),f("Jika sama, bandingkan benih di luar.","sa:"+many)]:
  [f(full,target(focus))];
 return [...hints.map((x,i)=>i===0?{...x,attempt}:x),...script.repeatAfterWrong];
}
export function guidedClips(){
 const extras=[
  [...guidedRecall.flatMap(x=>[...x.ask,...x.answer]),...missionCue,...finishCue,...pairCue.flat(),...spacingCue,...Object.values(guidedDemo).flat()],
  [practice,...core,...bonus].flatMap(q=>[...guidedQuestion(q,0,true),...guidedQuestion(q,1,false),...guidedQuestion(q,2,false)]),
 ].flat();
 return [...new Set(extras.map(x=>x.text))];
}

