import {KW_REQUIRED_CLIPS} from "./kenaliWaktuAudit.mjs";

const appAudio=uri=>typeof uri==="string"&&/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/[a-zA-Z0-9._-]+\.(?:audio|wav)$/u.test(uri);

export function kenaliWaktuTransferTake(question,take){
 if(question?.assessed_visual?.kind!=="kenali-waktu-transfer-v1"||!take||take.voice!=="Leda"||take.model!=="gemini_3_8_flash_tts")return null;
 const options=question.options ?? [];
 const input=[question.stem+" Sentuh satu jawapan.",...options.map(x=>x+".")].join("\n\n");
 if(take.input!==input||!appAudio(take.url)||!appAudio(take.feedback?.url)||take.feedback?.input!=="Betul! "+question.explanation||!Number.isFinite(take.duration))return null;
 if(options.length<2||!Array.isArray(take.windows)||take.windows.length!==options.length||take.windows.some(([a,b],i)=>!Number.isFinite(a)||!Number.isFinite(b)||a<0||a>=b||b>take.duration||(i>0&&a<take.windows[i-1][1])))return null;
 return take;
}

export function kenaliWaktuAudioGaps(questions,media){
 const rows=Array.isArray(questions)?questions:[];
 const transferred=rows.map((q,i)=>q.assessed_visual?.kind==="kenali-waktu-transfer-v1"?i:-1).filter(i=>i>=0);
 const changed=new Set(transferred);
 const required=KW_REQUIRED_CLIPS.filter(k=>(changed.size||!/^soalan-\d+-(?:stem|pilihan-\d+)$/u.test(k))&&!changed.has(Number(/^(?:betul|soalan)-(\d+)(?:-|$)/u.exec(k)?.[1])));
 return [...required.filter(k=>!appAudio(media?.clips?.[k])),
   ...transferred.filter(i=>!kenaliWaktuTransferTake(rows[i],media?.transferTakes?.["soalan-"+i])).map(i=>"soalan-"+i+"-rakaman-induk")];
}
