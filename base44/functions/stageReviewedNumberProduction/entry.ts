import {createClientFromRequest} from "npm:@base44/sdk@0.8.40";
import {requireRole} from "../../shared/authGuard.ts";
import {stageProductionDrafts} from "../../shared/stageReviewedNumberProduction.mjs";
const active=new Set<string>();
Deno.serve(async req=>{
 if(req.method!=="POST")return Response.json({success:false},{status:405});
 const client=createClientFromRequest(req);
 const auth=await requireRole(client,["admin"]);
 if(auth.errorResponse)return auth.errorResponse;
 let mission="";
 try{
   const text=await req.text();
   if(text.length>410000)return Response.json({success:false,error:"Pakej terlalu besar."},{status:413});
   const input=JSON.parse(text);
   mission=typeof input?.mission==="string"?input.mission:"";
   if(!mission)return Response.json({success:false,error:"Pilih satu subtopik."},{status:400});
   if(active.has(mission)){mission="";return Response.json({success:false,error:"Pemindahan sedang berjalan."},{status:409});}
   active.add(mission);
   const drafts=await stageProductionDrafts(client.asServiceRole.entities,input.candidate,mission);
   return Response.json({success:true,drafts,published:false});
 }catch(error){
   return Response.json({success:false,error:error instanceof Error?error.message:"Draf tidak dapat dipindahkan."},{status:422});
 }finally{if(mission)active.delete(mission);}
});
