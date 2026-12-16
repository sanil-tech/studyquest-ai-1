// Seconds on this exact WAV's decoded clock, not multiplied by playbackRate.
export const RIBBON_TEACHER = Object.freeze({
 url:"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6b2391906cf402b68166b0543a9fe4b2_speech_0ce6854a.audio",
 wavSha256:"dd82f18acd67be3565b049ceb9864608c686de97edbde94d0ebcd8d2142b0dd6",
 lines:Object.freeze(["Mula pada garisan yang sama.","Sekarang lihat hujung kanan.","Hujung reben biru sampai lebih jauh, jadi reben biru lebih panjang."]),
 after:"Tekan Lihat contoh seterusnya.",
 start:Object.freeze([.26,1.96]),
 ends:Object.freeze([3.16,4.44]),
 blue:Object.freeze([4.97,9.52])
});
const copy=RIBBON_TEACHER.lines.join(" ");
export function ribbonTeacherClipMatches(url,script,caption){
 return url===RIBBON_TEACHER.url&&script===copy+" "+RIBBON_TEACHER.after&&caption===copy;
}
export function ribbonTeacherBeat(seconds){
 const t=RIBBON_TEACHER;
 if(!Number.isFinite(seconds)||seconds<0||seconds<t.start[0])return "idle";
 if(seconds<t.start[1])return "start";
 if(seconds<t.ends[0])return "after-start";
 if(seconds<t.ends[1])return "ends";
 if(seconds<t.blue[0])return "after-ends";
 if(seconds<t.blue[1])return "blue";
 return "after-blue";
}
export const ribbonTextDepth=beat=>["blue","after-blue"].includes(beat)?3:["ends","after-ends"].includes(beat)?2:1;
export const ribbonVisualFocus=beat=>["start","ends","blue"].includes(beat)?beat:null;
