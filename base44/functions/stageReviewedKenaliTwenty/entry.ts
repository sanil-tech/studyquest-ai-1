import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { requireRole } from "../../shared/authGuard.ts";
import { TWENTY_NAME, readTwentyJourney } from "../../shared/kenaliTwentyLearning.mjs";
import { twentyAudioPlan, twentyAsset } from "../../shared/kenaliTwentyAudio.mjs";
const topicId = "6a67751abb108f8219842e83";
const source = "6b1785feeb9626a5e521f752";
Deno.serve(async (req) => {
  if (req.method !== "POST") return Response.json({error:"POST only"}, {status:405});
  const client=createClientFromRequest(req);
  const auth=await requireRole(client,["admin"]);
  if(auth.errorResponse) return auth.errorResponse;
  const body=await req.json().catch(()=>null);
  if(body?.source!==source || !Array.isArray(body.blocks) || body.blocks.length!==8 || JSON.stringify(body.blocks).length>70000) {
    return Response.json({error:"Pakej bukan draf semakan yang ditetapkan."},{status:422});
  }
  const blocks=body.blocks.map((b:any)=>({block_type:b.block_type,title:String(b.title||b.block_type).slice(0,160),order_number:b.order_number,payload:b.payload,status:"draft"}));
  blocks.sort((a:any,b:any)=>a.order_number-b.order_number);
  if(blocks.some((b:any,i:number)=>b.order_number!==i+1)) return Response.json({error:"Susunan blok tidak sah."},{status:422});
  const qs=blocks.find((b:any)=>b.block_type==="KNOWLEDGE_CHECK")?.payload?.questions;
  if(!Array.isArray(qs)||qs.length!==10) return Response.json({error:"Soalan tidak lengkap."},{status:422});
  const bank=qs.map((q:any,i:number)=>({
    question_id:"kenali-twenty-"+source+"-"+(i+1), question:q.stem, options_json:JSON.stringify(q.options),
    correct_answer:String.fromCharCode(65+q.correct_index), explanation:q.explanation || q.hint, hint:q.hint,
    difficulty:i<5?"easy":"medium", question_type:"mcq", status:"draft", standard_pembelajaran:"1.2.1",
    topic_id:topicId, created_source:"ai_generated",
  }));
  if (!readTwentyJourney(blocks)) return Response.json({error:"Draf tidak sepadan."},{status:422});
  const plan=await twentyAudioPlan(blocks), manifest=blocks[0].payload.suku_audio;
  if(!plan || Object.keys(plan).length!==66 || Object.entries(plan).some(([k,h])=>!twentyAsset(manifest?.[k],h))) {
    return Response.json({error:"66 klip Leda yang sepadan diperlukan."},{status:422});
  }
  const db=client.asServiceRole.entities;
  const topic=await db.Topic.get(topicId).catch(()=>null);
  if(!topic) return Response.json({error:"Tukar kepada Production Data untuk topik live yang tepat."},{status:422});
  if (topic.name!=="Nombor hingga 100" || !["1","Tahun 1"].includes(String(topic.form_level))) return Response.json({error:"Identiti topik tidak sepadan"},{status:422});
  const existing=await db.Lesson.filter({topic_id:topicId,topic_name:TWENTY_NAME});
  if(existing.length) return Response.json({error:"Rekod topik sudah wujud; tiada salinan tambahan dibuat."},{status:409});
  if(body.prepare!==true) return Response.json({valid:true,blocks:blocks.length,questions:bank.length,clips:66,willPublish:false});
  const lesson=await db.Lesson.create({topic_id:topicId,subject_name:"Matematik",topic_name:TWENTY_NAME,sp_code:"1.2.1",content_status:"draft",version:1});
  const v=await db.LessonVersion.create({lesson_id:lesson.id,version_number:1,status:"draft",year_level:"Tahun 1",education_stage:"PRIMARY",curriculum_type:"KSSR_SEMAKAN",sp_code:"1.2.1",sk_code:"1.2",quality_score:95,review_status:"draft",preview_status:"NOT_VIEWED",content_completion_percentage:100});
  await db.LessonBlock.bulkCreate(blocks.map((b:any)=>({...b,lesson_version_id:v.id,sp_code:"1.2.1"})));
  await db.QuestionBank.bulkCreate(bank.map((q:any)=>({...q,lesson_id:lesson.id,lesson_version_id:v.id})));
  const [savedBlocks,savedBank]=await Promise.all([db.LessonBlock.filter({lesson_version_id:v.id}),db.QuestionBank.filter({lesson_version_id:v.id})]);
  if (!readTwentyJourney(savedBlocks.sort((a:any,b:any)=>a.order_number-b.order_number)) || savedBank.length!==10) return Response.json({error:"Simpanan tidak lengkap",versionId:v.id},{status:503});
  return Response.json({success:true,lessonId:lesson.id,versionId:v.id,blocks:savedBlocks.length,questions:savedBank.length,clips:66,published:false});
});

