import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {verifyChildSessionToken} from "../../shared/authGuard.ts";
import {studioCoreProofSigner,studioVerifiedProgressOperation} from "../../shared/studioVerifiedProgress.mjs";
const reply=(body:unknown,status:number)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-StudyQuest-Revision":"studio-reviewed-verified-v1"}});
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({success:false},405);
 try{
  const raw=await req.text();
  if(raw.length>2100)return reply({success:false},413);
  const input=JSON.parse(raw);
  if(!input||!["check","complete","bonus","read"].includes(input.mode))return reply({success:false},400);
  const token=input.child_session_token;
  if(typeof token!=="string"||!token||token.length>1024)return reply({success:false,error:"Sahkan sesi murid."},401);
  const secret=Deno.env.get("CHILD_SESSION_SECRET");
  if((secret?.trim().length??0)<32)return reply({success:false,error:"Sesi murid belum tersedia."},503);
  const session=await verifyChildSessionToken(token);
  if(!session||session.role!=="student"||typeof session.sub!=="string"||!/^[a-z0-9_-]{1,80}$/i.test(session.sub))
   return reply({success:false,error:"Sahkan sesi murid."},401);
  const proof=await studioCoreProofSigner(secret);
  const result=await studioVerifiedProgressOperation(createClientFromRequest(req).asServiceRole.entities,session.sub,input,proof);
  return reply(result.body,result.status);
 }catch{
  return reply({success:false,error:"Kemajuan belum dapat disahkan. Cuba lagi."},503);
 }
});
// Verified Studio: stage and settle only the exact checked release.
