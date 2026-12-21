export const TULIS_KP2027_LESSON="6b189fbc3d6ad874a6fdb23c";
export const TULIS_KP2027_VERSION="6b189fbc0d3fe038c9ef83f2";
export const TULIS_KP2027_TOPIC="6a67751abb108f8219842e83";
export const TULIS_KP2027_ORDER=Object.freeze([11,13,20]);
export function isTulisKp2027Slot({lesson,context,version,topic,isPreview}) {
 return !isPreview&&version===TULIS_KP2027_VERSION&&topic===TULIS_KP2027_TOPIC&&
 lesson?.id===TULIS_KP2027_LESSON&&lesson?.status==="published"&&lesson?.year_level==="Tahun 1"&&
 context?.topic_id===TULIS_KP2027_TOPIC&&context?.subject_name==="Matematik";
}
export const TULIS_KP2027_OPENING=Object.freeze({
  "sapaan": {
    "script": "Tadi kita dah kira guli bersama. Eh, bekas guli kita belum ada label! Boleh bantu Suku buat label? Hari ini kita belajar tulis nombor sebelas hingga dua puluh.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/71ecc132a4624c4199296dbfaf14d091_speech_c265c6f7.audio"
  },
  "misi": {
    "script": "Ini kertas label kita. Mula-mula, tulis angka di atas. Di bawah, tulis nombor itu dalam perkataan. Jom tulis bersama Suku!",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e7d81531248b3e971daf1b278ed661b9_speech_118f27f4.audio"
  }
});
