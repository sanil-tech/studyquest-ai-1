import React, { useState } from "react";
import storybook from "@/assets/images/story_guli_bakul_bilik_1796077480061.jpg";
import { NUMBER_WORDS } from "../../../base44/shared/kenaliTenLearning.mjs";

const tabs=["Misi","Teroka","Cuba","Ingat","Pengukuhan"];
const box="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-6";
const btn="min-h-11 rounded-xl border border-emerald-700 px-4 py-2 font-semibold text-emerald-950 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";
function Marbles({count,scatter=false,marks=[],onMark}) {
  return <span role="group" aria-label="Rajah guli" className={"grid max-w-md grid-cols-5 gap-2 rounded-2xl bg-emerald-50 p-3 "+(scatter?"pb-7":"")}>
    {Array.from({length:count},(_,i)=>{
      const picked=marks.includes(i), style=scatter?{marginTop:(i*13%4)*5}:undefined;
      const body=<span className={"mx-auto flex size-8 items-center justify-center rounded-full border-2 border-emerald-900 text-sm font-bold "+(picked?"bg-amber-200":"bg-teal-400 shadow-inner shadow-white/80")}>{picked?"✓":null}</span>;
      return onMark?<button key={i} type="button" style={style} className="min-h-11 min-w-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800" aria-label={"Guli "+(i+1)+(picked?", sudah dikira":"")} aria-pressed={picked} onClick={()=>onMark(i)}>{body}</button>:
      <span key={i} role="img" aria-label="Satu biji guli" style={style}>{body}</span>;
    })}
  </span>;
}
function Options({options,chosen,locked,onChoose}) {
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
    {options.map((v,i)=><button key={v} type="button" className={btn+" "+(chosen===i?"bg-emerald-100":"")} aria-pressed={chosen===i} disabled={locked} onClick={()=>onChoose(i)}>{v}</button>)}
  </div>;
}
export default function KenaliTenJourney({lesson}) {
  const data=(t)=>lesson.blocks.find(b=>b.block_type===t)?.content||{};
  const story=data("STORY_HOOK"), objective=data("LEARNING_OBJECTIVE"), concept=data("CONCEPT_CPA");
  const summary=data("KEY_TAKEAWAY"), bank=data("KNOWLEDGE_CHECK").questions||[];
  const [stage,setStage]=useState(-1), [unlocked,setUnlocked]=useState(0), [conceptIdx,setConceptIdx]=useState(0), [marks,setMarks]=useState([]);
  const [practice,setPractice]=useState(0), [flash,setFlash]=useState(0), [flipped,setFlipped]=useState(false);
  const [part,setPart]=useState(0), [index,setIndex]=useState(0), [choice,setChoice]=useState(null);
  const [practiceChoice,setPracticeChoice]=useState(null), [result,setResult]=useState(false), [finished,setFinished]=useState(false);
  const cards=[concept.concrete,concept.pictorial,concept.abstract], c=cards[conceptIdx], p=data("INTERACTIVE_PRACTICE").seed_data?.pairs||[];
  const q=bank[part*5+index], flashcard=summary.flashcards?.[flash];
  const countForPractice=p[practice]?.count;
  const practiceCorrect=practice%3;
  const practiceOptions=[countForPractice-1,countForPractice+1].map(String);
  practiceOptions.splice(practiceCorrect,0,String(countForPractice));
  const next=()=>{setUnlocked(u=>Math.max(u,stage+1));setStage(stage+1)};
  if(stage<0)return <section className={box}><h2 className="text-2xl font-bold">Kenali 1 hingga 10</h2><p className="my-3">Suku Penyu mengajak kamu mengira guli.</p><button type="button" className={btn} onClick={()=>setStage(0)}>Mula pengembaraan</button></section>;
  return <section className={box+" space-y-4"}>
    <h2 className="text-2xl font-bold">Kenali 1 hingga 10: {tabs[stage]}</h2>
    <p className="font-semibold text-emerald-900">Suku Penyu</p>
    <nav aria-label="Tahap pengembaraan" className="flex flex-wrap gap-2">{tabs.map((t,i)=><button type="button" key={t} disabled={i>unlocked} className={btn+" disabled:opacity-40"} aria-current={stage===i?"step":undefined} onClick={()=>setStage(i)}>{t}</button>)}</nav>
    {stage===0&&<><img src={storybook} alt="Aina dan Adam bermain guli di dalam bilik." className="max-h-64 w-full rounded-xl object-cover"/><p>{story.story_text}</p><p className="font-semibold">{objective.i_can_statement}</p><button className={btn} onClick={next}>Teroka cara membilang</button></>}
    {stage===1&&<><h3 className="text-lg font-bold">{c.title}</h3><p>{c.explanation}</p>
      <Marbles count={c.count} marks={marks} onMark={i=>setMarks(ids=>ids.includes(i)?ids:[...ids,i])}/>
      <p role="status">{marks.length===c.count?("Jumlah: "+c.count+" · "+NUMBER_WORDS[c.count]+". Nombor terakhir itulah jumlahnya."):("Sudah dikira: "+marks.length)}</p>
      {marks.length===c.count&&<button className={btn} onClick={()=>{if(conceptIdx===2)next();else{setConceptIdx(conceptIdx+1);setMarks([])}}}>{conceptIdx===2?"Teruskan ke Cuba":"Cuba kumpulan seterusnya"}</button>}</>}
    {stage===2&&p.length>0&&<><p>Kad {practice+1} daripada {p.length}. Kira guli, kemudian pilih angka.</p>
      <Marbles count={p[practice].count}/><Options options={practiceOptions} chosen={practiceChoice} locked={practiceChoice===practiceCorrect} onChoose={setPracticeChoice}/>
      {practiceChoice!==null&&<p role="status">{practiceChoice===practiceCorrect?"Betul. "+p[practice].count+" · "+NUMBER_WORDS[p[practice].count]+".":"Cuba lagi. Tunjuk dan kira setiap guli sekali."}</p>}
      {practiceChoice===practiceCorrect&&<button className={btn} onClick={()=>{if(practice===p.length-1)next();else{setPractice(practice+1);setPracticeChoice(null)}}}>{practice===p.length-1?"Teruskan ke Ingat":"Kad seterusnya"}</button>}</>}
    {stage===3&&flashcard&&<><p>{summary.memory_tip}</p>
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-5">{NUMBER_WORDS.slice(1).map((w,i)=><span key={w} className="rounded-md bg-emerald-50 p-2">{i+1} · {w}</span>)}</div>
      <p>Kad imbas {flash+1} daripada {summary.flashcards.length}</p>
      <button className={btn+" block w-full text-left"} aria-pressed={flipped} onClick={()=>setFlipped(x=>!x)}>
        {flipped?<strong>{flashcard.definition}</strong>:<><span>Berapa biji guli? Ketik untuk semak.</span><Marbles count={flashcard.count}/></>}
      </button>
      <div className="flex flex-wrap gap-2">{summary.flashcards.map((_,i)=><button className={btn} key={i} onClick={()=>{setFlash(i);setFlipped(false)}}>Kad {i+1}</button>)}</div>
      <button className={btn} onClick={next}>Mula Pengukuhan</button></>}
    {stage===4 && (finished?<p role="status">Pengembaraan selesai. Tahniah!</p>:result?<><h3>{part===0?"Pengukuhan selesai":"Laluan Rahsia selesai"}</h3>
      {part===0&&<button className={btn} onClick={()=>{setPart(1);setIndex(0);setChoice(null);setResult(false)}}>Buka Laluan Rahsia (pilihan)</button>}
      <button className={btn} onClick={()=>setFinished(true)}>Tamat pengembaraan</button></>:q&&<>
      <p>{part===0?"Soalan pengukuhan":"Laluan Rahsia"} {index+1} daripada 5.</p><h3 className="text-lg font-bold">{q.stem}</h3>
      {q.visual&&<Marbles count={q.visual.count} scatter={q.visual.layout==="scatter"}/>}
      <Options options={q.options} chosen={choice} locked={choice===q.correct_index} onChoose={setChoice}/>
      {choice!==null&&<p role="status">{choice===q.correct_index?"Betul! "+q.explanation:q.hint}</p>}
      {choice===q.correct_index&&<button className={btn} onClick={()=>{if(index===4)setResult(true);else{setChoice(null);setIndex(index+1)}}}>{index===4?"Selesai":"Soalan seterusnya"}</button>}</>)}
    <p className="text-sm text-slate-600">Pratonton draf. Tiada rekod kemajuan atau ganjaran disimpan.</p>
  </section>;
}
