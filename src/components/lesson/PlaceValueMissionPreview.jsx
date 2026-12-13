import {useReviewedChoices} from "@/components/lesson/useNumberSpokenChoices";
import {NumberTouchPrompt} from "./NumberTouchPrompt";
import {MissionPersonalGreeting} from "./SukuMissionPersonal";
import {useReviewNumberProgress} from "@/lib/reviewNumberProgress";
import ReviewNarration,{ReviewNarrationSwitch,reviewQuestionSlot,useReviewAnswerAudio} from "@/components/lesson/ReviewNarration";
import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallCard } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import React, {useState} from "react";
import { Sprout, ArrowRight, MapPin } from "lucide-react";
import { makePlacePack, makePlaceQuestion, placeReviewFlashSlot } from "../../../base44/shared/placeValueMission.mjs";

const storyArt="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/8ee8406e5946b7ea85805868eafe9e36_misi-nilai-tempat.webp";

const button="min-h-12 rounded-xl px-4 py-2 font-bold text-white bg-emerald-800 hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";
const tile="min-h-12 rounded-xl border px-4 py-2 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";
const seeds = Array.from({length:10},(_,i)=>i);
const phases=[0,1,2,1,3,4];
const gridWrap="grid grid-cols-[repeat(var(--columns),minmax(0,1fr))] gap-2 sm:gap-3";
const positions=n=>n===100?["ratus","puluh","sa"]:["puluh","sa"];
const slots=n=>String(n).split("");
function Tiles({number, markedPlace="", labels=true}) {
  return <div className={gridWrap} style={{"--columns":positions(number).length}}>
    {positions(number).map((p,i)=><div key={p} className="min-w-0 rounded-xl border border-emerald-200 bg-white px-2 py-3 text-center">
      {labels&&<span className="mb-1 block text-sm font-bold capitalize text-emerald-900">{p}</span>}
      <span className={"text-3xl font-black tracking-tight "+(markedPlace===p?"underline decoration-4 underline-offset-4 text-emerald-950":"text-slate-700")}>{slots(number)[i]}</span>
    </div>)}
  </div>;
}
function SeedGroups({count, tray=false}) {
  if(!count)return <p className="text-sm">Tiada benih di luar.</p>;
  return <div className="flex flex-wrap items-center gap-2" role="img"
    aria-label={tray?count+" dulang penuh, sepuluh benih setiap dulang":count+" benih di luar dulang"}>
    {Array.from({length:count},(_,i)=>tray
      ?<span key={i} className="grid w-16 shrink-0 grid-cols-5 gap-0.5 rounded-md border border-[#925b29] bg-[#f8dbac] p-1 shadow-sm" aria-hidden="true">
        {seeds.map(j=><i key={j} className="aspect-square rounded-[65%_45%] border border-[#73421a] bg-[#aa692e]"/>)}
      </span>
      :<span key={i} className="size-4 shrink-0 rounded-[65%_45%] border border-[#73421a] bg-[#aa692e]" aria-hidden="true"/>)}
  </div>;
}

function PlaceBreakdown({number, focus=""}) {
  const parts=[
    {place:"puluh", name:"Puluh", digit:Math.floor(number/10), tone:"border-emerald-300 bg-emerald-50 text-emerald-950"},
    {place:"sa", name:"Sa", digit:number%10, tone:"border-amber-300 bg-amber-50 text-amber-950"}
  ];
  return <div className="space-y-3">
    <p className="text-lg font-bold">Lihat nombor <span className="text-3xl tabular-nums">{number}</span>.</p>
    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      {parts.map(({place,name,digit,tone})=>{
        const isTens=place==="puluh";
        return <section key={place} data-place-model={place} aria-label={"Tempat "+place}
          className={"min-w-0 space-y-3 rounded-2xl border p-3 sm:p-4 "+tone+(place===focus?" ring-2 ring-current ring-offset-2":"")}>
          <h3 className="text-lg font-extrabold">Tempat {name.toLowerCase()}</h3>
          <div className="space-y-2">
            <p className="font-medium">{isTens?digit+" dulang penuh · 10 benih setiap dulang":digit?digit+" benih di luar dulang":"Tiada benih di luar dulang"}</p>
            {digit>0&&<SeedGroups count={digit} tray={isTens}/>}
          </div>
          <div className="flex flex-wrap gap-2 border-t border-current/30 pt-2">
            <p className="rounded-lg bg-white/85 px-2 py-1">Digit <strong className="text-xl">{digit}</strong></p>
            <p className="rounded-lg bg-white/85 px-2 py-1">Nilai <strong className="text-xl">{isTens?digit*10:digit}</strong></p>
          </div>
        </section>;
      })}
    </div>
    <p className="rounded-xl bg-white px-3 py-2 text-center text-lg font-extrabold tabular-nums">{number-number%10} + {number%10} = {number}</p>
  </div>;
}

function Prompt({question,next,nextLabel="Seterusnya",onCorrect,audioIndex,audioStem}) {
  const voice=useReviewAnswerAudio();
  const [answer,setAnswer]=useState("");
  const correct=answer===question.answer;
  const askPlace=question.kind==="tempat";
  const spoken=useReviewedChoices("place",!answer?(audioStem?audioStem+"-soalan":reviewQuestionSlot(audioIndex,"ask")):null,question.prompt,question.options);
  return <div className="space-y-4">
    <ReviewNarration slot={audioStem?audioStem+"-"+(!answer?"soalan":correct?"jawapan":"petunjuk"):reviewQuestionSlot(audioIndex,!answer?"ask":correct?"correct":"retry")} waiting={voice.waiting} onClock={spoken.onClock}/>
    <div className="rounded-2xl bg-emerald-50 p-4">
      <p className="mb-3 text-lg font-extrabold">{question.prompt}</p>
      <Tiles number={question.number} markedPlace={question.place} labels={false}/>
    </div>
    <div className="sq-choice-row" role="group" aria-label={askPlace?"Pilih nama tempat":"Pilih nilai"}>
      {question.options.map((v,i)=><button data-suku-option-speaking={spoken.talking===i?"true":undefined} key={v} type="button" disabled={correct} onClick={()=>{if(correct)return;setAnswer(v);if(v===question.answer)voice.reward(onCorrect);}} className={tile+" "+(answer===v?(correct?"border-emerald-700 bg-emerald-100 text-emerald-950":"border-amber-600 bg-amber-50 text-amber-950"):"border-slate-300 bg-white text-slate-900 hover:bg-slate-50")}>{v}</button>)}
    </div>
    {answer&&<p role="status" className="rounded-xl bg-slate-50 px-3 py-2">{correct?`Betul! ${question.feedback}`:question.hint}</p>}
    {correct&&next&&<button className={button} onClick={()=>next(answer)}>{nextLabel}</button>}
  </div>;
}
function PlaceBoard({number,next,renderAudio}) {
  const [picked,setPicked]=useState(null);
  const [placed,setPlaced]=useState({});
  const [hint,setHint]=useState("");
  const done=Object.keys(placed).length===2;
  const digits=slots(number);
  function place(i){
    if(picked===null){setHint("Pilih satu label digit dahulu.");return;}
    if(picked!==i){setHint(i===0?"Cuba ruang sa untuk digit yang dipilih.":"Cuba ruang puluh untuk digit yang dipilih.");return;}
    setPlaced(p=>({...p,[i]:digits[i]}));setPicked(null);setHint("Label di tempat yang betul.");
  }
  return <div className="space-y-3">
    {done?renderAudio?.("cuba-label-"+number+"-siap"):<NumberTouchPrompt name="place"/>}
    <p>Nombor pada label: <strong className="font-black">{number}</strong></p>
    <div className="sq-choice-row sq-choice-row--numbers" role="group" aria-label="Label digit">{[1,0].map(i=><button type="button" className={tile+" "+(picked===i?"border-emerald-700 bg-emerald-100":"border-amber-300 bg-amber-50")} key={i} aria-pressed={picked===i} disabled={i in placed} onClick={()=>{setPicked(i);setHint("");}}>{digits[i]}</button>)}</div>
    <div className="grid grid-cols-2 gap-3">{["Puluh","Sa"].map((p,i)=><button type="button" key={p} className={tile+" border-emerald-300 bg-emerald-50"} onClick={()=>place(i)} disabled={i in placed}>{p} <span className="ml-2 text-xl">{placed[i]??"□"}</span></button>)}</div>
    {hint&&<p role="status">{hint}</p>}
    {done&&<button className={button} onClick={next}>Semak nilai digit</button>}
  </div>;
}
function PlaceFlash({question,next,last,renderAudio}) {
  const [shown,setShown]=useState(false);
  return <RecallCard title="Digit dan nilainya">
    {renderAudio?.(placeReviewFlashSlot(question,shown))}
    <button type="button" aria-pressed={shown} onClick={()=>setShown(v=>!v)}
      className={tile+" block w-full border-emerald-300 bg-white p-4 text-left hover:border-emerald-700"}>
      <span className="block text-sm text-emerald-800">{shown?"Jawapan":"Soalan"}</span>
      {shown ? <span className="my-3 block text-xl font-black text-emerald-950">{question.feedback}</span> : <>
        <span className="my-2 block text-lg">{question.prompt}</span>
        <span className="flex flex-wrap gap-1.5" aria-label={"Nombor "+question.number+"; digit "+question.digit+" bergaris"}>
          {positions(question.number).map((p,i)=><span key={p} className={"min-w-10 rounded-lg bg-emerald-50 px-2 py-1 text-center text-3xl "+(question.place===p?"underline decoration-4 underline-offset-4":"")}>{slots(question.number)[i]}</span>)}
        </span>
      </>}
      <span className="mt-3 block text-sm font-semibold text-emerald-900">{shown?"Ketik kad untuk lihat soalan semula.":"Fikir dahulu. Kemudian ketik kad untuk lihat jawapan."}</span>
    </button>
    {shown&&<button type="button" className={button} onClick={next}>{last?"Mula pengukuhan":"Kad seterusnya"}</button>}
  </RecallCard>;
}

export default function PlaceValueMissionPreview({ plan, onMap }) {
  const progress=useReviewNumberProgress();
  const pack=makePlacePack(plan);
  const [stage,setStage]=useState(0);
  const [tour,setTour]=useState(0);
  const [edge,setEdge]=useState(0);
  const [placed,setPlaced]=useState(false);
  const [flash,setFlash]=useState(0);
  const [question,setQuestion]=useState(0);
  const [extra,setExtra]=useState(false);
  const [done,setDone]=useState(false);
  const celebration=useDraftPracticeCelebration(stage===5&&!done&&question<5?(extra?5:0)+question:null);
  if(!pack)return null;
  const go=()=>setStage(i=>[1,3,4,2,5,5][i]);
  const narrate=[
    "Suku ada benih dalam dulang dan benih di luar dulang. Dua label masih kosong. Mari bantu Suku letakkan digit di tempat yang betul.",
    "Lihat nombor pada label. Kedudukan setiap digit menentukan nilainya.",
    "Sekarang kamu pula. Pilih digit dan letakkan di tempat yang betul.",
    "Mari lihat apa yang berlaku apabila tiada benih di luar atau apabila ada tepat seratus benih.",
    "Lihat digit yang bergaris. Cuba jawab sebelum kamu selak kad.",
    "Lima latihan dahulu. Selepas itu kamu boleh tamat atau pilih lima cabaran bonus."
  ][stage];
  const activeQuestion=pack.questionSets[extra?1:0][question];
  return <article className="sq-lesson-frame overflow-hidden rounded-[1.6rem] border border-emerald-200 bg-[#fcfbf5] text-slate-900 shadow-sm" aria-label="Pratonton Papan Label Kebun">
    <header className="bg-emerald-950 px-4 py-5 text-white sm:px-7 sm:py-6">
      <p className="mb-1 flex items-center gap-2 text-sm font-bold text-emerald-200"><Sprout className="h-4 w-4" aria-hidden="true"/> Kebun Suku Penyu · Bab 2 · SP 1.6.1</p>
      <h2 className="text-2xl font-black sm:text-4xl">Papan Label Kebun</h2>

    </header>
    <div className="space-y-5 p-4 sm:p-6"><SukuTrail stage={phases[stage]} furthest={phases[stage]} complete={done||stage===5&&(question>=5||extra)}/>
      <ReviewNarrationSwitch/><ReviewNarration slot={stage===0?"misi":stage===1?["teroka-puluh-sa","teroka-digit-puluh","teroka-digit-sa"][tour]:stage===3?["teroka-sifar","teroka-seratus"][edge]:null}/>
      {stage===0&&<MissionPersonalGreeting/>}
      {stage===0&&<MissionStoryFrame src={storyArt} alt="Suku Penyu menunjuk benih. Empat dulang penuh di kiri, enam benih di luar di kanan, dan dua label kosong di hadapan." width={1536} height={1024} />}
      <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" aria-hidden="true"/>{narrate}</p>
      {stage===0&&<button className={button+" inline-flex items-center gap-2"} onClick={go}>Mula pengembaraan <ArrowRight className="h-4 w-4" aria-hidden="true"/></button>}
      {stage===1&&<div className="space-y-3">
        <PlaceBreakdown number={46} focus={tour===1?"puluh":tour===2?"sa":""}/>
        <p role="status">{[
          "Empat dulang penuh ada 40 benih. Ada 6 benih di luar. Semuanya 46.",
          "Digit 4 di tempat puluh. Nilainya 40.",
          "Digit 6 di tempat sa. Nilainya 6. Puluh dan sa ialah nama tempat, bukan nilai digit."
        ][tour]}</p>
        <button type="button" className={button} onClick={()=>tour===2?go():setTour(v=>v+1)}>{["Lihat digit 4","Lihat digit 6","Lihat contoh sifar"][tour]}</button>
      </div>}
      {stage===2&&(!placed?<PlaceBoard number={pack.guided} renderAudio={slot=><ReviewNarration slot={slot}/>} next={()=>setPlaced(true)}/>:
        <Prompt audioStem={"cuba-nilai-"+pack.guided} question={makePlaceQuestion(pack.guided,"puluh","nilai",1)} next={go} nextLabel="Buka kad imbas"/>)}
      {stage===3&&(edge===0?<div className="space-y-3">
        <PlaceBreakdown number={60} focus="sa"/>
        <p>Digit 0 di tempat sa. Tiada benih di luar dulang. Nilai digit 0 ialah 0.</p>
        <button type="button" className={button} onClick={()=>setEdge(1)}>Lihat nombor 100</button>
      </div>:<div className="space-y-3">
        <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
          <p className="font-bold">10 dulang penuh membentuk satu kumpulan seratus.</p>
          <SeedGroups count={10} tray/>
        </div>
        <Tiles number={100} markedPlace="ratus"/>
        <p>Digit 1 di tempat ratus. Nilainya 100. Tiada baki puluh dan sa, jadi kedua-dua tempat itu diisi 0.</p>
        <button type="button" className={button} onClick={go}>Cuba pasang label</button>
      </div>)}
      {stage===4&&<div className="space-y-3"><p className="text-sm font-bold">Kad {flash+1} daripada 4</p><PlaceFlash renderAudio={slot=><ReviewNarration slot={slot}/>} key={flash} question={pack.flash[flash]} last={flash===3} next={()=>flash===3?go():setFlash(v=>v+1)}/></div>}
      {stage===5&&(
        done?<SukuMissionSuccess mission="place" onMap={onMap}/>:
        !activeQuestion?<SukuMissionSuccess mission="place" onMap={onMap} onBonus={()=>{setExtra(true);setQuestion(0);}}/>:
        <div className="space-y-3"><p className="text-sm font-bold">{extra?"Pilihan":"Teras"} · Soalan {question+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><Prompt audioIndex={(extra?5:0)+question} key={`${extra}-${question}`} question={activeQuestion} onCorrect={celebration.reward} next={answer=>progress.take((extra?5:0)+question,answer,()=>extra&&question===4?setDone(true):setQuestion(i=>i+1))} nextLabel={question===4?(extra?"Tamat misi":"Selesai latihan teras"):"Soalan seterusnya"}/></div>
      )}
      <details className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
        <summary className="cursor-pointer font-bold">Pelan AI untuk semakan</summary>
        <p className="my-2 text-slate-600">Data asal penjanaan; pratonton ini tidak merekod mata atau pencapaian.</p>
        <pre className="overflow-auto rounded-lg bg-slate-50 p-2" data-place-ai-plan>{JSON.stringify(pack.plan,null,2)}</pre>
      </details>
    </div>
  </article>;
}
