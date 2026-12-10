import {base44} from "@/api/base44Client";
import {getChildSessionToken} from "@/lib/childSessionToken";

export async function requestZeroJourney(version, mode, payload = {}) {
  const token=getChildSessionToken();
  if(!token) throw new Error("Masuk semula dengan PIN murid untuk menyimpan kemajuan.");
  const {data}=await base44.functions.invoke("completeKenaliSifarPractice",{
    ...payload, mode, child_session_token:token, lesson_version_id:version,
  });
  if(data?.success!==true) throw new Error(data?.error || "Kemajuan belum disimpan.");
  return data;
}
