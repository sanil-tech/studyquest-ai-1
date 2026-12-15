import {buildBentukStudioSpec} from "./bentukStudioSpec.mjs";
import {bentukTaskReducer,emptyBentukTask} from "./bentukTask.mjs";
import {diagramProblem} from "../../lib/storyDiagramContracts.mjs";
import {validateStoryDiagramPreflight} from "../../lib/storyDiagramPreflight.mjs";
export const bentukProfiles={
 "pola-bentuk-3d":{pages:[66],before:"Enam tapak dengan tapak ketiga kosong.",end:"Kubus biru mengisi tapak ketiga; lima tapak lain tidak berubah.",setting:"Meja pameran Aina",misconception:"Mengulang bentuk kegemaran atau warna, bukan unit bentuk dari kiri.",why:"Unit yang sama diulang mengikut urutan; banding kedudukan yang sama pada unit berikutnya.",specs:[2,3,2,3,"pair","unit","hole3","next3","notPair",3],cuba:[2,3,2,3]},
 "pola-bentuk-2d":{pages:[70],before:"Enam klip dan klip ketiga kosong.",end:"Bulatan karang pada klip ketiga; lima kad lain kekal.",setting:"Ruang bendera Adam dan Aina",misconception:"Warna baharu mengubah pola bentuk atau turutan boleh ditukar.",why:"Pola bentuk ditentukan oleh urutan kad; warna tidak mengubah jenis bentuk.",specs:[2,3,3,"pair",2,"unit","hole3","next3","notPair","color"],cuba:[2,"makeAB",3,3]},
 "selesaikan-bentuk":{pages:[72,73],before:"Pintu pameran tertutup; model 3D dan kad rata terasing.",end:"Pintu dibuka; papan tanda, model dan pola selesai disemak.",setting:"Pondok pameran Adam dan Aina",misconception:"Jumlah sisi berubah apabila kad dipusing, atau jawapan surihan boleh diketahui tanpa semak muka.",why:"Padankan muka, sisi dan bucu yang benar-benar dapat diperiksa, kemudian sahkan pola atau jumlah.",specs:["trace","cone",2,"threeCorners","seven","trace","wheel","firstTwo","robot","label"]}
};
const norm=x=>String(x??"").normalize("NFC").toLowerCase().trim();
const base=x=>typeof x==="string"?x.split("@")[0]:x;
const slug=x=>norm(x).replaceAll(" ","-");
const label=x=>x.replaceAll("-"," ");
const list=x=>Array.isArray(x);
const shapeNames=new Set(["kubus","kuboid","silinder","sfera","kon","piramid-persegi","bulatan","segi-tiga","segi-empat-sama","segi-empat-tepat","kotak-kasut","dadu","tin","bola","kapur","manik","topi-pesta","topi-parti","kotak-pensel"]);
const shape=x=>typeof x==="string"&&shapeNames.has(base(x));
const dimensions={"segi-tiga":3,"segi-empat-sama":4,"segi-empat-tepat":4,bulatan:0};
const facts={kon:[1,1],"piramid-persegi":[5,5],sfera:[0,0]};
const trace={kubus:"segi-empat-sama",silinder:"bulatan",kon:"bulatan",kuboid:"segi-empat-tepat"};
const mapOption=(r,x)=>r.options.find(y=>norm(y)===norm(x))??null;
const uniqueOption=(opts,fn)=>{const xs=opts.filter(fn);return xs.length===1?xs[0]:null;};
function periodResult(tokens,p){
 if(!list(tokens)||tokens.length<=p)return null;
 const unit=Array(p).fill(null);
 for(const [i,t] of tokens.entries()) if(t!==null){const old=unit[i%p];if(!shape(t)||old!==null&&old!==t)return null;unit[i%p]=t;}
 if(unit.includes(null))return null;
 return {unit,missing:tokens.flatMap((t,i)=>t===null?[unit[i%p]]:[])};
}
const join=t=>t.map(label).join(", ");
const normalizedPair=o=>o.split(",").map(slug);
function inspectVisual(v){
 if(v?.type==="shape-choice-bank")return v.source==="choices"?null:"Bank rajah tidak mengikut pilihan.";
 if(v?.type==="shape-composition")return typeof v.name==="string"&&list(v.parts)&&v.parts.length>0&&v.parts.every(x=>x===null||shape(x))?null:"Komposisi tidak sah.";
 if(v?.type==="shape-zones"&&list(v.targets)&&v.targets.length===0)return shape(v.form)?null:"Bentuk zon tidak sah.";
 return diagramProblem(v);
}
function derive(rule, v,r){
 if(!rule?.stem||r.copy!==rule.stem||!v||v.showResult!=="on-feedback"||v.result!=null&&v.type!=="shape-trace"||inspectVisual(v))return null;
 const k=rule.kind, grid=v.rows?.flat()??[], t=v.tokens??[];
 if(Number.isInteger(k)||k==="hole3"||k==="next3"||k==="firstTwo"){
  const x=periodResult(t,Number.isInteger(k)?k:3);
  const pieces=k==="firstTwo"?x?.unit.slice(0,2):x?.missing;if(!pieces?.length)return null;
  return mapOption(r,k==="firstTwo"?pieces.map(label).join(" dan "):join(pieces));
 }
 if(k==="unit"){
  if(t.includes(null)||t.length<4)return null;
  for(let n=1;n<=t.length/2;n++){const p=periodResult(t,n);if(p&&t.length%n===0)return mapOption(r,join(p.unit));} return null;
 }
 if(k==="pair"||k==="notPair"){
  const expected=rule.id==="pola-bentuk-3d"?(k==="pair"?["kuboid","sfera"]:["kubus","kon"]):(k==="pair"?["segi-tiga","segi-empat-sama"]:["segi-tiga","bulatan"]);
  return v.type==="shape-choice-bank"?uniqueOption(r.options,o=>{const a=normalizedPair(o);return a.length===4&&a.every(shape)&&(a.every((x,i)=>x===expected[i%2])===(k==="pair"));}):null;
 }
 if(k==="color")return v.rows?.length===2&&v.rows[0].length===v.rows[1].length&&v.rows[0].every((s,i)=>base(s)===base(v.rows[1][i]))?mapOption(r,"Ya, susunan bentuk tidak berubah"):null;
 if(k==="trace")return v.type==="shape-trace"&&v.stage==="setup"&&trace[v.form]===v.result?mapOption(r,label(v.result)):null;
 if(k==="cone")return mapOption(r,label(grid.find(x=>facts[base(x)]?.every(v=>v===1))??""));
 if(k==="threeCorners")return mapOption(r,label(grid.find(x=>dimensions[base(x)]===3)??""));
 if(k==="seven"){
  const matches=v.pairs?.flatMap((p,i)=>p.reduce((a,x)=>a+(dimensions[base(x)]??NaN),0)===7?[i]:[])??[];
  if(matches.length!==1)return null;
  const pair=v.pairs[matches[0]].map(x=>label(base(x))).sort();
  return uniqueOption(r.options,o=>JSON.stringify(norm(o).split(" dan ").sort())===JSON.stringify(pair));
 }
 if(k==="wheel"){
  const t=v.parts?.find(x=>x?.endsWith("@slot-roda"));
  return t&&dimensions[base(t)]===0?mapOption(r,label(base(t))):null;
 }
 if(k==="robot"){
  const p=["kepala","badan"].map(z=>v.parts?.find(x=>x?.endsWith("@"+z)));
  return p.every(Boolean)?mapOption(r,p.map(x=>label(base(x))).join(" dan ")):null;
 }
 if(k==="label"){
  const i=grid.findIndex(x=>dimensions[base(x)]===3);
  return i>=0&&v.labels?.length===grid.length?mapOption(r,v.labels[i]):null;
 }
 return null;
}
function verifyTask(task,i,profile,id){
 const pick=(s,value)=>bentukTaskReducer(task,s,{type:"pick",value});
 if(task.mode==="accepted-pairs"){
  const expected=[];
  for(const x of task.items)for(const y of task.items)if(x!==y&&dimensions[slug(x)]+dimensions[slug(y)]===7)expected.push([x,y]);
  if(!task.completion?.orderIndependent||task.completion.acceptedPairs.length!==2)return false;
  for(const x of task.items)for(const y of task.items){
   const result=pick(pick(emptyBentukTask(),x),y), accepted=expected.some(p=>p[0]===x&&p[1]===y);
   if(result.done!==accepted||!accepted&&!result.wrong)return false;
  }
  return task.visual.parts.every(x=>x===null);
 }
 let expected;
 if(profile.cuba){
  const k=profile.cuba[i];
  expected=k==="makeAB"?task.visual.tokens.every(t=>t===null)&&["bulatan","segi-empat-sama","bulatan","segi-empat-sama"]:periodResult(task.visual.tokens,k)?.missing;
 } else if(i===0)expected=task.visual.showResult==="on-feedback"&&trace[task.visual.form]===task.visual.result&&[task.visual.result];
 else if(i===1) expected=task.visual.rows.flat().filter(x=>facts[x]?.every(n=>n===1));
 else if(i===2) expected=periodResult(task.visual.tokens,2)?.missing;
 if(!expected?.length||!list(task.tapOrder)||JSON.stringify(expected)!==JSON.stringify(task.tapOrder.map(slug)))return false;
 let s=emptyBentukTask();
 for(const [i,value] of task.tapOrder.entries()){
  const wrong=task.items.find(x=>x!==value);
  if(wrong!==undefined){const r=pick(s,wrong);if(!r.wrong||r.done||r.picked.length!==s.picked.length)return false;}
  s=pick(s,value);if(s.picked.length!==i+1||s.wrong)return false;
 }
 const reset=bentukTaskReducer(task,s,{type:"reset"});
 return s.done&&reset.picked.length===0&&!reset.done;
}
const state=(initial,during,end,extra={})=>({initial,during,end,reveal:"Paparkan hasil hanya selepas tindakan yang sah.",wrong:"Pilihan salah tidak menambah bentuk atau membuka hasil.",reset:"Mula semula daripada keadaan asal kad.",...extra});
export function checkBentukStoryPreflight(draft,visual,art,questionStems,records={},masters={}){
 const p=bentukProfiles[draft?.id]; if(!p)return {enabled:false,authoring:false,errors:["Kontrak bebas bagi misi ini belum dipasang."]};
 let spec;
 try{spec=buildBentukStudioSpec(draft,visual,records,masters);}catch(e){return {enabled:true,authoring:false,errors:["Skema Studio: "+e.message]};}
 const j=spec.story.sukuJourney, d=draft.id, key=d+":opening";
 if(!art?.pairUrl||art.panelAspect!==2||!art.opening?.alt||!art.ending?.alt)return {enabled:true,authoring:false,errors:["Asal panel Misi belum sah."]};
 const cards={sapaan:state("Draf belum bermula","Dengar atau baca sapaan","Misi dibuka"),misi:state(p.before,j.opening.task,"Tujuan difahami; hasil belum ditunjukkan")};
 j.explore.forEach((x,i)=>cards["teroka-"+i]=state("Mulakan rajah demonstrasi",x.say,"Lihat ciri yang ditunjukkan"));
 j.practice.forEach((x,i)=>cards["cuba-"+i]=state("Kad kosong / tiada pilihan",x.prompt,x.feedback));
 j.cards.forEach((x,i)=>cards["ingat-"+i]=state(x.front,"Buka Kad Ingat",x.back));
 spec.questions.forEach((q,i)=>cards[(i<5?"teras-":"bonus-")+(i%5+1)]=state("Tiada pilihan ditanda","Pilih satu jawapan",q.explanation,{rule:{kind:p.specs[i],id:d,stem:questionStems?.[i]}}));
 cards["misi-berjaya"]=state("Lima Pengukuhan selesai","Semak kesan sebenar misi",p.end);
 j.preflight={scope:"bentuk-authoring-only",skill:draft.objective,why:p.why,misconception:p.misconception,setting:p.setting,motive:j.opening.text,pupilAction:j.opening.task,success:p.end,camera:"Kekalkan watak, sudut, saiz dan meja; panel bersiri atas/bawah pada fail yang sama.",rendererVersion:"bentuk-v1",
 curriculum:{reference:"Buku Teks Matematik Tahun 1 SK KSSR Semakan 2017 Jilid 2; DSKP m.s. 58",pages:p.pages,sp:draft.sp,status:"verified"},
 art:{opening:{assetId:key,url:art.pairUrl,panel:"top",reference:"pasangan-Bab7-Studio",state:p.before},ending:{assetId:d+":ending",url:art.pairUrl,panel:"bottom",reference:key,state:p.end}},
 props:{setting:p.setting},renderCases:["story-pair","diagram-counts","wrong-retry","reset","no-early-reveal","quiz-and-bonus","asset-fallback"],cards,audioEvidence:records};
 const result=validateStoryDiagramPreflight(j,spec.questions,{deriveAnswer:derive,inspectDiagram:inspectVisual,inspectSteps:(row)=>{const i=Number(row.id.slice(5));const task=j.practice[i];return Boolean(task&&verifyTask(task,i,p,d));}});
 return result;
}
