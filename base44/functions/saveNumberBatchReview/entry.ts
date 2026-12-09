import {createClientFromRequest} from "npm:@base44/sdk@0.8.40";
import {requireRole} from "../../shared/authGuard.ts";
import drafts from "../../shared/numberBatchReviewedSeed.mjs";
import {makeNumberTask,validNumberReview} from "../../shared/numberBatchReview.mjs";
const TEST_TOPIC="6b151e90e37d81c8912552ee";
Deno.serve(async req=>{
 if(req.method!=="POST")return Response.json({success:false},{status:405});
 const client=createClientFromRequest(req);
 const auth=await requireRole(client,["admin"]);
 if(auth.errorResponse)return auth.errorResponse;
 const input=await req.json().catch(()=>null);
 if(!input||!["reopen","save"].includes(input.mode)||!validNumberReview(drafts))return Response.json({success:false,error:"Pakej tidak sah"},{status:422});
 const db=client.asServiceRole.entities;
 const topic=await db.Topic.get(TEST_TOPIC).catch(()=>null);
 if(!topic||topic.id!==TEST_TOPIC||topic.name!=="Nombor hingga 100"||topic.form_level!=="Tahun 1")return Response.json({success:false,error:"Fungsi ini hanya untuk Test Data Tahun 1."},{status:403});
 const out=[];
 for(const [key,l] of Object.entries(drafts)){
  const lessons=await db.Lesson.filter({topic_id:TEST_TOPIC,topic_name:l.name,sp_code:l.sp});
  if(lessons.length>1||lessons.some(row=>row.content_status!=="draft"||row.published_version_id)){
   out.push({key,status:"existing_needs_review"});continue;
  }
  let lesson=lessons[0];
  if(!lesson&&input.mode==="save")lesson=await db.Lesson.create({topic_id:TEST_TOPIC,subject_name:"Matematik",topic_name:l.name,sp_code:l.sp,content_status:"draft",version:1});
  if(!lesson){out.push({key,status:"not_saved"});continue;}
  const versions=await db.LessonVersion.filter({lesson_id:lesson.id});
  const marker="number-100-batch-ai-reviewed-v1:"+key;
  let version=versions.find(v=>v.quality_feedback===marker&&v.status==="draft"&&!v.published_at);
  if(!version&&versions.length){out.push({key,status:"existing_needs_review"});continue;}
  const tasks=l.items.map((x,i)=>({...makeNumberTask(key,x,i),data:x,round:i<5?"core":"optional"}));
  const blocks=[
   ["STORY_HOOK","INDUCTION",{title:l.missionTitle,text:l.call,illustration_key:key,source:"base44-ai-reviewed",voice_status:"script_pending"}],
   ["LEARNING_OBJECTIVE","INDUCTION",{text:l.objective}],
   ...l.explore.map(e=>["CONCEPT_CPA","CONCEPT",e]),
   ["INTERACTIVE_PRACTICE","WORKED_EXAMPLE",{instruction:l.try}],
   ["KEY_TAKEAWAY","REFLECTION",{text:l.remember}],
   ["KNOWLEDGE_CHECK","WORKED_EXAMPLE",{questions:tasks,core:5,assessment:false}],
   ["MISSION_COMPLETE","REFLECTION",{text:l.finish,objective:l.objective}]];
  if(!version&&input.mode==="save"){
   version=await db.LessonVersion.create({lesson_id:lesson.id,version_number:1,sp_code:l.sp,sk_code:l.sp.split(".").slice(0,2).join("."),year_level:"Tahun 1",education_stage:"PRIMARY",curriculum_type:"KSSR_SEMAKAN",status:"draft",review_status:"draft",preview_status:"NOT_VIEWED",quality_feedback:marker});
  }
  if(!version){out.push({key,status:"not_saved"});continue;}
  let [rows,bank]=await Promise.all([db.LessonBlock.filter({lesson_version_id:version.id}),db.QuestionBank.filter({lesson_version_id:version.id})]);
  if(input.mode==="save"&&rows.length===0){
   await db.LessonBlock.bulkCreate(blocks.map(([block_type,pedagogical_phase,payload],i)=>({lesson_version_id:version.id,order_number:i+1,block_type,pedagogical_phase,payload,status:"draft",sp_code:l.sp,title:block_type})));
  }
  if(input.mode==="save"&&bank.length===0)await db.QuestionBank.bulkCreate(tasks.map((t,i)=>({lesson_id:lesson.id,lesson_version_id:version.id,question_id:version.id+"-"+i,question:t.cue?t.stem+" "+t.cue:t.stem,correct_answer:t.answer,options_json:JSON.stringify(t.choices||[]),question_type:t.choices?"mcq":"short_answer",difficulty:"easy",created_source:"ai_generated",hint:t.hint,status:"draft"})));
  [rows,bank]=await Promise.all([db.LessonBlock.filter({lesson_version_id:version.id}),db.QuestionBank.filter({lesson_version_id:version.id})]);
  const valid=rows.length===blocks.length&&rows.every(r=>r.status==="draft"&&r.block_type===blocks[r.order_number-1]?.[0])&&bank.length===10&&tasks.every((t,i)=>bank.some(q=>q.question_id===version.id+"-"+i&&q.correct_answer===t.answer&&q.status==="draft"));
  out.push({key,version:version.id,cards:rows.length,questions:bank.length,status:valid?"verified_draft":"check_required"});
 }
 return Response.json({success:true,mode:input.mode,notes:out,audioGenerated:false,published:false});
});