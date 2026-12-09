import SukuMissionSuccess from "@/components/lesson/SukuMissionSuccess";
import { usePracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { RecallReveal } from "@/components/lesson/RecallCard";
import React, { useEffect, useRef, useState } from "react";
import { markTwenty } from "../../../base44/shared/kenaliTwentyLearning.mjs";
import KenaliTwentyStory from "./KenaliTwentyStory";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import SukuTrail from "./SukuTrail";
import { ZERO_STAGES } from "@/lib/kenaliSifarJourney";
import { useTwentyVoice } from "./useTwentyVoice";
import { TWENTY_COPY as copy, twentyWord, twentyTotal, twentyQuizPrompt, twentySayAnswer } from "../../../base44/shared/kenaliTwentyAudio.mjs";

const nextStyle="min-h-12 rounded-xl bg-teal-800 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800";
const optStyle="min-h-12 rounded-xl border border-teal-700 bg-white px-4 py-2 text-lg font-bold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const stageTrail=[0,1,2,2,3,4];

function Trays({groups,picked=[],mark,labels=false,challenge=false,freeMark=false,speaking=false}) {
  return <div className="grid max-w-2xl gap-3 sm:grid-cols-2" aria-label="Dua bekas guli">
    {groups.map((count,g)=><section key={g} aria-label={g===0?"Bekas pertama":"Bekas kedua"} className="min-w-0 rounded-xl border-2 border-teal-200 bg-teal-50 p-2">
      <p className="mb-2 font-semibold">{g===0?(challenge?"Bekas pertama":"Kumpulan 10"):(challenge?"Bekas kedua":"Guli di bekas kedua")}</p>
      <div className="grid grid-cols-5 gap-1">
      {Array.from({length:10},(_,i)=>{
        const id=g*10+i, present=i<count, seen=picked.includes(id), current=!freeMark&&id===picked.length;
        const inner=<span className={"mx-auto flex aspect-square w-7 max-w-full items-center justify-center rounded-full border-2 text-xs font-bold "+(seen?"border-teal-800 bg-amber-200":present?"border-teal-800 bg-teal-300":"border-dashed border-slate-300 bg-white")}>{seen?(labels?id+1:"✓"):null}</span>;
        return present&&mark?<button key={id} className={"min-h-11 rounded-md "+(current?"ring-2 ring-teal-800":"")} type="button"
          aria-label={seen?"Guli sudah dikira":current?"Guli seterusnya":"Guli belum dikira"} aria-disabled={speaking||(freeMark?seen:!current)} onClick={()=>mark(id)}>{inner}</button>:
          <span key={id} className="grid min-h-11 place-items-center" aria-hidden={!present} role={present?"img":undefined} aria-label={present?"Sebiji guli":undefined}>{inner}</span>;
      })}
      </div>
    </section>)}
  </div>;
}


export default function KenaliTwentyJourney({lesson, preview=true, onCoreComplete,onMap}) {
  const get=t=>lesson.blocks.find(b=>b.block_type===t)?.content||{};
  const guide=get("CONCEPT_CPA").examples.filter(m=>m.number===13||m.number===20), practice=get("INTERACTIVE_PRACTICE").examples;
  const bank=get("KNOWLEDGE_CHECK").questions, flash=get("KEY_TAKEAWAY").models;
  const bridge=get("INTERACTIVE_PRACTICE").bridge;
  const [stage,S]=useState(-1), [index,I]=useState(0), [picked,P]=useState([]), [choice,C]=useState(null), [revealed,R]=useState(false), [finished,F]=useState(false);
  const voice=useTwentyVoice(lesson);
  const celebration=usePracticeCelebration(stage===5&&!finished&&(index!==5||revealed)?index:null,voice.enabled);
  const coreAnswers=useRef([]), saving=useRef(false);
  const [saveState,setSaveState]=useState("idle");
  const saveCore=async()=>{
    if(!onCoreComplete||saving.current||saveState==="done")return;
    saving.current=true;setSaveState("saving");
    try {await onCoreComplete([...coreAnswers.current]);setSaveState("done");}
    catch {setSaveState("error");}
    finally {saving.current=false;}
  };
  const heading=useRef(null);
  useEffect(()=>{if(stage>=0)heading.current?.focus({preventScroll:true})},[stage]);
  const go=(n,i=0,clip)=>{S(n);I(i);P([]);C(null);R(false);voice.play(clip,{hold:clip==="guide"})};
  const current=stage===1?guide[index]:stage===2?practice[index]:stage===4?flash[index]:null;
  const q=bank[index];
  const name=(n,word)=><p className="text-xl font-bold text-teal-950"><strong className="text-3xl">{n}</strong> · {word}</p>;
  const button=(label,action,disabled=false)=><button type="button" className={nextStyle+" disabled:opacity-60"} disabled={disabled} onClick={action}>{label}</button>;
  const mark=i=>{
    if(voice.speaking)return;
    const next=markTwenty(picked,i,current.number);
    if(next===picked)return;
    const n=next.length;
    P(next);
    if(n===10)voice.play("ten",{hold:true});
    else if(stage===1)voice.play(n===current.number?"total-"+n:"number-"+n,{hold:true});
    else if(n===current.number)voice.play("check");
  };
  const finish=()=>{celebration.stop();F(true);voice.stop()};
  const nextQ=()=>{
    celebration.stop();C(null);
    if(index===9){finish();return}
    if(index===4) void saveCore();
    I(index+1);
    if(index===4)voice.stop();else voice.play("question-"+(index+1));
  };
  return <section aria-label={preview?"Pratonton Kenali 11 hingga 20":"Kenali 11 hingga 20"} className="space-y-4 rounded-2xl border border-teal-100 bg-white p-4 text-slate-950 sm:p-6">
    <audio ref={voice.player} preload="none" onError={voice.mediaError}/>
    <p className="text-sm font-bold uppercase text-teal-800">Kenali 11 hingga 20 · Suku Penyu</p>
    <h2 ref={heading} tabIndex={-1} className="text-2xl font-extrabold">{stage<0?"Jom susun guli!":ZERO_STAGES[stageTrail[stage]]}</h2>
    {(Object.keys(voice.urls).length>0||stage===5)&&<div className="flex flex-wrap gap-2">
      <button type="button" className={optStyle} onClick={()=>{celebration.stop();voice.toggle();}}>Suara: {voice.enabled?"hidup":"senyap"}</button>
      {voice.enabled&&voice.urls[voice.last]&&<button type="button" className={optStyle} onClick={()=>{celebration.stop();voice.replay();}}>Dengar lagi</button>}
    </div>}
    {voice.failed&&<p role="status">Bacaan belum dapat dimainkan. Kamu masih boleh ikut arahan pada kad.</p>}
    <SukuTrail stage={stage<0?0:stageTrail[stage]} furthest={stage<0?0:stageTrail[stage]} complete={finished||stage===5&&index>=5}/>
    {stage<0&&(preview?<div className="grid max-w-3xl grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-4 sm:p-4">
      <img src={sukuPortrait} width="72" height="72" alt="Suku Penyu" className="size-14 rounded-full border-2 border-white bg-emerald-100 object-cover sm:size-[72px]"/>
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-bold text-teal-900">Suku Penyu</p>
        <p className="text-lg leading-relaxed">Jom ke meja guli! Ada dua bekas menanti kita.</p>
      </div>
      <div className="col-span-2">{button("Mula pengembaraan",()=>go(0))}</div>
    </div>:<><p className="text-lg">{copy.greeting}</p>{button("Mula pengembaraan",()=>go(0,0,"misi"))}</>)}
    {stage===0&&<>
      <KenaliTwentyStory/>
      <div className="max-w-3xl space-y-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3">
        <p className="font-bold text-teal-900">Misi Suku Penyu</p>
        <p className="text-lg">{copy.mission}</p>
      </div>
      {button("Ke Teroka: bilang dengan Suku",()=>go(1,0,"guide"))}
    </>}
    {(stage===1||stage===2)&&current&&<>
      <p className="text-lg">{stage===1?copy.guide:copy.practice}</p>
      <Trays groups={current.groups} picked={picked} labels={stage===1} mark={mark} speaking={voice.speaking} challenge={stage===2}/>
      {stage===1&&picked.length>0&&picked.length<current.number&&name(picked.length,twentyWord(picked.length))}
      {picked.length===10&&<p role="status" className="font-bold">{copy.ten}</p>}
      {picked.length===current.number&&<>
        {stage===2&&!revealed?<><p>{copy.check}</p>{button("Semak jumlah",()=>{R(true);voice.play("total-"+current.number)})}</>:<>
          {name(current.number,current.word)}<p>{twentyTotal(current.number)}</p>
          {button(index+1<(stage===1?guide:practice).length?"Seterusnya":stage===1?"Ke Cuba: bilang sendiri":"Padan bersama Suku",()=>index+1<(stage===1?guide:practice).length?go(stage,index+1,stage===1?"guide":"practice"):go(stage+1,0,stage===1?"practice":"bridge"),voice.speaking)}
        </>}
      </>}
    </>}
    {stage===3&&bridge&&<>
      <h3 className="text-xl font-bold">Padan Bersama</h3>
      {index===0?<><p>{copy.bridge}</p><Trays groups={bridge.example.groups} challenge/>
        {name(bridge.example.number,bridge.example.word)}
        {button("Cuba satu padanan",()=>go(3,1,"bridgeTry"))}</>:
        <><p>Dengar atau baca. Ketik angka yang sepadan.</p><p className="text-2xl font-bold">{bridge.tryWord}</p>
          <div className="grid grid-cols-3 gap-2">{bridge.tryOptions.map(v=><button key={v} type="button" className={optStyle}
            disabled={choice===bridge.correct} onClick={()=>{C(v);voice.play(v===bridge.correct?"bridgeRight":"bridgeHint")}}>{v}</button>)}</div>
          {choice!==null&&<p role="status">{choice===bridge.correct?copy.bridgeRight:copy.bridgeHint}</p>}
          {choice===bridge.correct&&button("Ke Ingat: buka kad imbas",()=>go(4,0,"flash"))}
        </>}
    </>}
    {stage===4&&current&&<RecallReveal title={"Kad "+(index+1)+" daripada "+flash.length}
      prompt={copy.flash} answer={<><p className="text-xl"><strong className="text-3xl">{current.number}</strong> · {current.word}</p><p>{twentyTotal(current.number)}</p></>}
      revealed={revealed} toggleLabel="Semak jumlah" retryLabel="Lihat gambar semula"
      onReveal={()=>{R(!revealed);voice.play(revealed?"flash":"total-"+current.number);}}
      onNext={()=>index+1<flash.length?go(4,index+1,"flash"):go(5,0,"question-0")}
      nextLabel={index+1<flash.length?"Kad seterusnya":"Mula pengukuhan"}>
      <Trays groups={current.groups} picked={picked} mark={revealed?undefined:id=>P(v=>v.includes(id)?v:[...v,id])} challenge freeMark/>
    </RecallReveal>}
    {stage===5&&(finished||index===5&&!revealed?<SukuMissionSuccess mission="twenty" onMap={onMap} waiting={saveState==="saving"||saveState==="error"} onBonus={!finished?()=>{R(true);voice.play("question-5")}:undefined} clips={get("STORY_HOOK").suku_audio} audioEnabled={voice.enabled&&!finished}/>:q&&<>
      <p>{index<5?"Latihan":"Pilihan"} · Soalan {1+index%5} / 5</p><h3 className="text-xl font-bold">{twentyQuizPrompt[q.skill]||q.stem}</h3>
      {q.cue&&<p className="text-3xl font-extrabold">{q.cue}</p>}
      {q.visual&&<Trays groups={q.visual} challenge/>}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{q.options.map((v,i)=><button key={v} type="button" className={optStyle} disabled={choice===q.correct_index} onClick={()=>{
        if(choice===q.correct_index)return;
        C(i);const correct=i===q.correct_index;
        if(correct&&index<5)coreAnswers.current[index]=i;
        const auto=correct&&index!==4&&index!==9&&!!voice.urls["question-"+(index+1)];
        if(!correct){voice.play("hint-"+index);return;}
        voice.stop();celebration.reward(()=>voice.play("answer-"+index,{next:auto?nextQ:undefined}));
      }}>{v}</button>)}</div>
      {choice!==null&&<p role="status">{choice===q.correct_index?twentySayAnswer(q):"Cuba lagi. "+q.hint}</p>}
      {choice===q.correct_index&&button(index===9?"Tamat pengembaraan":index===4?"Lihat ringkasan":"Soalan seterusnya",nextQ)}
    </>)}
    {!preview&&saveState==="saving"&&<p role="status">Menyimpan kemajuan…</p>}
    {!preview&&saveState==="done"&&<p role="status">Kemajuan disimpan.</p>}
    {!preview&&saveState==="error"&&<div><p role="status">Kemajuan belum disimpan.</p>{button("Cuba simpan semula",saveCore)}</div>}
    {preview&&<p className="border-t border-teal-100 pt-3 text-sm text-slate-600">Pratonton draf sahaja. Tiada rekod kemajuan disimpan.</p>}
  </section>;
}
