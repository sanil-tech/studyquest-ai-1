import {WANG_CUBA,WANG_MISSIONS} from "./wangTahun1.mjs";
export const WANG_AUDIO_PROFILE=Object.freeze({revision:"wang-tahun1-leda-1",voice:"Leda",locale:"ms-MY",model:"gemini_3_8_flash_tts"});
const small=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh","sebelas"];
function number(n){
 if(n<=11)return small[n];
 if(n<20)return small[n-10]+" belas";
 if(n<100)return small[Math.floor(n/10)]+" puluh"+(n%10?" "+small[n%10]:"");
 return n===100?"seratus":String(n);
}
export function spokenWang(text){
 return text.replace(/\bRM\s*(\d+)\b/g,(_,value)=>number(Number(value))+" ringgit")
 .replace(/\bRM\b/g,"ringgit")
 .replace(/\b(\d+)\b/g,(_,value)=>number(Number(value)))
 .replace(/\s*\+\s*/g," tambah ").replace(/\s*[−–]\s*/g," tolak ").replace(/\s*=\s*/g," sama dengan ")
 .replace(/\s*[·→]\s*/g,". ").replace(/\s+/g," ").trim();
}
export const WANG_LEDA_PLAN=Object.freeze(WANG_MISSIONS.flatMap(m=>{
 const out=[];
 const add=(slot,text)=>out.push({id:m.id+"--"+slot,mission:m.id,slot,text:spokenWang(text)});
 add("opening","Hai! Apa khabar? "+m.story+" "+m.challenge);
 m.teach.forEach((f,i)=>add("teroka-"+i,f.say));
 m.cards.forEach(([front,back],i)=>{add("ingat-"+i,front);add("ingat-"+i+"-jawapan",back);});
 for(const [group,items] of [["cuba",WANG_CUBA[m.id]],["core",m.core],["bonus",m.bonus]])items.forEach((item,i)=>{
  const slot=group+"-"+i;
  add(slot,item.ask+" "+item.choices.map((v,j)=>"Pilihan "+String.fromCharCode(65+j)+": "+v+".").join(" "));
  add(slot+"-hint","Cuba lagi. "+item.hint);
  add(slot+"-betul","Betul! "+item.why);
 });
 add("closing","Syabas! "+m.result+" "+m.skill);
 return out;
}));
