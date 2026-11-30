// src/data/kssr/matematikTahun1QuizBank.js
// Bank Soalan Tambahan PBD KSSR Semakan Matematik Tahun 1
// Menambah 6 soalan bergambar baharu bagi setiap daripada 11 subtopik
// supaya setiap subtopik mempunyai minimum 10 soalan PBD bergambar (110 soalan kesemuanya)
// untuk penggiliran dinamik setiap kali murid mengulangkaji.

export const MATEMATIK_TAHUN1_EXTRA_QUIZ_BANK = {
  // ==========================================================================
  // 1. SP 1.1.1 — Banding Kuantiti: Banyak, Sedikit dan Sama Banyak (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t1-sp111": [
    {
      stem: "Lihat gambar buah rambutan di bawah. Bakul manakah yang LEBIH SEDIKIT?",
      visual: {
        type: "compare_groups",
        topLabel: "Bakul Ibu",
        topCount: 7,
        topItem: "rambutan",
        bottomLabel: "Bakul Adik",
        bottomCount: 3,
        bottomItem: "rambutan",
        showPairing: true
      },
      options: ["Bakul Ibu", "Bakul Adik", "Kedua-dua sama banyak", "Tiada rambutan"],
      correct_index: 1,
      explanation: "Bakul Adik ada 3 biji sahaja, manakala Bakul Ibu ada 7 biji. Jadi Bakul Adik lebih sedikit.",
      tp_level: "TP1",
      misconception_tag: "fewer_selection"
    },
    {
      stem: "Lihat barisan pensel di bawah. Berapakah lebihnya pensel biru berbanding pensel merah?",
      visual: {
        type: "compare_groups",
        topLabel: "Pensel Biru",
        topCount: 8,
        topItem: "pencil_blue",
        bottomLabel: "Pensel Merah",
        bottomCount: 5,
        bottomItem: "pencil_red",
        showPairing: true
      },
      options: ["2 batang", "3 batang", "4 batang", "5 batang"],
      correct_index: 1,
      explanation: "Selepas 5 pasang dipadankan, terdapat 3 batang pensel biru yang tidak berpasangan (8 − 5 = 3).",
      tp_level: "TP3",
      misconception_tag: "difference_pairing"
    },
    {
      stem: "Bandingkan bilangan epal merah dan gula-gula. Pernyataan manakah yang BETUL?",
      visual: {
        type: "compare_groups",
        topLabel: "Epal",
        topCount: 6,
        topItem: "apple",
        bottomLabel: "Gula-gula",
        bottomCount: 6,
        bottomItem: "candy",
        showPairing: true
      },
      options: [
        "Epal lebih banyak daripada gula-gula",
        "Gula-gula lebih sedikit daripada epal",
        "Epal sama banyak dengan gula-gula",
        "Epal kurang 2 daripada gula-gula"
      ],
      correct_index: 2,
      explanation: "Setiap epal ada pasangan gula-gula tanpa baki (6 dan 6). Jadi kedua-duanya sama banyak.",
      tp_level: "TP2",
      misconception_tag: "equal_different_objects"
    },
    {
      stem: "Hana ada 4 ekor itik. Dia mahu bilangan itiknya SAMA BANYAK dengan 7 ekor ayam. Berapa ekor itik perlu ditambah?",
      visual: {
        type: "compare_groups",
        topLabel: "Itik Hana",
        topCount: 4,
        topItem: "duck",
        bottomLabel: "Ayam",
        bottomCount: 7,
        bottomItem: "chicken",
        showPairing: true
      },
      options: ["2 ekor", "3 ekor", "4 ekor", "5 ekor"],
      correct_index: 1,
      explanation: "Ayam ada 3 ekor lebih daripada itik. Maka Hana perlu tambah 3 ekor itik supaya jadi 7.",
      tp_level: "TP4",
      misconception_tag: "equalizing_groups"
    },
    {
      stem: "Lihat bola kuning dan bola hijau di bawah. Kumpulan manakah yang mempunyai 1 biji LEBIH BANYAK?",
      visual: {
        type: "compare_groups",
        topLabel: "Bola Kuning",
        topCount: 6,
        topItem: "ball_yellow",
        bottomLabel: "Bola Hijau",
        bottomCount: 7,
        bottomItem: "ball_green",
        showPairing: true
      },
      options: ["Bola Kuning", "Bola Hijau", "Sama banyak", "Tiada satu pun"],
      correct_index: 1,
      explanation: "Bola Hijau ada 7 biji manakala Bola Kuning ada 6 biji. Bola Hijau lebih 1 biji.",
      tp_level: "TP2",
      misconception_tag: "more_by_one"
    },
    {
      stem: "Cikgu beri 9 biji gula-gula kepada kumpulan A dan 5 biji kepada kumpulan B. Berapakah kurangan gula-gula kumpulan B?",
      visual: {
        type: "compare_groups",
        topLabel: "Kumpulan A",
        topCount: 9,
        topItem: "candy",
        bottomLabel: "Kumpulan B",
        bottomCount: 5,
        bottomItem: "candy",
        showPairing: true
      },
      options: ["3 biji", "4 biji", "5 biji", "6 biji"],
      correct_index: 1,
      explanation: "9 berbanding 5 mempunyai perbezaan 4 biji. Kumpulan B kurang 4 biji daripada Kumpulan A.",
      tp_level: "TP5",
      misconception_tag: "less_difference_word"
    }
  ],

  // ==========================================================================
  // 2. SP 1.6.1 — Nilai Tempat Puluh dan Sa hingga 100 (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t1-sp161": [
    {
      stem: "Lihat blok Puluh dan Sa di bawah. Nombor apakah yang diwakili oleh blok ini?",
      visual: {
        type: "place_value_blocks",
        tens: 2,
        ones: 6,
        showTotal: false,
        caption: "Bilang rod biru (Puluh) dan kubus oren (Sa)"
      },
      options: ["62", "26", "28", "8"],
      correct_index: 1,
      explanation: "2 Puluh (20) dan 6 Sa (6) membentuk nombor 26.",
      tp_level: "TP1",
      misconception_tag: "place_value_reversal"
    },
    {
      stem: "Apakah NILAI DIGIT bagi digit 8 dalam nombor 84?",
      visual: {
        type: "place_value_blocks",
        tens: 8,
        ones: 4,
        highlight: "tens",
        showTotal: false,
        caption: "Digit 8 berada di Rumah Puluh"
      },
      options: ["8", "40", "80", "84"],
      correct_index: 2,
      explanation: "Digit 8 berada di Rumah Puluh, maka nilai digitnya ialah 80.",
      tp_level: "TP2",
      misconception_tag: "digit_value_tens"
    },
    {
      stem: "Apakah NILAI TEMPAT bagi digit 5 dalam nombor 35?",
      visual: {
        type: "place_value_blocks",
        tens: 3,
        ones: 5,
        highlight: "ones",
        showTotal: false,
        caption: "Perhatikan rumah bagi kubus oren (digit 5)"
      },
      options: ["Puluh", "Sa", "50", "5"],
      correct_index: 1,
      explanation: "Nilai tempat disebut dalam perkataan. Digit 5 berada di kanan, iaitu Rumah Sa.",
      tp_level: "TP2",
      misconception_tag: "place_vs_digit_ones"
    },
    {
      stem: "Lihat blok di bawah: ada 5 rod Puluh dan TIADA kubus Sa. Nombor apakah ini?",
      visual: {
        type: "place_value_blocks",
        tens: 5,
        ones: 0,
        showTotal: false,
        caption: "5 Puluh dan 0 Sa"
      },
      options: ["5", "15", "50", "55"],
      correct_index: 2,
      explanation: "5 Puluh dan 0 Sa ialah 50. Sifar (0) perlu ditulis di Rumah Sa.",
      tp_level: "TP3",
      misconception_tag: "zero_in_ones"
    },
    {
      stem: "Cerakinkan nombor 63 mengikut nilai digitnya.",
      visual: {
        type: "place_value_blocks",
        tens: 6,
        ones: 3,
        showTotal: true,
        caption: "6 rod Puluh + 3 kubus Sa"
      },
      options: ["6 + 3", "60 + 3", "30 + 6", "60 + 30"],
      correct_index: 1,
      explanation: "63 terdiri daripada 60 (6 Puluh) dan 3 (3 Sa), iaitu 60 + 3.",
      tp_level: "TP3",
      misconception_tag: "partition_digit_value"
    },
    {
      stem: "Saya ialah nombor dua digit. Digit Puluh saya ialah 9 dan digit Sa saya ialah 1. Nombor apakah saya?",
      visual: {
        type: "place_value_blocks",
        tens: 9,
        ones: 1,
        showTotal: false,
        caption: "9 rod Puluh + 1 kubus Sa"
      },
      options: ["19", "90", "91", "10"],
      correct_index: 2,
      explanation: "9 Puluh = 90, 1 Sa = 1. Jadi nombornya ialah 91.",
      tp_level: "TP4",
      misconception_tag: "riddle_place_value"
    }
  ],

  // ==========================================================================
  // 3. SP 1.8.1 — Bundarkan Nombor kepada Puluh Terdekat (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t1-sp181": [
    {
      stem: "Lihat kedudukan nombor 14 pada Bukit Nombor. Bundarkan 14 kepada puluh terdekat.",
      visual: { type: "number_line_hill", start: 10, target: 14, showArrow: false },
      options: ["10", "15", "20", "14"],
      correct_index: 0,
      explanation: "Digit Sa bagi 14 ialah 4 (dalam kumpulan 0–4), jadi bundar ke bawah menjadi 10.",
      tp_level: "TP1",
      misconception_tag: "round_down_14"
    },
    {
      stem: "Lihat kedudukan nombor 26 pada Bukit Nombor. Puluh terdekat bagi 26 ialah...",
      visual: { type: "number_line_hill", start: 20, target: 26, showArrow: false },
      options: ["20", "25", "30", "40"],
      correct_index: 2,
      explanation: "Digit Sa ialah 6 (kumpulan 5–9), jadi 26 bergolek ke atas menjadi 30.",
      tp_level: "TP2",
      misconception_tag: "round_up_26"
    },
    {
      stem: "Bundarkan nombor 41 kepada puluh terdekat.",
      visual: { type: "number_line_hill", start: 40, target: 41, showArrow: false },
      options: ["30", "40", "45", "50"],
      correct_index: 1,
      explanation: "41 sangat dekat dengan 40 (digit Sa = 1). Maka puluh terdekat ialah 40.",
      tp_level: "TP2",
      misconception_tag: "round_down_41"
    },
    {
      stem: "Nombor 69 berada hampir dengan 70. Bundarkan 69 kepada puluh terdekat.",
      visual: { type: "number_line_hill", start: 60, target: 69, showArrow: false },
      options: ["60", "65", "70", "80"],
      correct_index: 2,
      explanation: "Digit Sa bagi 69 ialah 9 (dalam 5–9), jadi dibundarkan ke atas menjadi 70.",
      tp_level: "TP3",
      misconception_tag: "round_up_69"
    },
    {
      stem: "Nombor 85 berada tepat di puncak bukit. Apakah puluh terdekat bagi 85?",
      visual: { type: "number_line_hill", start: 80, target: 85, showArrow: false },
      options: ["80", "85", "90", "70"],
      correct_index: 2,
      explanation: "Apabila digit Sa ialah 5, petua KSSR membundarkan ke atas. Jadi 85 → 90.",
      tp_level: "TP3",
      misconception_tag: "round_midpoint_85"
    },
    {
      stem: "Nombor manakah yang apabila dibundarkan kepada puluh terdekat menjadi 50?",
      visual: { type: "number_line_hill", start: 40, target: 47, showArrow: false },
      options: ["42", "44", "47", "56"],
      correct_index: 2,
      explanation: "47 mempunyai digit Sa = 7, maka dibundarkan ke atas menjadi 50. (42 & 44 → 40; 56 → 60).",
      tp_level: "TP5",
      misconception_tag: "reverse_rounding"
    }
  ],

  // ==========================================================================
  // 4. SP 2.2.1 — Tambah Pantas Fakta Asas hingga 18 (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t2-sp221": [
    {
      stem: "Lihat bingkai sepuluh di bawah. Berapakah jumlah 4 + 5?",
      visual: { type: "ten_frame_add", a: 4, b: 5, showAnswer: false },
      options: ["8", "9", "10", "11"],
      correct_index: 1,
      explanation: "4 titik hijau ditambah 5 titik oren menghasilkan 9 kesemuanya.",
      tp_level: "TP1",
      misconception_tag: "add_within_10"
    },
    {
      stem: "Gunakan bingkai sepuluh untuk mengira 8 + 4 = ?",
      visual: { type: "ten_frame_add", a: 8, b: 4, showAnswer: false },
      options: ["11", "12", "13", "14"],
      correct_index: 1,
      explanation: "8 + 2 memenuhkan 10, tambah baki 2 menjadi 12.",
      tp_level: "TP2",
      misconception_tag: "make_ten_8_4"
    },
    {
      stem: "Ibu membeli 7 biji epal dan 6 biji oren. Berapakah jumlah buah semuanya?",
      visual: { type: "ten_frame_add", a: 7, b: 6, showAnswer: false },
      options: ["12", "13", "14", "15"],
      correct_index: 1,
      explanation: "7 + 3 = 10, tambah baki 3 = 13 biji buah.",
      tp_level: "TP3",
      misconception_tag: "make_ten_7_6"
    },
    {
      stem: "Kira jumlah 9 + 5 menggunakan rajah bingkai sepuluh di bawah.",
      visual: { type: "ten_frame_add", a: 9, b: 5, showAnswer: false },
      options: ["13", "14", "15", "16"],
      correct_index: 1,
      explanation: "9 + 1 = 10, tambah baki 4 menjadi 14.",
      tp_level: "TP3",
      misconception_tag: "make_ten_9_5"
    },
    {
      stem: "Apakah nombor yang perlu diisi untuk melengkapkan rakan 10 bagi 6 + ___ = 10?",
      visual: {
        type: "ten_frame_add",
        a: 6,
        b: 4,
        showAnswer: true,
        hideSecond: true,
        caption: "Bilang kotak kosong untuk cukupkan 10!"
      },
      options: ["3", "4", "5", "6"],
      correct_index: 1,
      explanation: "6 + 4 = 10. Masih ada 4 kotak kosong dalam bingkai sepuluh.",
      tp_level: "TP3",
      misconception_tag: "friends_of_ten_6"
    },
    {
      stem: "Amir ada 8 keping pelekat. Kakaknya beri lagi 7 keping pelekat. Berapakah jumlah pelekat Amir?",
      visual: { type: "ten_frame_add", a: 8, b: 7, showAnswer: false },
      options: ["14", "15", "16", "17"],
      correct_index: 1,
      explanation: "8 + 2 = 10, tambah baki 5 = 15 keping pelekat.",
      tp_level: "TP4",
      misconception_tag: "word_problem_add_15"
    }
  ],

  // ==========================================================================
  // 5. SP 2.3.2 — Tolak Dua Nombor Bentuk Lazim hingga 100 (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t2-sp232": [
    {
      stem: "Kira hasil tolak 29 − 14 menggunakan bentuk lazim di bawah.",
      visual: { type: "vertical_subtraction", top: 29, bottom: 14, showAnswer: false },
      options: ["13", "15", "16", "25"],
      correct_index: 1,
      explanation: "Sa: 9 − 4 = 5. Puluh: 2 − 1 = 1. Jawapannya 15.",
      tp_level: "TP1",
      misconception_tag: "sub_no_regroup_29_14"
    },
    {
      stem: "Berapakah baki bagi 56 − 21?",
      visual: { type: "vertical_subtraction", top: 56, bottom: 21, showAnswer: false },
      options: ["35", "37", "25", "45"],
      correct_index: 0,
      explanation: "Sa: 6 − 1 = 5. Puluh: 5 − 2 = 3. Baki ialah 35.",
      tp_level: "TP2",
      misconception_tag: "sub_no_regroup_56_21"
    },
    {
      stem: "Selesaikan 78 − 35 dalam bentuk lazim.",
      visual: { type: "vertical_subtraction", top: 78, bottom: 35, showAnswer: false },
      options: ["42", "43", "53", "33"],
      correct_index: 1,
      explanation: "Sa: 8 − 5 = 3. Puluh: 7 − 3 = 4. Jawapannya 43.",
      tp_level: "TP2",
      misconception_tag: "sub_no_regroup_78_35"
    },
    {
      stem: "Kira 42 − 15 dengan mengumpul semula (pinjam 1 Puluh).",
      visual: { type: "vertical_subtraction", top: 42, bottom: 15, showAnswer: false },
      options: ["27", "33", "37", "23"],
      correct_index: 0,
      explanation: "Pinjam 1 Puluh daripada 4 (tinggal 3): 12 − 5 = 7. Puluh: 3 − 1 = 2. Jawapannya 27.",
      tp_level: "TP3",
      misconception_tag: "sub_regroup_42_15"
    },
    {
      stem: "Ada 60 biji gula-gula di dalam balang. 24 biji telah dimakan. Berapakah baki gula-gula?",
      visual: { type: "vertical_subtraction", top: 60, bottom: 24, showAnswer: false },
      options: ["44", "34", "36", "46"],
      correct_index: 2,
      explanation: "Pinjam 1 Puluh daripada 6 (tinggal 5): 10 − 4 = 6. Puluh: 5 − 2 = 3. Baki 36 biji.",
      tp_level: "TP4",
      misconception_tag: "sub_regroup_zero"
    },
    {
      stem: "Kedai roti ada 81 biji roti. Pada waktu petang, 37 biji telah dijual. Berapakah roti yang belum dijual?",
      visual: { type: "vertical_subtraction", top: 81, bottom: 37, showAnswer: false },
      options: ["44", "54", "56", "46"],
      correct_index: 0,
      explanation: "Pinjam 1 Puluh daripada 8 (tinggal 7): 11 − 7 = 4. Puluh: 7 − 3 = 4. Baki 44 biji.",
      tp_level: "TP5",
      misconception_tag: "sub_regroup_word_81_37"
    }
  ],

  // ==========================================================================
  // 6. SP 3.1.1 — Pecahan: Setengah (1/2) dan Suku (1/4, 2/4, 3/4) (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t3-sp311": [
    {
      stem: "Lihat rajah piza di bawah. Berapakah pecahan bahagian yang BERWARNA?",
      visual: {
        type: "fraction_visual",
        items: [{ numerator: 1, denominator: 2, label: "1 daripada 2 bahagian sama besar" }]
      },
      options: ["Satu perdua (1/2)", "Satu perempat (1/4)", "Tiga perempat (3/4)", "Satu penuh"],
      correct_index: 0,
      explanation: "1 daripada 2 bahagian sama besar ialah satu perdua atau setengah (1/2).",
      tp_level: "TP1",
      misconception_tag: "identify_half"
    },
    {
      stem: "Lihat bahagian berlorek di bawah. Apakah nama pecahan ini?",
      visual: {
        type: "fraction_visual",
        items: [{ numerator: 1, denominator: 4, label: "1 daripada 4 bahagian sama besar" }]
      },
      options: ["Setengah (1/2)", "Suku / Satu perempat (1/4)", "Tiga suku (3/4)", "Dua perempat (2/4)"],
      correct_index: 1,
      explanation: "1 daripada 4 bahagian sama besar disebut satu perempat atau suku (1/4).",
      tp_level: "TP1",
      misconception_tag: "identify_quarter"
    },
    {
      stem: "Rajah manakah yang menunjukkan pecahan TIGA PEREMPAT (3/4)?",
      visual: {
        type: "fraction_visual",
        items: [
          { numerator: 1, denominator: 4, label: "A" },
          { numerator: 2, denominator: 4, label: "B" },
          { numerator: 3, denominator: 4, label: "C" }
        ]
      },
      options: ["Rajah A", "Rajah B", "Rajah C", "Semua rajah"],
      correct_index: 2,
      explanation: "Rajah C mempunyai 3 daripada 4 bahagian yang dilorek, iaitu tiga perempat (3/4).",
      tp_level: "TP2",
      misconception_tag: "identify_three_quarters"
    },
    {
      stem: "Bandingkan kedua-dua rajah ini. Pecahan 2/4 adalah SAMA BESAR dengan...",
      visual: {
        type: "fraction_visual",
        items: [
          { numerator: 2, denominator: 4, label: "2/4" },
          { numerator: 1, denominator: 2, label: "?" }
        ]
      },
      options: ["Suku (1/4)", "Setengah (1/2)", "Tiga suku (3/4)", "Sifar"],
      correct_index: 1,
      explanation: "2 daripada 4 bahagian menutupi separuh bulatan, sama besar dengan setengah (1/2).",
      tp_level: "TP3",
      misconception_tag: "equivalent_2_4_half"
    },
    {
      stem: "Sebiji kek dipotong kepada 4 bahagian sama besar. Adik makan 1 bahagian. Berapakah pecahan kek yang TINGGAL?",
      visual: {
        type: "fraction_visual",
        items: [{ numerator: 3, denominator: 4, label: "Bahagian yang masih tinggal" }]
      },
      options: ["Satu perempat (1/4)", "Satu perdua (1/2)", "Tiga perempat (3/4)", "Empat perempat"],
      correct_index: 2,
      explanation: "4 bahagian tolak 1 bahagian yang dimakan tinggal 3 daripada 4 bahagian, iaitu 3/4.",
      tp_level: "TP4",
      misconception_tag: "remaining_fraction"
    },
    {
      stem: "Mengapakah potongan kek yang tidak sama saiz BUKAN menunjukkan pecahan 1/2?",
      visual: {
        type: "fraction_visual",
        items: [{ unequal: true, label: "Potongan tidak sama saiz" }]
      },
      options: [
        "Kerana warnanya berbeza",
        "Kerana bahagiannya tidak sama besar",
        "Kerana ia berbentuk bulat",
        "Kerana ada dua bahagian sahaja"
      ],
      correct_index: 1,
      explanation: "Syarat wajib pecahan ialah setiap bahagian mestilah dipotong sama besar.",
      tp_level: "TP4",
      misconception_tag: "equal_parts_rule"
    }
  ],

  // ==========================================================================
  // 7. SP 4.1.1 — Duit Syiling & Wang Kertas Malaysia hingga RM10 (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t4-sp411": [
    {
      stem: "Lihat wang kertas di bawah. Apakah warna wang kertas RM10?",
      visual: { type: "money_visual", items: ["RM1", "RM5", "RM10"] },
      options: ["Biru", "Hijau", "Merah", "Ungu"],
      correct_index: 2,
      explanation: "Wang kertas RM10 berwarna merah dengan gambar bunga Rafflesia.",
      tp_level: "TP1",
      misconception_tag: "note_color_rm10"
    },
    {
      stem: "Berapakah jumlah nilai duit syiling di bawah?",
      visual: {
        type: "money_visual",
        items: ["20sen", "20sen", "10sen"],
        caption: "20 sen + 20 sen + 10 sen = ?"
      },
      options: ["30 sen", "40 sen", "50 sen", "60 sen"],
      correct_index: 2,
      explanation: "20 sen + 20 sen = 40 sen, tambah 10 sen menjadi 50 sen.",
      tp_level: "TP2",
      misconception_tag: "sum_coins_50sen"
    },
    {
      stem: "Berapakah jumlah nilai wang kertas di bawah?",
      visual: {
        type: "money_visual",
        items: ["RM5", "RM1", "RM1"],
        caption: "RM5 + RM1 + RM1 = ?"
      },
      options: ["RM6", "RM7", "RM8", "RM10"],
      correct_index: 1,
      explanation: "RM5 + RM1 = RM6, tambah RM1 lagi menjadi RM7.",
      tp_level: "TP2",
      misconception_tag: "sum_notes_rm7"
    },
    {
      stem: "Manakah antara duit syiling berikut yang berwarna EMAS?",
      visual: { type: "money_visual", items: ["5sen", "10sen", "20sen", "50sen"] },
      options: ["5 sen dan 10 sen", "20 sen dan 50 sen", "5 sen dan 20 sen", "10 sen sahaja"],
      correct_index: 1,
      explanation: "Duit syiling 20 sen dan 50 sen Malaysia berwarna emas, manakala 5 sen dan 10 sen berwarna perak.",
      tp_level: "TP2",
      misconception_tag: "gold_coins_id"
    },
    {
      stem: "Harga sebuah buku nota ialah RM4. Aina membayar dengan sekeping RM5. Berapakah baki wangnya?",
      visual: {
        type: "money_visual",
        items: ["RM5"],
        caption: "Bayar RM5 · Harga buku RM4"
      },
      options: ["RM1", "RM2", "RM3", "50 sen"],
      correct_index: 0,
      explanation: "RM5 − RM4 = RM1 baki.",
      tp_level: "TP4",
      misconception_tag: "change_from_rm5"
    },
    {
      stem: "Berapakah keping syiling 20 sen yang sama nilainya dengan RM1 (100 sen)?",
      visual: {
        type: "money_visual",
        items: ["20sen", "20sen", "20sen", "20sen", "20sen"],
        caption: "Bilang 20, 40, 60, 80, 100 sen!"
      },
      options: ["2 keping", "4 keping", "5 keping", "10 keping"],
      correct_index: 2,
      explanation: "5 keping 20 sen bersamaan 100 sen, iaitu RM1.",
      tp_level: "TP5",
      misconception_tag: "five_20sen_rm1"
    }
  ],

  // ==========================================================================
  // 8. SP 5.2.2 — Waktu Sehari, Hari, Bulan dan Muka Jam (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t5-sp522": [
    {
      stem: "Lihat muka jam di bawah. Pukul berapakah yang ditunjukkan?",
      visual: {
        type: "analog_clock",
        clocks: [{ hour: 9, minute: 0, label: "Jarum panjang di 12" }]
      },
      options: ["Pukul 9", "Pukul 12", "Pukul 9 setengah", "Pukul 8"],
      correct_index: 0,
      explanation: "Jarum pendek menunjuk ke 9 dan jarum panjang tepat di 12 bermaksud Pukul 9.",
      tp_level: "TP1",
      misconception_tag: "clock_oclock_9"
    },
    {
      stem: "Lihat muka jam di bawah. Pukul berapakah sekarang?",
      visual: {
        type: "analog_clock",
        clocks: [{ hour: 4, minute: 30, label: "Jarum panjang di 6" }]
      },
      options: ["Pukul 4 suku", "Pukul 4 setengah", "Pukul 6", "Pukul 5 setengah"],
      correct_index: 1,
      explanation: "Jarum pendek melepasi 4 dan jarum panjang di 6 bermaksud Pukul 4 setengah.",
      tp_level: "TP2",
      misconception_tag: "clock_half_430"
    },
    {
      stem: "Lihat kedudukan jarum panjang di nombor 3 pada muka jam ini. Apakah waktunya?",
      visual: {
        type: "analog_clock",
        clocks: [{ hour: 2, minute: 15, label: "Jarum panjang di 3" }]
      },
      options: ["Pukul 2", "Pukul 2 suku", "Pukul 2 setengah", "Pukul 3"],
      correct_index: 1,
      explanation: "Apabila jarum panjang di nombor 3, ia menunjukkan suku jam. Maka Pukul 2 suku.",
      tp_level: "TP2",
      misconception_tag: "clock_quarter_215"
    },
    {
      stem: "Jarum panjang berada di nombor 9. Pukul berapakah yang ditunjukkan pada muka jam ini?",
      visual: {
        type: "analog_clock",
        clocks: [{ hour: 6, minute: 45, label: "Jarum panjang di 9" }]
      },
      options: ["Pukul 6 suku", "Pukul 6 setengah", "Pukul 6 tiga suku", "Pukul 9"],
      correct_index: 2,
      explanation: "Jarum panjang di 9 menunjukkan tiga suku jam. Jadi waktunya ialah Pukul 6 tiga suku.",
      tp_level: "TP3",
      misconception_tag: "clock_three_quarters_645"
    },
    {
      stem: "Hari ini ialah hari Rabu. Apakah hari ESOK?",
      visual: {
        type: "analog_clock",
        clocks: [{ hour: 7, minute: 0, label: "Isnin → Selasa → Rabu → ?" }]
      },
      options: ["Selasa", "Khamis", "Jumaat", "Isnin"],
      correct_index: 1,
      explanation: "Urutan hari ialah Isnin, Selasa, Rabu, Khamis. Jadi esok ialah hari Khamis.",
      tp_level: "TP2",
      misconception_tag: "days_sequence"
    },
    {
      stem: "Berapakah bilangan BULAN dalam satu tahun?",
      visual: {
        type: "analog_clock",
        clocks: [{ hour: 12, minute: 0, label: "Januari hingga Disember" }]
      },
      options: ["7 bulan", "10 bulan", "12 bulan", "24 bulan"],
      correct_index: 2,
      explanation: "Terdapat 12 bulan dalam setahun bermula dari Januari hingga Disember.",
      tp_level: "TP3",
      misconception_tag: "months_in_year"
    }
  ],

  // ==========================================================================
  // 9. SP 6.1.2 — Ukur Panjang, Timbang Jisim & Sukat Isi Padu (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t6-sp612": [
    {
      stem: "Lihat ukuran pensel warna dan berus lukisan menggunakan klip kertas. Berapakah panjang berus lukisan?",
      visual: {
        type: "measure_visual",
        mode: "length_clips",
        labelTop: "Berus Lukisan",
        clipsTop: 7,
        labelBottom: "Pensel Warna",
        clipsBottom: 4
      },
      options: ["4 klip kertas", "6 klip kertas", "7 klip kertas", "11 klip kertas"],
      correct_index: 2,
      explanation: "Baris atas (Berus Lukisan) mempunyai 7 klip kertas yang disusun rapat.",
      tp_level: "TP1",
      misconception_tag: "count_length_clips"
    },
    {
      stem: "Merujuk ukuran di bawah, berapakah LEBIHNYA panjang tali merah berbanding tali biru?",
      visual: {
        type: "measure_visual",
        mode: "length_clips",
        labelTop: "Tali Merah",
        clipsTop: 9,
        labelBottom: "Tali Biru",
        clipsBottom: 5
      },
      options: ["3 klip kertas", "4 klip kertas", "5 klip kertas", "14 klip kertas"],
      correct_index: 1,
      explanation: "9 klip − 5 klip = 4 klip kertas lebih panjang.",
      tp_level: "TP3",
      misconception_tag: "length_difference"
    },
    {
      stem: "Lihat neraca timbang di bawah. Buah manakah yang LEBIH RINGAN?",
      visual: {
        type: "measure_visual",
        mode: "balance_scale",
        leftLabel: "Nanas",
        rightLabel: "Strawberi"
      },
      options: ["Nanas", "Strawberi", "Kedua-duanya sama berat", "Tidak dapat ditentukan"],
      correct_index: 1,
      explanation: "Dulang strawberi naik ke atas, bermaksud strawberi lebih ringan daripada nanas.",
      tp_level: "TP2",
      misconception_tag: "lighter_on_scale"
    },
    {
      stem: "1 jag air dapat memenuhi 6 cawan sama besar. Berapakah isi padu air dalam jag itu?",
      visual: {
        type: "measure_visual",
        mode: "volume_cups",
        bottles: 1,
        cups: 6,
        caption: "1 jag = 6 cawan sama besar"
      },
      options: ["4 cawan", "5 cawan", "6 cawan", "12 cawan"],
      correct_index: 2,
      explanation: "Isi padu 1 jag bersamaan dengan bilangan cawan penuh, iaitu 6 cawan.",
      tp_level: "TP2",
      misconception_tag: "volume_direct_count"
    },
    {
      stem: "Alat manakah yang paling sesuai untuk mengukur PANJANG buku tulis dengan unit bukan piawai?",
      visual: {
        type: "measure_visual",
        mode: "length_clips",
        labelTop: "Buku Tulis",
        clipsTop: 6,
        labelBottom: "Pemadam",
        clipsBottom: 2
      },
      options: ["Cawan air", "Klip kertas sama saiz", "Baldi", "Muka jam"],
      correct_index: 1,
      explanation: "Klip kertas yang sama saiz sesuai untuk mengukur panjang objek rata seperti buku.",
      tp_level: "TP2",
      misconception_tag: "length_tool_choice"
    },
    {
      stem: "1 botol susu dapat memenuhi 3 gelas. Jika Ibu ada 2 botol susu yang sama, berapa gelaskah susu semuanya?",
      visual: {
        type: "measure_visual",
        mode: "volume_cups",
        bottles: 2,
        cups: 6,
        caption: "3 gelas + 3 gelas = ?"
      },
      options: ["4 gelas", "5 gelas", "6 gelas", "9 gelas"],
      correct_index: 2,
      explanation: "3 gelas + 3 gelas = 6 gelas susu semuanya.",
      tp_level: "TP4",
      misconception_tag: "volume_two_bottles"
    }
  ],

  // ==========================================================================
  // 10. SP 7.1.1 — Bentuk 3D (Bongkah) dan Bentuk 2D (Rata) (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t7-sp711": [
    {
      stem: "Lihat bongkah 3D di bawah. Bentuk apakah ini?",
      visual: {
        type: "shapes_visual",
        shapes: [{ shape: "kubus", label: "6 muka rata sama saiz" }]
      },
      options: ["Kubus", "Sfera", "Kon", "Silinder"],
      correct_index: 0,
      explanation: "Kubus mempunyai 6 permukaan rata berbentuk segi empat sama yang sama saiz.",
      tp_level: "TP1",
      misconception_tag: "shape_3d_kubus"
    },
    {
      stem: "Tin minuman dan bekas tisu bulat berbentuk 3D apakah?",
      visual: {
        type: "shapes_visual",
        shapes: [{ shape: "silinder", label: "2 muka rata bulat + 1 muka melengkung" }]
      },
      options: ["Piramid", "Silinder", "Kuboid", "Kon"],
      correct_index: 1,
      explanation: "Silinder mempunyai 2 muka rata berbentuk bulatan dan 1 muka melengkung seperti tin minuman.",
      tp_level: "TP2",
      misconception_tag: "shape_3d_silinder"
    },
    {
      stem: "Lihat bentuk topi parti di bawah. Apakah nama bentuk 3D yang mempunyai 1 bucu tajam di atas?",
      visual: {
        type: "shapes_visual",
        shapes: [{ shape: "kon", label: "1 tapak bulatan + 1 bucu tajam" }]
      },
      options: ["Kubus", "Silinder", "Kon", "Sfera"],
      correct_index: 2,
      explanation: "Kon mempunyai 1 tapak rata berbentuk bulatan, 1 muka melengkung dan 1 bucu tajam.",
      tp_level: "TP2",
      misconception_tag: "shape_3d_kon"
    },
    {
      stem: "Lihat bentuk 2D rata di bawah. Berapakah bilangan SISI LURUS bagi segi tiga?",
      visual: {
        type: "shapes_visual",
        shapes: [{ shape: "segitiga", label: "Segi Tiga (2D)" }]
      },
      options: ["2 sisi lurus", "3 sisi lurus", "4 sisi lurus", "Tiada sisi lurus"],
      correct_index: 1,
      explanation: "Segi tiga mempunyai 3 sisi lurus dan 3 bucu.",
      tp_level: "TP2",
      misconception_tag: "shape_2d_triangle_sides"
    },
    {
      stem: "Manakah antara bentuk 2D berikut yang mempunyai 4 SISI SAMA PANJANG?",
      visual: {
        type: "shapes_visual",
        shapes: [
          { shape: "segiempat_sama", label: "Segi Empat Sama" },
          { shape: "segitiga", label: "Segi Tiga" },
          { shape: "bulatan", label: "Bulatan" }
        ]
      },
      options: ["Segi tiga", "Bulatan", "Segi empat sama", "Kon"],
      correct_index: 2,
      explanation: "Segi empat sama mempunyai 4 sisi lurus yang semuanya sama panjang dan 4 bucu.",
      tp_level: "TP3",
      misconception_tag: "shape_2d_square"
    },
    {
      stem: "Bentuk 3D manakah yang hanya mempunyai 1 permukaan MELENGKUNG dan boleh bergolek ke semua arah?",
      visual: {
        type: "shapes_visual",
        shapes: [
          { shape: "sfera", label: "Sfera" },
          { shape: "kubus", label: "Kubus" },
          { shape: "piramid", label: "Piramid" }
        ]
      },
      options: ["Kubus", "Piramid", "Sfera", "Kuboid"],
      correct_index: 2,
      explanation: "Sfera (seperti bola) hanya ada 1 muka melengkung, tiada bucu dan tiada muka rata.",
      tp_level: "TP4",
      misconception_tag: "shape_3d_sphere_property"
    }
  ],

  // ==========================================================================
  // 11. SP 8.2.1 — Kumpul Data (Gundal) dan Baca Piktograf Mudah (6 soalan tambahan → 10)
  // ==========================================================================
  "kssr-m1-t8-sp821": [
    {
      stem: "Lihat gundal di bawah. Berapakah bilangan yang ditunjukkan oleh gundal ini?",
      visual: {
        type: "pictograph_visual",
        title: "Kiraan Gundal",
        showTally: true,
        rows: [{ label: "Gundal", count: 8, hideCount: true }],
        legend: "1 ikatan = 5, kemudian sambung bilang garis tegak"
      },
      options: ["6", "7", "8", "9"],
      correct_index: 2,
      explanation: "1 ikatan gundal (5) + 3 garis tegak = 8.",
      tp_level: "TP2",
      misconception_tag: "tally_count_8"
    },
    {
      stem: "Lihat piktograf buah kegemaran di bawah. Buah apakah yang PALING DIGEMARI?",
      visual: {
        type: "pictograph_visual",
        title: "Buah Kegemaran Tahun 1 Bestari",
        rows: [
          { label: "Epal", icon: "apple", count: 4 },
          { label: "Rambutan", icon: "rambutan", count: 7 },
          { label: "Pisang", icon: "banana", count: 3 }
        ],
        legend: "1 gambar = 1 murid"
      },
      options: ["Epal", "Rambutan", "Pisang", "Semua sama banyak"],
      correct_index: 1,
      explanation: "Rambutan mempunyai 7 gambar — paling banyak berbanding epal (4) dan pisang (3).",
      tp_level: "TP2",
      misconception_tag: "pictograph_most"
    },
    {
      stem: "Berdasarkan piktograf di bawah, berapa orangkah murid yang suka buah EPAL?",
      visual: {
        type: "pictograph_visual",
        title: "Buah Kegemaran",
        rows: [
          { label: "Epal", icon: "apple", count: 6 },
          { label: "Pisang", icon: "banana", count: 4 }
        ],
        legend: "1 gambar = 1 murid"
      },
      options: ["4 orang", "5 orang", "6 orang", "10 orang"],
      correct_index: 2,
      explanation: "Terdapat 6 gambar epal pada baris Epal. Maka 6 orang murid suka epal.",
      tp_level: "TP1",
      misconception_tag: "pictograph_direct_read"
    },
    {
      stem: "Lihat piktograf haiwan di bawah. Berapakah BEZA bilangan Kucing berbanding Ikan?",
      visual: {
        type: "pictograph_visual",
        title: "Haiwan Peliharaan",
        rows: [
          { label: "Kucing", icon: "cat", count: 8 },
          { label: "Ikan", icon: "fish", count: 5 },
          { label: "Arnab", icon: "rabbit", count: 3 }
        ],
        legend: "1 gambar = 1 ekor"
      },
      options: ["2 ekor", "3 ekor", "4 ekor", "5 ekor"],
      correct_index: 1,
      explanation: "Kucing ada 8 ekor dan Ikan ada 5 ekor. Bezanya ialah 8 − 5 = 3 ekor.",
      tp_level: "TP3",
      misconception_tag: "pictograph_difference"
    },
    {
      stem: "Lihat 2 ikatan gundal penuh di bawah. Berapakah jumlah keseluruhannya?",
      visual: {
        type: "pictograph_visual",
        title: "2 Ikatan Gundal",
        showTally: true,
        rows: [{ label: "Jumlah", count: 10, hideCount: true }],
        legend: "Setiap 1 ikatan = 5"
      },
      options: ["5", "8", "10", "12"],
      correct_index: 2,
      explanation: "5 + 5 = 10. Dua ikatan gundal penuh bersamaan 10.",
      tp_level: "TP3",
      misconception_tag: "tally_two_bundles"
    },
    {
      stem: "Berapakah JUMLAH murid yang memilih Epal dan Pisang dalam piktograf di bawah?",
      visual: {
        type: "pictograph_visual",
        title: "Snek Rehat Tahun 1",
        rows: [
          { label: "Epal", icon: "apple", count: 5 },
          { label: "Pisang", icon: "banana", count: 4 },
          { label: "Rambutan", icon: "rambutan", count: 3 }
        ],
        legend: "1 gambar = 1 murid"
      },
      options: ["8 orang", "9 orang", "10 orang", "12 orang"],
      correct_index: 1,
      explanation: "Epal (5) + Pisang (4) = 9 orang murid.",
      tp_level: "TP4",
      misconception_tag: "pictograph_partial_sum"
    }
  ]
};
