// Original StudyQuest content. Not a live publication or voice-asset claim.
export const SOLVE_DRAFT = {
  "reference": {
    "textbook": "Buku Teks Matematik Tahun 1 SK (Jilid 1), DBP/KPM, m.s. 49–52",
    "url": "https://fliphtml5.com/bijakmath/D1-BT-MT-JLD-1---MATEMATIK/BUKU_TEXT_MATEMATIK_TAHUN_1_SK_(JILID_1)/",
    "sp": "1.10.1"
  },
  "title": "Pameran Koleksi Suku",
  "opening": "Hai, apa khabar? Dah sedia untuk mulakan pengembaraan hari ini?",
  "mission": "Aina dan Adam sedang sediakan pameran di pondok. Lima kad masih kosong. Jom bantu isi kad itu!",
  "ending": "Syabas! Kamu dah isi lima kad pameran. Terima kasih kerana membantu Suku. Jumpa lagi dalam pengembaraan seterusnya!",
  "objectives": [
    "Bina nombor dan susun dalam jadual.",
    "Guna rajah atau garis nombor untuk membandingkan.",
    "Uji lebih daripada satu jawapan apabila membundar.",
    "Sambung pola berulang.",
    "Cari nombor daripada petunjuk puluh dan sa."
  ],
  "labels": [
    [
      "Bina nombor",
      "64 · 6 nombor"
    ],
    [
      "Banding",
      "32 guli"
    ],
    [
      "Bundar",
      "41, 42, 43 atau 44"
    ],
    [
      "Pola",
      "3, 1, 3, 1"
    ],
    [
      "Teka nombor",
      "76"
    ]
  ],
  "demos": [
    {
      "kind": "digits",
      "visual": {
        "digits": [
          2,
          4,
          6
        ]
      },
      "title": "Bina nombor",
      "steps": [
        {
          "cue": "Jadual membantu kita supaya tidak tertinggal nombor. Mula dengan digit 2 di tempat puluh.",
          "focus": "row0"
        },
        {
          "cue": "Guna 4 atau 6 di tempat sa. Kita dapat 24 dan 26. Jangan guna kad yang sama dua kali.",
          "focus": "row1"
        },
        {
          "cue": "Ulang dengan 4, kemudian 6 di tempat puluh. Ada enam nombor. Nombor paling besar ialah 64.",
          "focus": "row3"
        }
      ]
    },
    {
      "kind": "compare",
      "visual": {
        "start": 36,
        "delta": 4
      },
      "title": "Lukis rajah atau bilang menurun",
      "steps": [
        {
          "cue": "Aina ada 36 guli. Aina ada 4 guli lebih daripada Adam. Jadi, Adam ada kurang daripada 36.",
          "focus": "bar"
        },
        {
          "cue": "Mula pada 36. Bilang undur satu demi satu: 35, 34, 33, 32. Adam ada 32 guli.",
          "focus": "back"
        }
      ]
    },
    {
      "kind": "round",
      "visual": {
        "target": 40
      },
      "title": "Teka dan uji",
      "steps": [
        {
          "cue": "Cari nombor lebih daripada 40 yang menjadi 40 apabila dibundarkan kepada puluh terdekat.",
          "focus": "range"
        },
        {
          "cue": "41, 42, 43 dan 44 lebih dekat dengan 40. Tetapi 45 dibundarkan kepada 50. Ada empat jawapan yang boleh diterima.",
          "focus": "tested"
        }
      ]
    },
    {
      "kind": "pattern",
      "visual": {
        "pattern": [
          3,
          1,
          3,
          1
        ]
      },
      "title": "Cari bahagian yang berulang",
      "steps": [
        {
          "cue": "Lihat kumpulan manik. Tiga manik, satu manik. Kemudian cara susun ini berulang.",
          "focus": "unit"
        },
        {
          "cue": "Bahagian yang berulang ialah 3 dan 1. Jadi, selepas 3, 1, 3, kita susun 1.",
          "focus": "whole"
        }
      ]
    },
    {
      "kind": "clue",
      "visual": {
        "tensValue": 70,
        "ones": 6
      },
      "title": "Baca petunjuk satu demi satu",
      "steps": [
        {
          "cue": "Nilai digit puluh ialah 70. Letakkan 7 di tempat puluh.",
          "focus": "tens"
        },
        {
          "cue": "Nilai digit sa ialah 6. Letakkan 6 di tempat sa. Nombornya 76.",
          "focus": "ones"
        }
      ]
    }
  ],
  "practice": [
    [
      {
        "key": "ca1",
        "kind": "digits",
        "visual": {
          "digits": [
            1,
            3,
            8
          ]
        },
        "prompt": "Bina nombor yang bermula dengan 1. Sentuh digit sa yang menghasilkan nombor paling kecil.",
        "choices": [
          "8",
          "3",
          "1"
        ],
        "answer": 1,
        "hint": "Kad 1 sudah di tempat puluh. Pilih digit sa yang paling kecil antara 3 dan 8.",
        "feedback": "Betul. Digit 3 menghasilkan 13."
      },
      {
        "key": "ca2",
        "kind": "digits",
        "visual": {
          "digits": [
            1,
            3,
            8
          ]
        },
        "prompt": "Sekarang pilih nombor paling besar yang boleh dibina.",
        "choices": [
          "83",
          "38",
          "81"
        ],
        "answer": 0,
        "hint": "Mulakan dengan digit puluh paling besar. Kemudian bandingkan digit sa.",
        "feedback": "Betul. 83 paling besar."
      }
    ],
    [
      {
        "key": "cb1",
        "kind": "compare",
        "visual": {
          "start": 28,
          "delta": 3
        },
        "prompt": "Aina ada 28 guli. Aina ada 3 guli lebih daripada Adam. Guli Adam lebih banyak atau lebih sedikit?",
        "choices": [
          "Lebih banyak",
          "Lebih sedikit",
          "Sama banyak"
        ],
        "answer": 1,
        "hint": "Aina yang ada lebih banyak, bukan Adam.",
        "feedback": "Betul. Guli Adam lebih sedikit."
      },
      {
        "key": "cb2",
        "kind": "compare",
        "visual": {
          "start": 28,
          "delta": 3
        },
        "prompt": "Undur 3 langkah dari 28. Pilih nombor tempat kamu berhenti.",
        "choices": [
          "26",
          "24",
          "25"
        ],
        "answer": 2,
        "hint": "Jangan kira 28 sebagai langkah pertama. Sebut 27, 26, 25.",
        "feedback": "Betul. Adam ada 25 guli."
      }
    ],
    [
      {
        "key": "cc1",
        "kind": "round",
        "visual": {
          "target": 60
        },
        "prompt": "Pilih nombor lebih daripada 60 yang menjadi 60 selepas dibundarkan.",
        "choices": [
          "59",
          "66",
          "62"
        ],
        "answer": 2,
        "hint": "Mula-mula pastikan nombor itu lebih daripada 60. Kemudian lihat puluh yang paling dekat.",
        "feedback": "Betul. 62 lebih daripada 60 dan lebih dekat dengan 60 daripada 70."
      },
      {
        "key": "cc2",
        "kind": "round",
        "visual": {
          "target": 60
        },
        "prompt": "Sekarang uji 65. Apakah puluh terdekat bagi 65?",
        "choices": [
          "70",
          "60",
          "80"
        ],
        "answer": 0,
        "hint": "65 di tengah-tengah. Jika digit sa ialah 5, bundar naik.",
        "feedback": "Betul. 65 dibundarkan kepada 70."
      }
    ],
    [
      {
        "key": "cd",
        "kind": "pattern",
        "visual": {
          "pattern": [
            2,
            4,
            2,
            null
          ]
        },
        "prompt": "Susunan ini berulang: dua, empat, dua. Sentuh kumpulan seterusnya.",
        "choices": [
          "1",
          "2",
          "4"
        ],
        "answer": 2,
        "hint": "Lihat dua kumpulan pertama: 2 dan 4. Ulang pasangan itu.",
        "feedback": "Betul. Polanya 2, 4, 2, 4."
      }
    ],
    [
      {
        "key": "ce",
        "kind": "clue",
        "visual": {
          "tensValue": 50,
          "ones": 7
        },
        "prompt": "Nilai digit puluh ialah 50. Nilai digit sa ialah 7. Pilih nombornya.",
        "choices": [
          "75",
          "57",
          "50"
        ],
        "answer": 1,
        "hint": "Isi 5 di tempat puluh dan 7 di tempat sa.",
        "feedback": "Betul. 5 puluh dan 7 sa membentuk 57."
      }
    ]
  ],
  "recall": [
    {
      "kind": "digits",
      "visual": {
        "digits": [
          2,
          4,
          7
        ]
      },
      "prompt": "Apabila membina nombor dua digit, tempat mana diisi dahulu?",
      "answer": "Tempat puluh dahulu. Kemudian isi tempat sa."
    },
    {
      "kind": "compare",
      "visual": {
        "start": 34,
        "delta": 2
      },
      "prompt": "Jika bilangan lebih sedikit, ke arah mana kita bergerak?",
      "answer": "Undur ke nombor yang lebih kecil."
    },
    {
      "kind": "round",
      "visual": {
        "target": 70
      },
      "prompt": "Adakah dua nombor berlainan boleh menjadi puluh yang sama selepas dibundarkan?",
      "answer": "Ya. Contohnya, 71 dan 72 kedua-duanya dibundarkan kepada 70."
    },
    {
      "kind": "pattern",
      "visual": {
        "pattern": [
          3,
          2,
          3,
          null
        ]
      },
      "prompt": "Cari bahagian yang berulang. Apa selepas 3, 2, 3?",
      "answer": "2. Bahagian yang diulang ialah 3 dan 2."
    },
    {
      "kind": "clue",
      "visual": {
        "tensValue": 20,
        "ones": 9
      },
      "prompt": "Apakah nombor dengan 2 puluh dan 9 sa?",
      "answer": "29."
    }
  ],
  "core": [
    {
      "key": "t1",
      "kind": "digits",
      "visual": {
        "digits": [
          2,
          5,
          9
        ]
      },
      "prompt": "Pilih nombor paling besar yang boleh dibina dengan dua kad berlainan.",
      "choices": [
        "95",
        "92",
        "59"
      ],
      "answer": 0,
      "hint": "Digit puluh paling besar ialah 9. Sekarang lihat digit sa.",
      "feedback": "Betul. 95 ialah nombor paling besar."
    },
    {
      "key": "t2",
      "kind": "compare",
      "visual": {
        "start": 47,
        "delta": 3
      },
      "prompt": "Aina ada 47 guli. Aina ada 3 guli lebih daripada Adam. Berapa guli Adam?",
      "choices": [
        "50 guli",
        "44 guli",
        "45 guli"
      ],
      "answer": 1,
      "hint": "Undur tiga langkah dari 47. Nombor mula bukan langkah pertama.",
      "feedback": "Betul. 47, kemudian 46, 45 dan 44. Adam ada 44 guli."
    },
    {
      "key": "t3",
      "kind": "round",
      "visual": {
        "target": 30
      },
      "prompt": "Pilih nombor yang lebih daripada 30 dan dibundarkan kepada 30.",
      "choices": [
        "35",
        "29",
        "33"
      ],
      "answer": 2,
      "hint": "Cari nombor selepas 30 tetapi sebelum 35.",
      "feedback": "Betul. 33 lebih daripada 30 dan dibundarkan kepada 30."
    },
    {
      "key": "t4",
      "kind": "pattern",
      "visual": {
        "pattern": [
          2,
          1,
          2,
          null
        ]
      },
      "prompt": "Sentuh bilangan manik untuk ruang kosong: 2, 1, 2, kosong.",
      "choices": [
        "1",
        "3",
        "2"
      ],
      "answer": 0,
      "hint": "Bahagian yang berulang ialah 2 dan 1.",
      "feedback": "Betul. Polanya 2, 1, 2, 1."
    },
    {
      "key": "t5",
      "kind": "clue",
      "visual": {
        "tensValue": 80,
        "ones": 9
      },
      "prompt": "Nilai digit puluh ialah 80. Nilai digit sa ialah 9. Apakah nombornya?",
      "choices": [
        "98",
        "80",
        "89"
      ],
      "answer": 2,
      "hint": "Letak 8 di tempat puluh dan 9 di tempat sa.",
      "feedback": "Betul. Nombornya 89."
    }
  ],
  "bonus": [
    {
      "key": "b1",
      "kind": "digits",
      "visual": {
        "digits": [
          3,
          5,
          8
        ]
      },
      "prompt": "Berapa nombor dua digit boleh dibina dengan kad 3, 5 dan 8? Jangan ulang digit dalam satu nombor.",
      "choices": [
        "3",
        "6",
        "8"
      ],
      "answer": 1,
      "hint": "Cuba setiap digit puluh. Setiap satunya ada dua pilihan digit sa.",
      "feedback": "Betul. Kita dapat 35, 38, 53, 58, 83 dan 85. Semuanya enam nombor."
    },
    {
      "key": "b2",
      "kind": "compare",
      "visual": {
        "start": 61,
        "delta": 4,
        "more": "Adam",
        "less": "Aina"
      },
      "prompt": "Adam ada 61 guli. Adam ada 4 guli lebih daripada Aina. Berapa guli Aina?",
      "choices": [
        "57 guli",
        "65 guli",
        "58 guli"
      ],
      "answer": 0,
      "hint": "Bilang menurun empat langkah. Perhatikan apabila melepasi 60.",
      "feedback": "Betul. Empat langkah ialah 60, 59, 58 dan 57."
    },
    {
      "key": "b3",
      "kind": "round",
      "visual": {
        "target": 80
      },
      "prompt": "Pilih pasangan yang kedua-duanya lebih daripada 80 dan dibundarkan kepada 80.",
      "choices": [
        "84 dan 85",
        "79 dan 81",
        "81 dan 84"
      ],
      "answer": 2,
      "hint": "Semak kedua-dua nombor. 85 dibundarkan naik dan 79 kurang daripada 80.",
      "feedback": "Betul. 81 dan 84 kedua-duanya memenuhi dua syarat."
    },
    {
      "key": "b4",
      "kind": "pattern",
      "visual": {
        "pattern": [
          2,
          3,
          1,
          2,
          3,
          null
        ]
      },
      "prompt": "Bahagian yang berulang ialah 2, 3, 1. Pilih nombor selepas 2, 3, 1, 2, 3.",
      "choices": [
        "2",
        "1",
        "3"
      ],
      "answer": 1,
      "hint": "Selepas 2 dan 3, lihat nombor ketiga dalam bahagian ulangan.",
      "feedback": "Betul. Nombor seterusnya ialah 1."
    },
    {
      "key": "b5",
      "kind": "clue",
      "visual": {
        "tensValue": null,
        "ones": null,
        "tensHint": "Di antara 40 dan 60",
        "onesHint": "2 lebih daripada 5"
      },
      "prompt": "Nilai digit puluh di antara 40 dan 60. Nilai digit sa 2 lebih daripada 5. Apakah nombornya?",
      "choices": [
        "57",
        "75",
        "53"
      ],
      "answer": 0,
      "hint": "Nilai puluh ialah 50. Untuk sa, kira dua lagi selepas 5.",
      "feedback": "Betul. 50 dan 7 membentuk 57."
    }
  ]
};
export const twoDigitRows=digits=>digits.map(t=>digits.filter(o=>t!==o).map(o=>10*t+o));
export const roundingUpSet=target=>[1,2,3,4].map(i=>target+i);
export const solveSets=["digits","compare","round","pattern","clue"];
export function validateSolveDraft(d=SOLVE_DRAFT){
 const errors=[];
 if(d.reference?.sp!=="1.10.1")errors.push("sp");
 if(["demos","practice","recall","core","bonus","labels"].some(key=>d[key]?.length!==5))errors.push("length");
 for(const xs of [d.demos,d.recall,d.core,d.bonus]){
  if(solveSets.some((kind,i)=>xs?.[i]?.kind!==kind))errors.push("sequence");
 }
 const quiz=[...(d.practice||[]).flat(),...(d.core||[]),...(d.bonus||[])];
 if(new Set(quiz.map(q=>q.key)).size!==quiz.length)errors.push("duplicate key");
 if(quiz.some(q=>!q.prompt||!q.hint||!q.feedback||q.choices?.length!==3||
  new Set(q.choices).size!==3||!Number.isInteger(q.answer)||q.answer<0||q.answer>2))errors.push("invalid quiz");
 if(d.practice?.some((p,i)=>!p.length||p.some(v=>v.kind!==solveSets[i])))errors.push("practice");
 if(d.demos?.some(row=>row.steps.length<2||row.steps.some(s=>!s.cue||!s.focus)))errors.push("demos");
 return errors;
}
export function solveNarration(d=SOLVE_DRAFT){
 const slots={sapaan:d.opening,misi:d.mission,penutup:d.ending};
 d.demos.forEach((row,i)=>row.steps.forEach(({cue},j)=>slots["demo-"+i+"-"+j]=cue));
 d.recall.forEach(({prompt,answer},i)=>{slots["ingat-"+i]=prompt;slots["ingat-jawapan-"+i]=answer});
 [...d.practice.flat(),...d.core,...d.bonus].forEach(q=>{
  slots["soalan-"+q.key]=q.prompt;
  slots["petunjuk-"+q.key]=q.hint;
  slots["jawapan-"+q.key]=q.feedback;
  q.choices.forEach((choice,i)=>slots["pilihan-"+q.key+"-"+i]=choice);
 });
 return slots;
}
