// src/data/kssr/matematikTahun1Posters.js
// Pelan Poster Rumusan Bergambar (Infografik Bilik Darjah) untuk kesemua 11 Subtopik
// Matematik Tahun 1 (KSSR Semakan) — memadankan teks besar, simbol visual & rajah SVG berwarna

export const MATEMATIK_TAHUN1_POSTERS = {
  "kssr-m1-t1-sp111": {
    theme: "emerald",
    posterTitle: "BANDING KUANTITI",
    tagline: "Padankan satu-dengan-satu, terus nampak siapa lebih!",
    heroVisual: {
      type: "compare_groups",
      topLabel: "Lebih Banyak (8)",
      topCount: 8,
      topItem: "rambutan",
      bottomLabel: "Lebih Sedikit (5)",
      bottomCount: 5,
      bottomItem: "rambutan",
      showPairing: true
    },
    posterCards: [
      { badge: "ADA BAKI", label: "Lebih Banyak", note: "Masih ada objek yang tidak berpasangan." },
      { badge: "HABIS DULU", label: "Lebih Sedikit", note: "Objek habis dipadankan terlebih dahulu." },
      { badge: "TIADA BAKI", label: "Sama Banyak", note: "Semua objek berpasangan tepat 1-ke-1." }
    ],
    flashcardVisuals: [
      { symbol: "8 > 5", accent: "emerald" },
      { symbol: "5 < 8", accent: "amber" },
      { symbol: "5 = 5", accent: "sky" }
    ]
  },

  "kssr-m1-t1-sp161": {
    theme: "sky",
    posterTitle: "RUMAH PULUH & SA",
    tagline: "10 ikat jadi 1 Puluh di kiri · Baki di Rumah Sa di kanan!",
    heroVisual: {
      type: "place_value_blocks",
      tens: 3,
      ones: 4,
      highlight: "tens",
      showTotal: true,
      caption: "34 = 3 Puluh (30) + 4 Sa (4)"
    },
    posterCards: [
      { badge: "KIRI", label: "Rumah Puluh", note: "1 rod biru bernilai 10." },
      { badge: "KANAN", label: "Rumah Sa", note: "Kubus oren bernilai 0 hingga 9." },
      { badge: "BEZA", label: "Tempat vs Digit", note: "Tempat = Perkataan · Digit = Angka." }
    ],
    flashcardVisuals: [
      { symbol: "10", accent: "sky" },
      { symbol: "1", accent: "amber" },
      { symbol: "40 + 5", accent: "emerald" }
    ]
  },

  "kssr-m1-t1-sp181": {
    theme: "amber",
    posterTitle: "BUKIT NOMBOR BUNDAR",
    tagline: "Lihat digit SA di kanan — 0 hingga 4 turun, 5 hingga 9 naik!",
    heroVisual: {
      type: "number_line_hill",
      start: 20,
      target: 27,
      showArrow: true,
      caption: "27 ada Sa = 7 → bergolek ke atas menjadi 30!"
    },
    posterCards: [
      { badge: "0, 1, 2, 3, 4", label: "Bundar Bawah", note: "Kekal Puluh, tukar Sa jadi 0." },
      { badge: "5, 6, 7, 8, 9", label: "Bundar Atas", note: "Tambah 1 pada Puluh, Sa jadi 0." },
      { badge: "SA = 5", label: "Di Puncak", note: "Digit 5 sentiasa naik ke puluh atas!" }
    ],
    flashcardVisuals: [
      { symbol: "14 → 10", accent: "sky" },
      { symbol: "65 → 70", accent: "amber" },
      { symbol: "89 → 90", accent: "emerald" }
    ]
  },

  "kssr-m1-t2-sp221": {
    theme: "emerald",
    posterTitle: "RAKAN 10 TAMBAH PANTAS",
    tagline: "Penuhkan Bingkai 10 dahulu, kemudian tambah bakinya!",
    heroVisual: {
      type: "ten_frame_add",
      a: 8,
      b: 6,
      showAnswer: true,
      caption: "8 + 2 = 10 penuh, tambah baki 4 → 14!"
    },
    posterCards: [
      { badge: "1+9 · 2+8", label: "Rakan 10", note: "Pasangan yang sentiasa jadi 10." },
      { badge: "3+7 · 4+6", label: "Rakan 10", note: "5 + 5 juga membentuk 10 penuh." },
      { badge: "+", label: "Kata Kunci", note: "Jumlah, kesemuanya, gabung, tambah." }
    ],
    flashcardVisuals: [
      { symbol: "6 + 4 = 10", accent: "emerald" },
      { symbol: "9 + 5 = 14", accent: "amber" },
      { symbol: "+", accent: "sky" }
    ]
  },

  "kssr-m1-t2-sp232": {
    theme: "coral",
    posterTitle: "BENTUK LAZIM TOLAK",
    tagline: "Susun Puluh & Sa lurus — Mula dari kanan (Sa)!",
    heroVisual: {
      type: "vertical_subtraction",
      top: 52,
      bottom: 17,
      showAnswer: true,
      caption: "Pinjam 1 Puluh (10 Sa) jika digit Sa atas lebih kecil!"
    },
    posterCards: [
      { badge: "KANAN", label: "Mula Rumah Sa", note: "Sentiasa tolak lajur Sa dahulu." },
      { badge: "PINJAM 1", label: "Kumpul Semula", note: "1 Puluh ditukar jadi 10 Sa." },
      { badge: "−", label: "Kata Kunci", note: "Baki, tinggal, beza, kurang." }
    ],
    flashcardVisuals: [
      { symbol: "−", accent: "coral" },
      { symbol: "1P → 10S", accent: "amber" },
      { symbol: "50 − 20", accent: "emerald" }
    ]
  },

  "kssr-m1-t3-sp311": {
    theme: "coral",
    posterTitle: "PIZA PECAHAN TAHUN 1",
    tagline: "Syarat Wajib Pecahan: Semua bahagian MESTI sama besar!",
    heroVisual: {
      type: "fraction_visual",
      items: [
        { numerator: 1, denominator: 2, label: "1/2 Setengah" },
        { numerator: 1, denominator: 4, label: "1/4 Suku" },
        { numerator: 2, denominator: 4, label: "2/4 = 1/2" },
        { numerator: 3, denominator: 4, label: "3/4 Tiga Suku" }
      ],
      caption: "4 Pecahan Utama KSSR Tahun 1"
    },
    posterCards: [
      { badge: "1/2", label: "Setengah", note: "1 daripada 2 bahagian sama besar." },
      { badge: "1/4", label: "Suku", note: "1 daripada 4 bahagian sama besar." },
      { badge: "3/4", label: "Tiga Suku", note: "3 daripada 4 bahagian sama besar." }
    ],
    flashcardVisuals: [
      { symbol: "1/2", accent: "coral" },
      { symbol: "1/4", accent: "amber" },
      { symbol: "3/4", accent: "emerald" }
    ]
  },

  "kssr-m1-t4-sp411": {
    theme: "amber",
    posterTitle: "WANG MALAYSIA (SEN & RM)",
    tagline: "Kenal warna wang kertas & ingat 100 sen = RM1!",
    heroVisual: {
      type: "money_visual",
      items: ["5sen", "10sen", "20sen", "50sen", "RM1", "RM5", "RM10"],
      caption: "Syiling Perak (5, 10 sen) · Emas (20, 50 sen) · Kertas (RM1, RM5, RM10)"
    },
    posterCards: [
      { badge: "RM1", label: "Wang Biru", note: "Gambar Wau · Sama dengan 100 sen." },
      { badge: "RM5", label: "Wang Hijau", note: "Gambar Burung Enggang." },
      { badge: "RM10", label: "Wang Merah", note: "Gambar Bunga Rafflesia." }
    ],
    flashcardVisuals: [
      { symbol: "RM1", accent: "sky" },
      { symbol: "RM5", accent: "emerald" },
      { symbol: "RM10", accent: "coral" }
    ]
  },

  "kssr-m1-t5-sp522": {
    theme: "teal",
    posterTitle: "MUKA JAM & WAKTU",
    tagline: "Jarum pendek = JAM · Jarum panjang = MINIT!",
    heroVisual: {
      type: "analog_clock",
      clocks: [
        { hour: 3, minute: 0, label: "12 · Tepat" },
        { hour: 3, minute: 15, label: "3 · Suku" },
        { hour: 3, minute: 30, label: "6 · Setengah" },
        { hour: 3, minute: 45, label: "9 · Tiga Suku" }
      ]
    },
    posterCards: [
      { badge: "12 & 6", label: "Tepat & Setengah", note: "Di 12 = Tepat · Di 6 = Setengah." },
      { badge: "3 & 9", label: "Suku & 3 Suku", note: "Di 3 = Suku · Di 9 = Tiga Suku." },
      { badge: "7 & 12", label: "Hari & Bulan", note: "7 hari seminggu · 12 bulan setahun." }
    ],
    flashcardVisuals: [
      { symbol: "3:00", accent: "teal" },
      { symbol: "3:30", accent: "amber" },
      { symbol: "7 HARI", accent: "emerald" }
    ]
  },

  "kssr-m1-t6-sp612": {
    theme: "sky",
    posterTitle: "SUKATAN BUKAN PIAWAI",
    tagline: "Guna unit sama saiz untuk ukur panjang, berat & air!",
    heroVisual: {
      type: "measure_visual",
      mode: "length_clips",
      labelTop: "Pensel (5 klip)",
      clipsTop: 5,
      labelBottom: "Pemadam (2 klip)",
      clipsBottom: 2,
      caption: "Susun klip kertas sama saiz rapat-rapat dari hujung ke hujung!"
    },
    posterCards: [
      { badge: "PANJANG", label: "Klip & Jengkal", note: "Banding panjang & pendek." },
      { badge: "JISIM", label: "Neraca & Guli", note: "Dulang turun ke bawah = Lebih Berat." },
      { badge: "ISI PADU", label: "Cawan & Gelas", note: "Bilang cawan penuh = Isi padu air." }
    ],
    flashcardVisuals: [
      { symbol: "PANJANG", accent: "sky" },
      { symbol: "BERAT", accent: "amber" },
      { symbol: "CAWAN", accent: "teal" }
    ]
  },

  "kssr-m1-t7-sp711": {
    theme: "plum",
    posterTitle: "DUNIA BENTUK 3D & 2D",
    tagline: "3D ialah bongkah boleh dipegang · 2D ialah bentuk rata di kertas!",
    heroVisual: {
      type: "shapes_visual",
      shapes: [
        { shape: "kubus", label: "Kubus (3D)" },
        { shape: "silinder", label: "Silinder (3D)" },
        { shape: "kon", label: "Kon (3D)" },
        { shape: "sfera", label: "Sfera (3D)" },
        { shape: "segitiga", label: "Segi Tiga (2D)" },
        { shape: "bulatan", label: "Bulatan (2D)" }
      ]
    },
    posterCards: [
      { badge: "6 BENTUK", label: "Bongkah 3D", note: "Kubus, Kuboid, Piramid, Silinder, Kon, Sfera." },
      { badge: "4 BENTUK", label: "Rata 2D", note: "Segi empat sama, tepat, segi tiga & bulatan." },
      { badge: "BEZA", label: "Sfera vs Bulatan", note: "Sfera seperti bola (3D) · Bulatan rata (2D)." }
    ],
    flashcardVisuals: [
      { symbol: "3D", accent: "plum" },
      { symbol: "2D", accent: "sky" },
      { symbol: "SFERA", accent: "amber" }
    ]
  },

  "kssr-m1-t8-sp821": {
    theme: "teal",
    posterTitle: "GUNDAL & PIKTOGRAF",
    tagline: "1 ikatan gundal = 5 · Baca piktograf dengan bilang gambar!",
    heroVisual: {
      type: "pictograph_visual",
      title: "Contoh Piktograf Buah Kegemaran",
      rows: [
        { label: "Epal", icon: "apple", count: 5 },
        { label: "Rambutan", icon: "rambutan", count: 4 },
        { label: "Pisang", icon: "banana", count: 3 }
      ],
      legend: "1 gambar = 1 murid"
    },
    posterCards: [
      { badge: "IKAT 5", label: "Gundal", note: "4 garis tegak + 1 palang = 5." },
      { badge: "GAMBAR", label: "Piktograf", note: "Carta bergambar untuk tunjuk data." },
      { badge: "PETUNJUK", label: "Baca Teliti", note: "Semak tajuk, petunjuk & bilang setiap baris." }
    ],
    flashcardVisuals: [
      { symbol: "||||/", accent: "teal" },
      { symbol: "CARTA", accent: "emerald" },
      { symbol: "1 = 1", accent: "amber" }
    ]
  }
};
