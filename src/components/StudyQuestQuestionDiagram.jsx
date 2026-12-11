import React from "react";
import "./studyQuestQuestionDiagram.css";
import StudyQuestBundle from "@/components/StudyQuestBundle.jsx";

function ObjectToken({icon}){
  if(!icon)return <span className="inline-block size-3.5 rounded-full border border-[#2C674C] bg-[#8CCCAB]" aria-hidden="true"/>;
  if(icon.startsWith("boneka-")){
    const red=icon==="boneka-merah", color=red?"#D52D45":"#3574CD", line=red?"#8D1930":"#1D4B97";
    return <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true">
      <circle cx="6.5" cy="6" r="3" fill={color} stroke={line}/><circle cx="17.5" cy="6" r="3" fill={color} stroke={line}/>
      <ellipse cx="12" cy="15.7" rx="6" ry="6.7" fill={color} stroke={line}/>
      <circle cx="12" cy="9.5" r="6.3" fill={color} stroke={line}/>
      <ellipse cx="12" cy="11.7" rx="3" ry="2.3" fill="#FFF0DF"/><circle cx="9.7" cy="8.8" r=".75" fill="#202524"/><circle cx="14.3" cy="8.8" r=".75" fill="#202524"/>
    </svg>;
  }
  if(icon==="🎀")return <svg viewBox="0 0 24 20" className="h-5 w-6 shrink-0" aria-hidden="true"><path d="M2 6h20l-3 4 3 4H2l3-4z" fill="#DF4975" stroke="#92244D"/></svg>;
  if(icon==="🌰")return <svg viewBox="0 0 18 20" className="h-5 w-4 shrink-0" aria-hidden="true"><ellipse cx="9" cy="10" rx="4.5" ry="7.7" fill="#AA7040" stroke="#68451F" transform="rotate(26 9 10)"/></svg>;
  return <span aria-hidden="true" className="text-xl leading-none">{icon}</span>;
}
function Counters({n,icon}){
  const dozensLike=n>20?Math.floor(n/10):0, ones=n-dozensLike*10;
  if(n===0)return <span className="text-xs font-semibold text-[#526359]">Kosong</span>;
  return <span className="flex flex-wrap items-center justify-center gap-1.5" aria-hidden="true">
    {Array.from({length:dozensLike},(_,i)=><span key={"bundle-"+i} className="rounded-md border border-[#AFCBB8] bg-white px-1.5 py-0.5 text-xs font-black">{icon} 10</span>)}
    {Array.from({length:ones},(_,i)=><ObjectToken key={i} icon={icon}/>)}
  </span>;
}
const names={"+":"tambah","−":"tolak","=":"sama dengan"};
function AnswerTarget({kind,answer}){
  const filled=answer!==undefined;
  const symbol=kind==="symbol";
  const operation=kind==="operation";
  const value=filled?answer:"?";
  const label=operation?(filled?"Operasi dipilih: "+value:"Operasi belum dipilih"):filled?(symbol?"Tanda diisi: "+(names[value]??value):"Nombor diisi: "+value):(symbol?"Kotak tanda belum diisi":"Kotak nombor belum diisi");
  return <span role="img" aria-label={label} data-answer-target={kind} data-filled={filled?"true":"false"}
    className={"mx-auto grid max-w-full shrink-0 place-items-center rounded-xl border-[3px] font-black "+
      (operation?"sq-operation-value min-h-12 w-max min-w-[6rem] max-w-[9rem] px-2.5 py-1.5 text-center text-[1.0625rem] leading-tight sm:min-h-14 sm:text-[1.1875rem] ":"size-12 text-[2rem] leading-none sm:size-16 sm:text-[2.6rem] ")+
      (filled?"border-solid border-[#36744C] bg-[#DDF2E2] text-[#174B2F]":"border-dashed border-[#805708] bg-[#FFEDB0] text-[#65440A]")}>
    <span aria-hidden="true" className={operation?"min-w-0 max-w-full":undefined}>{value}</span>
  </span>;
}

function Panel({group,small=false,confirmedAnswer}){
  const {n,label,icon,shape}=group;
  const well=shape==="plate"?"rounded-[45%] border-2 border-[#849F91] bg-white ring-2 ring-inset ring-[#E5EFE9]":shape==="tray"?"rounded-xl border-2 border-[#B3814F] bg-[#FFF4DA]":shape==="tin"?"rounded-[1.3rem] border-2 border-[#7396A4] bg-[#EBF6F9]":"rounded-lg bg-white/80";
  return <div className={"min-w-0 rounded-xl border border-[#D6E5D8] bg-[#F1F8EE] text-center "+(small?"p-1.5":"p-2.5")}>
    <p className="text-xs font-bold leading-snug text-[#2C5842]">{label}</p>
    {n===null?<div className="mt-1.5"><AnswerTarget kind="number" answer={confirmedAnswer}/></div>:
      <div role="img" aria-label={label+": "+n} className={"mt-1.5 flex min-h-10 items-center justify-center gap-1.5 px-1.5 py-1.5 "+well}>
        <Counters n={n} icon={icon}/><span aria-hidden="true" className="ml-0.5 rounded-md bg-[#E2F1E7] px-1.5 py-0.5 text-sm font-black text-[#143C27]">{n}</span>
      </div>}
  </div>;
}

function JumpCue({diagram}){
  const {forward,start,stepCount}=diagram;
  const width=366;
  const points=Array.from({length:Math.max(1,stepCount)+1},(_,i)=>forward?32+i*302/Math.max(1,stepCount):334-i*302/Math.max(1,stepCount));
  return <div>
    <p className="mb-1 text-center text-sm font-bold text-[#285542]">{stepCount===0?"Tiada lompatan":(forward?"Maju ":"Undur ")+stepCount+" lompatan"}</p>
    <svg viewBox={"0 0 "+width+" 68"} className="mx-auto block w-full max-w-md" role="img" aria-label={"Garis nombor kosong, mula pada "+start}>
      <path d="M32 35H334" stroke="#66917D" strokeWidth="3" strokeLinecap="round"/>
      {points.map((x,i)=><g key={i}>
        <path d={"M"+x+" 30v10"} stroke="#466D59" strokeWidth="2"/>
        {i===0&&<><circle cx={x} cy="35" r="8" fill="#215B41"/><text x={x} y="60" textAnchor="middle" fontSize="17" fontWeight="800" fill="#184B35">{start}</text></>}
      </g>)}
      {stepCount>0&&<><path d={forward?"M128 14H238":"M238 14H128"} stroke="#266849" strokeWidth="3" strokeLinecap="round"/>
      <path d={forward?"M231 8l8 6-8 6":"M135 8l-8 6 8 6"} stroke="#266849" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/></>}
    </svg>
  </div>;
}
function PlacePanel({n,label,icon}){
  const hundreds=Math.floor(n/100), tens=Math.floor(n%100/10), units=n%10;
  const unit=icon==="🌰"?"biji":icon==="🎀"?"jalur":"batang";
  const bundle=icon==="🌰"?"paket":"ikat";
  return <div className="min-w-0 rounded-xl border border-[#D2E5D9] bg-white p-2">
    <p className="text-center text-xs font-bold text-[#2A5942]">{label}: <strong>{n}</strong></p>
    <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-center">
      {hundreds>0?<div className="col-span-2 rounded-lg bg-[#E9F1FE] p-2 text-xs font-bold text-[#214965]">1 ratus · 100 {unit}</div>:null}
      <div className="rounded-lg bg-[#DFEFE4] p-1.5"><p className="text-xs font-bold">Puluh</p>
        <div className="flex flex-wrap justify-center gap-0.5">
          {Array.from({length:tens},(_,i)=><StudyQuestBundle key={i} icon={icon} className="h-5 w-7"/>)}
        </div>
        <p className="text-xs font-bold">{tens} {bundle}</p>
      </div>
      <div className="rounded-lg bg-[#FFF0D0] p-1.5"><p className="mb-1 text-xs font-bold">Sa</p><Counters n={units} icon={icon}/></div>
    </div>
  </div>;
}

export default function StudyQuestQuestionDiagram({diagram,confirmedAnswer,answerKind}){
  if(!diagram)return null;
  let content;
  if(diagram.kind==="panels"&&diagram.operator==="□"&&answerKind==="operation")content=<div className="sq-operation-grid grid min-w-0 items-center gap-2">
    <Panel group={diagram.panels[0]}/>
    <div data-operation-slot="" className="min-w-0"><AnswerTarget kind="operation" answer={confirmedAnswer}/></div>
    <Panel group={diagram.panels[1]}/>
  </div>;
  else if(diagram.kind==="panels")content=<div className={"grid items-center gap-1.5 "+(diagram.operator?"grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]":"grid-cols-2")}>
    <Panel group={diagram.panels[0]}/>
    {diagram.operator==="□"?<AnswerTarget kind="symbol" answer={confirmedAnswer}/>:diagram.operator&&<span className="text-center text-2xl font-black text-[#1A4D38]">{diagram.operator}</span>}
    <Panel group={diagram.panels[1]}/>
  </div>;
  else if(diagram.kind==="symbol-gap")content=<div aria-label={diagram.label} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5">
    {[diagram.left,diagram.right].map((part,i)=><React.Fragment key={i}>
      {i===1&&<AnswerTarget kind="symbol" answer={confirmedAnswer}/>}
      <div className="space-y-1 rounded-xl border border-[#D9E8D9] bg-white p-1.5 text-center">
        <p className="text-lg font-black text-[#214C38]">{part.join(" + ")}</p>
        <div className="flex min-h-10 flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-[40%] border border-[#89A899] bg-[#F1F8EF] px-1 py-1.5">
          {part.map((n,j)=><Counters key={j} n={n} icon={diagram.icon}/>)}
        </div>
      </div>
    </React.Fragment>)}
  </div>;
  else if(diagram.kind==="jump")content=<JumpCue diagram={diagram}/>;
  else if(diagram.kind==="place-inputs")content=<div className="grid gap-2 sm:grid-cols-2">
    {diagram.values.map((n,i)=><PlacePanel key={i} n={n} label={diagram.names[i]} icon={diagram.icon}/>)}
  </div>;
  else if(diagram.kind==="packs")content=<div className="grid grid-cols-2 gap-1.5 min-[560px]:grid-cols-3">
    {Array.from({length:diagram.count},(_,i)=><Panel key={i} small group={{label:"Kumpulan "+(i+1),n:diagram.unit,icon:"🌟"}}/>)}
  </div>;
  else if(diagram.kind==="repeat-out")content=<div className="space-y-2">
    <div className="grid grid-cols-2 gap-1.5">
      <Panel group={{label:"Jumlah mula",n:diagram.start,icon:diagram.icon,shape:diagram.icon?"tray":undefined}}/>
      <Panel group={{label:"Ambil setiap kali",n:diagram.unit,icon:diagram.icon,shape:diagram.icon?"plate":undefined}}/>
    </div>
    <p className="text-center text-xs font-bold text-[#285542]">{diagram.count===null?"Ulang hingga habis.":"Ulang "+diagram.count+" kali."}</p>
  </div>;
  else if(diagram.kind==="missing")content=<div className="flex flex-wrap items-stretch justify-center gap-1.5">
    <div className="min-w-[5rem] flex-1"><Panel small group={diagram.top} confirmedAnswer={confirmedAnswer}/></div>
    <span className="self-center text-xl font-black" aria-hidden="true">{diagram.operator}</span>
    <div className="min-w-[5rem] flex-1"><Panel small group={diagram.move} confirmedAnswer={confirmedAnswer}/></div>
    <span className="self-center text-xl font-black" aria-hidden="true">=</span>
    <div className="min-w-[5rem] flex-1"><Panel small group={diagram.known}/></div>
  </div>;
  return <figure className="mt-3 min-w-0 [container:sq-question/inline-size] rounded-2xl border border-[#D3E5D7] bg-[#F7FBF6] p-2 sm:p-3" aria-label="Rajah soalan" data-question-diagram={diagram.kind}>{content}</figure>;
}
