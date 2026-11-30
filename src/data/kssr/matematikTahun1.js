// src/data/kssr/matematikTahun1.js
// Pustaka Nota Pembelajaran Rasmi KSSR Semakan — Matematik Tahun 1 (KPM)
// Merangkumi kesemua 8 Topik DSKP Matematik Tahun 1 dengan pendekatan CPA
// (Konkrit → Bergambar → Abstrak), Contoh Terbimbing, Aktiviti Interaktif,
// Soalan Kuiz PBD (TP1–TP5), dan Kad Imbas.

import mathArtImg from "@/assets/images/subject_matematik_art_1796042293773.jpg";

/**
 * Helper untuk membina struktur standard v2.0 (8 blok) yang serasi 100%
 * dengan LessonShellRenderer, InteractiveLessonEditor, dan saveGeneratedLesson.
 */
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
  return {
    id,
    schema_version: "2.0",
    curriculum: "KSSR Semakan",
    is_curated_kssr: true,
    topic_number: topicNumber,
    meta: {
      subject: "Matematik",
      grade: "Tahun 1",
      topic,
      subtopic,
      sk_code: skCode,
      sk_title: skTitle,
      sp_code: spCode,
      sp_title: spTitle,
      title,
      mascot: "Suku Penyu 🐢",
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
          tts_script: story.dialogue,
          image_url: mathArtImg,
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
          questions
        }
      },
      {
        block_order: 7,
        block_type: "KEY_TAKEAWAY",
        title: "Rumusan & Kad Imbas",
        status: "filled",
        content: {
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
  { number: 1, name: "Nombor Bulat hingga 100", domain: "Nombor dan Operasi" },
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
  // TOPIK 1A: NOMBOR BULAT HINGGA 100 — BANYAK DAN SEDIKIT (SP 1.1.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t1-sp111",
    topicNumber: 1,
    topic: "Nombor Bulat hingga 100",
    subtopic: "Banyak dan Sedikit",
    skCode: "1.1",
    skTitle: "Kuantiti Secara Intuitif",
    spCode: "1.1.1",
    spTitle: "Menyatakan kuantiti melalui perbandingan",
    title: "Banding Kuantiti: Banyak, Sedikit dan Sama Banyak",
    tpLevel: "TP2",
    story: {
      text: "Di kebun buah sekolah, Aina memetik 8 biji rambutan manakala adiknya Adam memetik 5 biji rambutan. Cikgu meminta mereka membandingkan bakul siapa yang lebih banyak.",
      helpContinuation: "Mari kita bantu Aina dan Adam memadankan buah satu dengan satu supaya mereka tahu kumpulan mana yang lebih banyak.",
      dialogue: "Hai {student_name}! Tengok dua bakul buah ini. Bagaimana kita mahu tahu mana satu lebih banyak tanpa tersilap kira?"
    },
    iCanStatement: "Saya boleh membandingkan dua kumpulan objek dan menyatakan sama ada banyak, sedikit, sama banyak, lebih atau kurang.",
    cpa: {
      concrete: {
        title: "Padankan Objek Sebenar Satu-dengan-Satu",
        explanation: "Ambil 8 biji guli di tangan kiri dan 5 biji guli di tangan kanan. Susun dalam dua baris dan padankan satu demi satu. Baris yang masih ada baki yang tidak berpasangan ialah kumpulan yang LEBIH BANYAK."
      },
      pictorial: {
        title: "Lihat Barisan Gambar Berpasangan",
        explanation: "Bakul Aina: 🍒 🍒 🍒 🍒 🍒 🍒 🍒 🍒 (8 biji)\nBakul Adam: 🍒 🍒 🍒 🍒 🍒 (5 biji)\nSelepas 5 pasang dipadankan, Bakul Aina masih ada 3 biji lebih. Jadi, 8 lebih banyak daripada 5."
      },
      abstract: {
        title: "Istilah Perbandingan Kuantiti KSSR",
        explanation: "Kita menggunakan perkataan 'lebih banyak', 'lebih sedikit', atau 'sama banyak' apabila membandingkan dua kumpulan. Jika semua objek berpasangan tanpa baki, kedua-dua kumpulan adalah SAMA BANYAK.",
        key_term: "Padanan Satu-dengan-Satu",
        key_definition: "Cara membandingkan dua kumpulan dengan memadankan setiap satu objek dari kumpulan pertama kepada satu objek dari kumpulan kedua."
      }
    },
    workedExample: {
      problem: "Di atas meja ada 6 batang pensel warna merah dan 9 batang pensel warna biru. Warna manakah yang lebih sedikit?",
      steps: [
        "Susun 6 batang pensel merah dalam baris pertama.",
        "Susun 9 batang pensel biru tepat di bawahnya dalam baris kedua.",
        "Padankan pensel merah dengan pensel biru satu demi satu hingga habis 6 pasang.",
        "Pensel biru masih berbaki 3 batang, manakala pensel merah sudah habis. Maka pensel merah LEBIH SEDIKIT."
      ],
      commonMistake: "Murid kadang-kadang melihat barisan yang disusun jarang dan menyangka ia lebih banyak walaupun bilangan sebenarnya sedikit.",
      correctReasoning: "Sentiasa padankan satu-dengan-satu atau bilang setiap objek dengan teliti, bukan hanya melihat panjang susunan."
    },
    practice: {
      widget_type: "number_scale",
      instruction: "Bandingkan 8 biji rambutan Aina dan 5 biji rambutan Adam pada timbangan nombor di bawah.",
      seed_data: {
        left_val: 8,
        right_val: 5,
        correct_relation: "GREATER_THAN"
      }
    },
    questions: [
      {
        stem: "Ali ada 4 biji epal. Siti ada 7 biji epal. Epal siapakah yang lebih banyak?",
        options: ["Ali", "Siti", "Sama banyak", "Tiada siapa"],
        correct_index: 1,
        explanation: "7 lebih banyak daripada 4, jadi epal Siti lebih banyak daripada epal Ali.",
        tp_level: "TP1",
        misconception_tag: "compare_more_less"
      },
      {
        stem: "Di dalam kotak ada 5 biji bola kuning dan 5 biji bola hijau. Pernyataan manakah yang betul?",
        options: [
          "Bola kuning sama banyak dengan bola hijau",
          "Bola kuning lebih banyak",
          "Bola hijau lebih sedikit",
          "Bola hijau lebih banyak"
        ],
        correct_index: 0,
        explanation: "Kedua-dua warna mempunyai bilangan 5 biji, jadi ia sama banyak.",
        tp_level: "TP2",
        misconception_tag: "equal_quantity"
      },
      {
        stem: "Terdapat 9 ekor itik dan 6 ekor ayam di tepi kolam. Haiwan manakah yang kurang?",
        options: ["Itik", "Sama banyak", "Ayam", "Kedua-duanya"],
        correct_index: 2,
        explanation: "6 lebih sedikit daripada 9. Oleh itu, ayam kurang daripada itik.",
        tp_level: "TP2",
        misconception_tag: "compare_less"
      },
      {
        stem: "Jika kamu ada 6 biji gula-gula dan kawan kamu ada 8 biji gula-gula, berapa biji lagi yang kamu perlukan supaya sama banyak?",
        options: ["1 biji", "2 biji", "3 biji", "4 biji"],
        correct_index: 1,
        explanation: "6 ditambah 2 menjadi 8. Maka kamu perlukan 2 biji lagi supaya sama banyak.",
        tp_level: "TP4",
        misconception_tag: "equalize_quantity"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Gunakan padanan satu-dengan-satu untuk membandingkan dua kumpulan dengan tepat.",
        "Kumpulan yang ada baki ialah kumpulan yang lebih banyak; kumpulan yang habis dahulu ialah lebih sedikit.",
        "Jika tiada baki pada kedua-dua kumpulan, maksudnya sama banyak."
      ],
      memoryTip: "Padan satu-satu, ada baki itu BANYAK, tiada baki itu SAMA!",
      flashcards: [
        { term: "Lebih Banyak", definition: "Bilangan objek yang melebihi kumpulan lain apabila dipadankan." },
        { term: "Lebih Sedikit", definition: "Bilangan objek yang kurang berbanding kumpulan lain." },
        { term: "Sama Banyak", definition: "Kedua-dua kumpulan mempunyai bilangan yang tepat sama." }
      ]
    },
    badgeName: "Pemerhati Kuantiti",
    celebrationMessage: "Hebat {student_name}! Kamu kini pandai membandingkan kuantiti banyak, sedikit dan sama banyak dengan tepat."
  }),

  // ===========================================================================
  // TOPIK 1B: NOMBOR BULAT HINGGA 100 — NILAI TEMPAT PULUH DAN SA (SP 1.6.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t1-sp161",
    topicNumber: 1,
    topic: "Nombor Bulat hingga 100",
    subtopic: "Nilai Tempat",
    skCode: "1.6",
    skTitle: "Nilai Tempat",
    spCode: "1.6.1",
    spTitle: "Menyatakan nilai tempat dan nilai digit bagi sebarang nombor",
    title: "Kenali Nilai Tempat Puluh dan Sa (hingga 100)",
    tpLevel: "TP3",
    story: {
      text: "Cikgu Farah membawa 34 batang penyedut minuman untuk kelas Tahun 1 Bijak. Beliau mengikat setiap 10 batang menjadi 1 berkas supaya mudah dibilang oleh semua murid.",
      helpContinuation: "Jom lihat berapa berkas puluh dan berapa batang sa yang membentuk nombor 34 bersama Suku Penyu.",
      dialogue: "Halo {student_name}! Apabila kita ikat 10 batang sekali, membilang nombor besar jadi sangat pantas dan seronok!"
    },
    iCanStatement: "Saya boleh menyatakan nilai tempat (Puluh, Sa) dan nilai digit bagi sebarang nombor dua digit hingga 100.",
    cpa: {
      concrete: {
        title: "Ikat 10 Batang Menjadi 1 Puluh",
        explanation: "Untuk membentuk nombor 34, kita buat 3 ikatan sepuluh-sepuluh (30 batang) dan letakkan 4 batang secara berasingan. 3 ikatan ialah 3 Puluh, dan 4 batang ialah 4 Sa."
      },
      pictorial: {
        title: "Blok Asas Sepuluh (Rod Puluh & Kubus Sa)",
        explanation: "3 rod panjang = 3 Puluh (nilainya 30)\n4 kubus kecil = 4 Sa (nilainya 4)\nGabungan: 30 dan 4 menjadi 34 (tiga puluh empat)."
      },
      abstract: {
        title: "Beza Nilai Tempat dan Nilai Digit",
        explanation: "Dalam nombor 34:\n• Digit 3 berada di sebelah kiri: Nilai tempat = PULUH, Nilai digit = 30.\n• Digit 4 berada di sebelah kanan: Nilai tempat = SA, Nilai digit = 4.",
        key_term: "Nilai Tempat vs Nilai Digit",
        key_definition: "Nilai tempat ditulis dalam perkataan (Puluh atau Sa), manakala nilai digit ditulis dalam angka (contoh: 30 atau 4)."
      }
    },
    workedExample: {
      problem: "Nyatakan nilai tempat dan nilai digit bagi digit 5 dalam nombor 58.",
      steps: [
        "Tulis nombor 58 ke dalam jadual rumah Puluh dan rumah Sa.",
        "Digit sebelah kanan (8) duduk di rumah Sa.",
        "Digit sebelah kiri (5) duduk di rumah Puluh.",
        "Jadi, bagi digit 5: Nilai tempat ialah PULUH dan nilai digit ialah 50."
      ],
      commonMistake: "Murid sering keliru menulis '50' apabila ditanya nilai tempat, atau menulis '5' sahaja apabila ditanya nilai digit bagi rumah Puluh.",
      correctReasoning: "Ingat petua: 'Tempat' guna perkataan (Puluh / Sa), 'Digit' guna nombor (50 / 8)."
    },
    practice: {
      widget_type: "base_ten_blocks",
      instruction: "Bina nombor 34 menggunakan blok Puluh (10) dan blok Sa (1) di bawah.",
      seed_data: {
        target_number: 34
      }
    },
    questions: [
      {
        stem: "Apakah nilai tempat bagi digit 6 dalam nombor 62?",
        options: ["Sa", "Puluh", "60", "6"],
        correct_index: 1,
        explanation: "Digit 6 berada di sebelah kiri dalam nombor dua digit 62, maka nilai tempatnya ialah Puluh.",
        tp_level: "TP2",
        misconception_tag: "place_value_vs_digit_value"
      },
      {
        stem: "Apakah nilai digit bagi digit 7 dalam nombor 73?",
        options: ["7", "3", "70", "Puluh"],
        correct_index: 2,
        explanation: "Digit 7 berada di tempat Puluh, jadi nilai digitnya ialah 70.",
        tp_level: "TP3",
        misconception_tag: "digit_value_tens"
      },
      {
        stem: "Nombor manakah yang dibentuk daripada 4 Puluh dan 9 Sa?",
        options: ["49", "94", "409", "13"],
        correct_index: 0,
        explanation: "4 Puluh ialah 40 dan 9 Sa ialah 9. Apabila digabungkan menjadi 49.",
        tp_level: "TP2",
        misconception_tag: "compose_two_digit"
      },
      {
        stem: "Dalam nombor 80, apakah nilai digit bagi digit 0?",
        options: ["10", "80", "0", "8"],
        correct_index: 2,
        explanation: "Digit 0 berada di tempat Sa dan nilai digit bagi 0 sentiasa 0.",
        tp_level: "TP3",
        misconception_tag: "zero_placeholder"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Nombor dua digit mempunyai rumah PULUH di sebelah kiri dan rumah SA di sebelah kanan.",
        "Nilai tempat ditulis dalam perkataan (Puluh atau Sa).",
        "Nilai digit ditulis dalam angka (contoh: 4 dalam 47 bernilai 40)."
      ],
      memoryTip: "TEMPAT = Perkataan (Puluh/Sa), DIGIT = Angka (30/4)!",
      flashcards: [
        { term: "Puluh", definition: "Nilai tempat di sebelah kiri bagi nombor dua digit (1 kumpulan 10)." },
        { term: "Sa", definition: "Nilai tempat di sebelah kanan bagi nombor dua digit (bilangan 0 hingga 9)." },
        { term: "Cerakin 45", definition: "4 Puluh + 5 Sa, atau 40 + 5." }
      ]
    },
    badgeName: "Arkitek Puluh & Sa",
    celebrationMessage: "Syabas {student_name}! Kamu berjaya menguasai rahsia rumah Puluh dan rumah Sa."
  }),

  // ===========================================================================
  // TOPIK 1C: NOMBOR BULAT HINGGA 100 — BUNDARKAN NOMBOR (SP 1.8.1)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t1-sp181",
    topicNumber: 1,
    topic: "Nombor Bulat hingga 100",
    subtopic: "Bundarkan Nombor",
    skCode: "1.8",
    skTitle: "Membundarkan Nombor",
    spCode: "1.8.1",
    spTitle: "Membundarkan nombor bulat kepada puluh terdekat",
    title: "Bundarkan Nombor kepada Puluh Terdekat",
    tpLevel: "TP3",
    story: {
      text: "Kereta mainan Haris berhenti di batu penanda nombor 27. Di hadapannya ada stesen nombor 30 dan di belakangnya ada stesen nombor 20. Stesen manakah yang paling dekat untuk Haris berehat?",
      helpContinuation: "Mari kita guna garis nombor dan petua 'Bukit Nombor' untuk mencari puluh terdekat!",
      dialogue: "Hei {student_name}! Cuba bayangkan garis nombor seperti bukit. Nombor 27 lebih dekat dengan 20 atau 30?"
    },
    iCanStatement: "Saya boleh membundarkan sebarang nombor dua digit hingga 99 kepada puluh terdekat.",
    cpa: {
      concrete: {
        title: "Langkah Kaki di Garis Nombor Lantai",
        explanation: "Berdiri di nombor 27. Kira berapa langkah ke 30 (3 langkah sahaja: 28, 29, 30) berbanding ke 20 (7 langkah ke belakang!). Jadi 27 jauh lebih dekat dengan 30."
      },
      pictorial: {
        title: "Petua Bukit Nombor (0–4 Turun, 5–9 Naik)",
        explanation: "Lihat digit di rumah SA:\n• Jika digit Sa ialah 0, 1, 2, 3, 4 → Kumpulan KECIL (kekalkan puluh, tukar Sa jadi 0).\n• Jika digit Sa ialah 5, 6, 7, 8, 9 → Kumpulan BESAR (tambah 1 pada puluh, tukar Sa jadi 0)."
      },
      abstract: {
        title: "Contoh Bundar Puluh Terdekat",
        explanation: "• 23 → digit Sa ialah 3 (kecil) → dibundarkan menjadi 20.\n• 27 → digit Sa ialah 7 (besar) → dibundarkan menjadi 30.\n• 45 → digit Sa ialah 5 (tengah/naik) → dibundarkan menjadi 50.",
        key_term: "Puluh Terdekat",
        key_definition: "Nombor gandaan sepuluh (10, 20, 30, ..., 100) yang jaraknya paling hampir dengan sesuatu nombor."
      }
    },
    workedExample: {
      problem: "Bundarkan nombor 64 kepada puluh terdekat.",
      steps: [
        "Kenal pasti digit di rumah Puluh (6) dan digit di rumah Sa (4).",
        "Lihat digit Sa iaitu 4. Nombor 4 berada dalam kumpulan kecil (0, 1, 2, 3, 4).",
        "Maka digit Puluh kekal 6 (tidak bertambah), dan digit Sa ditukar menjadi 0.",
        "Jawapannya ialah 60."
      ],
      commonMistake: "Murid sering tersilap membundarkan nombor yang berakhir dengan 5 ke bawah (contohnya 35 menjadi 30) sedangkan 5 mesti naik ke puluh seterusnya (40).",
      correctReasoning: "Kumpulan naik bermula dari 5 (5, 6, 7, 8, 9). Jadi 35 sentiasa dibundarkan menjadi 40."
    },
    practice: {
      widget_type: "drag_and_drop",
      instruction: "Isihkan setiap nombor mengikut sama ada ia dibundarkan ke bawah (Sa 0–4) atau ke atas (Sa 5–9).",
      seed_data: {
        instruction: "Letakkan nombor ke dalam kumpulan bundar yang betul!",
        items: [
          { id: "b1", label: "23 (→ 20)", category: "bawah" },
          { id: "b2", label: "27 (→ 30)", category: "atas" },
          { id: "b3", label: "42 (→ 40)", category: "bawah" },
          { id: "b4", label: "48 (→ 50)", category: "atas" }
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
        options: ["20", "30", "35", "40"],
        correct_index: 1,
        explanation: "Digit Sa bagi 32 ialah 2 (kurang daripada 5), jadi 32 lebih dekat dengan 30.",
        tp_level: "TP2",
        misconception_tag: "round_down"
      },
      {
        stem: "Bundarkan 58 kepada puluh terdekat.",
        options: ["50", "55", "60", "70"],
        correct_index: 2,
        explanation: "Digit Sa ialah 8 (dalam kumpulan 5–9), jadi Puluh bertambah 1 menjadi 60.",
        tp_level: "TP3",
        misconception_tag: "round_up"
      },
      {
        stem: "Bundarkan 75 kepada puluh terdekat.",
        options: ["80", "70", "60", "90"],
        correct_index: 0,
        explanation: "Digit Sa ialah 5, mengikut peraturan bundar, 5 naik ke puluh seterusnya iaitu 80.",
        tp_level: "TP3",
        misconception_tag: "round_five_rule"
      },
      {
        stem: "Nombor manakah apabila dibundarkan kepada puluh terdekat menjadi 40?",
        options: ["32", "46", "37", "51"],
        correct_index: 2,
        explanation: "37 mempunyai digit Sa 7, maka ia dibundarkan naik kepada 40.",
        tp_level: "TP5",
        misconception_tag: "reverse_rounding"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Untuk membundarkan kepada puluh terdekat, lihat digit di rumah SA.",
        "Digit Sa 0, 1, 2, 3, 4: Kekalkan Puluh, tukar Sa kepada 0.",
        "Digit Sa 5, 6, 7, 8, 9: Tambah 1 pada Puluh, tukar Sa kepada 0."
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
    subtopic: "Tambah Mudah",
    skCode: "2.2",
    skTitle: "Tambah dalam Lingkungan 100",
    spCode: "2.2.1",
    spTitle: "Menambah dalam lingkungan fakta asas",
    title: "Tambah Pantas dalam Lingkungan Fakta Asas (hingga 18)",
    tpLevel: "TP2",
    story: {
      text: "Semasa waktu rehat, Danish membeli 7 biji karipap dan ibunya memberi 5 biji karipap lagi untuk dikongsi bersama rakan-rakan. Berapakah jumlah semua karipap Danish sekarang?",
      helpContinuation: "Mari gunakan teknik 'Genapkan 10' atau 'Bilang Terus' untuk mencari jumlah 7 + 5 dengan mudah!",
      dialogue: "Wah sedapnya karipap, {student_name}! Apabila kita menggabungkan dua kumpulan, bilangannya akan bertambah banyak!"
    },
    iCanStatement: "Saya boleh menambah dua nombor dalam lingkungan fakta asas (jumlah hingga 18) menggunakan simbol '+' dan '='.",
    cpa: {
      concrete: {
        title: "Gabungkan Dua Kumpulan Objek",
        explanation: "Letakkan 7 biji butang di sebelah kiri dan 5 biji butang di sebelah kanan. Tolak semua butang ke tengah. Mulakan bilang dari nombor besar (7), kemudian sambung bilang 5 lagi: 8, 9, 10, 11, 12!"
      },
      pictorial: {
        title: "Kaedah Genapkan 10 (Rakan 10)",
        explanation: "Untuk 7 + 5:\n• 7 perlukan 3 lagi untuk jadi 10.\n• Pecahkan 5 menjadi 3 dan 2.\n• 7 + 3 = 10, kemudian 10 + 2 = 12!"
      },
      abstract: {
        title: "Ayat Matematik Tambah",
        explanation: "Kita tulis sebagai ayat matematik:\n7 + 5 = 12\nSimbol '+' bermaksud TAMBAH (gabung / jumlah semuanya) dan simbol '=' bermaksud SAMA DENGAN.",
        key_term: "Fakta Asas Tambah",
        key_definition: "Hasil tambah dua nombor satu digit (0 hingga 9) yang jumlahnya sehingga 18."
      }
    },
    workedExample: {
      problem: "Kira jumlah bagi 8 + 6 menggunakan kaedah Genapkan 10.",
      steps: [
        "Simpan nombor yang lebih besar iaitu 8.",
        "Cari berapa yang diperlukan oleh 8 untuk menjadi 10 (iaitu 2).",
        "Pecahkan 6 kepada 2 dan 4. Gabungkan 8 + 2 = 10.",
        "Tambah bakinya: 10 + 4 = 14. Jadi, 8 + 6 = 14."
      ],
      commonMistake: "Murid kadang-kadang mula membilang dari 1 semula hingga habis jari dan tersalah kira satu nombor.",
      correctReasoning: "Simpan nombor besar (8) di dalam kepala, kemudian sambung bilang menaik 6 langkah (9, 10, 11, 12, 13, 14) atau genapkan kepada 10."
    },
    practice: {
      widget_type: "matching_cards",
      instruction: "Padankan setiap ayat matematik tambah di sebelah kiri dengan jumlah yang betul di sebelah kanan.",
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
        stem: "Berapakah jumlah bagi 6 + 7?",
        options: ["12", "13", "14", "11"],
        correct_index: 1,
        explanation: "6 + 4 = 10, kemudian tambah baki 3 menjadi 13.",
        tp_level: "TP2",
        misconception_tag: "basic_addition_over_10"
      },
      {
        stem: "Simbol manakah yang digunakan untuk mencari jumlah keseluruhan?",
        options: ["+", "−", "=", "0"],
        correct_index: 0,
        explanation: "Simbol '+' ialah tanda tambah untuk menggabungkan atau mencari jumlah.",
        tp_level: "TP1",
        misconception_tag: "addition_symbol"
      },
      {
        stem: "Ibu membakar 9 keping kuih seri muka dan 8 keping kuih lapis. Berapakah jumlah semua kuih ibu?",
        options: ["15", "16", "17", "18"],
        correct_index: 2,
        explanation: "9 + 1 = 10, baki daripada 8 ialah 7. Maka 10 + 7 = 17 keping kuih.",
        tp_level: "TP4",
        misconception_tag: "word_problem_addition"
      },
      {
        stem: "Apakah nombor yang perlu diisi di dalam kotak: 7 + [ ? ] = 10?",
        options: ["2", "4", "5", "3"],
        correct_index: 3,
        explanation: "Rakan 10 bagi 7 ialah 3 kerana 7 + 3 = 10.",
        tp_level: "TP3",
        misconception_tag: "number_bond_10"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Tambah bermaksud menggabungkan dua kumpulan supaya menjadi jumlah keseluruhan.",
        "Gunakan teknik 'Simpan nombor besar di kepala, bilang sambung' untuk kira cepat.",
        "Hafal pasangan 'Rakan 10' (1+9, 2+8, 3+7, 4+6, 5+5) untuk mengira dengan pantas."
      ],
      memoryTip: "Simpan yang besar di kepala, sambung bilang yang kecil dengan jari!",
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
    subtopic: "Tolak Mudah",
    skCode: "2.3",
    skTitle: "Tolak dalam Lingkungan 100",
    spCode: "2.3.2",
    spTitle: "Menolak dua nombor dalam lingkungan 100",
    title: "Tolak Dua Nombor dalam Bentuk Lazim (hingga 100)",
    tpLevel: "TP3",
    story: {
      text: "Kedai buku sekolah mempunyai 48 buah buku cerita baharu. Pada waktu pagi, murid-murid telah membeli 15 buah buku. Berapakah baki buku cerita yang masih tinggal di rak?",
      helpContinuation: "Mari kita susun nombor mengikut rumah Puluh dan Sa dalam bentuk lazim supaya tidak tersilap tolak!",
      dialogue: "Ingat ya {student_name}, bila kita mencari 'baki' atau 'tinggal berapa', kita guna operasi TOLAK (−)!"
    },
    iCanStatement: "Saya boleh menolak dua nombor dalam lingkungan 100 dengan menyusun rumah Puluh dan Sa dalam bentuk lazim.",
    cpa: {
      concrete: {
        title: "Keluarkan Blok daripada Kumpulan Asal",
        explanation: "Mulakan dengan 4 rod Puluh dan 8 kubus Sa (48). Untuk menolak 15, keluarkan 5 kubus Sa dahulu (tinggal 3 Sa), kemudian keluarkan 1 rod Puluh (tinggal 3 Puluh). Baki ialah 33."
      },
      pictorial: {
        title: "Susun Bentuk Lazim Mengikut Rumah",
        explanation: "  Puluh | Sa\n    4   |  8\n −  1   |  5\n -----------\n    3   |  3\nSentiasa selesaikan rumah SA di sebelah kanan terlebih dahulu!"
      },
      abstract: {
        title: "Langkah Emas Bentuk Lazim Tolak",
        explanation: "1. Tulis nombor besar di atas, nombor kecil di bawah.\n2. Tolak rumah SA dahulu (8 − 5 = 3).\n3. Tolak rumah PULUH seterusnya (4 − 1 = 3).\n4. Jika Sa di atas lebih kecil, pinjam 1 Puluh (tukar jadi 10 Sa).",
        key_term: "Bentuk Lazim",
        key_definition: "Susunan menegak mengikut nilai tempat Puluh dan Sa bagi memudahkan pengiraan tambah dan tolak."
      }
    },
    workedExample: {
      problem: "Selesaikan 52 − 17 dalam bentuk lazim (dengan mengumpul semula).",
      steps: [
        "Susun 52 di atas dan 17 di bawah mengikut lajur Puluh dan Sa.",
        "Lihat rumah Sa: 2 tidak cukup untuk tolak 7. Jadi pinjam 1 Puluh daripada 5 Puluh (5 menjadi 4 Puluh).",
        "1 Puluh yang dipinjam bernilai 10 Sa. Tambah dengan 2 Sa menjadi 12 Sa. Kini 12 − 7 = 5.",
        "Seterusnya tolak rumah Puluh: 4 − 1 = 3. Maka jawapannya ialah 35."
      ],
      commonMistake: "Murid sering menukar susunan secara salah seperti mengira 7 − 2 = 5 untuk 52 − 17, atau terlupa mengurangkan digit Puluh selepas meminjam.",
      correctReasoning: "Kita sentiasa tolak nombor atas dengan nombor bawah. Jika atas kecil, wajib kumpul semula (pinjam 1 Puluh) dan potong nombor Puluh asal."
    },
    practice: {
      widget_type: "quiz_wheel",
      instruction: "Pusing Roda Cabaran untuk menjawab soalan tolak dalam lingkungan 100!",
      seed_data: {
        instruction: "Pusing roda dan selesaikan soalan tolak mengikut rumah Sa dahulu, baru Puluh.",
        questions: [
          {
            question: "Berapakah baki bagi 39 − 14?",
            options: ["23", "25", "26"],
            correct_index: 1,
            explanation: "Sa: 9 − 4 = 5. Puluh: 3 − 1 = 2. Jadi 39 − 14 = 25."
          },
          {
            question: "Kira 40 − 10.",
            options: ["20", "30", "50"],
            correct_index: 1,
            explanation: "4 Puluh tolak 1 Puluh tinggal 3 Puluh, iaitu 30."
          },
          {
            question: "Ayah ada 32 biji mangga. 8 biji diberi kepada jiran. Berapa biji yang tinggal?",
            options: ["24 biji", "26 biji", "40 biji"],
            correct_index: 0,
            explanation: "32 − 8: pinjam 1 Puluh jadi 12 − 8 = 4, baki Puluh 2. Jawapannya 24 biji."
          }
        ]
      }
    },
    questions: [
      {
        stem: "Berapakah hasil bagi 67 − 23?",
        options: ["44", "43", "34", "90"],
        correct_index: 0,
        explanation: "Tolak Sa: 7 − 3 = 4. Tolak Puluh: 6 − 2 = 4. Jawapan ialah 44.",
        tp_level: "TP2",
        misconception_tag: "subtraction_no_regroup"
      },
      {
        stem: "Apabila menolak dalam bentuk lazim, rumah manakah yang mesti ditolak dahulu?",
        options: ["Rumah Puluh", "Rumah Sa", "Mana-mana dahulu", "Nombor paling besar"],
        correct_index: 1,
        explanation: "Kita sentiasa memulakan kiraan dari kanan iaitu rumah Sa terlebih dahulu.",
        tp_level: "TP1",
        misconception_tag: "column_order"
      },
      {
        stem: "Kira baki bagi 43 − 16.",
        options: ["33", "37", "27", "29"],
        correct_index: 2,
        explanation: "Pinjam 1 Puluh daripada 4 menjadi 3 Puluh dan 13 Sa. 13 − 6 = 7, 3 − 1 = 2. Jawapannya 27.",
        tp_level: "TP3",
        misconception_tag: "subtraction_regrouping"
      },
      {
        stem: "Sebuah bas membawa 35 orang murid. 12 orang murid turun di sekolah. Berapa orang murid yang masih ada di dalam bas?",
        options: ["47 orang", "22 orang", "24 orang", "23 orang"],
        correct_index: 3,
        explanation: "35 − 12: Sa (5 − 2 = 3), Puluh (3 − 1 = 2). Masih tinggal 23 orang murid.",
        tp_level: "TP4",
        misconception_tag: "word_problem_subtraction"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Operasi tolak digunakan untuk mencari baki, beza, atau bilangan yang tinggal.",
        "Susun nombor mengikut lajur Puluh dan Sa, lalu kira rumah SA dahulu.",
        "Jika digit Sa di atas lebih kecil, kumpul semula (pinjam 1 Puluh = 10 Sa)."
      ],
      memoryTip: "Mula dari SA di kanan! Tak cukup? Pinjam 1 dari jiran PULUH!",
      flashcards: [
        { term: "Kata Kunci Tolak", definition: "Baki, tinggal, beza, kurang daripada, dikeluarkan." },
        { term: "Kumpul Semula", definition: "Menukar 1 Puluh menjadi 10 Sa apabila digit Sa tidak mencukupi." },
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
      text: "Ibu memotong sekeping piza panas kepada 4 bahagian yang SAMA BESAR untuk dikongsi bersama Zaki, adik, ayah dan ibu. Zaki makan 1 bahagian daripada 4 bahagian tersebut.",
      helpContinuation: "Mari kita pelajari cara menamakan bahagian piza Zaki menggunakan istilah pecahan KSSR!",
      dialogue: "Mmm sedapnya piza! Ingat syarat paling penting dalam pecahan ya {student_name}: setiap potongan MESTI SAMA BESAR!"
    },
    iCanStatement: "Saya boleh mengenal pasti dan menamakan satu perdua (setengah), satu perempat (suku), dua perempat dan tiga perempat (tiga suku).",
    cpa: {
      concrete: {
        title: "Lipat Kertas Sama Besar",
        explanation: "Ambil sehelai kertas segi empat. Lipat tepat di tengah menjadi 2 bahagian sama besar — 1 bahagian dipanggil SATU PERDUA (setengah). Lipat sekali lagi menjadi 4 bahagian sama besar — 1 bahagian dipanggil SATU PEREMPAT (suku)."
      },
      pictorial: {
        title: "Kenali 4 Pecahan Tahun 1",
        explanation: "• 1 daripada 2 bahagian sama besar = Satu perdua (Setengah / Separuh)\n• 1 daripada 4 bahagian sama besar = Satu perempat (Suku)\n• 2 daripada 4 bahagian sama besar = Dua perempat (sama nilai dengan setengah!)\n• 3 daripada 4 bahagian sama besar = Tiga perempat (Tiga suku)"
      },
      abstract: {
        title: "Syarat Sah Pecahan",
        explanation: "Jika sekeping roti dipotong menjadi 2 bahagian tetapi satu besar dan satu kecil, ITU BUKAN pecahan satu perdua kerana bahagiannya TIDAK sama besar.",
        key_term: "Setengah & Suku",
        key_definition: "Setengah ialah 1 daripada 2 bahagian sama besar (1/2). Suku ialah 1 daripada 4 bahagian sama besar (1/4)."
      }
    },
    workedExample: {
      problem: "Sebiji kek dipotong kepada 4 bahagian sama besar. Faris memakan 3 bahagian. Apakah pecahan kek yang dimakan oleh Faris?",
      steps: [
        "Pastikan semua 4 potongan kek adalah SAMA BESAR.",
        "Bilang jumlah semua bahagian kek = 4 bahagian (perempat).",
        "Bilang bahagian yang dimakan Faris = 3 bahagian.",
        "Maka pecahan yang dimakan ialah TIGA PEREMPAT (atau tiga suku)."
      ],
      commonMistake: "Murid sering keliru menamakan bahagian yang TIDAK sama besar sebagai satu perdua atau tertukar antara satu perempat (suku) dengan tiga perempat.",
      correctReasoning: "Periksa dahulu sama ada semua bahagian sama saiz, kemudian sebut bahagian yang berlorek diikuti jumlah semua bahagian."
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
        stem: "Apakah nama lain bagi pecahan 'satu perdua'?",
        options: ["Suku", "Setengah", "Tiga suku", "Penuh"],
        correct_index: 1,
        explanation: "Satu perdua (1/2) juga disebut sebagai setengah atau separuh.",
        tp_level: "TP1",
        misconception_tag: "fraction_half_name"
      },
      {
        stem: "Sebiji epal dipotong kepada 4 bahagian sama besar. 1 bahagian yang diambil dipanggil apa?",
        options: ["Satu perempat (suku)", "Satu perdua", "Tiga perempat", "Empat perempat"],
        correct_index: 0,
        explanation: "1 daripada 4 bahagian sama besar ialah satu perempat atau suku.",
        tp_level: "TP2",
        misconception_tag: "fraction_quarter"
      },
      {
        stem: "Sekeping coklat dibahagi kepada 4 bahagian sama besar. 2 bahagian daripadanya sama saiz dengan...",
        options: ["Satu perempat", "Tiga perempat", "Satu perdua (setengah)", "Kosong"],
        correct_index: 2,
        explanation: "Dua perempat (2/4) menutup tepat separuh daripada bentuk, jadi ia sama nilai dengan setengah (1/2).",
        tp_level: "TP4",
        misconception_tag: "equivalent_half_two_quarters"
      },
      {
        stem: "Jika sekeping kertas digunting kepada 2 bahagian tetapi satu sangat kecil dan satu sangat besar, adakah bahagian kecil itu satu perdua?",
        options: [
          "Ya, kerana ada 2 bahagian",
          "Ya, kerana bentuknya kertas",
          "Tidak, kerana ada 4 bahagian",
          "Tidak, kerana kedua-dua bahagian tidak sama besar"
        ],
        correct_index: 3,
        explanation: "Syarat utama pecahan ialah semua bahagian mestilah sama besar.",
        tp_level: "TP3",
        misconception_tag: "equal_parts_rule"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Semua bahagian dalam pecahan mestilah SAMA BESAR.",
        "1 daripada 2 bahagian = Satu perdua (Setengah); 1 daripada 4 bahagian = Satu perempat (Suku).",
        "2 daripada 4 bahagian (Dua perempat) adalah sama besar dengan setengah; 3 daripada 4 bahagian = Tiga perempat (Tiga suku)."
      ],
      memoryTip: "Pecahan MESTI adil dan sama besar — 2 jadi setengah, 4 jadi suku!",
      flashcards: [
        { term: "Satu Perdua", definition: "1 daripada 2 bahagian sama besar (juga dipanggil setengah / separuh)." },
        { term: "Satu Perempat", definition: "1 daripada 4 bahagian sama besar (juga dipanggil suku)." },
        { term: "Tiga Perempat", definition: "3 daripada 4 bahagian sama besar (juga dipanggil tiga suku)." }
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
      text: "Nurin mahu membeli sebatang pensel berharga 50 sen dan sebuah buku nota berharga RM1 di kedai buku sekolah. Di dalam dompetnya ada pelbagai duit syiling dan wang kertas Malaysia.",
      helpContinuation: "Jom bantu Nurin mengecam warna, corak dan nilai duit syiling serta wang kertas Malaysia hingga RM10!",
      dialogue: "Hai {student_name}! Pernah beli makanan di kantin? Jom kenali duit Malaysia supaya kita tidak tersilap bayar dan kira baki!"
    },
    iCanStatement: "Saya boleh mengenal pasti duit syiling (5 sen, 10 sen, 20 sen, 50 sen) dan wang kertas Malaysia (RM1, RM5, RM10) serta menyatakan nilainya.",
    cpa: {
      concrete: {
        title: "Beza Duit Syiling & Wang Kertas Malaysia",
        explanation: "Duit syiling berbentuk bulat dan dibuat daripada logam:\n• 5 sen & 10 sen → berwarna PERAK (10 sen lebih besar daripada 5 sen).\n• 20 sen & 50 sen → berwarna EMAS (50 sen paling besar)."
      },
      pictorial: {
        title: "Warna Wang Kertas Malaysia (Tahun 1: hingga RM10)",
        explanation: "• RM1 → Berwarna BIRU (gambar Wau Bulan)\n• RM5 → Berwarna HIJAU (gambar Burung Enggang)\n• RM10 → Berwarna MERAH (gambar Bunga Rafflesia)"
      },
      abstract: {
        title: "Hubungan Sen dan Ringgit (RM)",
        explanation: "Simbol 'RM' bermaksud Ringgit Malaysia dan ditulis di depan nombor (contoh: RM5). Perkataan 'sen' ditulis di belakang nombor (contoh: 50 sen).\nIngat: 100 sen = RM1! (2 keping 50 sen = RM1).",
        key_term: "100 sen = RM1",
        key_definition: "Gabungan syiling berjumlah 100 sen (contoh: dua keping 50 sen atau lima keping 20 sen) sama nilai dengan RM1."
      }
    },
    workedExample: {
      problem: "Amir ada sekeping wang kertas biru (RM1), sekeping syiling 50 sen, dan sekeping syiling 20 sen. Berapakah jumlah wang Amir?",
      steps: [
        "Kenal pasti nilai wang kertas biru = RM1.",
        "Jumlahkan nilai duit syiling dahulu: 50 sen + 20 sen = 70 sen.",
        "Gabungkan Ringgit dan Sen: RM1 dan 70 sen.",
        "Jumlah wang Amir ialah RM1 dan 70 sen (RM1.70)."
      ],
      commonMistake: "Murid kadang-kadang tertukar antara syiling 20 sen dan 50 sen kerana kedua-duanya berwarna emas, atau menambah 50 sen + RM1 menjadi 51 sen.",
      correctReasoning: "Sentiasa baca nombor pada syiling dan bezakan unit 'sen' dengan unit 'RM' sebelum menjumlahkannya."
    },
    practice: {
      widget_type: "drag_and_drop",
      instruction: "Isihkan wang Malaysia di bawah kepada kumpulan Duit Syiling dan Wang Kertas.",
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
        stem: "Apakah warna wang kertas RM5 Malaysia?",
        options: ["Biru", "Hijau", "Merah", "Kuning"],
        correct_index: 1,
        explanation: "Wang kertas RM5 Malaysia berwarna hijau dengan gambar burung enggang.",
        tp_level: "TP1",
        misconception_tag: "note_color_rm5"
      },
      {
        stem: "Berapa keping duit syiling 50 sen yang sama nilai dengan RM1?",
        options: ["1 keping", "5 keping", "2 keping", "10 keping"],
        correct_index: 2,
        explanation: "50 sen + 50 sen = 100 sen, iaitu sama nilai dengan RM1.",
        tp_level: "TP3",
        misconception_tag: "coin_conversion_rm1"
      },
      {
        stem: "Duit syiling manakah yang berwarna perak?",
        options: ["10 sen", "20 sen", "50 sen", "RM1"],
        correct_index: 0,
        explanation: "Duit syiling 5 sen dan 10 sen berwarna perak, manakala 20 sen dan 50 sen berwarna emas.",
        tp_level: "TP2",
        misconception_tag: "coin_color"
      },
      {
        stem: "Hana membeli seketul pemadam berharga 60 sen. Dia membayar menggunakan sekeping syiling 50 sen dan sekeping syiling 20 sen. Berapakah baki wang Hana?",
        options: ["20 sen", "5 sen", "15 sen", "10 sen"],
        correct_index: 3,
        explanation: "Wang yang dibayar: 50 sen + 20 sen = 70 sen. Baki: 70 sen − 60 sen = 10 sen.",
        tp_level: "TP4",
        misconception_tag: "money_change_sen"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Duit syiling Tahun 1: 5 sen & 10 sen (perak), 20 sen & 50 sen (emas).",
        "Wang kertas Tahun 1: RM1 (biru), RM5 (hijau), RM10 (merah).",
        "100 sen sama nilai dengan RM1; simpan baki wang saku di dalam tabung!"
      ],
      memoryTip: "RM1 Biru Wau, RM5 Hijau Enggang, RM10 Merah Bunga Rafflesia!",
      flashcards: [
        { term: "RM1", definition: "Wang kertas biru bergambar Wau Bulan. Nilainya sama dengan 100 sen." },
        { term: "RM5", definition: "Wang kertas hijau bergambar Burung Enggang." },
        { term: "RM10", definition: "Wang kertas merah bergambar Bunga Rafflesia." }
      ]
    },
    badgeName: "Pengurus Wang Cilik",
    celebrationMessage: "Hebat {student_name}! Kamu kini bijak mengecam wang Malaysia dan mengira baki dengan betul."
  }),

  // ===========================================================================
  // TOPIK 5: MASA DAN WAKTU — HARI, BULAN & MUKA JAM (SP 5.1.1 & 5.2.1–5.2.2)
  // ===========================================================================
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
      text: "Loceng sekolah berbunyi tepat pukul 7 pagi! Selepas itu, waktu rehat bermula pada pukul 10 setengah. Rayyan mahu belajar membaca jarum pendek dan jarum panjang pada jam dinding kelasnya.",
      helpContinuation: "Mari kenali fungsi jarum pendek, jarum panjang, jam tepat, suku jam dan setengah jam!",
      dialogue: "Tik, tok, tik, tok! Hai {student_name}, jom jadi pakar membaca muka jam analog supaya kita sentiasa menepati masa!"
    },
    iCanStatement: "Saya boleh menyatakan waktu dalam sehari, menamakan hari dan bulan mengikut urutan, serta menyebut waktu 'pukul tepat', 'suku', 'setengah' dan 'tiga suku' pada muka jam.",
    cpa: {
      concrete: {
        title: "Kenali Dua Jarum pada Muka Jam",
        explanation: "Muka jam ada nombor 1 hingga 12 dan dua jarum penting:\n• Jarum PENDEK menunjukkan JAM.\n• Jarum PANJANG menunjukkan MINIT."
      },
      pictorial: {
        title: "4 Kedudukan Utama Jarum Panjang (Tahun 1)",
        explanation: "• Jarum panjang di 12 → PUKUL TEPAT (contoh: Pukul 3)\n• Jarum panjang di 3 → SUKU JAM (contoh: Pukul 3 suku)\n• Jarum panjang di 6 → SETENGAH JAM (contoh: Pukul 3 setengah)\n• Jarum panjang di 9 → TIGA SUKU JAM (contoh: Pukul 3 tiga suku)"
      },
      abstract: {
        title: "Hari dalam Seminggu & Bulan dalam Setahun",
        explanation: "• Ada 7 hari dalam seminggu: Ahad, Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu.\n• Ada 12 bulan dalam setahun: Januari hingga Disember.\n• Waktu sehari: Pagi → Tengah hari → Petang → Malam.",
        key_term: "Jarum Jam & Jarum Minit",
        key_definition: "Jarum pendek sentiasa menunjuk ke arah jam, manakala jarum panjang bergerak menunjukkan minit (12 = tepat, 3 = suku, 6 = setengah, 9 = tiga suku)."
      }
    },
    workedExample: {
      problem: "Jarum pendek berada di antara nombor 8 dan 9. Jarum panjang menunjuk tepat ke nombor 6. Pukul berapakah sekarang?",
      steps: [
        "Lihat jarum pendek dahulu: ia sudah melepasi nombor 8 (belum sampai 9), maka jamnya ialah pukul 8.",
        "Lihat jarum panjang: ia menunjuk tepat ke nombor 6.",
        "Nombor 6 berada tepat di separuh muka jam, iaitu 'setengah'.",
        "Maka waktu sekarang ialah PUKUL LAPAN SETENGAH."
      ],
      commonMistake: "Murid sering tertukar jarum pendek dengan jarum panjang, atau membaca nombor 9 apabila jarum pendek berada di tengah antara 8 dan 9.",
      correctReasoning: "Untuk pukul setengah, jarum pendek memang berada di tengah antara dua nombor — sentiasa baca nombor yang telah dilepasi (nombor yang lebih kecil)."
    },
    practice: {
      widget_type: "matching_cards",
      instruction: "Padankan bahagian atau kedudukan jarum jam dengan maksud yang betul.",
      seed_data: {
        instruction: "Pilih kad sebelah kiri dan padankan dengan maksudnya di sebelah kanan!",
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
        stem: "Pada muka jam analog, apakah yang ditunjukkan oleh jarum pendek?",
        options: ["Minit", "Jam", "Saat", "Hari"],
        correct_index: 1,
        explanation: "Jarum pendek menunjukkan jam, manakala jarum panjang menunjukkan minit.",
        tp_level: "TP1",
        misconception_tag: "clock_hands"
      },
      {
        stem: "Jika jarum pendek menunjuk ke nombor 4 dan jarum panjang di nombor 12, pukul berapakah itu?",
        options: ["Pukul 4", "Pukul 12", "Pukul 4 setengah", "Pukul 4 suku"],
        correct_index: 0,
        explanation: "Apabila jarum panjang di 12, ia adalah pukul tepat. Jarum pendek di 4 bermaksud Pukul 4.",
        tp_level: "TP2",
        misconception_tag: "clock_oclock"
      },
      {
        stem: "Apakah hari selepas hari Khamis?",
        options: ["Rabu", "Sabtu", "Jumaat", "Ahad"],
        correct_index: 2,
        explanation: "Urutan hari ialah Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu, Ahad. Selepas Khamis ialah Jumaat.",
        tp_level: "TP2",
        misconception_tag: "days_of_week"
      },
      {
        stem: "Jarum panjang menunjuk tepat ke nombor 9 pada muka jam. Ini menunjukkan pecahan jam apa?",
        options: ["Suku jam", "Setengah jam", "Tepat jam", "Tiga suku jam"],
        correct_index: 3,
        explanation: "Dari 12 ke 9 ialah tiga daripada empat bahagian muka jam, iaitu tiga suku jam.",
        tp_level: "TP3",
        misconception_tag: "three_quarters_hour"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Jarum pendek tunjuk JAM, jarum panjang tunjuk MINIT.",
        "Jarum panjang di 12 = Tepat, di 3 = Suku, di 6 = Setengah, di 9 = Tiga suku.",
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
    celebrationMessage: "Tahniah {student_name}! Kamu kini sudah pandai membaca muka jam dan urutan hari serta bulan."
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
      text: "Cikgu Matematik mengajak murid Tahun 1 bermain detektif sukatan di dalam kelas! Mereka mengukur meja menggunakan jengkal, menimbang buku dengan guli, dan menyukat air jag dengan cawan.",
      helpContinuation: "Dalam Tahun 1 KSSR, kita belajar menyukat menggunakan objek di sekeliling (unit bukan piawai) sebelum guna pembaris di Tahun 2!",
      dialogue: "Seronoknya {student_name}! Tahukah kamu jari, klip kertas, guli dan cawan boleh digunakan untuk mengukur dan membanding?"
    },
    iCanStatement: "Saya boleh membanding dan mengukur panjang, jisim serta isi padu cecair menggunakan unit bukan piawai yang sesuai.",
    cpa: {
      concrete: {
        title: "3 Jenis Sukatan Tahun 1 (Unit Bukan Piawai)",
        explanation: "• PANJANG (panjang/pendek, tinggi/rendah, jauh/dekat): diukur guna jengkal, hasta, depa, tapak kaki, klip kertas atau batang aiskrim.\n• JISIM (berat/ringan): ditimbang guna neraca tuas bersama guli, blok kayu atau bateri.\n• ISI PADU CECAIR (penuh/separuh/kosong, banyak/sedikit): disukat guna cawan, gelas, sudu atau mangkuk."
      },
      pictorial: {
        title: "Contoh Bacaan Sukatan",
        explanation: "• Panjang pensel = 5 klip kertas; Panjang pemadam = 2 klip kertas → Pensel lebih PANJANG.\n• 1 kotak pensel seimbang dengan 8 biji guli → Jisim kotak pensel = 8 biji guli.\n• 1 jag air dapat mengisi penuh 6 cawan → Isi padu jag = 6 cawan."
      },
      abstract: {
        title: "Syarat Adil Unit Bukan Piawai",
        explanation: "Apabila membandingkan dua objek, kita MESTI menggunakan unit yang SAMA saiz (contoh: semua klip kertas sama besar, atau semua cawan sama saiz) dan disusun rapat tanpa ruang kosong.",
        key_term: "Unit Bukan Piawai",
        key_definition: "Alat atau bahagian badan (seperti jengkal, klip kertas, guli, cawan) yang digunakan untuk mengukur sebelum menggunakan unit piawai."
      }
    },
    workedExample: {
      problem: "Panjang sebatang berus gigi ialah 6 klip kertas. Panjang sebatang pensel ialah 8 klip kertas. Objek manakah lebih pendek, dan berapakah bezanya?",
      steps: [
        "Pastikan kedua-dua objek diukur dengan unit yang sama (klip kertas).",
        "Bandingkan nilai: 6 klip kertas (berus gigi) dan 8 klip kertas (pensel).",
        "6 lebih kecil daripada 8, maka berus gigi lebih PENDEK.",
        "Beza panjang: 8 − 6 = 2 klip kertas."
      ],
      commonMistake: "Murid kadang-kadang menyusun klip kertas dengan jarak yang renggang atau membandingkan 3 cawan besar dengan 4 cawan kecil.",
      correctReasoning: "Unit ukuran mesti diletakkan hujung-ke-hujung secara lurus dan semua unit mesti sama saiz."
    },
    practice: {
      widget_type: "drag_and_drop",
      instruction: "Isihkan alat unit bukan piawai ini mengikut jenis sukatan yang betul.",
      seed_data: {
        instruction: "Pilih setiap alat dan letakkan ke dalam kumpulan sukatan yang sesuai!",
        items: [
          { id: "u1", label: "Jengkal tangan", category: "panjang" },
          { id: "u2", label: "Klip kertas", category: "panjang" },
          { id: "u3", label: "Guli & Neraca", category: "jisim" },
          { id: "u4", label: "Cawan air", category: "isipadu" }
        ],
        targets: [
          { category: "panjang", title: "Ukur Panjang" },
          { category: "jisim", title: "Timbang Jisim (Berat)" },
          { category: "isipadu", title: "Sukat Isi Padu Cecair" }
        ]
      }
    },
    questions: [
      {
        stem: "Alat bukan piawai manakah yang paling sesuai untuk menyukat isi padu air di dalam baldi?",
        options: ["Klip kertas", "Cawan", "Jengkal", "Pemadam"],
        correct_index: 1,
        explanation: "Cawan digunakan untuk menyukat cecair seperti air.",
        tp_level: "TP1",
        misconception_tag: "volume_unit_choice"
      },
      {
        stem: "Pada neraca timbang, dulang yang meletakkan sebiji tembikai turun ke bawah manakala dulang sebiji epal naik ke atas. Ini bermaksud...",
        options: [
          "Tembikai lebih berat daripada epal",
          "Epal lebih berat daripada tembikai",
          "Jisim kedua-duanya sama berat",
          "Tembikai lebih ringan"
        ],
        correct_index: 0,
        explanation: "Objek yang lebih berat akan menarik dulang neraca turun ke bawah.",
        tp_level: "TP2",
        misconception_tag: "balance_scale_heavier"
      },
      {
        stem: "Panjang buku cerita ialah 4 batang penyedut minuman. Panjang meja ialah 10 batang penyedut minuman. Pernyataan manakah betul?",
        options: [
          "Buku cerita lebih panjang daripada meja",
          "Meja dan buku sama panjang",
          "Meja lebih panjang daripada buku cerita",
          "Meja lebih pendek"
        ],
        correct_index: 2,
        explanation: "10 lebih banyak daripada 4, jadi meja lebih panjang daripada buku cerita.",
        tp_level: "TP2",
        misconception_tag: "compare_length_nonstandard"
      },
      {
        stem: "Sebotol jus dapat mengisi penuh 5 gelas. Dua botol jus yang sama dapat mengisi berapa gelas?",
        options: ["5 gelas", "7 gelas", "8 gelas", "10 gelas"],
        correct_index: 3,
        explanation: "5 gelas + 5 gelas = 10 gelas jus.",
        tp_level: "TP4",
        misconception_tag: "volume_doubling"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Panjang diukur guna jengkal, klip kertas, atau batang aiskrim.",
        "Jisim (berat/ringan) ditimbang guna neraca bersama guli atau blok sama saiz.",
        "Isi padu cecair disukat guna cawan, gelas atau mangkuk yang sama besar."
      ],
      memoryTip: "Panjang guna Jengkal, Berat guna Guli, Air guna Cawan — semua mesti SAMA SAIZ!",
      flashcards: [
        { term: "Jengkal", definition: "Jarak dari hujung ibu jari hingga hujung jari kelingking yang dibuka luas." },
        { term: "Dulang Neraca Turun", definition: "Menunjukkan objek di dulang itu lebih BERAT." },
        { term: "Separuh Penuh", definition: "Paras air berada tepat di bahagian tengah bekas." }
      ]
    },
    badgeName: "Detektif Sukatan",
    celebrationMessage: "Syabas {student_name}! Kamu pandai mengukur panjang, menimbang jisim dan menyukat cecair."
  }),

  // ===========================================================================
  // TOPIK 7: BENTUK — BENTUK 3D DAN 2D (SP 7.1.1, 7.1.2, 7.2.1, 7.2.2)
  // ===========================================================================
  buildKssrLesson({
    id: "kssr-m1-t7-sp711",
    topicNumber: 7,
    topic: "Bentuk",
    subtopic: "Bentuk 3D & 2D",
    skCode: "7.1",
    skTitle: "Bentuk Tiga Dimensi (3D) dan Dua Dimensi (2D)",
    spCode: "7.1.1",
    spTitle: "Menamakan bentuk kuboid, kubus, kon, piramid tapak segi empat sama, silinder dan sfera serta bentuk 2D",
    title: "Kenali Bentuk 3D (Bongkah) dan Bentuk 2D (Rata)",
    tpLevel: "TP2",
    story: {
      text: "Di sudut mainan kelas, ada kotak tisu, dadu, tin minuman, topi hari jadi, dan bola getah. Apabila murid menekap permukaan bawah setiap bongkah di atas kertas, terhasillah bentuk 2D yang cantik!",
      helpContinuation: "Mari kita kenal kesemua 6 bentuk 3D dan 4 bentuk 2D mengikut sukatan KSSR Tahun 1!",
      dialogue: "Hai {student_name}! Cuba lihat sekeliling bilik kamu sekarang — hampir semua barang mempunyai bentuk 3D dan 2D!"
    },
    iCanStatement: "Saya boleh menamakan 6 bentuk 3D (kubus, kuboid, piramid, kon, silinder, sfera) dan 4 bentuk 2D (segi empat sama, segi empat tepat, segi tiga, bulatan) serta cirinya.",
    cpa: {
      concrete: {
        title: "6 Bentuk 3D di Sekeliling Kita",
        explanation: "• Kubus (contoh: dadu) — 6 permukaan rata sama saiz\n• Kuboid (contoh: kotak tisu / pemadam)\n• Piramid tapak segi empat sama (contoh: khemah piramid)\n• Silinder (contoh: tin minuman) — boleh bergolek\n• Kon (contoh: topi parti / kon ais krim) — ada 1 bucu tajam\n• Sfera (contoh: bola / guli) — 1 permukaan melengkung, tiada bucu"
      },
      pictorial: {
        title: "4 Bentuk 2D (Bentuk Rata)",
        explanation: "• Segi empat sama: 4 sisi lurus SAMA panjang, 4 bucu.\n• Segi empat tepat: 4 sisi lurus (sisi bertentangan sama panjang), 4 bucu.\n• Segi tiga: 3 sisi lurus, 3 bucu.\n• Bulatan: 1 sisi melengkung, 0 bucu."
      },
      abstract: {
        title: "Perbezaan Bentuk 3D dan 2D",
        explanation: "Bentuk 3D ialah bentuk bongkah yang boleh dipegang dan diisi ruang di dalamnya (ada permukaan rata / melengkung). Bentuk 2D ialah bentuk rata seperti lukisan di atas kertas (ada garis lurus / melengkung).",
        key_term: "Bucu & Sisi",
        key_definition: "Bucu ialah penjuru tajam tempat dua sisi bertemu. Permukaan melengkung membolehkan bentuk 3D seperti sfera dan silinder bergolek."
      }
    },
    workedExample: {
      problem: "Apakah nama bentuk 3D bagi sebiji bola sepak, dan mengapakah ia mudah bergolek?",
      steps: [
        "Perhatikan bentuk bola sepak — ia bulat sepenuhnya di semua arah.",
        "Dalam KSSR Tahun 1, bentuk bongkah bulat seperti bola dipanggil SFERA (bukan bulatan!).",
        "Sfera mempunyai 1 permukaan melengkung sahaja dan tiada bucu atau permukaan rata.",
        "Oleh sebab permukaannya melengkung, sfera sangat mudah bergolek ke mana-mana arah."
      ],
      commonMistake: "Murid sering memanggil bola sebagai 'bulatan' (2D) atau memanggil kotak tisu panjang sebagai 'kubus' (sedangkan ia kuboid).",
      correctReasoning: "Bola ialah SFERA (3D), lukisan duit syiling ialah BULATAN (2D). Kubus semua mukanya segi empat sama, kuboid berbentuk kotak panjang."
    },
    practice: {
      widget_type: "drag_and_drop",
      instruction: "Isihkan nama bentuk di bawah mengikut kumpulan Bentuk 3D dan Bentuk 2D.",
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
        stem: "Apakah bentuk 3D bagi sebiji dadu?",
        options: ["Kuboid", "Kubus", "Kon", "Silinder"],
        correct_index: 1,
        explanation: "Dadu mempunyai 6 permukaan rata segi empat sama yang serupa, iaitu bentuk Kubus.",
        tp_level: "TP1",
        misconception_tag: "cube_vs_cuboid"
      },
      {
        stem: "Berapakah bilangan sisi lurus dan bucu bagi bentuk 2D segi tiga?",
        options: ["3 sisi lurus dan 3 bucu", "4 sisi lurus dan 4 bucu", "1 sisi melengkung", "2 sisi lurus dan 3 bucu"],
        correct_index: 0,
        explanation: "Segi tiga sentiasa mempunyai 3 sisi lurus dan 3 bucu.",
        tp_level: "TP2",
        misconception_tag: "triangle_properties"
      },
      {
        stem: "Bentuk 3D manakah yang mempunyai 1 permukaan melengkung dan TIADA bucu?",
        options: ["Kubus", "Piramid", "Sfera", "Kon"],
        correct_index: 2,
        explanation: "Sfera (seperti bola) hanya mempunyai 1 permukaan melengkung dan 0 bucu.",
        tp_level: "TP3",
        misconception_tag: "sphere_properties"
      },
      {
        stem: "Jika kamu menekap tapak bawah sebuah tin minuman (silinder) di atas kertas, apakah bentuk 2D yang terhasil?",
        options: ["Segi tiga", "Segi empat tepat", "Segi empat sama", "Bulatan"],
        correct_index: 3,
        explanation: "Permukaan rata pada bahagian atas dan bawah silinder berbentuk bulatan.",
        tp_level: "TP4",
        misconception_tag: "3d_to_2d_face"
      }
    ],
    takeaway: {
      summaryPoints: [
        "6 bentuk 3D Tahun 1: Kubus, Kuboid, Piramid, Silinder, Kon dan Sfera.",
        "4 bentuk 2D Tahun 1: Segi empat sama, Segi empat tepat, Segi tiga dan Bulatan.",
        "Bentuk 3D ialah bongkah yang boleh dipegang; bentuk 2D ialah lukisan rata."
      ],
      memoryTip: "Bola itu SFERA (3D), lukisan cincin itu BULATAN (2D)!",
      flashcards: [
        { term: "Kubus", definition: "Bentuk 3D dengan 6 permukaan rata segi empat sama, 8 bucu dan 12 tepi lurus." },
        { term: "Silinder", definition: "Bentuk 3D dengan 2 permukaan rata bulatan dan 1 permukaan melengkung (contoh: tin)." },
        { term: "Bulatan", definition: "Bentuk 2D dengan 1 sisi melengkung dan 0 bucu." }
      ]
    },
    badgeName: "Pereka Bentuk Pintar",
    celebrationMessage: "Cemerlang {student_name}! Kamu kini mengenali semua bentuk 3D dan 2D di sekeliling kita."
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
      text: "Cikgu Alia menanyakan buah kegemaran murid kelas Tahun 1 Cerdas. 5 orang suka epal, 3 orang suka pisang, dan 6 orang suka tembikai. Cikgu melukis jadual bergambar supaya semua murid boleh membacanya dengan cepat!",
      helpContinuation: "Mari kita pelajari cara mengumpul maklumat guna gundal dan membaca jadual piktograf!",
      dialogue: "Hai {student_name}! Piktograf itu seperti peta gambar yang bercerita tentang nombor. Senang sangat nak baca!"
    },
    iCanStatement: "Saya boleh mengumpul data menggunakan gundal serta membaca maklumat paling banyak, paling sedikit dan jumlah daripada piktograf.",
    cpa: {
      concrete: {
        title: "Mengumpul Data dengan Gundal (Ikat 5)",
        explanation: "Setiap kali seorang kawan memilih buah, kita lukis 1 garis lurus ( | ). Apabila cukup 4 garis ( |||| ), garis ke-5 dipalang menyerong supaya membentuk 1 ikatan 5. Cara ini mengelakkan kita tersalah bilang!"
      },
      pictorial: {
        title: "Membaca Piktograf Buah Kegemaran",
        explanation: "Buah Kegemaran Tahun 1 Cerdas (1 gambar = 1 murid):\n• Epal     : 🍎 🍎 🍎 🍎 🍎 (5 orang)\n• Pisang   : 🍌 🍌 🍌 (3 orang)\n• Tembikai : 🍉 🍉 🍉 🍉 🍉 🍉 (6 orang)\nPaling ramai suka: Tembikai (6 orang). Paling sedikit: Pisang (3 orang)."
      },
      abstract: {
        title: "3 Perkara Wajib Semak pada Piktograf",
        explanation: "1. Baca TAJUK piktograf.\n2. Semak PETUNJUK (dalam Tahun 1, biasanya 1 gambar mewakili 1 objek/orang).\n3. Bilang setiap baris untuk mencari paling banyak, paling sedikit, beza, dan jumlah keseluruhan.",
        key_term: "Piktograf",
        key_definition: "Jadual atau carta yang menggunakan gambar atau simbol untuk mewakili bilangan data."
      }
    },
    workedExample: {
      problem: "Berdasarkan piktograf kelas 1 Cerdas (Epal: 5, Pisang: 3, Tembikai: 6), berapakah jumlah semua murid yang ditanya?",
      steps: [
        "Bilang gambar bagi setiap jenis buah: Epal = 5, Pisang = 3, Tembikai = 6.",
        "Tambahkan dua nombor dahulu: 5 + 3 = 8.",
        "Tambahkan nombor ketiga: 8 + 6 = 14.",
        "Maka jumlah semua murid ialah 14 orang."
      ],
      commonMistake: "Murid kadang-kadang hanya mengira baris yang paling panjang sahaja apabila ditanya 'jumlah semua murid'.",
      correctReasoning: "Perkataan 'jumlah semua' bermaksud kita perlu menambah bilangan dari SEMUA baris di dalam piktograf."
    },
    practice: {
      widget_type: "quiz_wheel",
      instruction: "Pusing Roda Cabaran untuk membaca maklumat daripada piktograf buah kegemaran (Epal: 5, Pisang: 3, Tembikai: 6)!",
      seed_data: {
        instruction: "Rujuk data: Epal = 5 murid, Pisang = 3 murid, Tembikai = 6 murid.",
        questions: [
          {
            question: "Buah apakah yang paling digemari oleh murid Tahun 1 Cerdas?",
            options: ["Epal (5)", "Pisang (3)", "Tembikai (6)"],
            correct_index: 2,
            explanation: "Tembikai mempunyai 6 gambar, iaitu bilangan paling banyak!"
          },
          {
            question: "Berapakah beza murid yang suka Tembikai (6) berbanding Pisang (3)?",
            options: ["2 orang", "3 orang", "9 orang"],
            correct_index: 1,
            explanation: "Beza bermaksud tolak: 6 − 3 = 3 orang murid."
          },
          {
            question: "Berapakah jumlah murid yang suka Epal (5) dan Pisang (3)?",
            options: ["8 orang", "2 orang", "11 orang"],
            correct_index: 0,
            explanation: "5 + 3 = 8 orang murid suka Epal dan Pisang."
          }
        ]
      }
    },
    questions: [
      {
        stem: "Apakah yang dimaksudkan dengan piktograf?",
        options: [
          "Carta yang menggunakan gambar untuk menunjukkan data",
          "Alat untuk menimbang berat buah",
          "Bentuk tiga dimensi yang boleh bergolek",
          "Sejenis wang kertas Malaysia"
        ],
        correct_index: 0,
        explanation: "Piktograf menggunakan gambar atau simbol bagi mewakili bilangan sesuatu data.",
        tp_level: "TP1",
        misconception_tag: "pictograph_definition"
      },
      {
        stem: "Dalam kaedah gundal, berapakah bilangan garis dalam satu ikatan penuh yang berpalang?",
        options: ["4", "5", "6", "10"],
        correct_index: 1,
        explanation: "Empat garis menegak dan satu garis palang menyerong membentuk 1 ikatan bernilai 5.",
        tp_level: "TP2",
        misconception_tag: "tally_bundle_five"
      },
      {
        stem: "Dalam piktograf haiwan peliharaan: Kucing = 7, Ikan = 4, Arnab = 2. Haiwan manakah yang paling sedikit dipelihara?",
        options: ["Kucing", "Ikan", "Arnab", "Sama banyak"],
        correct_index: 2,
        explanation: "Arnab mempunyai 2 gambar sahaja, iaitu yang paling sedikit.",
        tp_level: "TP2",
        misconception_tag: "pictograph_least"
      },
      {
        stem: "Merujuk data sama (Kucing = 7, Ikan = 4, Arnab = 2), berapakah jumlah semua haiwan peliharaan?",
        options: ["11", "12", "14", "13"],
        correct_index: 3,
        explanation: "7 + 4 = 11, kemudian 11 + 2 = 13 ekor haiwan peliharaan.",
        tp_level: "TP4",
        misconception_tag: "pictograph_total"
      }
    ],
    takeaway: {
      summaryPoints: [
        "Gundal membantu kita mengira data dengan kemas dalam ikatan 5.",
        "Piktograf menggunakan gambar untuk memaparkan maklumat supaya mudah dibandingkan.",
        "Sentiasa baca tajuk, petunjuk, dan bilang gambar dengan teliti untuk menjawab soalan."
      ],
      memoryTip: "Satu ikatan gundal = 5; baca tajuk dan bilang gambar pada piktograf!",
      flashcards: [
        { term: "Gundal", definition: "Tanda garis untuk mengumpul dan membilang data dalam kumpulan 5." },
        { term: "Piktograf", definition: "Carta bergambar yang menunjukkan bilangan bagi setiap kategori." },
        { term: "Beza Data", definition: "Tolak bilangan yang kecil daripada bilangan yang besar." }
      ]
    },
    badgeName: "Penganalisis Data Cilik",
    celebrationMessage: "Tahniah {student_name}! Kamu telah menguasai kesemua 8 topik Matematik Tahun 1 KSSR Semakan!"
  })
];

/**
 * Cari pelajaran KSSR Matematik Tahun 1 yang sepadan berdasarkan nama topik / subtopik / kod SP.
 */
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
