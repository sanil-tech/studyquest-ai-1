import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {verifyChildSessionToken} from "../../shared/authGuard.ts";
import {wangProgressOperation} from "../../shared/wangProgress.mjs";
const reply=(body:unknown,status:number)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-StudyQuest-Revision":"wang-checkpoint-r2"}});
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({success:false},405);
 let operation="unknown";
 try {
  const raw=await req.text();if(raw.length>1800)return reply({success:false},413);
  const input=JSON.parse(raw);
  if(!input||!["catalog","save","complete","bonus"].includes(input.mode))return reply({success:false},400);
  operation=input.mode;
  if(typeof input.child_session_token!=="string"||!input.child_session_token||input.child_session_token.length>1024)return reply({success:false,error:"Sahkan sesi murid."},401);
  if((Deno.env.get("CHILD_SESSION_SECRET")?.trim().length??0)<32)return reply({success:false,error:"Sesi murid belum tersedia."},503);
  const session=await verifyChildSessionToken(input.child_session_token);
  if(!session||session.role!=="student"||typeof session.sub!=="string"||!/^[a-z0-9_-]{1,80}$/i.test(session.sub))return reply({success:false,error:"Sahkan sesi murid."},401);
  const db=createClientFromRequest(req).asServiceRole.entities;
  const result=await wangProgressOperation(db,session.sub,input);
  return reply(result.body,result.status);
 }catch(error){
  const failure=error as { status?: number; response?: {status?: number} } | null;
  const upstream=Number(failure?.response?.status??failure?.status??0);
  console.warn("wang_progress_failure",JSON.stringify({operation,upstream:Number.isInteger(upstream)&&upstream>=100&&upstream<=599?upstream:null}));
  return reply({success:false,error:operation==="save"?"Hentian ini belum disahkan. Tekan butang yang sama untuk cuba lagi.":"Rekod belum dapat disimpan. Cuba lagi."},503);
 }
});
