import {core,bonus,demos,opening,practice,recall,expected,explain,supplyName,questionOptions,chooseDemo,twentyNineSteps} from "./kp2027CompareDraft.mjs";
const digits=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"];
export function numberSpoken(n){
 if(!Number.isInteger(n)||n<0||n>100)throw new RangeError("Nombor di luar skop.");
 if(n<10)return digits[n];
 if(n===10)return "sepuluh";
 if(n===11)return "sebelas";
 if(n<20)return digits[n-10]+" belas";
 if(n===100)return "seratus";
 return digits[Math.floor(n/10)]+" puluh"+(n%10?" "+digits[n%10]:"");
}
const speak=x=>String(x).replace(/\b\d+\b/g,m=>numberSpoken(Number(m)));
// No correctness metadata is exposed to the playback/highlight sequence.
export function listenPlan(q){
 return [{text:speak(q.ask),focus:null},...questionOptions(q).map(({label},i)=>({text:speak(label),focus:"option:"+i}))];
}
export const compareVoicePlan=Object.freeze({
 sapaan:opening.welcome,misi:opening.mission,konkrit:opening.transfer,penutup:opening.finish,beritahuSebab:opening.reasoning,
 teroka:demos.map(d=>({intro:speak(d.ask),challenge:d.challenge?[{text:d.challenge,focus:null},{text:d.method,focus:"puluh"}]:null,focus:d.cue,observe:d.observe||null,steps:d.cue==="pair"?[{text:"Ketik benih yang disorot dalam bekalan pertama.",focus:"pair:0"},{text:"Ketik benih yang disorot dalam bekalan kedua.",focus:"pair:1"}]:d.cue==="spacing"?[{text:d.ask,focus:"spacing"}]:(d.cue==="tiga"?[chooseDemo(d),chooseDemo(d,true)]:[chooseDemo(d)]).flatMap(x=>[{text:x.ask,focus:x.cue},{text:x.prompt,focus:null}]),worked:d.values[0]===29?twentyNineSteps.map(x=>({text:speak(x.text),focus:x.focus})):null,conclusion:speak(d.answer)})),
 ingat:recall.map(x=>({ask:x.prompt,reveal:x.answer})),
 soalan:[practice,...core,...bonus].map((q,i)=>({id:i===0?"cuba":i<6?"teras-"+i:"bonus-"+(i-5),label:q.numeric?q.values.map(numberSpoken).join(", "):q.values.map((v,j)=>supplyName(j)+" ada "+numberSpoken(v)+" benih.").join(" "),read:listenPlan(q),afterCorrect:speak("Wah, betul! "+explain(q)),afterWrong:"Belum tepat. "+(q.hint||(q.numeric?"Fikir berapa puluh dan sa bagi setiap nombor.":"Lihat dulang penuh dahulu. Jika sama, bandingkan benih di luar.")),repeatAfterWrong:listenPlan(q),nextAfterRequiredAudio:true,answer:expected(q)}))
});
