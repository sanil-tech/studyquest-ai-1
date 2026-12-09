import { PracticeSoundSwitch, useDraftPracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallCard } from "@/components/lesson/RecallCard";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import SukuTrail from "./SukuTrail";
import React, {useState} from "react";
import { Sprout, ArrowRight, Check, MapPin } from "lucide-react";
import { makePlacePack } from "../../../base44/shared/placeValueMission.mjs";

import storyArt from "@/assets/images/papan-label-kebun.webp";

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
function Trays({count, outside}) {
  return <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
    <div className="min-w-0 rounded-xl bg-emerald-50 p-3"><p className="mb-2 font-bold text-emerald-950">Dulang penuh · {count}</p>
      <div className="flex flex-wrap gap-1.5">{Array.from({length:count},(_,i)=><span key={i} className="grid w-12 shrink-0 grid-cols-5 gap-0.5 rounded border border-emerald-400 bg-white p-1" aria-hidden="true">{seeds.map(j=><i key={j} className="aspect-square rounded-full bg-amber-600"/>)}</span>)}</div>
    </div>
    <div className="min-w-0 rounded-xl bg-amber-50 p-3"><p className="mb-2 font-bold text-amber-950">Benih di luar · {outside}</p>
      <div className="flex flex-wrap gap-1.5">{outside?Array.from({length:outside},(_,i)=><span key={i} className="h-3 w-3 rounded-full bg-amber-600" aria-hidden="true"/>):<p className="text-sm">Tiada benih di luar.</p>}</div>
    </div>
  </div>;
}
function Prompt({question,next,nextLabel="Seterusnya",onCorrect}) {
  const [answer,setAnswer]=useState("");
  const correct=answer===question.answer;
  const askPlace=question.kind==="tempat";
  return <div className="space-y-4">
    <div className="rounded-2xl bg-emerald-50 p-4">
      <p className="mb-3 text-lg font-extrabold">{question.prompt}</p>
      <Tiles number={question.number} markedPlace={question.place} labels={false}/>
    </div>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label={askPlace?"Pilih nama tempat":"Pilih nilai"}>
      {question.options.map(v=><button key={v} type="button" disabled={correct} onClick={()=>{if(correct)return;setAnswer(v);if(v===question.answer)onCorrect?.();}} className={tile+" "+(answer===v?(correct?"border-emerald-700 bg-emerald-100 text-emerald-950":"border-amber-600 bg-amber-50 text-amber-950"):"border-slate-300 bg-white text-slate-900 hover:bg-slate-50")}>{v}</button>)}
    </div>
    {answer&&<p role="status" className="rounded-xl bg-slate-50 px-3 py-2">{correct?`Betul! ${question.feedback}`:question.hint}</p>}
    {correct&&next&&<button className={button} onClick={next}>{nextLabel}</button>}
  </div>;
}
function PlaceBoard({number,next}) {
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
    <p>Nombor pada label: <strong className="font-black">{number}</strong>. Pilih satu digit, kemudian ketik ruang tempatnya.</p>
    <div className="flex gap-3" aria-label="Label digit">{[1,0].map(i=><button className={tile+" "+(picked===i?"border-emerald-700 bg-emerald-100":"border-amber-300 bg-amber-50")} key={i} aria-pressed={picked===i} disabled={i in placed} onClick={()=>{setPicked(i);setHint("");}}>{digits[i]}</button>)}</div>
    <div className="grid grid-cols-2 gap-3">{["Puluh","Sa"].map((p,i)=><button key={p} className={tile+" border-emerald-300 bg-emerald-50"} onClick={()=>place(i)} disabled={i in placed}>{p} <span className="ml-2 text-xl">{placed[i]??"□"}</span></button>)}</div>
    {hint&&<p role="status">{hint}</p>}
    {done&&<button className={button} onClick={next}>Lihat contoh sifar</button>}
  </div>;
}
function PlaceFlash({question,next,last}) {
  const [shown,setShown]=useState(false);
  return <RecallCard title="Digit dan nilainya">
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

export default function PlaceValueMissionPreview({ plan }) {
  const pack=makePlacePack(plan);
  const [stage,setStage]=useState(0);
  const [tour,setTour]=useState(0);
  const [placed,setPlaced]=useState(false);
  const [flash,setFlash]=useState(0);
  const [question,setQuestion]=useState(0);
  const [extra,setExtra]=useState(false);
  const [done,setDone]=useState(false);
  const celebration=useDraftPracticeCelebration(stage===5&&!done&&question<5?(extra?5:0)+question:null);
  if(!pack)return null;
  const go=()=>setStage(i=>[1,3,4,2,5,5][i]);
  const narrate=[
    "Suku mahu melabel benih di kebun. Satu dulang penuh ada sepuluh benih. Boleh kamu bantu Suku susun digit pada label?",
    "Digit ialah angka yang kita guna untuk membentuk nombor. Lihat bagaimana dulang dan benih diwakili oleh digit.",
    "Sekarang giliran kamu menyusun digit pada papan label.",
    "Ingat 10 dulang penuh? Bersama-sama dulang itu berisi 100 benih.",
    "Lihat digit yang bergaris. Cuba jawab sebelum kamu selak kad.",
    "Lima latihan dahulu. Selepas itu kamu boleh tamat atau pilih lima cabaran bonus."
  ][stage];
  const activeQuestion=pack.questionSets[extra?1:0][question];
  return <article className="mx-auto max-w-4xl overflow-hidden rounded-[1.6rem] border border-emerald-200 bg-[#fcfbf5] text-slate-900 shadow-sm" aria-label="Pratonton Papan Label Kebun">
    <header className="bg-emerald-950 px-4 py-5 text-white sm:px-7 sm:py-6">
      <p className="mb-1 flex items-center gap-2 text-sm font-bold text-emerald-200"><Sprout className="h-4 w-4" aria-hidden="true"/> Kebun Suku Penyu · Bab 2 · SP 1.6.1</p>
      <h2 className="text-2xl font-black sm:text-4xl">Papan Label Kebun</h2>

    </header>
    <div className="space-y-5 p-4 sm:p-6"><SukuTrail stage={phases[stage]} furthest={phases[stage]} complete={done}/>
      {stage===0&&<MissionStoryFrame src={storyArt} alt="Suku Penyu menunjuk dua label kosong di atas meja kebun." width={1080} height={720} />}
      <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" aria-hidden="true"/>{narrate}</p>
      {stage===0&&<button className={button+" inline-flex items-center gap-2"} onClick={go}>Mula pengembaraan <ArrowRight className="h-4 w-4" aria-hidden="true"/></button>}
      {stage===1&&<div className="space-y-3">
        <Trays count={4} outside={6}/>
        <Tiles number={46} markedPlace={tour===1?"puluh":tour===2?"sa":""}/>
        <p role="status">{["Empat dulang penuh mewakili 40 benih. Enam benih di luar mewakili 6.","Digit 4 di tempat puluh. Nilainya 40, bukan 4.","Digit 6 di tempat sa. Nilainya 6. Tempat ialah nama ruang. Nilai ialah bilangannya."][tour]}</p>
        <button className={button} onClick={()=>tour===2?go():setTour(v=>v+1)}>{["Lihat digit 4","Lihat digit 6","Teroka nombor 100"][tour]}</button>
      </div>}
      {stage===2&&(!placed?<PlaceBoard number={pack.guided} next={()=>setPlaced(true)}/>:<div className="space-y-3">
        <Tiles number={60} markedPlace="sa"/><Trays count={6} outside={0}/><p>Digit 0 di tempat sa bermakna tiada benih di luar dulang. Nilainya 0.</p>
        <button className={button} onClick={go}>Buka kad imbas</button>
      </div>)}
      {stage===3&&<div className="space-y-3">
        <Trays count={10} outside={0}/><Tiles number={100} markedPlace="ratus"/>
        <p>Sepuluh puluh menjadi satu ratus. Digit 1 di tempat ratus bernilai 100. Digit 0 menunjukkan tiada baki puluh dan sa selepas dikumpulkan.</p>
        <button className={button} onClick={go}>Cuba pasang label</button>
      </div>}
      {stage===4&&<div className="space-y-3"><p className="text-sm font-bold">Kad {flash+1} daripada 4</p><PlaceFlash key={flash} question={pack.flash[flash]} last={flash===3} next={()=>flash===3?go():setFlash(v=>v+1)}/></div>}
      {stage===5&&(
        done?<div role="status" className="rounded-xl bg-emerald-50 p-4"><p className="flex items-center gap-2 text-xl font-black"><Check className="h-5 w-5" aria-hidden="true"/>Misi selesai!</p><p>Label kebun sudah siap. Terima kasih kerana membantu Suku!</p>
          <section className="mt-3 rounded-xl border border-emerald-200 bg-white p-3" aria-label="Semak diri">
            <h3 className="font-bold">Cuba sebut</h3>
            <p>Saya boleh sebut tempat digit. Saya boleh sebut nilainya.</p>
          </section>
          <p className="mt-3 text-sm">Dalam misi seterusnya, Suku mahu tahu dulang mana yang lebih banyak.</p></div>:
        !activeQuestion?<div className="space-y-3"><p className="font-bold">Lima latihan selesai. Mahu cuba lima soalan pilihan?</p><div className="flex flex-wrap gap-2"><button className={button} onClick={()=>{setExtra(true);setQuestion(0);}}>Cuba soalan pilihan</button><button className={tile+" border-emerald-700"} onClick={()=>setDone(true)}>Tamat misi</button></div></div>:
        <div className="space-y-3"><p className="text-sm font-bold">{extra?"Pilihan":"Teras"} · Soalan {question+1} daripada 5</p><PracticeSoundSwitch celebration={celebration}/><Prompt key={`${extra}-${question}`} question={activeQuestion} onCorrect={celebration.reward} next={()=>extra&&question===4?setDone(true):setQuestion(i=>i+1)} nextLabel={question===4?(extra?"Tamat misi":"Selesai latihan teras"):"Soalan seterusnya"}/></div>
      )}
      <details className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
        <summary className="cursor-pointer font-bold">Pelan AI untuk semakan</summary>
        <p className="my-2 text-slate-600">Data asal penjanaan; pratonton ini tidak merekod mata atau pencapaian.</p>
        <pre className="overflow-auto rounded-lg bg-slate-50 p-2" data-place-ai-plan>{JSON.stringify(pack.plan,null,2)}</pre>
      </details>
    </div>
  </article>;
}
