export const LEDA_NAME_VOICE_VERSION = "cloud-tts-leda-ms-MY-v1";

export function validatedSpokenNickname(value){
  if(typeof value!=="string")return "";
  const name=value.normalize("NFC").trim().replace(/ +/g," ");
  if(!name||Array.from(name).length>60||!/^[\p{L}\p{M}][\p{L}\p{M} .’'\-]*$/u.test(name))return "";
  return name;
}
export function activeNameVoiceStudent(user,id){
  return user?.id===id&&user?.app_role==="student"&&user.is_child_account===true&&
    !user.account_locked&&!["suspended","inactive","disabled","deleted"].includes(String(user.status||"").toLowerCase());
}
export function guardianLinkActive(relations,guardianId,childId){
  return Array.isArray(relations)&&relations.some(rel=>rel.parent_id===guardianId&&rel.child_id===childId&&rel.status==="active");
}
export function cloudLedaNameRequest(name){
  if(validatedSpokenNickname(name)!==name||!name)throw Error("Nama panggilan tidak tersedia.");
  return {
    input:{text:name,prompt:"Sebut nama panggilan ini sahaja, dengan lembut dan jelas dalam Bahasa Melayu Malaysia. Jangan tambah sebarang perkataan."},
    voice:{languageCode:"ms-MY",name:"Leda",modelName:"gemini-3.1-flash-tts-preview"},
    audioConfig:{audioEncoding:"LINEAR16",sampleRateHertz:24000}
  };
}
export function validNameVoiceAudio(value){
  if(typeof value!=="string"||value.length<100||value.length>240000||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))return false;
  try{
    const wav=atob(value);
    return wav.length>70&&wav.startsWith("RIFF")&&wav.slice(8,12)==="WAVE";
  }catch{return false;}
}
export async function nameVoiceDigest(childId,name){
  const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(LEDA_NAME_VOICE_VERSION+"|"+childId+"|"+name));
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,"0")).join("");
}
