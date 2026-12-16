import {SEBUT_WAKTU_LEDA_CLIPS} from "./sebutTulisWaktuLedaClips.mjs";
import {SEBUT_WAKTU_COMPLETION} from "../../../base44/shared/kenaliWaktuProgress.mjs";
import {JAM_GREETING,JAM_STORY_ART} from "./kenaliJamDraft.mjs";
export const READ_TIME="sebut-dan-tulis-waktu";
export const READ_STORY="Suku ada tiga kad waktu di pondok. Kad itu masih kosong.";
export const READ_MISSION="Mari belajar baca jam. Kemudian, bantu Suku isi kad waktu.";
export const READ_CLOSING="Syabas! Kamu dah boleh sebut dan tulis waktu. Kad waktu Suku sudah siap. Terima kasih kerana belajar dengan Suku!";
export const READ_BONUS="Nak cuba lagi? Jom jawab lima soalan bonus.";
const words=["","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh","sebelas","dua belas"];
const suffix={0:"",15:" suku",30:" setengah"};
export const reading=(hour,minute)=>({hour,minute});
export const writeTime=({hour,minute})=>"pukul "+hour+suffix[minute];
export const sayTime=({hour,minute})=>"pukul "+words[hour]+suffix[minute];
export const sayHowToWrite=({hour,minute})=>"Tulis perkataan pukul, kemudian angka "+words[hour]+(minute?" dan perkataan "+suffix[minute].trim():"")+".";
export const clockReadingAngles=({hour,minute})=>({short:(hour%12)*30+minute/2,long:minute*6});
export function readingDescription({hour,minute}){
 const next=hour%12+1;
 return "Jarum panjang di nombor "+(minute===0?12:minute/5)+". Jarum pendek "+(minute===0?"di nombor "+hour:minute===15?"sedikit selepas nombor "+hour:"di tengah antara nombor "+hour+" dengan "+next)+".";
}
export const READING_NEXT="Lihat jarum pendek";
export const READ_WRITE_BUTTON="Sebut dan tulis";
const minuteMeaning={0:"Itu waktu tepat.",15:"Itu suku.",30:"Itu setengah."};
const demo=(hour,minute,title)=> {
 const time=reading(hour,minute); const [long,short]=readingDescription(time).split(". ");
 return {time,title,beats:[
 {target:"long",copy:long+". "+minuteMeaning[minute]+" Tekan "+READING_NEXT+"."},
 {target:"short",copy:short.replace(/\.$/,"")+". Tekan "+READ_WRITE_BUTTON+"."},
 {target:null,copy:"Sebut: "+sayTime(time)+".",written:writeTime(time)}
 ]};
};
export const READ_DEMOS=[
 demo(2,0,"Pukul berapa?"),
 demo(4,30,"Setengah"),
 demo(10,15,"Suku"),
 demo(12,0,"Dua jarum bertindih"),
];
export const READ_TASKS=[
 {mode:"set",time:reading(6,0),choices:[12,3,6],hours:[5,6,7],prompt:"Tunjukkan pukul enam. Sentuh nombor untuk jarum panjang dahulu."},
 {mode:"write",time:reading(9,30),choices:["suku","setengah","tepat"],hours:[10,9,8],prompt:"Lihat jam. Sebut waktunya. Kemudian, pilih angka untuk isi kad."},
 {mode:"write",time:reading(7,15),choices:["tepat","setengah","suku"],hours:[7,8,6],prompt:"Lihat jam yang baharu. Sebut waktunya. Kemudian, pilih angka untuk isi kad."},
 {mode:"set",time:reading(8,30),choices:[3,12,6],hours:[8,9,12],prompt:"Tunjukkan pukul lapan setengah. Sentuh nombor untuk jarum panjang dahulu."}
];
export const taskNext=t=>t.mode==="set"?"Sekarang, pilih angka jam untuk jarum pendek.":"Sekarang, pilih satu perkataan untuk isi kad.";
export function taskHint(t,phase){
 if(t.mode==="set")return phase===0?(t.time.minute===0?"Cuba lagi. Untuk waktu tepat, pilih nombor 12.":t.time.minute===15?"Cuba lagi. Untuk suku, pilih nombor 3.":"Cuba lagi. Untuk setengah, pilih nombor 6."):"Cuba lagi. Pilih angka yang Suku sebut selepas perkataan pukul.";
 if(phase===0)return "Cuba lagi. Ambil angka yang baru dilepasi jarum pendek.";
 return "Cuba lagi. Jarum panjang di 12: tepat. Di 3: suku. Di 6: setengah.";
}
export const readingNextLabel=index=>index===READ_DEMOS.length-1?"Pergi ke Cuba":"Lihat contoh seterusnya";
export const taskFeedback=t=>t.mode==="set"?"Bagus! Jam menunjukkan "+sayTime(t.time)+".":"Bagus! Sebut "+sayTime(t.time)+". Kad kamu betul.";
export const READ_CARDS=[[5,0],[3,15],[11,30],[12,0]].map(([h,m])=>{
 const time=reading(h,m);return {time,term:writeTime(time),front:"Pukul berapa? Sebut dahulu. Kemudian, sentuh kad untuk semak.",definition:readingDescription(time),spoken:sayTime(time)};
});
function question(round,stem,h,m,options,correct_index){
 const time=reading(h,m);
 return {round,stem,options,correct_index,explanation:"Sebut "+sayTime(time)+". Tulis "+writeTime(time)+".",
 clock_view:{reading:time},tp_level:round==="core"?"TP2":"TP3",misconception_tag:"baca-dua-jarum"};
}
export const READ_QUESTIONS=[
 question("core","Lihat muka jam. Kad waktu yang manakah betul?",5,0,["pukul 12","pukul 5","pukul 6"],1),
 question("core","Lihat muka jam. Pukul berapa?",3,15,["pukul 3 suku","pukul 3 setengah","pukul 4 suku"],0),
 question("core","Lihat muka jam. Bagaimanakah kamu menulis waktu ini?",8,30,["pukul 9 setengah","pukul 8 suku","pukul 8 setengah"],2),
 question("core","Kedua-dua jarum menunjuk nombor yang sama. Pukul berapa?",12,0,["pukul 12","pukul 6","pukul 3"],0),
 question("core","Lihat kedua-dua jarum. Pilih cara menyebut waktu ini.",10,15,["pukul sebelas suku","pukul sepuluh suku","pukul sepuluh setengah"],1),
 question("practice","Lihat muka jam. Pukul berapa?",6,0,["pukul 6 setengah","pukul 12","pukul 6"],2),
 question("practice","Lihat muka jam. Pilih kad waktu.",11,30,["pukul 11 setengah","pukul 12 setengah","pukul 11 suku"],0),
 question("practice","Lihat muka jam. Bagaimanakah kamu menyebut waktu ini?",1,15,["pukul dua suku","pukul satu suku","pukul satu setengah"],1),
 question("practice","Lihat muka jam. Kad waktu yang manakah betul?",12,30,["pukul 1 setengah","pukul 12 suku","pukul 12 setengah"],2),
 question("practice","Lihat muka jam. Pilih cara menyebut waktu ini.",7,0,["pukul tujuh","pukul tujuh suku","pukul dua belas"],0),
];
const aloud=s=>String(s).replace(/pukul (\d+)/gi,(_,n)=>"pukul "+words[Number(n)]).replace(/nombor (\d+)/gi,(_,n)=>"nombor "+words[Number(n)]);
export const READ_RETRY="Cuba lagi. Lihat jarum panjang dahulu, kemudian lihat jarum pendek.";
export const READ_CLIPS=SEBUT_WAKTU_LEDA_CLIPS;
export const READ_SCRIPTS={
 opening:[JAM_GREETING,READ_STORY,READ_MISSION].join("\n\n"),
 closing:READ_CLOSING,"bonus-intro":READ_BONUS,"bonus-done":"Syabas! Semua soalan bonus selesai.",retry:READ_RETRY,
 ...Object.fromEntries(READ_DEMOS.flatMap((d,i)=>d.beats.map((s,j)=>["teroka-"+i+"-"+j,aloud(s.copy)+(s.written?" "+sayHowToWrite(d.time)+" Tekan "+readingNextLabel(i)+".":"")]))),
 ...Object.fromEntries(READ_TASKS.flatMap((t,i)=>[
 ["cuba-"+i+"-0",t.prompt],["cuba-"+i+"-1",taskNext(t)],["cuba-betul-"+i,taskFeedback(t)],["cuba-cuba-"+i+"-0",aloud(taskHint(t,0))],["cuba-cuba-"+i+"-1",aloud(taskHint(t,1))],
 ...[t.mode==="set"?t.choices:t.hours,t.mode==="set"?t.hours:t.choices].flatMap((options,k)=>options.map((v,j)=>["cuba-"+i+"-"+k+"-pilihan-"+j,words[v]||v]))])),
 ...Object.fromEntries(READ_CARDS.flatMap((c,i)=>[["ingat-teka-"+i,c.front],["ingat-"+i,aloud(c.definition)+" Sebut "+c.spoken+". "+sayHowToWrite(c.time)+" Tekan "+(i===READ_CARDS.length-1?"Pergi ke Pengukuhan":"Kad seterusnya")+"."]])),
 ...Object.fromEntries(READ_QUESTIONS.flatMap((q,i)=>[["soalan-"+i+"-stem",q.stem+" Sentuh satu jawapan."],["betul-"+i,"Betul! Sebut "+sayTime(q.clock_view.reading)+". "+sayHowToWrite(q.clock_view.reading)],...q.options.map((x,j)=>["soalan-"+i+"-pilihan-"+j,aloud(x)+"."])]))
};
// Each existing Leda beat opens by naming the relevant hand. Do not apply this
// cue to a substitute receipt, another part of the lesson, or a held audio clip.
export function readDemoHandCue({index,beat,enabled,status,clip,script}){
 const row=READ_DEMOS[index]?.beats[beat], slot="teroka-"+index+"-"+beat;
 if(!row?.target)return {focus:undefined,animate:false};
 const matched=Boolean(clip&&clip===READ_CLIPS[slot]&&script===READ_SCRIPTS[slot]);
 if(!enabled||!matched||["blocked","disabled","ended"].includes(status))return {focus:row.target,animate:false};
 return status==="playing"?{focus:row.target,animate:true}:{focus:undefined,animate:false};
}
export const SEBUT_WAKTU_DRAFT={
 id:"kssr-m1-t5-sebut-dan-tulis-waktu",topicNumber:5,topic:"Masa dan Waktu",subtopic:"Sebut dan Tulis Waktu",
 skCode:"5.2",skTitle:"Muka Jam",spCode:"5.2.3",spTitle:"Menyebut dan menulis waktu.",title:"Sebut dan Tulis Waktu",tpLevel:"TP2",
 story:{imageUrl:JAM_STORY_ART.opening.url,text:READ_STORY,dialogue:JAM_GREETING,helpContinuation:READ_MISSION,
 sukuJourney:{kind:READ_TIME,format:"studio-suku-v1",completionMode:SEBUT_WAKTU_COMPLETION,storyArt:JAM_STORY_ART,explore:READ_DEMOS,clips:READ_CLIPS,scripts:READ_SCRIPTS,reference:"Buku Teks Matematik Tahun 1 SK Jilid 2, m.s. 35–36"}},
 iCanStatement:"Saya boleh menyebut dan menulis waktu pada jam.",
 cpa:{concrete:{title:"Jam mainan di pondok",explanation:"Gerakkan dua jarum ikut waktu yang disebut."},pictorial:{title:"Baca dua jarum",explanation:"Lihat jarum panjang dahulu. Kemudian lihat jarum pendek."},abstract:{title:"Kad waktu",explanation:"Sebut pukul empat setengah. Tulis pukul 4 setengah."}},
 workedExample:{problem:"Bagaimana membaca pukul empat setengah?",steps:["Jarum panjang menunjuk nombor 6.","Jarum pendek di tengah antara 4 dengan 5.","Sebut pukul empat setengah. Tulis pukul 4 setengah."],commonMistake:"Baca pukul 5 setengah kerana jarum menghala ke 5.",correctReasoning:"Jarum pendek sudah melepasi 4 tetapi belum sampai 5."},
 practice:{widget_type:"clock_segments",instruction:"Tunjukkan waktu pada jam atau lengkapkan kad waktu.",seed_data:{items:READ_TASKS}},
 questions:READ_QUESTIONS,takeaway:{summaryPoints:READ_CARDS.map(c=>c.definition),memoryTip:"Lihat jarum panjang, kemudian lihat jarum pendek.",flashcards:READ_CARDS},badgeName:"Penjaga Waktu Suku",celebrationMessage:READ_CLOSING
};

