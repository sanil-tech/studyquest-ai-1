import React,{useEffect,useId,useRef,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {ArrowLeft,ArrowRight,BookOpen,Check,Compass,Flag,Footprints,Leaf,Play,RotateCcw} from "lucide-react";
import {FRAC_CHAPTER,FRAC_SOURCES,FRAC_STOPS,figureTitle,fracNames,lessonLocation,sceneReading,square} from "@/data/kssr/pecahanTahun1.mjs";
import portrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import toastRaster from "@/assets/images/pecahan-roti-bakar.webp";
import "./pecahanPreview.css";

const marks=["A","B","C"];
const palette={sun:["#fdf0c7","#d58b3d","#4b7343"],teal:["#dff8e6","#179876","#315e69"],rose:["#fce8d7","#cb724b","#4d615a"]};
const fractionSpoken=(s)=>s.replace(/\b([123])\/([24])\b/g,(m)=>fracNames[m]?.toLowerCase()??m);
export function parts(v){
 const wide=["strip","tray","beds"].includes(v.form), l=wide?22:60,r=240-l,t=16,b=136,c=120,y=76;
 if(v.form==="round"){
  const radius=56, pt=(a)=>[120+radius*Math.cos(a),76+radius*Math.sin(a)];
  return v.n===1?[{circle:true,x:120,y:76}]:Array.from({length:v.n},(_,i)=>{
   const a=i*2*Math.PI/v.n-Math.PI/2,z=(i+1)*2*Math.PI/v.n-Math.PI/2;
   const [p,q]=pt(a),[m,n]=pt(z),[x,j]=pt((a+z)/2);
   return {d:"M 120,76 L "+p+","+q+" A 56,56 0 0 1 "+m+","+n+" Z",x:(x+120)/2,y:(j+76)/2};
  });
 }
 const box=(x1,y1,x2,y2)=>({d:"M "+x1+","+y1+" H "+x2+" V "+y2+" H "+x1+" Z",x:(x1+x2)/2,y:(y1+y2)/2});
 const polygon=(p)=>({d:"M "+p.map(k=>k.join(",")).join(" L ")+" Z",x:p.reduce((s,k)=>s+k[0],0)/p.length,y:p.reduce((s,k)=>s+k[1],0)/p.length});
 if(v.n===1)return [box(l,t,r,b)];
 if(v.unequal){const h=l+.29*(r-l);return [box(l,t,h,b),box(h,t,r,b)];}
 if(v.cut==="diagonal"){
  return v.n===2?[polygon([[l,t],[r,t],[r,b]]),polygon([[l,t],[r,b],[l,b]])]:
   [polygon([[l,t],[r,t],[c,y]]),polygon([[r,t],[r,b],[c,y]]),polygon([[r,b],[l,b],[c,y]]),polygon([[l,b],[l,t],[c,y]])];
 }
 if(v.cut==="vertical")return Array.from({length:v.n},(_,i)=>box(l+(r-l)*i/v.n,t,l+(r-l)*(i+1)/v.n,b));
 if(v.cut==="horizontal")return Array.from({length:v.n},(_,i)=>box(l,t+(b-t)*i/v.n,r,t+(b-t)*(i+1)/v.n));
 if(v.n===2)return [box(l,t,c,b),box(c,t,r,b)];
 return [box(l,t,c,y),box(c,t,r,y),box(l,y,c,b),box(c,y,r,b)];
}
function Sprout({x,y}){
 return <g transform={"translate("+x+" "+y+")"} pointerEvents="none"><path d="M0 10V-6 M0 2Q-14 3-16-7Q-4-12 0-3 M0 0Q6-11 16-9Q13 4 0 2" stroke="#234e2b" strokeWidth="2" fill="#76a53e"/></g>;
}
function ToastDiagram({model,story=false}){
 const cut=model.n===2, selected=model.paint.includes(0)?"left":model.paint.includes(1)?"right":"";
 const alt=cut?"Sekeping roti bakar dibahagi tepat di tengah menjadi dua bahagian sama besar."+(selected?" Satu bahagian ditandakan sebagai satu perdua.":""):"Sekeping roti bakar yang belum dipotong.";
 return <div className="fp-toast" role="img" aria-label={alt} data-toast-state={cut?(selected?"selected":"halves"):"whole"} data-story={story||undefined}>
  <span className="fp-toast-plate" aria-hidden="true"/>
  <div className="fp-toast-shape" aria-hidden="true">
   {[0,1].map(i=><span key={i} className={"fp-toast-half "+(i?"fp-toast-right":"fp-toast-left")+(selected===(i?"right":"left")?" fp-toast-highlight":"")}>
    <img src={toastRaster} alt="" draggable="false"/>
   </span>)}
   {cut&&<span className="fp-toast-cut" aria-hidden="true"/>}
  </div>
  {cut&&!story&&<div className="fp-toast-labels" aria-hidden="true">
    <span className={selected==="left"?"fp-selected-label":""}>{selected==="left"?"1/2":"Bahagian 1"}</span>
    <span className={selected==="right"?"fp-selected-label":""}>{selected==="right"?"1/2":"Bahagian 2"}</span>
  </div>}
 </div>;
}
function Figure({model,onPick}){
 const uid=useId(), warm=["roti","piza","kuih","sandwic"].includes(model.skin), land=model.form==="beds", alt=figureTitle(model);
 const nodes=parts(model);
 if(model.skin==="roti"&&!onPick&&!model.unequal&&model.n<=2)return <ToastDiagram model={model}/>;
 return <svg className="fp-figure" viewBox="0 0 240 152" role={onPick?"group":"img"} aria-label={onPick?"Rajah untuk dilorek. "+alt:alt}>
  <title>{alt}</title>
  <defs>
   <pattern id={uid+"stripe"} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v8" stroke="#164e62" strokeWidth="1.4" opacity=".36"/></pattern>
   <linearGradient id={uid+"warm"} x2="0" y2="1"><stop stopColor="#ffe6ad"/><stop offset="1" stopColor="#f4bd72"/></linearGradient>
   <pattern id={uid+"dirt"} height="12" width="12" patternUnits="userSpaceOnUse"><path d="M0 4h5M7 10h4" stroke="#9c714c" strokeWidth="1" opacity=".45"/></pattern>
  </defs>
  {warm&&<ellipse cx="120" cy="77" rx="113" ry="70" fill="#fff9e9" stroke="#d0b488" strokeWidth="3"/>}
  {nodes.map((g,i)=>{
    const on=model.paint.includes(i);
    const props=g.circle?{cx:120,cy:76,r:56}:{d:g.d};
    const Tag=g.circle?"circle":"path";
    const fill=on?land?"#bd9b63":"#78d2e6":land?"#ead2ab":warm?"url(#"+uid+"warm)":"#fffdf1";
    return <g key={i} className={onPick?"fp-piece":undefined} role={onPick?"button":undefined}
      tabIndex={onPick?0:undefined} aria-pressed={onPick?on:undefined} aria-label={onPick?"Bahagian "+(i+1):undefined}
      onClick={onPick?()=>onPick(i):undefined} onKeyDown={onPick?(e)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onPick(i);}}:undefined}>
      <Tag {...props} fill={fill} className="fp-edge" stroke={land?"#704724":warm?"#835021":"#25483d"} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/>
      {(land||on)&&<Tag {...props} fill={"url(#"+uid+(land?"dirt":"stripe")+")"} pointerEvents="none"/>}
      {land&&on&&<Sprout x={g.x} y={g.y}/>}
      {warm&&!on&&<g pointerEvents="none" opacity=".72">
       {model.skin==="piza"?<><circle cx={g.x-8} cy={g.y+3} r="4.5" fill="#c75132"/><circle cx={g.x+6} cy={g.y-5} r="4.5" fill="#c75132"/></>:<path d={"M"+(g.x-8)+","+(g.y-6)+"h2m8 8h2m-11 7h2"} stroke="#a97441" strokeWidth="3" strokeLinecap="round"/>}
      </g>}
    </g>;
  })}
 </svg>;
}
function Figures({list}){
 return <div className={"fp-figs"+(list.length>1?" fp-figs-multi":"")}>{list.map((model,i)=><figure key={i}>
  {list.length>1&&<figcaption>{marks[i]??i+1}</figcaption>}
  <Figure model={model}/>
 </figure>)}</div>;
}
const sceneSkin={"satu-perdua":"roti","satu-perempat":"kuih"};
function StoryArt({lesson,closing=false}){
 const [sky,tone,leaf]=palette[lesson.color], scene=closing?lesson.ending:lesson.opening;
 const model={...scene,skin:sceneSkin[lesson.id]};
 const fair=lesson.id==="cerdas-ria-pecahan";
 return <figure className="fp-story-art" style={{"--scene-sky":sky,"--scene-tint":tone,"--scene-leaf":leaf}} aria-label={(closing?"Babak misi berjaya di ":"Babak pembuka di ")+lesson.scene}>
  <div className="fp-scene-hills" aria-hidden="true"><i/><i/><i/><span>✦</span></div>
  <div className="fp-scene-top"><span><Compass size={14} aria-hidden="true"/> {lesson.scene}</span></div>
  <div className="fp-scene-inner">
   <div className="fp-portrait"><img src={portrait} alt="Suku Penyu"/><span>Suku Penyu</span></div>
   <div className="fp-prop">
    {fair?<div className="fp-display-grid">{[square(2,[0]),square(4,[0]),square(4,[0,2]),square(4,[0,1,2])].map((v,i)=><div key={i}>{closing?<><Figure model={v}/><span>{["1/2","1/4","2/4","3/4"][i]}</span></>:<span aria-label={"Ruang kad "+(i+1)}>◇</span>}</div>)}</div>:model.skin==="roti"?<ToastDiagram model={model} story/>:<Figure model={model}/>} 
    <div className="fp-prop-tag">{lesson.item}{closing&&!fair&&<strong aria-label={"Label "+lesson.endLabel}>{lesson.endLabel}</strong>}</div>
    {closing&&lesson.id==="satu-perdua"&&<div className="fp-owner-pair"><span>Aina</span><span>Adam</span></div>}
   </div>
  </div>
 </figure>;
}
const button="fp-btn";
const action="fp-btn fp-primary";
const VoiceText=({children})=><p className="fp-voice">{children}</p>;
function Suku({children}){return <div className="fp-suku"><img src={portrait} alt=""/><div><strong>Suku Penyu</strong><p>{children}</p></div></div>;}
function FractionText({value}){
 const [a,b]=value.split("/");
 return <span className="fp-fraction" aria-label={fracNames[value]}><span aria-hidden="true">{a}</span><span aria-hidden="true">{b}</span></span>;
}
function ChoiceLabel({value}){return fracNames[value]?<FractionText value={value}/>:value;}
function Demonstration({item}){
 const [i,set]=useState(0),[play,setPlay]=useState(false);
 const frames=item.steps, frame=frames[i];
 useEffect(()=>{if(!play)return;const id=setTimeout(()=>{if(i>=frames.length-1){setPlay(false);return;}set(i+1);},Math.max(2300,frame.say.split(/\s+/).length*245));return()=>clearTimeout(id);},[i,play,frames,frame.say]);
 return <div className="fp-demo">
   <div className="fp-subline"><span>Langkah {i+1} daripada {frames.length}</span><button type="button" className={button} onClick={()=>{if(play){setPlay(false);return;}set(0);setPlay(true);}}>{play?"Jeda demo":"Mainkan demo"}{!play&&<Play size={15} aria-hidden="true"/>}</button></div>
   <div className="fp-demo-frame" key={i}><Figures list={frame.diagram}/></div>
   <VoiceText>{frame.say}</VoiceText>
   <div className="fp-actions"><button type="button" className={button} disabled={i===0} onClick={()=>{setPlay(false);set(i-1);}}>Sebelumnya</button><button type="button" className={button} disabled={i+1===frames.length} onClick={()=>{setPlay(false);set(i+1);}}>Langkah seterusnya</button></div>
 </div>;
}
function Practice({model,onNext}){
 const [picked,set]=useState([]),[status,setStatus]=useState(""),[demo,setDemo]=useState(false);
 const success=status==="right";
 const toggle=i=>{if(success)return;set(p=>p.includes(i)?p.filter(x=>x!==i):[...p,i]);setStatus("");};
 return <>
  <h2>Cuba sendiri</h2><VoiceText>{model.prompt}</VoiceText>
  <p className="fp-touch-hint">Bahagian yang disentuh akan berlorek. Sentuh lagi untuk batal pilihan.</p>
  <div className="fp-lorek"><Figure model={{...model.board,paint:picked}} onPick={toggle}/></div>
  <div className="fp-actions">
   {!success&&<><button className={action} type="button" onClick={()=>setStatus(picked.length===model.target?"right":"retry")} disabled={!picked.length}>Semak jawapan</button><button type="button" className={button} onClick={()=>{set([]);setStatus("");}}>Kosongkan pilihan</button></>}
   {success&&<><button className={button} type="button" onClick={()=>setDemo(!demo)}>{demo?"Tutup demonstrasi":"Lihat cara"}</button><button className={action} type="button" onClick={onNext}>Pergi ke Ingat <ArrowRight size={17}/></button></>}
  </div>
  {status&&<p role="status" className={success?"fp-right":"fp-try"}>{success?"Bagus! Lorekan kamu betul.":model.hint}</p>}
  {demo&&success&&<Demonstration item={{steps:[{say:"Mula dengan satu bentuk yang lengkap.",diagram:[{...model.board,n:1,paint:[]}]},{say:"Lihat semua bahagian sama besar.",diagram:[model.board]},{say:model.explain,diagram:[{...model.board,paint:picked}]}]}}/>}
 </>;
}
function Memory({cards,onNext}){
 const [i,set]=useState(0),[show,reveal]=useState(false);const card=cards[i];
 return <><div className="fp-subline"><span>Kad Ingat {i+1} daripada {cards.length}</span></div><h2>{fracNames[card.title]?<ChoiceLabel value={card.title}/>:card.title}</h2>
   <Figure model={card.diagram}/>
   {show&&<VoiceText>{card.prompt}</VoiceText>}
   <div className="fp-actions">
    <button type="button" className={button} disabled={!i} onClick={()=>{set(i-1);reveal(false);}}>Kad sebelumnya</button>
    {!show?<button type="button" className={action} onClick={()=>reveal(true)}>Selak kad</button>:i+1<cards.length?<button type="button" className={action} onClick={()=>{set(i+1);reveal(false);}}>Kad seterusnya</button>:<button type="button" className={action} onClick={onNext}>Pergi ke Pengukuhan <ArrowRight size={17}/></button>}
   </div>
 </>;
}
function CheckQuestions({items,bonus=false,onDone}){
 const [i,set]=useState(0),[choice,pick]=useState(null),[feedback,check]=useState(null);
 const q=items[i];
 return <>
  <div className="fp-subline"><span>{bonus?"Cabaran Bonus":"Pengukuhan"} · {i+1} daripada {items.length}</span></div>
  <h2>{q.prompt}</h2><Figures list={q.diagram}/>
  <div className="fp-options">{q.options.map(v=><button type="button" key={v} aria-label={fracNames[v]??undefined} aria-pressed={choice===v} disabled={feedback==="right"} onClick={()=>{pick(v);check(null);}}><ChoiceLabel value={v}/></button>)}</div>
  {feedback&&<p role="status" className={feedback==="right"?"fp-right":"fp-try"}>{feedback==="right"?q.feedback:q.hint}</p>}
  <div className="fp-actions">
   {feedback==="right"?<button className={action} type="button" onClick={()=>{if(i+1===items.length){onDone();return;}set(i+1);pick(null);check(null);}}>{i+1===items.length?"Lihat penutup":"Soalan seterusnya"} <ArrowRight size={17}/></button>:
    <button type="button" className={action} disabled={!choice} onClick={()=>check(choice===q.answer?"right":"retry")}>Semak jawapan</button>}
  </div>
 </>;
}
function LessonPreview({lesson,test,stage,go,advance,done,bonus,onDone,onBonus,bonusDone,nickname,back}){
 const [card,setCard]=useState(0),say=sceneReading(lesson,nickname);
 if(lesson.optional)return <>
  <StoryArt lesson={lesson}/><h2>{lesson.title}</h2><VoiceText>{say.story}</VoiceText><Suku>{say.challenge}</Suku>
  <div className="fp-callout"><strong>Bahan</strong><p>{lesson.materials}</p></div>
  <ol className="fp-activity">{lesson.activity.map(([title,ask,...diagram])=><li key={title}><h3>{title}</h3><p>{ask}</p><Figures list={diagram}/></li>)}</ol>
  <StoryArt lesson={lesson} closing/><h2>Hasil contoh</h2><VoiceText>{say.result}</VoiceText><Suku>{say.skill}</Suku>
  <p className="fp-meta">Semakan guru atau ibu bapa: {lesson.evidence}</p>
  <button type="button" className={action} onClick={back}>Kembali ke peta</button>
 </>;
 if((done&&!bonus)||(bonus&&bonusDone))return <>
  {!bonus&&<StoryArt lesson={lesson} closing/>}
  <p className="fp-kicker">{bonus?"Cabaran pilihan":"Misi Berjaya"}</p>
  <h2>{bonus?"Bonus Selesai":say.closing}</h2>
  {!bonus&&<><VoiceText>{say.result}</VoiceText><Suku>{say.skill}</Suku></>}
  <div className="fp-actions"><button type="button" className={action} onClick={back}>Kembali ke peta</button>{!bonus&&<button type="button" className={button} onClick={onBonus}>Cuba soalan bonus</button>}</div>
 </>;
 if(stage===0)return <>
  <Suku>{say.greet}</Suku><StoryArt lesson={lesson}/><p className="fp-kicker">Babak Pembuka</p><h2>{lesson.scene}</h2><VoiceText>{say.story}</VoiceText><Suku>{say.challenge}</Suku>
  <div className="fp-actions"><button className={action} type="button" onClick={()=>advance(1)}>Jom Teroka <ArrowRight size={17}/></button></div>
 </>;
 if(stage===1)return <>
  <div className="fp-subline"><span>Kad Teroka {card+1} daripada {lesson.teach.length}</span></div>
  <h2>{lesson.teach[card].title}</h2><Demonstration key={card} item={lesson.teach[card]}/>
  <div className="fp-actions"><button className={button} type="button" disabled={card===0} onClick={()=>setCard(card-1)}>Kad sebelumnya</button>
   <button className={action} type="button" onClick={()=>card+1===lesson.teach.length?advance(2):setCard(card+1)}>{card+1===lesson.teach.length?"Pergi ke Cuba":"Kad seterusnya"} <ArrowRight size={17}/></button></div>
 </>;
 if(stage===2)return <Practice model={lesson.practice} onNext={()=>advance(3)}/>;
 if(stage===3)return <Memory cards={lesson.cards} onNext={()=>advance(4)}/>;
 return <CheckQuestions key={bonus?"bonus":"core"} items={bonus?lesson.bonus:lesson.core} bonus={bonus} onDone={onDone}/>;
}
function answerTitle(value){return fracNames[value]?value+" · "+fracNames[value]:value;}
function ScriptReview({lesson}){
 if(lesson.optional)return null;
 const s=sceneReading(lesson);
 return <details className="fp-review">
  <summary>Semakan skrip dan skema jawapan</summary>
  <div>
   <p>Rujukan: Buku teks Jilid 2, muka surat {lesson.pages}. SP {lesson.sp}. Kod ini untuk penyemak sahaja.</p>
   <h3>Skrip sumber Leda · Belum dijana</h3>
   <ul><li><strong>Pembuka: </strong>{[s.greet,s.story,s.challenge].map(fractionSpoken).join(" ")}</li>
    {lesson.teach.map(t=><li key={t.title}><strong>{t.title}: </strong>{t.steps.map(f=>fractionSpoken(f.say)).join(" ")}</li>)}
    <li><strong>Cuba: </strong>{fractionSpoken(lesson.practice.prompt)} {fractionSpoken(lesson.practice.explain)}</li>
    <li><strong>Kad Ingat: </strong>{lesson.cards.map(c=>fractionSpoken(c.prompt)).join(" ")}</li>
    <li><strong>Penutup: </strong>{[s.closing,s.result,s.skill].map(fractionSpoken).join(" ")}</li></ul>
   {["core","bonus"].map(k=><section key={k}><h3>{k==="core"?"Lima soalan teras":"Lima soalan bonus"}</h3><ol>{lesson[k].map(q=><li key={q.prompt}><strong>{q.prompt}</strong><br/>Jawapan: {answerTitle(q.answer)}.<br/>Skrip: {fractionSpoken(q.prompt)}<br/>Petunjuk: {fractionSpoken(q.hint)}<br/>Maklum balas: {fractionSpoken(q.feedback)}</li>)}</ol></section>)}
  </div>
 </details>;
}
function WorkArea({lesson,test,nickname,onMap}){
 const [stage,go]=useState(0),[furthest,furthestSet]=useState(0),[done,setDone]=useState(false),[bonus,setBonus]=useState(false),[bonusDone,setBonusDone]=useState(false);
 const heading=useRef(null);
 function jump(i){go(i);setDone(false);setBonus(false);setBonusDone(false);requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));}
 function advance(i){furthestSet(n=>Math.max(n,i));jump(i);}
 const visible=lesson.optional?null:FRAC_STOPS;
 return <>
  {visible&&<nav className="fp-track" aria-label="Jejak Suku">
    {visible.map((label,i)=><button type="button" key={label} disabled={test&&i>furthest} aria-current={i===stage?"step":undefined} onClick={()=>jump(i)}><span>{i<stage?<Check size={16} aria-hidden="true"/>:i+1}</span>{label}</button>)}
  </nav>}
  <article className="fp-stage" ref={heading} tabIndex={-1} aria-label={lesson.title}>
   <LessonPreview key={stage+":"+String(bonus)} lesson={lesson} test={test} stage={stage} go={jump} advance={advance} done={done} bonus={bonus} bonusDone={bonusDone} nickname={nickname} back={onMap}
    onDone={()=>bonus?setBonusDone(true):setDone(true)} onBonus={()=>{setBonus(true);setBonusDone(false);}}/>
  </article>
  {!test&&<ScriptReview lesson={lesson}/>}
 </>;
}
export default function AdminPecahanPreview({portable=false}){
 const [params,update]=useSearchParams(), id=params.get("misi");
 const lesson=id&&FRAC_CHAPTER.some(l=>l.id===id)?lessonLocation(id):null;
 const [test,setTest]=useState(false),[nickname,name]=useState("Ari");
 const open=(id)=>update(id?{misi:id}:{});
 return <main className="fp-page" lang="ms">
  <div className="fp-shell">
  <div className="fp-head-nav">{!portable&&<Link className={button} to="/admin/content-studio"><ArrowLeft size={17}/> Admin Studio</Link>}{lesson&&<button type="button" onClick={()=>open(null)} className={button}><Compass size={17}/> Peta Pecahan</button>}</div>
  <header className="fp-hero">
   <div><span className="fp-draft">Draf Semakan · Belum Terbit</span><p>Pulau Nombor · Matematik Tahun 1 · Bab 3</p><h1>Pecahan</h1><p>Ikut Suku dan terokai cara membahagikan satu benda kepada bahagian sama besar.</p></div>
   <img src={portrait} alt="Suku Penyu"/>
  </header>
  <p className="fp-meta">Pratonton untuk semakan. Tiada audio, rekod murid atau ganjaran sebenar.</p>
  {lesson?<>
   <div className="fp-review-controls"><div><p className="fp-kicker">{lesson.optional?"Aktiviti Pilihan":lesson.track}</p><h2>{lesson.title}</h2></div>
    <div className="fp-control-actions">{!lesson.optional&&<button className={button} aria-pressed={test} type="button" onClick={()=>setTest(!test)}>{test?"Keluar ujian aliran":"Uji aliran murid"}</button>}
    <label>Nama contoh <input value={nickname} onChange={e=>name(e.target.value.slice(0,28))}/></label></div>
   </div><WorkArea key={lesson.id+":"+test} lesson={lesson} test={test} nickname={nickname.trim()} onMap={()=>open(null)}/>
  </>:<section className="fp-chapters" aria-labelledby="fp-peta">
    <h2 id="fp-peta">Pilih Hentian</h2><p>Empat misi pembelajaran dan dua aktiviti pilihan.</p>
    <ol>{FRAC_CHAPTER.map((l,i)=><li key={l.id}><button type="button" onClick={()=>open(l.id)}>
      <span className={"fp-stop-icon "+(l.optional?"fp-stop-extra":"")}>{l.optional?<Leaf size={20} aria-hidden="true"/>:<Flag size={20} aria-hidden="true"/>}</span>
      <span><small>{l.optional?"Aktiviti pilihan":"Hentian "+FRAC_CHAPTER.slice(0,i+1).filter(x=>!x.optional).length}</small><strong>{l.title}</strong></span>
      <Footprints size={18} aria-hidden="true"/>
    </button></li>)}</ol>
  </section>}
  {!test&&<footer><details className="fp-review"><summary>Rujukan kurikulum</summary><p>Bab ini mengikuti urutan buku teks Tahun 1 dan DSKP Semakan 2017 asal. Penjajaran Edisi 3 meletakkan Wang selepas Operasi Asas untuk Tahun 1 dan Pecahan pada Tahun 2. Draf ini belum ditetapkan sebagai kandungan wajib laluan Edisi 3 Tahun 1.</p><ul>{FRAC_SOURCES.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul></details></footer>}
  </div>
 </main>;
}
