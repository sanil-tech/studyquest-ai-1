export function bandingPairingState(marked, a, b) {
  const limit=Math.min(a,b);
  const pairs=marked[1];
  const done=pairs>=limit;
  return {pairs,limit,done,next:done?null:marked[0]>marked[1]?1:0};
}
export function markBandingSeed(marked,a,b,side,index){
  const state=bandingPairingState(marked,a,b);
  if(state.next!==side||index!==marked[side]||index>=Math.min(a,b))return marked;
  return marked.map((count,i)=>count+(i===side?1:0));
}
