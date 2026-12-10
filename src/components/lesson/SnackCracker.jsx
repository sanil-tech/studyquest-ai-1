import React from "react";

// A golden, square cracker: scalloped edge, baked rim and evenly spaced holes.
export function SnackCrackerArt(){
 return <>
  <path d="M6 4Q8 1 11 4Q14 1 17 4Q20 1 23 4Q27 2 28 6Q31 8 28 11Q31 14 28 17Q31 20 28 23Q29 28 24 28Q22 31 19 28Q16 31 13 28Q10 31 7 28Q2 28 4 23Q1 20 4 17Q1 14 4 11Q1 8 4 6Z"
   fill="#e5a652" stroke="#75401e" strokeWidth="1.65" strokeLinejoin="round"/>
  <rect x="7" y="7" width="18" height="18" rx="3" fill="#ffd186" stroke="#b97736" strokeWidth="1"/>
  <path d="M10 11h.1m5.9 0h.1m5.9 0h.1M10 16h.1m5.9 0h.1m5.9 0h.1M10 21h.1m5.9 0h.1m5.9 0h.1"
   stroke="#92542d" strokeWidth="1.65" strokeLinecap="round"/>
 </>;
}

export default function SnackCracker({className=""}){
 return <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" data-countable-object="snek" className={className}>
  <SnackCrackerArt/>
 </svg>;
}
