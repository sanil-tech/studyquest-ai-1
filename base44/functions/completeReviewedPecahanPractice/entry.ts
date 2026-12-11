import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {verifyChildSessionToken} from "../../shared/authGuard.ts";
import {pecahanProgressOperation} from "../../shared/pecahanProgress.mjs";

const reply=(body:unknown,status:number)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
Deno.serve(async req=>{
 if(req.method!=="POST")return reply({success:false},405);
 try {
  const raw=await req.text();if(raw.length>1800)return reply({success:false},413);
  let input:any;
  try{input=JSON.parse(raw);}catch{return reply({success:false},400);}
  if(!input||!["catalog","save","complete","bonus"].includes(input.mode))return reply({success:false},400);
  if(typeof input.child_session_token!=="string"||!input.child_session_token||input.child_session_token.length>1024)
   return reply({success:false,error:"Sahkan sesi murid."},401);
  if((Deno.env.get("CHILD_SESSION_SECRET")?.trim().length??0)<32)return reply({success:false,error:"Sesi murid belum tersedia."},503);
  const session=await verifyChildSessionToken(input.child_session_token);
  if(!session||session.role!=="student"||typeof session.sub!=="string"||!/^[a-z0-9_-]{1,80}$/i.test(session.sub))
   return reply({success:false,error:"Sahkan sesi murid."},401);
  const db=createClientFromRequest(req).asServiceRole.entities;
  const replyData=await pecahanProgressOperation(db,session.sub,input);
  return reply(replyData.body,replyData.status);
 }catch{
  return reply({success:false,error:"Rekod belum dapat disimpan. Cuba lagi."},503);
 }
});
