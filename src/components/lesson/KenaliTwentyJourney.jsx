import {useNumberPlayerChoices} from "@/components/lesson/useNumberSpokenChoices";
import SukuVoiceToggle from "@/components/lesson/SukuVoiceToggle";
import {MissionPersonalGreeting,NumberMissionPraise} from "./SukuMissionPersonal";
import SubtopicRewardNotice from "./SubtopicRewardNotice";
import SukuMissionSuccess from "./SukuMissionSuccess";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";
import React, { useEffect, useRef, useState } from "react";
import { markTwenty } from "../../../base44/shared/kenaliTwentyLearning.mjs";
import KenaliTwentyStory from "./KenaliTwentyStory";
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

function FlashCard({model,picked,onMark,revealed,onReveal}) {
  const answerRef=useRef(null);
  useEffect(()=>{
    if(revealed) answerRef.current?.focus();
  },[revealed]);
  return <div className="max-w-2xl [perspective:1000px]">
    <div className={"relative grid rounded-xl border-2 border-teal-600 [transform-style:preserve-3d] motion-safe:transition-transform motion-safe:duration-500 "+(revealed?"[transform:rotateY(180deg)]":"")}>
      <div className="relative col-start-1 row-start-1 rounded-xl bg-white p-3 [backface-visibility:hidden]" aria-hidden={revealed}>
        {revealed?<Trays groups={model.groups} challenge/>:
          <Trays groups={model.groups} picked={picked} mark={onMark} challenge freeMark/>}
      </div>
      <div className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-3 rounded-xl bg-teal-50 p-4 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]" aria-hidden={!revealed}>
        {revealed&&<>
          <p ref={answerRef} tabIndex={-1} className="text-xl font-bold text-teal-950"><strong className="text-3xl">{model.number}</strong> · {model.word}</p>
          <p>{twentyTotal(model.number)}</p>
        </>}
      </div>
    </div>
    <button type="button" className={optStyle+" mt-3"} aria-pressed={revealed} onClick={onReveal}>
      {revealed?"Lihat gambar semula":"Semak jumlah"}
    </button>
  </div>;
}

export default function KenaliTwentyJourney({lesson, preview=true, onCoreComplete, onBonusComplete, onMap}) {
  const get=t=>lesson.blocks.find(b=>b.block_type===t)?.content||{};
  const guide=get("CONCEPT_CPA").examples.filter(m=>m.number===13||m.number===20), practice=get("INTERACTIVE_PRACTICE").examples;
  const bank=get("KNOWLEDGE_CHECK").questions, flash=get("KEY_TAKEAWAY").models;
  const bridge=get("INTERACTIVE_PRACTICE").bridge;
  const [stage,S]=useState(-1), [index,I]=useState(0), [picked,P]=useState([]), [choice,C]=useState(null), [revealed,R]=useState(false), [finished,F]=useState(false);
  const voice=useTwentyVoice(lesson);
  const [reward,setReward]=useState(null),[bonusError,setBonusError]=useState("");
  const bonusAnswers=useRef([]);
  const coreAnswers=useRef([]), saving=useRef(false);
  const [saveState,setSaveState]=useState("idle");
  const saveCore=async()=>{
    if(!onCoreComplete||saving.current||saveState==="done")return;
    saving.current=true;setSaveState("saving");
    try {setReward(await onCoreComplete([...coreAnswers.current]));setSaveState("done");}
    catch {setSaveState("error");}
    finally {saving.current=false;}
  };
  const heading=useRef(null);
  useEffect(()=>{if(stage>=0)heading.current?.focus({preventScroll:true})},[stage]);
  const go=(n,i=0,clip)=>{S(n);I(i);P([]);C(null);R(false);voice.play(clip,{hold:clip==="guide"})};
  const current=stage===1?guide[index]:stage===2?practice[index]:stage===4?flash[index]:null;
  const q=bank[index];
  const askSlot=stage===5&&choice===null&&!finished?"question-"+index:null;
  const talking=useNumberPlayerChoices(voice.player,"twenty",askSlot,voice.enabled&&voice.last===askSlot?voice.urls[askSlot]:null,twentyQuizPrompt[q?.skill]??q?.stem,q?.options);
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
  const finish=()=>{F(true);voice.play("finish")};
  const nextQ=async ()=>{
    if(index===9&&onBonusComplete){
      if(saving.current)return;
      saving.current=true;setBonusError("");
      try{setReward(await onBonusComplete(bonusAnswers.current.slice(0,5)));}catch(e){setBonusError(e.message);return;}
      finally{saving.current=false;}
    }
    C(null);
    if(index===9){finish();return}
    if(index===4) void saveCore();
    I(index+1);
    voice.play(index===4?null:"question-"+(index+1));
  };
  return <section aria-label={preview?"Pratonton Kenali 11 hingga 20":"Kenali 11 hingga 20"} className="space-y-4 rounded-2xl border border-teal-100 bg-white p-4 text-slate-950 sm:p-6">
    {stage===5&&finished&&index>=9&&<SubtopicRewardNotice audioEnabled={voice.enabled} reward={reward} onMap={onMap}/>}
    {bonusError&&<p role="alert">{bonusError}</p>}
    <audio data-suku-voice ref={voice.player} preload="none" onError={voice.mediaError}/>
    <div className="flex items-center justify-between gap-3"><div className="min-w-0">
    <p className="text-sm font-bold uppercase text-teal-800">Kenali 11 hingga 20 · Suku Penyu</p>
    <h2 ref={heading} tabIndex={-1} className="text-2xl font-extrabold">{stage<0?"Jom susun guli!":ZERO_STAGES[stageTrail[stage]]}</h2>
    </div>{Object.keys(voice.urls).length>0&&<SukuVoiceToggle enabled={voice.enabled} onToggle={voice.toggle}/>}</div>
    {Object.keys(voice.urls).length>0&&<div className="flex flex-wrap gap-2">
      {voice.enabled&&voice.urls[voice.last]&&<button type="button" className={optStyle} onClick={voice.replay}>Dengar lagi</button>}
    </div>}
    {voice.failed&&<p role="status">Bacaan belum dapat dimainkan. Kamu masih boleh ikut arahan pada kad.</p>}
    {stage>=0&&<SukuTrail stage={stageTrail[stage]} furthest={stageTrail[stage]}/>}
    {stage<0&&<><MissionPersonalGreeting invitation={copy.greeting}/>{button("Mula pengembaraan",()=>go(0,0,"misi"))}</>}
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
    {stage===4&&current&&<>
      <p>Kad {index+1} / {flash.length}</p>
      {!revealed&&<p className="text-lg">{copy.flash}</p>}
      <FlashCard key={index} model={current} picked={picked}
        onMark={id=>P(v=>v.includes(id)?v:[...v,id])} revealed={revealed} onReveal={()=>{R(!revealed);voice.play(revealed?"flash":"total-"+current.number)}}/>
      {revealed&&button(index+1<flash.length?"Kad seterusnya":"Ke Pengukuhan: mula latihan",()=>index+1<flash.length?go(4,index+1,"flash"):go(5,0,"question-0"))}
    </>}
    {stage===5&&(finished?<div role="status"><h3 className="text-xl font-bold">Pengembaraan selesai!</h3>{index>5?<p>{copy.finish}</p>:<NumberMissionPraise mission="twenty"/>}</div>:index===5&&!revealed?<SukuMissionSuccess mission="twenty" audioEnabled={voice.enabled} closingUrl={voice.urls.finish}
      reward={preview?previewMissionAward("twenty"):reward} previewReward={preview} waiting={!!onCoreComplete&&saveState!=="done"}
      onMap={onMap||(()=>F(true))} onBonus={()=>{R(true);voice.play("question-5")}}/>:q&&<>
      <p>{index<5?"Latihan":"Pilihan"} · Soalan {1+index%5} / 5</p><h3 className="text-xl font-bold">{twentyQuizPrompt[q.skill]||q.stem}</h3>
      {q.cue&&<p className="text-3xl font-extrabold">{q.cue}</p>}
      {q.visual&&<Trays groups={q.visual} challenge/>}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{q.options.map((v,i)=><button data-suku-option-speaking={talking===i?"true":undefined} key={v} type="button" className={optStyle} disabled={choice===q.correct_index} onClick={()=>{
        C(i);const correct=i===q.correct_index;
        if(correct){if(index<5)coreAnswers.current[index]=i;else bonusAnswers.current[index-5]=i;}
        const auto=correct&&index!==4&&index!==9&&!!voice.urls["question-"+(index+1)];
        voice.play((correct?"answer-":"hint-")+index,{next:auto?nextQ:undefined});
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
