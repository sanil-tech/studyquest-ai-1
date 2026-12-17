import {readFileSync} from "node:fs";
import {buildBentukStudioSpec} from "../../src/data/kssr/bentukReviewedStudioSpec.mjs";
import {studioAudioUrl,studioDigest} from "../../base44/shared/studioVerifiedContracts.mjs";

export const SOURCE="8f79f66b3f16aa4b9f3083f71d5b621e32f892e8";
const ALT=["Dadu","Kotak kasut","Tin","Bola","Model dari sudut bawah","Topi pesta","Batang kapur","Manik","Dadu yang sama dari dua sudut","Kotak pensel, bola dan tin"];
const seed=JSON.parse(readFileSync(new URL("./bentuk-3d-approved-seed.json",import.meta.url),"utf8"));
export async function buildBentukReleaseCandidate(){
 if(seed.source!==SOURCE||seed.draft.id!=="kenali-bentuk-3d"||seed.draft.title!=="Bentuk 3D"||seed.draft.sp.join()!=="7.1.1")throw Error("Sumber Bentuk 3D bukan versi yang diluluskan.");
 const spec=buildBentukStudioSpec(seed.draft,seed.visual,seed.clips,seed.grouped);
 const {scripts,clips,groupedTakes,format,releaseReady,reference,...lessonMedia}=spec.story.sukuJourney;
 for(const take of Object.values(groupedTakes))if(!studioAudioUrl(take.url))throw Error("Rakaman berpandu bukan aset aplikasi.");
 if(!Object.values(clips).every(x=>studioAudioUrl(x)))throw Error("Klip bukan aset aplikasi.");
 const slots=new Set([...Object.keys(clips),...Object.entries(groupedTakes).flatMap(([p,t])=>[p.startsWith("soalan-")?p+"-stem":p,...t.windows.map((_,i)=>p+"-pilihan-"+i)])]);
 if(Object.keys(scripts).length!==111||slots.size!==111||!Object.keys(scripts).every(k=>slots.has(k)))throw Error("Padanan audio 111 slot diperlukan.");
 if(spec.questions.length!==10)throw Error("Lima soalan teras dan lima Bonus diperlukan.");
 // The approved explanation, answer audio and post-answer visual are only for the server-side answer verdict.
 const privateBank=spec.questions.map((q,i)=>({answer:q.correct_index,feedback:q.explanation,count:q.options.length,
  successAudio:clips["soalan-"+i+"-betul"],afterRows:q.visual?.feedbackRows??null}));
 const questions=spec.questions.map((q,i)=>{
  const {correct_index,explanation,...rest}=q;
  const {accessibleBrief,feedbackRows,...visual}=rest.visual;
  return {...rest,visual:{...visual,accessibleBrief:ALT[i]}};
 });
 const publicClips=Object.fromEntries(Object.entries(clips).filter(([k])=>!/^soalan-\d+-betul$/.test(k)));
 const publicMedia={...lessonMedia,format:"bentuk-3d-reviewed-v1",clips:publicClips,groupedTakes};
 const approved={mission:"kenali-bentuk-3d",chapter:7,sp:"7.1.1",island:"Pulau Bentuk",secret:"Pulau Tiga",source:SOURCE,media:publicMedia,questions};
 return {approved,privateBank,scriptCount:slots.size,packageHash:await studioDigest(approved),bankHash:await studioDigest(privateBank)};
}
if(new URL(import.meta.url).pathname===process.argv[1]){
 const {approved,privateBank,scriptCount,packageHash,bankHash}=await buildBentukReleaseCandidate();
 console.log(JSON.stringify({mission:approved.mission,source:approved.source,chapter:approved.chapter,sp:approved.sp,island:approved.island,
  secret:approved.secret,publicQuestions:approved.questions.length,serverOnlyAnswers:privateBank.length,scriptCount,packageHash,bankHash},null,2));
}
