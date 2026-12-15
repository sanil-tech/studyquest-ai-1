import {bab6GroupSpec} from "./bab6StoryPreflight.mjs";
import {studioAudioUrl,studioClipsFromAssets} from "../../../base44/shared/studioVerifiedContracts.mjs";
export const STUDIO_DRAFT_JOURNEY="studio-suku-draft-v1";
export const draftGreeting="Hai, apa khabar? Dah sedia untuk mulakan pengembaraan hari ini?";
const digitWords=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh","sebelas"];
const bmInteger=n=>n<12?digitWords[n]:n<20?digitWords[n-10]+" belas":n<100?digitWords[Math.floor(n/10)]+" puluh"+(n%10?" "+digitWords[n%10]:""):String(n);
export const standaloneDigitsToMalay=text=>typeof text==="string"?text.replace(/\b\d+\b/g,m=>bmInteger(Number(m))):text;
const required=(s,label)=>{if(typeof s!=="string"||!s.trim())throw new Error("Draf Studio: "+label);return s;};
export function buildStudioDraftSpec(draft,{topicNumber,topic,skTitle,diagrams,clips={},draftPreviewAssets={},draftPreviewTakes={}}){
 const m=draft, id="kssr-m1-t"+topicNumber+"-"+m.id;
 if(!m.sp?.length||!m.teroka?.length||!m.cuba?.length||!m.ingat?.length||m.core?.length!==5||m.bonus?.length!==5)throw new Error("Draf Studio belum lengkap: "+id);
 const opening=m.opening, closing=m.closing;
 const practice=m.cuba.map((task)=>{
  const steps=task.steps||((task.tapOrder?.length?task.tapOrder:[task.answer]).map(target=>({say:task.prompt,target,options:task.items})));
  for(const step of steps){
   required(step.say,"arahan "+id);
   if(!step.options?.length||step.options.filter(x=>x===step.target).length!==1)throw new Error("Pilihan latihan tidak sah "+id);
  }
  return {...task,steps};
 });
 const bank=(list,round)=>list.map((q)=>{
  required(q.ask,"soalan "+id);
  if(q.choices.filter(x=>x===q.answer).length!==1)throw new Error("Skema soalan tidak sah "+id);
  return {round,stem:q.ask,options:q.choices,correct_index:q.choices.indexOf(q.answer),explanation:q.why,
   retry:q.hint,visual:q.visual||null,tp_level:round==="core"?"TP2":"TP3"};
 });
 const questions=[...bank(m.core,"core"),...bank(m.bonus,"practice")];
 const scripts={
  opening:[opening.greeting||draftGreeting,opening.text,opening.task,"Tekan Mulakan Pengembaraan."].join(" "),
  closing:closing.text,
  "bonus-intro":"Nak cuba lagi? Jom jawab lima soalan bonus.",
  "bonus-done":"Syabas! Semua soalan bonus selesai.",
  ...Object.fromEntries(m.teroka.map((s,i)=>["teroka-"+i,[s.say,...Array.isArray(s.visual?.spoken)?s.visual.spoken:[], s.visual?.ribbonStage==="align"?"Sentuh Rapatkan reben.":"Tekan "+(i+1===m.teroka.length?"Pergi ke Cuba.":"Lihat contoh seterusnya.")].join(" ")])),
  ...Object.fromEntries(practice.flatMap((c,i)=>[...c.steps.flatMap((x,j)=>[["cuba-"+i+"-"+j,x.say],...(x.hint?[["cuba-"+i+"-"+j+"-cuba",x.hint]]:[]),...x.options.map((o,k)=>["cuba-"+i+"-"+j+"-pilihan-"+k,o+"."])]),
   ["cuba-"+i+"-cuba",c.hint],["cuba-"+i+"-betul",c.feedback+" Tekan "+(i+1===practice.length?"Pergi ke Ingat.":"Cuba seterusnya.")]])),
  ...Object.fromEntries(m.ingat.flatMap((c,i)=>[["ingat-"+i+"-teka",c.front+(m.id==="ukur-panjang"&&c.visual?" Sentuh gambar untuk semak.":" Sentuh kad untuk semak.")],["ingat-"+i+"-jawapan",c.back+" Tekan "+(i+1===m.ingat.length?"Pergi ke Pengukuhan.":"Kad seterusnya.")]])),
  ...Object.fromEntries(questions.flatMap((q,i)=>[["soalan-"+i+"-stem",q.stem+" Sentuh satu jawapan."],...q.options.map((o,j)=>["soalan-"+i+"-pilihan-"+j,o+"."]),["soalan-"+i+"-cuba",q.retry],["soalan-"+i+"-betul","Betul! "+q.explanation]]))
 };
 for(const k of Object.keys(scripts))scripts[k]=standaloneDigitsToMalay(scripts[k]);
 // Partial Leda 3.8 assets are only available to Studio drafts. Publication
 // still uses the separate complete-manifest contract on the server.
 const previewClips=Object.fromEntries(Object.entries(draftPreviewAssets).filter(([k,a])=>
  topicNumber===6&&["kenali-cecair","sukat-cecair","selesaikan-sukatan"].includes(m.id)&&
  typeof scripts[k]==="string"&&a?.text===scripts[k]&&a.model==="gemini_3_8_flash_tts"&&
  a.voice==="Leda"&&studioAudioUrl(a.url)).map(([k,a])=>[k,a.url]));
 const choiceTakes={};
 if(topicNumber===6&&["kenali-cecair","sukat-cecair","selesaikan-sukatan"].includes(m.id))for(const [prefix,take] of Object.entries(draftPreviewTakes)){
  if(!take||!Array.isArray(take.segments)||!Array.isArray(take.windows)||
   take.voice!=="Leda"||take.model!=="gemini_3_8_flash_tts"||!studioAudioUrl(take.url)||
   !Number.isFinite(take.duration_seconds)||take.duration_seconds<=0)continue;
  const stemKey=prefix.startsWith("soalan-")?prefix+"-stem":prefix;
  if(typeof scripts[stemKey]!=="string")continue;
  const optionKeys=Object.keys(scripts).filter(k=>k.startsWith(prefix+"-pilihan-"));
  if(optionKeys.length<2||take.windows.length!==optionKeys.length)continue;
  const intro=take.pilot_stem===true?previewClips[stemKey]:null;
  if(take.pilot_stem&&!intro)continue;
  const texts=(intro?optionKeys:[stemKey,...optionKeys]).map(k=>scripts[k]);
  if(take.segments.length!==texts.length||!texts.every((t,i)=>t===take.segments[i])||
    !take.windows.every((w,i)=>Array.isArray(w)&&w.length===2&&w.every(Number.isFinite)&&
      w[0]>=0&&w[1]>w[0]&&w[1]<=take.duration_seconds&&(!i||take.windows[i-1][1]<=w[0])))continue;
  choiceTakes[prefix]={url:take.url,windows:take.windows,stemKey,intro};
 }
 const ribbonRevision=topicNumber===6&&m.id==="kenali-panjang"&&m.teroka[0]?.visual?.ribbonStage==="align"&&m.teroka[1]?.visual?.ribbonStage==="compare";
 const closingRevision=topicNumber===6&&["kenali-panjang","kenali-jisim"].includes(m.id)&&closing.audioRevision==="prasemakan-sebab-penutup";
 const priorRibbonAudio=(ribbonRevision||closingRevision)?Object.fromEntries(Object.entries(scripts)
  .filter(([key,text])=>clips[key]?.text===text&&studioAudioUrl(clips[key]?.url))
  .map(([key])=>[key,clips[key].url])):null;
 const pendingRibbonAudio=ribbonRevision?["teroka-0","teroka-1"].filter(key=>!priorRibbonAudio[key]):[];
 const contract=m.preflight??(topicNumber===6?bab6GroupSpec(m):null);
 const preflight=contract?{...contract,audioEvidence:m.preflight?clips:{...clips,...draftPreviewAssets}}:null;
 const journey={...(preflight?{preflight}:{}),format:STUDIO_DRAFT_JOURNEY,kind:m.id,diagrams,releaseReady:false,opening,closing,reference:m.reference,
  spCodes:m.sp,explore:m.teroka,practice,cards:m.ingat,clips:studioClipsFromAssets(scripts,clips)||priorRibbonAudio||previewClips,...(pendingRibbonAudio.length?{pendingRibbonAudio}:{}),...(Object.keys(choiceTakes).length?{choiceTakes}:{}),scripts};
 return {id,topicNumber,topic,subtopic:m.title,skCode:m.sp[0].split(".").slice(0,2).join("."),skTitle,spCode:m.sp[0],spTitle:m.objective,title:m.title,tpLevel:topicNumber===6&&m.id==="selesaikan-sukatan"?"TP4":"TP2",
  story:{text:required(opening.text,"misi "+id),dialogue:opening.greeting||draftGreeting,helpContinuation:opening.task,sukuJourney:journey},
  iCanStatement:m.objective,
  cpa:{concrete:{title:m.teroka[0].title,explanation:m.teroka[0].say},pictorial:{title:m.teroka[1].title,explanation:m.teroka[1].say},abstract:{title:m.teroka.at(-1).title,explanation:m.teroka.at(-1).say}},
  workedExample:{problem:m.teroka[0].title,steps:m.teroka.map(x=>x.say),commonMistake:practice[0].hint,correctReasoning:practice[0].feedback},
  practice:{widget_type:"tap_order",instruction:practice[0].prompt,seed_data:{items:practice}},
  questions,takeaway:{summaryPoints:m.ingat.map(c=>c.back),memoryTip:m.ingat[0].back,flashcards:m.ingat.map(c=>({term:c.front,definition:c.back,visual:c.visual}))},
  badgeName:"Penjelajah StudyQuest",celebrationMessage:required(closing.text,"penutup "+id)};
}
export function isStudioDraftJourney(lesson){
 return lesson?.blocks?.some(b=>b.block_type==="STORY_HOOK"&&b.content?.suku_journey?.format===STUDIO_DRAFT_JOURNEY)===true;
}
export function getDraftMissionExact(lessons,{topicName="",subtopic="",spCode=""}={}){
 const normalize=x=>String(x||"").normalize("NFKC").trim().toLowerCase().replace(/\s+/g," ");
 const topic=normalize(topicName), name=normalize(subtopic), sp=normalize(spCode);
 if(!topic||!name)return null;
 return lessons.find(l=>isStudioDraftJourney(l)&&normalize(l.meta?.topic)===topic&&normalize(l.meta?.subtopic)===name&&(!sp||
  l.blocks[0].content.suku_journey.spCodes.includes(sp)))||null;
}
