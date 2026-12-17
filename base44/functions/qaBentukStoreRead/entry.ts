import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {requireRole} from "../../shared/authGuard.ts";
import {bentukReleaseEnvironment,bentukReleaseOpen} from "../../shared/bentuk3dReleaseAuthority.mjs";
import {isolateBentukProgress} from "../../shared/bentukIsolatedProgress.mjs";
Deno.serve(async req=>{
 const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
 let stage="authorization";
 try{
  if(req.method!=="POST")return reply({stage},405);
  const c=createClientFromRequest(req);
  const auth=await requireRole(c,["admin"]);
  if(auth.errorResponse)return auth.errorResponse;
  if(req.headers.get("X-Data-Env")!=="dev")return reply({stage:"test-header"},409);
  const b=await req.json();
  if(b?.confirm!=="shadow-read-only")return reply({stage:"confirmation"},422);
  const db=c.asServiceRole.entities,e=await bentukReleaseEnvironment(db);
  if(!bentukReleaseOpen(e)||e.mode!=="test"||e.anchor.id!=="6b1e0226738336d3a97a6083")return reply({stage:"test-anchor"},409);
  const scope={studentId:"6b1a33b9f2b0ef04d316906d",lessonId:"6b23ec52e8cc8e95bd2e3acf",versionId:"6b23ec538de1933ffc41bb02"};
  const filter={student_id:scope.studentId,lesson_id:scope.lessonId};
  stage="isolated-store";
  const legacy=await db.LessonProgress.filter(filter,undefined,2);
  const local=isolateBentukProgress(db,scope);
  const rows=await local.LessonProgress.filter(filter,undefined,2);
  return reply({stage,testAnchor:true,canonicalRows:rows.length,genericRows:legacy.length,genericNotUsed:rows.length===0&&legacy.length===1});
 }catch(e:any){return reply({stage,status:Number(e?.status??e?.response?.status)||null},503);}
});