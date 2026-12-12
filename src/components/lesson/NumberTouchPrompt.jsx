import React,{useContext,useState} from "react";
import ReviewNarration from "./ReviewNarration";
import {ReviewNarrationContext} from "@/lib/reviewNarrationContext";
export const NUMBER_TOUCH_PROMPTS=Object.freeze({
  "estimate": {
    "text": "Lihat dua dulang contoh. Anggarkan bilangan blok dalam dulang tengah. Sentuh angka untuk isi anggaran kamu. Kemudian tekan Semak anggaran.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a35afd5de2776c4fd705f22e963688e1_speech_052a7633.audio"
  },
  "count42": {
    "text": "Sentuh setiap dulang penuh dahulu. Kemudian sentuh benih di luar satu demi satu. Akhir sekali, pilih jumlah yang kamu dapat.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/660b89089abbd5056473b73dfa4f9b8d_speech_6ca68f60.audio"
  },
  "jump": {
    "text": "Mula pada tiga puluh tiga. Ketik petak di kiri satu demi satu. Selepas dua petak, berhenti sekejap. Ulang satu lompatan lagi.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4659b000fdf0ebfb2f7edc825d1903d2_speech_abb2aa36.audio"
  },
  "blank": {
    "text": "Lihat susunan papan. Ketik papan kosong. Kemudian pilih jubin yang sesuai untuk mengisi ruang itu.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/39ba6e4ddee5975b66dce4dd20af25f7_speech_a7ab03e9.audio"
  },
  "combine": {
    "text": "Sentuh satu snek untuk alih ke bekas sebelah. Cuba dari kiri dan dari kanan. Adakah jumlah semua snek berubah?",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4798d4e545b9aad510d72b25af0ae931_speech_51cf8c84.audio"
  },
  "route": {
    "text": "Ketik anak panah kiri untuk membawa kereta ke stesen kiri. Ketik satu demi satu, dan bilang langkah kamu. Kemudian cuba jalan ke stesen kanan.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/569ad6f0bf28eedbb7ebbfa39be95a0c_speech_13f9bf25.audio"
  },
  "trace": {
    "text": "Lihat titik mula. Sentuh titik pertama, kemudian ikut arah garisan. Sentuh titik satu demi satu hingga tamat.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/efea2f48ca67a121d54a33df19ecd851_speech_d092ed88.audio"
  },
  "place": {
    "text": "Sentuh kad digit dan rumah yang sepadan. Selepas itu, lihat nilai digit. Digit dan nilainya tidak semestinya sama.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/bcbe79b9a8e57c01992a5cc459e7f267_speech_807d0eb5.audio"
  },
  "pair": {
    "text": "Padankan satu benih dari Bakul A dengan satu benih dari Bakul B. Sentuh satu dari A dahulu, kemudian satu dari B. Ulang sehingga satu bakul tiada benih untuk dipadankan.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/9ae515ab9858b0c1cd5c2e195877e5a8_speech_3c4c9a52.audio",
    "media_type": "audio/wav",
    "usage": {
      "credits": 0.5754
    }
  },
  "zero": {
    "text": "Sentuh kotak yang tiada pensel. Kemudian pilih nombor yang menunjukkan bilangan pensel dalam kotak itu.",
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/93915d10808381ea915fb2db10e85043_speech_4060a002.audio",
    "media_type": "audio/wav",
    "usage": {
      "credits": 0.3413
    }
  }
});

export function NumberTouchPrompt({name,enabled}){
  const [replay,setReplay]=useState(0);
  const existing=useContext(ReviewNarrationContext);
  const {text,url}=NUMBER_TOUCH_PROMPTS[name];
  return <div className="space-y-2">
    <p className="font-semibold">{text}</p>
    <ReviewNarrationContext.Provider value={enabled==null?existing:{enabled}}>
      <ReviewNarration key={replay} slot={"sentuh-"+name} overrideUrl={url}/>
      {url&&(enabled??existing?.enabled)&&<button type="button" className="min-h-11 rounded-lg border border-teal-400 bg-white px-3 text-sm font-bold text-teal-900" onClick={()=>setReplay(i=>i+1)}>Dengar semula arahan</button>}
    </ReviewNarrationContext.Provider>
  </div>;
}
export const numberTouchTile="min-h-11 min-w-11 rounded-xl border-2 border-teal-700 bg-white px-2 font-bold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60";
