import {createClientFromRequest} from "npm:@base44/sdk@0.8.64";
import {requireRole} from "../../shared/authGuard.ts";
import {READ_SCRIPTS} from "../../../src/data/kssr/sebutTulisWaktuDraft.mjs";

const slot="teroka-1-2";
const style="Gunakan Bahasa Melayu baku Malaysia, bukan Bahasa Indonesia. Suku Penyu ialah pembimbing ceria dan lembut. Baca dengan jelas, pada tempo sederhana perlahan. Jeda pendek antara ayat. Tanpa muzik.";

Deno.serve(async (req)=>{
 if(req.method!=="POST")return Response.json({error:"Kaedah tidak disokong."},{status:405});
 const base44=createClientFromRequest(req);
 const auth=await requireRole(base44,["admin"]);
 if(auth.errorResponse)return auth.errorResponse;
 try{
  const gw=(base44.asServiceRole as any).aiGateway?.connection?.();
  const base=String(gw?.baseURL||"").replace(/\/+$/,"");
  if(!base.startsWith("https://")||!gw?.token)return Response.json({error:"Integrasi Leda Base44 tidak tersedia."},{status:503});
  const speech=await fetch(base+"/audio/speech",{
   method:"POST",headers:{...gw.headers,Authorization:"Bearer "+gw.token,"Content-Type":"application/json"},
   body:JSON.stringify({model:"google/gemini-3.8-flash-tts",input:READ_SCRIPTS[slot],voice:"Leda",instructions:style,response_format:"wav"}),
   signal:AbortSignal.timeout(20000)
  });
  if(!speech.ok)return Response.json({error:"Base44 Leda HTTP "+speech.status+"."},{status:502});
  const bytes=new Uint8Array(await speech.arrayBuffer());
  const prefix=new TextDecoder().decode(bytes.slice(0,12));
  if(bytes.length<=44||!prefix.startsWith("RIFF")||prefix.slice(8,12)!=="WAVE")return Response.json({error:"Klip WAV tidak sah."},{status:502});
  const result=await base44.asServiceRole.integrations.Core.UploadFile({file:new File([bytes],"studyquest-sebut-waktu-leda-pilot.wav",{type:"audio/wav"})});
  if(!result?.file_url)return Response.json({error:"Klip belum dapat disimpan."},{status:502});
  return Response.json({clip:slot,url:result.file_url});
 }catch{
  return Response.json({error:"Penjanaan Leda tidak dapat diselesaikan."},{status:502});
 }
});
