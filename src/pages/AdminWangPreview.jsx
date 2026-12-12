import SukuVoiceToggle from "@/components/lesson/SukuVoiceToggle";
import React,{useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import WangMissionMap,{WangMapHero} from "@/components/wang/WangMissionMap";
import {ArrowLeft,ArrowRight,Coins} from "lucide-react";
import StudyQuestPreviewTrail from "@/components/StudyQuestPreviewTrail";
import MissionEndReward from "@/components/lesson/MissionEndReward";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";
import {WANG_MISSIONS,WANG_SOURCES,WANG_CUBA} from "@/data/kssr/wangTahun1.mjs";
import {WangNarration,WangVoice} from "@/components/wang/WangNarration";
import WangQuestion from "@/components/wang/WangQuestion";
import WangCuba from "@/components/wang/WangCuba";
import WangReviewEnding from "@/components/wang/WangReviewEnding";
import WangStory from "@/components/wang/WangStory";
import WangTeach from "@/components/wang/WangTeach";
import WangFlashcards from "@/components/wang/WangFlashcards";
const clips={
 ...(Object.values(import.meta.glob("../data/kssr/wangLiveAudio.mjs",{eager:true}))[0]?.WANG_LIVE_AUDIO||{}),
 ...(Object.values(import.meta.glob("../data/kssr/wangCueAudio.mjs",{eager:true}))[0]?.WANG_CUE_AUDIO||{}),
 ...(Object.values(import.meta.glob("../data/kssr/wangAnswerCueAudio.mjs",{eager:true}))[0]?.WANG_ANSWER_AUDIO||{}),
 ...(Object.values(import.meta.glob("../data/kssr/wangAudioCorrections.mjs",{eager:true}))[0]?.WANG_AUDIO_CORRECTIONS||{})
};
import {WANG_BUTTON as btn,WANG_PRIMARY as primary} from "@/components/wang/wangButtons.mjs";
const EXAMPLE_MAP={ "kenali-wang":{completed:true,bonusClaimed:false}, "nilai-wang":{checkpoint:{stage:2}} };
export default function AdminWangPreview(){
 const [previewParams,setPreviewParams]=useSearchParams();
 const mapView=previewParams.get("paparan")==="peta";
 const [sampleName,setSampleName]=useState(false),[reviewEnding,setReviewEnding]=useState(false);
 const [index,setIndex]=useState(0),[stage,setStage]=useState(0),[furthest,setFurthest]=useState(0),[review,setReview]=useState(true),[question,setQuestion]=useState(0),[done,setDone]=useState(false),[bonus,setBonus]=useState(false),[bonusDone,setBonusDone]=useState(false);
 const [cubaIndex,setCubaIndex]=useState(0),[voice,setVoice]=useState(true),[closingVoice,setClosingVoice]=useState("loading");
 const active=WANG_MISSIONS[index];
 const cuba=WANG_CUBA[active.id];
 const questionSet=bonus?active.bonus:active.core;
 const go=(to)=>{setStage(to);setFurthest(v=>Math.max(v,to));setQuestion(0);setDone(false);setBonus(false);setBonusDone(false);};
 const select=(to)=>{setClosingVoice("loading");setIndex(to);setCubaIndex(0);setFurthest(0);setStage(0);setQuestion(0);setDone(false);setBonus(false);setBonusDone(false);};
 const advancing=()=>{if(question<questionSet.length-1)setQuestion(v=>v+1);else if(bonus)setBonusDone(true);else {setClosingVoice("loading");setDone(true);}};
 if(mapView)return <main className="mx-auto max-w-5xl space-y-4 p-3 text-emerald-950" lang="ms-MY">
  <Link to="/admin/content-studio/wang" className={btn}>Kembali ke pratonton nota</Link>
  <p className="text-sm font-bold">Pratonton guru · Status misi contoh, tiada rekod disimpan.</p>
  <WangMapHero/>
  <WangMissionMap statuses={EXAMPLE_MAP} onSelect={(id)=>{select(WANG_MISSIONS.findIndex(m=>m.id===id));setPreviewParams({});}}/>
 </main>;
 return <main className="min-h-screen bg-[#F3F8F3] text-emerald-950"><div className="mx-auto max-w-5xl space-y-3 p-3 sm:p-5">
 <header className="rounded-2xl bg-white p-4 shadow-sm">
 <Link to="/admin/content-studio" className={btn}><ArrowLeft size={16} aria-hidden/>Studio Kandungan</Link>
 <p className="mt-3 text-xs font-black uppercase tracking-widest">Draf semakan · Matematik Tahun 1</p>
 <h1 className="mt-1 flex items-center gap-2 text-3xl font-black"><Coins size={24} aria-hidden/> Wang</h1>
 <p className="mt-1 text-sm">Lima pengembaraan · {Object.keys(clips).length ? "Pratonton audio Leda" : "Audio belum tersedia"} · Tiada rekod murid disimpan</p>
 <Link to="?paparan=peta" className={btn+" mt-2"}>Pratonton Peta Murid</Link>
 </header>
 <nav aria-label="Misi Wang" className="grid grid-cols-2 gap-2 md:grid-cols-5">{WANG_MISSIONS.map((mission,i)=><button key={mission.id} className={i===index?primary:btn} aria-pressed={i===index} onClick={()=>select(i)}>{mission.title}</button>)}</nav>
 <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex flex-1 items-center justify-between gap-3"><h2 className="text-lg font-black">{active.title}</h2><SukuVoiceToggle enabled={voice} onToggle={()=>setVoice(v=>!v)}/></div>
 <label className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-800/30 bg-white px-3 text-sm font-semibold"><input type="checkbox" checked={!review} onChange={e=>{setReview(!e.target.checked);select(index);}}/> Uji aliran murid</label></div>
 <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={sampleName} onChange={e=>setSampleName(e.target.checked)} /> Tunjuk nama contoh (Nisa)</label>
 <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={reviewEnding} onChange={e=>setReviewEnding(e.target.checked)} /> Pratonton penutup ulang kaji</label>
 <WangVoice.Provider value={{enabled:voice,mission:active.id,clips}}>
 <StudyQuestPreviewTrail stage={stage} done={done} onSelect={go} furthest={review?4:furthest}/>
 <article key={active.id+":"+stage} className="rounded-3xl border border-emerald-800/15 bg-white p-3 shadow-sm sm:p-5">
 {stage===0&&<><WangStory lesson={active} name={sampleName?"Nisa":""}/><WangNarration slot="opening" waitForArt/><div className="mt-3 flex justify-center"><button className={primary} onClick={()=>go(1)}>Mulakan Pengembaraan <ArrowRight size={16} aria-hidden/></button></div></>}
 {stage===1&&<WangTeach frames={active.teach} onFinish={()=>go(2)}/>}
 {stage===2&&<>
  <p className="mb-2 text-center text-sm font-bold">Cuba · Latihan {cubaIndex+1} / {cuba.length}</p>
  <WangCuba key={active.id+":"+cubaIndex} index={cubaIndex} data={cuba[cubaIndex]} primaryText={cubaIndex===cuba.length-1?"Pergi ke Ingat":"Latihan seterusnya"}
    onSuccess={()=>cubaIndex===cuba.length-1?go(3):setCubaIndex(i=>i+1)}/>
 </>}
 {stage===3&&<WangFlashcards cards={active.cards} onFinish={()=>go(4)}/>}
 {stage===4&&(done&&!bonus&&reviewEnding?<WangReviewEnding lesson={active} nickname={sampleName?"Nisa":""} enabled={voice} onMap={()=>setPreviewParams({paparan:"peta"})}/>:done&&!bonus?<><WangStory lesson={active} ending name={sampleName?"Nisa":""}/><WangNarration slot="closing" waitForArt onStatus={setClosingVoice}/><div className="mt-4 flex flex-wrap justify-center gap-3"><MissionEndReward reward={previewMissionAward(active.id)} preview={true} hasClip={Boolean(clips[active.id+"--closing"])} voiceEnabled={voice} voiceStatus={closingVoice} sound={voice} onMap={()=>select(0)} onNext={index<WANG_MISSIONS.length-1?()=>select(index+1):undefined} onBonus={()=>{setQuestion(0);setBonus(true);}}/></div></>:bonusDone?<div className="space-y-3 text-center"><h2 className="text-xl font-black">Syabas! Bonus selesai.</h2><p>Ini pratonton, jadi syiling tidak disimpan.</p><button className={primary} onClick={()=>{setBonus(false);setBonusDone(false);}}>Kembali ke Misi Berjaya</button></div>:<><p className="mb-2 text-center text-sm font-black">{bonus?"Bonus":"Pengukuhan"} · Soalan {question+1} / {questionSet.length}</p><WangQuestion key={String(bonus)+":"+question} data={questionSet[question]} audioSlot={(bonus?"bonus":"core")+"-"+question} primaryText={question===questionSet.length-1?"Selesai":"Soalan seterusnya"} onSuccess={advancing}/></>)}
 </article>
 </WangVoice.Provider>
 <details className="rounded-2xl border border-emerald-800/20 bg-white p-3"><summary className="min-h-11 cursor-pointer pt-2 text-sm font-bold">Semakan guru: standard dan rujukan</summary><p className="my-2 text-sm">Kod DPK Edisi 3: {active.sp}. Foto mata wang sebenar daripada Bank Negara Malaysia. Saiz paparan bukan ukuran fizikal.</p><ul className="list-inside list-disc text-sm">{WANG_SOURCES.map(([title,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer" className="underline">{title}</a></li>)}</ul></details>
 </div></main>;
}
