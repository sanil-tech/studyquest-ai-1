import {access, mkdir, readFile, rename, writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import {resolve,join} from "node:path";
import {PECAHAN_LEDA_PROFILE,pecahanLedaPlan} from "../src/data/kssr/pecahanLedaPlan.mjs";

// Standalone editorial batch; it is never invoked by the child-facing application.
const args=process.argv.slice(2);
const out=resolve(process.env.PECAHAN_LEDA_OUT||"./pecahan-leda-draf");
const sample=args.includes("--sample");
const selected=sample?pecahanLedaPlan.filter(r=>["opening","closing","teroka-1-2","teroka-1-3"].includes(r.slot)):pecahanLedaPlan;
const hash=text=>createHash("sha256").update([PECAHAN_LEDA_PROFILE.version,PECAHAN_LEDA_PROFILE.locale,PECAHAN_LEDA_PROFILE.voice,PECAHAN_LEDA_PROFILE.style,text].join("\n")).digest("hex");
const plan=selected.map(row=>({...row,hash:hash(row.script),file:hash(row.script)+".wav"}));
const distinct=[...new Map(plan.map(x=>[x.hash,x])).values()];
const report={profile:PECAHAN_LEDA_PROFILE,model:"gemini-3.1-flash-tts-preview",totalSlots:plan.length,distinctClips:distinct.length,clips:plan};
if(!args.includes("--generate")){
 console.log(JSON.stringify(report,null,2));
 process.exit(0);
}
const project=process.env.GOOGLE_CLOUD_PROJECT??"";
if(!/^[a-z][a-z0-9-]{4,50}$/.test(project))throw Error("Tiada projek Google Cloud Text-to-Speech yang disahkan.");
function credential(){
 const args=["auth","application-default","print-access-token","--quiet"];
 const result=spawnSync("gcloud",args,{encoding:"utf8",timeout:18000});
 const token=result.status===0?result.stdout.trim():"";
 if(!token||/\s/.test(token))throw Error("Tiada kelayakan Google Cloud Text-to-Speech.");
 return token;
}
let token=credential();
await mkdir(out,{recursive:true});
const validWav=b=>b.length>60&&b.toString("ascii",0,4)==="RIFF"&&b.toString("ascii",8,12)==="WAVE";
async function existing(file){
 try{return validWav(await readFile(file));}catch{return false;}
}
let rendered=0,reused=0;
for(const row of distinct){
 const file=join(out,row.file);
 if(await existing(file)){reused++;continue;}
 let audio;
 for(let i=0;i<4;i++){
  const response=await fetch("https://texttospeech.googleapis.com/v1/text:synthesize",{
   method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json","x-goog-user-project":project},
   body:JSON.stringify({input:{text:row.script,prompt:PECAHAN_LEDA_PROFILE.style},voice:{languageCode:"ms-MY",name:"Leda",modelName:report.model},audioConfig:{audioEncoding:"LINEAR16",sampleRateHertz:24000}}),
   signal:AbortSignal.timeout(30000),
  });
  if(response.status===401&&i===0){token=credential();continue;}
  if(response.status===429||response.status>=500){
   if(i===3)throw Error("Penjanaan tersangkut (HTTP "+response.status+"). Klip yang sudah disahkan dikekalkan.");
   const wait=Math.max(3000,Math.min(30000,1000*(Number(response.headers.get("Retry-After"))||3*(i+1))));
   await new Promise(r=>setTimeout(r,wait));continue;
  }
  if(!response.ok)throw Error("Google Cloud Text-to-Speech menolak permintaan (HTTP "+response.status+").");
  const payload=await response.json();
  audio=Buffer.from(payload.audioContent||"","base64");
  if(!validWav(audio))throw Error("Fail audio Leda tidak sah.");
  break;
 }
 if(!audio)throw Error("Tiada fail audio diterima.");
 await writeFile(file+".tmp",audio);
 await rename(file+".tmp",file);
 rendered++;
 console.log("Leda: "+(rendered+reused)+" / "+distinct.length);
}
for(const row of distinct)if(!await existing(join(out,row.file)))throw Error("Set audio tidak lengkap.");
await writeFile(join(out,"manifest.json"),JSON.stringify(report,null,2)+"\n");
console.log({rendered,reused,totalSlots:plan.length,distinctClips:distinct.length});
