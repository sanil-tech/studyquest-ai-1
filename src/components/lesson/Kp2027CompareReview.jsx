import React,{useEffect,useRef,useState} from "react";
import {Link} from "react-router-dom";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import {bandingPairingState,markBandingSeed} from "@/lib/bandingPairing.mjs";
import {Board} from "./KenaliHundredJourney";
import story from "@/assets/images/dua-bakul-suku.webp";
import {opening,demos,practice,core,bonus,recall,expected,groups,explain,supplyName,questionOptions,chooseDemo,twentyNineSteps} from "@/lib/kp2027CompareDraft.mjs";
import "./kp2027CompareReview.css";

const btn="min-h-12 rounded-xl px-4 py-2 bg-emerald-800 text-white font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";
const plain="min-h-12 rounded-xl px-4 py-2 border border-emerald-800 bg-white text-emerald-950 font-bold";
function Action({onClick,children}){return <div className="flex flex-wrap justify-center gap-3"><button type="button" className={btn} onClick={onClick}>{children}</button></div>;}
function Art(){return <img className="mx-auto h-auto w-full max-w-xl rounded-xl" src={story} alt="Suku di kebun dengan bakul bekalan benih."/>;}
function Models({values,target="",showFigures=true,shortlist=[],selectedSupply=null,onChoose=null,disabled=false}){
 return <div className="kc-models" data-n={values.length}>{values.map((n,i)=><section key={i} className="kc-model" aria-label={supplyName(i)} data-answered-supply={selectedSupply===i||undefined} data-focus-band={target&&(!shortlist.length||shortlist.includes(i))?target:undefined}>
 <h4 className="font-bold">{onChoose?<button type="button" className="kc-card-pick" onClick={()=>onChoose(i)} disabled={disabled}>{supplyName(i)}</button>:supplyName(i)}{showFigures?<small className="block font-semibold">{n} benih</small>:null}</h4><Board {...groups(n)}/>
 </section>)}</div>;
}
function PairDemo({item,next}){
 const [marked,M]=useState([0,0]),[revealed,R]=useState(false),[miss,Mis]=useState(false);
 const [a,b]=item.values;
 const {done,pairs,next:side}=bandingPairingState(marked,a,b);
 const unequal=a!==b;
 function seed(s,i){
  if(i>=item.values[s])return <span className="kc-pair-hole" aria-hidden="true"/>;
  const paired=i<pairs,active=!done&&i===pairs&&s===side,leftover=revealed&&!paired,pending=i===pairs&&s===0&&side===1;
  return <button type="button" className={plain}
    aria-label={supplyName(s)+", benih "+(i+1)+(leftover?", tanpa pasangan":paired?", berpasangan":"")}
    data-pair-focus={active||undefined} data-paired={paired||undefined} data-unmatched={leftover||undefined} data-pair-pending={pending||undefined}
    disabled={!active} onClick={()=>M(prev=>markBandingSeed(prev,a,b,s,i))}>
    <i aria-hidden="true"/>{leftover&&<span aria-hidden="true">·</span>}
  </button>;
 }
 return <><p>{item.ask}</p>
 <div className="kc-pair-mat" role="group" aria-label="Padankan benih daripada bekalan pertama dan kedua">
  <div className="kc-pair-row kc-pair-titles"><h4>{supplyName(0)}</h4><span aria-hidden="true"/><h4>{supplyName(1)}</h4></div>
  {Array.from({length:Math.max(a,b)},(_,i)=><div className="kc-pair-row" key={i}>
    {seed(0,i)}
    <span className="kc-pair-link" aria-hidden="true">{i<pairs&&<svg width="100%" height="12" viewBox="0 0 100 12" preserveAspectRatio="none"><line data-kc-pair-line x1="0" y1="6" x2="100" y2="6" vectorEffect="non-scaling-stroke" /></svg>}</span>
    {seed(1,i)}
  </div>)}
 </div>
 <p role="status">{revealed?item.answer:done?item.observe:side===0?"Ketik benih yang disorot dalam bekalan pertama.":"Ketik benih yang disorot dalam bekalan kedua."}</p>
 {done&&!revealed&&<div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Jawab soalan padanan">
  {(unequal?[supplyName(0),supplyName(1)]:["Sama banyak","Tidak sama banyak"]).map((label,i)=><button key={label} type="button" className={plain} onClick={()=>i===0?(R(true),Mis(false)):Mis(true)}>{label}</button>)}
 </div>}
 {miss&&<p className="kc-feedback" role="alert">Cuba lagi. Lihat benih yang tidak ada garisan.</p>}
 {revealed&&unequal&&<div className="kc-feedback" aria-label="Bandingkan dalam angka"><p>{supplyName(0)}: <strong>{a}</strong> benih · {supplyName(1)}: <strong>{b}</strong> benih</p><p><strong>{a} lebih daripada {b}</strong> · <strong>{b} kurang daripada {a}</strong></p></div>}
 {revealed&&<Action onClick={next}>{unequal?"Bandingkan jarak benih":"Lihat contoh berbaki"}</Action>}</>;
}
function SpacingDemo({item,next}){
 const [passed,P]=useState(false),[miss,M]=useState(false);
 return <><p>{item.ask}</p>
 <div className="kc-space-example">
  {item.values.map((n,i)=><div key={i}><h4>{supplyName(i)}</h4><div className="kc-space-row" data-spread={i===1||undefined} role="img" aria-label={supplyName(i)+": "+n+" benih"}>{Array.from({length:n},(_,j)=><span className="kc-space-unit" key={j} aria-hidden="true"><i/>{passed&&<b data-kc-count-marker>{j+1}</b>}</span>)}</div></div>)}
 </div>
 <p className="font-bold">{item.observe}</p>
 {!passed&&<div className="flex flex-wrap justify-center gap-3"><button type="button" className={plain} onClick={()=>{P(true);M(false);}}>Sama banyak</button><button type="button" className={plain} onClick={()=>M(true)}>Tidak sama banyak</button></div>}
 {miss&&<p role="status">Cuba kira satu demi satu. Panjang barisan sahaja tidak memberi jawapan.</p>}
 {passed&&<><p role="status" className="kc-feedback">{item.answer}</p><Action onClick={next}>Bandingkan dulang</Action></>}
 </>;
}
function CompactCompare({values,focus,options=[0,1,2],picked=null,onPick,labels={}}){
 return <div className="kc-compact" role="group" aria-label="Ringkasan puluh dan sa">
  {values.map((n,i)=>{
   const {trays,loose}=groups(n),Label=onPick?"button":"div";
   return <Label key={i} {...(onPick?{type:"button",disabled:!options.includes(i),onClick:()=>onPick(i)}:{})} className="kc-compact-cell" data-compact-mark={picked===i||undefined}
    aria-label={supplyName(i)+": "+trays+" puluh, "+loose+" sa"+(labels[i]?", "+labels[i]:"")}>
    <strong>{supplyName(i)}</strong>
    <span data-compact-focus={focus==="puluh"&&options.includes(i)||undefined}><b>{trays}</b> puluh</span>
    <span data-compact-focus={focus==="sa"&&options.includes(i)||undefined}><b>{loose}</b> sa</span>
    {labels[i]&&<em>{labels[i]}</em>}
   </Label>;
  })}
 </div>;
}
function Demo({step,next}){
 const [phase,P]=useState(0),[solved,S]=useState(false),[miss,M]=useState(false),[reason,V]=useState(0);
 const item=demos[step],three=item.cue==="tiga",tie=item.cue==="sa";
 const smallDone=three&&phase===1;
 const warmup=tie&&phase===0;
 const part=chooseDemo(item,smallDone);
 const worked=item.values[0]===29&&item.values[1]===34;
 const focus=worked&&solved?twentyNineSteps[reason].focus:warmup?"puluh":part.cue;
 const tags=three?{...(smallDone||solved?{2:"Paling sedikit"}:{}),...(smallDone&&solved?{1:"Paling banyak"}:{})}:{};
 const pick=i=>{if(solved||warmup||!part.options.includes(i))return;if(i===part.answerIndex){S(true);M(false);}else M(true);};
 return <>{(!solved||!worked)&&<p>{warmup?item.ask:part.ask}</p>}
 {!warmup&&!solved&&<p className="font-bold">{part.prompt}</p>}
 {three?<><CompactCompare values={item.values} focus={focus} options={solved?[]:part.options} picked={solved?part.answerIndex:null} onPick={pick} labels={tags}/>
 <details className="kc-details"><summary>Lihat rajah benih</summary><Models values={item.values} target={focus} shortlist={part.options}/></details></>:
 <Models values={item.values} target={focus} shortlist={part.options} selectedSupply={solved?part.answerIndex:null} onChoose={warmup?null:pick} disabled={solved}/>}
 {miss&&<p className="kc-feedback" role="status">Cuba lagi. {part.ask}</p>}
 {warmup&&<Action onClick={()=>P(1)}>Lihat benih di luar</Action>}
 {solved&&<><p className="kc-feedback" data-reason-beat={worked?reason+1:undefined} role="status">{worked?twentyNineSteps[reason].text:three&&!smallDone?"Betul. Bekalan ketiga paling sedikit: ada tiga dulang penuh.":item.answer}</p>
 {three&&smallDone&&<p>{opening.reasoning}</p>}
 <Action onClick={()=>{if(worked&&reason<2){V(reason+1);return;}if(three&&!smallDone){P(1);S(false);M(false);}else next();}}>{worked&&reason<2?"Langkah seterusnya":three?(smallDone?"Ke Cuba":"Bandingkan dua bekalan lagi"):"Contoh seterusnya"}</Action></>}
 </>;
}
function Question({q,next,last=false}){
 const [picked,P]=useState(null);const ok=picked===expected(q);
 return <><p className="text-lg font-bold">{q.ask}</p>
 {q.numeric?<div className="kc-numeral-tile" aria-label="Nombor untuk dibandingkan">{q.values.map(n=><span key={n}>{n}</span>)}</div>:q.values.length===3?<><CompactCompare values={q.values} picked={ok?q.values.indexOf(picked):null}/>
 <details className="kc-details"><summary>Lihat rajah benih</summary><Models values={q.values} selectedSupply={ok?q.values.indexOf(picked):null}/></details></>:
 <Models values={q.values} selectedSupply={ok&&q.kind!=="sama"?q.values.indexOf(picked):null}/>}
 <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Pilihan jawapan">
 {questionOptions(q).map(({value,label})=><button className={plain} data-correct={ok&&picked===value||undefined} key={value} type="button" disabled={ok} onClick={()=>P(value)}>{label}</button>)}
 </div>
 {picked!==null&&<p role="status" className="kc-feedback">{ok?"Wah, betul! "+explain(q):"Belum tepat. "+(q.hint||(q.numeric?"Fikir berapa puluh dan sa bagi setiap nombor.":"Lihat dulang penuh dahulu. Jika sama, bandingkan benih di luar."))}</p>}
 {ok&&<Action onClick={next}>{last?"Selesai":"Seterusnya"}</Action>}</>;
}
function Recall({i,next}){
 const [shown,S]=useState(false);
 const card=recall[i];
 return <><p className="kc-feedback font-bold">{card.prompt}</p>
 {card.focus?<Models values={card.values} target={shown?card.focus:""} showFigures={false}/>:
 <div className="kc-models" data-n="2">{card.values.map((n,j)=><div key={j} className="kc-model"><h4>{supplyName(j)}</h4><div className="kh-seeds mt-2" role="img" aria-label={n+" benih"}>{Array.from({length:n},(_,k)=><span key={k} aria-hidden="true" className="kh-seed"><span/></span>)}</div></div>)}</div>}
 {shown?<><p role="status">{card.answer}</p><Action onClick={next}>{i===recall.length-1?"Ke Pengukuhan":"Kad seterusnya"}</Action></>:<Action onClick={()=>S(true)}>Selak kad</Action>}</>;
}
export default function Kp2027CompareReview(){
 const [stage,S]=useState(0),[step,I]=useState(0);
 const page=useRef(null),first=useRef(true);
 useEffect(()=>{if(first.current){first.current=false;return;}const heading=page.current?.querySelector("[data-kp-activity-card] h3");if(heading){heading.tabIndex=-1;heading.focus();}},[stage,step]);
 const go=(s,i=0)=>{S(s);I(i);};
 return <main ref={page} data-kc-scene="real-life-3d" className="kc mx-auto max-w-4xl space-y-3 p-3 sm:p-5">
 <Link to="/admin/content-studio" className="font-bold text-emerald-900">Kembali ke Studio</Link>
 <p className="rounded-xl bg-amber-50 p-3 text-sm">Draf semakan · KP2027 SP 1.1.2 · Skrip menunggu semakan; audio Suku belum dijana. Tiada rekod murid disimpan.</p>
 <header className="rounded-2xl bg-emerald-950 p-4 text-white"><p>Kebun Suku Penyu</p><h1 className="text-2xl font-black">Banding Nombor hingga 100</h1></header>
 {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===6}/>}
 {stage===0&&<Card kind="sapaan" title="Kenali misi hari ini"><Art/><p>{opening.welcome}</p><Action onClick={()=>go(1)}>Ke Misi</Action></Card>}
 {stage===1&&<Card kind="misi" title="Bantu Suku bandingkan bekalan"><Art/><p>{opening.mission}</p><Action onClick={()=>go(2)}>Ke Teroka</Action></Card>}
 {stage===2&&<Card key={step} kind="teroka" title={demos[step].title} step={(step+1)+" / "+demos.length} lead={["pair","spacing"].includes(demos[step].cue)?"Bahagian 1 · Banyak dan Sedikit":"Bahagian 2 · Banding nombor hingga 100"}>{demos[step].cue==="pair"?<PairDemo item={demos[step]} next={()=>I(step+1)}/>:demos[step].cue==="spacing"?<SpacingDemo item={demos[step]} next={()=>I(step+1)}/>:<Demo step={step} next={()=>step===demos.length-1?go(3):I(step+1)}/>}</Card>}
 {stage===3&&<Card kind="cuba" title="Bandingkan sendiri"><Question q={practice} next={()=>go(4)}/></Card>}
 {stage===4&&<Card key={step} kind="ingat" title="Kad Ingat" step={(step+1)+" / 3"}><Recall i={step} next={()=>step===2?go(5):I(step+1)}/></Card>}
 {stage===5&&<Card key={step} kind="pengukuhan" title={step<5?"Pengukuhan":step===5?"Syabas!":"Soalan bonus"} step={step===5?null:((step<5?step:step-6)+1)+" / 5"}>
 {step===5?<><p>Lima latihan utama selesai. Mahu cuba cabaran bonus?</p><div className="flex flex-wrap justify-center gap-3"><button type="button" className={btn} onClick={()=>I(6)}>Cuba bonus</button><button type="button" className={plain} onClick={()=>go(6)}>Ke Misi Berjaya</button></div></>:<Question q={step<5?core[step]:bonus[step-6]} next={()=>step===10?go(6):I(step+1)} last={step===4||step===10}/>}</Card>}
 {stage===6&&<Card kind="penutup" title="Misi Berjaya!"><Art/><p>{opening.finish}</p><CompactCompare values={demos.at(-1).values} labels={{1:"Paling banyak",2:"Paling sedikit"}}/><details className="kc-details"><summary>Cuba di rumah (pilihan)</summary><p>{opening.transfer}</p></details><Action onClick={()=>go(0)}>Ulang pengembaraan</Action></Card>}
 </main>;
}
