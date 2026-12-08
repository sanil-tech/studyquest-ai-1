import React,{useState} from "react";
const ctl="min-h-12 rounded-xl bg-[#164638] px-4 py-2 font-bold text-white hover:bg-[#0e3529] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50";
const names=["Misi","Teroka","Cuba","Ingat","Pengukuhan"];
const get=(lesson,type)=>lesson.blocks.find(b=>b.block_type===type)?.content;
function Signs({values,direction,step=1,marked=false}){
  const down=direction==="menurun";
  return <ol className="flex max-w-full items-center gap-1 rounded-xl bg-amber-50 p-2" aria-label={marked?"Baca dari kiri ke kanan":"Kad nombor"}>
    {values.map((v,i)=><li key={i} className="flex min-w-0 items-center gap-1">
      {i>0&&marked&&<span className="text-center text-xs font-bold text-[#123f31]" aria-label={(down?"Turun ":"Naik ")+step}>
        <span aria-hidden="true" className="block leading-none">{down?"−":"+"}{step}</span>
        <span aria-hidden="true" className="block text-base leading-none">→</span>
      </span>}
      <span className={"inline-flex h-10 min-w-9 items-center justify-center rounded-lg border-2 px-1.5 text-base font-black tabular-nums "+(v===null?"border-dashed border-[#946322] bg-white":"border-[#946322] bg-amber-100 text-amber-950")} aria-label={v===null?"Ruang kosong":String(v)}>{v??"?"}</span>
    </li>)}
  </ol>;
}
function Exercise({q,onNext,nextLabel}){
  const [picked,P]=useState(null);
  const correct=picked===q.correct_index;
  return <div className="space-y-3">
    <p className="text-lg font-bold">{q.question}</p>
    <Signs values={correct?q.completed:q.sequence} direction={q.direction} step={q.step} marked={correct&&q.mode==="missing"}/>
    <div className="flex flex-wrap gap-2" aria-label="Pilihan jawapan">
      {q.options.map((v,i)=><button type="button" key={v} onClick={()=>P(i)} disabled={correct} className={ctl}>{v}</button>)}
    </div>
    {picked!==null&&<p role="status" className={"rounded-xl p-3 "+(correct?"bg-emerald-50":"bg-amber-50")}>{correct?"Betul! "+q.explanation:q.hint}</p>}
    {correct&&<button type="button" className={ctl} onClick={onNext}>{nextLabel}</button>}
  </div>;
}
const storyAsset = "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/ea519c1832513e247e765d17825fadea_susunan-nombor-suku-papan-laluan.png";
export default function SusunanJourney({lesson}){
  const [stage,S]=useState(0), [index,I]=useState(0), [flipped,F]=useState(false), [bonus,B]=useState(false), [finish,E]=useState(false);
  const story=get(lesson,"STORY_HOOK"), objective=get(lesson,"LEARNING_OBJECTIVE"), explore=get(lesson,"CONCEPT_CPA")?.steps,
    practice=get(lesson,"INTERACTIVE_PRACTICE")?.susunan_guided, recall=get(lesson,"KEY_TAKEAWAY")?.susunan_recall,
    questions=get(lesson,"KNOWLEDGE_CHECK")?.questions, summary=get(lesson,"KEY_TAKEAWAY")?.summary;
  const go=next=>{I(0);F(false);S(next)};
  if(!story||!objective||explore?.length!==2||practice?.length!==2||recall?.length!==2||questions?.length!==10) {
    return <p role="alert" className="rounded-xl border bg-white p-4">Draf Susunan Nombor belum lengkap. Buka draf AI yang lulus semakan.</p>;
  }
  const bank=bonus?questions.slice(5):questions.slice(0,5);
  return <article aria-label="Pengembaraan Susunan Nombor" className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-emerald-200 bg-white text-[#17372d]">
    <header className="bg-[#123f31] p-4 text-white sm:p-6">
      <p className="text-sm font-semibold">Matematik Tahun 1 · SP 1.5.1 dan 1.5.2</p>
      <h2 className="text-2xl font-black">Susunan Nombor</h2>
      <ol aria-label="Tahap pengembaraan" className="mt-3 flex flex-wrap gap-1.5">
        {names.map((name,i)=><li key={name} aria-current={i===stage?"step":undefined} className={"rounded-lg px-2 py-1 text-sm "+(i===stage?"bg-white font-bold text-[#123f31]":"bg-[#205646] text-white")}>{i+1}. {name}</li>)}
      </ol>
    </header>
    <section className="space-y-4 p-4 sm:p-6">
      <h3 className="text-xl font-black">{finish?"Misi selesai":names[stage]}</h3>
      {stage===0&&<>
        {storyAsset&&<img className="block h-auto w-full rounded-xl" src={storyAsset} alt="Suku Penyu memegang papan tanda kayu kosong di kebun sekolah, berhampiran troli dan tempat papan tanda." width={1536} height={1024}/>}
        <div><p className="font-bold">Cerita Suku</p><p>{story.story_text}</p></div>
        <div className="rounded-xl bg-amber-50 p-3"><p className="font-bold">Misi kamu</p><p>{story.help_continuation}</p></div>
        <button type="button" className={ctl} onClick={()=>go(1)}>Mula misi</button>
      </>}
      {stage===1&&<>
        <p className="font-bold">{index===0?"Tertib menaik":"Tertib menurun"}</p>
        <p>{explore[index].text}</p><Signs values={explore[index].values} direction={explore[index].direction} marked/>
        <p className="text-sm">Baca nombor dari kiri ke kanan.</p>
        <p className="rounded-xl bg-emerald-50 p-3 font-semibold">
          {index===0?"Tertib menaik: nombor disusun dari kecil ke besar.":"Tertib menurun: nombor disusun dari besar ke kecil."}
        </p>
        {explore[index].neighbours&&<div className="space-y-2 rounded-xl border border-emerald-200 p-3">
          <p className="font-bold">Sebelum dan selepas</p>
          <Signs values={explore[index].neighbours.values} direction="menaik" marked/>
          <p>{explore[index].neighbours.text}</p>
        </div>}
        <button type="button" className={ctl} onClick={()=>index===0?I(1):go(2)}>{index===0?"Lihat tertib menurun":"Cuba susun nombor"}</button>
      </>}
      {stage===2&&<>
        <p className="text-sm">Latihan berpandu {index+1} / 2</p>
        <Exercise q={practice[index]} key={"practice"+index} nextLabel={index===0?"Cuba satu lagi":"Imbas kembali"} onNext={()=>index===0?I(1):go(3)}/>
      </>}
      {stage===3&&<>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold">Kad imbas</p>
          <p className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold">Kad {index+1} daripada {recall.length}</p>
        </div>
        <button type="button" aria-pressed={flipped} onClick={()=>F(x=>!x)}
          className={"flex min-h-48 w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-b-4 px-4 py-5 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 motion-safe:transition motion-safe:active:scale-[0.99] "+(flipped?"border-emerald-700 bg-emerald-50 text-[#123f31]":"border-amber-600 bg-amber-50 text-[#422409]")}>
          <span className={"rounded-full px-3 py-1 text-sm font-bold "+(flipped?"bg-emerald-100":"bg-amber-100")}>{flipped?"Jawapan":"Fikir dahulu"}</span>
          <span className={flipped?"text-4xl font-black tabular-nums":"text-xl font-black leading-snug sm:text-2xl"}>{flipped?recall[index].back:recall[index].front}</span>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold"><span aria-hidden="true" className="text-base">↻</span>{flipped?"Ketik untuk lihat soalan":"Ketik untuk lihat jawapan"}</span>
        </button>
        {flipped&&<button type="button" className={ctl} onClick={()=>index===0?(I(1),F(false)):go(4)}>{index===0?"Kad seterusnya":"Mula pengukuhan"}</button>}
      </>}
      {stage===4&&!finish&&(index<5?<div className="space-y-3">
        <p className="text-sm">{bonus?"Soalan pilihan":"Soalan teras"} {index+1} / 5</p>
        <Exercise q={bank[index]} key={String(bonus)+index} nextLabel={index===4?(bonus?"Tamat misi":"Selesai soalan teras"):"Soalan seterusnya"}
          onNext={()=>bonus&&index===4?E(true):I(index+1)}/>
      </div>:<div className="space-y-3">
        <p>Lima soalan teras selesai. Sudah cukup untuk tamat. Kamu juga boleh cuba lima soalan pilihan.</p>
        <div className="flex flex-wrap gap-2"><button type="button" className={ctl} onClick={()=>E(true)}>Tamat misi</button>
        <button type="button" className={ctl} onClick={()=>{I(0);B(true);}}>Cuba soalan pilihan</button></div>
      </div>)}
      {finish&&<><p>{summary}</p><div className="rounded-xl bg-emerald-50 p-3"><p className="font-bold">Cuba sebut</p><p>{objective.objective_text}</p></div></>}
    </section>
  </article>;
}
