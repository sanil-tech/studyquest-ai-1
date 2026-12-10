import {createClientFromRequest} from "npm:@base44/sdk@0.8.40";
import {requireRole} from "../../shared/authGuard.ts";
import {stageProductionDrafts} from "../../shared/stageReviewedNumberProduction.mjs";
let active=false;
Deno.serve(async req=>{
 if(req.method!=="POST")return Response.json({success:false},{status:405});
 const client=createClientFromRequest(req);
 const auth=await requireRole(client,["admin"]);
 if(auth.errorResponse)return auth.errorResponse;
 if(active)return Response.json({success:false,error:"Pemindahan sedang berjalan."},{status:409});
 active=true;
 try{
   const text=await req.text();
   if(text.length>410000)return Response.json({success:false,error:"Pakej terlalu besar."},{status:413});
   const drafts=await stageProductionDrafts(client.asServiceRole.entities,JSON.parse(text));
   return Response.json({success:true,drafts,published:false});
 }catch(error){
   return Response.json({success:false,error:error instanceof Error?error.message:"Draf tidak dapat dipindahkan."},{status:422});
 }finally{active=false;}
});
