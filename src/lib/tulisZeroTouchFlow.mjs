export const TULIS_TOUCH_STROKES=Object.freeze({
  0:{name:"sifar",points:[[50,17],[24,50],[50,82],[76,50]],order:[0,1,2,3,0],
    guide:"M50 17 C32 17 24 32 24 50 C24 68 32 82 50 82 C68 82 76 68 76 50 C76 32 68 17 50 17",
    segments:["M50 17 C32 17 24 32 24 50","M24 50 C24 68 32 82 50 82","M50 82 C68 82 76 68 76 50","M76 50 C76 32 68 17 50 17"]},
  7:{name:"tujuh",points:[[24,23],[76,23],[47,79]],order:[0,1,2],
    guide:"M24 23 H76 L47 79",segments:["M24 23 H76","M76 23 L47 79"]}
});
export const TULIS_TOUCH_CLIPS=Object.freeze({
  "retry": {
    "text": "Cuba lagi. Sentuh titik mula dahulu. Kemudian ikut arah anak panah satu demi satu.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2ef09751c9f39b4c74be35d0c646412e_speech_8f8f04b1.audio"
  },
  "zero": {
    "text": "Bagus! Garisan sifar sudah tertutup. Sentuh Cuba angka tujuh untuk cuba bentuk yang lain.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3f9a03365e8a8ac8e1bfbd07b005aad8_speech_3d128249.audio"
  },
  "seven": {
    "text": "Bagus! Kamu sudah ikut bentuk tujuh. Sentuh Teruskan ke Ingat untuk selak kad nombor.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/99fc66c6b9339ae0730a0b9793d067c5_speech_6033c977.audio"
  }
});

export function tulisTouchTap(stroke,progress,point){
 if(progress>=stroke.order.length)return {progress,wrong:false};
 if(point===stroke.order[progress])return {progress:progress+1,wrong:false};
 if(stroke.order.slice(0,progress).includes(point))return {progress,wrong:false};
 return {progress:0,wrong:true};
}
