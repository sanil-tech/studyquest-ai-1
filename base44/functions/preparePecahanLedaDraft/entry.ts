import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole} from "../../shared/authGuard.ts";
import {publicMissionAudioUrl} from "../../shared/numberMissionSuccess.mjs";
import {PECAHAN_LEDA_PROFILE as profile,pecahanLedaPlan} from "../../shared/pecahanLedaFixedDraft.mjs";

// Editorial draft only. An SDK-managed gateway token stays server-side.
const appId="6a3f271e41dc4ee0d0d5abdf";
const branch="branch:6b1baac7f1aa238472470c76";
const revision=profile.version+"-base44-1";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
const response=(value:unknown,status=200)=>Response.json(value,{headers,status});
const unique=[...new Map(pecahanLedaPlan.map(x=>[x.script,x.id])).entries()];
const clipKey=new Map(unique);
const pending=new Map<string,Promise<any>>();
let until=0;
const models=["gemini_2_5_flash_tts","google/gemini-3.8-flash-tts","google/gemini-3.8-flash-lite-tts"];

function readWav(b:Uint8Array,mime:string){
 if(b.byteLength<100||b.byteLength>8_000_000)throw Error("Saiz klip tidak sah.");
 const label=(n:number) => String.fromCharCode(...b.subarray(n,n+4));
 if(label(0)==="RIFF"&&label(8)==="WAVE")return b;
 if(!/^audio\/(?:l16|pcm)(?:;|$)/i.test(mime)||b.length%2)throw Error("Format klip tidak sah.");
 const rate=Number(/\brate=(\d+)/i.exec(mime)?.[1]||24000);
 const out=new Uint8Array(b.length+44), v=new DataView(out.buffer);
 for(const [i,s] of [[0,"RIFF"],[8,"WAVE"],[12,"fmt "],[36,"data"]] as const)out.set(new TextEncoder().encode(s),i);
 v.setUint32(4,36+b.length,true); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true);
 v.setUint32(24,rate,true); v.setUint32(28,rate*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); v.setUint32(40,b.length,true);
 out.set(b,44);return out;
}

async function generate(service:any,script:string){
 if(Date.now()<until)throw Object.assign(Error("Kuota integrasi sedang berehat."),{status:429});
 const config=service?.aiGateway?.connection?.();
 const origin=String(config?.baseURL||"").replace(/\/+$/,"");
 if(!origin.startsWith("https://")||!config.token)throw Error("Laluan integrasi Base44 tidak tersedia.");
 const statuses:number[]=[];
 for(const model of models){
  const result=await fetch(origin+"/audio/speech",{
   method:"POST",headers:{...config.headers,"Content-Type":"application/json",Authorization:"Bearer "+config.token},
   body:JSON.stringify({model,voice:"Leda",input:script,...(model==="gemini_2_5_flash_tts"?{}:{instructions:profile.style}),response_format:"wav"}),
   signal:AbortSignal.timeout(22000),
  });
  if(result.status===429){
   const ms=1000*(Number(result.headers.get("Retry-After"))||30);
   until=Date.now()+Math.min(120000,Math.max(10000,ms));
   throw Object.assign(Error("Kuota integrasi Base44 dicapai."),{status:429});
  }
  if([401,403].includes(result.status))throw Error("Akses penjana suara belum tersedia.");
  if(!result.ok){statuses.push(result.status);continue;}
  const wav=readWav(new Uint8Array(await result.arrayBuffer()),result.headers.get("Content-Type")||"");
  return {model,wav};
 }
 throw Error("Model Leda tidak memulangkan klip. Status penjana: "+statuses.join(", ")+".");
}

Deno.serve(async req=>{
 if(req.method!=="POST")return response({error:"Kaedah tidak disokong."},405);
 if(req.headers.get("Base44-Functions-Version")!==branch || req.headers.get("X-Data-Env")==="prod")return response({error:"Penjanaan terhad kepada draf Pecahan."},403);
 const client=createClientFromRequest(req);
 const auth=await requireRole(client,["admin"]);
 if(auth.errorResponse)return auth.errorResponse;
 const raw=await req.text();
 if(raw.length>250)return response({error:"Permintaan terlalu panjang."},400);
 let data:any;
 try{data=JSON.parse(raw);}catch{return response({error:"Permintaan tidak sah."},400);}
 const service=client.asServiceRole;
 const db=service.entities.PecahanLedaDraftClip;
 const valid=(row:any,script:string)=>row?.revision===revision&&row.script===script&&row.voice==="leda"&&
  row.locale==="ms-MY"&&!!publicMissionAudioUrl(row.url,appId);
 try{
  if(data?.mode==="status"&&Object.keys(data).length===1){
   const rows=await db.filter({revision},"-created_date",250);
   const byKey=new Map(rows.map((r:any)=>[r.clip_key,r]));
   const clips=pecahanLedaPlan.flatMap(x=>{
    const row:any=byKey.get(clipKey.get(x.script));
    return valid(row,x.script)?[{id:x.id,url:row.url,voice:"leda",locale:"ms-MY"}]:[];
   });
   return response({clips,total:pecahanLedaPlan.length,unique:unique.length,state:Date.now()<until?"cooldown":"ready"});
  }
  const item=pecahanLedaPlan.find(x=>x.id===data?.id);
  if(data?.mode!=="make"||!item||Object.keys(data).length!==2)return response({error:"Klip draf tidak sah."},400);
  const key=clipKey.get(item.script)!;
  const run=async()=>{
   const old=(await db.filter({revision,clip_key:key},"-created_date",4)).find((r:any)=>valid(r,item.script));
   if(old)return {id:item.id,url:old.url,reused:true,voice:"leda",locale:"ms-MY"};
   const {wav,model}=await generate(service,item.script);
   const core=service.integrations.Core;
   const upload=await (core.UploadPublicFile||core.UploadFile).call(core,{file:new File([wav],key+".wav",{type:"audio/wav"})});
   const url=publicMissionAudioUrl(upload?.file_url||upload?.url,appId);
   if(!url)throw Error("Fail audio tidak tersimpan dalam storan StudyQuest.");
   const saved=await db.create({revision,clip_key:key,script:item.script,voice:"leda",locale:"ms-MY",url,model});
   if(!saved?.id)throw Error("Klip tidak berjaya direkodkan.");
   return {id:item.id,url,reused:false,voice:"leda",locale:"ms-MY"};
  };
  const task=pending.get(key)??run();pending.set(key,task);
  try{return response({...await task,id:item.id});}finally{if(pending.get(key)===task)pending.delete(key);}
 }catch(e:any){
  return response({error:e?.status===429?"Kuota integrasi Base44 dicapai. Klip tersimpan dikekalkan.":e?.message||"Penjanaan klip belum berjaya."},e?.status===429?429:503);
 }
});
