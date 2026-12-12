export const KW_DAY_TEXT="Siang biasanya cerah. Pagi, tengah hari dan petang dalam cerita ini ialah waktu siang.";
export const KW_NIGHT_COMPARE="Malam pula biasanya gelap.";
export const KW_NIGHT_TEXT="Waktu malam. Langit gelap dan Suku melihat bintang.";
export const KW_MIDNIGHT_TEXT="Tengah malam juga sebahagian daripada waktu malam.";
export const KW_ORAL_PROMPT="Lihat gambar. Sebut apa yang mereka buat dan waktunya.";
export const KW_ORAL_RESPONSE="Mereka bermain layang-layang pada waktu petang.";
export const KW_ORAL_CLUE="Matahari hampir terbenam.";
export const KW_ORAL_IMAGE="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/e4e5c362c6820fdc4e43fa5555a32512_Ceritakan_Gambar_Layang_Layang.jpg";
export const KW_ORAL_ALT="Dua orang murid bermain layang-layang di padang. Matahari kelihatan rendah di kaki langit.";
export const KW_SHORT_CUBA="Sentuh Pagi. Kemudian, pilih waktu seterusnya hingga Malam.";
export const KW_BONUS_INTRO="Jom cuba lima soalan bonus tentang waktu dan urutan peristiwa.";
export const KW_AUDIT_CLIPS={
  "ingat-teka": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f86acdb3729f2bb8274114f25a557fed_speech_e0a5cd6b.audio",
  "bonus-intro": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e16f344c715f8e79d563b95afe10c234_speech_6fbc338d.audio",
  "siang-malam": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3a686d46a2c4dbb2b77b87655a96f622_speech_59273936.audio",
  "teroka-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d2899f2fce30cbbb2a7e6dd9d003f7bf_speech_8b0495f0.audio",
  "cuba-tombol": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2fc4512f6d17141fd473c69afd9d45af_speech_6aecab74.audio",
  "cerita-gambar": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6f27ffbb9a1a46d14e24d7ea24fae5e5_speech_6ce7fb74.audio",
  "cerita-jawapan": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8a4fe42088aac01168365ecacd6af6d3_speech_36ce5b16.audio"
};

export const KW_REQUIRED_CLIPS=[
 "opening","cuba","ingat","ingat-teka","retry","closing","bonus-intro","bonus-done",
 "siang-malam","cerita-gambar","cerita-jawapan","dial-pagi","dial-tengah-hari","dial-petang","dial-malam",
 ...Array.from({length:4},(_,i)=>["teroka-"+i,"ingat-"+i]).flat(),
 ...Array.from({length:10},(_,i)=>["soalan-"+i,"betul-"+i]).flat(),
];
export function narratedCue({slot,status,voice}){
 if(!voice||!slot||status==="blocked"||status==="disabled")return "quiet";
 return status==="ended"?"ready":undefined;
}

const RATE={opening:.95,"siang-malam":.97,ingat:.82,"ingat-1":.90,"cerita-gambar":.88,"soalan-5":.70,"soalan-8":.80};
export function kwNarrationRate(slot){return RATE[slot]??1;}

export const KW_COMPARE_ART=[
 {label:"Siang",url:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/a793d488f9192d953d3cfe0018551606_Pantai_Siang_Banding.jpg",alt:"Matahari menerangi pantai. Langit berwarna biru cerah."},
 {label:"Malam",url:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/a4c0e30a155b0ec2a7bc49d6850d1f29_Pantai_Malam_Banding.jpg",alt:"Bulan dan bintang kelihatan di pantai yang sama. Langit lebih gelap."},
];
