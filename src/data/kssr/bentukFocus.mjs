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
 // Speech windows from the original WAV timeline (not wall time at 0.88×).
 ...{
  "ciri-bentuk-3d:teroka-1": {
    "clip": "a25068750d4635cbe21a30bfd4e7ab56_speech_cd422fbc.audio",
    "sha256": "de4dba14f41aa0b41f61d8de547bbd6996de102be954cd2bfafc6b035e48440a",
    "duration": 7.8,
    "tokens": [
      "kubus"
    ],
    "windows": [
      {
        "start": 0.27,
        "end": 3.28,
        "index": 0,
        "part": "sisi-depan",
        "label": "Garis tempat dua permukaan kubus bertemu"
      },
      {
        "start": 3.71,
        "end": 4.97,
        "index": 0,
        "part": "sisi-depan",
        "label": "Garis tempat dua permukaan kubus bertemu"
      }
    ]
  },
  "ciri-bentuk-3d:teroka-2": {
    "clip": "246c40996c7cf89ebfa224710d216519_speech_3549e590.audio",
    "sha256": "79235549505ce5ff043804ef261fe1fed6e7e850f18cca59b95f5b688dcd372b",
    "duration": 8.52,
    "tokens": [
      "kubus",
      "kon"
    ],
    "windows": [
      {
        "start": 0.22,
        "end": 2.18,
        "index": 0,
        "part": "bucu-depan",
        "label": "Bucu kubus"
      },
      {
        "start": 2.66,
        "end": 3.57,
        "index": 0,
        "part": "bucu-depan",
        "label": "Bucu kubus"
      },
      {
        "start": 4.41,
        "end": 5.75,
        "index": 1,
        "part": "bucu-puncak",
        "label": "Bucu kon"
      }
    ]
  },
  "ciri-bentuk-3d:teroka-3": {
    "clip": "5553e829805ed4c6c8a4aae30181364f_speech_d71e6761.audio",
    "sha256": "381577fe79d57f581e2d298a3f7cc95b2f4b7fbd1bb9c4ef9a21a167e5c6b90c",
    "duration": 9.28,
    "tokens": [
      "silinder"
    ],
    "windows": [
      {
        "start": 0.25,
        "end": 2.28,
        "index": 0,
        "part": "tapak-kedua",
        "label": "Kedua-dua tapak rata silinder"
      },
      {
        "start": 2.72,
        "end": 3.75,
        "index": 0,
        "part": "tapak-kedua",
        "label": "Kedua-dua tapak rata silinder"
      },
      {
        "start": 4.34,
        "end": 6.5,
        "index": 0,
        "part": "lengkung",
        "label": "Permukaan melengkung silinder"
      }
    ]
  },
  "ciri-bentuk-2d:teroka-1": {
    "clip": "dc83b28e6322da1dac97af6571b4a099_speech_fbb67031.audio",
    "sha256": "781220f56082779aa61f5dec420afe68de8ec11806272de1b1a7bbdfbc36f6fa",
    "duration": 11,
    "tokens": [
      "segi-tiga"
    ],
    "windows": [
      {
        "start": 0.24,
        "end": 3.43,
        "index": 0,
        "part": "bucu-atas",
        "label": "Bucu tempat dua sisi segi tiga bertemu"
      },
      {
        "start": 3.94,
        "end": 4.76,
        "index": 0,
        "part": "bucu-atas",
        "label": "Bucu tempat dua sisi segi tiga bertemu"
      },
      {
        "start": 5.53,
        "end": 6.59,
        "index": 0,
        "part": "bucu-semua",
        "label": "Tiga bucu segi tiga"
      },
      {
        "start": 7,
        "end": 8.29,
        "index": 0,
        "part": "bucu-semua",
        "label": "Tiga bucu segi tiga"
      }
    ]
  }
},
};
export function bentukFocusAt(plan,url,time){
 if(!plan||url!=="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/"+plan.clip||!Number.isFinite(time))return null;
 return plan.windows.find(w=>time>=w.start&&time<w.end)??null;
}
