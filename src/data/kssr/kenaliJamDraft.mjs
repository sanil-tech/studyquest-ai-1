import {GROUPED_LEDA_CLIPS} from "./kenaliJamGroupedLeda.mjs";
import {KENALI_JAM_COMPLETION} from "../../../base44/shared/kenaliWaktuProgress.mjs";
// Matematik Tahun 1 SK Jilid 2, m.s. 33–34: SP 5.2.1–5.2.2.
// This mission compares durations, not clock readings (SP 5.2.3).
export const JAM_NARRATION_RATE=.88;
export const JAM_MISSION="kenali-jam-dan-masa";
export const JAM_GREETING="Hai, apa khabar? Dah sedia untuk mulakan pengembaraan hari ini?";
export const JAM_STORY="Suku bawa jam mainan ke pondok. Cuba lihat, ada dua jarum! Suku nak tunjuk cara jarum panjang bergerak.";
export const JAM_MISSION_PROMPT="Tengok cara Suku dahulu. Selepas itu, giliran kamu pula.";
export const JAM_STORY_ART={
 opening:{url:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/8b1d42eeea074a019454be7f96c70617_Kenali_Jam_Pondok_Suku.webp",alt:"Suku Penyu menunjukkan jam mainan di atas meja di pondok tepi laut."},
 ending:{url:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/369e516bea4ea55dcb7ae4b41597f8ca_Kenali_Jam_Suku_Syabas.webp",alt:"Di pondok yang sama, Suku Penyu tersenyum dan menunjukkan ibu jari tanda syabas."}
};
export const JAM_LABELS=["Mula", "Suku jam", "Setengah jam", "Tiga suku jam"];
export const JAM_DEMO_INTRO="Jarum minit bermula di nombor 12. Sentuh Lihat jarum bergerak.";
// One visual target per narration clip; keep each cue active for the whole explanation.
export const JAM_FACE_BEATS=Object.freeze([
 {target:"numbers",slot:"teroka-0",copy:"Lihat nombor 1 hingga 12 pada muka jam."},
 {target:"short",slot:"teroka-jarum-jam",copy:"Lihat jarum yang pendek. Ini jarum jam."},
 {target:"long",slot:"teroka-jarum-minit",copy:"Sekarang, lihat jarum yang panjang. Ini jarum minit."},
 {target:"long",slot:"teroka-satu-minit",minuteDemo:true,copy:"Lihat tanda kecil selepas nombor 12. Suku akan tunjuk cara jarum bergerak satu minit."},
]);
export const JAM_EXPLORE=[
 {title:"Kenali muka jam",copy:JAM_FACE_BEATS.map(beat=>beat.copy).join(" "),view:{hands:"both"},prompt:"Lihat Setengah Jam"},
 {title:"Setengah jam",copy:"Mula di nombor 12. Apabila jarum minit bergerak hingga nombor 6 mengikut arah jam, ia melalui separuh muka jam. Itu setengah jam.",view:{quarters:2},prompt:"Lihat Suku Jam"},
 {title:"Suku jam",copy:"Bahagikan muka jam kepada empat bahagian sama besar. Jarum minit bergerak dari nombor 12 ke nombor 3. Ia melalui satu perempat muka jam. Itu suku jam.",view:{quarters:1},prompt:"Lihat Tiga Suku Jam"},
 {title:"Tiga suku jam",copy:"Jarum minit bergerak dari nombor 12 ke nombor 9. Ia melalui tiga perempat muka jam. Itu tiga suku jam.",view:{quarters:3},prompt:"Pergi ke Cuba"}
];
export const JAM_TASKS=[
 {prompt:"Jom cuba! Yang mana satu jarum jam?",hand:"short",feedback:"Ya, betul! Yang pendek ialah jarum jam.",retry:"Tak apa. Cuba cari jarum yang lebih pendek."},
 {prompt:"Sekarang, yang mana satu jarum minit?",hand:"long",feedback:"Ya, betul! Yang panjang ialah jarum minit.",retry:"Cuba lagi. Cari jarum yang lebih panjang."},
 {prompt:"Giliran kamu! Sentuh tanda kecil selepas nombor 12, atau tekan Gerak satu minit.",minute:1,feedback:"Bagus! Jarum bergerak satu tanda kecil. Itu satu minit.",retry:"Cari tanda kecil selepas nombor 12."},
 {prompt:"Jom tunjuk setengah jam. Gerakkan jarum panjang dua bahagian. Dah sedia? Tekan Semak jawapan.",quarters:2,guide:true,feedback:"Bagus! Dua bahagian sudah berwarna. Itu setengah jam.",retry:"Cuba lagi. Gerakkan jarum hingga dua bahagian berwarna."},
 {prompt:"Sekarang, cuba tunjuk suku jam. Gerakkan jarum panjang. Kemudian, tekan Semak jawapan.",quarters:1,feedback:"Betul! Jarum melalui satu bahagian daripada empat.",retry:"Cuba lagi. Gerakkan jarum hingga satu bahagian berwarna."},
 {prompt:"Kamu boleh cuba lagi. Kali ini, tunjuk tiga suku jam. Gerakkan jarum panjang dan tekan Semak jawapan.",quarters:3,feedback:"Betul! Jarum melalui tiga bahagian daripada empat.",retry:"Cuba lagi. Gerakkan jarum hingga tiga bahagian berwarna."},
];
export const JAM_MEMORY_WATCH="Mari lihat jarum panjang. Kita mula di nombor dua belas.";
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
export const JAM_CLOSING="Syabas! Kamu dah kenal kedua-dua jarum. Kamu juga dah tunjuk suku jam, setengah jam dan tiga suku jam. Terima kasih kerana belajar dengan Suku!";
export const JAM_BONUS_INTRO="Nak cuba lagi? Jom jawab lima soalan bonus tentang jarum minit.";
export const JAM_AUDIO_SCRIPTS=Object.freeze({
 opening:[JAM_GREETING,JAM_STORY,JAM_MISSION_PROMPT].join("\n\n"),
 ...Object.fromEntries(JAM_EXPLORE.map((s,i)=>["teroka-"+i,s.copy])),
 ...Object.fromEntries(JAM_FACE_BEATS.map(beat=>[beat.slot,beat.copy])),
 "teroka-mula":JAM_DEMO_INTRO,
 "teroka-satu-minit-selesai":"Jarum minit bergerak dari satu tanda kecil ke tanda seterusnya. Itu satu minit.",
 ...Object.fromEntries(JAM_TASKS.flatMap((s,i)=>[["cuba-"+i,s.prompt],["cuba-betul-"+i,s.feedback],["cuba-cuba-"+i,s.retry]])),
 "ingat-lihat":JAM_MEMORY_WATCH,
 ...Object.fromEntries(JAM_CARDS.flatMap((s,i)=>[["ingat-teka-"+i,s.front+" Sentuh kad untuk lihat jawapan."],["ingat-"+i,s.term+". "+s.definition]])),
 ...Object.fromEntries(JAM_QUESTIONS.flatMap((s,i)=>[["soalan-"+i,s.stem+" Pilih satu jawapan. "+s.options.join(". ")+"."],["betul-"+i,"Betul! "+s.explanation]])),
 ...Object.fromEntries(JAM_QUESTIONS.flatMap((q,i)=>[
  ["soalan-"+i+"-stem",q.stem+" Pilih satu jawapan."],
  ...q.options.map((choice,j)=>["soalan-"+i+"-pilihan-"+j,choice+"."]),
 ])),
 ...Object.fromEntries([0,1].flatMap(i=>["Jarum pendek","Jarum panjang"].map((choice,j)=>["cuba-"+i+"-pilihan-"+j,choice+"."]))),
 retry:"Tak apa. Lihat semula muka jam, kemudian cuba lagi.",
 closing:JAM_CLOSING,"bonus-intro":JAM_BONUS_INTRO,"bonus-done":"Syabas! Kamu sudah habiskan semua soalan bonus."
});
export const JAM_CLIPS=Object.freeze({
 "opening": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/42dc7a4690ddf9083b50c097dbe1ac8a_speech_d9664240.audio",
 "teroka-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/68adb52aab3191972be69cfd4ca090c7_speech_98386a84.audio",
 "teroka-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8c5a96234fbf6f505efcf300a86862b5_speech_6c1498db.audio",
 "teroka-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f80171830d17d8937b0860d7b437233e_speech_4304d198.audio",
 "teroka-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2cc22957858facc069d0a2a4c8adaf61_speech_fda59b7a.audio",
 "teroka-jarum-jam": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/228d848b462028e13df76278494aadaa_speech_d8b15da2.audio",
 "teroka-jarum-minit": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6fc9ab7974165e836d3176533ed5b87c_speech_78d4fa1f.audio",
 "teroka-satu-minit": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6629a28d07e03e40719b0a2731da2053_speech_11be41f8.audio",
 "teroka-mula": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/74067151f76adebedc80d895454674c7_speech_2248720b.audio",
 "teroka-satu-minit-selesai": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e08ae956fee34fe929d8c2902860c869_speech_9966f996.audio",
 "cuba-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/10be803eca674e318023dd60a688dbf3_speech_dffb2384.audio",
 "cuba-betul-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/deb27f67cf47c679b25f8d2396a6b88f_speech_aff36303.audio",
 "cuba-cuba-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a569554a2cfb8e68ff7e5b5aa96e2353_speech_67dbd53b.audio",
 "cuba-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7c94ee38e18786c4e4fa7d7ddcca71a4_speech_eee36ed7.audio",
 "cuba-betul-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/676a561aaaa82485dbcd328c8e423353_speech_2591e490.audio",
 "cuba-cuba-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f93fb7354facb3da497ea22a71af01e4_speech_4bd85f79.audio",
 "cuba-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/69a4d6f1c3dc47041e0e607f48ac8390_speech_0fd842c2.audio",
 "cuba-betul-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/cea1f38d13243a69db6d790cc8f5afb5_speech_7ee9abdb.audio",
 "cuba-cuba-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/c2b0734b30d9796dae164de9712287cf_speech_b6d4070a.audio",
 "cuba-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/14fe5d9958caff1dbb6f98e4648a1c99_speech_97da91b8.audio",
 "cuba-betul-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e13c522a09e0dd5204fab113630a54ed_speech_5014f4a7.audio",
 "cuba-cuba-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/df32bf649f1accde988fd237ff0a0420_speech_22da6322.audio",
 "cuba-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8ad982c84f85ee2f1b92e9d10cc6df9d_speech_cb92e73a.audio",
 "cuba-betul-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a3000d3527e44196f84d26f7a96d31f1_speech_214b5818.audio",
 "cuba-cuba-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a8e2a906ec520baf3ccf3213e26fd57b_speech_ac2f5ced.audio",
 "cuba-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/134a7007befae6175dfd40a598bc864d_speech_b870bfc1.audio",
 "cuba-betul-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/86ffd1a2e7650bbb2f29001bd3b945fd_speech_798400f8.audio",
 "cuba-cuba-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ae71688b3f9ea2e2d6065f08468b523b_speech_cfda185f.audio",
 "ingat-lihat": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/338b540cbf9fc7be172e3c039f6dc1e3_speech_313ee425.audio",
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
 "retry": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8f75571385f3c68fb0c2f70f350658ec_speech_71a36314.audio",
 "closing": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/673674a9d0eb75adbc0cce468fb584ec_speech_7e25de6d.audio",
 "bonus-intro": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/93e6ae60ca52e3002cae7a4fe4427dcf_speech_a3ca93b0.audio",
 "bonus-done": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/966468f9b1c3250a2e5977891db71847_speech_0fbb6b81.audio",
 "soalan-0-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/526c1aebcdcf12dbf6327414171b49d5_speech_7b522f6c.audio",
 "soalan-0-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ea9c87a87829980a2afb89812edd4b1e_speech_9b88c87a.audio",
 "soalan-0-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2ad861bf9c49770e0568461c0e2a9814_speech_1fb3b86c.audio",
 "soalan-1-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/59728a3624be7fa82b1d400b8f99e17e_speech_6420b46f.audio",
 "soalan-1-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ea9c87a87829980a2afb89812edd4b1e_speech_9b88c87a.audio",
 "soalan-1-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2ad861bf9c49770e0568461c0e2a9814_speech_1fb3b86c.audio",
 "soalan-2-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0694ddd4c50fc04cf42aa412c30f9b2d_speech_5318828c.audio",
 "soalan-2-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b6bcedec05c86e1922c7740e865869d2_speech_715ab59f.audio",
 "soalan-2-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b0e7733249df2c1b06727ee55f6e9730_speech_b95f616a.audio",
 "soalan-2-pilihan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/46b5402ee91761931ba8210ee88e113a_speech_7b7ba557.audio",
 "soalan-3-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0694ddd4c50fc04cf42aa412c30f9b2d_speech_5318828c.audio",
 "soalan-3-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b6bcedec05c86e1922c7740e865869d2_speech_715ab59f.audio",
 "soalan-3-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/46b5402ee91761931ba8210ee88e113a_speech_7b7ba557.audio",
 "soalan-3-pilihan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b0e7733249df2c1b06727ee55f6e9730_speech_b95f616a.audio",
 "soalan-4-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0694ddd4c50fc04cf42aa412c30f9b2d_speech_5318828c.audio",
 "soalan-4-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/46b5402ee91761931ba8210ee88e113a_speech_7b7ba557.audio",
 "soalan-4-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b0e7733249df2c1b06727ee55f6e9730_speech_b95f616a.audio",
 "soalan-4-pilihan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b6bcedec05c86e1922c7740e865869d2_speech_715ab59f.audio",
 "soalan-5-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/194f38108837e440fc314cda9631a913_speech_14cfb3ea.audio",
 "soalan-5-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3e3bba026ac1befc431862f622880fae_speech_e4332588.audio",
 "soalan-5-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7c717f19c89152e25d45824012564b3c_speech_4c86536d.audio",
 "soalan-5-pilihan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/1d82d15c79ee46fee893ae71a06d3f7b_speech_51025d96.audio",
 "soalan-6-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4be4114532079f049fff53c016b585fc_speech_ca8dde0c.audio",
 "soalan-6-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/1d82d15c79ee46fee893ae71a06d3f7b_speech_51025d96.audio",
 "soalan-6-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7c717f19c89152e25d45824012564b3c_speech_4c86536d.audio",
 "soalan-6-pilihan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3e3bba026ac1befc431862f622880fae_speech_e4332588.audio",
 "soalan-7-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d5a4faf6e13f9e9b457a5156e034fdd1_speech_3205aa26.audio",
 "soalan-7-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/1d82d15c79ee46fee893ae71a06d3f7b_speech_51025d96.audio",
 "soalan-7-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7c717f19c89152e25d45824012564b3c_speech_4c86536d.audio",
 "soalan-7-pilihan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3e3bba026ac1befc431862f622880fae_speech_e4332588.audio",
 "soalan-8-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0f2c459654b42d1e5a004ae1288d97ea_speech_3ab44c45.audio",
 "soalan-8-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a29b7df74506e8d093bb95cc7409240b_speech_af21fc4d.audio",
 "soalan-8-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2efbc1b28c61cfc067d1b39672552820_speech_e6d7478a.audio",
 "soalan-8-pilihan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e2f5aff90a0a4ebadc8d4cb7ea624fb1_speech_4e7cea89.audio",
 "soalan-9-stem": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f0991e47a55d4f8bc69cf4885557114f_speech_d5e87c1c.audio",
 "soalan-9-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b6bcedec05c86e1922c7740e865869d2_speech_715ab59f.audio",
 "soalan-9-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b0e7733249df2c1b06727ee55f6e9730_speech_b95f616a.audio",
 "soalan-9-pilihan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/46b5402ee91761931ba8210ee88e113a_speech_7b7ba557.audio",
 "cuba-0-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2ad861bf9c49770e0568461c0e2a9814_speech_1fb3b86c.audio",
 "cuba-0-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ea9c87a87829980a2afb89812edd4b1e_speech_9b88c87a.audio",
 "cuba-1-pilihan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2ad861bf9c49770e0568461c0e2a9814_speech_1fb3b86c.audio",
 "cuba-1-pilihan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ea9c87a87829980a2afb89812edd4b1e_speech_9b88c87a.audio",
 ...GROUPED_LEDA_CLIPS,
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
