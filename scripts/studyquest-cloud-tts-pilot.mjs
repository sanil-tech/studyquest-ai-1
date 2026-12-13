import {writeFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {READ_SCRIPTS} from "../src/data/kssr/sebutTulisWaktuDraft.mjs";

// Offline authoring pilot only. No route or credential is shipped to pupil clients.
export const PILOT_SLOT="teroka-1-2";
export const PILOT_PROJECT="studyquest-audio";
export const PILOT_URL="https://texttospeech.googleapis.com/v1beta1/text:synthesize";
const prompt="Baca dalam Bahasa Melayu baku Malaysia. Suara Suku Penyu mesra, ceria dan lembut seperti guru yang menemani murid Tahun Satu. Sebut setiap perkataan dengan jelas, pada tempo sederhana perlahan. Berhenti seketika antara ayat. Tiada muzik.";

export function pilotRequest(){
 return {input:{text:READ_SCRIPTS[PILOT_SLOT],prompt},voice:{languageCode:"ms-MY",name:"Leda",modelName:"gemini-3.1-flash-tts-preview"},audioConfig:{audioEncoding:"LINEAR16"}};
}

export async function renderPilot({accessToken,project=PILOT_PROJECT,fetcher=fetch}={}){
 if(project!==PILOT_PROJECT)throw Error("Projek ujian mestilah StudyQuest Audio.");
 if(typeof accessToken!=="string"||!accessToken.trim())throw Error("Akses Google Cloud belum dikonfigurasi.");
 const response=await fetcher(PILOT_URL,{method:"POST",headers:{Authorization:"Bearer "+accessToken.trim(),"x-goog-user-project":PILOT_PROJECT,"Content-Type":"application/json"},body:JSON.stringify(pilotRequest()),signal:AbortSignal.timeout(45000)});
 if(!response.ok)throw Error("Google Cloud Text-to-Speech: HTTP "+response.status+".");
 const body=await response.json();
 const wav=Buffer.from(typeof body.audioContent==="string"?body.audioContent:"","base64");
 if(wav.length<=44||wav.toString("ascii",0,4)!=="RIFF"||wav.toString("ascii",8,12)!=="WAVE")throw Error("Klip WAV Google Cloud tidak sah.");
 return wav;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try {
  const wav=await renderPilot({accessToken:process.env.GOOGLE_CLOUD_ACCESS_TOKEN});
  const file=process.argv[2]||"studyquest-leda-pilot.wav";
  await writeFile(file,wav,{flag:"wx"});
  console.log("Sampel WAV disimpan:",file,wav.length,"bait");
 }catch(error){console.error(error.message);process.exitCode=1;}
}
