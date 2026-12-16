const specs=[
  {
    "mission": "bab8-kumpul-data",
    "i": 2,
    "visualKind": "tally-table",
    "target": "tally",
    "sha": "5e74c1e5912e2796e5dfffb0f3bc5d13940cc9ca544c25eb2a1f785ac2970c76",
    "say": "Lihat empat garis tegak. Tanda kelima menyilang empat garis itu. Satu kumpulan ini bermaksud lima.",
    "script": "Lihat empat garis tegak. Tanda kelima menyilang empat garis itu. Satu kumpulan ini bermaksud lima. Tekan Lihat contoh seterusnya.",
    "clip": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/05af1ff5595650b847bd642cd5ae9c7b_speech_b47db969.audio",
    "steps": [
      {
        "from": 0.17,
        "to": 1.81,
        "focus": "four",
        "label": "Tunjuk empat garis tegak"
      },
      {
        "from": 3.14,
        "to": 4.93,
        "focus": "diagonal",
        "label": "Tunjuk garis kelima"
      },
      {
        "from": 5.42,
        "to": 7.74,
        "focus": "five",
        "label": "Tunjuk kumpulan lima"
      }
    ],
    "visual": {
      "kind": "tally-table",
      "title": "Kumpulan lima",
      "groups": {
        "Mangga": 5
      },
      "revealCounts": false,
      "five": "four-vertical-one-diagonal",
      "columns": [
        "Kumpulan",
        "Gundal",
        "Bilangan"
      ]
    }
  },
  {
    "mission": "bab8-piktograf",
    "i": 0,
    "visualKind": "pictograph",
    "target": "title",
    "sha": "c30e4da4caa7932993b42079a699361a223486d7bb74d783379c48cfb9cab4ff",
    "say": "Ini piktograf. Piktograf menunjukkan maklumat dengan gambar. Lihat tajuk: Buah kegemaran.",
    "script": "Ini piktograf. Piktograf menunjukkan maklumat dengan gambar. Lihat tajuk: Buah kegemaran. Tekan Lihat contoh seterusnya.",
    "clip": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b9f4bf5e78f10658f3fc5ea49a8b57d2_speech_3511687f.audio",
    "steps": [
      {
        "from": 5.03,
        "to": 7.25,
        "focus": "title",
        "label": "Tunjuk tajuk"
      }
    ],
    "visual": {
      "kind": "pictograph",
      "title": "Buah kegemaran",
      "groups": {
        "Epal": 3,
        "Pisang": 2,
        "Mangga": 1
      },
      "key": "1 gambar murid = 1 orang",
      "symbol": "murid",
      "layout": "rows",
      "hideCounts": true
    }
  }
];
Object.freeze(specs);
const equals=(a,b)=>a===b||a&&b&&typeof a==="object"&&typeof b==="object"&&Object.keys(a).length===Object.keys(b).length&&Object.entries(b).every(([k,v])=>Object.hasOwn(a,k)&&equals(a[k],v));
export function dataTeacherPlan(media,index){
 if(media?.diagrams!=="data-v1")return null;
 const plan=specs.find(p=>p.mission===media.kind&&p.i===index), ex=media.explore?.[index], k="teroka-"+index;
 return plan&&ex?.say===plan.say&&media.scripts?.[k]===plan.script&&media.clips?.[k]===plan.clip&&equals(ex.visual,plan.visual)?plan:null;
}
export function dataTeacherBeat(plan,seconds){
 if(!Number.isFinite(seconds)||seconds<0)return {progress:0,focus:null};
 const progress=plan.steps.filter(s=>seconds>=s.from).length;
 return {progress,focus:plan.steps.find(s=>s.from<=seconds&&seconds<s.to)?.focus??null};
}

