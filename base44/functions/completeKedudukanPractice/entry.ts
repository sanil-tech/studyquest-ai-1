import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {verifyChildSessionToken} from "../../shared/authGuard.ts";
import {kedudukanProgress} from "../../shared/kp2027KedudukanProgress.mjs";
const reply=(body:unknown,status:number)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-StudyQuest-Revision":"kedudukan-s324"}});
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({success:false},405);
 try{
  const raw=await req.text();if(raw.length>4500)return reply({success:false},413);
  const input=JSON.parse(raw);
  if((Deno.env.get("CHILD_SESSION_SECRET")?.trim().length??0)<32)return reply({success:false,error:"Sesi murid belum tersedia."},503);
  if(typeof input?.child_session_token!=="string"||input.child_session_token.length>1024)return reply({success:false},401);
  const session=await verifyChildSessionToken(input.child_session_token);
  if(!session||session.role!=="student"||typeof session.sub!=="string"||!/^[a-z0-9_-]{1,80}$/i.test(session.sub))return reply({success:false,error:"Sahkan sesi murid."},401);
  const result=await kedudukanProgress(createClientFromRequest(req).asServiceRole.entities,session.sub,input);
  return reply(result.body,result.status);
 }catch{return reply({success:false,error:"Kemajuan belum dapat disahkan. Cuba lagi."},503);}
});
