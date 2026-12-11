export function joinLedaSamples(original,spokenName,rate,slots){
  const [duration,...times]=slots;
  if(Math.abs(original.length/rate-duration)>.4||!times.length||spokenName.length<.12*rate||spokenName.length>7*rate)return null;
  const gap=Math.round(.1*rate);
  const output=new Float32Array(original.length+times.length*(spokenName.length+2*gap));
  let from=0,at=0;
  for(const time of times){
    const to=Math.round(time*rate);
    if(to<=from||to>=original.length)return null;
    output.set(original.subarray(from,to),at);
    at+=to-from+gap;
    output.set(spokenName,at);
    at+=spokenName.length+gap;
    from=to;
  }
  output.set(original.subarray(from),at);
  return output;
}

export function monoWav(samples,rate){
  const buffer=new ArrayBuffer(44+samples.length*2);
  const view=new DataView(buffer);
  for(const [pos,text] of [[0,"RIFF"],[8,"WAVE"],[12,"fmt "],[36,"data"]]){
    for(let i=0;i<text.length;i++) view.setUint8(pos+i,text.charCodeAt(i));
  }
  view.setUint32(4,36+samples.length*2,true);
  view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
  view.setUint32(24,rate,true); view.setUint32(28,rate*2,true);
  view.setUint16(32,2,true);view.setUint16(34,16,true);view.setUint32(40,samples.length*2,true);
  for(let i=0;i<samples.length;i++)view.setInt16(44+i*2,Math.round(Math.min(1,Math.max(-1,samples[i]))*32767),true);
  return new Blob([buffer],{type:"audio/wav"});
}
