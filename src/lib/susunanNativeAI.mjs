const code = "1.5.1";
const okNumber = n => Number.isInteger(n) && n >= 0 && n <= 100;
const words = (s, max=30) => typeof s === "string" && s.trim().length > 0 && s.trim().split(/\s+/).length <= max;
const signs = new Set(["menaik", "menurun"]);
export const isSusunanScope = (m={}) => m.subject === "Matematik" && m.grade === "Tahun 1" && m.topic === "Nombor hingga 100" && m.subtopic === "Susunan Nombor" && m.sp_code === code;
export function buildSusunanPrompt() {
  return `Anda penjana nota KSSR Matematik Tahun 1, Susunan Nombor, SP 1.5.1 dan 1.5.2. Rujuk progresi buku teks Jilid 1 hlm. 32–38: susun, jiran, kemudian membilang selang. Bina contoh asli. Kembalikan satu JSON sah, tanpa Markdown. Anda yang menulis semua isi. Bahasa Melayu Malaysia, ayat pendek, satu tindakan setiap arahan. Tiada TP/PBD, XP, syiling, lencana atau dakwaan kemahiran telah dikuasai.
Cerita: Suku Penyu di kebun sekolah, memegang papan tanda kayu kosong dari troli. Di tepi laluan ada ruang untuk memasang papan. Ilustrasi tetap TIDAK menunjukkan sebarang nombor, watak lain atau objek untuk dikira. Jangan sebut guli, epal atau nombor pada gambar. Guna satu atau dua ayat pendek untuk cerita. Misi ialah membantu Suku susun papan daripada nombor kecil ke besar, jangan minta dua arah serentak. Nombor sebenar dipaparkan sebagai kad selepas cerita. Misi mestilah satu arahan konkrit, bukan “hari ini kita belajar”. Refleksi dimulakan dengan “Saya boleh”, hanya di akhir.
Teroka: dua model lengkap empat nombor, didik tertib menaik kemudian menurun; beza mesti tepat 1 setiap langkah, mula di mana-mana nombor. Contoh dan pilihan lain jangan menyalin nilai buku. Dua latihan dipandu: murid isi satu ruang; pilihan & soalan tidak mengandungi jawapan dalam label, hint tidak menyebut jawapan. Beri satu latihan menaik satu-satu dan satu menurun dua-dua. Gunakan Bahasa Melayu Malaysia “sebelum, selepas, antara” apabila sesuai. Kad imbas dua kad ulang konsep (soal dan jawab, bukan hafal nilai contoh). Sepuluh soalan mestilah unik dan disusun: lima teras (arah menaik dan menurun, jiran dan isi tempat kosong); lima pilihan (sela 2,4,5,10 dan satu soal susunan). Pastikan sekurang-kurangnya satu menaik dan satu menurun pada setiap bahagian. Pilih nilai 0–100, jangan ulang pilihan dalam satu soalan. Selepas murid menjawab, penerangan satu ayat menyebut cara mendapatkan jawapan. Tiada tanda soal dalam pilihan. Skrip Suku gunakan teks cerita, misi, langkah, soalan dan penerangan (bukan arahan TTS). 
Struktur tepat:
{
"story":"maks 23 perkataan",
"mission":"maks 14 perkataan",
"objective":"Saya boleh ...",
"explore":[{"direction":"menaik","values":[1,2,3,4],"text":"satu ayat pendek"},{"direction":"menurun","values":[54,53,52,51],"text":"satu ayat pendek"}],
"guided":[{"question":"ayat pendek","mode":"missing","direction":"menaik","sequence":[11,12,null,14],"step":1,"options":[12,13,14],"hint":"ayat tanpa jawapan","explanation":"ayat pendek"},
{"question":"ayat pendek","mode":"missing","direction":"menurun","sequence":[18,null,14,12],"step":2,"options":[15,16,17],"hint":"ayat pendek","explanation":"ayat pendek"}],
"recall":[{"front":"soalan konsep","back":"jawapan pendek"},{"front":"soalan konsep","back":"jawapan pendek"}],
"questions":[ ...10 objek seperti guided... ],
"summary":"satu ayat penutup"
}
Soalan mode missing: sequence ada tepat satu null (awal, tengah atau akhir), step ialah integer positif 1, 2, 4, 5 atau 10, options ialah 3 atau 4 nombor. Satu soalan order bagi teras dan satu bagi pilihan dibenarkan (yang lain gunakan missing). Mode order: sequence ialah 3 nombor berbeza yang belum disusun; options ialah 3 atau 4 STRING dengan nombor dipisahkan koma, setiap pilihan guna semula tiga nombor itu sekali; direction tentukan besar/kecil, tiada step diperlukan. SOALAN DAN NOMBOR DALAM CONTOH JSON DI ATAS HANYA CONTOH SKEMA: jangan salin. Jangan pulangkan jawapan/indeks secara berasingan kerana sistem mengira sendiri. Pulangkan semua medan dan 10 soalan sebenar.`;
}
export function parseSusunanQuestion(q) {
  if (!q || !signs.has(q.direction) || !words(q.question,16) || !words(q.hint,16) || !words(q.explanation,20)) return null;
  if (!Array.isArray(q.sequence) || !Array.isArray(q.options) || ![3,4].includes(q.options.length)) return null;
  let options, answer, completed;
  if (q.mode === "order") {
    if (q.sequence.length !== 3 || new Set(q.sequence).size !== 3 || !q.sequence.every(okNumber)) return null;
    completed = [...q.sequence].sort((a,b)=>q.direction==="menaik"?a-b:b-a);
    answer = completed.join(", ");
    options = q.options.map(o => typeof o === "string" ? o.split(",").map(v=>v.trim()).join(", ") : null);
    if (options.some(o => !o || !/^\d+, \d+, \d+$/.test(o) || o.split(", ").map(Number).sort((a,b)=>a-b).join() !== [...q.sequence].sort((a,b)=>a-b).join())) return null;
  } else if (q.mode === "missing") {
    const i = q.sequence.findIndex(x=>x!==null);
    if (q.sequence.length<3 || q.sequence.length>5 || q.sequence.filter(x=>x===null).length!==1 || !q.sequence.every(n=>n===null||okNumber(n)) || ![1,2,4,5,10].includes(q.step)) return null;
    const delta=(q.direction==="menaik"?1:-1)*q.step;
    completed=q.sequence.map((_,j)=>q.sequence[i]+(j-i)*delta);
    if (!completed.every(okNumber) || q.sequence.some((v,j)=>v!==null&&v!==completed[j]) || !q.options.every(okNumber)) return null;
    options=q.options.map(String);
    answer=String(completed[q.sequence.indexOf(null)]);
    if (new RegExp("(^|[^0-9])"+answer+"([^0-9]|$)").test(q.hint)) return null;
  } else return null;
  if (new Set(options).size!==options.length || !options.includes(answer)) return null;
  return { ...q, options, completed, correct_index:options.indexOf(answer), correct_answer:answer };
}
export function decodeSusunan(raw) {
  if (!raw || !words(raw.story,25) || !words(raw.mission,16) || !words(raw.objective,19) ||
      !raw.objective.startsWith("Saya boleh") || !words(raw.summary,20) || !/Suku/i.test(raw.story) ||
      /\d|guli|epal|Aina|Adam/i.test(raw.story) || !/susun|ketik|pilih/i.test(raw.mission) ||
      /menaik\s+dan\s+menurun|kecil\s+dan\s+besar/i.test(raw.mission)) return null;
  const { explore, guided, recall, questions } = raw;
  if (!Array.isArray(explore)||explore.length!==2||!Array.isArray(guided)||guided.length!==2||
      !Array.isArray(recall)||recall.length!==2||!Array.isArray(questions)||questions.length!==10) return null;
  if (!explore.every((r,i)=>r.direction===["menaik","menurun"][i]&&words(r.text,18)&&Array.isArray(r.values)&&r.values.length===4&&r.values.every(okNumber)&&r.values.slice(1).every((v,j)=>v-r.values[j]===(i===0?1:-1)))) return null;
  if (!recall.every(r=>words(r.front,14)&&words(r.back,16))) return null;
  const parsedGuided=guided.map(parseSusunanQuestion), parsed=questions.map(parseSusunanQuestion);
  if (parsedGuided.some(x=>!x)||parsed.some(x=>!x)||!parsedGuided.every((q,i)=>q.mode==="missing"&&q.direction===["menaik","menurun"][i]&&q.step===[1,2][i])) return null;
  if(new Set(parsed.map(q=>q.mode+"|"+q.sequence.join(",")+"|"+q.direction)).size!==10 ||
     ![parsed.slice(0,5),parsed.slice(5)].every(set=>new Set(set.map(q=>q.direction)).size===2) ||
     ![2,4,5,10].every(step=>parsed.slice(5).some(q=>q.mode==="missing"&&q.step===step))) return null;
  return { ...raw, guided:parsedGuided, questions:parsed };
}
export function applySusunanPlan(shell, plan) {
  const q = plan.questions;
  const content = {
    STORY_HOOK:{story_text:plan.story,help_continuation:plan.mission,mascot_dialogue:plan.mission,tts_script:plan.story+" "+plan.mission,susunan_revision:1},
    LEARNING_OBJECTIVE:{objective_text:plan.objective,tts_script:plan.objective},
    CONCEPT_CPA:{steps:plan.explore},
    WORKED_EXAMPLE:{susunan_model:plan.explore[0],tts_script:plan.explore[0].text},
    INTERACTIVE_PRACTICE:{susunan_guided:plan.guided},
    KNOWLEDGE_CHECK:{questions:q},
    KEY_TAKEAWAY:{susunan_recall:plan.recall,summary:plan.summary},
    MISSION_COMPLETE:{celebration_message:plan.summary,total_xp:0,total_coins:0}
  };
  return {...shell, blocks:shell.blocks.map(b=>({...b,status:"filled",content:content[b.block_type]}))};
}
