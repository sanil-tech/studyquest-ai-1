// Studio authoring/owner-QA gate. It cannot approve a PO decision or publish a lesson.
const useText=x=>typeof x==="string"&&x.trim().length>0;
const slot=(x,keys)=>Object.fromEntries(keys.map(k=>[k,{script:x.scripts?.[k]??null,clip:x.clips?.[k]??null,hash:x.clipHashes?.[k]??null}]));
const choiceKeys=(prefix,options)=>options.map((_,i)=>prefix+"-pilihan-"+i);
export const stablePreflightJSON=value=>JSON.stringify(value,function sort(k,v){
 return v&&!Array.isArray(v)&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v;
});
export async function preflightVersion(packet,crypto=globalThis.crypto){
 const bytes=new TextEncoder().encode(stablePreflightJSON(packet));
 const out=await crypto.subtle.digest("SHA-256",bytes);
 return Array.from(new Uint8Array(out),n=>n.toString(16).padStart(2,"0")).join("");
}
export function storyDiagramLedger(m,questions){
 const p=m.preflight, state=p.cards??{};
 const row=(id,phase,copy,diagram,action,keys,extra={})=>({
  id,phase,copy,diagram:diagram??null,action:action??null,audio:slot(m,keys),
  state:state[id]??null,...extra,
 });
 return [
  row("sapaan","Sapaan",m.opening.greeting,null,"Teruskan Misi",["opening"]),
  row("misi","Misi",{caption:m.opening.caption??null,text:m.opening.text,task:m.opening.task},p.art.opening,"Mulakan Pengembaraan",["opening"]),
  ...m.explore.map((c,i)=>row("teroka-"+i,"Teroka",c.say,c.visual,state["teroka-"+i]?.action,["teroka-"+i])),
  ...m.practice.map((c,i)=>row("cuba-"+i,"Cuba",c.steps.map(s=>s.say),c.visual,c.interaction,c.steps.flatMap((s,j)=>{
    const k="cuba-"+i+"-"+j;return [k,...choiceKeys(k,s.options),...(s.hint?[k+"-cuba"]:[])];
   }).concat("cuba-"+i+"-cuba","cuba-"+i+"-betul"),
   {steps:c.steps.map(s=>({target:s.target,options:s.options})),retry:c.hint,feedback:c.feedback,choiceTakes:Object.fromEntries(Object.entries(m.choiceTakes??{}).filter(([k])=>k.startsWith("cuba-"+i+"-")))})),
  ...m.cards.map((c,i)=>row("ingat-"+i,"Ingat",{front:c.front,back:c.back},c.visual,"Sentuh kad untuk semak",["ingat-"+i+"-teka","ingat-"+i+"-jawapan"])),
  ...questions.map((c,i)=>{
    const k="soalan-"+i;return row((i<5?"teras-":"bonus-")+(i%5+1),i<5?"Pengukuhan":"Bonus",c.stem,c.visual,"Pilih satu jawapan",
      [k+"-stem",...choiceKeys(k,c.options),k+"-cuba",k+"-betul"],{options:c.options,answer:c.options[c.correct_index],retry:c.retry,feedback:c.explanation,choiceTake:m.choiceTakes?.[k]??null});
  }),
  row("misi-berjaya","Misi Berjaya",{caption:m.closing.caption??null,text:m.closing.text},p.art.ending,"Cuba Bonus / kembali",["closing","bonus-intro","bonus-done"]),
 ];
}
const unique=a=>Array.isArray(a)&&new Set(a).size===a.length;
const knownArt=x=>x&&useText(x.url)&&useText(x.assetId)&&useText(x.state)&&useText(x.reference);
const fromVariant=(rows,index)=>rows?.[index]?.label;
function measuredAnswer(rule,diagram){
 if(!rule||!diagram)return null;
 const rows=diagram.rows??[], vals=rows.map(r=>r.amount);
 const ix=(how)=>vals.indexOf(how(...vals));
 const uniqueAmount=amount=>vals.filter(n=>n===amount).length===1;
 const of=(how)=>vals.length>1&&uniqueAmount(how(...vals))?fromVariant(rows,ix(how)):null;
 const count=diagram.placed??0,target=diagram.total;
 switch(rule.kind){
  case "placed-count": return target===count&&count>0?count+" "+diagram.unit:null;
  case "least": return of(Math.min);
  case "greatest": return of(Math.max);
  case "level-pan": {const a=diagram.tilts??[];return a.filter(t=>t===0).length===1?"Gambar "+String.fromCharCode(65+a.indexOf(0)):null;}
  case "equal-mass-equipment":return diagram.equipment?.find(x=>x.sameMass===true)?.label??null;
  case "equal-record":return vals.length===2&&vals[0]===vals[1]&&diagram.unit==="kiub"?"Sama berat":null;
  case "different-units":return diagram.mode==="different-units"&&new Set(rows.map(x=>x.materialId)).size===2?"Belum, timbang dengan kiub sama jisim":null;
  case "add-until-equal": return count<target?"Tambah satu kiub":null;
  case "delta": return vals.length===2?Math.abs(vals[0]-vals[1])+" "+diagram.unit:null;
  case "exact":{const amount=rule.amount;const r=rows.find(x=>x.amount===amount);return r&&uniqueAmount(amount)?r.label+", "+amount+" "+diagram.unit:null;}
  default:return null;
 }
}
export function validateStoryDiagramPreflight(media,questions){
 if(!media?.preflight)return {enabled:false,authoring:false,errors:["Spesifikasi preflight belum dikaitkan."]};
 const p=media.preflight, props=p.props??{};
 const errors=[];
 const need=(condition,msg)=>{if(!condition)errors.push(msg);};
 for(const k of ["skill","why","misconception","setting","motive","pupilAction","success","camera","rendererVersion"])need(useText(p[k]),"Spesifikasi: "+k);
 need(useText(p.curriculum?.reference)&&p.curriculum?.status==="verified"&&Array.isArray(p.curriculum?.pages)&&p.curriculum.pages.length>0&&p.curriculum?.sp?.length>0&&p.curriculum.sp.every(v=>(media.spCodes??[]).includes(v)),"Rujukan kurikulum / SP belum disahkan.");
 need(knownArt(p.art?.opening)&&knownArt(p.art?.ending)&&p.art.opening.assetId!==p.art.ending.assetId&&p.art.ending.reference===p.art.opening.assetId,"Ilustrasi penutup mesti merujuk pembukaan yang sama.");
 need(Array.isArray(p.renderCases)&&p.renderCases.length>=7&&unique(p.renderCases),"Set keadaan ujian pemapar belum lengkap.");
 need(Array.isArray(questions)&&questions.length===10&&questions.slice(0,5).every(q=>q.round==="core")&&questions.slice(5).every(q=>q.round==="practice"),"Bank 5 Pengukuhan + 5 Bonus tidak lengkap.");
 if(!p.art?.opening||!p.art?.ending||!Array.isArray(questions))return {enabled:true,authoring:false,errors};
 const ledger=storyDiagramLedger(media,questions);
 need(unique(ledger.map(x=>x.id)),"ID kad berulang.");
 const hashes={...media.clipHashes}, pending=new Map();
 for(const r of ledger){
  const s=r.state;
  need(s&&["initial","during","end","reveal","wrong","reset"].every(k=>useText(s[k])),r.id+": lejar keadaan belum lengkap.");
  if(r.diagram?.kind==="balance"||["pan-choices","equipment"].includes(r.diagram?.mode)){
   const d=r.diagram;
   if(d.mode==="units")need(d.objectId&&props[d.objectId]&&Number.isInteger(d.total)&&d.total>0&&d.placed>=0&&d.placed<=d.total,r.id+": objek atau kedudukan timbang tidak sah.");
   if(Array.isArray(d.rows))need(d.rows.every(v=>props[v.objectId]&&Number.isInteger(v.amount)&&v.amount>0)&&unique(d.rows.map(v=>v.objectId)),r.id+": rekod memerlukan ID objek berbeza dan bilangan positif.");
  }
  if(r.steps)need(r.steps.every(s=>unique(s.options)&&s.options.includes(s.target)),r.id+": pilihan Cuba tidak sah.");
  if(r.diagram?.mode==="units"&&r.steps)need(r.steps.filter(x=>x.target==="Tambah satu kiub").length===r.diagram.total&&r.steps.at(-1)?.target==="Sudah seimbang",r.id+": hanya boleh berhenti selepas jumlah kiub yang betul.");
  if(r.options)need(unique(r.options)&&measuredAnswer(s?.rule,r.diagram)===r.answer,r.id+": jawapan tidak terbit daripada data rajah.");
  for(const [id,a] of Object.entries(r.audio)){
   need(useText(a.script),r.id+": skrip hilang: "+id);
   if(a.clip){
    const original=p.audioEvidence?.[id];
    need(original?.text===a.script&&original.url===a.clip,r.id+": klip lapuk atau tidak berpadanan: "+id);
    if(!hashes[id])pending.set(id,"Hash fail belum disahkan");
   }else pending.set(id,"Belum ada rakaman yang sepadan");
  }
  if(r.choiceTake)need(Array.isArray(r.choiceTake.windows)&&r.choiceTake.windows.every(([a,b],i,w)=>a<b&&a>=0&&(!i||w[i-1][1]<=a)),r.id+": julat sorotan tidak sah.");
 }
 const packet={mission:media.kind,spec:p,ledger};
 return {enabled:true,authoring:errors.length===0,errors,ledger,packet,audioPending:[...pending].map(([slot,reason])=>({slot,reason}))};
}
export function decideStoryDiagramReview(source,{version,receipt,scope="visual"}={}){
 const errors=[...(source.errors??[])];
 if(!source.authoring)return {status:"Draf",canReview:false,errors};
 const sections=source.packet.spec.renderCases??[];
 const requiredSizes=[320,390,768,1024];
 const rel=receipt?.screens;
 const digest=x=>/^[a-f0-9]{64}$/.test(x??"");
 if(!/^[a-f0-9]{64}$/.test(version??"")||receipt?.version!==version||!useText(receipt?.artifact)||!digest(receipt?.suiteHash)||receipt.engine!=="browser"||!receipt?.cases||!Array.isArray(rel))
  errors.push("Bukti pelayar untuk versi ini belum lengkap.");
 else{
  for(const key of sections)if(!receipt.cases[key]?.pass)errors.push("Keadaan belum disahkan: "+key);
  for(const w of requiredSizes)if(!rel.some(s=>s.width===w&&s.pass===true))errors.push("Lebar belum disahkan: "+w);
  if(!receipt.motion?.normal||!receipt.motion?.reduced)errors.push("Uji kedua-dua mod gerakan.");
  if(!receipt.actualGeometry)errors.push("Bukti koordinat sebenar, bukan atribut SVG sahaja.");
 }
 if(source.audioPending?.length&&scope==="full")errors.push("Audio belum lengkap.");
 return {status:errors.length?"Draf":source.audioPending?.length?"Sedia Disemak (visual/pedagogi sahaja)":"Sedia Disemak",canReview:errors.length===0,errors};
}
