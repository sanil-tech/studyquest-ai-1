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

// Keep the spoken instruction aligned with the blue outline and disclose the result only on reveal.
export function bandingPairingAudioSlot(marked,a,b,shown) {
 const {pairs,done,next}=bandingPairingState(marked,a,b);
 if(shown)return done&&a===4&&b===6?"teroka-0-jawapan":null;
 if(done)return "pasangan-siap";
 if(next===1)return "pasangan-b";
 return pairs?"sampel-bakul-a-ei":"teroka-0";
}
