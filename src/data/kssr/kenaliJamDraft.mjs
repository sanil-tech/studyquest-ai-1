import {KENALI_JAM_COMPLETION} from "../../../base44/shared/kenaliWaktuProgress.mjs";
// Matematik Tahun 1 SK Jilid 2, m.s. 33–34: SP 5.2.1–5.2.2.
// This mission compares durations, not clock readings (SP 5.2.3).
export const JAM_MISSION="kenali-jam-dan-masa";
export const JAM_GREETING="Hai, apa khabar? Dah sedia untuk mulakan pengembaraan hari ini?";
export const JAM_STORY="Suku membawa jam mainan ke pondok. Jam itu ada dua jarum. Suku akan tunjuk cara jarum panjang bergerak.";
export const JAM_MISSION_PROMPT="Lihat cara Suku dahulu. Selepas itu, giliran kamu gerakkan jarum panjang.";
export const JAM_STORY_ART={
 opening:{url:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/8b1d42eeea074a019454be7f96c70617_Kenali_Jam_Pondok_Suku.webp",alt:"Suku Penyu menunjukkan jam mainan di atas meja di pondok tepi laut."},
 ending:{url:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/369e516bea4ea55dcb7ae4b41597f8ca_Kenali_Jam_Suku_Syabas.webp",alt:"Di pondok yang sama, Suku Penyu tersenyum dan menunjukkan ibu jari tanda syabas."}
};
export const JAM_LABELS=["Mula", "Suku jam", "Setengah jam", "Tiga suku jam"];
export const JAM_DEMO_INTRO="Jarum minit bermula di nombor 12. Sentuh Lihat jarum bergerak.";
// One visual target per narration clip; keep each cue active for the whole explanation.
export const JAM_FACE_BEATS=Object.freeze([
 {target:"numbers",slot:"teroka-0",copy:"Lihat nombor 1 hingga 12 pada muka jam."},
 {target:"short",slot:"teroka-jarum-jam",copy:"Lihat jarum pendek. Ini jarum jam."},
 {target:"long",slot:"teroka-jarum-minit",copy:"Lihat jarum panjang. Ini jarum minit."},
 {target:"long",slot:"teroka-satu-minit",minuteDemo:true,copy:"Lihat tanda kecil selepas nombor 12. Suku akan tunjuk cara jarum bergerak satu minit."},
]);
export const JAM_EXPLORE=[
 {title:"Kenali muka jam",copy:JAM_FACE_BEATS.map(beat=>beat.copy).join(" "),view:{hands:"both"},prompt:"Lihat Setengah Jam"},
 {title:"Setengah jam",copy:"Mula di nombor 12. Apabila jarum minit bergerak hingga nombor 6 mengikut arah jam, ia melalui separuh muka jam. Itu setengah jam.",view:{quarters:2},prompt:"Lihat Suku Jam"},
 {title:"Suku jam",copy:"Bahagikan muka jam kepada empat bahagian sama besar. Jarum minit bergerak dari nombor 12 ke nombor 3. Ia melalui satu perempat muka jam. Itu suku jam.",view:{quarters:1},prompt:"Lihat Tiga Suku Jam"},
 {title:"Tiga suku jam",copy:"Jarum minit bergerak dari nombor 12 ke nombor 9. Ia melalui tiga perempat muka jam. Itu tiga suku jam.",view:{quarters:3},prompt:"Pergi ke Cuba"}
];
export const JAM_TASKS=[
 {prompt:"Sentuh pilihan untuk jarum jam.",hand:"short",feedback:"Betul! Jarum pendek ialah jarum jam.",retry:"Cari jarum yang lebih pendek."},
 {prompt:"Sentuh pilihan untuk jarum minit.",hand:"long",feedback:"Betul! Jarum panjang ialah jarum minit.",retry:"Cari jarum yang lebih panjang."},
 {prompt:"Sentuh tanda kecil selepas nombor 12 atau tekan Gerak satu minit.",minute:1,feedback:"Betul! Jarum bergerak satu tanda kecil. Itu satu minit.",retry:"Cari tanda kecil selepas nombor 12."},
 {prompt:"Mari buat setengah jam. Gerakkan jarum panjang dua bahagian, kemudian tekan Semak jawapan.",quarters:2,guide:true,feedback:"Betul! Dua bahagian daripada empat ialah setengah jam.",retry:"Cuba lagi. Gerakkan jarum hingga dua bahagian berwarna."},
 {prompt:"Tunjukkan suku jam. Gerakkan jarum panjang, kemudian tekan Semak jawapan.",quarters:1,feedback:"Betul! Jarum melalui satu bahagian daripada empat.",retry:"Cuba lagi. Gerakkan jarum hingga satu bahagian berwarna."},
 {prompt:"Tunjukkan tiga suku jam. Gerakkan jarum panjang, kemudian tekan Semak jawapan.",quarters:3,feedback:"Betul! Jarum melalui tiga bahagian daripada empat.",retry:"Cuba lagi. Gerakkan jarum hingga tiga bahagian berwarna."},
];
export const JAM_MEMORY_WATCH="Lihat jarum panjang. Jarum bermula di nombor dua belas.";
export const JAM_CARDS=[
 {term:"Dua jarum jam",definition:"Jarum pendek ialah jarum jam. Jarum panjang ialah jarum minit.",front:"Namakan dua jarum ini.",view:{hands:"both"}},
 {term:"Setengah jam",definition:"Jarum minit melalui separuh muka jam.",front:"Berapa lama jarum ini bergerak?",view:{quarters:2}},
 {term:"Suku jam",definition:"Jarum minit melalui satu daripada empat bahagian sama besar.",front:"Berapa lama jarum ini bergerak?",view:{quarters:1}},
 {term:"Tiga suku jam",definition:"Jarum minit melalui tiga daripada empat bahagian sama besar.",front:"Berapa lama jarum ini bergerak?",view:{quarters:3}}
];
const q=(round,stem,options,correct_index,explanation,clock_view)=>({round,stem,options,correct_index,explanation,clock_view,tp_level:round==="core"?"TP2":"TP3",misconception_tag:"muka-jam"});
export const JAM_QUESTIONS=[
 q("core","Yang manakah jarum jam?",["Jarum panjang","Jarum pendek"],1,"Jarum jam lebih pendek.",{hands:"both"}),
 q("core","Yang manakah jarum minit?",["Jarum panjang","Jarum pendek"],0,"Jarum minit lebih panjang.",{hands:"both"}),
 q("core","Lihat bahagian berwarna. Berapa lama jarum minit bergerak?",["Suku jam","Tiga suku jam","Setengah jam"],2,"Jarum minit melalui separuh muka jam.",{quarters:2}),
 q("core","Lihat bahagian berwarna. Berapa lama jarum minit bergerak?",["Suku jam","Setengah jam","Tiga suku jam"],0,"Jarum minit melalui satu daripada empat bahagian.",{quarters:1}),
 q("core","Lihat bahagian berwarna. Berapa lama jarum minit bergerak?",["Setengah jam","Tiga suku jam","Suku jam"],1,"Jarum minit melalui tiga daripada empat bahagian.",{quarters:3}),
 q("practice","Muka jam dibahagi kepada empat bahagian sama besar. Berapa bahagian dilalui dalam suku jam?",["Dua bahagian","Satu bahagian","Tiga bahagian"],1,"Suku jam ialah satu bahagian daripada empat.",{quarters:0}),
 q("practice","Berapa bahagian dilalui dalam setengah jam?",["Tiga bahagian","Satu bahagian","Dua bahagian"],2,"Setengah jam ialah dua bahagian daripada empat.",{quarters:0}),
 q("practice","Berapa bahagian dilalui dalam tiga suku jam?",["Tiga bahagian","Satu bahagian","Dua bahagian"],0,"Tiga suku jam ialah tiga bahagian daripada empat.",{quarters:0}),
 q("practice","Dari nombor 12, jarum minit bergerak mengikut arah jam. Di manakah jarum berhenti selepas suku jam?",["Nombor 6","Nombor 9","Nombor 3"],2,"Satu bahagian dari nombor 12 berakhir pada nombor 3.",{quarters:0}),
 q("practice","Jarum minit bergerak setengah jam. Kemudian jarum bergerak satu suku jam lagi. Berapa lama semuanya?",["Suku jam","Tiga suku jam","Setengah jam"],1,"Dua bahagian ditambah satu bahagian menjadi tiga bahagian.",{quarters:2})
];
export const JAM_CLOSING="Syabas! Kamu sudah kenal dua jarum dan dapat menunjukkan suku jam, setengah jam serta tiga suku jam. Terima kasih kerana membantu Suku!";
export const JAM_BONUS_INTRO="Jom cuba lima soalan bonus tentang pergerakan jarum minit.";
export const JAM_AUDIO_SCRIPTS=Object.freeze({
 opening:[JAM_GREETING,JAM_STORY,JAM_MISSION_PROMPT].join(" "),
 ...Object.fromEntries(JAM_EXPLORE.map((s,i)=>["teroka-"+i,s.copy])),
 ...Object.fromEntries(JAM_FACE_BEATS.map(beat=>[beat.slot,beat.copy])),
 "teroka-mula":JAM_DEMO_INTRO,
 "teroka-satu-minit-selesai":"Jarum minit bergerak dari satu tanda kecil ke tanda seterusnya. Itu satu minit.",
 ...Object.fromEntries(JAM_TASKS.flatMap((s,i)=>[["cuba-"+i,s.prompt],["cuba-betul-"+i,s.feedback],["cuba-cuba-"+i,s.retry]])),
 "ingat-lihat":JAM_MEMORY_WATCH,
 ...Object.fromEntries(JAM_CARDS.flatMap((s,i)=>[["ingat-teka-"+i,s.front+" Sentuh kad untuk lihat jawapan."],["ingat-"+i,s.term+". "+s.definition]])),
 ...Object.fromEntries(JAM_QUESTIONS.flatMap((s,i)=>[["soalan-"+i,s.stem+" Pilih satu jawapan. "+s.options.join(". ")+"."],["betul-"+i,"Betul! "+s.explanation]])),
 retry:"Lihat muka jam. Cuba sekali lagi.",
 closing:JAM_CLOSING,"bonus-intro":JAM_BONUS_INTRO,"bonus-done":"Syabas! Kamu sudah selesaikan soalan bonus."
});
export const JAM_CLIPS={}; // Fill with approved Suku clips before release.
export const KENALI_JAM_DRAFT={
 id:"kssr-m1-t5-kenali-jam-dan-masa",topicNumber:5,topic:"Masa dan Waktu",subtopic:"Kenali Jam dan Masa",
 skCode:"5.2",skTitle:"Muka Jam",spCode:"5.2.2",spTitle:"Kenal jarum jam dan jarum minit; tunjuk suku jam, setengah jam dan tiga suku jam (SP 5.2.1–5.2.2).",
 title:"Kenali Jam dan Masa",tpLevel:"TP2",
 story:{imageUrl:JAM_STORY_ART.opening.url,text:JAM_STORY,helpContinuation:JAM_MISSION_PROMPT,dialogue:JAM_GREETING,
  sukuJourney:{format:"studio-suku-v1",kind:JAM_MISSION,completionMode:KENALI_JAM_COMPLETION,storyArt:JAM_STORY_ART,explore:JAM_EXPLORE.map(s=>s.copy),clips:JAM_CLIPS,scripts:JAM_AUDIO_SCRIPTS}},
 iCanStatement:"Saya boleh kenal dua jarum dan tunjuk suku jam, setengah jam serta tiga suku jam.",
 cpa:{concrete:{title:"Jam mainan Suku",explanation:"Lihat nombor 1 hingga 12 dan bandingkan kedua-dua jarum."},
  pictorial:{title:"Muka jam dalam empat bahagian",explanation:"Lihat bahagian yang dilalui oleh jarum minit dari nombor 12."},
  abstract:{title:"Sebut tempoh",explanation:"Satu bahagian: suku jam. Dua bahagian: setengah jam. Tiga bahagian: tiga suku jam."}},
 workedExample:{problem:"Bagaimanakah Suku menunjukkan setengah jam?",steps:["Mula di nombor 12.","Gerakkan jarum minit mengikut arah jam.","Berhenti di nombor 6 selepas melalui dua bahagian."],
  commonMistake:"Murid memilih nombor akhir tanpa melihat dari mana jarum bermula.",correctReasoning:"Lihat jarak dari nombor 12 yang dilalui oleh jarum minit."},
 practice:{widget_type:"clock_segments",instruction:"Kenal pasti dua jarum. Kemudian gerakkan jarum minit.",seed_data:{items:JAM_TASKS}},
 questions:JAM_QUESTIONS,
 takeaway:{summaryPoints:JAM_CARDS.map(x=>x.definition),memoryTip:"Mula di nombor 12. Lihat berapa bahagian yang dilalui.",flashcards:JAM_CARDS},
 badgeName:"Rakan Jam Suku",celebrationMessage:JAM_CLOSING
};
