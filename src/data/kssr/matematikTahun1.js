// src/data/kssr/matematikTahun1.js
// Pustaka Nota Pembelajaran Rasmi KSSR Semakan — Matematik Tahun 1 (KPM)
// Direka khas mengikut tahap umur 7 tahun (Tahun 1):
// 1. Ilustrasi kisah pengenalan yang tepat dengan jalan cerita sebenar.
// 2. Gambarajah visual berwarna (SVG) dalam setiap nota CPA & contoh.
// 3. Gambarajah visual & bantuan bacaan suara pada SETIAP soalan kuiz PBD.

import imgKebunRambutan from "@/assets/images/story_t1_kebun_rambutan_1796045542756.jpg";
import imgBerkasPuluh from "@/assets/images/story_t1_berkas_puluh_1796045544837.jpg";
import imgKantinKaripap from "@/assets/images/story_t2_kantin_karipap_1796045543896.jpg";
import imgPizaPecahan from "@/assets/images/story_t3_piza_pecahan_1796045545370.jpg";
import imgKedaiBukuWang from "@/assets/images/story_t4_kedai_buku_wang_1796045546674.jpg";
import imgKelasJamBentuk from "@/assets/images/story_t5_kelas_jam_bentuk_1796045547396.jpg";
import { MATEMATIK_TAHUN1_EXTRA_QUIZ_BANK } from "./matematikTahun1QuizBank";
import { MATEMATIK_TAHUN1_POSTERS } from "./matematikTahun1Posters";
import { getSPDetail } from "@/services/dskpRegistry";
import { KENALI_WAKTU_DRAFT } from "./kenaliWaktuDraft.mjs";

function buildKssrLesson({
  id,
  topicNumber,
  topic,
  subtopic,
  skCode,
  skTitle,
  spCode,
  spTitle,
  title,
  tpLevel = "TP3",
  story,
  iCanStatement,
  cpa,
  workedExample,
  practice,
  questions,
  takeaway,
  badgeName,
  celebrationMessage
}) {
  // Selaraskan secara automatik dengan Taksonomi Rasmi DSKP (Single Source of Truth)
  const officialSp = getSPDetail(spCode, {
    subject: "Matematik",
    year: "Tahun 1",
    topic,
    subtopic
  });
  const resolvedTopic = officialSp?.topic || topic;
  const resolvedSubtopic = officialSp?.subtopic || subtopic;
  const resolvedSkCode = officialSp?.sk_code || skCode;
  const resolvedSkTitle = officialSp?.sk_title || skTitle;
  const resolvedSpCode = officialSp?.sp_code || spCode;
  const resolvedSpTitle = officialSp?.title || spTitle;

  return {
    id,
    schema_version: "2.0",
    curriculum: "KSSR Semakan",
    is_curated_kssr: true,
    topic_number: topicNumber,
    meta: {
      subject: "Matematik",
      grade: "Tahun 1",
      age_tier: "early_primary",
      topic: resolvedTopic,
      subtopic: resolvedSubtopic,
      sk_code: resolvedSkCode,
      sk_title: resolvedSkTitle,
      sp_code: resolvedSpCode,
      sp_title: resolvedSpTitle,
      title,
      mascot: "Suku Penyu",
      tp_level: tpLevel,
      target_tp: tpLevel,
      recommended_widget: practice.widget_type,
      created_at: new Date().toISOString()
    },
    blocks: [
      {
        block_order: 1,
        block_type: "STORY_HOOK",
        title: "Kisah Permulaan",
        status: "filled",
        content: {
          story_text: story.text,
          help_continuation: story.helpContinuation,
          mascot_dialogue: story.dialogue,
          tts_script: `${story.text} ${story.dialogue}`,
          image_url: story.imageUrl || "",
          story_visual: story.visual || null,
          ...(story.sukuJourney ? { suku_journey: story.sukuJourney } : {}),
          subject: "Matematik",
          grade: "Tahun 1",
          topic
        }
      },
      {
        block_order: 2,
        block_type: "LEARNING_OBJECTIVE",
        title: "Objektif Pembelajaran",
        status: "filled",
        content: {
          i_can_statement: iCanStatement,
          tp_badge: tpLevel,
          sp_code: spCode,
          sp_title: spTitle
        }
      },
      {
        block_order: 3,
        block_type: "CONCEPT_CPA",
        title: "Nota Konsep (CPA)",
        status: "filled",
        content: {
          concrete: cpa.concrete,
          pictorial: cpa.pictorial,
          abstract: cpa.abstract
        }
      },
      {
        block_order: 4,
        block_type: "WORKED_EXAMPLE",
        title: "Contoh Langkah demi Langkah",
        status: "filled",
        content: {
          problem_statement: workedExample.problem,
          visual: workedExample.visual || null,
          solution_steps: workedExample.steps,
          common_mistake: workedExample.commonMistake,
          correct_reasoning: workedExample.correctReasoning
        }
      },
      {
        block_order: 5,
        block_type: "INTERACTIVE_PRACTICE",
        title: "Latihan Interaktif",
        status: "filled",
        content: {
          widget_type: practice.widget_type,
          instruction: practice.instruction,
          seed_data: practice.seed_data
        }
      },
      {
        block_order: 6,
        block_type: "KNOWLEDGE_CHECK",
        title: "Ujian Penguasaan PBD",
        status: "filled",
        content: {
          bank_id: id,
          quiz_round_size: 5,
          questions: [
            ...(questions || []),
            ...(MATEMATIK_TAHUN1_EXTRA_QUIZ_BANK[id] || [])
          ]
        }
      },
      {
        block_order: 7,
        block_type: "KEY_TAKEAWAY",
        title: "Rumusan & Kad Imbas",
        status: "filled",
        content: {
          topic_title: title,
          sp_code: spCode,
          poster: MATEMATIK_TAHUN1_POSTERS[id] || null,
          summary_points: takeaway.summaryPoints,
          memory_tip: takeaway.memoryTip,
          flashcards: takeaway.flashcards
        }
      },
      {
        block_order: 8,
        block_type: "MISSION_COMPLETE",
        title: "Tamat Pelajaran",
        status: "filled",
        content: {
          celebration_message: celebrationMessage,
          badge_name: badgeName,
          total_xp: 100,
          total_coins: 25
        }
      }
    ]
  };
}

export const KSSR_MATEMATIK_TAHUN_1_TOPICS = [
  { number: 1, name: "Nombor hingga 100", domain: "Nombor dan Operasi" },
  { number: 2, name: "Tambah dan Tolak", domain: "Nombor dan Operasi" },
  { number: 3, name: "Pecahan", domain: "Nombor dan Operasi" },
  { number: 4, name: "Wang", domain: "Nombor dan Operasi" },
  { number: 5, name: "Masa dan Waktu", domain: "Sukatan dan Geometri" },
  { number: 6, name: "Panjang, Jisim dan Isi Padu Cecair", domain: "Sukatan dan Geometri" },
  { number: 7, name: "Bentuk", domain: "Sukatan dan Geometri" },
  { number: 8, name: "Data", domain: "Statistik dan Kebarangkalian" }
];

export const KSSR_MATEMATIK_TAHUN_1_LESSONS = [
  // ===========================================================================
  // TOPIK 1A: NOMBOR HINGGA 100 — BANYAK DAN SEDIKIT (SP 1.1.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t1-sp111",
    topicNumber: 1,
    topic: "Nombor hingga 100",
    subtopic: "Banyak dan Sedikit",
    skCode: "1.1",
    skTitle: "Kuantiti Secara Intuitif",
    spCode: "1.1.1",
    spTitle: "Menyatakan kuantiti secara membandingkan banyak atau sedikit, sama banyak atau tidak sama banyak",
    title: "Banding Kuantiti: Banyak, Sedikit dan Sama Banyak",
    tpLevel: "TP2",
    story: {
      imageUrl: imgKebunRambutan,
      text: "Di kebun buah sekolah, Aina memetik 8 biji rambutan manakala adiknya Adam memetik 5 biji rambutan. Cikgu meminta mereka membandingkan bakul siapa yang lebih banyak.",
      helpContinuation: "Mari kita bantu Aina dan Adam memadankan rambutan satu-dengan-satu supaya tahu bakul mana lebih banyak.",
      dialogue: "Hai {student_name}! Tengok dua bakul rambutan ini. Padankan buah satu-satu. Bakul mana ada baki?"
    },
    iCanStatement: "Saya boleh membandingkan dua kumpulan objek dan menyatakan banyak, sedikit, atau sama banyak.",
    cpa: {
      concrete: {
        title: "Padankan Objek Sebenar Satu-dengan-Satu",
        explanation: "Letakkan buah dalam dua baris — baris atas (Aina) dan baris bawah (Adam). Padankan satu demi satu. Baris yang ada baki tidak berpasangan ialah kumpulan yang LEBIH BANYAK.",
        visual: {
          type: "compare_groups",
          topLabel: "Bakul Aina",
          topCount: 8,
          topItem: "rambutan",
          bottomLabel: "Bakul Adam",
          bottomCount: 5,
          bottomItem: "rambutan",
          showPairing: false,
          caption: "Padankan satu rambutan Aina dengan satu rambutan Adam. Lihat baris yang ada baki."
        }
      },
      pictorial: {
        title: "Rajah Padanan Satu-dengan-Satu",
        explanation: "Selepas 5 pasang rambutan dipadankan dengan garisan putus-putus, Bakul Aina masih mempunyai 3 biji baki. Maka, 8 lebih banyak daripada 5.",
        visual: {
          type: "compare_groups",
          topLabel: "Bakul Aina",
          topCount: 8,
          topItem: "rambutan",
          bottomLabel: "Bakul Adam",
          bottomCount: 5,
          bottomItem: "rambutan",
          showPairing: true,
          caption: "5 pasang sepadan · Bakul Aina ada baki 3 biji → Lebih Banyak!"
        }
      },
      abstract: {
        title: "Istilah Perbandingan Kuantiti KSSR",
        explanation: "Kita guna perkataan 'lebih banyak', 'lebih sedikit', atau 'sama banyak'. Jika semua objek berpasangan tanpa baki, kedua-dua kumpulan adalah SAMA BANYAK.",
        key_term: "Padanan Satu-dengan-Satu",
        key_definition: "Cara membandingkan dua kumpulan dengan memadankan satu objek atas dengan satu objek bawah."
      }
    },
    workedExample: {
      problem: "Di atas meja ada 6 batang pensel merah dan 9 batang pensel biru. Warna manakah yang lebih sedikit?",
      visual: {
        type: "compare_groups",
        topLabel: "Pensel Merah",
        topCount: 6,
        topItem: "pencil_red",
        bottomLabel: "Pensel Biru",
        bottomCount: 9,
        bottomItem: "pencil_blue",
        showPairing: true,
        caption: "Pensel biru berbaki 3 batang · Pensel merah habis dahulu (lebih sedikit)"
      },
      steps: [
        "Susun 6 batang pensel merah di baris atas.",
        "Susun 9 batang pensel biru tepat di bawahnya.",
        "Padankan satu-dengan-satu hingga habis 6 pasang.",
        "Pensel merah sudah habis tetapi pensel biru masih ada baki 3. Jadi, pensel merah LEBIH SEDIKIT."
      ],
      commonMistake: "Murid kadang-kadang melihat susunan yang jarang dan menyangka ia lebih banyak walaupun bilangannya sedikit.",
      correctReasoning: "Sentiasa padankan satu-dengan-satu atau bilang setiap objek dengan teliti."
    },
    practice: {
      widget_type: "number_scale",
      instruction: "Bandingkan 8 biji rambutan Aina dan 5 biji rambutan Adam pada timbangan nombor.",
      seed_data: {
        left_val: 8,
        right_val: 5,
        correct_relation: "GREATER_THAN"
      }
    },
    questions: [
      {
        stem: "Ali ada 4 biji epal. Siti ada 7 biji epal. Epal siapakah yang lebih banyak?",
        visual: {
          type: "compare_groups",
          topLabel: "Epal Ali",
          topCount: 4,
          topItem: "apple",
          bottomLabel: "Epal Siti",
          bottomCount: 7,
          bottomItem: "apple",
          showPairing: true
        },
        options: ["Ali", "Siti", "Sama banyak", "Tiada siapa"],
        correct_index: 1,
        explanation: "7 lebih banyak daripada 4, jadi epal Siti lebih banyak daripada epal Ali.",
        tp_level: "TP1",
        misconception_tag: "compare_more_less"
      },
      {
        stem: "Lihat bola di dalam kotak ini: 5 bola kuning dan 5 bola hijau. Pernyataan manakah betul?",
        visual: {
          type: "compare_groups",
          topLabel: "Bola Kuning",
          topCount: 5,
          topItem: "ball_yellow",
          bottomLabel: "Bola Hijau",
          bottomCount: 5,
          bottomItem: "ball_green",
          showPairing: true
        },
        options: [
          "Bola kuning sama banyak dengan bola hijau",
          "Bola kuning lebih banyak",
          "Bola hijau lebih sedikit",
          "Bola hijau lebih banyak"
        ],
        correct_index: 0,
        explanation: "Semua 5 bola kuning dan 5 bola hijau berpasangan tanpa baki — sama banyak!",
        tp_level: "TP2",
        misconception_tag: "equal_quantity"
      },
      {
        stem: "Ada 9 ekor itik dan 6 ekor ayam di tepi kolam. Haiwan manakah yang kurang?",
        visual: {
          type: "compare_groups",
          topLabel: "Itik",
          topCount: 9,
          topItem: "duck",
          bottomLabel: "Ayam",
          bottomCount: 6,
          bottomItem: "chicken",
          showPairing: true
        },
        options: ["Itik", "Sama banyak", "Ayam", "Kedua-duanya"],
        correct_index: 2,
        explanation: "6 lebih sedikit daripada 9. Maka ayam kurang daripada itik.",
        tp_level: "TP2",
        misconception_tag: "compare_less"
      },
      {
        stem: "Kamu ada 6 gula-gula dan kawan kamu ada 8 gula-gula. Berapa biji lagi kamu perlukan supaya sama banyak?",
        visual: {
          type: "compare_groups",
          topLabel: "Gula-gula Kamu",
          topCount: 6,
          topItem: "candy",
          bottomLabel: "Gula-gula Kawan",
          bottomCount: 8,
          bottomItem: "candy",
          showPairing: true
        },
        options: ["1 biji", "2 biji", "3 biji", "4 biji"],
        correct_index: 1,
        explanation: "Lihat baki di baris bawah: ada 2 biji lebih. Jadi kamu perlukan 2 biji lagi.",
        tp_level: "TP4",
        misconception_tag: "equalize_quantity"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Gunakan padanan satu-dengan-satu untuk membandingkan dua kumpulan.",
        "Kumpulan yang ada baki ialah lebih banyak; kumpulan yang habis dahulu ialah lebih sedikit.",
        "Jika tiada baki pada kedua-duanya, maksudnya sama banyak."
      ],
      memoryTip: "Padan satu-satu — ada baki itu BANYAK, tiada baki itu SAMA!",
      flashcards: [
        { term: "Lebih Banyak", definition: "Bilangan objek yang mempunyai baki apabila dipadankan." },
        { term: "Lebih Sedikit", definition: "Bilangan objek yang habis dahulu apabila dipadankan." },
        { term: "Sama Banyak", definition: "Semua objek berpasangan tepat tanpa baki." }
      ]
    },
    badgeName: "Pemerhati Kuantiti",
    celebrationMessage: "Hebat {student_name}! Kamu kini pandai membandingkan kuantiti banyak, sedikit dan sama banyak."
  }),

  // ===========================================================================
  // TOPIK 1B: NOMBOR BULAT HINGGA 100 — NILAI TEMPAT PULUH DAN SA (SP 1.6.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t1-sp161",
    topicNumber: 1,
    topic: "Nombor hingga 100",
    subtopic: "Kenali Nilai Tempat dan Nilai Digit",
    skCode: "1.6",
    skTitle: "Nilai Tempat",
    spCode: "1.6.1",
    spTitle: "Menyatakan nilai tempat (puluh dan sa) serta nilai digit bagi sebarang nombor hingga 100",
    title: "Kenali Nilai Tempat Puluh dan Sa (hingga 100)",
    tpLevel: "TP3",
    story: {
      imageUrl: imgBerkasPuluh,
      text: "Cikgu Farah membawa 34 batang penyedut minuman ke kelas Tahun 1. Beliau mengikat setiap 10 batang menjadi 1 berkas supaya murid-murid mudah membilangnya!",
      helpContinuation: "Jom lihat berapa berkas Puluh dan berapa batang Sa yang membentuk nombor 34.",
      dialogue: "Halo {student_name}! Cuba lihat 3 berkas penyedut minuman dan 4 batang di atas meja Cikgu Farah!"
    },
    iCanStatement: "Saya boleh menyatakan nilai tempat (Puluh, Sa) dan nilai digit bagi nombor dua digit hingga 100.",
    cpa: {
      concrete: {
        title: "Ikat 10 Batang Menjadi 1 Puluh",
        explanation: "Untuk nombor 34, kita buat 3 ikatan sepuluh-sepuluh (30) dan letakkan 4 batang berasingan (4). 3 ikatan ialah 3 Puluh, dan 4 batang ialah 4 Sa.",
        visual: {
          type: "place_value_blocks",
          tens: 3,
          ones: 4,
          showTotal: true,
          caption: "3 rod Puluh (30) + 4 kubus Sa (4) = 34"
        }
      },
      pictorial: {
        title: "Kenali Rumah Puluh dan Rumah Sa",
        explanation: "Digit sebelah kiri duduk di Rumah PULUH (biru). Digit sebelah kanan duduk di Rumah SA (oren).",
        visual: {
          type: "place_value_blocks",
          tens: 5,
          ones: 8,
          highlight: "tens",
          showTotal: true,
          caption: "Contoh 58: Digit 5 di Rumah Puluh bernilai 50!"
        }
      },
      abstract: {
        title: "Beza Nilai Tempat dan Nilai Digit",
        explanation: "Dalam nombor 34:\n• Nilai tempat digit 3 = PULUH (perkataan), Nilai digit = 30 (angka).\n• Nilai tempat digit 4 = SA (perkataan), Nilai digit = 4 (angka).",
        key_term: "Nilai Tempat vs Nilai Digit",
        key_definition: "Nilai tempat ditulis dalam perkataan (Puluh atau Sa), manakala nilai digit ditulis dalam angka (contoh: 30 atau 4)."
      }
    },
    workedExample: {
      problem: "Nyatakan nilai tempat dan nilai digit bagi digit 5 dalam nombor 58.",
      visual: {
        type: "place_value_blocks",
        tens: 5,
        ones: 8,
        highlight: "tens",
        showTotal: true
      },
      steps: [
        "Masukkan 58 ke dalam Rumah Puluh dan Rumah Sa.",
        "Digit kanan (8) duduk di Rumah Sa.",
        "Digit kiri (5) duduk di Rumah Puluh.",
        "Jadi bagi digit 5: Nilai tempat ialah PULUH dan nilai digit ialah 50."
      ],
      commonMistake: "Murid sering menulis '50' apabila ditanya nilai tempat, atau menulis '5' sahaja apabila ditanya nilai digit Puluh.",
      correctReasoning: "Ingat petua: 'Tempat' guna perkataan (Puluh/Sa), 'Digit' guna nombor (50/8)."
    },
    practice: {
      widget_type: "base_ten_blocks",
      instruction: "Bina nombor 34 menggunakan blok Puluh (10) dan blok Sa (1).",
      seed_data: {
        target_number: 34
      }
    },
    questions: [
      {
        stem: "Apakah nilai tempat bagi digit 6 dalam nombor 62?",
        visual: {
          type: "place_value_blocks",
          tens: 6,
          ones: 2,
          highlight: "tens",
          showTotal: false,
          caption: "Perhatikan kedudukan kotak biru bagi digit 6"
        },
        options: ["Sa", "Puluh", "60", "6"],
        correct_index: 1,
        explanation: "Digit 6 duduk di sebelah kiri (kotak biru), maka nilai tempatnya ialah Puluh.",
        tp_level: "TP2",
        misconception_tag: "place_value_vs_digit_value"
      },
      {
        stem: "Apakah nilai digit bagi digit 7 dalam nombor 73?",
        visual: {
          type: "place_value_blocks",
          tens: 7,
          ones: 3,
          highlight: "tens",
          showTotal: false,
          caption: "Ada 7 rod sepuluh-sepuluh!"
        },
        options: ["7", "3", "70", "Puluh"],
        correct_index: 2,
        explanation: "7 rod sepuluh-sepuluh bernilai 70.",
        tp_level: "TP3",
        misconception_tag: "digit_value_tens"
      },
      {
        stem: "Nombor manakah yang dibentuk daripada 4 Puluh dan 9 Sa?",
        visual: {
          type: "place_value_blocks",
          tens: 4,
          ones: 9,
          showTotal: false,
          caption: "Gabungkan 4 Puluh dan 9 Sa"
        },
        options: ["49", "94", "409", "13"],
        correct_index: 0,
        explanation: "4 Puluh (40) dan 9 Sa (9) bergabung menjadi 49.",
        tp_level: "TP2",
        misconception_tag: "compose_two_digit"
      },
      {
        stem: "Lihat blok bagi nombor 80. Apakah nilai digit bagi digit 0 di Rumah Sa?",
        visual: {
          type: "place_value_blocks",
          tens: 8,
          ones: 0,
          highlight: "ones",
          showTotal: true
        },
        options: ["10", "80", "0", "8"],
        correct_index: 2,
        explanation: "Tiada blok di Rumah Sa, jadi nilai digit bagi 0 ialah 0.",
        tp_level: "TP3",
        misconception_tag: "zero_placeholder"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Nombor dua digit ada Rumah PULUH di kiri dan Rumah SA di kanan.",
        "Nilai tempat ditulis dalam perkataan (Puluh atau Sa).",
        "Nilai digit ditulis dalam angka (contoh: 4 dalam 47 bernilai 40)."
      ],
      memoryTip: "TEMPAT = Perkataan (Puluh/Sa), DIGIT = Angka (30/4)!",
      flashcards: [
        { term: "Puluh", definition: "Nilai tempat di sebelah kiri (1 kumpulan 10)." },
        { term: "Sa", definition: "Nilai tempat di sebelah kanan (0 hingga 9)." },
        { term: "Cerakin 45", definition: "4 Puluh + 5 Sa, atau 40 + 5." }
      ]
    },
    badgeName: "Arkitek Puluh & Sa",
    celebrationMessage: "Syabas {student_name}! Kamu berjaya menguasai rahsia Rumah Puluh dan Rumah Sa."
  }),

  // ===========================================================================
  // TOPIK 1C: NOMBOR BULAT HINGGA 100 — BUNDARKAN NOMBOR (SP 1.8.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t1-sp181",
    topicNumber: 1,
    topic: "Nombor hingga 100",
    subtopic: "Kenali Bundar",
    skCode: "1.8",
    skTitle: "Pembundaran",
    spCode: "1.8.1",
    spTitle: "Membundarkan nombor bulat kepada puluh terdekat",
    title: "Bundarkan Nombor kepada Puluh Terdekat",
    tpLevel: "TP3",
    story: {
      visual: {
        type: "number_line_hill",
        start: 20,
        target: 27,
        showArrow: true,
        caption: "Kereta mainan Haris berhenti di nombor 27. Stesen 20 atau 30 yang lebih dekat?"
      },
      text: "Kereta mainan Haris berhenti di atas bukit nombor 27. Di sebelah kiri ada stesen 20 dan di sebelah kanan ada stesen 30. Stesen manakah yang paling dekat?",
      helpContinuation: "Mari lihat Bukit Nombor untuk melihat sama ada nombor bergolek ke kiri atau ke kanan!",
      dialogue: "Hei {student_name}! Tengok kedudukan 27 pada bukit ini — hanya 3 langkah sahaja ke 30!"
    },
    iCanStatement: "Saya boleh membundarkan sebarang nombor dua digit hingga 99 kepada puluh terdekat.",
    cpa: {
      concrete: {
        title: "Kira Jarak Langkah di Bukit Nombor",
        explanation: "Dari 27 ke 30 cuma 3 langkah (28, 29, 30), tetapi ke 20 jauh sekali (7 langkah!). Jadi 27 dibundarkan menjadi 30.",
        visual: {
          type: "number_line_hill",
          start: 20,
          target: 27,
          showArrow: true,
          caption: "27 berada di sebelah kanan puncak 25 → bergolek ke 30!"
        }
      },
      pictorial: {
        title: "Bandingkan 23 dan 27 pada Bukit Nombor",
        explanation: "Digit Sa 0, 1, 2, 3, 4 turun ke puluh bawah (contoh: 23 → 20). Digit Sa 5, 6, 7, 8, 9 naik ke puluh atas (contoh: 27 → 30).",
        visual: {
          type: "number_line_hill",
          start: 20,
          target: 23,
          showArrow: true,
          caption: "23 mempunyai digit Sa = 3 → lebih dekat dengan 20!"
        }
      },
      abstract: {
        title: "Petua Bundar Puluh Terdekat",
        explanation: "• Digit Sa 0–4: Kekalkan Puluh, tukar Sa jadi 0.\n• Digit Sa 5–9: Tambah 1 pada Puluh, tukar Sa jadi 0.",
        key_term: "Puluh Terdekat",
        key_definition: "Nombor gandaan sepuluh (10, 20, 30, ..., 100) yang paling hampir dengan sesuatu nombor."
      }
    },
    workedExample: {
      problem: "Bundarkan nombor 64 kepada puluh terdekat.",
      visual: {
        type: "number_line_hill",
        start: 60,
        target: 64,
        showArrow: true
      },
      steps: [
        "Lihat digit di rumah Sa bagi 64, iaitu 4.",
        "4 berada dalam kumpulan kecil (0, 1, 2, 3, 4).",
        "Jadi Puluh kekal 6 dan Sa bertukar menjadi 0.",
        "Jawapannya ialah 60."
      ],
      commonMistake: "Murid sering membundarkan nombor berakhir dengan 5 ke bawah (seperti 35 → 30) sedangkan 5 mesti naik ke 40.",
      correctReasoning: "5 ialah puncak bukit — sentiasa naik ke puluh seterusnya!"
    },
    practice: {
      widget_type: "drag_and_drop",
      instruction: "Isihkan nombor mengikut kumpulan bundar ke bawah (Sa 0–4) atau ke atas (Sa 5–9).",
      seed_data: {
        instruction: "Letakkan nombor ke dalam kumpulan bundar yang betul!",
        items: [
          { id: "b1", label: "23", hint: "→ 20", category: "bawah" },
          { id: "b2", label: "27", hint: "→ 30", category: "atas" },
          { id: "b3", label: "42", hint: "→ 40", category: "bawah" },
          { id: "b4", label: "48", hint: "→ 50", category: "atas" }
        ],
        targets: [
          { category: "bawah", title: "Bundar ke Bawah (Sa 0–4)" },
          { category: "atas", title: "Bundar ke Atas (Sa 5–9)" }
        ]
      }
    },
    questions: [
      {
        stem: "Apakah nombor 32 apabila dibundarkan kepada puluh terdekat?",
        visual: { type: "number_line_hill", start: 30, target: 32, showArrow: false },
        options: ["20", "30", "35", "40"],
        correct_index: 1,
        explanation: "32 berada dekat dengan 30 pada garis nombor.",
        tp_level: "TP2",
        misconception_tag: "round_down"
      },
      {
        stem: "Bundarkan 58 kepada puluh terdekat.",
        visual: { type: "number_line_hill", start: 50, target: 58, showArrow: false },
        options: ["50", "55", "60", "70"],
        correct_index: 2,
        explanation: "58 hanya 2 langkah dari 60, jadi dibundarkan menjadi 60.",
        tp_level: "TP3",
        misconception_tag: "round_up"
      },
      {
        stem: "Bundarkan 75 kepada puluh terdekat.",
        visual: { type: "number_line_hill", start: 70, target: 75, showArrow: false },
        options: ["80", "70", "60", "90"],
        correct_index: 0,
        explanation: "Digit Sa ialah 5 — mengikut peraturan, 5 naik ke puluh atas iaitu 80.",
        tp_level: "TP3",
        misconception_tag: "round_five_rule"
      },
      {
        stem: "Nombor manakah yang paling dekat dengan 40 pada bukit nombor?",
        visual: { type: "number_line_hill", start: 30, target: 37, showArrow: false },
        options: ["32", "46", "37", "51"],
        correct_index: 2,
        explanation: "37 mempunyai digit Sa 7, maka ia dibundarkan naik kepada 40.",
        tp_level: "TP5",
        misconception_tag: "reverse_rounding"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Untuk bundar puluh terdekat, lihat digit di Rumah SA.",
        "Sa 0, 1, 2, 3, 4: Kekal Puluh, Sa jadi 0.",
        "Sa 5, 6, 7, 8, 9: Tambah 1 pada Puluh, Sa jadi 0."
      ],
      memoryTip: "0 hingga 4 kekal rendah, 5 hingga 9 naik tambah satu!",
      flashcards: [
        { term: "Bundar 14", definition: "10 (kerana digit Sa ialah 4)." },
        { term: "Bundar 65", definition: "70 (kerana digit Sa ialah 5 — naik ke atas)." },
        { term: "Bundar 89", definition: "90 (kerana digit Sa ialah 9 — naik ke atas)." }
      ]
    },
    badgeName: "Juara Garis Nombor",
    celebrationMessage: "Terbaik {student_name}! Kamu sudah mahir membundarkan nombor kepada puluh terdekat."
  }),

  // ===========================================================================
  // TOPIK 2A: TAMBAH DAN TOLAK — FAKTA ASAS TAMBAH LINGKUNGAN 18 (SP 2.2.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t2-sp221",
    topicNumber: 2,
    topic: "Tambah dan Tolak",
    subtopic: "Tambah Cepat",
    skCode: "2.2",
    skTitle: "Tambah dalam Lingkungan 100",
    spCode: "2.2.1",
    spTitle: "Menambah fakta asas dalam lingkungan 18",
    title: "Tambah Cepat dalam Lingkungan Fakta Asas (hingga 18)",
    tpLevel: "TP2",
    story: {
      imageUrl: imgKantinKaripap,
      text: "Di kantin sekolah, Danish membeli 7 biji karipap. Ibunya memberi 5 biji karipap lagi untuk dikongsi bersama rakan-rakan. Berapakah jumlah semua karipap Danish?",
      helpContinuation: "Mari guna Bingkai Sepuluh untuk menjumlahkan 7 + 5 dengan sangat mudah!",
      dialogue: "Wah sedapnya karipap, {student_name}! Apabila kita menggabungkan dua kumpulan, jumlahnya bertambah!"
    },
    iCanStatement: "Saya boleh menambah dua nombor dalam lingkungan fakta asas (hingga 18) menggunakan simbol '+' dan '='.",
    cpa: {
      concrete: {
        title: "Penuhkan Bingkai 10 Dahulu",
        explanation: "Letakkan 7 bulatan hijau di dalam Bingkai 10. Untuk menambah 5 bulatan oren, isikan 3 tempat kosong hingga penuh 10, dan baki 2 di bingkai kedua!",
        visual: {
          type: "ten_frame_add",
          a: 7,
          b: 5,
          showAnswer: true,
          caption: "7 + 3 jadi 10 penuh, tambah baki 2 → 12!"
        }
      },
      pictorial: {
        title: "Rakan 10 Memudahkan Kiraan",
        explanation: "Cuba lihat 8 + 6: 8 perlukan 2 sahaja untuk penuh 10. Baki daripada 6 ialah 4. Maka 10 + 4 = 14!",
        visual: {
          type: "ten_frame_add",
          a: 8,
          b: 6,
          showAnswer: true,
          caption: "8 + 6 = 10 + 4 = 14"
        }
      },
      abstract: {
        title: "Ayat Matematik Tambah",
        explanation: "Kita tulis sebagai ayat matematik: 7 + 5 = 12.\nSimbol '+' bermaksud TAMBAH (gabung semua) dan '=' bermaksud SAMA DENGAN.",
        key_term: "Fakta Asas Tambah",
        key_definition: "Hasil tambah dua nombor satu digit (0 hingga 9) yang jumlahnya sehingga 18."
      }
    },
    workedExample: {
      problem: "Kira jumlah bagi 8 + 6 menggunakan Bingkai 10.",
      visual: { type: "ten_frame_add", a: 8, b: 6, showAnswer: true },
      steps: [
        "Isi 8 bulatan hijau dalam Bingkai 10 pertama.",
        "Tambah 2 bulatan oren untuk memenuhkan 10.",
        "Letakkan baki 4 bulatan oren dalam bingkai kedua.",
        "10 + 4 = 14. Jadi, 8 + 6 = 14."
      ],
      commonMistake: "Murid mula membilang dari 1 semula hingga habis jari dan tersalah satu kiraan.",
      correctReasoning: "Simpan nombor besar (8) di dalam kepala atau penuhkan 10 dahulu!"
    },
    practice: {
      widget_type: "matching_cards",
      instruction: "Padankan setiap ayat matematik tambah dengan jumlah yang betul.",
      seed_data: {
        instruction: "Pilih ayat matematik, kemudian klik jumlah jawapannya!",
        pairs: [
          { left: "5 + 3", right: "8" },
          { left: "6 + 4", right: "10" },
          { left: "7 + 5", right: "12" },
          { left: "8 + 6", right: "14" }
        ]
      }
    },
    questions: [
      {
        stem: "Lihat Bingkai 10 di bawah. Berapakah jumlah bagi 6 + 7?",
        visual: { type: "ten_frame_add", a: 6, b: 7, showAnswer: false },
        options: ["12", "13", "14", "11"],
        correct_index: 1,
        explanation: "Bingkai pertama penuh 10 dan ada 3 lagi di bingkai kedua → 13!",
        tp_level: "TP2",
        misconception_tag: "basic_addition_over_10"
      },
      {
        stem: "Simbol manakah yang digunakan untuk mencari jumlah keseluruhan?",
        visual: { type: "ten_frame_add", a: 5, b: 3, showAnswer: true, caption: "5 digabung dengan 3 menjadi 8" },
        options: ["+", "−", "=", "0"],
        correct_index: 0,
        explanation: "Simbol '+' ialah tanda tambah untuk menggabungkan dua kumpulan.",
        tp_level: "TP1",
        misconception_tag: "addition_symbol"
      },
      {
        stem: "Ibu membakar 9 kuih seri muka dan 8 kuih lapis. Berapakah jumlah semua kuih?",
        visual: { type: "ten_frame_add", a: 9, b: 8, showAnswer: false },
        options: ["15", "16", "17", "18"],
        correct_index: 2,
        explanation: "10 penuh di bingkai pertama dan 7 di bingkai kedua → 17 keping kuih.",
        tp_level: "TP4",
        misconception_tag: "word_problem_addition"
      },
      {
        stem: "Lihat petak kosong di dalam Bingkai 10: 7 + [ ? ] = 10. Berapa petak kosong lagi?",
        visual: { type: "ten_frame_add", a: 7, b: 3, showAnswer: true, hideSecond: true, caption: "Bilang kotak putih yang masih kosong!" },
        options: ["2", "4", "5", "3"],
        correct_index: 3,
        explanation: "Ada 3 petak kosong lagi untuk memenuhkan 10. Jadi 7 + 3 = 10.",
        tp_level: "TP3",
        misconception_tag: "number_bond_10"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Tambah bermaksud menggabungkan dua kumpulan menjadi jumlah keseluruhan.",
        "Penuhkan Bingkai 10 dahulu supaya kiraan lebih cepat dan tepat.",
        "Hafal pasangan Rakan 10: 1+9, 2+8, 3+7, 4+6, 5+5."
      ],
      memoryTip: "Penuhkan 10 dahulu, tambah baki di tepi!",
      flashcards: [
        { term: "Rakan 10 bagi 6", definition: "4 (kerana 6 + 4 = 10)." },
        { term: "9 + 5", definition: "14 (9 + 1 = 10, lalu 10 + 4 = 14)." },
        { term: "Kata Kunci Tambah", definition: "Jumlah, kesemuanya, tambah, digabungkan." }
      ]
    },
    badgeName: "Penjumlah Pantas",
    celebrationMessage: "Tahniah {student_name}! Kemahiran tambah pantas kamu semakin mantap!"
  }),

  // ===========================================================================
  // TOPIK 2B: TAMBAH DAN TOLAK — TOLAK LINGKUNGAN 100 (SP 2.3.2)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t2-sp232",
    topicNumber: 2,
    topic: "Tambah dan Tolak",
    subtopic: "Tolak Lagi",
    skCode: "2.3",
    skTitle: "Tolak dalam Lingkungan 100",
    spCode: "2.3.2",
    spTitle: "Menolak dua nombor dengan kumpul semula dalam lingkungan 100",
    title: "Tolak Lagi: Bentuk Lazim & Mengumpul Semula (hingga 100)",
    tpLevel: "TP3",
    story: {
      imageUrl: imgKedaiBukuWang,
      text: "Kedai buku sekolah ada 48 buah buku cerita. Pada waktu pagi, murid-murid telah membeli 15 buah buku. Berapakah baki buku cerita yang masih tinggal?",
      helpContinuation: "Mari kita susun nombor mengikut Rumah Puluh dan Sa dalam bentuk lazim!",
      dialogue: "Ingat ya {student_name}, bila mencari 'baki' atau 'tinggal berapa', kita guna operasi TOLAK (−)!"
    },
    iCanStatement: "Saya boleh menolak dua nombor dalam lingkungan 100 dengan menyusun Rumah Puluh dan Sa.",
    cpa: {
      concrete: {
        title: "Susun Mengikut Rumah Puluh dan Sa",
        explanation: "Tulis 48 di atas dan 15 di bawah. Sentiasa mula menolak di lajur kanan iaitu Rumah SA dahulu (8 − 5 = 3), kemudian Rumah PULUH (4 − 1 = 3).",
        visual: {
          type: "vertical_subtraction",
          top: 48,
          bottom: 15,
          showAnswer: true,
          caption: "Sa: 8 − 5 = 3 · Puluh: 4 − 1 = 3 → Baki 33 buku!"
        }
      },
      pictorial: {
        title: "Tolak dengan Mengumpul Semula",
        explanation: "Jika digit Sa di atas lebih kecil daripada di bawah (contoh 52 − 17), kita pinjam 1 Puluh (10 Sa) daripada Rumah Puluh. Jadi 12 − 7 = 5, dan baki Puluh 4 − 1 = 3.",
        visual: {
          type: "vertical_subtraction",
          top: 52,
          bottom: 17,
          showAnswer: true,
          caption: "52 − 17 = 35 (dengan mengumpul semula)"
        }
      },
      abstract: {
        title: "Langkah Emas Bentuk Lazim Tolak",
        explanation: "1. Nombor besar di atas, nombor kecil di bawah.\n2. Tolak Rumah SA dahulu.\n3. Tolak Rumah PULUH seterusnya.",
        key_term: "Bentuk Lazim",
        key_definition: "Susunan menegak mengikut lajur Puluh dan Sa bagi memudahkan kiraan tolak."
      }
    },
    workedExample: {
      problem: "Selesaikan 52 − 17 dalam bentuk lazim.",
      visual: { type: "vertical_subtraction", top: 52, bottom: 17, showAnswer: true },
      steps: [
        "Susun 52 di atas dan 17 di bawah mengikut lajur Puluh dan Sa.",
        "Di Rumah Sa: 2 kecil daripada 7. Pinjam 1 Puluh daripada 5 (5 tinggal 4).",
        "10 + 2 = 12 Sa. Kini tolak: 12 − 7 = 5.",
        "Di Rumah Puluh: 4 − 1 = 3. Jawapan akhir ialah 35."
      ],
      commonMistake: "Murid tersilap kira 7 − 2 = 5 atau terlupa kurangkan digit Puluh selepas meminjam.",
      correctReasoning: "Sentiasa tolak nombor atas dengan bawah — jika tidak cukup, pinjam 1 Puluh!"
    },
    practice: {
      widget_type: "quiz_wheel",
      instruction: "Pusing Roda Cabaran untuk menjawab soalan tolak dalam lingkungan 100!",
      seed_data: {
        instruction: "Pusing roda dan selesaikan soalan tolak (mula dari Rumah Sa dahulu).",
        questions: [
          {
            question: "Berapakah baki bagi 39 − 14?",
            options: ["23", "25", "26"],
            correct_index: 1,
            explanation: "Sa: 9 − 4 = 5. Puluh: 3 − 1 = 2. Jawapannya 25."
          },
          {
            question: "Kira 40 − 10.",
            options: ["20", "30", "50"],
            correct_index: 1,
            explanation: "4 Puluh tolak 1 Puluh tinggal 3 Puluh, iaitu 30."
          },
          {
            question: "Ayah ada 32 mangga. 8 biji diberi kepada jiran. Berapa biji tinggal?",
            options: ["24 biji", "26 biji", "40 biji"],
            correct_index: 0,
            explanation: "32 − 8 = 24 biji mangga."
          }
        ]
      }
    },
    questions: [
      {
        stem: "Lihat bentuk lazim di bawah. Berapakah hasil bagi 67 − 23?",
        visual: { type: "vertical_subtraction", top: 67, bottom: 23, showAnswer: false },
        options: ["44", "43", "34", "90"],
        correct_index: 0,
        explanation: "Sa: 7 − 3 = 4. Puluh: 6 − 2 = 4. Jawapannya 44.",
        tp_level: "TP2",
        misconception_tag: "subtraction_no_regroup"
      },
      {
        stem: "Apabila menolak dalam bentuk lazim, rumah manakah yang mesti ditolak dahulu?",
        visual: { type: "vertical_subtraction", top: 48, bottom: 15, showAnswer: false },
        options: ["Rumah Puluh", "Rumah Sa", "Mana-mana dahulu", "Nombor paling besar"],
        correct_index: 1,
        explanation: "Kita sentiasa mula dari sebelah kanan iaitu Rumah Sa.",
        tp_level: "TP1",
        misconception_tag: "column_order"
      },
      {
        stem: "Kira baki bagi 43 − 16.",
        visual: { type: "vertical_subtraction", top: 43, bottom: 16, showAnswer: false },
        options: ["33", "37", "27", "29"],
        correct_index: 2,
        explanation: "Pinjam 1 Puluh: 13 − 6 = 7, dan 3 − 1 = 2. Jawapannya 27.",
        tp_level: "TP3",
        misconception_tag: "subtraction_regrouping"
      },
      {
        stem: "Sebuah bas ada 35 murid. 12 orang turun di sekolah. Berapa murid masih ada di dalam bas?",
        visual: { type: "vertical_subtraction", top: 35, bottom: 12, showAnswer: false },
        options: ["47 orang", "22 orang", "24 orang", "23 orang"],
        correct_index: 3,
        explanation: "Sa: 5 − 2 = 3. Puluh: 3 − 1 = 2. Masih tinggal 23 orang murid.",
        tp_level: "TP4",
        misconception_tag: "word_problem_subtraction"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Tolak digunakan untuk mencari baki, beza, atau bilangan yang tinggal.",
        "Susun mengikut lajur Puluh dan Sa, lalu mula dari Rumah SA.",
        "Jika Sa di atas kecil, pinjam 1 Puluh (tukar jadi 10 Sa)."
      ],
      memoryTip: "Mula dari SA di kanan! Tak cukup? Pinjam 1 dari jiran PULUH!",
      flashcards: [
        { term: "Kata Kunci Tolak", definition: "Baki, tinggal, beza, kurang daripada." },
        { term: "Kumpul Semula", definition: "Menukar 1 Puluh menjadi 10 Sa apabila Sa tidak cukup." },
        { term: "50 − 20", definition: "30 (5 Puluh tolak 2 Puluh)." }
      ]
    },
    badgeName: "Pakar Bentuk Lazim",
    celebrationMessage: "Syabas {student_name}! Kamu sangat teliti menyelesaikan bentuk lazim tolak."
  }),

  // ===========================================================================
  // TOPIK 3: PECAHAN — 1/2, 1/4, 2/4, 3/4 (SP 3.1.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t3-sp311",
    topicNumber: 3,
    topic: "Pecahan",
    subtopic: "Kenali Pecahan",
    skCode: "3.1",
    skTitle: "Konsep Perdua dan Perempat Pecahan Wajar",
    spCode: "3.1.1",
    spTitle: "Mengenal pasti satu perdua, satu perempat, dua perempat dan tiga perempat",
    title: "Kenali Pecahan: Setengah (1/2) dan Suku (1/4, 2/4, 3/4)",
    tpLevel: "TP3",
    story: {
      imageUrl: imgPizaPecahan,
      text: "Ibu memotong sekeping piza panas kepada 4 bahagian yang SAMA BESAR untuk dikongsi bersama Zaki dan adiknya. Zaki makan 1 bahagian daripada 4 bahagian tersebut.",
      helpContinuation: "Mari kita kenali nama setiap potongan piza yang sama besar menggunakan pecahan Tahun 1!",
      dialogue: "Mmm sedapnya piza! Ingat ya {student_name}: dalam pecahan, semua potongan MESTI SAMA BESAR!"
    },
    iCanStatement: "Saya boleh mengenal pasti satu perdua (setengah), satu perempat (suku), dua perempat dan tiga perempat.",
    cpa: {
      concrete: {
        title: "Syarat Wajib Pecahan: Sama Besar",
        explanation: "Bandingkan dua bulatan di bawah. Bulatan kiri dipotong sama besar (sah pecahan), manakala bulatan kanan dipotong tidak sama besar (BUKAN pecahan).",
        visual: {
          type: "fraction_visual",
          items: [
            { numerator: 1, denominator: 2, label: "Sama Besar (Sah 1/2)" },
            { unequal: true, label: "Tidak Sama Besar (Bukan Pecahan)" }
          ],
          caption: "Semua bahagian pecahan mesti mempunyai saiz yang adil dan sama besar!"
        }
      },
      pictorial: {
        title: "4 Pecahan Penting KSSR Tahun 1",
        explanation: "Perhatikan bahagian berwarna hijau pada setiap bulatan pecahan di bawah:",
        visual: {
          type: "fraction_visual",
          items: [
            { numerator: 1, denominator: 2, label: "Satu perdua (Setengah)" },
            { numerator: 1, denominator: 4, label: "Satu perempat (Suku)" },
            { numerator: 2, denominator: 4, label: "Dua perempat" },
            { numerator: 3, denominator: 4, label: "Tiga perempat (Tiga suku)" }
          ],
          caption: "Lihat: Dua perempat (2/4) sama besar dengan Satu perdua (Setengah)!"
        }
      },
      abstract: {
        title: "Menyebut Pecahan dengan Tepat",
        explanation: "Sebut bilangan bahagian berlorek dahulu, diikuti jumlah semua bahagian sama besar (contoh: 3 daripada 4 bahagian = Tiga perempat).",
        key_term: "Setengah & Suku",
        key_definition: "Setengah ialah 1 daripada 2 bahagian sama besar (1/2). Suku ialah 1 daripada 4 bahagian sama besar (1/4)."
      }
    },
    workedExample: {
      problem: "Sebiji kek dipotong kepada 4 bahagian sama besar. Faris makan 3 bahagian (berwarna hijau). Apakah pecahannya?",
      visual: {
        type: "fraction_visual",
        items: [{ numerator: 3, denominator: 4, label: "3 daripada 4 bahagian" }]
      },
      steps: [
        "Semak: semua 4 potongan kek adalah sama besar.",
        "Jumlah semua bahagian = 4 (perempat).",
        "Bahagian yang dimakan = 3.",
        "Maka pecahannya ialah TIGA PEREMPAT (tiga suku)."
      ],
      commonMistake: "Murid tertukar antara satu perempat (1 bahagian) dengan tiga perempat (3 bahagian).",
      correctReasoning: "Bilang bahagian berwarna hijau dahulu, baru sebut jumlah semua potongan."
    },
    practice: {
      widget_type: "fraction_slicer",
      instruction: "Lorekkan pecahan satu perempat (1/4) pada bentuk bulatan di bawah.",
      seed_data: {
        target_fraction: "1/4",
        shape_type: "circle"
      }
    },
    questions: [
      {
        stem: "Lihat gambarajah di bawah. Apakah nama lain bagi pecahan 'satu perdua'?",
        visual: {
          type: "fraction_visual",
          items: [{ numerator: 1, denominator: 2, label: "1 daripada 2 bahagian" }]
        },
        options: ["Suku", "Setengah", "Tiga suku", "Penuh"],
        correct_index: 1,
        explanation: "Satu perdua (1/2) juga disebut sebagai setengah atau separuh.",
        tp_level: "TP1",
        misconception_tag: "fraction_half_name"
      },
      {
        stem: "1 daripada 4 bahagian sama besar (berwarna hijau) dipanggil apa?",
        visual: {
          type: "fraction_visual",
          items: [{ numerator: 1, denominator: 4, label: "1 daripada 4 bahagian" }]
        },
        options: ["Satu perempat (suku)", "Satu perdua", "Tiga perempat", "Empat perempat"],
        correct_index: 0,
        explanation: "1 daripada 4 bahagian sama besar ialah satu perempat atau suku.",
        tp_level: "TP2",
        misconception_tag: "fraction_quarter"
      },
      {
        stem: "Bandingkan dua gambarajah ini. Dua perempat (2/4) adalah sama saiz dengan...",
        visual: {
          type: "fraction_visual",
          items: [
            { numerator: 2, denominator: 4, label: "Dua perempat" },
            { numerator: 1, denominator: 2, label: "Sama saiz dengan?" }
          ]
        },
        options: ["Satu perempat", "Tiga perempat", "Satu perdua (setengah)", "Kosong"],
        correct_index: 2,
        explanation: "Dua perempat menutup tepat separuh bulatan — sama dengan setengah!",
        tp_level: "TP4",
        misconception_tag: "equivalent_half_two_quarters"
      },
      {
        stem: "Lihat bulatan yang dipotong ini. Adakah bahagian kecil itu satu perdua?",
        visual: {
          type: "fraction_visual",
          items: [{ unequal: true, label: "Potongan ini sama besar?" }]
        },
        options: [
          "Ya, kerana ada 2 bahagian",
          "Ya, kerana bentuknya bulat",
          "Tidak, kerana ada 4 bahagian",
          "Tidak, kerana kedua-dua bahagian tidak sama besar"
        ],
        correct_index: 3,
        explanation: "Syarat utama pecahan ialah semua bahagian mesti sama besar.",
        tp_level: "TP3",
        misconception_tag: "equal_parts_rule"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Semua bahagian dalam pecahan mesti SAMA BESAR.",
        "1 daripada 2 = Satu perdua (Setengah); 1 daripada 4 = Satu perempat (Suku).",
        "2 daripada 4 (Dua perempat) sama besar dengan setengah; 3 daripada 4 = Tiga perempat."
      ],
      memoryTip: "Pecahan MESTI adil sama besar — 2 jadi setengah, 4 jadi suku!",
      flashcards: [
        { term: "Satu Perdua", definition: "1 daripada 2 bahagian sama besar (setengah)." },
        { term: "Satu Perempat", definition: "1 daripada 4 bahagian sama besar (suku)." },
        { term: "Tiga Perempat", definition: "3 daripada 4 bahagian sama besar (tiga suku)." }
      ]
    },
    badgeName: "Chef Pecahan Adil",
    celebrationMessage: "Hebat {student_name}! Kamu kini tahu membezakan setengah, suku, dua perempat dan tiga perempat."
  }),

  // ===========================================================================
  // TOPIK 4: WANG — DUIT SYILING & WANG KERTAS HINGGA RM10 (SP 4.1.1 & 4.1.2)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t4-sp411",
    topicNumber: 4,
    topic: "Wang",
    subtopic: "Kenali Wang",
    skCode: "4.1",
    skTitle: "Wang Kertas dan Duit Syiling",
    spCode: "4.1.1",
    spTitle: "Mengenal pasti mata wang Malaysia dalam bentuk syiling dan wang kertas",
    title: "Kenali Duit Syiling dan Wang Kertas Malaysia (hingga RM10)",
    tpLevel: "TP2",
    story: {
      imageUrl: imgKedaiBukuWang,
      text: "Nurin mahu membeli sebatang pensel (50 sen) dan buku nota (RM1) di kedai buku sekolah. Jom lihat duit syiling dan wang kertas Malaysia yang ada di tangannya!",
      helpContinuation: "Mari kita cam warna dan nilai setiap duit syiling dan wang kertas hingga RM10.",
      dialogue: "Hai {student_name}! Bila kita kenal warna dan nilai duit Malaysia, senang kita membeli di kantin!"
    },
    iCanStatement: "Saya boleh mengenal pasti duit syiling (5 sen–50 sen) dan wang kertas Malaysia (RM1, RM5, RM10).",
    cpa: {
      concrete: {
        title: "4 Duit Syiling Malaysia",
        explanation: "5 sen dan 10 sen berwarna PERAK. 20 sen dan 50 sen berwarna EMAS (50 sen paling besar).",
        visual: {
          type: "money_visual",
          items: ["5sen", "10sen", "20sen", "50sen"],
          caption: "Perak: 5 sen & 10 sen · Emas: 20 sen & 50 sen"
        }
      },
      pictorial: {
        title: "3 Wang Kertas Tahun 1 (hingga RM10)",
        explanation: "Setiap wang kertas Malaysia ada warna berbeza supaya mudah dicam: RM1 Biru, RM5 Hijau, dan RM10 Merah.",
        visual: {
          type: "money_visual",
          items: ["RM1", "RM5", "RM10"],
          caption: "RM1 Biru (Wau) · RM5 Hijau (Enggang) · RM10 Merah (Rafflesia)"
        }
      },
      abstract: {
        title: "Hubungan 100 sen = RM1",
        explanation: "Simbol 'RM' ditulis di depan nombor (RM5). Perkataan 'sen' ditulis di belakang nombor (50 sen). Ingat: dua keping 50 sen = 100 sen = RM1!",
        key_term: "100 sen = RM1",
        key_definition: "Gabungan syiling berjumlah 100 sen sama nilai dengan sekeping wang kertas RM1."
      }
    },
    workedExample: {
      problem: "Amir ada sekeping RM1, sekeping 50 sen dan sekeping 20 sen. Berapakah jumlah wang Amir?",
      visual: {
        type: "money_visual",
        items: ["RM1", "50sen", "20sen"],
        caption: "RM1 + 50 sen + 20 sen = RM1 dan 70 sen"
      },
      steps: [
        "Kenal pasti wang kertas biru = RM1.",
        "Jumlahkan syiling dahulu: 50 sen + 20 sen = 70 sen.",
        "Gabungkan Ringgit dan Sen: RM1 dan 70 sen (RM1.70)."
      ],
      commonMistake: "Murid tersilap campur nombor Ringgit dengan sen (50 sen + RM1 ≠ 51 sen).",
      correctReasoning: "Asingkan kiraan Ringgit (RM) dan kiraan sen sebelum menyebut jumlah."
    },
    practice: {
      widget_type: "drag_and_drop",
      instruction: "Isihkan wang Malaysia ke dalam tabung Duit Syiling dan Wang Kertas.",
      seed_data: {
        instruction: "Pilih setiap nilai wang dan letakkan ke dalam tabung yang betul!",
        items: [
          { id: "w1", label: "50 sen (Emas)", category: "syiling" },
          { id: "w2", label: "10 sen (Perak)", category: "syiling" },
          { id: "w3", label: "RM1 (Biru)", category: "kertas" },
          { id: "w4", label: "RM5 (Hijau)", category: "kertas" },
          { id: "w5", label: "RM10 (Merah)", category: "kertas" }
        ],
        targets: [
          { category: "syiling", title: "Duit Syiling (sen)" },
          { category: "kertas", title: "Wang Kertas (RM)" }
        ]
      }
    },
    questions: [
      {
        stem: "Lihat wang kertas Malaysia ini. Apakah warna bagi wang kertas RM5?",
        visual: { type: "money_visual", items: ["RM1", "RM5", "RM10"] },
        options: ["Biru", "Hijau", "Merah", "Kuning"],
        correct_index: 1,
        explanation: "Wang kertas RM5 berwarna hijau dengan gambar burung enggang.",
        tp_level: "TP1",
        misconception_tag: "note_color_rm5"
      },
      {
        stem: "Berapa keping syiling 50 sen yang sama nilai dengan RM1?",
        visual: { type: "money_visual", items: ["50sen", "50sen", "RM1"], caption: "50 sen + 50 sen = 100 sen" },
        options: ["1 keping", "5 keping", "2 keping", "10 keping"],
        correct_index: 2,
        explanation: "2 keping 50 sen = 100 sen = RM1.",
        tp_level: "TP3",
        misconception_tag: "coin_conversion_rm1"
      },
      {
        stem: "Lihat warna duit syiling di bawah. Yang manakah berwarna PERAK?",
        visual: { type: "money_visual", items: ["10sen", "20sen", "50sen"] },
        options: ["10 sen", "20 sen", "50 sen", "RM1"],
        correct_index: 0,
        explanation: "Syiling 5 sen dan 10 sen berwarna perak; 20 sen dan 50 sen berwarna emas.",
        tp_level: "TP2",
        misconception_tag: "coin_color"
      },
      {
        stem: "Hana beli pemadam berharga 60 sen. Dia bayar dengan syiling di bawah (70 sen). Berapakah bakinya?",
        visual: { type: "money_visual", items: ["50sen", "20sen"], caption: "Wang dibayar = 70 sen · Harga pemadam = 60 sen" },
        options: ["20 sen", "5 sen", "15 sen", "10 sen"],
        correct_index: 3,
        explanation: "70 sen − 60 sen = 10 sen baki.",
        tp_level: "TP4",
        misconception_tag: "money_change_sen"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Duit syiling: 5 sen & 10 sen (perak), 20 sen & 50 sen (emas).",
        "Wang kertas Tahun 1: RM1 (biru), RM5 (hijau), RM10 (merah).",
        "100 sen sama nilai dengan RM1."
      ],
      memoryTip: "RM1 Biru, RM5 Hijau, RM10 Merah!",
      flashcards: [
        { term: "RM1", definition: "Wang kertas biru · sama nilai dengan 100 sen." },
        { term: "RM5", definition: "Wang kertas hijau bergambar Burung Enggang." },
        { term: "RM10", definition: "Wang kertas merah bergambar Bunga Rafflesia." }
      ]
    },
    badgeName: "Pengurus Wang Cilik",
    celebrationMessage: "Hebat {student_name}! Kamu kini bijak mengecam wang Malaysia dan mengira baki."
  }),

  // ===========================================================================
  // TOPIK 5: MASA DAN WAKTU — HARI, BULAN & MUKA JAM
  // ===========================================================================
  buildKssrLesson(KENALI_WAKTU_DRAFT),
  buildKssrLesson({
    id: "kssr-m1-t5-sp522",
    topicNumber: 5,
    topic: "Masa dan Waktu",
    subtopic: "Kenali Jam dan Masa",
    skCode: "5.2",
    skTitle: "Muka Jam",
    spCode: "5.2.2",
    spTitle: "Mengenal pasti dan menyatakan 'setengah', 'suku' dan 'tiga suku' berdasarkan muka jam",
    title: "Kenali Waktu Sehari, Hari, Bulan dan Muka Jam",
    tpLevel: "TP3",
    story: {
      imageUrl: imgKelasJamBentuk,
      text: "Loceng sekolah berbunyi tepat pukul 7 pagi! Cuba tengok jam dinding besar di dalam kelas Tahun 1 — jarum pendek di 7 dan jarum panjang di 12.",
      helpContinuation: "Mari belajar membaca jarum pendek (Jam) dan jarum panjang (Minit) dengan tepat!",
      dialogue: "Tik, tok! Hai {student_name}, jom jadi pakar membaca jam analog bersama-sama!"
    },
    iCanStatement: "Saya boleh menyebut waktu pukul tepat, suku, setengah dan tiga suku pada muka jam serta urutan hari dan bulan.",
    cpa: {
      concrete: {
        title: "Kenali Jarum Pendek & Jarum Panjang",
        explanation: "Jarum PENDEK (merah) menunjuk JAM. Jarum PANJANG (hijau) menunjuk MINIT. Pada jam di bawah, pukul 7 tepat!",
        visual: {
          type: "analog_clock",
          clocks: [{ hour: 7, minute: 0, label: "Pukul 7 (Tepat)" }]
        }
      },
      pictorial: {
        title: "4 Kedudukan Utama Jarum Panjang (Tahun 1)",
        explanation: "Perhatikan kawasan berwarna hijau pada 4 muka jam di bawah: 12 = Tepat, 3 = Suku, 6 = Setengah, 9 = Tiga suku.",
        visual: {
          type: "analog_clock",
          clocks: [
            { hour: 3, minute: 0, label: "Di 12 · Tepat" },
            { hour: 3, minute: 15, label: "Di 3 · Suku" },
            { hour: 3, minute: 30, label: "Di 6 · Setengah" },
            { hour: 3, minute: 45, label: "Di 9 · Tiga Suku" }
          ]
        }
      },
      abstract: {
        title: "Hari dalam Seminggu & Bulan dalam Setahun",
        explanation: "• 7 hari seminggu: Ahad, Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu.\n• 12 bulan setahun: Januari hingga Disember.",
        key_term: "Jarum Jam & Jarum Minit",
        key_definition: "Jarum pendek tunjuk jam; jarum panjang di 12 (tepat), 3 (suku), 6 (setengah), 9 (tiga suku)."
      }
    },
    workedExample: {
      problem: "Lihat muka jam ini: jarum pendek antara 8 dan 9, jarum panjang di 6. Pukul berapakah sekarang?",
      visual: {
        type: "analog_clock",
        clocks: [{ hour: 8, minute: 30, label: "Pukul Lapan Setengah" }]
      },
      steps: [
        "Lihat jarum pendek (merah): sudah melepasi 8 → pukul 8.",
        "Lihat jarum panjang (hijau): tepat di nombor 6 → setengah.",
        "Gabungkan bacaan: PUKUL LAPAN SETENGAH."
      ],
      commonMistake: "Murid membaca nombor 9 apabila jarum pendek berada di tengah antara 8 dan 9.",
      correctReasoning: "Sentiasa baca nombor yang telah dilepasi (8), bukan nombor di hadapan (9)."
    },
    practice: {
      widget_type: "matching_cards",
      instruction: "Padankan kedudukan jarum jam dengan maksud yang betul.",
      seed_data: {
        instruction: "Pilih kad kiri dan padankan dengan maksud di kanan!",
        pairs: [
          { left: "Jarum pendek", right: "Menunjukkan jam" },
          { left: "Jarum panjang di 12", right: "Pukul tepat" },
          { left: "Jarum panjang di 3", right: "Suku jam" },
          { left: "Jarum panjang di 6", right: "Setengah jam" }
        ]
      }
    },
    questions: [
      {
        stem: "Lihat muka jam di bawah. Apakah yang ditunjukkan oleh jarum PENDEK (merah)?",
        visual: { type: "analog_clock", clocks: [{ hour: 2, minute: 0, label: "Perhatikan jarum merah" }] },
        options: ["Minit", "Jam", "Saat", "Hari"],
        correct_index: 1,
        explanation: "Jarum pendek (merah) menunjukkan jam.",
        tp_level: "TP1",
        misconception_tag: "clock_hands"
      },
      {
        stem: "Pukul berapakah yang ditunjukkan oleh muka jam ini?",
        visual: { type: "analog_clock", clocks: [{ hour: 4, minute: 0, label: "Pukul berapa?" }] },
        options: ["Pukul 4", "Pukul 12", "Pukul 4 setengah", "Pukul 4 suku"],
        correct_index: 0,
        explanation: "Jarum pendek di 4 dan jarum panjang di 12 bermaksud Pukul 4 tepat.",
        tp_level: "TP2",
        misconception_tag: "clock_oclock"
      },
      {
        stem: "Isnin → Selasa → Rabu → Khamis → [ ? ]. Apakah hari selepas Khamis?",
        visual: { type: "analog_clock", clocks: [{ hour: 7, minute: 0, label: "7 Hari dalam Seminggu" }], caption: "Ahad · Isnin · Selasa · Rabu · Khamis · ___ · Sabtu" },
        options: ["Rabu", "Sabtu", "Jumaat", "Ahad"],
        correct_index: 2,
        explanation: "Selepas hari Khamis ialah hari Jumaat.",
        tp_level: "TP2",
        misconception_tag: "days_of_week"
      },
      {
        stem: "Jarum panjang menunjuk tepat ke nombor 9 seperti rajah di bawah. Ini pecahan jam apa?",
        visual: { type: "analog_clock", clocks: [{ hour: 1, minute: 45, label: "Jarum panjang di 9" }] },
        options: ["Suku jam", "Setengah jam", "Tepat jam", "Tiga suku jam"],
        correct_index: 3,
        explanation: "Kawasan hijau merangkumi 3 daripada 4 bahagian jam, iaitu tiga suku jam.",
        tp_level: "TP3",
        misconception_tag: "three_quarters_hour"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Jarum pendek tunjuk JAM, jarum panjang tunjuk MINIT.",
        "12 = Tepat, 3 = Suku, 6 = Setengah, 9 = Tiga suku.",
        "Seminggu ada 7 hari dan setahun ada 12 bulan."
      ],
      memoryTip: "12 Tepat, 3 Suku, 6 Setengah, 9 Tiga Suku!",
      flashcards: [
        { term: "Setengah Jam", definition: "Jarum panjang menunjuk tepat ke nombor 6." },
        { term: "Suku Jam", definition: "Jarum panjang menunjuk tepat ke nombor 3." },
        { term: "Bulan Ke-12", definition: "Disember (bulan terakhir dalam setahun)." }
      ]
    },
    badgeName: "Penjaga Masa Tepati Janji",
    celebrationMessage: "Tahniah {student_name}! Kamu kini pandai membaca muka jam dan urutan hari serta bulan."
  }),

  // ===========================================================================
  // TOPIK 6: PANJANG, JISIM & ISI PADU CECAIR — UNIT BUKAN PIAWAI (SP 6.1.1 & 6.1.2)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t6-sp612",
    topicNumber: 6,
    topic: "Panjang, Jisim dan Isi Padu Cecair",
    subtopic: "Ukur dan Banding Panjang Objek",
    skCode: "6.1",
    skTitle: "Unit Relatif untuk Mengukur Panjang, Jisim dan Isi Padu Cecair",
    spCode: "6.1.2",
    spTitle: "Membuat pengukuran, penimbangan dan penyukatan objek menggunakan unit bukan piawai",
    title: "Ukur Panjang, Timbang Jisim & Sukat Isi Padu (Unit Bukan Piawai)",
    tpLevel: "TP3",
    story: {
      visual: {
        type: "measure_visual",
        mode: "length_clips",
        labelTop: "Pensel",
        clipsTop: 5,
        labelBottom: "Pemadam",
        clipsBottom: 2,
        caption: "Detektif Sukatan Tahun 1 mengukur pensel dan pemadam menggunakan klip kertas!"
      },
      text: "Cikgu Matematik mengajak murid Tahun 1 bermain detektif sukatan! Mereka mengukur pensel guna klip kertas, menimbang buah pada neraca, dan menyukat air guna cawan.",
      helpContinuation: "Dalam Tahun 1 KSSR, kita belajar menyukat menggunakan objek di sekeliling (unit bukan piawai)!",
      dialogue: "Seronoknya {student_name}! Klip kertas, guli dan cawan semuanya boleh jadi alat pengukur kita!"
    },
    iCanStatement: "Saya boleh mengukur panjang, menimbang jisim dan menyukat isi padu cecair menggunakan unit bukan piawai.",
    cpa: {
      concrete: {
        title: "Ukur Panjang (Klip Kertas) & Timbang Jisim (Neraca)",
        explanation: "Pada neraca timbang, objek yang lebih BERAT akan turun ke bawah manakala objek RINGAN naik ke atas.",
        visual: {
          type: "measure_visual",
          mode: "balance_scale",
          leftLabel: "Tembikai (Berat)",
          rightLabel: "Epal (Ringan)",
          caption: "Dulang tembikai turun ke bawah → Tembikai lebih BERAT daripada epal!"
        }
      },
      pictorial: {
        title: "Sukat Isi Padu Cecair (Cawan)",
        explanation: "Kita menyukat air atau jus menggunakan cawan yang sama saiz. Lihat rajah: 1 botol jus mengisi penuh 5 gelas.",
        visual: {
          type: "measure_visual",
          mode: "volume_cups",
          bottles: 1,
          cups: 5,
          caption: "Isi padu 1 botol jus = 5 gelas sama besar"
        }
      },
      abstract: {
        title: "Syarat Adil Unit Bukan Piawai",
        explanation: "Sentiasa gunakan unit yang SAMA saiz (semua klip kertas sama besar, atau semua cawan sama saiz) dan susun rapat tanpa ruang kosong.",
        key_term: "Unit Bukan Piawai",
        key_definition: "Objek harian seperti jengkal, klip kertas, guli dan cawan yang digunakan untuk menyukat."
      }
    },
    workedExample: {
      problem: "Panjang pensel ialah 5 klip kertas. Panjang pemadam ialah 2 klip kertas. Objek manakah lebih panjang?",
      visual: {
        type: "measure_visual",
        mode: "length_clips",
        labelTop: "Pensel",
        clipsTop: 5,
        labelBottom: "Pemadam",
        clipsBottom: 2
      },
      steps: [
        "Pastikan kedua-dua objek diukur dengan klip kertas yang sama saiz.",
        "Bilang klip kertas: Pensel = 5, Pemadam = 2.",
        "5 lebih banyak daripada 2, jadi PENSEL lebih panjang (beza 3 klip kertas)."
      ],
      commonMistake: "Menyusun klip kertas secara renggang sehingga kiraan menjadi salah.",
      correctReasoning: "Susun unit hujung-ke-hujung secara rapat dan lurus."
    },
    practice: {
      widget_type: "drag_and_drop",
      instruction: "Isihkan alat bukan piawai mengikut jenis sukatan yang betul.",
      seed_data: {
        instruction: "Letakkan setiap alat ke dalam kumpulan sukatan yang sesuai!",
        items: [
          { id: "u1", label: "Jengkal tangan", category: "panjang" },
          { id: "u2", label: "Klip kertas", category: "panjang" },
          { id: "u3", label: "Guli & Neraca", category: "jisim" },
          { id: "u4", label: "Cawan air", category: "isipadu" }
        ],
        targets: [
          { category: "panjang", title: "Ukur Panjang" },
          { category: "jisim", title: "Timbang Jisim" },
          { category: "isipadu", title: "Sukat Isi Padu Air" }
        ]
      }
    },
    questions: [
      {
        stem: "Alat manakah yang paling sesuai untuk menyukat isi padu air di dalam baldi?",
        visual: { type: "measure_visual", mode: "volume_cups", bottles: 1, cups: 4, caption: "Menyukat cecair" },
        options: ["Klip kertas", "Cawan", "Jengkal", "Pemadam"],
        correct_index: 1,
        explanation: "Cawan digunakan untuk menyukat cecair seperti air.",
        tp_level: "TP1",
        misconception_tag: "volume_unit_choice"
      },
      {
        stem: "Lihat neraca timbang di bawah. Dulang tembikai turun ke bawah. Ini bermaksud...",
        visual: { type: "measure_visual", mode: "balance_scale", leftLabel: "Tembikai", rightLabel: "Epal" },
        options: [
          "Tembikai lebih berat daripada epal",
          "Epal lebih berat daripada tembikai",
          "Kedua-duanya sama berat",
          "Tembikai lebih ringan"
        ],
        correct_index: 0,
        explanation: "Objek yang lebih berat akan menarik dulang neraca turun ke bawah.",
        tp_level: "TP2",
        misconception_tag: "balance_scale_heavier"
      },
      {
        stem: "Lihat rajah ukuran meja (8 klip) dan buku (4 klip). Pernyataan manakah betul?",
        visual: {
          type: "measure_visual",
          mode: "length_clips",
          labelTop: "Meja",
          clipsTop: 8,
          labelBottom: "Buku",
          clipsBottom: 4
        },
        options: [
          "Buku lebih panjang daripada meja",
          "Meja dan buku sama panjang",
          "Meja lebih panjang daripada buku",
          "Meja lebih pendek"
        ],
        correct_index: 2,
        explanation: "8 lebih banyak daripada 4, maka meja lebih panjang daripada buku.",
        tp_level: "TP2",
        misconception_tag: "compare_length_nonstandard"
      },
      {
        stem: "1 botol jus penuh 5 gelas. Jika ada 2 botol jus seperti gambar di bawah, berapa gelas semuanya?",
        visual: { type: "measure_visual", mode: "volume_cups", bottles: 2, cups: 10, caption: "5 gelas + 5 gelas = ?" },
        options: ["5 gelas", "7 gelas", "8 gelas", "10 gelas"],
        correct_index: 3,
        explanation: "5 gelas + 5 gelas = 10 gelas jus.",
        tp_level: "TP4",
        misconception_tag: "volume_doubling"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Panjang diukur guna jengkal atau klip kertas.",
        "Jisim ditimbang guna neraca bersama guli atau blok.",
        "Isi padu cecair disukat guna cawan atau gelas sama saiz."
      ],
      memoryTip: "Panjang guna Klip, Berat guna Neraca, Air guna Cawan!",
      flashcards: [
        { term: "Jengkal", definition: "Jarak dari hujung ibu jari ke hujung jari kelingking." },
        { term: "Dulang Turun", definition: "Menunjukkan objek di dulang itu lebih BERAT." },
        { term: "Separuh Penuh", definition: "Paras air berada tepat di tengah bekas." }
      ]
    },
    badgeName: "Detektif Sukatan",
    celebrationMessage: "Syabas {student_name}! Kamu pandai mengukur panjang, menimbang jisim dan menyukat cecair."
  }),

  // ===========================================================================
  // TOPIK 7: BENTUK — BENTUK 3D DAN 2D (SP 7.1.1 & 7.2.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t7-sp711",
    topicNumber: 7,
    topic: "Bentuk",
    subtopic: "Bentuk 3D",
    skCode: "7.1",
    skTitle: "Bentuk Tiga Dimensi",
    spCode: "7.1.1",
    spTitle: "Menamakan bentuk kubus, kuboid, piramid, silinder, kon dan sfera",
    title: "Kenali Bentuk 3D (dan Asas Bentuk 2D)",
    tpLevel: "TP2",
    story: {
      imageUrl: imgKelasJamBentuk,
      text: "Di sudut mainan kelas Tahun 1, ada dadu (kubus), tin (silinder), topi parti (kon), piramid dan bola merah (sfera). Jom kenal nama semua bentuk bongkah 3D dan bentuk rata 2D!",
      helpContinuation: "Perhatikan bentuk-bentuk berwarna di atas meja murid dalam gambar di atas.",
      dialogue: "Hai {student_name}! Cuba lihat blok kayu di atas meja — bentuk mana yang boleh bergolek?"
    },
    iCanStatement: "Saya boleh menamakan 6 bentuk 3D dan 4 bentuk 2D mengikut sukatan KSSR Tahun 1.",
    cpa: {
      concrete: {
        title: "6 Bentuk 3D (Bongkah Boleh Dipegang)",
        explanation: "Perhatikan rupa kesemua 6 bentuk 3D di bawah. Sfera, silinder dan kon mempunyai permukaan melengkung!",
        visual: {
          type: "shapes_visual",
          shapes: [
            { shape: "kubus", label: "Kubus" },
            { shape: "kuboid", label: "Kuboid" },
            { shape: "piramid", label: "Piramid" },
            { shape: "silinder", label: "Silinder" },
            { shape: "kon", label: "Kon" },
            { shape: "sfera", label: "Sfera" }
          ],
          caption: "Bentuk 3D ialah bentuk bongkah yang ada ruang di dalamnya."
        }
      },
      pictorial: {
        title: "4 Bentuk 2D (Bentuk Rata di Kertas)",
        explanation: "Apabila kita menekap permukaan bawah bongkah di atas kertas, kita dapat 4 bentuk rata 2D berikut:",
        visual: {
          type: "shapes_visual",
          shapes: [
            { shape: "segi_empat_sama", label: "Segi Empat Sama" },
            { shape: "segi_empat_tepat", label: "Segi Empat Tepat" },
            { shape: "segi_tiga", label: "Segi Tiga" },
            { shape: "bulatan", label: "Bulatan" }
          ],
          caption: "Bentuk 2D ialah bentuk rata: ada garis lurus atau garis melengkung."
        }
      },
      abstract: {
        title: "Beza Sfera (3D) dan Bulatan (2D)",
        explanation: "Bola ialah SFERA (3D — boleh dipegang dan bergolek). Lukisan rata bulat di atas kertas ialah BULATAN (2D).",
        key_term: "Bucu & Sisi",
        key_definition: "Bucu ialah penjuru tajam tempat dua sisi bertemu."
      }
    },
    workedExample: {
      problem: "Apakah nama bentuk 3D bagi sebiji bola, dan mengapa ia mudah bergolek?",
      visual: {
        type: "shapes_visual",
        shapes: [{ shape: "sfera", label: "Bentuk 3D: Sfera" }]
      },
      steps: [
        "Perhatikan bola — ia bulat seperti bongkah, jadi namanya SFERA.",
        "Sfera ada 1 permukaan melengkung sahaja dan 0 bucu.",
        "Permukaan melengkung membuatkan sfera mudah bergolek."
      ],
      commonMistake: "Memanggil bola sebagai 'bulatan' (2D) atau memanggil kotak panjang sebagai 'kubus'.",
      correctReasoning: "Bola = SFERA (3D). Lukisan rata = BULATAN (2D)."
    },
    practice: {
      widget_type: "drag_and_drop",
      instruction: "Isihkan bentuk di bawah kepada Bentuk 3D (Bongkah) dan Bentuk 2D (Rata).",
      seed_data: {
        instruction: "Pilih setiap bentuk dan letakkan ke dalam kumpulan 3D atau 2D!",
        items: [
          { id: "s1", label: "Kubus (Dadu)", category: "3d" },
          { id: "s2", label: "Silinder (Tin)", category: "3d" },
          { id: "s3", label: "Sfera (Bola)", category: "3d" },
          { id: "s4", label: "Segi Tiga", category: "2d" },
          { id: "s5", label: "Bulatan", category: "2d" }
        ],
        targets: [
          { category: "3d", title: "Bentuk 3D (Bongkah)" },
          { category: "2d", title: "Bentuk 2D (Rata)" }
        ]
      }
    },
    questions: [
      {
        stem: "Apakah nama bentuk 3D berwarna hijau di bawah (seperti sebiji dadu)?",
        visual: { type: "shapes_visual", shapes: [{ shape: "kubus", label: "Apakah nama bentuk ini?" }] },
        options: ["Kuboid", "Kubus", "Kon", "Silinder"],
        correct_index: 1,
        explanation: "Dadu mempunyai 6 muka segi empat sama yang serupa — iaitu Kubus.",
        tp_level: "TP1",
        misconception_tag: "cube_vs_cuboid"
      },
      {
        stem: "Lihat bentuk segi tiga ini. Berapakah bilangan sisi lurus dan bucunya?",
        visual: { type: "shapes_visual", shapes: [{ shape: "segi_tiga", label: "Segi Tiga" }] },
        options: ["3 sisi lurus dan 3 bucu", "4 sisi lurus dan 4 bucu", "1 sisi melengkung", "2 sisi lurus dan 3 bucu"],
        correct_index: 0,
        explanation: "Segi tiga sentiasa ada 3 sisi lurus dan 3 penjuru tajam (bucu).",
        tp_level: "TP2",
        misconception_tag: "triangle_properties"
      },
      {
        stem: "Antara 4 bentuk 3D ini, manakah yang ada 1 permukaan melengkung dan TIADA bucu?",
        visual: {
          type: "shapes_visual",
          shapes: [
            { shape: "kubus", label: "Kubus" },
            { shape: "piramid", label: "Piramid" },
            { shape: "sfera", label: "Sfera" },
            { shape: "kon", label: "Kon" }
          ]
        },
        options: ["Kubus", "Piramid", "Sfera", "Kon"],
        correct_index: 2,
        explanation: "Sfera hanya ada 1 permukaan melengkung dan 0 bucu.",
        tp_level: "TP3",
        misconception_tag: "sphere_properties"
      },
      {
        stem: "Jika kamu menekap tapak bawah tin silinder di atas kertas, apakah bentuk 2D yang terhasil?",
        visual: { type: "shapes_visual", shapes: [{ shape: "silinder", label: "Tin Silinder" }] },
        options: ["Segi tiga", "Segi empat tepat", "Segi empat sama", "Bulatan"],
        correct_index: 3,
        explanation: "Permukaan atas dan bawah silinder berbentuk bulatan.",
        tp_level: "TP4",
        misconception_tag: "3d_to_2d_face"
      }
    ],
    takeaway: {
      summaryPoints: [
        "6 bentuk 3D: Kubus, Kuboid, Piramid, Silinder, Kon dan Sfera.",
        "4 bentuk 2D: Segi empat sama, Segi empat tepat, Segi tiga dan Bulatan.",
        "Bentuk 3D ialah bongkah; bentuk 2D ialah lukisan rata."
      ],
      memoryTip: "Bola itu SFERA (3D), lukisan rata itu BULATAN (2D)!",
      flashcards: [
        { term: "Kubus", definition: "Bentuk 3D seperti dadu dengan 6 muka sama saiz." },
        { term: "Silinder", definition: "Bentuk 3D seperti tin dengan 2 muka bulatan." },
        { term: "Bulatan", definition: "Bentuk 2D dengan 1 sisi melengkung dan 0 bucu." }
      ]
    },
    badgeName: "Pereka Bentuk Pintar",
    celebrationMessage: "Cemerlang {student_name}! Kamu mengenali semua bentuk 3D dan 2D di sekeliling kita."
  }),

  // ===========================================================================
  // TOPIK 8: DATA — GUNDAL & PIKTOGRAF MUDAH (SP 8.1.1 & 8.2.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t8-sp821",
    topicNumber: 8,
    topic: "Data",
    subtopic: "Kenali Piktograf",
    skCode: "8.2",
    skTitle: "Piktograf",
    spCode: "8.2.1",
    spTitle: "Membaca dan memperoleh maklumat daripada piktograf",
    title: "Kumpul Data (Gundal) dan Baca Piktograf Mudah",
    tpLevel: "TP3",
    story: {
      visual: {
        type: "pictograph_visual",
        title: "Buah Kegemaran Kelas Tahun 1 Cerdas",
        rows: [
          { label: "Epal", icon: "apple", count: 5 },
          { label: "Pisang", icon: "banana", count: 3 },
          { label: "Tembikai", icon: "watermelon", count: 6 }
        ],
        legend: "1 gambar buah mewakili 1 orang murid"
      },
      text: "Cikgu Alia melukis jadual gambar buah kegemaran murid Tahun 1 Cerdas di papan putih. Dengan sekali pandang, kita terus nampak buah apa paling ramai suka!",
      helpContinuation: "Mari kita pelajari cara mengumpul data dengan gundal dan membaca carta piktograf!",
      dialogue: "Hai {student_name}! Piktograf itu seperti jadual gambar — bilang gambarnya, terus dapat jawapan!"
    },
    iCanStatement: "Saya boleh mengumpul data dengan gundal serta membaca maklumat daripada piktograf.",
    cpa: {
      concrete: {
        title: "Mengumpul Data dengan Gundal (Ikat 5)",
        explanation: "Lukis 4 garis tegak dan palang garis ke-5 menyerong supaya membentuk 1 ikatan 5. Cara ini kemas dan tidak mudah tersilap kira!",
        visual: {
          type: "pictograph_visual",
          title: "Jadual Gundal Buah Kegemaran",
          showTally: true,
          rows: [
            { label: "Epal", count: 5 },
            { label: "Pisang", count: 3 },
            { label: "Tembikai", count: 6 }
          ],
          legend: "1 ikatan berpalang = 5 murid"
        }
      },
      pictorial: {
        title: "Membaca Piktograf Bergambar",
        explanation: "Bilang gambar pada setiap baris: Epal = 5, Pisang = 3, Tembikai = 6. Paling ramai suka ialah Tembikai!",
        visual: {
          type: "pictograph_visual",
          title: "Piktograf Buah Kegemaran",
          rows: [
            { label: "Epal", icon: "apple", count: 5 },
            { label: "Pisang", icon: "banana", count: 3 },
            { label: "Tembikai", icon: "watermelon", count: 6 }
          ],
          legend: "1 gambar = 1 orang murid"
        }
      },
      abstract: {
        title: "3 Langkah Membaca Piktograf",
        explanation: "1. Baca TAJUK.\n2. Semak PETUNJUK (1 gambar = 1 murid).\n3. Bilang setiap baris untuk cari paling banyak, paling sedikit, beza, dan jumlah.",
        key_term: "Piktograf",
        key_definition: "Jadual atau carta yang menggunakan gambar untuk mewakili bilangan data."
      }
    },
    workedExample: {
      problem: "Berdasarkan piktograf di bawah, berapakah jumlah semua murid yang ditanya?",
      visual: {
        type: "pictograph_visual",
        title: "Buah Kegemaran Tahun 1",
        rows: [
          { label: "Epal", icon: "apple", count: 5 },
          { label: "Pisang", icon: "banana", count: 3 },
          { label: "Tembikai", icon: "watermelon", count: 6 }
        ],
        legend: "1 gambar = 1 murid"
      },
      steps: [
        "Bilang setiap baris: Epal = 5, Pisang = 3, Tembikai = 6.",
        "Tambah dua baris dahulu: 5 + 3 = 8.",
        "Tambah baris ketiga: 8 + 6 = 14 orang murid."
      ],
      commonMistake: "Hanya membilang baris yang paling panjang apabila ditanya jumlah semua.",
      correctReasoning: "'Jumlah semua' bermaksud tambah bilangan daripada SEMUA baris."
    },
    practice: {
      widget_type: "quiz_wheel",
      instruction: "Pusing Roda Cabaran untuk menjawab soalan berdasarkan piktograf buah (Epal: 5, Pisang: 3, Tembikai: 6)!",
      seed_data: {
        instruction: "Rujuk data: Epal = 5, Pisang = 3, Tembikai = 6.",
        questions: [
          {
            question: "Buah apakah yang paling digemari murid?",
            options: ["Epal (5)", "Pisang (3)", "Tembikai (6)"],
            correct_index: 2,
            explanation: "Tembikai ada 6 gambar — paling banyak!"
          },
          {
            question: "Berapakah beza Tembikai (6) dengan Pisang (3)?",
            options: ["2 orang", "3 orang", "9 orang"],
            correct_index: 1,
            explanation: "6 − 3 = 3 orang murid."
          },
          {
            question: "Berapakah jumlah Epal (5) dan Pisang (3)?",
            options: ["8 orang", "2 orang", "11 orang"],
            correct_index: 0,
            explanation: "5 + 3 = 8 orang murid."
          }
        ]
      }
    },
    questions: [
      {
        stem: "Lihat carta bergambar di bawah. Apakah nama carta ini?",
        visual: {
          type: "pictograph_visual",
          title: "Buah Kegemaran",
          rows: [
            { label: "Epal", icon: "apple", count: 4 },
            { label: "Pisang", icon: "banana", count: 2 }
          ],
          legend: "1 gambar = 1 murid"
        },
        options: [
          "Piktograf (carta bergambar)",
          "Neraca timbang",
          "Bentuk tiga dimensi",
          "Wang kertas Malaysia"
        ],
        correct_index: 0,
        explanation: "Piktograf menggunakan gambar bagi mewakili bilangan data.",
        tp_level: "TP1",
        misconception_tag: "pictograph_definition"
      },
      {
        stem: "Lihat satu ikatan gundal berpalang di bawah. Berapakah nilainya?",
        visual: {
          type: "pictograph_visual",
          title: "Ikatan Gundal",
          showTally: true,
          rows: [{ label: "1 Ikatan", count: 5, hideCount: true }],
          legend: "Bilang semua garis termasuk palang merah"
        },
        options: ["4", "5", "6", "10"],
        correct_index: 1,
        explanation: "4 garis tegak + 1 palang menyerong = 5.",
        tp_level: "TP2",
        misconception_tag: "tally_bundle_five"
      },
      {
        stem: "Lihat piktograf haiwan peliharaan ini. Haiwan manakah yang PALING SEDIKIT?",
        visual: {
          type: "pictograph_visual",
          title: "Haiwan Peliharaan Murid",
          rows: [
            { label: "Kucing", icon: "cat", count: 7 },
            { label: "Ikan", icon: "fish", count: 4 },
            { label: "Arnab", icon: "rabbit", count: 2 }
          ],
          legend: "1 gambar = 1 ekor"
        },
        options: ["Kucing", "Ikan", "Arnab", "Sama banyak"],
        correct_index: 2,
        explanation: "Arnab mempunyai 2 gambar sahaja — paling sedikit!",
        tp_level: "TP2",
        misconception_tag: "pictograph_least"
      },
      {
        stem: "Merujuk piktograf yang sama, berapakah JUMLAH semua haiwan peliharaan?",
        visual: {
          type: "pictograph_visual",
          title: "Haiwan Peliharaan Murid",
          rows: [
            { label: "Kucing", icon: "cat", count: 7 },
            { label: "Ikan", icon: "fish", count: 4 },
            { label: "Arnab", icon: "rabbit", count: 2 }
          ],
          legend: "Tambah semua baris: 7 + 4 + 2"
        },
        options: ["11", "12", "14", "13"],
        correct_index: 3,
        explanation: "7 + 4 = 11, kemudian 11 + 2 = 13 ekor haiwan.",
        tp_level: "TP4",
        misconception_tag: "pictograph_total"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Gundal mengira data secara kemas dalam ikatan 5.",
        "Piktograf menggunakan gambar supaya data mudah dibaca.",
        "Sentiasa baca tajuk, petunjuk dan bilang gambar dengan teliti."
      ],
      memoryTip: "Satu ikatan gundal = 5; bilang gambar pada piktograf!",
      flashcards: [
        { term: "Gundal", definition: "Tanda garis untuk mengira data dalam ikatan 5." },
        { term: "Piktograf", definition: "Carta bergambar yang menunjukkan bilangan data." },
        { term: "Beza Data", definition: "Tolak bilangan kecil daripada bilangan besar." }
      ]
    },
    badgeName: "Penganalisis Data Cilik",
    celebrationMessage: "Tahniah {student_name}! Kamu telah menguasai kesemua 8 topik Matematik Tahun 1 KSSR Semakan!"
  })
];

export function findCuratedMathYear1Lesson({ topicName = "", subtopic = "", spCode = "" } = {}) {
  const norm = (v) => String(v || "").toLowerCase().trim();
  const targetSp = norm(spCode);
  const targetSub = norm(subtopic);
  const targetTopic = norm(topicName);

  if (targetSp) {
    const bySp = KSSR_MATEMATIK_TAHUN_1_LESSONS.find((l) => norm(l.meta.sp_code) === targetSp);
    if (bySp) return bySp;
  }

  if (targetSub) {
    const bySub = KSSR_MATEMATIK_TAHUN_1_LESSONS.find(
      (l) => norm(l.meta.subtopic).includes(targetSub) || targetSub.includes(norm(l.meta.subtopic))
    );
    if (bySub) return bySub;
  }

  if (targetTopic) {
    const byTopic = KSSR_MATEMATIK_TAHUN_1_LESSONS.find(
      (l) => norm(l.meta.topic).includes(targetTopic) || targetTopic.includes(norm(l.meta.topic))
    );
    if (byTopic) return byTopic;
  }

  return null;
}
