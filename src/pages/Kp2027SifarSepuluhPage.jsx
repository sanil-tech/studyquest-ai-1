import React,{useEffect,useRef,useState} from "react";
import {countBackStart,countBackVoice,removeOne} from "@/lib/kp2027CountBackDraft.mjs";
import {Link} from "react-router-dom";
import {ArrowDown,Check,CircleDot,Hand,Package,PackageOpen,Pencil,RectangleHorizontal,RotateCcw,Speech,Volume2} from "lucide-react";
import {useStudentData} from "@/hooks/useStudentData";
import NumberMissionFrame from "@/components/lesson/NumberMissionFrame";
import Kp2027ActivityCard from "@/components/Kp2027ActivityCard";
import {Kp2027MysteryChest} from "@/components/Kp2027MysteryChest";
import {DigitGuide} from "@/components/Kp2027DigitGuide";
import {MISSION} from "@/lib/kp2027Chapter1";
import {createQaPlayer} from "@/lib/kp2027QaAudioQueue";
import {sifarSepuluhVoice} from "@/lib/kp2027SifarSepuluhAudio.mjs";
import {recordedSifarVoice} from "@/lib/kp2027SifarSepuluhRecorded.mjs";
import {feedbackCue,pictureOptionLabels,questionCueTracks} from "@/lib/kp2027SifarSepuluhVoicePlan.mjs";
import glassMarble from "@/assets/kp2027GlassMarble";
import applause from "@/assets/audio/kenali-sifar-kids-yeah.mp3";
import {canOpenKp2027Kenali} from "@/lib/kp2027KenaliRoute.mjs";
import {nextCount,revealCount,practice,practiceTransfer,practiceHints,reinforcement,sifarPracticeClip,sifarSukuDialogue,groupingBeats,title,word} from "@/lib/kp2027SifarSepuluh.mjs";

const sifarSepuluhSukuArt="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/76d520f5c408b6f4d1dfc0e4de041922_kp2027-suku-sifar-dan-sepuluh.png";
const ainaEmptyShot="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/9224c5b26902053d44979f37e15de0e6_kp2027-aina-close-up-peti-kosong.png";
const adamOpenShot="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/0166a13618deac6abe84d70abdf41e57_kp2027-adam-close-up-peti-bulan.png";
const mysteryStoryArt="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/f468de8c9e00a389d96680be9e4a3f49_kp2027-dua-bekas-misteri-pembukaan.png";
const steps=["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"];
const frameStep=[0,0,1,2,3,4,4];
const control="flex min-h-12 min-w-0 items-center justify-center rounded-xl px-3 py-2 text-center font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:opacity-60";
const primary=control+" mx-auto bg-teal-800 text-white hover:bg-teal-900";
const secondary=control+" border border-teal-700 bg-white text-teal-950 hover:bg-teal-50";
const baseAudio=Object.fromEntries(["kp-sapaan","guided","practice","retry",...Array.from({length:9},(_,i)=>"number-"+(i+1))].map(k=>[k,MISSION.audio[k]]));
baseAudio.cheer={url:applause,volume:0.35};

const objectNames={guli:"guli",pensel:"pensel",butang:"butang",batang:"batang aiskrim"};
function CountObject({object,size=29}){
 const Icon=object==="butang"?CircleDot:object==="batang"?RectangleHorizontal:Pencil;
 return <Icon size={size} aria-hidden="true" className="mx-auto text-amber-800"/>;
}
function Tokens({count,object="guli",guided=false,marks=0,disabled=false,onMark,onTap,tapped=[],chest=false,layout="grid",boxed=false}){
 const visible=guided?10:count;
 return <div role="group" aria-label={(boxed?"Kotak ":"Bekas ")+objectNames[object]} data-sq-ten-frame data-sq-kotak={boxed?"true":undefined}
   className={chest?"grid h-full w-full grid-cols-5 grid-rows-2":boxed?"mx-auto grid w-full max-w-[280px] grid-cols-5 gap-px rounded-md border-4 border-amber-800 bg-amber-100 p-2 shadow-inner":"mx-auto grid w-full max-w-[280px] grid-cols-5 gap-px rounded-xl border-2 border-teal-600 bg-teal-50 p-1"} data-sq-token-layout={layout}>
   {Array.from({length:layout==="scattered"?15:Math.max(10,visible)},(_,i)=>{
     const present=layout==="scattered"?[0,2,4,5,6,8,9,10,12,14].includes(i):i<visible, active=guided&&i===marks;
     const token=present?(object==="guli"?<img src={glassMarble} alt="" width={144} height={144}
       className={"pointer-events-none mx-auto aspect-square w-full object-contain "+(chest?"h-[84%] !w-auto max-w-full max-h-10 drop-shadow-md":"max-w-10")}/>:<CountObject object={object}/>):null;
     const cell=chest?"relative grid min-w-0 min-h-0 place-items-center rounded-full":"relative grid min-h-11 min-w-0 place-items-center rounded-md border border-teal-200 bg-white";
     return guided?<button type="button" key={i} className={cell+" "+(active?(chest?"z-10 ring-2 ring-inset ring-amber-200 after:absolute after:left-1/2 after:top-1/2 after:size-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']":"z-10 ring-2 ring-inset ring-teal-800"):"")} disabled={disabled||!active}
       aria-label={i<marks?"Guli sudah dikira":active?"Kira guli seterusnya":"Guli belum dikira"} onClick={()=>onMark(i)}>
         {token}{i<marks&&<span className="absolute bottom-0 right-0 rounded bg-amber-100 px-1 text-xs font-bold text-teal-950">{i+1}</span>}
       </button>:present&&onTap?<button type="button" key={i} disabled={disabled} aria-pressed={tapped.includes(i)}
        aria-label={(objectNames[object]+" ")+(tapped.includes(i)?"sudah ditanda":"belum ditanda")}
        className={cell+(tapped.includes(i)?" ring-2 ring-inset ring-teal-800":"")} onClick={()=>onTap(i)}>
        {token}{tapped.includes(i)&&<span aria-hidden="true" className="absolute bottom-0 right-0 rounded bg-amber-100 px-1 text-xs font-bold text-teal-950">✓</span>}
       </button>:<span key={i} className={cell} role={present?"img":undefined}
        aria-label={present?(object==="guli"||object==="butang"?"Sebiji ":"Sebatang ")+objectNames[object]:undefined} aria-hidden={present?undefined:true}>{token}</span>;
   })}
 </div>;
}
function NumberLabel({n}) {
 return <div aria-live="polite" className="mx-auto flex w-fit flex-wrap items-baseline justify-center gap-3 rounded-xl bg-amber-50 px-4 py-2 font-extrabold text-teal-950">
   <strong className="text-4xl">{n}</strong><span className="text-xl">{word[n]}</span>
 </div>;
}
const tabletop=[
 {id:"materials",Icon:Package,text:"Ambil dua bekas dan sepuluh pensel."},
 {id:"empty",Icon:PackageOpen,text:"Lihat dalam bekas pertama. Jangan masukkan apa-apa."},
 {id:"count",Icon:Pencil,text:"Masukkan pensel satu demi satu ke dalam bekas kedua. Ikut bilang."},
];
function SukuSays({children}){
 return <div className="flex items-start gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-teal-950" data-sq-suku-says>
   <Speech aria-hidden="true" className="mt-1 size-5 shrink-0"/>
   <div><p className="text-xs font-bold uppercase">Suku</p><p className="mt-1">{children}</p></div>
 </div>;
}
function RealObjectsPrompt({listen,hasVoice,disabled}){
 const [step,setStep]=useState(0);
 const task=tabletop[step], {Icon}=task;
 return <section className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-teal-950" data-sq-concrete data-sq-tabletop={task.id}>
   <h4 className="font-bold">Cuba dengan benda sebenar</h4>
   <div className="my-2 flex items-center gap-3" aria-live="polite">
     <Icon aria-hidden="true" className="size-9 shrink-0 rounded-lg bg-white p-1"/>
     <p><strong>{step+1} / {tabletop.length}</strong><br/>{task.text}</p>
   </div>
   <div className="flex flex-wrap gap-2">
     {hasVoice("table-"+task.id)&&<button type="button" className={secondary} disabled={disabled} onClick={()=>listen("table-"+task.id)}>Dengar arahan</button>}
     {step<tabletop.length-1&&<button type="button" className={secondary} disabled={disabled} onClick={()=>{setStep(i=>i+1);listen("table-"+tabletop[step+1].id);}}>Langkah seterusnya</button>}
   </div>
   <p className="mt-2 text-sm">Tiada bahan? Teruskan buka bekas Aina dan Adam pada skrin.</p>
 </section>;
}
function TenGrouping({grouped,onGroup,disabled,groupButton,playCue,listen,muted,travelMs}){
 const [tenth,setTenth]=useState(false),[phase,setPhase]=useState("idle"),[moving,setMoving]=useState(false);
 const groupedResult=useRef(null), actions=useRef({onGroup,playCue}), releaseVoice=useRef(null);
 actions.current={onGroup,playCue};
 useEffect(()=>{if(grouped)groupedResult.current?.focus({preventScroll:true});},[grouped]);
 useEffect(()=>{if(muted)releaseVoice.current?.();},[muted]);
 useEffect(()=>{
   const beat=groupingBeats[phase];
   if(!beat)return;
   const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   let active=true, visualDone=false, voiceDone=false, timer=null;
   const advance=()=>{
     if(!active||!visualDone||!voiceDone)return;
     active=false;
     setPhase(beat.next);
     if(beat.next==="done")actions.current.onGroup();
   };
   const visualMs=reduced&&(phase==="gather"||phase==="travel")?180:phase==="travel"?travelMs:beat.ms;
   const startVisual=()=>{
     if(!active||timer!==null)return;
     if(phase==="travel")setMoving(true);
     timer=window.setTimeout(()=>{visualDone=true;advance();},visualMs);
   };
   const settleVoice=()=>{voiceDone=true;startVisual();advance();};
   releaseVoice.current=settleVoice;
   if(phase!=="travel")startVisual();
   const playing=actions.current.playCue(beat.cue,settleVoice,startVisual);
   if(!playing)settleVoice();
   return ()=>{active=false;window.clearTimeout(timer);if(releaseVoice.current===settleVoice)releaseVoice.current=null;};
 },[phase,travelMs]);
 const gathering=phase==="gather", travelling=phase==="travel";
 const focusTen=phase==="focus-ten", focusZero=phase==="focus-zero";
 const landed=focusTen||focusZero||grouped;
 const inTen=(travelling&&moving)||landed, packet=phase!=="idle"||grouped;
 const locked=phase!=="idle"&&!grouped;
 const count=tenth?10:9;
 const bringTogether=()=>{
   if(!tenth){setTenth(true);listen("group-arrival");return;}
   if(!locked&&!grouped)setPhase("gather");
 };
 return <section data-sq-ten-group data-sq-house-step={grouped?"puluh":gathering?"gathering":travelling?"travel":focusTen?"focus-ten":focusZero?"focus-zero":tenth?"ten":"nine"} className="space-y-3 rounded-2xl border border-teal-200 bg-white p-3 text-center">
   <style>{`
     [data-sq-moving-marbles]>[data-sq-bundle], [data-sq-moving-marbles]>[data-sq-marble-home] {
       transition: top var(--sq-marble-ms,650ms) ease-in-out, left var(--sq-marble-ms,650ms) ease-in-out;
     }
     @media (prefers-reduced-motion: reduce) {
       [data-sq-moving-marbles]>[data-sq-bundle], [data-sq-moving-marbles]>[data-sq-marble-home] { transition: none; }
     }
   `}</style>
   <h3 className="font-bold text-teal-950">Dari 9 ke 10</h3>
   <p aria-live="polite">{landed?"Satu kumpulan sepuluh sudah di Rumah Puluh.":travelling?"Lihat semua 10 guli bergerak bersama.":gathering?"Kumpulkan semua 10 guli bersama.":tenth?"Satu lagi tiba di ruang depan. Semuanya ada 10 guli.":"Kira 9 guli di Rumah Sa. Semua 9 tempat terisi."}</p>
   <div className="mx-auto max-w-sm" data-sq-houses>
     <div className="grid grid-cols-2 gap-2 text-sm font-bold">
       <p className="rounded-t-xl bg-teal-800 px-1 py-2 text-white">Rumah Puluh</p>
       <p className="rounded-t-xl bg-amber-100 px-1 py-2 text-teal-950">Rumah Sa</p>
     </div>
     <div className="relative h-[160px]">
       <div className="grid h-[84px] grid-cols-2 gap-2">
         <div data-sq-puluh data-sq-focus={focusTen?"true":undefined} className={"rounded-b-xl border-2 border-teal-700 bg-teal-50 "+(focusTen?"ring-4 ring-teal-700 ring-offset-2":"")}/>
         <div data-sq-sa data-sq-focus={focusZero?"true":undefined} className={"rounded-b-xl border-2 border-dashed border-amber-600 bg-amber-50 "+(focusZero?"ring-4 ring-amber-700 ring-offset-2":"")}>
           <div className="m-auto grid h-full w-24 grid-cols-3 grid-rows-3 place-items-center px-1 py-1" aria-hidden="true">
             {Array.from({length:9},(_,i)=><span key={i} className="size-5 rounded-full border border-amber-600/50 bg-white"/>)}
           </div>
         </div>
       </div>
       <div data-sq-front className="absolute inset-x-0 top-[91px] h-[66px] rounded-xl border border-dashed border-slate-400 bg-slate-50">
         <p className="ml-1 mt-1 w-fit rounded bg-white px-1 text-xs font-semibold">Ruang depan</p>
       </div>
       <div className="pointer-events-none absolute inset-0" data-sq-moving-marbles aria-hidden="true">
         {packet&&<div data-sq-bundle className="absolute h-12 w-[47%] -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-teal-800 bg-teal-100" style={{left:inTen?"25%":"75%",top:inTen?42:126,"--sq-marble-ms":(travelling?travelMs:groupingBeats.gather.ms)+"ms"}}/>}
         {Array.from({length:count},(_,i)=>{
           const target=packet?{left:(inTen?25:75)+(i%5-2)*8+"%",top:(inTen?42:126)+(i<5?-10:10)}:
             i===9?{left:"75%",top:126}:{left:"calc(75% + "+((i%3-1)*29)+"px)",top:16+Math.floor(i/3)*26};
           return <img key={i} data-sq-marble-home={packet?(inTen?"puluh":"front"):i===9?"front":"sa"} src={glassMarble} alt="" width={20} height={20}
            className={"absolute size-5 -translate-x-1/2 -translate-y-1/2 object-contain "+(i===9&&!packet?"rounded-full ring-2 ring-amber-700":"")} style={{...target,"--sq-marble-ms":(travelling?travelMs:groupingBeats.gather.ms)+"ms"}}/>;
         })}
       </div>
     </div>
     <div className="grid grid-cols-2 gap-2 text-sm font-bold" aria-live="polite">
       <p className={focusTen?"rounded-md bg-teal-800 px-1 py-1 text-lg text-white":"py-1"}>{landed?"1 puluh":packet?"":"0 kumpulan puluh"}</p>
       <p className={focusZero?"rounded-md bg-amber-200 px-1 py-1 text-lg text-amber-950":"py-1"}>{(focusZero||grouped)?"0 sa":packet?"":"9 sa"}</p>
     </div>
   </div>
   {!grouped?<button ref={groupButton} type="button" className={primary+" scroll-m-5 gap-2"} disabled={disabled||locked} onClick={bringTogether}><Hand aria-hidden="true" className="size-5"/>{tenth?"Kumpulkan 10 guli":"Tambah satu guli"}</button>:
     <><p role="status" tabIndex={-1} ref={groupedResult}>Rumah Puluh: 1. Rumah Sa: 0. Jumlahnya masih <strong>10 guli</strong>.</p>
       <figure className="mx-auto max-w-[260px] rounded-lg bg-teal-50 p-2" data-sq-number-line>
         <figcaption className="text-sm font-semibold">Selepas 9 ialah 10.</figcaption>
         <div className="relative mx-auto mt-4 grid max-w-[160px] grid-cols-2 border-t-2 border-teal-800 text-lg font-bold">
           <span className="before:mx-auto before:block before:h-2 before:w-0.5 before:bg-teal-800">9</span>
           <span className="before:mx-auto before:block before:h-2 before:w-0.5 before:bg-teal-800">10</span>
           <span aria-hidden="true" className="absolute inset-x-0 bottom-full text-sm leading-none text-teal-800">⟶</span>
         </div>
       </figure></>}
 </section>;
}
const REASON_PAUSE_MS=1200;
function ReasoningCard({step,speaking,ready,onReplay,onNext}){
 const isZero=step===0;
 return <Kp2027ActivityCard kind="reasoning" title={isZero?"Lihat peti Aina":"Susun sepuluh pensel"} step={(step+1)+" daripada 2"}>
   <div data-sq-reasoning={isZero?"zero":"pencils"} className="space-y-3 rounded-xl border border-teal-200 bg-teal-50 p-3 text-teal-950">
     <h4 className="flex items-center gap-2 font-bold"><Speech aria-hidden="true" className="size-5"/>Tunjuk dan terangkan</h4>
     {isZero?<><p>Tunjuk bahagian dalam peti Aina. Macam mana kamu tahu bilangannya sifar?</p>
       <img src={ainaEmptyShot} alt="Peti Aina terbuka" className="mx-auto w-full max-w-[240px] rounded-lg"/></>:
       <><p>Susun sepuluh pensel dengan dua cara. Adakah bilangannya berubah? Kira dan terangkan kepada rakan atau penjaga.</p>
       <div aria-hidden="true" className="mx-auto max-w-[220px] space-y-2">
        <div className="grid grid-cols-10 rounded bg-white p-1">{Array.from({length:10},(_,i)=><Pencil key={i} size={15}/>)}</div>
        <ArrowDown className="mx-auto size-5"/>
        <div className="mx-auto grid max-w-[120px] grid-cols-5 rounded bg-white p-1">{Array.from({length:10},(_,i)=><Pencil key={i} size={15}/>)}</div>
       </div></>}
   </div>
   <div className="flex flex-wrap justify-center gap-2">
     <button type="button" className={secondary+" gap-2"} disabled={speaking} onClick={onReplay}><Volume2 size={18} aria-hidden="true"/>Dengar arahan Suku</button>
     <button type="button" className={primary+" !mx-0"} disabled={speaking||!ready} data-sq-reason-next onClick={onNext}>{isZero?"Aktiviti seterusnya":"Misi berjaya"}</button>
   </div>
 </Kp2027ActivityCard>;
}
function placeLabel(option,object){
 const [t,u]=option.split(":");
 return object==="guli"?t+" kumpulan · "+u+" guli di luar":t+" ikat · "+u+" batang di luar";
}
function PackedObjects({object="pensel"}){
 return <figure data-sq-packed-count className="mx-auto max-w-[300px] rounded-2xl border-2 border-teal-600 bg-teal-50 p-3"
  aria-label={"Rajah "+objectNames[object]+": bahagian dalam dan bahagian luar bingkai"}>
  <div className="grid grid-cols-[3fr_2fr] gap-2 text-center text-sm">
   <div>
    <span className="font-bold">Dalam bingkai</span>
    <div data-sq-packed-inner className="mt-1 grid min-h-16 grid-cols-5 place-items-center gap-0.5 rounded-xl border-2 border-teal-900 bg-white p-1">
      {Array.from({length:10},(_,i)=>object==="guli"?<img key={i} src={glassMarble} alt="Guli" className="w-full max-w-5"/>:<CountObject key={i} object={object} size={18}/>)}
    </div>
   </div>
   <div>
    <span className="font-bold">Di luar</span>
    <div data-sq-packed-outside className="mt-1 min-h-16 rounded-xl border-2 border-dashed border-amber-700 bg-amber-50"/>
   </div>
  </div>
 </figure>;
}
function Question({q,choice,onChoose,disabled,hint,voiceOption,playFeedback,feedbackPlaying,voiceMuted}) {
 const [tapped,setTapped]=useState([]);
 const choicesRef=useRef(null);
 const onTap=i=>setTapped(old=>old.includes(i)?old:old.concat(i));
 useEffect(()=>{
   if(voiceOption==null)return;
   const item=choicesRef.current?.querySelector('[data-sq-voice-focus="true"]');
   const box=item?.getBoundingClientRect();
   if(box&&(box.top<8||box.bottom>window.innerHeight-8)){
     const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
     item.scrollIntoView?.({block:"nearest",behavior:reduced?"instant":"smooth"});
   }
 },[voiceOption]);
 return <>
   {q.place?<PackedObjects object={q.object}/>:q.digit===undefined?<Tokens count={q.count} object={q.object} layout={q.layout} onTap={onTap} tapped={tapped} disabled={disabled||choice===q.answer}/>:<strong className="block text-center text-5xl text-teal-950">{q.digit}</strong>}
   {q.options&&<div ref={choicesRef} role="group" aria-label="Pilihan jawapan" className="flex flex-wrap justify-center gap-2">
     {q.options?.map((value,i)=><button type="button" aria-pressed={choice===value} key={value} data-sq-voice-focus={voiceOption===i?"true":undefined} className={secondary+" min-w-[64px] text-xl "+(voiceOption===i?" ring-4 ring-indigo-600 ring-offset-2 ":"")+(choice===value?(value===q.answer?"!bg-emerald-100":"!bg-amber-100"):"")}
       disabled={disabled||choice===q.answer} onClick={()=>onChoose(value)}>{q.place?placeLabel(value,q.object):value}</button>)}
   </div>}
   {q.pictures&&<div ref={choicesRef} role="group" aria-label="Pilih kotak" className="mx-auto grid max-w-sm gap-2" data-sq-picture-choices>
      {q.pictures.map((n,i)=><button type="button" key={n} aria-pressed={choice===n} data-sq-voice-focus={voiceOption===i?"true":undefined} className={secondary+" !block !px-2 "+(voiceOption===i?" ring-4 ring-indigo-600 ring-offset-2 ":"")+(choice===n?(n===q.answer?"!bg-emerald-100":"!bg-amber-100"):"")}
        disabled={disabled||choice===q.answer} onClick={()=>onChoose(n)}><span className="block pb-1">{pictureOptionLabels[i]}</span><Tokens boxed count={n}/></button>)}
    </div>}
   {choice!==null&&<div className="rounded-xl bg-teal-50 p-3" data-sq-feedback>
     <p role="status" className="flex items-start gap-2 font-semibold">
      {choice===q.answer?<Check aria-hidden="true" className="size-5 shrink-0"/>:<RotateCcw aria-hidden="true" className="size-5 shrink-0"/>}
      {choice===q.answer?(q.place?(q.object==="guli"?"Betul! Satu kumpulan 10 guli ialah 1 puluh. Tiada guli di luar, jadi 0 sa.":"Betul! Satu ikat sepuluh ialah 1 puluh. Tiada yang di luar ikatan, jadi 0 sa."):q.digit===undefined?(q.count===0?"Betul! Bekas masih ada, tetapi tiada isi. Bilangannya sifar.":"Wah, betul! Jumlahnya "+word[q.count]+"."):"Bijak! Kotak ini sepadan dengan angka "+q.answer+"."):hint||"Cuba lagi. Lihat soalan sekali lagi."}
     </p>
     {playFeedback&&<button type="button" data-sq-feedback-audio className={secondary+" mt-2 gap-2"} disabled={disabled} onClick={playFeedback}>
       <Volume2 size={18} aria-hidden="true"/>{feedbackPlaying?"Suku sedang bercakap…":voiceMuted?"Hidupkan dan dengar maklum balas":"Dengar maklum balas"}
     </button>}
   </div>}
 </>;
}
function CountBackTeroka({onNext}){
 const [left,L]=useState(countBackStart),[removed,R]=useState(null),[ready,B]=useState(true);
 return <div className="space-y-3">
   <SukuSays>{!ready?countBackVoice.prompt:left===0?countBackVoice.afterZero:countBackVoice.intro}</SukuSays>
   <div className="rounded-xl border border-amber-300 bg-amber-50 p-3">
    <h4 className="mb-2 font-bold">Bekas Adam</h4>
    <div className="grid grid-cols-5 gap-1.5" aria-label="Guli dalam bekas">
     {Array.from({length:10},(_,i)=><span key={i} className="flex min-h-12 items-center justify-center rounded-lg border border-amber-200 bg-white/70">{i>=left?null:i===left-1?
       <button type="button" aria-label="Keluarkan satu guli" disabled={!ready} onClick={()=>{R(i);L(removeOne(left));B(false);}} className="flex min-h-12 w-full min-w-0 items-center justify-center rounded-lg border-2 border-teal-700"><CountObject object="guli"/></button>:<CountObject object="guli"/>}</span>)}
    </div>
   </div>
   {removed!==null&&<div className="flex items-center gap-2"><div key={removed} className="motion-safe:animate-in motion-safe:slide-in-from-top-2"><CountObject object="guli"/></div><span>Satu guli dikeluarkan.</span></div>}
   {ready?<p className="rounded-lg bg-teal-50 p-2 text-center font-bold" role="status">Guli yang tinggal: {left}</p>:<button type="button" className={secondary} onClick={()=>B(true)}>Semak bilangan</button>}
   {ready&&left===0&&<button type="button" className={primary} onClick={onNext}>Ke Cuba</button>}
 </div>;
}
export function SifarSepuluhJourney({mapTo,returnLabel="Kembali ke peta",reviewCountBack=false}){
 const [stage,setStage]=useState(0),[step,setStep]=useState(0),[marks,setMarks]=useState(0),[shown,setShown]=useState(false);
 const [observedZero,setObservedZero]=useState(false);
 const [needsPractice,setNeedsPractice]=useState(false),[transfer,setTransfer]=useState(false);
 const [reasonStep,setReasonStep]=useState(null),[reasonReady,setReasonReady]=useState(false);
 const [grouped,setGrouped]=useState(false),[hideWriting,setHideWriting]=useState(false);
 const [choice,setChoice]=useState(null),[muted,setMuted]=useState(false),[speaking,setSpeaking]=useState(false),[message,setMessage]=useState(""),[cue,setCue]=useState(false);
 const player=useRef(null),queue=useRef(null),heading=useRef(null),last=useRef(null);
 const audio={...baseAudio,...sifarSepuluhVoice,...recordedSifarVoice};
 const [voiceOption,setVoiceOption]=useState(null);
 const marksRef=useRef(0), groupButton=useRef(null);
 const canShowGroupButton=stage===2&&step===1&&marks===10&&!grouped&&!speaking;
 useEffect(()=>{
   if(!canShowGroupButton)return;
   const el=groupButton.current;
   const box=el?.getBoundingClientRect();
   if(box&&(box.bottom>window.innerHeight-8||box.top<8)){
     const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
     el.scrollIntoView?.({block:"center",behavior:reduced?"instant":"smooth"});
   }
 },[canShowGroupButton]);
 const getQueue=()=>queue.current??=(createQaPlayer({audio,element:()=>player.current,update:v=>{
   if(v.speaking!==undefined)setSpeaking(v.speaking);
   if(v.status!==undefined)setMessage(v.status);
   if(v.cue!==undefined)setCue(v.cue);
   if(v.activeOption!==undefined)setVoiceOption(v.activeOption);
 }}));
 const nextButton=primary+(cue&&!speaking?" ring-2 ring-offset-2 ring-amber-500 motion-safe:animate-pulse":"");
 function listen(key,force=false,after){
   if(!audio[key])return;
   last.current=key;
   if(!muted||force)getQueue().start(after?[{key},{key:after}]:[{key}]);
   else setCue(true);
 }
 function playTracks(tracks){
   const available=tracks.filter(track=>audio[track.key]?.url);
   if(available.length)last.current=available[0].key;
   if(!muted&&available.length)getQueue().start(available);
   else setCue(true);
 }
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[stage,step,reasonStep]);
 useEffect(()=>{
   if(reasonStep===null||speaking)return;
   const timer=window.setTimeout(()=>setReasonReady(true),REASON_PAUSE_MS);
   return ()=>window.clearTimeout(timer);
 },[reasonStep,speaking]);
 useEffect(()=>()=>queue.current?.stop(false),[]);
 const petiCue=step===0?"story-open-aina":"story-open-adam";
 const instructionKey=stage===0?"kp-sapaan":stage===1&&audio["story-mission"]?"story-mission":stage===2&&!shown&&audio[petiCue]?petiCue:stage===2&&shown&&!grouped?
   (step===0?(observedZero?(audio["story-aina-reveal"]?"story-aina-reveal":"zero"):audio["story-aina-look"]?"story-aina-look":null):
    marks===0?(audio["story-adam-look"]?"story-adam-look":"guided"):marks<10?"guided":null):
   stage===3&&!transfer?sifarPracticeClip(practice[step]):stage===4&&!hideWriting?(step===0?"write-0":"write-10"):stage===5&&step===0?"core-intro":stage===6?(audio["story-finish"]?"story-finish":"finish"):null;
 const replayKey=stage===2&&step===2&&reviewCountBack?null:(instructionKey||last.current);
 function playGroupingCue(key,onSettled,onStarted){
   if(muted||!audio[key]?.url)return false;
   getQueue().start([{key}],{onComplete:onSettled,onFailure:onSettled,onStarted});
   return true;
 }
 function startGreeting(){
   if(!last.current)listen("kp-sapaan");
 }
 const advance=(next,key)=>{
   queue.current?.stop();last.current=null;setMessage("");setCue(!key||muted);setStep(0);marksRef.current=0;setMarks(0);setChoice(null);setShown(false);setGrouped(false);setHideWriting(false);setNeedsPractice(false);setTransfer(false);setObservedZero(false);setReasonStep(null);setReasonReady(false);setStage(next);if(key)listen(key);
 };
 const nextCard=(key)=>{
   queue.current?.stop();last.current=null;setMessage("");setCue(!key||muted);setStep(step+1);marksRef.current=0;setMarks(0);setChoice(null);setShown(false);setGrouped(false);setHideWriting(false);setNeedsPractice(false);setTransfer(false);setObservedZero(false);if(key)listen(key);
 };
 const mark=i=>{
   const next=nextCount(marksRef.current,i);
   if(queue.current?.running||next===marksRef.current)return;
   marksRef.current=next;setMarks(next);
   if(next===10&&audio["story-adam-total"]&&audio["group-before"])playTracks([{key:"story-adam-total"},{key:"group-before"}]);
   else listen(next===10?"total-10":"number-"+next);
 };
 const q=(stage===3?(transfer?practiceTransfer:practice):reinforcement)[step];
 const qIsActive=stage===3||(stage===5&&reasonStep===null), qId=qIsActive?q.id:null;
 const reasonKey=reasonStep===0?"reason-a":"reason-b";
 function openReason(index){
   setReasonReady(false);
   setReasonStep(index);
   listen(index===0?"reason-a":"reason-b");
 }
 function finishReason(){
   if(audio["story-finish"]&&audio["finish-transfer"]){
     advance(6);
     playTracks([{key:"story-finish"},{key:"finish-transfer"}]);
   }else advance(6,audio["story-finish"]?"story-finish":audio.finish?"finish":"cheer");
 }
 useEffect(()=>{
   if(!qId||!audio[qId+"-ask"])return;
   const intro=stage===5&&step===0?[{key:"core-intro"}]:[];
   playTracks([...intro,...questionCueTracks(q)]);
   // Each card owns a single narration sequence, not a restart on choosing or muting.
 },[qId]);
 const chosenFeedback=qIsActive&&choice!==null?feedbackCue(q,choice,{guided:stage===3&&!transfer}):null;
 const answerVoice=chosenFeedback&&audio[chosenFeedback]?{
   playFeedback:()=>{if(muted)setMuted(false);listen(chosenFeedback,true);},
   feedbackPlaying:speaking&&last.current===chosenFeedback,
   voiceMuted:muted,
 }:null;
 const result=revealCount(step,step===0?observedZero:shown,marks);
 return <NumberMissionFrame name={title} stageLabel={steps[stage]} headingRef={heading} trailStage={frameStep[stage]} completed={stage===6}
   voice={{enabled:!muted,toggle:()=>{if(!muted)queue.current?.stop();setMuted(v=>!v);setMessage("");setCue(true);}}}
   replay={!muted&&reasonStep===null&&!(stage===4&&hideWriting)&&replayKey&&<button type="button" className={secondary+" gap-2"} disabled={speaking} onClick={()=>qIsActive&&audio[qId+"-ask"]?playTracks(questionCueTracks(q)):listen(replayKey,true)}><Volume2 size={18} aria-hidden="true"/>{stage===0?"Dengar suara Suku":qIsActive?"Dengar soalan":"Dengar lagi"}</button>}
   top={<audio ref={player} preload="none"/>}>
   {message&&!muted&&<p role="status" className="rounded-lg bg-amber-50 p-2 text-sm text-amber-950">{message}</p>}
   {stage===0&&<Kp2027ActivityCard kind="sapaan" title="Hai! Saya Suku Penyu" lead="Hari ini kita kenal sifar dan sepuluh.">
     <button type="button" className={nextButton} disabled={speaking} onClick={()=>advance(1,audio["story-mission"]?"story-mission":undefined)}>Mula</button>
     <img src={sifarSepuluhSukuArt} alt="Suku Penyu menunjukkan angka 0 pada bekas kosong dan angka 10 pada bekas berisi sepuluh biji guli." width={1312} height={1199}
       data-sq-sapaan-art className="block h-auto w-full max-h-[min(54svh,420px)] rounded-2xl border border-teal-200 bg-teal-50 object-contain" onLoad={startGreeting} onError={startGreeting}/>
   </Kp2027ActivityCard>}
   {stage===1&&<Kp2027ActivityCard kind="misi" title="Misi: Dua bekas misteri" >
     <figure data-sq-mystery-opening className="mx-auto w-full overflow-hidden rounded-2xl border border-teal-200 bg-teal-50">
       <img src={mysteryStoryArt} alt="Aina melihat bekas bintang. Adam menunjuk ke bekas bulan. Kedua-duanya tertutup." width={1672} height={941} className="block h-auto w-full"/>
     </figure>
     <SukuSays>{sifarSukuDialogue.mission}</SukuSays>
     <RealObjectsPrompt listen={listen} hasVoice={key=>!muted&&Boolean(audio[key])} disabled={speaking}/>
     <button type="button" className={nextButton} disabled={speaking} onClick={()=>advance(2,audio["story-open-aina"]?"story-open-aina":undefined)}>Jom buka bekas</button>
   </Kp2027ActivityCard>}
   {stage===2&&step<2&&<Kp2027ActivityCard kind="teroka" title={step===0?"Buka bekas Aina":"Kira guli dalam bekas Adam"}
       step={(step+1)+(reviewCountBack?" daripada 3":" daripada 2")}>
     {!shown&&<SukuSays>{step===0?sifarSukuDialogue.openAina:sifarSukuDialogue.openAdam}</SukuSays>}
     {shown&&step===0&&!observedZero&&<SukuSays>{sifarSukuDialogue.ainaLook}</SukuSays>}
     {shown&&step===1&&marks<10&&<SukuSays>{sifarSukuDialogue.adamLook}</SukuSays>}
     <Kp2027MysteryChest key={step} storySrc={mysteryStoryArt} emptyShotSrc={step===0?ainaEmptyShot:adamOpenShot} name={step===0?"Aina":"Adam"} variant={step===0?"star":"moon"} openingDisabled={speaking}
       onOpened={()=>{
         setShown(true);
         if(step===0)listen("story-aina-look");
         else listen(audio["story-adam-look"]?"story-adam-look":"guided");
       }}>
       {step===1&&<Tokens count={10} chest guided marks={marks} onMark={mark} disabled={speaking}/>}
     </Kp2027MysteryChest>
     {shown&&step===0&&!observedZero&&<button type="button" data-sq-observe-zero className={nextButton} disabled={speaking} onClick={()=>{setObservedZero(true);listen(audio["story-aina-reveal"]?"story-aina-reveal":"zero");}}>Dah lihat</button>}
     {result!==null&&<><NumberLabel n={result}/><SukuSays>{step===0?sifarSukuDialogue.ainaReveal:sifarSukuDialogue.adamTotal}</SukuSays>
       {step===1&&<TenGrouping grouped={grouped} onGroup={()=>{setGrouped(true);listen("group-result");}} disabled={speaking} groupButton={groupButton} muted={muted} playCue={playGroupingCue} listen={listen} travelMs={audio["group-travel"]?.durationMs?Math.round(audio["group-travel"].durationMs/(audio["group-travel"].playbackRate||1)):groupingBeats.travel.ms}/>}
       {(step===0||grouped)&&<button type="button" className={nextButton} disabled={speaking} onClick={()=>step===0?nextCard(audio["story-open-adam"]?"story-open-adam":undefined):reviewCountBack?nextCard():advance(3,sifarPracticeClip(practice[0]))}>{step===0?"Ke bekas seterusnya":reviewCountBack?"Bilang ke belakang":"Ke Cuba"}</button>}</>}
   </Kp2027ActivityCard>}
   {stage===2&&step===2&&reviewCountBack&&<Kp2027ActivityCard kind="teroka" title="Bilang ke belakang satu-satu" step="3 daripada 3"><CountBackTeroka onNext={()=>advance(3,sifarPracticeClip(practice[0]))}/></Kp2027ActivityCard>}
   {stage===3&&<Kp2027ActivityCard kind="cuba" title={q.place?(q.object==="guli"?"Berapa kumpulan? Berapa guli di luar?":"Berapa ikat? Berapa batang di luar?"):"Berapa biji "+objectNames[q.object||"guli"]+"?"} step={transfer?"Contoh baharu":(step+1)+" daripada "+practice.length}
       lead={transfer?"Lihat rajah. Pilih jawapan.":q.place?"Lihat rajah. Pilih jawapan.":q.count===0?"Lihat di dalam bekas. Pilih angka.":"Ketik setiap guli sekali. Pilih angka bagi jumlahnya."}>
     <Question key={q.id} q={q} choice={choice} {...answerVoice} hint={transfer?undefined:practiceHints[q.id]} voiceOption={voiceOption} onChoose={value=>{
       setChoice(value);
       if(value!==q.answer&&!transfer)setNeedsPractice(true);
       const key=feedbackCue(q,value,{guided:!transfer});
       const fallback=value===q.answer?(transfer?"cheer":q.count===0?"zero":"total-10"):"retry";
       listen(audio[key]?key:fallback,false,value===q.answer&&fallback!=="cheer"?"cheer":undefined);
     }} disabled={speaking}/>
     {choice===q.answer&&<button type="button" className={nextButton} disabled={speaking} onClick={()=>{
       if(needsPractice&&!transfer){queue.current?.stop();last.current=null;setChoice(null);setMessage("");setCue(true);setTransfer(true);return;}
       if(step<practice.length-1)nextCard(sifarPracticeClip(practice[step+1]));
       else advance(4,"write-0");
     }}>{needsPractice&&!transfer?"Cuba contoh lain":"Seterusnya"}</button>}
   </Kp2027ActivityCard>}
   {stage===4&&<Kp2027ActivityCard kind="ingat" title="Lihat, sebut dan tulis" step={(step+1)+" daripada 2"} lead={hideWriting?"Sebut bilangannya. Tulis angka dan nama nombor di kertas.":"Lihat cara menulis. Kemudian cuba tulis pada kertas."}>
     <ol className="mx-auto flex w-fit flex-wrap items-center justify-center gap-2 text-sm font-bold" aria-label="Langkah menulis">
       <li className="rounded-lg bg-teal-50 px-2 py-1">1. Lihat</li><li className={"rounded-lg px-2 py-1 "+(hideWriting?"bg-amber-100":"bg-teal-50")}>2. Tulis</li><li className="rounded-lg bg-teal-50 px-2 py-1">3. Semak</li>
     </ol>
     {hideWriting?<Tokens count={step===0?0:10}/>:<DigitGuide key={step} n={step===0?0:10} word={step===0?"sifar":"sepuluh"}/>}
     {!hideWriting&&<p className="mx-auto w-fit rounded-lg bg-teal-50 px-3 py-2 text-center font-semibold">{step===0?"Sifar: tiada guli.":"Sepuluh: 1 kumpulan puluh dan 0 guli di luar."}</p>}
     <button type="button" className={secondary+" mx-auto"} disabled={speaking} aria-pressed={hideWriting} onClick={()=>{setHideWriting(v=>!v);listen(hideWriting?(step===0?"write-0":"write-10"):"writing-try");}}>{hideWriting?"Semak dengan contoh":"Cuba tanpa contoh"}</button>
     {!muted&&hideWriting&&audio["writing-try"]&&<button type="button" className={secondary+" mx-auto gap-2"} disabled={speaking} onClick={()=>listen("writing-try")}><Volume2 size={18} aria-hidden="true"/>Dengar arahan menulis</button>}
     {!muted&&!hideWriting&&<button type="button" className={secondary+" mx-auto gap-2"} disabled={speaking} onClick={()=>listen(step===0?"write-0":"write-10")}><Volume2 size={18} aria-hidden="true"/>Dengar cara menulis</button>}
     <button type="button" className={nextButton} disabled={speaking} onClick={()=>step===0?nextCard("write-10"):advance(5,audio["q1-ask"]?undefined:"core-intro")}>{step===0?"Kad seterusnya":"Ke Pengukuhan"}</button>
   </Kp2027ActivityCard>}
   {stage===5&&reasonStep===null&&<Kp2027ActivityCard kind="pengukuhan" title={q.place?"Berapa ikat? Berapa batang di luar?":q.digit===undefined?(q.object==="pensel"?"Berapa batang pensel?":"Berapa biji guli?"):"Kotak mana sepadan dengan angka ini?"}
       step={(step+1)+" daripada "+reinforcement.length} lead={q.place?"Lihat rajah. Pilih jawapan.":undefined}>
     <Question key={q.id} q={q} choice={choice} {...answerVoice} voiceOption={voiceOption} onChoose={value=>{
       setChoice(value);
       const key=feedbackCue(q,value);
       if(audio[key]||value!==q.answer)listen(audio[key]?key:"retry");
     }} disabled={speaking}/>
     {choice===q.answer&&<button type="button" className={primary} disabled={speaking}
       onClick={()=>step===reinforcement.length-1?openReason(0):nextCard()}>{step===reinforcement.length-1?"Tunjuk dan terangkan":"Soalan seterusnya"}</button>}
   </Kp2027ActivityCard>}
   {stage===5&&reasonStep!==null&&<ReasoningCard step={reasonStep} speaking={speaking} ready={reasonReady}
     onReplay={()=>{setReasonReady(false);if(muted)setMuted(false);listen(reasonKey,true);}}
     onNext={()=>reasonStep===0?openReason(1):finishReason()}/>}
   {stage===6&&<Kp2027ActivityCard kind="tamat" title="Syabas! Misi berjaya" >
      <SukuSays>{sifarSukuDialogue.finish}</SukuSays>
      <div data-sq-mission-results className="mx-auto grid max-w-2xl gap-3 sm:grid-cols-2">
        {[[0,"Aina"],[10,"Adam"]].map(([n,name])=><figure key={name} className="space-y-2 rounded-xl border border-teal-200 bg-teal-50 p-2">
          <figcaption className="text-center font-bold">Bekas {name} · {n} {word[n]}</figcaption>
          <div className="relative overflow-hidden rounded-lg">
            <img src={n===0?ainaEmptyShot:adamOpenShot} alt={n===0?"Peti bintang Aina terbuka dan kosong":"Peti bulan Adam terbuka"} className="block h-auto w-full"/>
            {n===10&&<div className="absolute left-[28%] top-[54%] grid h-[15%] w-[43%] grid-cols-5 grid-rows-2 place-items-center" aria-label="Sepuluh biji guli di dalam peti" role="img">
              {Array.from({length:10},(_,i)=><img key={i} src={glassMarble} alt="" className="max-h-full w-full object-contain"/>)}
            </div>}
          </div>
        </figure>)}
      </div>
      <p>Cuba cari contoh lain: satu bekas tanpa isi dan satu kumpulan yang ada sepuluh benda.</p>
      <div className="flex flex-wrap justify-center gap-2"><Link className={primary+" !mx-0"} to={mapTo}>{returnLabel}</Link>
       <button type="button" className={secondary} disabled={speaking} onClick={()=>advance(0)}>Cuba semula</button></div>
   </Kp2027ActivityCard>}
 </NumberMissionFrame>;
}
export default function Kp2027SifarSepuluhPage(props){
 const {studentId,data,loading}=useStudentData();
 if(loading)return <p role="status">Memuatkan nota…</p>;
 if(!canOpenKp2027Kenali(studentId,data))return <p role="status">Nota ini untuk profil murid Tahun 1 yang sudah disahkan.</p>;
 return <SifarSepuluhJourney key={studentId} {...props}/>;
}
