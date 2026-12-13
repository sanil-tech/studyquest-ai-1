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
export const JAM_CLIPS=Object.freeze({
 "opening": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/18ae7494cc27cb5dbca441b64865ce21_speech_621e358e.audio",
 "teroka-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/68adb52aab3191972be69cfd4ca090c7_speech_98386a84.audio",
 "teroka-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8c5a96234fbf6f505efcf300a86862b5_speech_6c1498db.audio",
 "teroka-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f80171830d17d8937b0860d7b437233e_speech_4304d198.audio",
 "teroka-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2cc22957858facc069d0a2a4c8adaf61_speech_fda59b7a.audio",
 "teroka-jarum-jam": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/65814b3c530415d7e2ea322c8d9182be_speech_2935babf.audio",
 "teroka-jarum-minit": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a4ba4402373a0c200acef37c2aeedca0_speech_1821f6c0.audio",
 "teroka-satu-minit": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6629a28d07e03e40719b0a2731da2053_speech_11be41f8.audio",
 "teroka-mula": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/74067151f76adebedc80d895454674c7_speech_2248720b.audio",
 "teroka-satu-minit-selesai": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e08ae956fee34fe929d8c2902860c869_speech_9966f996.audio",
 "cuba-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/abbf52a91a1825c40674ca411a0d6504_speech_3ef5276a.audio",
 "cuba-betul-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/38099da0becda20ac0a7a8ecbfe951f2_speech_95d6e28c.audio",
 "cuba-cuba-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/afe0a82556faf089b8d81dd34eeac322_speech_73ff5027.audio",
 "cuba-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7749c58b10266c9c827bc6779c5e9b62_speech_0c71b6fc.audio",
 "cuba-betul-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/5eb82ce0b083912701b70fe1234e217f_speech_7a285c06.audio",
 "cuba-cuba-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4022d03dc4980806d09e9af44034cd52_speech_aea6c327.audio",
 "cuba-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e8dc6f705d5ea3d5858d1ca24bbc72df_speech_2754be65.audio",
 "cuba-betul-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a0a5ea88c673ab742ec597c4dbe5ffb5_speech_ee21c0a3.audio",
 "cuba-cuba-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/c2b0734b30d9796dae164de9712287cf_speech_b6d4070a.audio",
 "cuba-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e4a30b346926df1b4450375abee43699_speech_30ce80fc.audio",
 "cuba-betul-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/91ed8c1ee2d6710d040b9c8f9fd8f1a5_speech_e486e8b9.audio",
 "cuba-cuba-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/df32bf649f1accde988fd237ff0a0420_speech_22da6322.audio",
 "cuba-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4a6eab3b711c6aff2626ebae69f2161f_speech_c0ae7cc6.audio",
 "cuba-betul-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a3000d3527e44196f84d26f7a96d31f1_speech_214b5818.audio",
 "cuba-cuba-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a8e2a906ec520baf3ccf3213e26fd57b_speech_ac2f5ced.audio",
 "cuba-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f23c5efc4d7076b1ce08a8d9fa54225d_speech_fc0fe032.audio",
 "cuba-betul-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/86ffd1a2e7650bbb2f29001bd3b945fd_speech_798400f8.audio",
 "cuba-cuba-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ae71688b3f9ea2e2d6065f08468b523b_speech_cfda185f.audio",
 "ingat-lihat": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/64ad4634586870ca95d0130582774c54_speech_876c7cb9.audio",
 "ingat-teka-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ddbe72d46110864f2b3bbbd55793f127_speech_5d10b90f.audio",
 "ingat-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/c7516318abbb3100b311fb48fe5d0eb4_speech_6a197e03.audio",
 "ingat-teka-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/57a03f95db0844347b0e9a77380df460_speech_c8a869cc.audio",
 "ingat-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/870d92fb185073a07b1023f7768b08fa_speech_11c756c3.audio",
 "ingat-teka-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/57a03f95db0844347b0e9a77380df460_speech_c8a869cc.audio",
 "ingat-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3dc834ab03eba5c08de30d7d87fdd1db_speech_942580e3.audio",
 "ingat-teka-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/57a03f95db0844347b0e9a77380df460_speech_c8a869cc.audio",
 "ingat-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/01b70142269772c0367cee571df0a242_speech_4b637b87.audio",
 "soalan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0061eb7391a686f391c6a4a17c5349ad_speech_acae81f9.audio",
 "betul-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/5a0be00ad11a8158330731188af6f53a_speech_ff9c94c0.audio",
 "soalan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/79aa18a82318d2683e559e7ebd38bf81_speech_82d4a4ca.audio",
 "betul-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e98f66da65c0d2ec2bc5d0733c90a3e6_speech_c28e452a.audio",
 "soalan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/16a2141c0f4e84860a77707dbaa7fc56_speech_716f99ec.audio",
 "betul-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f0dda907b527dd8ccc80dcd052e72c47_speech_4c65e89c.audio",
 "soalan-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/1cee5585d9db5ca385e5ac81e8c0d417_speech_743b79b0.audio",
 "betul-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/153b51196b09aa8ef31c803763e627fe_speech_f64c09ed.audio",
 "soalan-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ee1f78079bb4c0bcbbe2baf02515904c_speech_dd902bc4.audio",
 "betul-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b33c67753def7b3d0b1c423886b36dc9_speech_bf8ddd89.audio",
 "soalan-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/1fec32099bcbf6dfdae3b8c4ac336c19_speech_acaf93e1.audio",
 "betul-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/143e7662ff7d682d80c5e5f4ba225ae6_speech_d15207da.audio",
 "soalan-6": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/888be8c54cb7b439ec644c90cc41edb8_speech_49617212.audio",
 "betul-6": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/33747023de1ab8dc3065cf433d4ab92b_speech_b92a4a93.audio",
 "soalan-7": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d507e9be31a828457606c8af943494c6_speech_4a87df39.audio",
 "betul-7": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ee96d11d918f624f31ed0be3fa14d354_speech_f3558677.audio",
 "soalan-8": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/cef2517b1deced4136dca1d99aba364e_speech_4c466b21.audio",
 "betul-8": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8fc35a7363832155d4515d512114abf7_speech_ebbb450d.audio",
 "soalan-9": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/76c8e8b8d3b5e2c9d9b694d0971f47bf_speech_b20d6df8.audio",
 "betul-9": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/5c7f11cb0e955ffda97e7de2deb7253e_speech_13b85f16.audio",
 "retry": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/dd0e8b1203f75b19f317f9751deb6044_speech_f00ff92c.audio",
 "closing": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6e42314ddce7c49f92782935ac313b6b_speech_304cb08b.audio",
 "bonus-intro": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8839a118920d96b1155463d80fcfc969_speech_b51ab1f4.audio",
 "bonus-done": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/511dd618ef5129f410a259c8d404070e_speech_b037ef52.audio"
});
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
