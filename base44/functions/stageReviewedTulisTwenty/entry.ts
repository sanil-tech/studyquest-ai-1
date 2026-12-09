import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { requireRole } from "../../shared/authGuard.ts";
import { TULIS_LIVE_NAME,TULIS_LIVE_TOPIC,readTulisRows,completeTulisAudio,tulisBankRows } from "../../shared/tulisTwentyRelease.mjs";
const source="6b179513ddea3eb914b69fa6";
Deno.serve(async (req)=>{
  if(req.method!=="POST")return Response.json({error:"POST only"},{status:405});
  const client=createClientFromRequest(req);
  const auth=await requireRole(client,["admin"]);if(auth.errorResponse)return auth.errorResponse;
  const input=await req.json().catch(()=>null);
  if(input?.source!==source || !Array.isArray(input.blocks)||input.blocks.length!==8||JSON.stringify(input.blocks).length>70000)
    return Response.json({error:"Draf semakan tidak tepat."},{status:422});
  const lesson=readTulisRows(input.blocks);
  if(!lesson || !await completeTulisAudio(lesson))return Response.json({error:"8 blok dan 51 klip diperlukan."},{status:422});
  const db=client.asServiceRole.entities;
  const topic=await db.Topic.get(TULIS_LIVE_TOPIC).catch(()=>null);
  if(!topic||topic.name!=="Nombor hingga 100"||topic.form_level!=="Tahun 1")
    return Response.json({error:"Sahkan Production Data."},{status:422});
  const [exact,short]=await Promise.all([db.Lesson.filter({topic_id:topic.id,topic_name:TULIS_LIVE_NAME}),db.Lesson.filter({topic_id:topic.id,topic_name:"Tulis 11 hingga 20"})]);
  if(exact.length||short.length)return Response.json({error:"Rekod sedia ada; hentikan untuk semakan."},{status:409});
  if(input.prepare!==true)return Response.json({valid:true,blocks:8,questions:10,clips:51,willPublish:false});
  const row=await db.Lesson.create({topic_id:topic.id,subject_name:"Matematik",topic_name:TULIS_LIVE_NAME,sp_code:"1.3.1",content_status:"draft",version:1});
  const v=await db.LessonVersion.create({lesson_id:row.id,status:"draft",preview_status:"NOT_VIEWED",review_status:"draft",version_number:1,year_level:"Tahun 1",sk_code:"1.3",sp_code:"1.3.1",curriculum_type:"KSSR_SEMAKAN",education_stage:"PRIMARY"});
  const phase=["INDUCTION","INDUCTION","CONCEPT","WORKED_EXAMPLE","WORKED_EXAMPLE","REFLECTION","REFLECTION","REFLECTION"];
  await db.LessonBlock.bulkCreate(lesson.blocks.map((b:any,i:number)=>({lesson_version_id:v.id,order_number:i+1,block_type:b.block_type,title:b.block_type,status:"draft",sp_code:"1.3.1",pedagogical_phase:phase[i],payload:i===0?{...b.content,suku_audio:lesson.sukuAudio}:b.content})));
  await db.QuestionBank.bulkCreate(tulisBankRows(lesson,row.id,v.id));
  const [blocks,bank]=await Promise.all([db.LessonBlock.filter({lesson_version_id:v.id}),db.QuestionBank.filter({lesson_version_id:v.id})]);
  if(!await completeTulisAudio(readTulisRows(blocks))||bank.length!==10)
    return Response.json({error:"Simpanan draf tidak lengkap.",versionId:v.id},{status:503});
  return Response.json({success:true,lessonId:row.id,versionId:v.id,blocks:8,questions:10,clips:51,published:false});
});