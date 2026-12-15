import {diagramProblem,deriveDiagramAnswer} from "./storyDiagramContracts.mjs";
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
export const isSHA256=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const knownArt=x=>x&&useText(x.assetId)&&useText(x.state)&&useText(x.reference)&&(x.assetState==="planned"?useText(x.prompt):useText(x.url));
export function validateStoryDiagramPreflight(media,questions,{ledgerFor=storyDiagramLedger,inspectDiagram=diagramProblem,deriveAnswer=deriveDiagramAnswer,assetUrlAccepted=null}={}){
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
 const ledger=ledgerFor(media,questions);
 const assetsReady=[p.art.opening,p.art.ending].every(a=>a.assetState!=="planned"&&(assetUrlAccepted?assetUrlAccepted(a.url):/^https:\/\/media\.base44\.com\/(images|files)\/public\//.test(a.url??"")||/^\/studyquest-draft\/[a-z0-9/.-]+\.(webp|png|jpe?g)$/.test(a.url??"")));
 need(unique(ledger.map(x=>x.id)),"ID kad berulang.");
 const hashes={...media.clipHashes}, pending=new Map();
 for(const r of ledger){
  const s=r.state;
  need(s&&["initial","during","end","reveal","wrong","reset"].every(k=>useText(s[k])),r.id+": lejar keadaan belum lengkap.");
  if(r.diagram&&!["Misi","Misi Berjaya"].includes(r.phase)){
   const problem=inspectDiagram(r.diagram,r);need(!problem,r.id+": "+problem);
  }
  if(media.kind==="ukur-jisim"&&(r.diagram?.kind==="balance"||["pan-choices","equipment"].includes(r.diagram?.mode))){
   const d=r.diagram;
   if(d.mode==="units")need(d.objectId&&props[d.objectId]&&Number.isInteger(d.total)&&d.total>0&&d.placed>=0&&d.placed<=d.total,r.id+": objek atau kedudukan timbang tidak sah.");
   if(Array.isArray(d.rows))need(d.rows.every(v=>props[v.objectId]&&Number.isInteger(v.amount)&&v.amount>0)&&unique(d.rows.map(v=>v.objectId)),r.id+": rekod memerlukan ID objek berbeza dan bilangan positif.");
  }
  if(r.steps){
   need(r.steps.every(s=>unique(s.options)&&s.options.includes(s.target)),r.id+": pilihan Cuba tidak sah.");
   if(["pour","place","weigh","fill","align","measure-compare","measure-build-compare"].includes(r.action)&&r.diagram){
    need(r.steps.length>=2,r.id+": fasa tindakan/percubaan tidak lengkap.");
    if(r.action==="pour")need(r.diagram.placed===0&&r.steps.length===r.diagram.total+1&&r.steps.slice(0,-1).every(x=>x.target===r.diagram.source)&&r.steps.at(-1).target==="Sudah kosong",r.id+": bekas belum kosong sebelum semakan.");
    if(r.action==="place")need(r.diagram.initialCount===0&&r.steps.length===r.diagram.rows?.[0]?.amount,r.id+": panjang tidak dilitupi tepat oleh unit.");
    if(r.action==="align")need(r.diagram.offsets?.length===2&&r.steps.length===3,r.id+": jawapan tidak boleh muncul sebelum pangkal rapat.");
   }
  }
  if(r.diagram?.kind==="balance"&&r.diagram?.mode==="units"&&r.steps)need(r.steps.filter(x=>x.target==="Tambah satu kiub").length===r.diagram.total&&r.steps.at(-1)?.target==="Sudah seimbang",r.id+": hanya boleh berhenti selepas jumlah kiub yang betul.");
  if(r.options)need(unique(r.options)&&useText(r.answer)&&deriveAnswer(s?.rule,r.diagram,r)===r.answer,r.id+": jawapan tidak terbit daripada data rajah.");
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
 return {enabled:true,authoring:errors.length===0,assetsReady,errors,ledger,packet,audioPending:[...pending].map(([slot,reason])=>({slot,reason}))};
}
export async function verifyExistingAudio(source,manifest){
 const pending=source.audioPending??[];
 if(!manifest||manifest.mission!==source.packet?.mission)return source;
 const byId=new Map(source.ledger.flatMap(row=>Object.entries(row.audio)));
 const results=await Promise.all(pending.map(async b=>{
  const local=byId.get(b.slot), a=manifest.slots?.[b.slot];
  if(!a||!local?.clip||local.clip!==a.url||!isSHA256(a.clipSha256)||!isSHA256(a.scriptSha256)||!Number.isInteger(a.byteSize)||a.byteSize<=44||!Number.isFinite(a.durationSeconds)||a.durationSeconds<=0)return b;
  const bytes=new TextEncoder().encode(local.script);
  const digest=[...new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256",bytes))].map(n=>n.toString(16).padStart(2,"0")).join("");
  return digest===a.scriptSha256?null:b;
 }));
 return {...source,verifiedAudioSlots:results.filter(x=>x===null).length,audioPending:results.filter(Boolean),audioVoiceReview:manifest.verification?.voiceAccentListening??"not_verified"};
}
export function decideStoryDiagramReview(source,{version,receipt,scope="visual",buildEvidence}={}){
 const errors=[...(source.errors??[])];
 if(!source.authoring)return {status:"Draf",canReview:false,errors};
 if(scope==="author")return {status:"Draf",canReview:false,authoring:true,errors};
 if(!source.assetsReady)errors.push("Rujukan aset sebenar belum tersedia.");
 const sections=source.packet.spec.renderCases??[];
 const requiredSizes=[320,390,768,1024],screens=receipt?.screens;
 if(!isSHA256(version)||receipt?.version!==version||!useText(receipt?.artifact)||!isSHA256(receipt?.suiteHash)||receipt.engine!=="browser"||!receipt?.cases||!Array.isArray(screens)
   ||!isSHA256(buildEvidence?.buildHash)||!isSHA256(buildEvidence?.suiteHash)||receipt.buildHash!==buildEvidence.buildHash||receipt.suiteHash!==buildEvidence.suiteHash)
  errors.push("Bukti pelayar belum dipadankan dengan versi kandungan, fail binaan dan skrip ujian.");
 else{
  for(const a of Object.values(source.packet.spec.art)) {
   const asset=receipt.assets?.[a.assetId];
   if(asset?.url!==a.url||!isSHA256(asset?.sha256)||asset?.sha256!==buildEvidence.assets?.[a.assetId])errors.push("Bait atau asal aset belum disahkan: "+a.assetId);
  }
  for(const key of sections)if(!isSHA256(receipt.cases[key]?.evidenceSha256)||receipt.cases[key]?.pass!==true)errors.push("Keadaan belum disahkan: "+key);
  for(const width of requiredSizes)for(const motion of ["normal","reduce"]){
   if(!screens.some(s=>s.width===width&&s.observedWidth===width&&s.scrollWidth<=width&&s.scrollWidth>0&&s.motion===motion&&s.mediaMatches===(motion==="reduce")&&s.cssOverride===false&&isSHA256(s.screenshotSha256)))errors.push("Lebar/mod belum disahkan: "+width+" / "+motion);
  }
  if(!Array.isArray(receipt.geometry)||!receipt.geometry.length||!receipt.geometry.every(v=>Number.isInteger(v.expected)&&v.expected>=0&&v.expected===v.observed&&Number.isFinite(v.maxOffsetPx)&&v.maxOffsetPx>=0&&v.maxOffsetPx<=10&&v.unique===v.expected&&v.inBounds===v.expected))errors.push("Ukuran sebenar rajah belum cukup atau tidak sah.");
 }
 if(scope==="full"&&(source.audioPending?.length||source.audioVoiceReview!=="verified"))errors.push("Audio atau semakan sebutan belum lengkap.");
 return {status:errors.length?"Draf":source.audioPending?.length||source.audioVoiceReview!=="verified"?"Sedia Disemak (visual/pedagogi sahaja)":"Sedia Disemak",canReview:errors.length===0,errors};
}

