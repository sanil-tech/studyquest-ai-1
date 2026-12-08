import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { requireRole } from "../../shared/authGuard.ts";
import { TWENTY_DRAFT_ID, twentyAudioScripts, twentyAudioPlan } from "../../shared/kenaliTwentyAudio.mjs";
import { TWENTY_NAME } from "../../shared/kenaliTwentyLearning.mjs";
const response=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
Deno.serve(async req=>{
 if(req.method!=="POST")return response({error:"POST sahaja."},405);
 const base44=createClientFromRequest(req);
 const {errorResponse}=await requireRole(base44,["admin"]);
 if(errorResponse)return errorResponse;
 const body=await req.json().catch(()=>null);
 if(body?.version!==TWENTY_DRAFT_ID||typeof body.clip!=="string")return response({error:"Draf Test Data tidak sepadan."},422);
 const svc=base44.asServiceRole;
 const e=svc.entities;
 const v=await e.LessonVersion.get(TWENTY_DRAFT_ID).catch(()=>null);
 const l=v?.status==="draft"&&!v.published_at?await e.Lesson.get(v.lesson_id).catch(()=>null):null;
 if(l?.topic_id!=="6b151e90e37d81c8912552ee"||l?.content_status!=="draft"||l?.published_version_id||l?.topic_name!==TWENTY_NAME||l?.subject_name!=="Matematik"||v?.year_level!=="Tahun 1"||v?.sp_code!=="1.2.1")return response({error:"Buka draf asal dalam Test Data."},404);
 const rows=await e.LessonBlock.filter({lesson_version_id:v.id},"order_number",9);
 const scripts=rows.every((r:any)=>r.status==="draft")?twentyAudioScripts(rows):null;
 if(!scripts||!Object.hasOwn(scripts,body.clip))return response({error:"Skrip tidak sepadan dengan draf yang disemak."},422);
 const plan=await twentyAudioPlan(rows);
 try {
   const conn=(svc as any).aiGateway?.connection?.();
   if(!conn?.baseURL?.startsWith("https://")||!conn.token)return response({error:"Penjana suara Leda tidak tersedia."},503);
   const result=await fetch(conn.baseURL.replace(/\/+$/,"")+"/audio/speech",{
     method:"POST", headers:{...conn.headers,Authorization:"Bearer "+conn.token,"Content-Type":"application/json"},
     signal:AbortSignal.timeout(15000),
     body:JSON.stringify({model:"gemini_2_5_flash_tts",voice:"Leda",input:scripts[body.clip],response_format:"wav"})
   });
   if(!result.ok)return response({error:result.status===429?"Had penjanaan Leda. Klip yang sudah disimpan boleh disambung.":"Leda belum dapat menjana klip ini."},result.status===429?429:503);
   const bytes=new Uint8Array(await result.arrayBuffer());
   const decoder=new TextDecoder();
   if(bytes.length<=44||bytes.length>1500000||decoder.decode(bytes.slice(0,4))!=="RIFF"||decoder.decode(bytes.slice(8,12))!=="WAVE")return response({error:"Audio WAV Leda tidak sah."},502);
   let binary="";
   for(let i=0;i<bytes.length;i+=12000)binary+=String.fromCharCode(...bytes.subarray(i,i+12000));
   return response({voice:"leda",hash:plan?.[body.clip],audioBase64:btoa(binary)});
 }catch{return response({error:"Gagal mendapatkan audio Leda."},503);}
});
