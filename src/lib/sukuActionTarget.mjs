// Shared fallback for explicit learner actions in the lesson body, not app navigation.
export function sukuActionPriority(raw) {
 const name=String(raw??"").replace(/\s+/g," ").trim().toLowerCase();
 if(!name||/^(dengar|ulang arahan|ulang soalan|hidupkan|senyapkan|suara|kembali|tutup|batal|log |kad sebelumnya|cuba bonus|tamat tanpa)/.test(name))return 0;
 if(/\b(seterusnya|seterusnye)\b|^(mula|mulakan|teruskan|pergi ke|buka kad imbas|buka kad ingat|jawab satu soalan|selesai|selesaikan|tamat misi)/.test(name))return 3;
 if(/^(sentuh|ketik|pilih|cuba|tunjuk|tekan|jom|lihat|semak|alih|pindah|gabung|buka satu|mainkan|pusing kad|masukkan|jejak|bilang|susun|gerakkan)/.test(name))return 2;
 return 0;
}

export const SUKU_VOICE_EVENT="studyquest:suku-narration";
export function signalSukuNarration(phase,id){
 if(typeof window==="undefined"||typeof CustomEvent==="undefined")return;
 window.dispatchEvent(new CustomEvent(SUKU_VOICE_EVENT,{detail:{phase,id}}));
}
