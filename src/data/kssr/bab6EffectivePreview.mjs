import {kenaliJisimCurrentCards} from "./bab6StoryPreflight.mjs";
import {prepareMassPreview,prepareMassQuestions} from "../../lib/sukatanMassPreview.mjs";
import {applyBab6StudioAudioCorrections} from "./applyBab6StudioAudioCorrections.mjs";
import {prepareJisimPlacementPreview,JISIM_BOX_RESULT_CUE,JISIM_FRUIT_STORY} from "./bab6JisimFruitStory.mjs";
import {prepareRibbonPracticePreview} from "./bab6RibbonPracticePreview.mjs";
import {cubaPraiseFor} from "./studioCubaPraise.mjs";
import praiseAssets from "./bab6CubaPraiseAssets.json" with {type:"json"};
import {FRUIT_PLACED_CUE} from "./bab6InteractionAudio.mjs";
export function effectiveBab6Preview(raw,questions,{live=false}={}){
 const prepared=prepareMassPreview(raw,live);
 const fixed=applyBab6StudioAudioCorrections(prepared,prepareMassQuestions(prepared,questions),{live});
 return {...fixed,media:prepareJisimPlacementPreview(prepareRibbonPracticePreview(fixed.media,live),live)};
}
const validURL=x=>typeof x==="string"&&/^https:\/\/media\.base44\.com\/files\/public\/[^/]+\/[\w.-]+\.(?:audio|wav)$/.test(x);
export function bab6ActiveAudio(media){
 const takes=Object.entries(media.choiceTakes??{}).filter(([,t])=>validURL(t?.url)&&Array.isArray(t.windows));
 const slots=Object.fromEntries(Object.entries(media.scripts??{}).map(([key,text])=>{
  const solo=media.clips?.[key];
  if(validURL(solo))return [key,{text,route:"solo",url:solo}];
  const group=takes.find(([p,t])=>{
   if(t.stemKey===key&&!t.intro)return true;
   if(!key.startsWith(p+"-pilihan-"))return false;
   const i=Number(key.slice((p+"-pilihan-").length));
   return Number.isInteger(i)&&i>=0&&Array.isArray(t.windows[i]);
  });
  return [key,group?{text,route:"grouped",url:group[1].url}:{text,route:"unmapped"}];
 }));
 const praise=(media.practice??[]).map((_,taskIndex)=>cubaPraiseFor(media,{phase:2,taskIndex,done:true,wonTask:taskIndex,assets:praiseAssets}));
 return {slots,praise,counts:{total:Object.keys(slots).length,...Object.fromEntries(["solo","grouped","unmapped"].map(route=>[route,Object.values(slots).filter(s=>s.route===route).length])),praise:praise.filter(p=>p?.url).length}};
}
export function checkKenaliJisimEffective(media){
 if(media.kind!=="kenali-jisim")return [];
 const errors=[];
 const [a,b,c,d]=media.explore??[];
 const fruit=v=>v?.left==="Betik"&&v.right==="Mangga";
 const j=media.practice??[];
 if(!media.fruitStoryDraft||a?.visual?.objects?.join("|")!=="Betik|Mangga"||a.say!==JISIM_FRUIT_STORY.intro||
  !fruit(b?.visual)||b.visual.showObjects!==false||b.visual.tilt!==0||
  !fruit(c?.visual)||c.visual.showObjects!==true||c.visual.tilt!==-1||c.say!==JISIM_FRUIT_STORY.principle||
  d?.visual?.left!=="Kotak merah"||d.visual.right!=="Kotak hijau"||d.visual.tilt!==0||d.say!==JISIM_FRUIT_STORY.equal||
  media.scripts?.[JISIM_BOX_RESULT_CUE]!==JISIM_FRUIT_STORY.equalReveal+" Tekan Pergi ke Cuba."||
  media.scripts?.[FRUIT_PLACED_CUE]!==JISIM_FRUIT_STORY.placed||
  j[0]?.steps?.[1]?.options?.join("|")!=="Mangga"||j[0]?.steps?.[2]?.target!=="Mangga"||j[1]?.steps?.[1]?.options?.join("|")!=="Kotak hijau")
  errors.push("Kenali Jisim: data cerita/penimbang atau pilihan draf tidak sepadan dengan aliran disahkan.");
 for(const [key,expected] of Object.entries(kenaliJisimCurrentCards)){
  const actual=media.preflight?.cards?.[key];
  if(!actual||Object.keys(expected).some(field=>expected[field]!==actual[field]))errors.push(key+": lejar semantik tidak sepadan dengan aliran Kenali Jisim.");
 }
 return errors;
}
