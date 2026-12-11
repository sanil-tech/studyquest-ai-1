import { createClientFromRequest } from "npm:@base44/sdk@0.8.65";
import { verifyChildSessionToken } from "../../shared/authGuard.ts";
import {
  activeNameVoiceStudent, cloudLedaNameRequest, guardianLinkActive, nameVoiceDigest,
  validatedSpokenNickname, validNameVoiceAudio,
} from "../../shared/studentNameVoice.mjs";

const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
const blocked=()=>reply({status:"unavailable"},403);
const pending=new Map<string,Promise<any>>();
const idPattern=/^[a-z0-9_-]{1,100}$/i;
type ServiceAccount={client_email:string, private_key:string, project_id:string};
let access:{token:string,until:number}|undefined;
const base64url=(data:Uint8Array)=>btoa(String.fromCharCode(...data)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
const utf8=new TextEncoder();

async function cloudAccess(sa:ServiceAccount):Promise<string>{
  if(access&&access.until>Date.now())return access.token;
  const keyText=sa.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,"");
  const keyBytes=Uint8Array.from(atob(keyText),s=>s.charCodeAt(0));
  const key=await crypto.subtle.importKey("pkcs8",keyBytes,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["sign"]);
  const now=Math.floor(Date.now()/1000);
  const claim={iss:sa.client_email,scope:"https://www.googleapis.com/auth/cloud-platform",aud:"https://oauth2.googleapis.com/token",iat:now,exp:now+900};
  const signing=base64url(utf8.encode(JSON.stringify({alg:"RS256",typ:"JWT"})))+"."+base64url(utf8.encode(JSON.stringify(claim)));
  const proof=base64url(new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,utf8.encode(signing))));
  const response=await fetch("https://oauth2.googleapis.com/token",{
    method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},signal:AbortSignal.timeout(5000),
    body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion:signing+"."+proof}),
  });
  const auth=await response.json().catch(()=>null);
  if(!response.ok||typeof auth?.access_token!=="string")throw Error("Voice provider authorization failed.");
  access={token:auth.access_token,until:Date.now()+Math.max(1,Math.min(840,Number(auth.expires_in)-60))*1000};
  return access.token;
}

async function synthesize(sa:ServiceAccount,nickname:string):Promise<string>{
  const token=await cloudAccess(sa);
  const response=await fetch("https://texttospeech.googleapis.com/v1/text:synthesize",{
    method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token,"x-goog-user-project":sa.project_id},
    signal:AbortSignal.timeout(9000),body:JSON.stringify(cloudLedaNameRequest(nickname)),
  });
  if(!response.ok)throw Error("Voice provider unavailable.");
  const {audioContent}=await response.json();
  if(!validNameVoiceAudio(audioContent))throw Error("Invalid voice result.");
  return audioContent;
}
function provider():ServiceAccount|null{
  // Do not set approval until the exact product/model/account is confirmed for a child-directed application.
  if(Deno.env.get("STUDYQUEST_CLOUD_LEDA_CHILD_USE_APPROVED")!=="true")return null;
  try{
    const value=JSON.parse(Deno.env.get("STUDYQUEST_CLOUD_LEDA_SERVICE_ACCOUNT_JSON")||"");
    return typeof value?.client_email==="string"&&typeof value?.private_key==="string"&&
      /^[a-z][a-z0-9-]{4,50}$/.test(value?.project_id)?value:null;
  }catch{return null;}
}

Deno.serve(async request=>{
  if(request.method!=="POST")return reply({status:"unavailable"},405);
  const sa=provider();
  if(!sa)return reply({status:"disabled"});
  const raw=await request.text();
  if(raw.length>1400)return blocked();
  let req:any;
  try{req=JSON.parse(raw);}catch{return blocked();}
  if(!req||typeof req.student_id!=="string"||!idPattern.test(req.student_id)||!["prepare","get"].includes(req.mode))return blocked();
  if(Object.keys(req).some(key=>!["student_id","mode","child_session_token"].includes(key)))return blocked();

  const id=req.student_id;
  try{
    const client=createClientFromRequest(request),db=client.asServiceRole.entities;
    let guardianId="";
    if(req.child_session_token!==undefined){
      if(req.mode!=="get"||typeof req.child_session_token!=="string"||req.child_session_token.length>1024)return blocked();
      const token=await verifyChildSessionToken(req.child_session_token);
      if(token?.role!=="student"||token.sub!==id)return blocked();
    }else{
      const actor=await client.auth.me().catch(()=>null);
      if(!actor?.id)return blocked();
      if(req.mode==="prepare"||actor.id!==id){
        const guardian=await db.User.get(actor.id).catch(()=>null);
        if(guardian?.id!==actor.id||guardian.app_role!=="parent"||guardian.is_child_account===true)return blocked();
        guardianId=actor.id;
        const relations=await db.ParentChildRelationship.filter({parent_id:guardianId,child_id:id,status:"active"});
        if(!guardianLinkActive(relations,guardianId,id))return blocked();
      }
    }
    const pupil=await db.User.get(id).catch(()=>null);
    if(!activeNameVoiceStudent(pupil,id))return blocked();
    const nickname=validatedSpokenNickname(pupil.nickname);
    const existing=async()=>(await db.StudentNameVoice.filter({student_id:id},"-updated_date",3)).find((row:any)=>row.student_id===id);
    if(!nickname){
      if(req.mode==="prepare"){
        const old=await existing();
        if(old?.id)await db.StudentNameVoice.delete(old.id);
      }
      return reply({status:"unavailable"});
    }
    const digest=await nameVoiceDigest(id,nickname);
    const row=await existing();
    const audio=row?.nickname_digest===digest&&validNameVoiceAudio(row.audio_b64)?row.audio_b64:null;
    if(audio)return reply(req.mode==="get"?{status:"ready",voice:"Leda",mime:"audio/wav",audio_b64:audio}:{status:"ready"});
    if(req.mode==="get")return reply({status:"missing"});
    if(row?.nickname_digest===digest&&Number(row?.retry_after||0)>Date.now())return reply({status:"pending"});
    if(pending.has(id))return reply({status:"pending"});
    const create=async()=>{
      // Reuse a record on rename, invalidate its old pronunciation before generation.
      const patch={student_id:id,nickname_digest:digest,audio_b64:"",retry_after:Date.now()+60_000};
      if(row?.id){
        // Distributed claim on an existing slot; a pending attempt may have won while reading.
        const claimed=await db.StudentNameVoice.updateMany({id:row.id,student_id:id,nickname_digest:row.nickname_digest,retry_after:row.retry_after??0},{$set:patch});
        if(claimed?.success!==true||claimed.updated!==1)return {status:"pending"};
      }
      const target=row?.id?row:await db.StudentNameVoice.create(patch);
      if(!target?.id)throw Error("Private voice record not available.");
      const [current,links]=await Promise.all([db.User.get(id),db.ParentChildRelationship.filter({parent_id:guardianId,child_id:id,status:"active"})]);
      if(!activeNameVoiceStudent(current,id)||validatedSpokenNickname(current.nickname)!==nickname||!guardianLinkActive(links,guardianId,id))return {status:"missing"};
      const generated=await synthesize(sa,nickname);
      const after=await db.User.get(id);
      if(!activeNameVoiceStudent(after,id)||validatedSpokenNickname(after.nickname)!==nickname)return {status:"missing"};
      const stored=await db.StudentNameVoice.updateMany({id:target.id,student_id:id,nickname_digest:digest,retry_after:patch.retry_after},{$set:{audio_b64:generated,retry_after:0}});
      return {status:stored?.success===true&&stored.updated===1?"ready":"pending"};
    };
    const task=create();
    pending.set(id,task);
    try{return reply(await task);}finally{if(pending.get(id)===task)pending.delete(id);}
  }catch{return reply({status:"unavailable"},503);}
});
