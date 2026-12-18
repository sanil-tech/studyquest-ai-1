import React,{useState} from "react";
import ShapeMark from "./BentukShapeMark";
import BentukTriangleTouch from "./BentukTriangleTouch";
import storyMedia from "@/data/kssr/bentukStoryMedia.json";
import { bentukStoryPattern } from "@/data/kssr/bentukStoryPattern.mjs";
import BentukSolidMark from "./BentukSolidMark";
const names={kubus:"Blok dengan muka-muka persegi",kuboid:"Blok memanjang",kon:"Model dengan tapak bulat dan hujung tirus",silinder:"Model dengan dua hujung bulat dan rata",sfera:"Model bulat seperti bola","piramid-persegi":"Model dengan tapak persegi dan puncak runcing",bulatan:"Kad bulat", "segi-tiga":"Kad tiga sisi","segi-empat-sama":"Kad empat sisi sama panjang","segi-empat-tepat":"Kad memanjang empat sisi",dadu:"Dadu",tin:"Tin",bola:"Bola","kotak-kasut":"Kotak kasut",kapur:"Kapur","topi-pesta":"Topi pesta",manik:"Manik","kotak-pensel":"Kotak pensel"};
const base=x=>x?.split("@")[0];
const descriptor=x=>!x?"Ruang kosong":names[base(x)]??"Kepingan atau blok";
const group="flex min-w-0 flex-wrap items-end justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3";
const placement={
 "kepala":[1,0],"badan":[1,1],"layar":[1,0],"bumbung":[1,0],"tengah":[1,1],"atas":[1,0],"bawah":[1,1],"bawah-terbalik":[1,1],
 "kaki-kiri":[0,2],"kaki-kanan":[2,2],"roda-kiri":[0,2],"roda-kanan":[2,2],"tingkap-kiri":[0,2],"tingkap-tengah":[1,2],"tingkap-kanan":[2,2],"tingkap":[1,1],
 "kelopak-atas":[1,0],"kelopak-kanan":[2,1],"kelopak-bawah":[1,2],"kelopak-kiri":[0,1]
};
const afterLabels=(parts,after)=>parts.map((token,index)=><ShapeMark key={index} token={token} label={descriptor(token)} tone={index}/>);
function Sequence({spec,placed}){
 let k=0;const tokens=spec.tokens.map(x=>x??placed[k++]??null);
 return <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(46px,100%),1fr))] gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2" aria-label="Barisan dari kiri ke kanan">{tokens.map((x,i)=><div className="flex min-w-0 flex-col items-center justify-end" key={i}>{spec.numbered&&<small className="font-semibold">{i+1}</small>}<ShapeMark label={descriptor(x)} token={x} tone={spec.tones?.[base(x)]??(x?Object.keys(names).indexOf(base(x))%6:0)} width={55}/></div>)}</div>;
}
function Trace({form,result,reveal}){
 return <div className={group} aria-label="Surihan dari model ke atas kertas"><ShapeMark token={form} label={descriptor(form)}/><span aria-hidden="true">→</span><div className="rounded border border-slate-300 bg-white p-3"><ShapeMark token={reveal?result:null} label={reveal?descriptor(result):"Kertas untuk surihan"}/></div></div>;
}
function GuidedTraceGallery({spec,spoken,allowManual,onReplay}){
 const [manual,setManual]=useState(null),[extra,setExtra]=useState(false);
 const focus=spoken??(allowManual?manual:null);
 const names=[["Muka kubus","Segi empat sama"],["Tapak tin","Bulatan"]];
 return <div className="space-y-3" data-guided-trace-gallery>
  {spec.examples.slice(0,2).map(({form,result},i)=>{
   const active=focus?.index===i, tracing=active&&focus.part==="jejak";
   const model=i===1?"tin":form, part=i===1?"tapak-bawah":"muka-depan";
   const showPaper=active&&focus.part==="hasil";
   return <figure key={form} data-trace-pair={model} data-trace-focus={active?focus.part:undefined}
    className={"m-0 rounded-xl border p-2 "+(active?"border-emerald-700 bg-emerald-50":"border-slate-200 bg-slate-50")}>
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
     <div className="flex min-w-0 flex-col items-center gap-1"><ShapeMark token={tracing?model+"@"+part:model} label={names[i][0]} width={70}/><figcaption className="text-sm font-bold">{names[i][0]}</figcaption></div>
     <span aria-hidden="true">→</span>
     <div className="flex min-w-0 flex-col items-center gap-1 rounded-lg bg-white p-1"><div className="relative size-[70px] max-w-full">
      <ShapeMark token={result} label={names[i][1]} width={70}/>
      {showPaper&&<svg aria-hidden="true" viewBox="0 0 74 74" className="pointer-events-none absolute inset-0 size-full" key={i+":hasil"}>
       <path d={i===0?"M13 13h48v48H13Z":"M37 11a26 26 0 1 1 0 52a26 26 0 1 1 0-52Z"}
        pathLength="1" fill="none" stroke="#047857" strokeWidth="4" className="motion-safe:animate-[bentuk-trace-line_.65s_ease-out]"/>
      </svg>}
     </div><span className="text-sm font-bold">{names[i][1]}</span></div>
    </div>
   </figure>;
  })}
  {allowManual&&<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Panduan surihan tanpa suara">
   {names.map(([label],i)=><button type="button" key={label} aria-pressed={manual?.index===i} className="min-h-11 rounded-lg border border-emerald-800 px-3 text-sm font-semibold"
    onClick={()=>setManual({index:i,part:manual?.index===i&&manual.part==="jejak"?"hasil":"jejak"})}>{manual?.index===i&&manual.part==="jejak"?"Lihat hasil ":"Ikut tepi "}{label.toLowerCase()}</button>)}
   {onReplay&&<button type="button" className="min-h-11 rounded-lg border border-emerald-800 px-3 text-sm font-semibold" onClick={()=>{setManual(null);onReplay();}}>Dengar surihan semula</button>}
  </div>}
  <button type="button" aria-expanded={extra} className="min-h-11 rounded-lg border border-emerald-800 px-3 text-sm font-semibold" onClick={()=>setExtra(x=>!x)}>
   {extra?"Sembunyikan dua contoh lain":"Lihat dua contoh lain"}
  </button>
  {extra&&spec.examples.slice(2).map(example=><Trace key={example.form} {...example} reveal/>)}
 </div>;
}
function Composite({spec,placed,targetChoices,onPick}){
 let fill=0;
 const points=spec.parts.map((token,i)=>{
  const tag=token?.split("@")[1]||"", clean=tag.replace("slot-","");
  const [x,y]=placement[clean]||[i%3,Math.floor(i/3)];
  const pending=tag.startsWith("slot-")||token===null;
  return {token:pending&&placed[fill]?placed[fill++]:token,x,y};
 });
 if(!points.length)return null;
 if(spec.name==="poster-kapal"&&points.length===5&&spec.parts.every(t=>!t?.includes("@slot-"))){
  return <div className={group}><svg viewBox="0 0 220 145" role="img" aria-label="Poster kapal dengan layar segi tiga, badan segi empat tepat dan tiga tingkap bulat" className="w-full max-w-[220px]">
   <path d="M101 14L148 85H62Z" fill="#f9aa66" stroke="#17384c" strokeWidth="3"/>
   <rect x="29" y="86" width="162" height="41" rx="1" fill="#69d5c3" stroke="#17384c" strokeWidth="3"/>
   {[69,110,151].map(x=><circle key={x} cx={x} cy="106" r="10" fill="#fff6d7" stroke="#17384c" strokeWidth="3"/>)}
  </svg></div>;
 }
 return <div className="mx-auto grid max-w-xs grid-cols-3 grid-rows-3 justify-items-center rounded-xl border border-slate-200 bg-slate-50 p-2" aria-label={"Pelan "+spec.name.replaceAll("-"," ")}>{points.map(({token,x,y},i)=><div key={i} className="grid place-items-center" style={{gridColumn:x+1,gridRow:y+1}}><ShapeMark token={token} label={descriptor(token)} tone={i} width={58}/></div>)}</div>;
}
export default function BentukDiagram({spec,done=false,reviewed=false,placed=[],story=false,showRotation=false,touch,traceGuide,spokenShape=null}){
 const [trace,setTrace]=useState(0),[showBase,setShowBase]=useState(false);
 if(!spec)return null;
 const reveal=spec.showResult!=="on-feedback"||reviewed||done;
 const s=spec.type;
 // In recall cards, show the object named in the question. For counting, mark
 // the answer only after the pupil has chosen to reveal it.
 if(spec.memorySolid){
  const {part,when,labels}=spec.memorySolid;
  const items=s==="shape-grid"?spec.rows[0]:[spec.form];
  const cue=when==="question"||reviewed?part:null;
  const bases=cue==="tapak-kedua";
  return <div className={group} data-bentuk-memory-solid data-memory-revealed={reviewed?"true":"false"}>
   {items.map((token,i)=><figure key={token} className="m-0 grid max-w-full place-items-center">
    <div className="flex flex-wrap items-center justify-center">
     <BentukSolidMark token={token} label={bases?"Pandangan atas silinder":labels[i]} size={bases?84:104} focusPart={cue} teaching/>
     {bases&&<BentukSolidMark token={token} label="Pandangan bawah silinder" size={84} focusPart={cue} bottomView teaching/>}
    </div>
    {items.length>1&&<figcaption className="text-sm font-semibold">{labels[i]}</figcaption>}
   </figure>)}
  </div>;
 }
 if(s==="shape-grid"&&spec.answerDiagramOnly===true&&!reviewed&&!done)return null;
 const feedbackGrid=s==="shape-grid"&&(done||reviewed)&&Array.isArray(spec.feedbackRows);
 if(s==="shape-grid")return <div className="space-y-2">
  {showRotation&&<button type="button" aria-pressed={showBase} onClick={()=>setShowBase(v=>!v)} className="rounded-lg border border-emerald-700 px-3 py-2 font-bold">Lihat dari sudut lain</button>}
  {(feedbackGrid?spec.feedbackRows:spec.rows).map((row,i)=><div key={i} className={group} data-bentuk-feedback-grid={feedbackGrid?"true":undefined}>
   {row.map((t,j)=>{
    const focus=!feedbackGrid&&spokenShape===t;
    const token=showRotation&&showBase?t+"@sisi-lain":t;
    const label=spec.solidModels?(t.endsWith("@pusing")?descriptor(t)+" dari sudut lain":descriptor(t)):
     feedbackGrid?t.replaceAll("-"," ").replace("@"," "):spec.answerDiagramOnly?spec.accessibleBrief:spec.labels?.[j]??descriptor(t);
    const mark=spec.solidModels?<BentukSolidMark key={t+":"+j} token={token} label={label} tone={j} size={row.length>2?84:112}/>:
     <ShapeMark key={j} token={token} label={label} tone={feedbackGrid?0:j}/>;
    return spec.spokenOptionTargets?<span key={j} data-bentuk-quiz-shape={t} data-bentuk-quiz-speaking={focus?"true":undefined} className={"max-w-full rounded-lg p-0.5 "+(focus?"outline outline-2 outline-sky-700":"")}>{mark}</span>:mark;
   })}
  </div>)}
 </div>;
 if(s==="shape-sequence")return <Sequence spec={spec} placed={placed}/>;
 if(s==="shape-pairs")return <div className={group}>{spec.pairs.map((pair,i)=><div key={i} className="flex items-center rounded-lg border bg-white p-1" aria-label={"Pasangan "+(i+1)}>{afterLabels(pair,reveal)}</div>)}</div>;
 if(s==="shape-zones"){
  if(touch&&spec.form==="segi-tiga")return <BentukTriangleTouch {...touch}/>;
  if(spec.solidModels)return <div className={group}>
   <BentukSolidMark token={spec.form} label={reviewed?"Piramid dengan tapak segi empat sama":"Model dari sudut bawah"} size={130} bottomView showBase={reviewed||done}/>
  </div>;
  const turns=spec.targets?.some(t=>t.startsWith("putar"));
  const underside=({kubus:"segi-empat-sama",kuboid:"segi-empat-tepat",kon:"bulatan",silinder:"bulatan","piramid-persegi":"segi-empat-sama"})[spec.form];
  return <div className="space-y-2"><div className={group}><ShapeMark token={spec.form+(spec.targets?.length===1?"@"+spec.targets[0]:"")} label={spec.markPremise?spec.accessibleBrief:descriptor(spec.form)} rotation={spec.rotation} width={130}/>{showBase&&underside&&<div className="flex flex-col items-center rounded-lg bg-white p-2"><ShapeMark token={underside} label="Pandangan bawah model" width={72}/><small>Pandangan bawah</small></div>}</div>
  {turns&&underside&&<button type="button" aria-pressed={showBase} onClick={()=>setShowBase(v=>!v)} className="rounded-lg border border-emerald-700 px-3 py-2 font-bold">{showBase?"Sembunyikan pandangan bawah":"Lihat dari bawah"}</button>}</div>;
 }
 if(s==="shape-trace")return <Trace {...spec} reveal={reveal&&(done||spec.stage!=="setup"||reviewed)}/>;
 if(s==="shape-trace-gallery"&&traceGuide)return <GuidedTraceGallery spec={spec} {...traceGuide}/>;
 if(s==="shape-trace-gallery")return <div className="space-y-2"><Trace {...spec.examples[trace]} reveal/><button type="button" className="rounded-lg border border-emerald-600 px-4 py-2 font-bold" onClick={()=>setTrace((trace+1)%spec.examples.length)}>Lihat surihan lain ({trace+1}/{spec.examples.length})</button></div>;
 if(s==="shape-composition")return <Composite spec={spec} placed={placed}/>;
 return null;
}
const storyLabels=["dadu","tin","bola","topi-pesta","kuboid","piramid-persegi"];
const flatStory=["bulatan","segi-tiga","segi-empat-sama","segi-empat-tepat"];
const BENTUK_3D_STORY_ART="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/001efb6f22cd3f2ff3cd1ac2f747591d_bab7-bentuk-3d-pondok-pembukaan-penutup.png";
export function BentukStory({completed=false,flat=false,missionId}){
 if(missionId==="kenali-bentuk-3d")return <figure className="m-0 overflow-hidden rounded-xl border border-emerald-200 bg-teal-50">
   <div className="relative overflow-hidden" style={{aspectRatio:"1672 / 470"}}>
    <img src={BENTUK_3D_STORY_ART} alt={completed?"Dadu, kotak kasut, tin, topi pesta, bola dan piramid tersusun pada dulang yang sama.":"Di Pondok Bentuk, enam objek berada di atas meja dan semua dulang masih kosong."} className="absolute left-0 top-0 w-full max-w-none" style={{transform:completed?"translateY(-50%)":undefined}} data-story-panel/>
   </div>
 </figure>;
 return <BentukMissionStory key={missionId+":"+completed} missionId={missionId} completed={completed} flat={flat}/>;
}
const stories={
 "ciri-bentuk-3d":[["kubus","kuboid","piramid-persegi","kon","silinder","sfera"],["kubus@muka-atas","kuboid","piramid-persegi","kon","silinder","sfera"],"Enam model di meja pameran","Enam model di meja; permukaan atas kubus disorot"],
 "bina-bentuk-3d":[["kuboid","piramid-persegi"],["kuboid","piramid-persegi"],"Blok badan dan bumbung belum dipasang","Bumbung piramid di atas badan kuboid"],
 "kenali-bentuk-2d":[[null,null,null,null],flatStory,"Empat ruang kosong pada papan tanda","Empat kad bentuk rata memenuhi papan tanda"],
 "ciri-bentuk-2d":[["segi-tiga","segi-empat-sama","segi-empat-tepat","bulatan"],["segi-tiga@bucu-atas","segi-empat-sama@sisi-atas","segi-empat-tepat","bulatan@lengkung"],"Kad untuk dijejak","Sisi lurus, bucu dan sisi melengkung ditandakan pada kad"],
 "corak-bentuk-2d":[["segi-tiga","segi-empat-tepat","bulatan","bulatan","bulatan"],["segi-tiga","segi-empat-tepat","bulatan","bulatan","bulatan"],"Kepingan poster kapal belum ditampal","Poster kapal dengan layar segi tiga, badan segi empat tepat dan tiga tingkap bulat"],
 "selesaikan-bentuk":[["kon","silinder",null,"segi-tiga","segi-empat-sama"],["kon","silinder","bulatan","segi-tiga","segi-empat-sama"],"Model dan kad belum selesai diperiksa","Model, surihan bulat dan kad selesai diperiksa"]
};
function BentukMissionStory({missionId,completed,flat}){
 const [failed,setFailed]=useState(false);
 const known=stories[missionId];
 const media=storyMedia[missionId];
 const phase=completed?"ending":"opening";
 const item=media?.[phase];
 const alt=item?.alt??known?.[completed?3:2];
 if(!failed&&(item?.url||media?.pairUrl)){
  const pair=Boolean(!item?.url&&media.pairUrl);
  const storyScene=media.presentation==="lesson-scene";
  return <figure data-story-scene={storyScene?phase:undefined} className={storyScene?
   "mx-auto my-4 w-full max-w-md overflow-hidden rounded-2xl border border-emerald-200 bg-teal-50":
   "m-0 overflow-hidden rounded-xl border border-emerald-200 bg-teal-50"}>
  <div className="relative overflow-hidden" style={{aspectRatio:media.panelAspect??"2 / 1"}}>
  <img src={item?.url??media.pairUrl} onError={()=>setFailed(true)} alt={alt??""} className={pair?"absolute left-0 top-0 w-full max-w-none":"absolute inset-0 size-full object-contain"} style={pair&&completed?{transform:"translateY(-50%)"}:undefined} data-story-panel/>
  </div></figure>;
 }
 const pattern=bentukStoryPattern(missionId,completed);
 const tokens=known?.[completed?1:0]??(flat?flatStory:storyLabels);
 return <figure aria-label={alt??"Pondok Bentuk"} className="m-0 overflow-hidden rounded-xl border border-emerald-200 bg-teal-50">
 <svg viewBox="0 0 440 112" aria-hidden="true" className="w-full bg-teal-100"><path d="M0 101Q92 73 184 99t256-4v17H0z" fill="#90d6a1"/><path d="M0 87Q132 61 219 87t221-8v33H0z" fill="#b1e0b8"/><path d="M108 57l111-44 111 44z" fill="#c27648" stroke="#603b41" strokeWidth="3"/><path d="M124 57h190v47H124z" fill="#e5c186" stroke="#603b41" strokeWidth="3"/><path d="M166 64h104v39H166z" fill="#fdf4d9" stroke="#8f6150" strokeWidth="3"/><circle cx="385" cy="26" r="14" fill="#ffe087"/></svg>
 {pattern?<Sequence spec={pattern} placed={[]}/>:completed&&missionId==="bina-bentuk-3d"?<Composite spec={{name:"pondok",parts:["kuboid@badan","piramid-persegi@bumbung"]}} placed={[]}/>:completed&&missionId==="corak-bentuk-2d"?<Composite spec={{name:"poster-kapal",parts:["segi-tiga@layar","segi-empat-tepat@badan","bulatan@tingkap-kiri","bulatan@tingkap-tengah","bulatan@tingkap-kanan"]}} placed={[]}/>:<div className="flex min-w-0 flex-wrap justify-center gap-1 bg-amber-50 px-2 py-1">{tokens.map((t,i)=><ShapeMark key={i} token={t} tone={i} width={44}/>)}</div>}
 {!completed&&missionId==="kenali-bentuk-2d"&&<div className="flex flex-wrap justify-center bg-emerald-50 p-1" aria-label="Empat kepingan kad belum disusun">{flatStory.map((t,i)=><ShapeMark key={t} token={t} tone={i} width={40}/>)}</div>}
 </figure>;
}