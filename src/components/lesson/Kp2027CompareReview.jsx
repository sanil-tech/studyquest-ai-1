import React,{useEffect,useRef,useState} from "react";
import {Link} from "react-router-dom";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import {bandingPairingState,markBandingSeed} from "@/lib/bandingPairing.mjs";
import {Board} from "./KenaliHundredJourney";
import MissionEndReward from "./MissionEndReward";
import {usePracticeCelebration} from "./PracticeCelebration";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import misiStory from "@/assets/images/banding-misi-kebun.webp";
import closingStory from "@/assets/images/banding-berjaya-kebun.webp";
import {opening,demos,practice,core,recall,expected,groups,explain,recovery,assessmentStep,supplyName,questionOptions,chooseDemo,twentyNineSteps,partTwoCopy} from "@/lib/kp2027CompareDraft.mjs";
import {guidedRecall,guidedQuestion,guidedDemo,missionCue,finishCue,pairCue,spacingCue} from "@/lib/kp2027CompareGuided.mjs";
import "./kp2027CompareReview.css";
import "./suku-next-cue.css";
import {CompareVoiceProvider,useCompareVoice,useComparePrompt,hasCompareClips} from "./CompareReviewVoice";
import {compareVoicePlan as voicePlan} from "@/lib/kp2027CompareVoicePlan.mjs";

const btn="min-h-12 rounded-xl px-4 py-2 bg-emerald-800 text-white font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";
const plain="min-h-12 rounded-xl px-4 py-2 border border-emerald-800 bg-white text-emerald-950 font-bold";
function Action({onClick,children,locked=false}){const voice=useCompareVoice();return <div className="flex flex-wrap justify-center gap-3"><button type="button" className={btn} disabled={locked||voice.busy} data-suku-next={!voice.enabled?"quiet":voice.ready?"ready":undefined} onClick={onClick}>{children}</button></div>;}
function Narration({items}){useComparePrompt(items);return null;}
function VoiceControls(){const voice=useCompareVoice();return <div className="flex flex-wrap justify-center gap-2">
 <button type="button" className={plain} aria-pressed={voice.enabled} onClick={voice.toggle}>{voice.enabled?"Senyapkan Suku":"Hidupkan suara Suku"}</button>
 {voice.enabled&&<button type="button" className={plain} onClick={voice.replay}>Dengar bacaan Suku</button>}
 {voice.failed&&<p className="w-full text-center text-sm" role="status">Audio tidak dapat dimainkan. Tekan Dengar bacaan Suku untuk cuba lagi.</p>}
 </div>;}
function decodeCue(cue){
 const [kind,ids=""]=String(cue??"").split(":");
 return {kind,ids:ids?ids.split(",").map(Number):[]};
}
function pointsTo(cue,kind,i){const x=decodeCue(cue);return x.kind===kind&&x.ids.includes(i);}
function Models({values,target="",showFigures=true,shortlist=[],selectedSupply=null,onChoose=null,disabled=false,spokenSupply=null}){
 return <div className="kc-models" data-n={values.length}>{values.map((n,i)=><section key={i} className="kc-model" aria-label={supplyName(i)} data-answered-supply={selectedSupply===i||undefined} data-focus-band={target&&shortlist.includes(i)?target:undefined} data-kc-reading={target==="supply"&&shortlist.includes(i)||undefined}>
 <h4 className="font-bold">{onChoose?<button type="button" className="kc-card-pick" data-kc-reading={spokenSupply===i||undefined} onClick={()=>onChoose(i)} disabled={disabled}>{supplyName(i)}</button>:supplyName(i)}{showFigures?<small className="block font-semibold">{n} benih</small>:null}</h4><Board {...groups(n)}/>
 </section>)}</div>;
}
function PairDemo({item,next,step}){
 const [marked,M]=useState([0,0]),[revealed,R]=useState(false),[miss,Mis]=useState(0);
 const [a,b]=item.values;
 const {done,pairs,next:side}=bandingPairingState(marked,a,b);
 const unequal=a!==b;
 const voice=useCompareVoice(), script=voicePlan.teroka[step];
 const options=unequal?[supplyName(0),supplyName(1)]:["Sama banyak","Tidak sama banyak"];
 const items=revealed?pairCue[step]:miss?[{text:"Cuba lagi. Lihat benih yang tidak ada garisan.",focus:unequal?"pair-left:0":"pair-group:0,1",attempt:miss},script.observe,...options.map((text,i)=>({text,focus:"option:"+i}))]:done?[script.observe,...options.map((text,i)=>({text,focus:"option:"+i}))]:pairs===0&&side===0?[script.intro,script.steps[0]]:pairs===0?[script.steps[1]]:[];
 // Keep the first instruction only; the visible outline guides subsequent taps.
 const gate=useComparePrompt(items);
 function seed(s,i){
  if(i>=item.values[s])return <span className="kc-pair-hole" aria-hidden="true"/>;
  const paired=i<pairs,active=!done&&i===pairs&&s===side,leftover=revealed&&!paired,pending=i===pairs&&s===0&&side===1;
  const reading=(active&&pointsTo(voice.cue,"pair",s))||pointsTo(voice.cue,"pair-group",s)||(pointsTo(voice.cue,"pair-left",s)&&!paired);
  return <button type="button" className={plain} data-kc-reading={reading||undefined}
    aria-label={supplyName(s)+", benih "+(i+1)+(leftover?", tanpa pasangan":paired?", berpasangan":"")}
    data-pair-focus={active&&(!voice.enabled||!voice.busy||pointsTo(voice.cue,"pair",s))||undefined} data-paired={paired||undefined} data-unmatched={leftover||undefined} data-pair-pending={pending||undefined}
    disabled={!active||(voice.enabled&&voice.busy&&!pointsTo(voice.cue,"pair",s))} onClick={()=>M(prev=>markBandingSeed(prev,a,b,s,i))}>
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
  {options.map((label,i)=><button key={label} type="button" className={plain} data-kc-reading={voice.cue==="option:"+i||undefined} disabled={!gate.unlocked} onClick={()=>i===0?(R(true),Mis(0)):Mis(x=>x+1)}>{label}</button>)}
 </div>}
 {miss>0&&<p className="kc-feedback" role="alert">Cuba lagi. Lihat benih yang tidak ada garisan.</p>}
 {revealed&&unequal&&<div className="kc-feedback" aria-label="Bandingkan dalam angka"><p>{supplyName(0)}: <strong>{a}</strong> benih · {supplyName(1)}: <strong>{b}</strong> benih</p><p data-kc-reading={decodeCue(voice.cue).kind==="pair-number"||undefined}><strong>{a} lebih daripada {b}</strong> · <strong>{b} kurang daripada {a}</strong></p></div>}
 {revealed&&<Action locked={!gate.unlocked} onClick={next}>{unequal?"Bandingkan jarak benih":"Lihat contoh berbaki"}</Action>}</>;
}
function SpacingDemo({item,next}){
 const [passed,P]=useState(false),[miss,M]=useState(0);
 const voice=useCompareVoice(),opts=["Sama banyak","Tidak sama banyak"];
 const gate=useComparePrompt(passed?spacingCue:[miss?{text:"Cuba kira satu demi satu. Panjang barisan sahaja tidak memberi jawapan.",attempt:miss,focus:"seed-row:0,1"}:{text:item.ask,focus:"seed-row:0,1"},item.observe,...opts.map((text,i)=>({text,focus:"option:"+i}))]);
 return <><p>{item.ask}</p>
 <div className="kc-space-example">
  {item.values.map((n,i)=><div key={i}><h4>{supplyName(i)}</h4><div className="kc-space-row" data-kc-reading={pointsTo(voice.cue,"seed-row",i)||undefined} data-spread={i===1||undefined} role="img" aria-label={supplyName(i)+": "+n+" benih"}>{Array.from({length:n},(_,j)=><span className="kc-space-unit" data-kc-unit={i+":"+j} data-kc-reading={voice.cue==="unit:"+i+","+j||undefined} key={j} aria-hidden="true"><i/>{passed&&(!voice.enabled||gate.unlocked||voice.cue==="unit:"+i+","+j)&&<b data-kc-count-marker>{j+1}</b>}</span>)}</div></div>)}
 </div>
 <p className="font-bold">{item.observe}</p>
 {!passed&&<div className="flex flex-wrap justify-center gap-3"><button type="button" className={plain} data-kc-reading={voice.cue==="option:0"||undefined} disabled={!gate.unlocked} onClick={()=>{P(true);M(0);}}>Sama banyak</button><button type="button" className={plain} data-kc-reading={voice.cue==="option:1"||undefined} disabled={!gate.unlocked} onClick={()=>M(x=>x+1)}>Tidak sama banyak</button></div>}
 {miss>0&&<p role="status">Cuba kira satu demi satu. Panjang barisan sahaja tidak memberi jawapan.</p>}
 {passed&&<><p role="status" className="kc-feedback">{item.answer}</p><Action locked={!gate.unlocked} onClick={next}>Bandingkan dulang</Action></>}
 </>;
}
function MiniTrays({count}){
 return <span className="kc-mini-trays" aria-hidden="true">{Array.from({length:count},(_,i)=><span className="kc-mini-tray" key={i} data-kc-mini-tray>{Array.from({length:10},(_,j)=><i key={j}/>)}</span>)}</span>;
}
function MiniSeeds({count}){
 return <span className="kc-mini-seeds" aria-hidden="true">{Array.from({length:count},(_,i)=><i data-kc-mini-seed key={i}/>)}</span>;
}
function CompactCompare({values,focus,options=[0,1,2],picked=null,onPick,labels={},spokenSupply=null,mini=false,focusTargets=options}){
 return <div className="kc-compact" role="group" aria-label="Ringkasan puluh dan sa">
  {values.map((n,i)=>{
   const {trays,loose}=groups(n),Label=onPick?"button":"div";
   return <Label key={i} {...(onPick?{type:"button",disabled:!options.includes(i),onClick:()=>onPick(i)}:{})} className="kc-compact-cell" data-kc-reading={spokenSupply===i||focus==="supply"&&focusTargets.includes(i)||undefined} data-compact-mark={picked===i||undefined}
    aria-label={supplyName(i)+": "+trays+" puluh, "+loose+" sa"+(mini?", nombor "+n:"")+(labels[i]?", "+labels[i]:"")}>
    <strong>{supplyName(i)}</strong>
    {mini&&<span className="kc-mini-total" data-compact-focus={focus==="angka"&&focusTargets.includes(i)||undefined}>{n}</span>}
    <span data-compact-focus={focus==="puluh"&&focusTargets.includes(i)||undefined}><b>{trays}</b> puluh{mini&&<MiniTrays count={trays}/>}</span>
    <span data-compact-focus={focus==="sa"&&focusTargets.includes(i)||undefined}><b>{loose}</b> sa{mini&&<MiniSeeds count={loose}/>}</span>
    {labels[i]&&<em>{labels[i]}</em>}
   </Label>;
  })}
 </div>;
}
function Demo({step,next}){
 const [phase,P]=useState(0),[solved,S]=useState(false),[miss,M]=useState(0),[reason,V]=useState(0);
 const item=demos[step],three=item.cue==="tiga",tie=item.cue==="sa";
 const smallDone=three&&phase===1;
 const part=chooseDemo(item,smallDone);
 const worked=Boolean(item.challenge);
 const voice=useCompareVoice(), script=voicePlan.teroka[step], c=partTwoCopy;
 const line=(text,focus=null)=>({text,focus});
 const options=part.options.map(i=>line(supplyName(i),"choice:"+i));
 const branchSteps=three?script.steps.slice(smallDone?2:0,smallDone?4:2):script.steps;
 const openingSteps=worked?guidedDemo.workIntro:tie?guidedDemo.tieIntro:smallDone?guidedDemo.threeTie:[branchSteps[0]];
 const lead=miss?[{...line("Belum tepat. "+part.ask,part.cue),attempt:miss}]:openingSteps;
 const prep=[...lead,branchSteps[1],...options];
 const result=worked?
  [[script.worked[0]],[...guidedDemo.pairWhole,...guidedDemo.rightWhole],[script.worked[2]]][reason]:
  tie?guidedDemo.tieResult:
  !smallDone?guidedDemo.small:[...guidedDemo.large,...guidedDemo.recap,line(voicePlan.beritahuSebab)];
 const gate=useComparePrompt(solved?result:prep);
 const cue=voice.enabled&&!voice.failed?(voice.cue??""):(solved?
  worked?twentyNineSteps[reason].focus:tie?"angka":smallDone?"angka:1,2":"angka:2":part.cue);
 const [focus,target]=cue.split(":");
 const spokenSupply=focus==="choice"?Number(target):null;
 const focusTargets=target&&focus!=="supply"?target.split(",").map(Number):solved?item.values.map((_,i)=>i):part.options;
 const tags=three?{...(smallDone||solved?{2:"Paling sedikit"}:{}),...(smallDone&&solved?{1:"Paling banyak"}:{})}:{};
 const pick=i=>{if(solved||!gate.unlocked||!part.options.includes(i))return;if(i===part.answerIndex){S(true);M(0);}else M(m=>m+1);};
 const feedback=worked?(reason===1?c.count29+" "+c.count34:twentyNineSteps[reason].text):
  tie?"Wah, betul! Bekalan kedua ada 8 benih di luar dulang. Bekalan pertama ada 3. Jadi, 58 lebih daripada 53 dan 53 kurang daripada 58.":
  smallDone?"Wah, betul! Bekalan kedua ada 7 benih di luar dulang. 47 paling besar dan 38 paling kecil. Banding puluh dahulu. Jika puluh sama, banding sa.":"Betul! Bekalan ketiga ada 3 dulang penuh. 38 paling kecil.";
 return <>{!solved&&worked?<div className="kc-challenge" data-kc-puluh-cue={voice.cue==="puluh"||undefined}>
  <span className="kc-challenge-kicker">Misi naik tahap</span><p className="font-bold">{item.challenge}</p><p>{item.method}</p>
 </div>:!solved&&tie?<><p className="font-bold">{c.tieOpen}</p><p>{c.tieMethod}</p></>:!solved&&smallDone?<p>{c.threeTie}</p>:!solved&&<p>{part.ask}</p>}
 {!solved&&<p className="font-bold">{part.prompt}</p>}
 {three?<><CompactCompare mini values={item.values} focus={focus} focusTargets={focusTargets} options={solved||!gate.unlocked?[]:part.options} picked={solved&&(!voice.enabled||voice.failed)?part.answerIndex:null} onPick={pick} labels={tags} spokenSupply={spokenSupply}/>
 <details className="kc-details"><summary>Lihat rajah benih</summary><Models values={item.values} target={focus} shortlist={focusTargets}/></details></>:
 <Models values={item.values} target={focus} showFigures={solved&&(!worked||reason===2)} shortlist={focusTargets} selectedSupply={solved&&(!voice.enabled||voice.failed)?part.answerIndex:null} onChoose={pick} disabled={solved||!gate.unlocked} spokenSupply={spokenSupply}/>}
 {miss>0&&<p className="kc-feedback" role="status">Cuba lagi. {part.ask}</p>}
 {solved&&<><p className="kc-feedback" data-reason-beat={worked?reason+1:undefined} role="status">{feedback}</p>
 {three&&smallDone&&<p>{opening.reasoning}</p>}
 <Action locked={!gate.unlocked} onClick={()=>{if(worked&&reason<2){V(reason+1);return;}if(three&&!smallDone){P(1);S(false);M(0);}else next();}}>{worked&&reason<2?"Langkah seterusnya":three?(smallDone?"Ke Cuba":"Bandingkan dua bekalan lagi"):"Contoh seterusnya"}</Action></>}
 </>;
}
function SeedComparison({values,spread=false,cue=null}){
 return <div className="kc-space-example" data-kc-seed-assessment>{values.map((n,i)=>
  <section key={i}><h4>{supplyName(i)}</h4><div className="kc-space-row kc-small-seeds" data-kc-reading={pointsTo(cue,"seed-row",i)||pointsTo(cue,"supply",i)||pointsTo(cue,"sa",i)||undefined} data-spread={spread&&i===1||undefined} role="img" aria-label={supplyName(i)+": "+n+" benih"}>
   {Array.from({length:n},(_,j)=><i data-kc-practice-seed key={j} aria-hidden="true"/>)}</div></section>
 )}</div>;
}
function Question({q,next,last=false}){
 const [picked,P]=useState(null),[attempt,A]=useState(0);
 const ok=picked===expected(q),help=!ok&&recovery(q,attempt),voice=useCompareVoice();
 const gate=useComparePrompt(guidedQuestion(q,attempt,ok));
 const {kind,ids}=decodeCue(voice.cue);
 const chosen=ok&&(!voice.enabled||voice.failed)&&q.kind!=="sama"?q.values.indexOf(picked):null;
 const models=q.values.length===3?<CompactCompare mini values={q.values} picked={chosen} focus={kind} focusTargets={ids}/>:
  <Models values={q.values} target={kind} shortlist={ids} showFigures={ok} selectedSupply={chosen}/>;
 return <div data-kc-question={q.id} className="space-y-3"><p className="text-lg font-bold">{q.ask}</p>
 {q.numeric?<div className="kc-numeral-tile" aria-label="Nombor untuk dibandingkan">{q.values.map((n,i)=><span data-kc-reading={pointsTo(voice.cue,"angka",i)||undefined} key={n}>{n}</span>)}</div>:
  q.visual?<SeedComparison values={q.values} spread={q.visual==="spacing"} cue={voice.cue}/>:models}
 {help?.diagram&&q.numeric&&<div className="kc-feedback" data-kc-recovery><h4 className="font-bold">Cuba dengan rajah</h4>{models}</div>}
 {help?.diagram&&!q.numeric&&<p className="kc-feedback" data-kc-recovery>Gunakan rajah di atas dan cuba lagi.</p>}
 <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Pilihan jawapan">
 {questionOptions(q).map(({value,label},i)=><button className={plain} data-kc-reading={voice.cue==="option:"+i||undefined} data-correct={ok&&picked===value||undefined} key={value} type="button" disabled={ok||!gate.unlocked} onClick={()=>{P(value);A(x=>x+1);}}>{label}</button>)}
 </div>
 {picked!==null&&<p role="status" className="kc-feedback">{ok?(q.concept==="jarak"?explain(q):"Wah, betul! "+explain(q)):help.text}</p>}
 {ok&&<Action locked={!gate.unlocked} onClick={()=>next(questionOptions(q).findIndex(x=>x.value===picked))}>{last?"Selesai":"Seterusnya"}</Action>}</div>;
}
function Recall({i,next}){
 const [shown,S]=useState(false);
 const card=recall[i];
 const voice=useCompareVoice(), cues=guidedRecall[i];
 const gate=useComparePrompt(shown?cues.answer:cues.ask);
 const {kind,ids}=decodeCue(voice.cue);
 return <><p className="kc-feedback font-bold">{card.prompt}</p>
 {card.focus?<Models values={card.values} target={kind} shortlist={ids} showFigures={i===3&&shown}/>:
 <SeedComparison values={card.values} cue={voice.cue}/>}
 {shown?<><p role="status">{card.answer}</p><Action locked={!gate.unlocked} onClick={next}>{i===recall.length-1?"Ke Pengukuhan":"Kad seterusnya"}</Action></>:<Action locked={!gate.unlocked} onClick={()=>S(true)}>Selak kad</Action>}</>;
}
export default function Kp2027CompareReview(props){return <CompareVoiceProvider><CompareLesson {...props}/></CompareVoiceProvider>;}
function TransferReplay(){const voice=useCompareVoice();return voice.enabled?<button type="button" className={plain} onClick={()=>voice.play([voicePlan.konkrit])}>Dengar aktiviti di rumah</button>:null;}
const heldLabels=[{text:"Paling banyak",x:336,y:385,angle:-4},{text:"Paling sedikit",x:343,y:483,angle:-4},{text:"Sama banyak",x:349,y:580,angle:-4}];
const closedLabels=[{text:"Sama banyak",x:329,y:460,angle:-3},{text:"Paling banyak",x:990,y:559,angle:0,basket:47},{text:"Paling sedikit",x:1318,y:559,angle:0,basket:38}];
function SceneArt({done=false}){
 const {cue}=useCompareVoice();
 const labels=done?closedLabels:heldLabels;
 const values=demos.at(-1).values;
 const description=done?"Suku di kebun dengan tiga bakul: 42, 47 dan 38 benih. Label Paling banyak pada 47, Paling sedikit pada 38, dan Suku menyimpan label Sama banyak.":"Suku memegang tiga label: Paling banyak, Paling sedikit dan Sama banyak. Tiga bakul bertutup bernombor 42, 47 dan 38 berada di atas meja. Tiada label dipasang.";
 return <div className="kc-integrated-picture" data-kc-story={done?"complete":"pending"}>
  <img src={done?closingStory:misiStory} width="1080" height="720" alt={description}/>
  <svg aria-hidden="true" viewBox="0 0 1536 1024" className="kc-physical-lettering">
   {values.map((n,k)=><g key={n} data-kc-story-basket={n} transform={"translate("+[664,988,1314][k]+" 472)"}>
    <rect x="-35" y="-25" width="70" height="49" rx="9" fill="#f9e0a8" stroke={pointsTo(cue,"basket",k)?"#174763":"#81531d"} strokeWidth={pointsTo(cue,"basket",k)?9:2}/>
    <text textAnchor="middle" dominantBaseline="central" fontSize="33" fill="#35200d">{n}</text>
   </g>)}
   {labels.map(({text,x,y,angle,basket},index)=><g key={text} transform={"rotate("+angle+" "+x+" "+y+")"}>{pointsTo(cue,"label",index)&&<rect data-kc-scene-cue={index} x={x-121} y={y-35} width="242" height="70" rx="9" fill="none" stroke="#174763" strokeWidth="8"/>}<text data-kc-story-label={basket??"held"} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={basket?"29":"35"} fill="#392511">{text}</text></g>)}
  </svg>
 </div>;
}
function MissionScene({done=false}){
 const modal=useRef(null);
 return <figure className="kc-mission-scene">
  <SceneArt done={done}/>
  <button type="button" className={plain+" mx-auto block mt-2"} onClick={()=>modal.current?.showModal()}>Lihat gambar lebih dekat</button>
  <dialog aria-label="Ilustrasi misi dibesarkan" ref={modal} className="kc-picture-dialog">
   <form method="dialog"><button type="submit" autoFocus className={plain}>Tutup gambar</button></form>
   <div className="kc-picture-pan" tabIndex={0} aria-label="Gambar besar yang boleh ditatal"><SceneArt done={done}/></div>
  </dialog>
 </figure>;
}
function Closing({restart,award,onMap,onNext}){
 const voice=useCompareVoice();
 const gate=useComparePrompt(finishCue);
 const {reward}=usePracticeCelebration("banding-finale",false);
 useEffect(()=>{if(!onMap&&voice.enabled&&gate.unlocked)reward();},[voice.enabled,gate.unlocked,reward]);
 return <><MissionScene done/><p>{opening.finish}</p>
 <div className="kc-feedback"><strong>Hari ini kamu belajar:</strong><p>Bandingkan bilangan dengan padanan. Lihat puluh dahulu; jika sama, lihat sa.</p></div>
 {(!voice.enabled||voice.failed)&&!onMap&&<button type="button" className={plain} onClick={()=>reward()}>Raikan misi</button>}
 {onMap&&award&&<MissionEndReward reward={award} onMap={onMap} onNext={onNext} hasClip voiceEnabled={voice.enabled} voiceStatus={voice.failed?"blocked":gate.unlocked?"ended":"waiting"} sound={voice.enabled}/>}
 <details className="kc-details"><summary>Cuba di rumah (pilihan)</summary><TransferReplay/><p>{opening.transfer}</p></details>
 {onMap&&<Action onClick={onMap}>Kembali ke peta</Action>}
 {onMap&&onNext&&<Action onClick={onNext}>Pengembaraan seterusnya</Action>}
 <Action locked={voice.enabled&&!voice.failed&&!gate.unlocked} onClick={restart}>Ulang pengembaraan</Action></>;
}
function QuizTransition({toBonus,toFinish}){
 const gate=useComparePrompt([opening.coreDone]);
 return <><p>{opening.coreDone}</p><div className="flex flex-wrap justify-center gap-3">
 <Action locked={!gate.unlocked} onClick={toBonus}>Cuba bonus</Action>
 <button type="button" className={plain} disabled={!gate.unlocked} onClick={toFinish}>Ke Misi Berjaya</button></div></>;
}
function CompareLesson({onMap,onNext,onCoreComplete,onBonusComplete}){
 const voice=useCompareVoice();
 const missionAudio=hasCompareClips(missionCue)?missionCue:[voicePlan.misi];
 const [stage,S]=useState(0),[step,I]=useState(0);
 const [award,setAward]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const coreAnswers=useRef([]),bonusAnswers=useRef([]),saving=useRef(false);
 const page=useRef(null),first=useRef(true);
 useEffect(()=>{if(first.current){first.current=false;return;}const heading=page.current?.querySelector("[data-kp-activity-card] h3");if(heading){heading.tabIndex=-1;heading.focus();}},[stage,step]);
 const go=(s,i=0)=>{if(s===1&&stage===0)voice.play(missionAudio);if(s===0){coreAnswers.current=[];bonusAnswers.current=[];setAward(null);setError("");}S(s);I(i);};
 const quiz=stage===5?assessmentStep(step):null;
 const advanceQuiz=async option=>{if(saving.current||!quiz?.item||!Number.isInteger(option)||option<0)return;const isBonus=quiz.set==="bonus",list=isBonus?bonusAnswers:coreAnswers,submit=isBonus?onBonusComplete:onCoreComplete;list.current[quiz.index-1]=option;setError("");if(quiz.terminal&&submit){saving.current=true;setBusy(true);try{const item=await submit([...list.current]);if(!isBonus)setAward(item??null);}catch(e){setError("Kemajuan belum disimpan. Tekan Selesai untuk cuba lagi.");return;}finally{saving.current=false;setBusy(false);}}if(isBonus&&quiz.terminal)go(6);else I(step+1);};
 return <main ref={page} data-kc-scene="real-life-3d" className="kc mx-auto max-w-4xl space-y-3 p-3 sm:p-5">
 {!onMap&&<Link to="/admin/content-studio" className="font-bold text-emerald-900">Kembali ke Studio</Link>}
 {!onMap&&<p className="rounded-xl bg-amber-50 p-3 text-sm">Draf semakan · KP2027 SP 1.1.2 · Audio Suku untuk semakan. Tiada rekod murid disimpan.</p>}
 <header className="rounded-2xl bg-emerald-950 p-4 text-white"><p>Kebun Suku Penyu</p><h1 className="text-2xl font-black">Banding Nombor hingga 100</h1></header>
 <VoiceControls/>
 {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===6}/>}
 {stage===0&&<Card kind="sapaan" title="Kenali misi hari ini"><img className="kc-sapaan-avatar" alt="Suku Penyu menyapa kamu" src={sukuPortrait} width="144" height="144"/><Narration items={[voicePlan.sapaan]}/><p>{opening.welcome}</p><Action onClick={()=>go(1)}>Ke Misi</Action></Card>}
 {stage===1&&<Card kind="misi" title="Bantu Suku bandingkan bekalan"><Narration items={missionAudio}/><MissionScene/><p>{opening.mission}</p><Action onClick={()=>go(2)}>Ke Teroka</Action></Card>}
 {stage===2&&<Card key={step} kind="teroka" title={demos[step].title} step={(step+1)+" / "+demos.length} lead={["pair","spacing"].includes(demos[step].cue)?"Bahagian 1 · Banyak dan Sedikit":"Bahagian 2 · Banding nombor hingga 100"}>{demos[step].cue==="pair"?<PairDemo step={step} item={demos[step]} next={()=>I(step+1)}/>:demos[step].cue==="spacing"?<SpacingDemo item={demos[step]} next={()=>I(step+1)}/>:<Demo step={step} next={()=>step===demos.length-1?go(3):I(step+1)}/>}</Card>}
 {stage===3&&<Card kind="cuba" title="Bandingkan sendiri"><Question q={practice} next={()=>go(4)}/></Card>}
 {stage===4&&<Card key={step} kind="ingat" title="Kad Ingat" step={(step+1)+" / "+recall.length}><Recall i={step} next={()=>step===recall.length-1?go(5):I(step+1)}/></Card>}
 {quiz&&<Card key={step} kind="pengukuhan" title={quiz.set==="core"?"Pengukuhan":quiz.set==="interlude"?"Syabas!":"Soalan bonus"} step={quiz.item?quiz.index+" / "+quiz.total:null}>
 {quiz.set==="interlude"?<QuizTransition toBonus={()=>I(core.length+1)} toFinish={()=>go(6)}/>:<><Question q={quiz.item} next={advanceQuiz} last={quiz.terminal}/>{busy&&<p role="status">Menyimpan kemajuan…</p>}{error&&<p role="alert">{error}</p>}</>}</Card>}
 {stage===6&&<Card kind="penutup" title="Misi Berjaya!"><Closing restart={()=>go(0)} award={award} onMap={onMap} onNext={onNext}/></Card>}
 </main>;
}
