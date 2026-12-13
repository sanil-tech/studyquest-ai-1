import SukuVoiceToggle from "@/components/lesson/SukuVoiceToggle";
import {readPecahanVoice,savePecahanVoice,startPecahanNarration} from "@/lib/pecahanVoicePreference.mjs";
import React,{createContext,useCallback,useContext,useEffect,useId,useMemo,useRef,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {ArrowLeft,ArrowRight,Compass} from "lucide-react";
import {FRAC_CHAPTER,figureTitle,fracNames,sceneReading,square} from "@/data/kssr/pecahanTahun1.mjs";
import {PECAHAN_CUBA_KENDIRI,describePecahanCompareCard,togglePecahanPart} from "@/data/kssr/pecahanCuba.mjs";
import {sukuActionCue} from "@/lib/sukuActionCue.mjs";
import "@/components/lesson/suku-next-cue.css";
import {pecahanChoiceWindows,pecahanSpokenChoice} from "@/data/kssr/pecahanChoiceCues.mjs";
import {PECAHAN_LIVE_AUDIO} from "@/data/kssr/pecahanLiveAudio.mjs";
import {useStudentData} from "@/hooks/useStudentData";
import {getStudentEducationLevel} from "@/lib/childUtils";
import {base44} from "@/api/base44Client";
import {useAuth} from "@/lib/AuthContext";
import {useViewMode} from "@/lib/ViewModeContext";
import {getChildSessionToken,setChildSessionToken} from "@/lib/childSessionToken";
import {requestPortalChildSession} from "@/lib/portalChildSession.mjs";
import PecahanMissionCards from "@/components/PecahanMissionCards.jsx";
import SubtopicRewardNotice from "@/components/lesson/SubtopicRewardNotice";
import {schoolGrade} from "@/lib/studentSubjectCatalog.mjs";
import portrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import toastRaster from "@/assets/images/pecahan-roti-bakar.webp";
import picnicKuih from "@/assets/images/pecahan-babak-kuih-seri-muka.webp";
import paintedBanner from "@/assets/images/pecahan-babak-sepanduk.webp";
import picnicToast from "@/assets/images/pecahan-babak-roti-bakar.webp";
import bannerGarden from "@/assets/images/pecahan-banner-garden.webp";
import craftFair from "@/assets/images/pecahan-craft-fair.webp";
import StudyQuestPreviewTrail from "@/components/PecahanStudyQuestPreviewTrail.jsx";
import StudyQuestMemoryCard from "@/components/PecahanStudyQuestMemoryCard.jsx";
import AddSubDemonstration from "@/components/PecahanAddSubDemonstration.jsx";
import "./pecahanPreview.css";
import MissionCelebrationDialog from "@/components/lesson/MissionCelebrationDialog";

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
 if(v.unequal){
  const edges=v.n===4?[0,.17,.5,.71,1]:[0,.29,1];
  return edges.slice(1).map((end,i)=>box(l+edges[i]*(r-l),t,l+end*(r-l),b));
 }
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
function ToastDiagram({model,story=false,showFractionLabels=true}){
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
    <span className={selected==="left"?"fp-selected-label":""}>{selected==="left"&&showFractionLabels?"1/2":"Bahagian 1"}</span>
    <span className={selected==="right"?"fp-selected-label":""}>{selected==="right"&&showFractionLabels?"1/2":"Bahagian 2"}</span>
  </div>}
 </div>;
}
function KuihDiagram({model}){
 const count=model.n===2||model.n===4?model.n:1;
 const alt=count===1?"Satu kuih petak yang belum dibahagi.":(count===2?"Dua":"Empat")+" potongan kuih petak sama besar."+(model.paint.length?" Satu bahagian ditandakan.":"");
 return <div className="fp-kuih" role="img" aria-label={alt} data-kuih-pieces={count}>
  <div className={"fp-kuih-grid"+(count>1?" fp-kuih-cut":"")+(count===2?" fp-kuih-half":"")} aria-hidden="true">
    {Array.from({length:count},(_,i)=><span key={i} className={model.paint.includes(i)?"fp-kuih-selected":undefined}/>)}
  </div>
 </div>;
}
function Figure({model,onPick,fresh=[],showFractionLabels=true}){
 const uid=useId(), warm=["roti","piza","kuih","sandwic"].includes(model.skin), land=model.form==="beds", alt=figureTitle(model);
 const nodes=parts(model);
 if(model.skin==="roti"&&!onPick&&!model.unequal&&model.n<=2)return <ToastDiagram model={model} showFractionLabels={showFractionLabels}/>;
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
function Figures({list,teaching=false,fresh=[],showZero=false,showFractionLabels=true}){
 return <div className={"fp-figs"+(list.length>1?" fp-figs-multi":"")}>{list.map((model,i)=><figure key={i}>
  {list.length>1&&<figcaption>{marks[i]??i+1}</figcaption>}
  <Figure model={model} fresh={fresh} showFractionLabels={showFractionLabels}/>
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
function StageNarration({slot,story=false,onEnded,fallback,onStatus,replay=false,choiceWindows,onSpokenChoice}){
 const {enabled,get}=useContext(PecahanVoice), url=get(slot);
 const audio=useRef(null), [blocked,setBlocked]=useState(false);
 useEffect(()=>{
  const node=audio.current;
  if(!enabled||!url||!node)return;
  const scope=node.closest("article");
  const artwork=story?scope?.querySelector(".fp-scene-v2 img"):null;
  setBlocked(false);
  const watchdog=window.setTimeout(()=>{if(node.paused&&!node.ended)setBlocked(true);},7000);
  const stop=startPecahanNarration({node,artwork,scope,onBlocked:()=>setBlocked(true),retryOnGesture:slot==="opening"});
  return ()=>{window.clearTimeout(watchdog);stop();};
 },[url,enabled,story,slot]);
 useEffect(()=>{
  const node=audio.current;
  if(!enabled||!url||!node||!choiceWindows||!onSpokenChoice)return;
  let raf=0, last=-1;
  function sync(playing){
   const index=pecahanSpokenChoice(choiceWindows,node.currentTime,playing);
   if(index!==last){last=index;onSpokenChoice(index);}
  }
  function stop(){window.cancelAnimationFrame(raf);raf=0;sync(false);}
  function frame(){raf=0;if(node.paused||node.ended)return stop();sync(true);raf=window.requestAnimationFrame(frame);}
  function play(){if(!raf&&node.readyState>=3)frame();}
  const endEvents=["pause","ended","waiting","seeking","emptied","error"];
  node.addEventListener("playing",play);
  node.addEventListener("seeked",play);
  for(const name of endEvents)node.addEventListener(name,stop);
  if(!node.paused && node.readyState>=3)play();
  return ()=>{stop();node.removeEventListener("playing",play);node.removeEventListener("seeked",play);for(const name of endEvents)node.removeEventListener(name,stop);};
 },[url,enabled,choiceWindows,onSpokenChoice]);
 if(!url||!enabled)return fallback??null;
 return <><audio data-suku-voice key={url} ref={audio} src={url} preload="auto" onError={()=>setBlocked(true)} onPlaying={()=>{setBlocked(false);onStatus?.("playing");}} onEnded={()=>{onStatus?.("ended");if(onEnded){onEnded();setBlocked(true);}}}/>
  {(blocked||replay)&&<div className="fp-actions"><button type="button" className={button} onClick={()=>{const node=audio.current;if(!node)return;if(replay)node.currentTime=0;node.play().then(()=>setBlocked(false)).catch(()=>setBlocked(true));}}>{blocked?"Dengar suara Suku":"Dengar semula"}</button>{blocked&&fallback}</div>}
 </>;
}
function Demonstration({item,previewTitle="Lihat cara membahagi",autoStart=false,onFinished,cardIndex,practiceSlots}){
 const {enabled,get}=useContext(PecahanVoice);
 const clipForStep=cardIndex==null&&!practiceSlots?undefined:i=>{const url=get(practiceSlots?.[i]??("teroka-"+(cardIndex+1)+"-"+(i+1)));return url?{url}:undefined;};
 const steps=useMemo(()=>item.steps.map(frame=>({...frame,lead:frame.say,previewMs:Math.max(2700,frame.say.split(/\s+/).length*245)})),[item]);
 return <AddSubDemonstration steps={steps} clipForStep={clipForStep} audioEnabled={enabled&&Boolean(clipForStep)} listenOnOpen={enabled&&Boolean(clipForStep)} pupil renderStepVisual={(step,i)=>{
    const previous=i>0?steps[i-1].diagram[0].paint:[];
    const fresh=item.shading&&i>0?step.diagram[0].paint.filter(index=>!previous.includes(index)):[];
    const steady=item.shading||item.steady;
    return <div className={steady?"fp-demo-steady":"fp-demo-frame"} key={steady?"same-board":i}>
      <Figures list={step.diagram} teaching fresh={fresh} showZero={Boolean(item.shading)}/>
      {step.equalParts&&<p role="img" aria-label={fracNames[step.equalParts[0]]+" sama dengan "+fracNames[step.equalParts[1]].toLowerCase()} className="mt-3 text-center text-xl font-bold">
        <span aria-hidden="true"><FractionText value={step.equalParts[0]}/> = <FractionText value={step.equalParts[1]}/></span>
      </p>}
    </div>;
  }}
    demoTitle={item.shading?"Lihat cara melorek":previewTitle} autoStart={autoStart} onFinished={onFinished}/>;
}
function Practice({lesson,onNext}){
 const cardDescriptionId=useId();
 const model=lesson.practice, independent=PECAHAN_CUBA_KENDIRI[lesson.id]??[];
 const [picked,set]=useState([]),[phase,setPhase]=useState(0),[demo,setDemo]=useState(false);
 const [choice,setChoice]=useState(null),[heard,setHeard]=useState(null);
 const {enabled,get}=useContext(PecahanVoice);
 const guidedCount=model.startTarget?2:1, first=Boolean(model.startTarget)&&phase===0;
 const fresh=independent[phase-guidedCount], contrast=fresh?.kind==="compare";
 const board=fresh?.board??model.board, target=fresh?.target??(first?model.startTarget:model.target);
 const count=picked.length, excess=!contrast&&count>target;
 const success=contrast?choice===fresh.answer:count===target;
 const explanation=first?model.startExplain:model.explain;
 const prompt=fresh?.prompt.text??(first?model.startPrompt:model.prompt);
 const retry=contrast&&choice!==null&&!success;
 const over="Terlalu banyak. Sentuh satu bahagian berwarna untuk buang warna.";
 const feedback=success?(fresh?.correct.text??("Betul! "+explanation)):retry?fresh.retry.text:excess?over:null;
 const slot=success?(fresh?.correct.slot??(first?"cuba-awal-betul":"cuba-betul")):retry?fresh.retry.slot:
  excess?"cuba-kurang":fresh?.prompt.slot??(first?"cuba-awal":"cuba");
 const cue=sukuActionCue({key:slot,endedKey:heard,enabled,hasAudio:Boolean(get(slot))});
 const nextCard=fresh?independent[phase-guidedCount+1]:independent[0];
 const hasNext=first||Boolean(nextCard);
 function advance(){
  if(!hasNext){onNext();return;}
  // Preserve the two coloured parts only for a deliberate add-one sequence.
  if(!first&&!nextCard?.retain)set([]);
  setDemo(false);setChoice(null);setHeard(null);setPhase(phase+1);
 }
 const nextText=first||nextCard?.retain?"Cuba tambah satu lagi":hasNext?"Cuba contoh baharu":"Pergi ke Ingat";
 return <>
  <div className="fp-subline"><span>Latihan {phase+1} / {guidedCount+independent.length}</span></div>
  <h2>{fresh?"Cuba sendiri":"Cuba bersama Suku"}</h2><VoiceText>{prompt}</VoiceText>
  {!demo&&<StageNarration slot={slot} onStatus={status=>setHeard(status==="ended"?slot:null)} replay/>}
  {contrast?<div className="fp-contrast" aria-label="Pilih satu kad" data-suku-actions={!success?cue:undefined}>
   {fresh.options.map((option,index)=><button key={index} type="button" aria-pressed={choice===index} aria-label={"Kad "+marks[index]} aria-describedby={cardDescriptionId+"-"+index}
    disabled={success} data-answer-state={choice===index?(success?"correct":"retry"):undefined} onClick={()=>setChoice(index)}>
    <span>Kad {marks[index]}</span><span id={cardDescriptionId+"-"+index} className="sr-only">{describePecahanCompareCard(option)}</span><span aria-hidden="true"><Figure model={option}/></span>
   </button>)}
  </div>:<>
   <div className="fp-lorek" data-fp-touch-cue={!success?cue:undefined}><Figure model={{...board,paint:picked}} onPick={i=>{
    set(value=>togglePecahanPart(value,i,board.n));setDemo(false);
   }}/></div>
  </>}
  <p role="status" className={success?"fp-right":retry||excess?"fp-try":"fp-picked"}>
   {feedback??(contrast?null:"Bahagian dipilih: "+count)}
  </p>
  <div className="fp-actions">
   {success&&!fresh&&<button className={button} type="button" aria-expanded={demo} onClick={()=>{setHeard(null);setDemo(!demo);}}>{demo?"Tutup tunjuk cara":"Lihat cara"}</button>}
   {success&&<button className={action} data-suku-next={!demo?cue:undefined} type="button" onClick={advance}>{nextText} <ArrowRight size={17}/></button>}
  </div>
  {demo&&success&&<Demonstration previewTitle="Lihat cara memilih bahagian" autoStart practiceSlots={["cuba-demo-bilang",slot]} item={{steps:[
   {say:"Bilang semua bahagian sama besar.",diagram:[board]},{say:feedback,diagram:[{...board,paint:picked}]}]}}/>}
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
function CheckQuestions({mission,items,bonus=false,onDone,busy}){
 const answers=useRef([]);
 const [i,set]=useState(0),[choice,pick]=useState(null);
 const q=items[i],correct=choice===q.answer;
 const {enabled,get}=useContext(PecahanVoice);
 const [spoken,setSpoken]=useState({slot:null,index:-1});
 const baseSlot=(bonus?"bonus-":"teras-")+(i+1);
 const slot=baseSlot+(correct?"-betul":choice?"-petunjuk":"");
 const windows=pecahanChoiceWindows(mission,slot,get(slot),q.options.length);
 const onSpokenChoice=useCallback(index=>setSpoken({slot,index}),[slot]);
 const compact=q.options.every(v=>fracNames[v]||["A","B","C"].includes(v));
 const pickAnswer=v=>{if(!correct)pick(v);};
 function next(){
   if(!correct||busy)return;
   answers.current[i]=q.options.indexOf(choice);
   if(i+1===items.length){onDone(answers.current.slice());return;}
   set(i+1);pick(null);
 }
 return <>
  <div className="fp-subline"><span>{bonus?"Bonus pilihan":"Soalan teras"} {i+1}/{items.length}</span></div>
  <h2>{q.prompt}</h2><Figures list={q.diagram} showFractionLabels={correct}/>
  <StageNarration slot={slot} choiceWindows={windows} onSpokenChoice={onSpokenChoice} replay={Boolean(windows)}/>
  <fieldset data-suku-choice-group className="fp-options-group">
   <legend>Pilih satu jawapan.</legend>
   <div className="fp-options" data-compact={compact}>{q.options.map((v,index)=>
    <button type="button" key={v} aria-label={fracNames[v]??undefined} aria-pressed={choice===v} disabled={correct}
     data-pecahan-spoken={enabled&&windows&&spoken.slot===slot&&spoken.index===index?"true":undefined}
     data-answer-state={choice===v?(correct?"correct":"retry"):undefined} onClick={()=>pickAnswer(v)}><ChoiceLabel value={v}/></button>
   )}</div>
  </fieldset>
  <p role="status" className={correct?"fp-right":choice?"fp-try":undefined}>{correct?"Betul. "+q.feedback:choice?"Cuba lagi. "+q.hint:null}</p>
  <div className="fp-actions"><button className={action} type="button" disabled={!correct||busy} onClick={next}>{i+1===items.length?"Selesaikan":"Soalan seterusnya"} <ArrowRight size={17} aria-hidden="true"/></button></div>
 </>;
}
function LessonPreview({lesson,test,stage,go,advance,done,bonus,onDone,onBonus,bonusDone,nickname,back,onCelebrate,busy,review,bonusAward}){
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
  {bonusAward?.status==="awarded"&&<SubtopicRewardNotice reward={bonusAward} pace="adventure"/>}
  {bonusAward?.status==="pending_review"&&<p role="status">Ganjaran bonus sedang disemak.</p>}
  <div className="fp-actions"><button type="button" className={action} onClick={back}>Kembali ke peta</button></div>
 </>;
 if(done&&!bonus&&review)return <><h2>Bagus, kamu sudah ulang kaji!</h2><p>Ini latihan ulang kaji. Ganjaran asal kamu kekal.</p><div className="fp-actions"><button type="button" className={action} onClick={back}>Kembali ke peta</button></div></>;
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
 if(stage===2)return <Practice lesson={lesson} onNext={()=>advance(3)}/>;
 if(stage===3)return <Memory cards={lesson.cards} onNext={()=>advance(4)}/>;
 return <CheckQuestions mission={lesson.id} key={bonus?"bonus":"core"} items={bonus?lesson.bonus:lesson.core} bonus={bonus} onDone={onDone} busy={busy}/>;
}
function WorkArea({lesson,nickname,onMap,onNextMission,clips,enabled,status,review:reviewRequested,launchBonus,mutate}) {
 const [review]=useState(()=>Boolean(reviewRequested||status?.completed&&!launchBonus));
 const [stage,setStage]=useState(launchBonus?4:review?0:status?.checkpoint?.stage??0);
 const [furthest,setFurthest]=useState(launchBonus?4:review?0:status?.checkpoint?.furthest??0);
 const [done,setDone]=useState(false),[bonus,setBonus]=useState(launchBonus),[bonusDone,setBonusDone]=useState(false);
 const [award,setAward]=useState(null),[bonusAward,setBonusAward]=useState(null);
 const [celebrate,setCelebrate]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const heading=useRef(null),pending=useRef(false);
 const openBonus=()=>{setCelebrate(false);setStage(4);setBonus(true);setBonusDone(false);};
 async function perform(work){
  if(pending.current)return;
  pending.current=true;setBusy(true);setError("");
  try{await work();}catch(e){setError(e.message||"Kemajuan belum disimpan. Cuba lagi.");}
  finally{pending.current=false;setBusy(false);}
 }
 function move(i){
  setCelebrate(false);setStage(i);setFurthest(n=>Math.max(n,i));
  requestAnimationFrame(()=>{
   const target=heading.current;
   if(!target)return;
   target.focus({preventScroll:true});
   const top=target.getBoundingClientRect().top;
   if(top<12||top>window.innerHeight-150)target.scrollIntoView({block:"start",behavior:"instant"});
  });
 }
 function jump(i){
  if(done||bonus||i>furthest)return;
  advance(i);
 }
 function advance(i){
  return perform(async()=>{
   if(!review)await mutate("save",lesson.id,{stage:i});
   move(i);
  });
 }
 function complete(answers){
  return perform(async()=>{
   if(review){setDone(true);return;}
   const result=await mutate(bonus?"bonus":"complete",lesson.id,{answers});
   const confirmed=result.reward?{...result.reward,celebration:result.celebration}:null;
   if(bonus){setBonusAward(confirmed);setBonusDone(true);}
   else {setAward(confirmed);setDone(true);}
  });
 }
 return <>
  {!bonus&&<StudyQuestPreviewTrail compact stage={stage} onSelect={jump} done={done} furthest={furthest}/>}
  {error&&<p role="alert" className="fp-try">{error}</p>}
  <article className="fp-stage" ref={heading} tabIndex={-1} aria-label={lesson.title} aria-busy={busy}>
   <PecahanVoice.Provider value={{enabled,get:(slot)=>clips[lesson.id+"--"+slot]||""}}>
    <LessonPreview key={stage+":"+String(bonus)+":"+String(done)} lesson={lesson} test stage={stage} advance={advance}
      done={done} bonus={bonus} bonusDone={bonusDone} nickname={nickname} back={onMap}
      busy={busy} review={review} bonusAward={bonusAward} onDone={complete} onCelebrate={()=>setCelebrate(true)}/>
   </PecahanVoice.Provider>
  </article>
  <MissionCelebrationDialog open={done&&!bonus&&!review&&celebrate} onClose={()=>setCelebrate(false)} actions={<>
   {onNextMission&&<button type="button" className={action} onClick={onNextMission}>Pengembaraan seterusnya <ArrowRight size={17} aria-hidden="true"/></button>}
   <button type="button" className={onNextMission?button:action} onClick={onMap}>Kembali ke peta</button>
   {!status?.bonusClaimed&&<button type="button" className={button} onClick={openBonus}>Cuba Bonus</button>}
  </>}>
   {award?.status==="awarded"?<SubtopicRewardNotice reward={award} audioEnabled={enabled} pace="adventure"/>:
     <div className="py-5 text-center"><h2 className="text-xl font-bold">Misi Berjaya!</h2>
       <p>{award?.status==="pending_review"?"Kemajuan tersimpan. Ganjaran sedang disemak.":"Syabas! Kamu sudah selesaikan misi Suku."}</p>
     </div>}
  </MissionCelebrationDialog>
 </>;
}
const studentSessionError=()=>Object.assign(Error("Sahkan sesi murid untuk menyambung pembelajaran."),{code:"CHILD_SESSION_REQUIRED"});
async function invokePecahan(mode,params={}){
 const child_session_token=getChildSessionToken();
 if(!child_session_token)throw studentSessionError();
 try{
  const {data}=await base44.functions.invoke("completeReviewedPecahanPractice",{mode,child_session_token,...params});
  if(!data?.success)throw Error(data?.error||"Rekod belum dapat disahkan.");
  return data;
 }catch(e){
  if((e.response?.status??e.status)===401)throw studentSessionError();
  throw Error(e.response?.data?.error||e.message||"Cuba lagi.");
 }
}
function PecahanSession({child,studentId,onRenew}){
 const [pin,setPin]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const pending=useRef(false);
 const selected=useRef(studentId);
 useEffect(()=>{selected.current=studentId;return()=>{selected.current=null;};},[studentId]);
 async function submit(e){
  e.preventDefault();if(pending.current||!/^\d{4,6}$/.test(pin))return;
  const current=selected.current;
  pending.current=true;setBusy(true);setError("");setPin("");
  try{
   const token=await requestPortalChildSession((name,data)=>base44.functions.invoke(name,data),child,pin);
   if(current&&selected.current===current){setChildSessionToken(token);onRenew();}
  }catch(error){if(selected.current===current)setError(error.message);}
  finally{pending.current=false;if(selected.current===current)setBusy(false);}
 }
 return <section className="fp-stage"><h2>Sambung belajar</h2>
  <p>Sahkan sesi murid untuk membuka rekod Pecahan.</p>
  {child?<form className="grid gap-3" onSubmit={submit}>
   <label>PIN Murid <input className="rounded-lg border p-2" type="password" inputMode="numeric" autoComplete="off" value={pin}
     onChange={e=>setPin(e.target.value.replace(/\D/g,"").slice(0,6))} maxLength={6}/></label>
   {error&&<p role="alert">{error}</p>}
   <div className="fp-actions"><button className={action} type="submit" disabled={busy||pin.length<4}>{busy?"Mengesahkan…":"Sahkan PIN Murid"}</button></div>
  </form>:<div className="fp-actions"><Link className={action} to="/child-login">Log masuk sebagai murid</Link></div>}
 </section>;
}
export default function PecahanStudent(){
 const {studentId,studentUser,loading}=useStudentData();
 const {user}=useAuth();
 const {isChildMode,selectedChildProfile}=useViewMode();
 const child=user?.app_role==="parent"&&isChildMode&&selectedChildProfile?.id===studentId?selectedChildProfile:null;
 const allowed=schoolGrade(getStudentEducationLevel(child||studentUser))||schoolGrade(getStudentEducationLevel(studentUser));
 if(loading)return <p role="status">Memuatkan pengembaraan…</p>;
 if(!studentId||allowed?.stage!=="primary"||allowed.number!==1)return <main className="fp-page"><div className="fp-shell"><h1>Bab 3: Pecahan Tahun 1</h1><p>Untuk mencuba misi ini, masuk dengan profil murid Tahun 1.</p><Link className={button} to="/study">Kembali ke peta</Link></div></main>;
 return <PecahanLessons key={studentId} studentId={studentId} child={child}/>;
}
function PecahanLessons({studentId,child}){
 const [params,update]=useSearchParams(), id=params.get("misi");
 const lesson=FRAC_CHAPTER.find(l=>l.id===id);
 const [voice,setVoice]=useState(()=>readPecahanVoice(studentId)),[statuses,setStatuses]=useState(null),[issue,setIssue]=useState(null),[attempt,setAttempt]=useState(0);
 const reload=()=>{setIssue(null);setAttempt(n=>n+1);};
 useEffect(()=>{
  let active=true;
  invokePecahan("catalog").then(data=>{if(active){setStatuses(data.statuses);setIssue(null);}}).catch(e=>{if(active)setIssue(e);});
  return ()=>{active=false;};
 },[attempt]);
 const mutate=useCallback(async(mode,mission,args)=>{
  try{
   const result=await invokePecahan(mode,{mission,...args});
   setStatuses(prev=>{
    const old=prev?.[mission]||{};
    const newStatus=mode==="save"?result.status:mode==="complete"?{...old,completed:true,bonusClaimed:old.bonusClaimed===true}:
      {...old,bonusClaimed:result.reward?.status==="awarded"||result.reward?.status==="already_claimed"};
    return {...prev,[mission]:newStatus||old};
   });
   return result;
  }catch(e){if(e.code==="CHILD_SESSION_REQUIRED")setIssue(e);throw e;}
 },[]);
 const open=(nextId,mode)=>{update(nextId?{misi:nextId,...(mode?{mod:mode}:{})}:{});window.scrollTo(0,0);};
 const missionNumber=lesson?FRAC_CHAPTER.indexOf(lesson)+1:0;
 const nextMission=lesson?FRAC_CHAPTER[missionNumber]:undefined;
 const status=lesson?statuses?.[lesson.id]:null;
 const mode=params.get("mod");
 const launchBonus=mode==="bonus"&&status?.completed&&!status.bonusClaimed;
 const review=mode==="ulang";
 return <main className="fp-page" lang="ms-MY" data-page={lesson?"lesson":"map"}>
  <div className="fp-shell">
   <div className="fp-toolbar">
    {lesson?<button type="button" onClick={()=>open(null)} className={button}><ArrowLeft size={16} aria-hidden="true"/> Peta Pecahan</button>:
     <Link className={button} to="/study/6a3f275441dc4ee0d0d5abe9"><ArrowLeft size={16} aria-hidden="true"/> Peta Pengembaraan</Link>}
    <span className="fp-draft">Bab 3 · Tahun 1</span>
   </div>
   {lesson?<header className="fp-mission-header">
    <div><p className="fp-kicker">Pecahan · Misi {missionNumber}/{FRAC_CHAPTER.length}</p><h1>{lesson.title}</h1></div>
    <SukuVoiceToggle enabled={voice} onToggle={()=>{const next=!voice;setVoice(next);savePecahanVoice(studentId,next);}} dark/>
   </header>:<header className="fp-hero">
    <div><p>Pulau Pecahan · Matematik</p><h1>Peta Pecahan</h1><p>Ikut Suku dan bahagi satu benda kepada bahagian sama besar.</p></div>
    <img src={portrait} alt="Suku Penyu"/>
   </header>}
   {issue?.code==="CHILD_SESSION_REQUIRED"?<PecahanSession key={studentId} child={child} studentId={studentId} onRenew={reload}/>:
    issue?<div className="fp-stage" role="alert"><p>{issue.message}</p><div className="fp-actions"><button className={action} type="button" onClick={reload}>Cuba lagi</button></div></div>:
    !statuses?<p role="status">Memuatkan rekod misi…</p>:
    lesson?<WorkArea key={lesson.id+":"+mode} lesson={lesson} clips={PECAHAN_LIVE_AUDIO} enabled={voice} nickname=""
      status={status} review={review} launchBonus={launchBonus} mutate={mutate} onMap={()=>open(null)}
      onNextMission={nextMission?()=>open(nextMission.id,statuses[nextMission.id]?.completed?"ulang":undefined):undefined}/>:
    <PecahanMissionCards missions={FRAC_CHAPTER} statusById={statuses}
      onOpen={open} onReview={mission=>open(mission,"ulang")} onBonus={mission=>open(mission,"bonus")}/>}
  </div>
 </main>;
}
