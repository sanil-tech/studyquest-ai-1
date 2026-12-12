import React,{useState} from "react";
import MoneyPhotos,{MoneyPhoto} from "./MoneyPhotos";
import WangPilotCheck from "./blocks/WangPilotCheck";
const stages=["Misi","Teroka","Cuba","Ingat","Pengukuhan"];
const btn="min-h-12 rounded-xl border px-4 py-2 text-base font-semibold";
export default function KenaliWangStudioPilot({lessonShell, onLessonComplete}) {
  const [stage,setStage]=useState(0);
  const [closing,setClosing]=useState(false);
  const [answered,setAnswered]=useState({});
  const [flipped,setFlipped]=useState({});
  const blocks=Object.fromEntries(lessonShell.blocks.map(b=>[b.block_type,b.content]));
  const story=blocks.STORY_HOOK, cpa=blocks.CONCEPT_CPA, example=blocks.WORKED_EXAMPLE;
  function open(next){setStage(next);setClosing(false);}
  return <div className="mx-auto max-w-2xl space-y-4 text-center text-slate-900">
    <header className="rounded-2xl bg-emerald-50 p-4">
      <h2 className="text-2xl font-bold">Kenali Wang</h2>
      <p className="text-sm">Pratonton Studio · tiada rekod atau ganjaran murid</p>
      <nav aria-label="Peringkat misi dalam pratonton" className="mt-3 flex flex-wrap justify-center gap-2">
        {stages.map((name,i)=><button type="button" key={name} aria-current={stage===i && !closing ? "step" : undefined}
          className={btn+(stage===i && !closing?" bg-emerald-800 text-white":" bg-white")} onClick={()=>open(i)}>{name}</button>)}
      </nav>
    </header>
    <main className="rounded-2xl border bg-white p-4 space-y-4">
      {closing ? <>
        <h3 className="text-xl font-bold">Misi Berjaya!</h3>
        <p>{blocks.MISSION_COMPLETE.celebration_message}</p>
        <button type="button" className={btn} onClick={()=>{open(0);onLessonComplete?.();}}>Kembali ke Misi</button>
      </> : stage===0 ? <>
        <h3 className="text-xl font-bold">Misi di Kedai Buku</h3>
        <p>{story.mascot_dialogue}</p><p>{story.story_text}</p><p>{story.help_continuation}</p>
      </> : stage===1 ? <>
        {[cpa.concrete,cpa.pictorial,cpa.abstract].map(part=><article key={part.title} className="rounded-xl bg-emerald-50 p-3 space-y-2">
          <h3 className="text-lg font-bold">{part.title}</h3><p>{part.explanation}</p>
          {part.visual && <MoneyPhotos visual={part.visual} showLabels />}
        </article>)}
        <article className="space-y-2"><h3 className="text-lg font-bold">Contoh</h3>
          <p>{example.problem_statement}</p><MoneyPhotos visual={example.visual}/>
          <ol className="mx-auto max-w-md list-inside list-decimal text-left">{example.solution_steps.map(step=><li key={step}>{step}</li>)}</ol>
        </article>
      </> : stage===2 ? <>
        <h3 className="text-xl font-bold">Duit syiling atau wang kertas?</h3><p>Sentuh jawapan yang betul.</p>
        {blocks.INTERACTIVE_PRACTICE.seed_data.questions.map((q,i)=><article key={q.question} className="rounded-xl border p-3 space-y-2">
          <MoneyPhotos visual={q.visual}/><p>{q.question}</p>
          <div className="flex flex-wrap justify-center gap-2">{q.options.map((opt,k)=><button key={opt} type="button" className={btn}
            onClick={()=>setAnswered(a=>({...a,[i]:k}))}>{opt}</button>)}</div>
          <p role="status">{answered[i]===undefined ? "" : answered[i]===q.correct_index ? q.explanation : "Belum tepat. Cuba lagi."}</p>
        </article>)}
      </> : stage===3 ? <>
        <h3 className="text-xl font-bold">Kad Ingat</h3><p>Sentuh kad untuk pusing.</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {blocks.KEY_TAKEAWAY.flashcards.map((card,i)=><button type="button" key={card.term}
            className={btn+" min-h-24 bg-amber-50 motion-safe:transition-colors"} aria-pressed={!!flipped[i]}
            onClick={()=>setFlipped(f=>({...f,[i]:!f[i]}))}>
            {flipped[i] ? card.definition : <MoneyPhoto value={card.term} />}</button>)}
        </div>
      </> : <WangPilotCheck content={blocks.KNOWLEDGE_CHECK} onComplete={()=>setClosing(true)}/>}
    </main>
    {!closing && stage<4 && <div className="flex justify-center"><button type="button" className={btn+" bg-emerald-800 text-white"} onClick={()=>open(stage+1)}>Seterusnya</button></div>}
  </div>;
}
