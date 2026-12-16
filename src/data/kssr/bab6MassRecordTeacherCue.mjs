import {diagramTeacherBeat} from "../../lib/diagramTeacherTimeline.mjs";

export const MASS_RECORD_TEACHER = Object.freeze({
 url:"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/c695b922518130817b8b3bcaee0fc191_speech_7589e7d3.audio",
 wavSha256:"0fa1f746e4e2e1b79e3e3b3c27b972bfa25f46eb5cfaf4aef86cda8a27240ce0",
 lines:Object.freeze([
  "Kantung merah seimbang dengan lima kiub.",
  "Kantung hijau seimbang dengan tiga kiub.",
  "Kita boleh catat dan banding bilangan kiub kerana setiap kiub sama jisim.",
  "Tiga kurang daripada lima, jadi kantung hijau lebih ringan."
 ]),
 labels:Object.freeze(["Kantung merah","Kantung hijau"]),
 marks:Object.freeze([[.31,"red-name"],[1.96,"red-count"],[3.23,"green-name"],[4.76,"green-count"],[6.01,"same-units"],[13.68,"green-result"]].map(Object.freeze))
});
const states=Object.freeze({
 idle:{focus:[],count:0,caption:0}, "red-name":{focus:[0],count:0,caption:0},
 "red-count":{focus:[0],count:1,caption:1}, "green-name":{focus:[1],count:1,caption:1},
 "green-count":{focus:[1],count:2,caption:2}, "same-units":{focus:[0,1],count:2,caption:3},
 "green-result":{focus:[1],count:2,caption:4}, ended:{focus:[],count:2,caption:4}
});
export const massRecordManual=Object.freeze(["idle","red-count","green-count","same-units","green-result"]);
export const massRecordTeacherState=beat=>states[beat]??states.idle;
export const massRecordTeacherBeat=seconds=>diagramTeacherBeat(MASS_RECORD_TEACHER.marks,seconds,"idle");
export function massRecordDiagramMatches(spec){
 return spec?.kind==="balance"&&spec.mode==="record"&&spec.unit==="kiub"&&spec.rows?.length===2&&
  spec.rows.every((r,i)=>r.label===MASS_RECORD_TEACHER.labels[i]&&r.amount===[5,3][i]);
}
export function massRecordClipMatches(url,script,caption){
 const text=MASS_RECORD_TEACHER.lines.join(" ");
 return url===MASS_RECORD_TEACHER.url&&script===text&&caption===text;
}
