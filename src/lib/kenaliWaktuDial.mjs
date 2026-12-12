export const TIME_PERIODS=[
 {id:"pagi",frontCue:"Suku baru bangun tidur dan meregangkan tangan di atas katil.",title:"Pagi",hour:7,minute:0,cue:"Suku baru bangun tidur. Cahaya pagi masuk melalui tingkap rumahnya di tepi pantai."},
 {id:"tengah-hari",frontCue:"Suku dan Kawan Ketam duduk makan bersama. Matahari tinggi di langit.",title:"Tengah hari",hour:12,minute:0,cue:"Matahari tinggi. Suku dan Kawan Ketam makan bersama."},
 {id:"petang",frontCue:"Suku menunjuk ke arah matahari yang hampir terbenam.",title:"Petang",hour:18,minute:0,cue:"Suku memandang matahari yang hampir terbenam di ufuk laut."},
 {id:"malam",frontCue:"Suku mendongak melihat bintang di langit yang gelap.",title:"Malam",hour:20,minute:0,cue:"Suku mendongak ke arah bintang di langit yang gelap."}
];
export const TIME_DIAL_CLIPS={
 "pagi": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4e8971865ddc47a4762b2ed00764630e_speech_4b851a82.audio",
 "tengah-hari": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6fea8d66fdc3d1a5ab61d9fa26acf30e_speech_6c3a6e54.audio",
 "petang": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4f166200775be68a2ca1fa30fa4cac3f_speech_377e88a0.audio",
 "malam": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/872edb95456e7927b9fd417b4691c57a_speech_e26c7725.audio",
 "intro": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a6258adab0c231fb39c4a009af243ca5_speech_0fe9340a.audio"
};
export const TIME_DIAL_INTRO="Jom pusing tombol waktu! Sentuh Pagi dahulu. Kemudian, pilih waktu yang datang selepasnya.";
export const INITIAL_TIME_DIAL={chosen:null,ordered:0,pick:0};
export function selectTimeDial(state,index){
 if(!Number.isInteger(index)||index<0||index>=TIME_PERIODS.length)return state;
 return {chosen:index,ordered:state.ordered+(index===state.ordered?1:0),pick:state.pick+1};
}
export function panelIndexForImage(src){
 return TIME_PERIODS.findIndex(({id})=>src==="/kenali-waktu/"+id+".svg");
}

export function clockHandAngles(hour,minute){
 return {hour:(hour%12)*30+minute*.5,minute:minute*6};
}
