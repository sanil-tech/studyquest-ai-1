import React,{createContext,useContext,useEffect,useId,useMemo,useRef,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {ArrowLeft,ArrowRight,Compass,Flag} from "lucide-react";
import {FRAC_CHAPTER,FRAC_SOURCES,FRAC_STOPS,figureTitle,fracNames,lessonLocation,sceneReading,square} from "@/data/kssr/pecahanTahun1.mjs";
import {PECAHAN_LEDA_GROUPS,pecahanLedaPlan} from "@/data/kssr/pecahanLedaPlan.mjs";
import PecahanLedaDraftPanel,{pecahanDraftStatus,usingPecahanDraft} from "@/components/PecahanLedaDraftPanel.jsx";
import portrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import toastRaster from "@/assets/images/pecahan-roti-bakar.webp";
import picnicKuih from "@/assets/images/pecahan-babak-kuih-seri-muka.webp";
import paintedBanner from "@/assets/images/pecahan-babak-sepanduk.webp";
import picnicToast from "@/assets/images/pecahan-babak-roti-bakar.webp";
import bannerGarden from "@/assets/images/pecahan-banner-garden.webp";
import craftFair from "@/assets/images/pecahan-craft-fair.webp";
import StudyQuestPreviewTrail from "@/components/StudyQuestPreviewTrail.jsx";
import StudyQuestMemoryCard from "@/components/StudyQuestMemoryCard.jsx";
import AddSubDemonstration from "@/components/AddSubDemonstration.jsx";
import "./pecahanPreview.css";
import MissionCelebrationDialog from "@/components/lesson/MissionCelebrationDialog";
import SubtopicRewardNotice from "@/components/lesson/SubtopicRewardNotice";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";

const marks=["A","B","C"];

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
 const alt=cut?"Sekeping roti bakar dibahagi tepat di tengah menjadi dua bahagian sama besar."+(selected?" Satu bahagian ditandakan.":""):"Sekeping roti bakar yang belum dipotong.";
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
function KuihDiagram({model}){
 const cut=model.n===4;
 return <div className="fp-kuih" role="img" aria-label={cut?"Empat potongan kuih petak sama besar."+(model.paint.length?" Satu bahagian ditandakan.":""):"Satu kuih petak yang belum dibahagi."}>
  <div className={"fp-kuih-grid"+(cut?" fp-kuih-cut":"")} aria-hidden="true">
    {Array.from({length:cut?4:1},(_,i)=><span key={i} className={model.paint.includes(i)?"fp-kuih-selected":undefined}/>)}
  </div>
 </div>;
}
function Figure({model,onPick,fresh=[]}){
 const uid=useId(), warm=["roti","piza","kuih","sandwic"].includes(model.skin), land=model.form==="beds", alt=figureTitle(model);
 const nodes=parts(model);
 if(model.skin==="roti"&&!onPick&&!model.unequal&&model.n<=2)return <ToastDiagram model={model}/>;
 if(model.skin==="kuih"&&!onPick)return <KuihDiagram model={model}/>;
 const viewport=warm?"0 0 240 152":model.form==="round"?"55 10 130 132":model.form==="square"?"48 4 144 144":"10 4 220 144";
 return <svg className="fp-figure" viewBox={viewport} role={onPick?"group":"img"} aria-label={onPick?"Sentuh bahagian pada rajah. "+alt:alt}>
  <title>{alt}</title>
  <defs>
   <pattern id={uid+"stripe"} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v8" stroke="#164e62" strokeWidth="1.4" opacity=".36"/></pattern>
   <linearGradient id={uid+"warm"} x2="0" y2="1"><stop stopColor="#ffe6ad"/><stop offset="1" stopColor="#f4bd72"/></linearGradient>
   <pattern id={uid+"dirt"} height="12" width="12" patternUnits="userSpaceOnUse"><path d="M0 4h5M7 10h4" stroke="#9c714c" strokeWidth="1" opacity=".45"/></pattern>
  </defs>
  {warm&&<ellipse cx="120" cy="77" rx="113" ry="70" fill="#fff9e9" stroke="#d0b488" strokeWidth="3"/>}
  {nodes.map((g,i)=>{
    const on=model.paint.includes(i), newlyShaded=on&&fresh.includes(i);
    const props=g.circle?{cx:120,cy:76,r:56}:{d:g.d};
    const Tag=g.circle?"circle":"path";
    const fill=on?land?"#bd9b63":"#78d2e6":land?"#ead2ab":warm?"url(#"+uid+"warm)":"#fffdf1";
    return <g key={i} className={onPick?"fp-piece":newlyShaded?"fp-new-lorek":undefined} data-fp-shaded={on||undefined} role={onPick?"button":undefined}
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
function Figures({list,teaching=false,fresh=[],showZero=false}){
 return <div className={"fp-figs"+(list.length>1?" fp-figs-multi":"")}>{list.map((model,i)=><figure key={i}>
  {list.length>1&&<figcaption>{marks[i]??i+1}</figcaption>}
  <Figure model={model} fresh={fresh}/>
  {teaching&&list.length===1&&model.n>1&&(showZero||model.paint.length>0)&&!model.unequal&&<span className="fp-figure-count">{model.paint.length} daripada {model.n} bahagian</span>}
 </figure>)}</div>;
}
const scenes={
 "satu-perdua":[picnicToast,0,"roti"],"satu-perempat":[picnicKuih,1,"kuih"],
 "dua-tiga-perempat":[paintedBanner,0,"banner"],"selesaikan-pecahan":[bannerGarden,1,"beds"],
 "projek-saya":[craftFair,0,"card"],"cerdas-ria-pecahan":[craftFair,1,"display"],
};
function StoryArt({lesson,closing=false}){
 const [art,pan,skin]=scenes[lesson.id];
 const scene=closing?lesson.ending:lesson.opening;
 const model={...scene,skin};
 const fair=skin==="display";
 const integrated=lesson.id==="satu-perdua";
 const horizontal=skin==="kuih"||skin==="banner";
 if(horizontal){
  const label=skin==="kuih"
   ?(closing?"Adam menunjuk satu daripada empat potong kuih seri muka pada pinggan.":"Suku, Aina dan Adam melihat satu kuih seri muka yang belum dipotong.")
   :(closing?"Aina dan Suku melihat sepanduk: tiga bahagian biru dan satu bahagian kosong.":"Aina dan Suku melihat sepanduk dengan empat bahagian kosong.");
  return <figure className="fp-scene-v2 fp-scene-illustrated" aria-label={(closing?"Babak misi berjaya di ":"Babak pembuka di ")+lesson.scene}>
   <div className="fp-scene-pair" data-scene={lesson.id} data-scene-phase={closing?"berjaya":"pembuka"} data-panel={closing?1:0}>
    <img src={art} alt={label} draggable="false"/>
   </div>
   <figcaption className="fp-scene-caption"><span><Compass size={15} aria-hidden="true"/> {lesson.scene}</span>
    {closing?<span className="fp-caption-fraction">{skin==="kuih"?"Satu potong":"Tiga bahagian berwarna"} <FractionText value={lesson.endLabel}/></span>:<span>{lesson.item}</span>}
   </figcaption>
  </figure>;
 }
 if(integrated)return <figure className="fp-scene-v2" aria-label={(closing?"Babak misi berjaya di ":"Babak pembuka di ")+lesson.scene}>
  <div className="fp-scene-crop fp-scene-integrated-toast" data-scene={lesson.id} data-scene-phase={closing?"berjaya":"pembuka"} data-panel={closing?1:0}>
   <img className="fp-scene-background" src={art} alt={closing
    ?"Di pondok, Suku menawarkan dua bahagian roti bakar yang sama besar, satu untuk Aina dan satu untuk Adam."
    :"Suku menghulurkan pinggan berisi sekeping roti bakar yang belum dipotong. Aina dan Adam menunggu di seberang meja."} draggable="false"/>
  </div>
  <figcaption className="fp-scene-caption"><span><Compass size={15} aria-hidden="true"/> {lesson.scene}</span>
   {closing?<span className="fp-toast-story-caption">Aina <strong aria-label="Label 1/2">1/2</strong> · Adam <strong>1/2</strong></span>:<span>{lesson.item}</span>}
  </figcaption>
 </figure>;

 return <figure className="fp-scene-v2" aria-label={(closing?"Babak misi berjaya di ":"Babak pembuka di ")+lesson.scene}>
  <div className="fp-scene-crop" data-scene={lesson.id} data-scene-phase={closing?"berjaya":"pembuka"} data-panel={pan}>
   <img className="fp-scene-background" src={art} alt="" draggable="false"/>
   <div className={"fp-scene-prop fp-scene-prop-"+skin}>
    {fair?<div className="fp-display-grid">{[square(2,[0]),square(4,[0]),square(4,[0,2]),square(4,[0,1,2])].map((v,i)=><div key={i}>{closing?<><Figure model={v}/><span>{["1/2","1/4","2/4","3/4"][i]}</span></>:<span aria-label={"Ruang kad "+(i+1)}>◇</span>}</div>)}</div>
      :<div className={"fp-scene-object fp-object-"+skin}><Figure model={model}/></div>}
    {closing&&!fair&&<strong className="fp-scene-fraction" aria-label={"Label "+lesson.endLabel}>{lesson.endLabel}</strong>}
   </div>
  </div>
  <figcaption className="fp-scene-caption"><span><Compass size={15} aria-hidden="true"/> {lesson.scene}</span><span>{lesson.item}</span></figcaption>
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
const PecahanVoice=createContext({enabled:false,get:()=>""});
function StageNarration({slot,story=false,onEnded,fallback}){
 const {enabled,get}=useContext(PecahanVoice), url=get(slot);
 const audio=useRef(null), [blocked,setBlocked]=useState(false);
 useEffect(()=>{
  const node=audio.current;
  if(!enabled||!url||!node)return;
  let current=true;
  const artwork=story?node.closest("article")?.querySelector(".fp-scene-v2 img"):null;
  setBlocked(false);
  const recover=()=>{if(current)setBlocked(true);};
  const watchdog=window.setTimeout(()=>{if(node.paused&&!node.ended)recover();},7000);
  const start=()=>{if(current)node.play().catch(recover);};
  if(artwork&&!artwork.complete){
   artwork.addEventListener("load",start,{once:true});
   artwork.addEventListener("error",start,{once:true});
  }else start();
  return ()=>{current=false;window.clearTimeout(watchdog);node.pause();artwork?.removeEventListener("load",start);artwork?.removeEventListener("error",start);};
 },[url,enabled,story,slot]);
 if(!url||!enabled)return fallback??null;
 return <><audio key={url} ref={audio} src={url} preload="auto" onError={()=>setBlocked(true)} onPlaying={()=>setBlocked(false)} onEnded={onEnded?()=>{onEnded();setBlocked(true);}:undefined}/>
  {blocked&&<div className="fp-actions"><button type="button" className={button} onClick={()=>audio.current?.play().then(()=>setBlocked(false)).catch(()=>{})}>Dengar suara Suku</button>{fallback}</div>}
 </>;
}
function Demonstration({item,previewTitle="Lihat cara membahagi",autoStart=false,onFinished,cardIndex}){
 const {enabled,get}=useContext(PecahanVoice);
 const clipForStep=cardIndex==null?undefined:i=>{const url=get("teroka-"+(cardIndex+1)+"-"+(i+1));return url?{url}:undefined;};
 const steps=useMemo(()=>item.steps.map(frame=>({...frame,lead:frame.say,previewMs:Math.max(2700,frame.say.split(/\s+/).length*245)})),[item]);
 return <AddSubDemonstration steps={steps} clipForStep={clipForStep} audioEnabled={enabled&&Boolean(clipForStep)} listenOnOpen={enabled&&Boolean(clipForStep)} pupil renderStepVisual={(step,i)=>{
    const previous=i>0?steps[i-1].diagram[0].paint:[];
    const fresh=item.shading&&i>0?step.diagram[0].paint.filter(index=>!previous.includes(index)):[];
    return <div className={item.shading?"fp-demo-steady":"fp-demo-frame"} key={item.shading?"same-board":i}>
      <Figures list={step.diagram} teaching fresh={fresh} showZero={Boolean(item.shading)}/>
    </div>;
  }}
    demoTitle={item.shading?"Lihat cara melorek":previewTitle} autoStart={autoStart} onFinished={onFinished}/>;
}
function Practice({model,onNext}){
 const [picked,set]=useState([]),[phase,setPhase]=useState(0),[demo,setDemo]=useState(false);
 const first=Boolean(model.startTarget)&&phase===0;
 const target=first?model.startTarget:model.target, success=picked.length===target;
 const explain=first?model.startExplain:model.explain;
 const toggle=i=>{set(p=>p.includes(i)?p.filter(x=>x!==i):[...p,i]);setDemo(false);};
 const count=picked.length;
 return <>
  <h2>Cuba sendiri</h2><VoiceText>{first?model.startPrompt:model.prompt}</VoiceText>
  {!demo&&<StageNarration slot={success?(first?"cuba-awal-betul":"cuba-betul"):count>target?"cuba-kurang":first?"cuba-awal":"cuba"}/>}
  <p className="fp-touch-hint">Sentuh lagi pada bahagian yang sama untuk buang warna.</p>
  <div className="fp-lorek"><Figure model={{...model.board,paint:picked}} onPick={toggle}/></div>
  <p role="status" className={success?"fp-right":count>target?"fp-try":"fp-picked"}>
   {success?"Betul! "+explain:count>target?"Terlalu banyak. Sentuh satu bahagian berwarna untuk buang warna.":"Bahagian dipilih: "+count}
  </p>
  <div className="fp-actions">
   {success&&<><button className={button} type="button" onClick={()=>setDemo(!demo)}>{demo?"Tutup tunjuk cara":"Lihat cara"}</button>
    <button className={action} type="button" onClick={first?()=>{setDemo(false);setPhase(1);}:onNext}>{first?"Cuba tambah satu lagi":"Pergi ke Ingat"} <ArrowRight size={17}/></button></>}
  </div>
  {demo&&success&&<Demonstration previewTitle="Lihat cara memilih bahagian" autoStart item={{steps:[
   {say:"Bilang semua bahagian sama besar.",diagram:[model.board]},{say:explain,diagram:[{...model.board,paint:picked}]}]}}/>}
 </>;
}
function Memory({cards,onNext}){
 const [i,set]=useState(0),[show,reveal]=useState(false);
 const card=cards[i];
 const spec={id:i,cue:fracNames[card.title]?<FractionText value={card.title}/>:<span className="fp-memory-small">{card.title}</span>,
  front:fracNames[card.title]?"Apakah maksud pecahan ini?":null,back:card.prompt};
 return <><StageNarration slot={"ingat-"+(i+1)+(show?"-jawapan":"")}/><StudyQuestMemoryCard card={spec} index={i} count={cards.length} flipped={show} requireAnswer tapToFlip
   given={<Figure model={card.diagram}/>} onFlip={()=>reveal(!show)}
   onBack={()=>{reveal(false);set(i-1);}} onNext={()=>{if(i+1===cards.length){onNext();return;}reveal(false);set(i+1);}}/></>;
}
function CheckQuestions({items,bonus=false,onDone}){
 const [i,set]=useState(0),[choice,pick]=useState(null);
 const q=items[i],correct=choice===q.answer;
 const compact=q.options.every(v=>fracNames[v]||["A","B","C"].includes(v));
 const pickAnswer=v=>{if(!correct)pick(v);};
 function next(){
   if(!correct)return;
   if(i+1===items.length){onDone();return;}
   set(i+1);pick(null);
 }
 return <>
  <div className="fp-subline"><span>{bonus?"Bonus pilihan":"Soalan teras"} {i+1}/{items.length}</span></div>
  <h2>{q.prompt}</h2><Figures list={q.diagram}/>
  <StageNarration slot={(bonus?"bonus-":"teras-")+(i+1)+(correct?"-betul":choice?"-petunjuk":"")}/>
  <fieldset className="fp-options-group">
   <legend>Pilih satu jawapan.</legend>
   <div className="fp-options" data-compact={compact}>{q.options.map(v=>
    <button type="button" key={v} aria-label={fracNames[v]??undefined} aria-pressed={choice===v} disabled={correct}
     data-answer-state={choice===v?(correct?"correct":"retry"):undefined} onClick={()=>pickAnswer(v)}><ChoiceLabel value={v}/></button>
   )}</div>
  </fieldset>
  <p role="status" className={correct?"fp-right":choice?"fp-try":undefined}>{correct?"Betul. "+q.feedback:choice?"Cuba lagi. "+q.hint:null}</p>
  <div className="fp-actions"><button className={action} type="button" disabled={!correct} onClick={next}>{i+1===items.length?"Selesaikan":"Soalan seterusnya"} <ArrowRight size={17} aria-hidden="true"/></button></div>
 </>;
}
function LessonPreview({lesson,test,stage,go,advance,done,bonus,onDone,onBonus,bonusDone,nickname,back,onCelebrate}){
 const [card,setCard]=useState(0),[comparisonDone,setComparisonDone]=useState(false),say=sceneReading(lesson,nickname);
 const halfComparison=lesson.id==="satu-perdua"&&card===1;
 if(lesson.optional)return <>
  <StoryArt lesson={lesson}/><h2>{lesson.title}</h2><VoiceText>{say.story}</VoiceText><Suku>{say.challenge}</Suku>
  <div className="fp-callout"><strong>Bahan</strong><p>{lesson.materials}</p></div>
  <ol className="fp-activity">{lesson.activity.map(([title,ask,...diagram])=><li key={title}><h3>{title}</h3><p>{ask}</p><Figures list={diagram}/></li>)}</ol>
  <StoryArt lesson={lesson} closing/><h2>Hasil contoh</h2><VoiceText>{say.result}</VoiceText><Suku>{say.skill}</Suku>
  <p className="fp-meta">Semakan guru atau ibu bapa: {lesson.evidence}</p>
  <button type="button" className={action} onClick={back}>Kembali ke peta</button>
 </>;
 if(bonus&&bonusDone)return <>
  <h2>Bonus Selesai</h2>
  <div className="fp-actions"><button type="button" className={action} onClick={back}>Kembali ke peta</button></div>
 </>;
 if(done&&!bonus)return <div className="fp-story-layout">
  <StoryArt lesson={lesson} closing/>
  <div className="fp-story-copy">
   <p className="fp-kicker">Misi Berjaya</p><h2>{say.closing}</h2>
   <VoiceText>{say.result}</VoiceText><Suku>{say.skill}</Suku>
   <StageNarration slot="closing" story onEnded={onCelebrate} fallback={<button type="button" className={action} onClick={onCelebrate}>Lihat sambutan</button>}/>
  </div>
 </div>;
 if(stage===0)return <div className="fp-story-layout">
  <StoryArt lesson={lesson}/>
  <div className="fp-story-copy">
   <StageNarration slot="opening" story/>
   <Suku>{say.greet}</Suku><VoiceText>{say.story}</VoiceText><Suku>{say.challenge}</Suku>
   <div className="fp-actions"><button className={action} type="button" onClick={()=>advance(1)}>Jom Teroka <ArrowRight size={17} aria-hidden="true"/></button></div>
  </div>
 </div>;
 if(stage===1)return <>
  <div className="fp-subline"><span>Kad Teroka {card+1} daripada {lesson.teach.length}</span></div>
  <h2>{lesson.teach[card].title}</h2><Demonstration key={card} cardIndex={card} item={lesson.teach[card]} previewTitle={halfComparison?"Bandingkan dua bahagian":undefined} onFinished={halfComparison?()=>setComparisonDone(true):undefined}/>
  <div className="fp-actions"><button className={button} type="button" disabled={card===0} onClick={()=>setCard(card-1)}>Kad sebelumnya</button>
   <button className={action} type="button" disabled={test&&halfComparison&&!comparisonDone} onClick={()=>card+1===lesson.teach.length?advance(2):setCard(card+1)}>{card+1===lesson.teach.length?"Pergi ke Cuba":"Kad seterusnya"} <ArrowRight size={17}/></button></div>
 </>;
 if(stage===2)return <Practice model={lesson.practice} onNext={()=>advance(3)}/>;
 if(stage===3)return <Memory cards={lesson.cards} onNext={()=>advance(4)}/>;
 return <CheckQuestions key={bonus?"bonus":"core"} items={bonus?lesson.bonus:lesson.core} bonus={bonus} onDone={onDone}/>;
}
function answerTitle(value){return fracNames[value]?value+" · "+fracNames[value]:value;}
function ScriptReview({lesson,clips={}}){
 if(lesson.optional)return null;
 const plan=pecahanLedaPlan.filter(row=>row.mission===lesson.id);
 return <details className="fp-review">
  <summary>Semakan skrip dan skema jawapan</summary>
  <div>
   <p>Rujukan: Buku teks Jilid 2, muka surat {lesson.pages}. SP {lesson.sp}. Kod ini untuk penyemak sahaja.</p>
   <h3>Skrip Leda · Bahasa Melayu Malaysia</h3>
   <p>{plan.length} bacaan disediakan untuk penjanaan. Skrip tidak mengandungi nama murid. {plan.filter(row=>clips[row.id]).length} klip sudah tersimpan.</p>
   {PECAHAN_LEDA_GROUPS.map(group=><details key={group} className="fp-voice-review">
    <summary>{group} · {plan.filter(r=>r.group===group).length} bacaan</summary>
    <ol>{plan.filter(r=>r.group===group).map(row=><li key={row.id}><strong>{row.label}:</strong> {row.script}{clips[row.id]&&<audio controls preload="none" aria-label={"Dengar "+row.label} src={clips[row.id]}/>}</li>)}</ol>
   </details>)}
   <details className="fp-voice-review"><summary>Skema jawapan</summary>
    {[["core","Soalan teras"],["bonus","Soalan bonus"]].map(([key,label])=><section key={key}><h3>{label}</h3>
     <ol>{lesson[key].map((q,i)=><li key={i}>{q.prompt}<br/><strong>Jawapan: {answerTitle(q.answer)}.</strong></li>)}</ol>
    </section>)}
   </details>
  </div>
 </details>;
}
function WorkArea({lesson,test,nickname,onMap,onNextMission,clips,enabled}){
 const [stage,go]=useState(0),[furthest,furthestSet]=useState(0),[done,setDone]=useState(false),[bonus,setBonus]=useState(false),[bonusDone,setBonusDone]=useState(false);
 const heading=useRef(null);
 const [celebrate,setCelebrate]=useState(false);
 const openBonus=()=>{setCelebrate(false);setBonus(true);setBonusDone(false);};
 function jump(i){setCelebrate(false);go(i);setDone(false);setBonus(false);setBonusDone(false);requestAnimationFrame(()=>{
   const target=heading.current;
   if(!target)return;
   target.focus({preventScroll:true});
   const top=target.getBoundingClientRect().top;
   if(top<12||top>window.innerHeight-150)target.scrollIntoView({block:"start",behavior:"instant"});
  });}
 function advance(i){furthestSet(n=>Math.max(n,i));jump(i);}
 const visible=lesson.optional?null:FRAC_STOPS;
 return <>
  {visible&&<StudyQuestPreviewTrail compact stage={stage} onSelect={jump} done={done} furthest={test?furthest:4}/>}
  <article className="fp-stage" ref={heading} tabIndex={-1} aria-label={lesson.title}>
   <PecahanVoice.Provider value={{enabled,get:(slot)=>clips[lesson.id+"--"+slot]||""}}><LessonPreview key={stage+":"+String(bonus)+":"+String(done)} lesson={lesson} test={test} stage={stage} go={jump} advance={advance} done={done} bonus={bonus} bonusDone={bonusDone} nickname={nickname} back={onMap}
    onDone={()=>bonus?setBonusDone(true):setDone(true)} onCelebrate={()=>setCelebrate(true)}/></PecahanVoice.Provider>
  </article>
  <MissionCelebrationDialog open={done&&!bonus&&celebrate} onClose={()=>setCelebrate(false)} preview actions={<>
   {onNextMission&&<button type="button" className={action} onClick={onNextMission}>Pengembaraan seterusnya <ArrowRight size={17} aria-hidden="true"/></button>}
   <button type="button" className={onNextMission?button:action} onClick={onMap}>Kembali ke peta</button>
   <button type="button" className={button} onClick={openBonus}>Cuba Bonus</button>
  </>}>
   <SubtopicRewardNotice preview pace="adventure" reward={previewMissionAward(lesson.id)}/>
  </MissionCelebrationDialog>
  {!test&&<ScriptReview lesson={lesson} clips={clips}/>}
 </>;
}
export default function AdminPecahanPreview({portable=false,embedded=false}){
 const [params,update]=useSearchParams(), id=params.get("misi");
 const lesson=id&&FRAC_CHAPTER.some(l=>l.id===id)?lessonLocation(id):null;
 const [test,setTest]=useState(false),[nickname,name]=useState("Ari");
 const [clips,setClips]=useState({}),[voice,setVoice]=useState(false);
 useEffect(()=>{let active=true;if(usingPecahanDraft)pecahanDraftStatus().then(x=>{if(active)setClips(x);}).catch(()=>{});return ()=>{active=false;};},[]);
 const open=(id)=>{update(current=>{const next=new URLSearchParams(current);if(id)next.set("misi",id);else next.delete("misi");return next;});if(!embedded)window.scrollTo(0,0);};
 const missionNumber=lesson?FRAC_CHAPTER.indexOf(lesson)+1:0;
 const nextMission=lesson?FRAC_CHAPTER[missionNumber]:undefined;
 return <div className="fp-page" lang="ms" data-page={lesson?"lesson":"map"}>
  <div className="fp-shell">
   <div className="fp-toolbar">
    {lesson?<button type="button" onClick={()=>open(null)} className={button}><ArrowLeft size={16} aria-hidden="true"/> Peta Pecahan</button>:
     !portable&&!embedded?<Link className={button} to="/admin/content-studio"><ArrowLeft size={16} aria-hidden="true"/> Admin Studio</Link>:null}
    <span className="fp-draft" title="Tiada rekod murid atau ganjaran sebenar">{test&&lesson?"Ujian murid":"Draf · Belum terbit"}</span>
   </div>
   {lesson?<header className="fp-mission-header">
    <div><p className="fp-kicker">Pecahan · Misi {missionNumber}/{FRAC_CHAPTER.length}</p><h1>{lesson.title}</h1></div>
    <div className="fp-actions">
    {clips[lesson.id+"--opening"]&&<button className={button+" fp-test-toggle"} aria-pressed={voice} type="button" onClick={()=>setVoice(v=>!v)}>Suara Leda: {voice?"Hidup":"Mati"}</button>}
    <button className={button+" fp-test-toggle"} aria-pressed={test} type="button" onClick={()=>setTest(!test)}>{test?"Keluar ujian":"Uji aliran murid"}</button></div>
   </header>:<header className="fp-hero">
    <div><p>Pulau Nombor · Matematik</p><h1>Peta Pecahan</h1><p>Ikut Suku dan bahagi satu benda kepada bahagian sama besar.</p></div>
    <img src={portrait} alt="Suku Penyu"/>
   </header>}
   {lesson?<WorkArea key={lesson.id+":"+test} lesson={lesson} test={test} clips={clips} enabled={voice} nickname={nickname.trim()} onMap={()=>open(null)} onNextMission={nextMission?()=>open(nextMission.id):undefined}/>:
    <section className="fp-chapters" aria-labelledby="fp-peta">
     <h2 id="fp-peta">Pilih misi</h2>
     <ol>{FRAC_CHAPTER.map((l,i)=><li key={l.id}><button type="button" onClick={()=>open(l.id)}>
      <span className="fp-stop-icon"><Flag size={19} aria-hidden="true"/></span>
      <span><small>{"Misi "+(i+1)}</small><strong>{l.title}</strong></span>
      <ArrowRight size={17} aria-hidden="true"/>
     </button></li>)}</ol>
    </section>}
   {(!test||!lesson)&&<footer className="fp-review-footer">
    <PecahanLedaDraftPanel clips={clips} onClips={setClips}/>
    {lesson&&<details className="fp-review"><summary>Tetapan pratonton</summary><label className="fp-review-name">Nama contoh <input value={nickname} onChange={e=>name(e.target.value.slice(0,28))}/></label></details>}
    <details className="fp-review"><summary>Rujukan kurikulum (guru)</summary><p>Bab ini mengikuti urutan buku teks Tahun 1 dan DSKP Semakan 2017 asal. Penjajaran Edisi 3 meletakkan Wang selepas Operasi Asas untuk Tahun 1 dan Pecahan pada Tahun 2. Draf ini belum ditetapkan sebagai kandungan wajib laluan Edisi 3 Tahun 1.</p><ul>{FRAC_SOURCES.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul></details>
   </footer>}
  </div>
 </div>;
}
