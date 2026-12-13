import React,{useState} from "react";
import {WANG_BUTTON} from "@/components/wang/wangButtons.mjs";
import BentukDiagram from "./BentukDiagram";
import ShapeMark,{shapeToken} from "./BentukShapeMark";
import {bentukTaskReducer,emptyBentukTask,isCreativeBentuk} from "@/data/kssr/bentukTask.mjs";
const btn=WANG_BUTTON+" flex min-h-14 flex-col items-center justify-center leading-tight";
const markers={"Muka atas":"muka-atas","Sisi kanan bertanda":"sisi-kanan","Bucu depan bertanda":"bucu-depan","Tapak atas":"tapak-atas","Tapak bawah":"tapak-bawah","Bahagian sekeliling silinder":"lengkung","Sisi depan":"sisi-depan","Bucu depan":"bucu-depan","Muka depan":"muka-depan","Permukaan atas":"tapak-atas","Bahagian melengkung":"lengkung","Permukaan bawah":"tapak-bawah","Lengkung bulatan":"lengkung","Sisi segi tiga":"sisi-bawah","Sisi segi empat sama":"sisi-kanan","Bucu atas":"bucu-atas","Bucu kiri bawah":"bucu-kiri","Bucu kanan bawah":"bucu-kanan","Sisi atas":"sisi-atas","Sisi kanan":"sisi-kanan","Sisi bawah":"sisi-bawah","Sisi kiri":"sisi-kiri","Garisan bawah":"sisi-bawah","Titik atas":"bucu-atas","Bahagian tengah":"muka-tengah"};
const childPrompts={ "draf-bentuk-kenali-2d":"Sentuh satu bahagian." };
const chosenWords=(task,state)=>{
 if(task.mode==="accepted-pairs"&&state.picked.length===1)return "Sekarang, pilih satu kad lagi.";
 if(state.picked.length&&state.picked.length<task.tapOrder?.length)return "Pilihan "+state.picked.length+" sudah diambil. Pilih lagi.";
 return task.prompt;
};
function optionToken(task,o){
 const name=shapeToken(o)||task.visual?.form;
 return name&&markers[o]?name+"@"+markers[o]:name;
}
export default function BentukPractice({task,onFinish}){
 const [state,set]=useState(emptyBentukTask);
 const creative=isCreativeBentuk(task);
 function act(type,value){
  const next=bentukTaskReducer(task,state,{type,value});set(next);
  if(next.done&&!state.done)onFinish();
 }
 const pieces=state.picked.map(shapeToken).filter(Boolean);
 return <div className="space-y-3">
 <p className="font-bold">{state.done?task.feedback:chosenWords(task,state)}</p>
 <BentukDiagram spec={task.visual} done={state.done} placed={pieces}/>
 {creative?<div className="space-y-3">
  {!state.done&&<p role="status">{state.held?"Dipilih: "+state.held+". Sentuh tempat kosong.":"Pilih bentuk, kemudian letak di tempat kosong."}</p>}
  <div role="group" aria-label="Ruang susunan" className="grid grid-cols-3 gap-2">{Array.from({length:task.completion.maxPlaced},(_,i)=>{
   const item=state.placed[i];
   const label=item?"Tempat "+(i+1)+": "+item+(state.done?"":". Sentuh untuk keluarkan."):"Letak di tempat "+(i+1);
   return <button type="button" className={btn} key={i} disabled={state.done||!item&&!state.held} aria-label={label} onClick={()=>act(item?"remove":"place",i)}>
   <ShapeMark width={58} token={item?shapeToken(item):null}/><span>{item||"Tempat "+(i+1)}</span></button>;
  })}</div>
 </div>:state.picked.length>0&&<p role="status">Dipilih: {state.picked.join(" · ")}</p>}
 {!state.done&&<div role="group" aria-label="Pilihan tindakan" className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-suku-actions="ready">
 {task.items.map((o,i)=><button type="button" key={o} className={btn} aria-pressed={creative?state.held===o:undefined} onClick={()=>act("pick",o)}>
 {optionToken(task,o)&&<ShapeMark token={optionToken(task,o)} width={55} tone={i}/>}<span>{o}</span></button>)}
 </div>}
 {state.wrong&&<p role="status">Cuba lagi. {task.hint}</p>}
 {creative&&!state.done&&Object.keys(state.placed).length>=task.completion.minPlaced&&<button type="button" className={WANG_BUTTON} data-suku-next="ready" onClick={()=>act("finish")}>Simpan reka bentuk</button>}
 {creative&&!state.done&&Object.keys(state.placed).length>0&&<button type="button" className={WANG_BUTTON} onClick={()=>act("reset")}>Susun semula</button>}
 </div>;
}
