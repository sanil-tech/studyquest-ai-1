import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {bentukProgressRoomId} from "../../shared/bentukFirstProgress.mjs";
import {requireRole} from "../../shared/authGuard.ts";
import {bentukReleaseEnvironment,bentukReleaseOpen} from "../../shared/bentuk3dReleaseAuthority.mjs";
Deno.serve(async req=>{
  const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
  if(req.method!=="POST")return json({stage:"method"},405);
  try{
    const c=createClientFromRequest(req);
    const {user,errorResponse}=await requireRole(c,["admin"]);
    if(errorResponse)return errorResponse;
    if(!user?.id||req.headers.get("X-Data-Env")!=="dev")return json({stage:"test-header"},409);
    const input=await req.json();
    if(input?.confirm!=="identity-read-only")return json({stage:"confirmation"},422);
    const e=await bentukReleaseEnvironment(c.asServiceRole.entities);
    if(!bentukReleaseOpen(e)||e.mode!=="test"||e.anchor.id!=="6b1e0226738336d3a97a6083")return json({stage:"test-anchor"},409);
    try{
      const p={mode:"test",studentId:"6b1a31d3238548efccc56988",topicId:"6b23ec52689a2b216c5864b5",
        lessonId:"6b23ec52e8cc8e95bd2e3acf",versionId:"6b23ec538de1933ffc41bb02"};
      const roomId=bentukProgressRoomId(p);
      if(!roomId)return json({stage:"room-binding"},409);
      const v=await c.asServiceRole.actors.BentukFirstProgress(roomId).ensure(null);
      return json({stage:"actor",testAnchor:true,reachedServiceMethod:v?.status==="denied"});
    }catch(err:any){
      const status=Number(err?.status??err?.response?.status)||null;
      const fields=[err?.message,err?.data?.error,err?.data?.message,err?.response?.data?.error,err?.response?.data?.message,err?.response?.data];
      return json({stage:"actor",testAnchor:true,status,functionVersion:req.headers.get("Base44-Functions-Version")==="branch"?"branch":"main-or-default",serverOnly:fields.some(x=>typeof x==="string"&&x.includes("Server call only"))});
    }
  }catch{return json({stage:"preflight"},503);}
});