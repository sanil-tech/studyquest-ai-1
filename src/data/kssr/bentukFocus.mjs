// Bound to the audited WAVs; do not apply these windows to replacements.
export const bentukFocusPlans={
 // Bentuk 3D: word alignment and acoustic pauses from these exact three WAVs.
 "kenali-bentuk-3d:teroka-0":{
  clip:"57d229ab52f4c3e9c9016c38e3e49cfd_speech_e639b4b3.audio", sha256:"7b0a467f5d8d5a769754739907fd1631d9fa01d5097190a1a19c836b5b2be8f8",duration:10.24,
  tokens:["dadu","kotak-kasut"],windows:[
   {start:1.52,end:2.40,index:0,part:"putar-objek",label:"Dadu",phrase:"Pusing dadu"},
   {start:2.51,end:3.22,index:1,part:"putar-objek",label:"Kotak kasut",phrase:"Kotak kasut"},
   {start:4.00,end:4.94,index:0,part:"objek",label:"Dadu",phrase:"Dadu berbentuk",manual:false},
   {start:4.95,end:5.60,index:0,part:"nama",label:"Dadu berbentuk kubus",caption:"Kubus",phrase:"kubus"},
   {start:5.98,end:7.22,index:1,part:"objek",label:"Kotak kasut",phrase:"Kotak kasut berbentuk",manual:false},
   {start:7.23,end:7.66,index:1,part:"nama",label:"Kotak kasut berbentuk kuboid",caption:"Kuboid",phrase:"kuboid"},
  ],
 },
 "kenali-bentuk-3d:teroka-1":{
  clip:"ba3baab2702e02d6f8dda19d4b2a62b2_speech_d95c3998.audio",sha256:"1a1921bf36b9d8836f7656cd342c59f0e26139d3eaaa0f742437f22920925716",duration:6.8,
  tokens:["tin","topi-pesta"],windows:[
   {start:.18,end:1.11,index:0,part:"objek",label:"Tin",phrase:"Tin berbentuk",manual:false},
   {start:1.12,end:1.84,index:0,part:"nama",label:"Tin berbentuk silinder",caption:"Silinder",phrase:"silinder"},
   {start:2.19,end:3.69,index:1,part:"objek",label:"Topi pesta",phrase:"Topi pesta ini berbentuk",manual:false},
   {start:3.70,end:4.08,index:1,part:"nama",label:"Topi pesta berbentuk kon",caption:"Kon",phrase:"kon"},
  ],
 },
 "kenali-bentuk-3d:teroka-2":{
  clip:"ab1a1b421abd354bc38f8c28f80f76d2_speech_057390e0.audio",sha256:"13dd8b329fdc22fe4eb2ec381ae3f67f666499ab4dee0e5c151536b0c26733c1",duration:8.64,
  tokens:["bola","piramid-persegi"],windows:[
   {start:.16,end:1.29,index:0,part:"objek",label:"Bola",phrase:"Bola berbentuk",manual:false},
   {start:1.30,end:1.95,index:0,part:"nama",label:"Bola berbentuk sfera",caption:"Sfera",phrase:"sfera"},
   {start:2.48,end:3.32,index:1,part:"nama",label:"Piramid",caption:"Piramid",phrase:"Ini piramid"},
   {start:3.71,end:4.94,index:1,part:"tapak",label:"Tapak piramid",phrase:"Lihat tapaknya",manual:false},
   {start:4.95,end:6.27,index:1,part:"tapak",label:"Tapak piramid: segi empat sama",caption:"Tapak segi empat sama",phrase:"segi empat sama"},
  ],
 },

 ...{
  "kenali-bentuk-2d:teroka-0": {
    "clip": "b77483b46fab9b9fa759aadb827d75f4_speech_c3fbb25b.audio",
    "sha256": "68e81fd7b248f6d6e91bfde9c15385bdfdd12c569e86967b11eb48af4f9d64ce",
    "duration": 13.8,
    "tokens": [
      "kubus",
      "tin"
    ],
    "windows": [
      {
        "start": 0.2,
        "end": 4.17,
        "index": 0,
        "part": "jejak",
        "label": "Ikut tepi muka kubus",
        "phrase": "Lihat Suku surih tepi satu permukaan rata pada blok."
      },
      {
        "start": 4.87,
        "end": 6.34,
        "index": 0,
        "part": "jejak",
        "label": "Ikut tepi muka kubus",
        "phrase": "Surihan muka kubus"
      },
      {
        "start": 6.35,
        "end": 7.58,
        "index": 0,
        "part": "hasil",
        "label": "Surihan segi empat sama",
        "phrase": "ialah segi empat sama."
      },
      {
        "start": 8.32,
        "end": 9.82,
        "index": 1,
        "part": "jejak",
        "label": "Ikut tepi tapak tin",
        "phrase": "Surihan tapak tin"
      },
      {
        "start": 9.83,
        "end": 10.76,
        "index": 1,
        "part": "hasil",
        "label": "Surihan bulatan",
        "phrase": "ialah bulatan."
      }
    ]
  },
  "kenali-bentuk-2d:teroka-1": {
    "clip": "c88a2ed47ccdd7b848026b08f07f95ba_speech_ead08edf.audio",
    "sha256": "42e28d4963761bab46bc1fbda986035c16a606b517db5c5157993f027f15b7d1",
    "duration": 10.16,
    "tokens": [
      "bulatan",
      "segi-tiga"
    ],
    "windows": [
      {
        "start": 0.17,
        "end": 1.45,
        "index": 0,
        "part": "kad",
        "label": "Kad bulatan",
        "phrase": "Ini kad bulatan."
      },
      {
        "start": 2.06,
        "end": 3.38,
        "index": 1,
        "part": "kad",
        "label": "Kad segi tiga",
        "phrase": "Ini kad segi tiga."
      },
      {
        "start": 3.9,
        "end": 4.92,
        "index": 0,
        "indices": [
          0,
          1
        ],
        "part": "rata",
        "label": "Kedua-dua kad rata",
        "phrase": "Kad ini rata."
      },
      {
        "start": 5.39,
        "end": 7.53,
        "index": 0,
        "indices": [
          0,
          1
        ],
        "part": "rata",
        "label": "Kedua-dua kad rata",
        "phrase": "Bentuknya tidak tebal seperti blok."
      }
    ]
  },
  "kenali-bentuk-2d:teroka-2": {
    "clip": "6ac534a620da158079fd54c07209d5c2_speech_bab04fa5.audio",
    "sha256": "e426437dfc38b0200c2b08299ee88ed851dee95d5aeb7c3c1276cc88309459a1",
    "duration": 11.72,
    "tokens": [
      "segi-empat-sama",
      "segi-empat-tepat"
    ],
    "windows": [
      {
        "start": 0.21,
        "end": 1.37,
        "index": 0,
        "part": "kad",
        "label": "Kad segi empat sama",
        "phrase": "Lihat tanda petak."
      },
      {
        "start": 1.76,
        "end": 3.16,
        "index": 0,
        "part": "kad",
        "label": "Kad segi empat sama",
        "phrase": "Ini segi empat sama"
      },
      {
        "start": 3.8,
        "end": 5.61,
        "index": 0,
        "part": "sisi-sama",
        "label": "Empat sisi sama panjang",
        "phrase": "semua sisinya sama panjang."
      },
      {
        "start": 6.06,
        "end": 9.2,
        "index": 1,
        "part": "panjang-kad",
        "label": "Kad segi empat tepat yang memanjang",
        "phrase": "Papan tanda ini segi empat tepat yang memanjang."
      }
    ]
  },
  "kenali-bentuk-2d:teroka-3": {
    "clip": "872da70cf65523082de5fe2414d402ef_speech_2c951ef7.audio",
    "sha256": "a11e775c03e4c4c1cccb29cb39492cd42e5456d3bf96534790bdbde18798ecfd",
    "duration": 7.92,
    "tokens": [
      "segi-tiga",
      "segi-tiga@pusing"
    ],
    "windows": [
      {
        "start": 0.15,
        "end": 1.59,
        "index": 1,
        "part": "putar-kad",
        "label": "Kad segi tiga dipusing",
        "phrase": "Pusing kad segi tiga."
      },
      {
        "start": 2.06,
        "end": 3.29,
        "index": 0,
        "indices": [
          0,
          1
        ],
        "part": "kad",
        "label": "Kedua-duanya segi tiga",
        "phrase": "Ia masih segi tiga."
      },
      {
        "start": 3.76,
        "end": 5.49,
        "index": 0,
        "indices": [
          0,
          1
        ],
        "part": "sisi-semua",
        "label": "Tiga sisi pada kedua-dua kad",
        "phrase": "Bilangan sisinya tidak berubah."
      }
    ]
  }
},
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
 // Approximate phrase boundaries based on acoustic pauses in these exact Leda WAVs.
 "ciri-bentuk-3d:teroka-4":{
  demo3D:true, edgeCountDemo:true, clip:"c11ff070ca8507223f40d471b2378f86_speech_48878a5e.audio",
  sha256:"6708f775deeb1675c49cfc22ce91c9b04f69d904bbd3b63f1fb0cd8d693f9b3e",duration:12.64,
  tokens:["kubus","kuboid"],windows:[
   {start:.39,end:1.57,index:0,indices:[0,1],part:"objek",label:"Kubus dan kuboid",manual:false},
   {start:2.04,end:3.79,index:0,indices:[0,1],part:"muka-semua",label:"Setiap bentuk: 6 permukaan rata",manualLabel:"6 permukaan rata"},
   {start:3.89,end:5.84,index:0,indices:[0,1],part:"sisi-semua",label:"Setiap bentuk: 12 sisi lurus",manualLabel:"12 sisi lurus"},
   {start:6.02,end:7.07,index:0,indices:[0,1],part:"bucu-semua",label:"Setiap bentuk: 8 bucu",manualLabel:"8 bucu"},
   {start:7.48,end:9.85,index:0,part:"muka-sama",label:"Semua permukaan kubus sama besar",manualLabel:"Permukaan kubus sama besar"},
  ],
 },
 "ciri-bentuk-3d:teroka-5":{
  demo3D:true, clip:"b61634fef726c2bc7bc5215215a34ca1_speech_dfdc8be8.audio",
  sha256:"2aa75ad16aaa38638c645cbcb06fd3e6ff3d67ed3691afaff5b8549cfd47764a",duration:13.68,
  tokens:["piramid-persegi"],windows:[
   {start:.25,end:3.15,index:0,part:"muka-semua",label:"5 permukaan rata",manualLabel:"5 permukaan rata"},
   {start:3.51,end:4.53,index:0,part:"tapak",label:"1 tapak segi empat sama",manualLabel:"1 tapak"},
   {start:4.85,end:6.98,index:0,part:"muka-segi-tiga",label:"4 permukaan segi tiga",manualLabel:"4 permukaan segi tiga"},
   {start:7.53,end:9.25,index:0,part:"sisi-semua",label:"8 sisi lurus",manualLabel:"8 sisi lurus"},
   {start:9.48,end:10.57,index:0,part:"bucu-semua",label:"5 bucu",manualLabel:"5 bucu"},
  ],
 },
 "ciri-bentuk-3d:teroka-6":{
  demo3D:true, clip:"4b2628d397da7c2ecb1a5842b585086d_speech_0756bb6b.audio",
  sha256:"ea2e64015dd3010901dc7aeeeec40a06e1a8430c2da781d4ce32bd89bda3888a",duration:11.92,
  tokens:["kon","silinder","sfera"],windows:[
   {start:.26,end:1.95,index:0,part:"tapak",label:"Kon: 1 permukaan rata",manualLabel:"Tapak rata kon"},
   {start:1.97,end:3.30,index:0,part:"lengkung",label:"Kon: bahagian melengkung",manualLabel:"Lengkung kon"},
   {start:3.32,end:4.39,index:0,part:"bucu-puncak",label:"Kon: 1 bucu di puncak",manualLabel:"Bucu kon"},
   {start:4.82,end:6.70,index:1,part:"tapak-kedua",label:"Silinder: 2 permukaan rata",manualLabel:"Dua tapak silinder"},
   {start:6.91,end:7.93,index:1,part:"lengkung",label:"Silinder: bahagian melengkung",manualLabel:"Lengkung silinder"},
   {start:8.25,end:10.28,index:2,part:"lengkung",label:"Sfera: hanya permukaan melengkung",manualLabel:"Lengkung sfera"},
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
