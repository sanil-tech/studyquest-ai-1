import {base44} from "@/api/base44Client";
import {getChildSessionToken} from "@/lib/childSessionToken";

// Saving the profile is independent of pronunciation availability.
export async function prepareStudentNameVoice(studentId){
  if(!studentId)return "missing";
  try{
    const r=await base44.functions.invoke("studentNameVoice",{mode:"prepare",student_id:studentId});
    return r?.data?.status??"unavailable";
  }catch{return "unavailable";}
}

// The caller owns the object URL and revokes it on lesson/profile change.
export async function fetchStudentNameVoice(studentId){
  if(!studentId)return null;
  try{
    const token=getChildSessionToken();
    const r=await base44.functions.invoke("studentNameVoice",{
      mode:"get",student_id:studentId,...(token?{child_session_token:token}:{}),
    });
    const data=r?.data;
    if(data?.status!=="ready"||data.voice!=="Leda"||data.mime!=="audio/wav"||
      typeof data.audio_b64!=="string"||data.audio_b64.length>240000)return null;
    const bytes=Uint8Array.from(atob(data.audio_b64),c=>c.charCodeAt(0));
    return new Blob([bytes],{type:"audio/wav"});
  }catch{return null;}
}
