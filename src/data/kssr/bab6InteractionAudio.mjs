import {JISIM_FRUIT_STORY} from "./bab6JisimFruitStory.mjs";

// Exact scripts and deterministic state-to-cue routing for draft interaction feedback.
export const RIBBON_RECAP_CUE = "teroka-reben-rumusan";
export const FRUIT_PLACED_CUE = "teroka-buah-diletak";
export const BAG_PLACED_CUE = "teroka-kantung-diletak";
export const MASS_REMINDER_CUE = "cuba-kiub-petunjuk-tambahan";
const numberWords = ["","Satu","Dua","Tiga","Empat","Lima"];
const partial = n => n + " kiub. Piring kantung masih lebih rendah.";
const balance = n => "Berhenti. Piring sama tinggi. Kantung merah sama berat dengan " + n + " kiub.";
export const BAB6_INTERACTION_SCRIPTS = Object.freeze({
 "kenali-panjang":Object.freeze({[RIBBON_RECAP_CUE]:"Mula sama. Banding hujung."}),
 "kenali-jisim":Object.freeze({[FRUIT_PLACED_CUE]:JISIM_FRUIT_STORY.placed}),
 "ukur-jisim":Object.freeze({
  [BAG_PLACED_CUE]:"Piring kantung turun. Piring kiub masih kosong.",
  ...Object.fromEntries(numberWords.slice(1,5).map((word,i)=>["teroka-kiub-"+(i+1),partial(word)])),
  "teroka-kiub-seimbang-5":balance("lima"),
  [MASS_REMINDER_CUE]:"Tambah kiub pada piring kanan hingga kedua-dua piring sama tinggi. Kemudian, kira kiub."
 })
});
export function bab6CubeStatus(count,target){
 return count===target?balance(count):partial(count);
}
export function bab6InteractionCue({fruitIllustration=false,fruitPlaced=false,massSetup=false,massObject=false,massBalance=false,count=0,target=0,ribbonStage,ribbonRecapReady=false}={}){
 if(ribbonStage==="compare"&&ribbonRecapReady)return RIBBON_RECAP_CUE;
 if(fruitIllustration&&fruitPlaced)return FRUIT_PLACED_CUE;
 if(massSetup&&massObject)return BAG_PLACED_CUE;
 if(massBalance&&target===5&&Number.isInteger(count)&&count>=1&&count<=5)return count===5?"teroka-kiub-seimbang-5":"teroka-kiub-"+count;
 return null;
}
