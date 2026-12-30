import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {MemoryRouter} from "react-router-dom";
import "./src/index.css";
import "./src/components/lesson/kp2027CompareReview.css";
import "./src/components/lesson/suku-next-cue.css";
import "./src/components/lesson/kp2027SusunanDraft.css";
import "./src/components/engine/learningEngine.css";
import {PartWholeDemoRunner,SplitCollectionRunner} from "./src/components/engine/InteractionModes";
import {SukuVoiceProvider,SukuVoiceControls} from "./src/components/engine/SukuVoiceEngine";
import Card from "./src/components/Kp2027ActivityCard";
import {IKATAN_NOMBOR_CLIENT_SPEC as spec,IKATAN_RECORDED_CLIPS as recorded} from "./src/data/engine/ikatanNomborKp2027Spec.mjs";
const explore=spec.stops.teroka; const practice=spec.stops.cuba.filter(t=>t.interactionMode==="split_collection");
function Review(){
 const [step,setStep]=useState(0); const [mode,setMode]=useState("teroka");
 const items=mode==="teroka"?explore:practice; const item=items[step];
 const next=()=>{if(step+1<items.length)setStep(step+1);else if(mode==="teroka"){setMode("cuba");setStep(0)}else setStep(0)};
 return <SukuVoiceProvider recorded={recorded}><main className="kc su-lesson mx-auto max-w-4xl space-y-3 p-3 sm:p-5">
 <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"><strong>PRATONTON DRAF VISUAL · tiada rekod murid.</strong> Uji Teroka dan tiga aktiviti manipulatif Cuba. Audio Leda lama digunakan; jika peranti menghalang audio, ketik Dengar Suku atau gunakan mod senyap. Bukan paparan Production.</div>
 <header className="rounded-2xl bg-emerald-950 p-4 text-white"><p>Kebun Suku Penyu · KP2027 Standard Kurikulum</p><h1 className="text-2xl font-black">Ikatan Nombor</h1></header>
 <SukuVoiceControls/>
 <nav className="flex flex-wrap justify-center gap-2" aria-label="Pilih bahagian pratonton">
 <button className="rounded-lg bg-emerald-100 px-3 py-2 font-bold" onClick={()=>{setMode("teroka");setStep(0)}}>Teroka</button>
 <button className="rounded-lg bg-emerald-100 px-3 py-2 font-bold" onClick={()=>{setMode("cuba");setStep(0)}}>Cuba</button>
 {items.map((t,i)=><button key={t.id} className="rounded-lg border border-teal-600 bg-white px-3 py-2 font-bold" onClick={()=>setStep(i)} aria-current={step===i?"step":undefined}>{i+1}</button>)}</nav>
 <Card key={mode+"-"+step} kind={mode} title={mode==="teroka"?item.title:"Cuba sendiri"} step={String(step+1)+" / "+items.length}>
 {mode==="teroka"?<PartWholeDemoRunner recorded={recorded} item={item} onNext={next}/>:<SplitCollectionRunner recorded={recorded} task={item} copy={spec.copy} onNext={next}/>}
 </Card></main></SukuVoiceProvider>
}
createRoot(document.getElementById("root")).render(<MemoryRouter><Review/></MemoryRouter>);
