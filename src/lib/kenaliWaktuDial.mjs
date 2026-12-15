import draftFeedback from "../data/kssr/kenaliWaktuDialDraftFeedback.json" with {type:"json"};
import {KW_AUDIT_CLIPS,KW_SHORT_CUBA} from "./kenaliWaktuAudit.mjs";
export const TIME_PERIODS=[
 {id:"pagi",frontCue:"Suku baru bangun tidur dan meregangkan tangan di atas katil.",title:"Pagi",hour:7,minute:0,cue:"Suku baru bangun tidur. Cahaya pagi masuk melalui tingkap rumahnya di tepi pantai."},
 {id:"tengah-hari",frontCue:"Suku dan Kawan Ketam duduk makan bersama. Matahari tinggi di langit.",title:"Tengah hari",hour:12,minute:0,cue:"Matahari tinggi. Suku dan Kawan Ketam makan bersama."},
 {id:"petang",frontCue:"Suku menunjuk ke arah matahari yang hampir terbenam.",title:"Petang",hour:18,minute:0,cue:"Suku memandang matahari yang hampir terbenam di ufuk laut."},
 {id:"malam",frontCue:"Suku mendongak melihat bintang di langit yang gelap.",title:"Malam",hour:20,minute:0,cue:"Suku mendongak ke arah bintang di langit yang gelap."}
];
export const TIME_DIAL_CLIPS={
 "pagi": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4e8971865ddc47a4762b2ed00764630e_speech_4b851a82.audio",
 "tengah-hari": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6fea8d66fdc3d1a5ab61d9fa26acf30e_speech_6c3a6e54.audio",
 "petang": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/723680cf7eafc77772b1d770923eeb66_speech_600a5ac6.audio",
 "malam": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/872edb95456e7927b9fd417b4691c57a_speech_e26c7725.audio",
 "intro": KW_AUDIT_CLIPS["cuba-tombol"]
};
export const TIME_DIAL_INTRO=KW_SHORT_CUBA;
export const INITIAL_TIME_DIAL={chosen:null,ordered:0,pick:0};
export function selectTimeDial(state,index){
 if(!Number.isInteger(index)||index<0||index>=TIME_PERIODS.length)return state;
 return {chosen:index,ordered:state.ordered+(index===state.ordered?1:0),pick:state.pick+1};
}
const ORDER_WORDS=["","Satu","Dua","Tiga"];
export function kenaliWaktuDialDraftFeedback(state,{preview=false,periodAudioDone,records=draftFeedback}={}){
 if(!preview||state?.chosen==null||!Number.isSafeInteger(state.pick)||periodAudioDone!==state.pick||!Number.isInteger(state.ordered)||state.ordered<1||state.ordered>TIME_PERIODS.length)return null;
 const r=records[state.ordered], expected=state.ordered===TIME_PERIODS.length?"Syabas! Kamu sudah susun keempat-empat waktu.":ORDER_WORDS[state.ordered]+" daripada empat waktu. Sentuh "+TIME_PERIODS[state.ordered].title+".";
 if(r?.input!==expected||r.voice!=="Leda"||r.model!=="gemini_3_8_flash_tts"||!/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/[a-zA-Z0-9._-]+\.(audio|wav)$/.test(r.url)||!/^[a-f0-9]{64}$/.test(r.wavSha256))return null;
 return {slot:"dial-draf-maklum-balas-"+state.ordered,url:r.url,text:expected};
}
export function panelIndexForImage(src){
 return TIME_PERIODS.findIndex(({id})=>src==="/kenali-waktu/"+id+".svg");
}

export function clockHandAngles(hour,minute){
 return {hour:(hour%12)*30+minute*.5,minute:minute*6};
}
