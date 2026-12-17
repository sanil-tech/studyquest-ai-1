const prefixRe=/^(?:cuba-\d+-\d+|soalan-\d+)$/;
const publicWav=/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/[A-Za-z0-9_.-]+\.(?:wav|audio)$/;
export function dataTakeParts(prefix,scripts){
 if(!prefixRe.test(prefix))return null;
 const stem=prefix.startsWith("soalan-")?prefix+"-stem":prefix;
 const opts=Object.entries(scripts).filter(([k])=>k.startsWith(prefix+"-pilihan-"))
  .sort((a,b)=>Number(a[0].split("-").at(-1))-Number(b[0].split("-").at(-1)));
 if(typeof scripts[stem]!=="string"||opts.length<2||!opts.every(([s],i)=>s===prefix+"-pilihan-"+i))return null;
 return [scripts[stem],...opts.map(([,v])=>v)];
}
export function validateDataTakes(source,scripts,models=["gemini_2_5_flash_tts"]){
 return Object.fromEntries(Object.entries(source??{}).filter(([prefix,t])=>{
  const parts=dataTakeParts(prefix,scripts);
  return parts&&t&&models.includes(t.model)&&t.voice==="Leda"&&publicWav.test(t.url)
   && /^[a-f\d]{64}$/.test(t.sha256??"")&&Number.isFinite(t.duration)&&t.duration>1&&t.duration<=35
   && Array.isArray(t.parts)&&t.parts.length===parts.length&&parts.every((s,i)=>s===t.parts[i])
   && Array.isArray(t.windows)&&t.windows.length===parts.length-1&&t.windows.every((win,i)=>
    Array.isArray(win)&&win.length===4&&win.every(Number.isFinite)&&win[0]>=0&&win[0]<win[1]&&win[1]<win[2]&&win[2]<=win[3]&&win[3]<=t.duration&&(!i||t.windows[i-1][3]<=win[0]));
 }));
}
export function dataTakeFrame(take,seconds,suppressed=[]){
 if(!Number.isFinite(seconds)||!take)return {option:null,jump:null};
 const i=take.windows.findIndex(([from,,,to])=>seconds>=from&&seconds<to);
 if(i<0)return {option:null,jump:null};
 const [,start,stop,to]=take.windows[i];
 if(suppressed.includes(i)&&seconds<to-.023)return {option:null,jump:to};
 return {option:seconds>=start&&seconds<stop&&!suppressed.includes(i)?i:null,jump:null};
}

