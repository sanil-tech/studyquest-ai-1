// Bound to the audited WAVs; do not apply these windows to replacements.
export const bentukFocusPlans={
 "ciri-bentuk-3d:teroka-0":{
  clip:"37d190b50bf942a4bda161da2ccaebce_speech_675d6e0b.audio",
  sha256:"c6b6b2dbce0216c11a0b026994e07719d4ad643ccff58ba04505d173ccce1cf2",
  tokens:["kubus","sfera"],windows:[
   {start:.23,end:3.38,index:0,part:"muka-atas",label:"Permukaan rata kubus"},
   {start:3.81,end:6.17,index:1,part:"lengkung",label:"Permukaan melengkung bola"},
  ],
 },
 "ciri-bentuk-2d:teroka-0":{
  clip:"e085c0032f74c8a0e806bda2e6a9c94d_speech_f3a66ffe.audio",
  sha256:"3791359a680f2fafe5dea9a7c7f7fb8cf823ea69c21a80c870c5bdf3e248ca6b",
  tokens:["segi-tiga","bulatan"],windows:[
   {start:.26,end:2.16,index:0,part:"sisi-semua",label:"Sisi lurus segi tiga"},
   {start:2.77,end:5.12,index:1,part:"lengkung",label:"Sisi melengkung bulatan"},
  ],
 },
};
export function bentukFocusAt(plan,url,time){
 if(!plan||url!=="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/"+plan.clip||!Number.isFinite(time))return null;
 return plan.windows.find(w=>time>=w.start&&time<w.end)??null;
}
