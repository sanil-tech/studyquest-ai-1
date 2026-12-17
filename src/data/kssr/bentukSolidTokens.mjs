// Mission props are distinct from the neutral solids in answer choices.
export const bentukSolidKinds=Object.freeze([
 "dadu","kotak-kasut","tin","topi-pesta","bola","piramid-persegi",
 "kapur","manik","kotak-pensel","kubus","kuboid","silinder","kon","sfera","piramid-model",
]);
const solids=new Set(bentukSolidKinds);
export function bentukSolidToken(token){
 const [kind,tag]=String(token??"").split("@");
 return solids.has(kind)&&[undefined,"pusing","sisi-lain","tapak"].includes(tag)
  ?{kind,alternateView:tag==="pusing"||tag==="sisi-lain"}:null;
}
