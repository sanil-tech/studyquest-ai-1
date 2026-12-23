// base44/shared/kp2027IkatanModel.mjs
// Canonical SERVER-ONLY authoring model for Pilot B: Ikatan Nombor KP2027 (SK 1.2, SP 1.2.1).
// NEVER imported directly by client student specs or bundles; run
// `node scripts/export-ikatan-public-spec.mjs` to emit the sanitized public client JSON.

export const IKATAN_SCOPE = Object.freeze({
  year: "Tahun 1",
  sk: "1.2",
  sp: "1.2.1",
  title: "Ikatan Nombor",
  curriculum: "KP2027",
  sourceNote:
    "DK Matematik Tahun 1 KP2027 (SK 1.2, SP 1.2.1 — ikatan nombor dua bahagian 0–9 hingga jumlah 18; indikator TP2 bersama kedudukan pada m.s. 38). Susunan halaman Buku Teks Prisma belum disahkan.",
  partMin: 0,
  partMax: 9,
  wholeMin: 1,
  wholeMax: 18,
});

export function validBondPairs(whole) {
  if (!Number.isInteger(whole) || whole < IKATAN_SCOPE.wholeMin || whole > IKATAN_SCOPE.wholeMax) {
    throw new RangeError("Jumlah mesti antara 1 hingga 18.");
  }
  const out = [];
  for (let a = IKATAN_SCOPE.partMin; a <= IKATAN_SCOPE.partMax; a++) {
    const b = whole - a;
    if (b >= IKATAN_SCOPE.partMin && b <= IKATAN_SCOPE.partMax) out.push([a, b]);
  }
  return out;
}

export const IKATAN_COPY = Object.freeze({
  // Reused verified byte-identical Leda clip (SHA-256 d59a2c9e4983...) — exact text/context/tempo match
  wrong: "Belum tepat. Mari fikir dan cuba sekali lagi.",
  partial: "Bagus! Teruskan langkah seterusnya.",
  promptRecall: "Fikir dahulu. Sudah sedia? Ketik lihat jawapan.",
  // New mission-specific clip (Misi Akhir sudah selesai sebelum pilihan bonus; tidak guna semula klip Susunan lama)
  bonusInterlude:
    "Wah, hebatnya kamu! Misi utama sudah selesai. Mahu cuba tiga soalan bonus atau tamatkan misi hari ini?",
  bonusChooseLabel: "Cuba tiga soalan bonus",
  bonusSkipLabel: "Tamatkan misi hari ini",
});

export const IKATAN_MISSION = Object.freeze({
  greeting:
    "Hai, kawan! Bagus kamu jumpa beg benih tadi. Hari ini kita belajar bagaimana dua kumpulan benih membentuk satu jumlah. Itulah ikatan nombor!",
  story:
    "Suku ada lapan biji benih untuk dua bekas kecil di kebun. Bagaimana kita boleh mengagihkan lapan benih ini kepada dua kumpulan tanpa mengubah jumlah semua? Jom teroka bersama!",
  finish:
    "Syabas, kawan! Kamu sudah melengkapkan ikatan benih untuk kedua-dua bekas Suku. Dua bahagian boleh berubah, tetapi jumlah semua tetap sama. Terima kasih kerana membantu Suku!",
  transfer:
    "Dengan bimbingan ibu bapa, ambil enam sudu kecil atau enam butang besar dan dua pinggan. Cuba asingkan kepada dua kumpulan empat dan dua, kemudian alih satu demi satu sambil mengira jumlah semua. Aktiviti ini pilihan di rumah dan tidak direkod sebagai ujian.",
});

export const IKATAN_EXPLORE = Object.freeze([
  {
    id: "ik-teroka-1",
    widgetType: "part_whole_diagram",
    title: "Bahagian dan jumlah semua",
    lead: "Satu kumpulan benih boleh dilihat sebagai dua bahagian dan satu jumlah semua.",
    frames: [
      {
        whole: 5,
        partA: 3,
        partB: 2,
        unknown: "whole",
        focusTarget: "bothParts",
        showObjects: true,
        lead: "Lihat dua bahagian dahulu. Bahagian A ada 3 benih. Bahagian B ada 2 benih.",
        reason: "3 dan 2 ialah dua bahagian yang akan kita gabungkan.",
        nextLabel: "Gabungkan jumlah semua",
        cueSequence: [
          { text: "Lihat Bahagian A. Ada tiga benih.", focus: "bond:partA" },
          { text: "Lihat Bahagian B. Ada dua benih.", focus: "bond:partB" },
        ],
      },
      {
        whole: 5,
        partA: 3,
        partB: 2,
        unknown: null,
        focusTarget: "whole",
        showObjects: true,
        lead: "Sekarang lihat bulatan di atas. Jumlah semua ialah 5.",
        reason: "3 dan 2 membentuk 5. Itulah ikatan nombor bagi 5.",
        cueSequence: [
          { text: "Apabila digabungkan, tiga dan dua membentuk lima. Jumlah semua ialah lima.", focus: "bond:whole" },
        ],
      },
    ],
  },
  {
    id: "ik-teroka-2",
    widgetType: "part_whole_diagram",
    title: "Jumlah semua kekal apabila diagih semula",
    lead: "Satu jumlah boleh dibentuk oleh beberapa pasangan nombor yang berbeza.",
    frames: [
      {
        whole: 6,
        partA: 4,
        partB: 2,
        focusTarget: "bothParts",
        showObjects: true,
        lead: "Mula dengan 6 benih: 4 di Bahagian A dan 2 di Bahagian B.",
        reason: "4 dan 2 membentuk 6.",
        nextLabel: "Alih 1 benih ke Bahagian B",
        cueSequence: [
          { text: "Ada enam benih semuanya.", focus: "bond:whole" },
          { text: "Empat di Bahagian A.", focus: "bond:partA" },
          { text: "Dua di Bahagian B. Empat dan dua membentuk enam.", focus: "bond:partB" },
        ],
      },
      {
        whole: 6,
        partA: 3,
        partB: 3,
        focusTarget: "whole",
        showObjects: true,
        transferIndicator: {
          from: "a",
          to: "b",
          count: 1,
          text: "1 benih dialih: Bahagian A → Bahagian B · Jumlah semua kekal 6",
        },
        lead: "1 benih dialih dari Bahagian A ke Bahagian B. Sekarang 3 dan 3.",
        reason: "Bahagian berubah, tetapi jumlah semua kekal 6 kerana tiada benih ditambah atau dibuang.",
        cueSequence: [
          { text: "Satu benih dialih dari Bahagian A ke Bahagian B.", focus: "bond:bothParts" },
          { text: "Sekarang tiga dan tiga. Jumlah semua kekal enam.", focus: "bond:whole" },
        ],
      },
    ],
  },
  {
    id: "ik-teroka-3",
    widgetType: "part_whole_diagram",
    title: "Pasangan dengan sifar",
    lead: "Bagaimana jika satu bahagian kosong?",
    frames: [
      {
        whole: 7,
        partA: 7,
        partB: 0,
        focusTarget: "partB",
        showObjects: true,
        lead: "Bahagian A ada 7 benih. Bahagian B kosong, iaitu sifar.",
        reason: "7 dan 0 tetap membentuk 7. Bekas kosong tetap satu bahagian bernilai sifar.",
        cueSequence: [
          { text: "Bahagian A ada tujuh benih.", focus: "bond:partA" },
          { text: "Bahagian B kosong, iaitu sifar.", focus: "bond:partB" },
          { text: "Tujuh dan sifar tetap membentuk tujuh.", focus: "bond:whole" },
        ],
      },
    ],
  },
  {
    id: "ik-teroka-4",
    widgetType: "part_whole_diagram",
    title: "Cari bahagian yang hilang",
    lead: "Jika kita tahu jumlah semua dan satu bahagian, kita boleh membilang terus untuk mencari bahagian satu lagi.",
    frames: [
      {
        whole: 9,
        partA: 4,
        partB: null,
        unknown: "partB",
        focusTarget: "partA",
        showObjects: true,
        lead: "Jumlah semua ialah 9. Bahagian A ada 4 benih. Berapa benih lagi untuk cukup 9?",
        reason: "Jangan teka dahulu — mari kita bilang terus satu demi satu dari titik mula 4 hingga 9.",
        nextLabel: "Bilang langkah demi langkah",
        cueSequence: [
          { text: "Jumlah semua ialah sembilan.", focus: "bond:whole" },
          { text: "Bahagian A ada empat benih.", focus: "bond:partA" },
          { text: "Mari kita bilang terus dari empat hingga sembilan untuk mencari Bahagian B.", focus: "bond:partB" },
        ],
      },
      {
        whole: 9,
        partA: 4,
        partB: null,
        unknown: "partB",
        focusTarget: "partB",
        showObjects: true,
        countingSteps: { from: 4, steps: [5, 6, 7, 8, 9] },
        lead: "4 ialah titik mula (tidak dikira sebagai langkah pertama). Bilang satu demi satu hingga 9:",
        reason: "Perhatikan setiap langkah dari titik mula 4 hingga 9: 5, 6, 7, 8, 9.",
        nextLabel: "Lihat bahagian B",
        cueSequence: [
          { text: "Empat ialah titik mula. Kita tidak mengira empat sebagai langkah pertama.", focus: "step:start" },
          { text: "Lima, langkah satu.", focus: "step:1" },
          { text: "Enam, langkah dua.", focus: "step:2" },
          { text: "Tujuh, langkah tiga.", focus: "step:3" },
          { text: "Lapan, langkah empat.", focus: "step:4" },
          { text: "Sembilan, langkah lima.", focus: "step:5" },
          { text: "Sekarang ketik Lihat bahagian B.", focus: "bond:partB" },
        ],
      },
      {
        whole: 9,
        partA: 4,
        partB: 5,
        unknown: null,
        focusTarget: "whole",
        showObjects: true,
        countingSteps: { from: 4, steps: [5, 6, 7, 8, 9] },
        lead: "Ada 5 langkah semuanya. Jadi, Bahagian B ada 5 benih.",
        reason: "4 dan 5 membentuk 9. Kita boleh semak dengan membilang semua benih.",
        cueSequence: [
          { text: "Ada lima langkah semuanya. Jadi, Bahagian B ada lima benih.", focus: "bond:partB" },
          { text: "Empat dan lima membentuk sembilan.", focus: "bond:whole" },
        ],
      },
    ],
  },
  {
    id: "ik-teroka-5",
    widgetType: "part_whole_diagram",
    title: "Ikatan nombor hingga lapan belas",
    lead: "Dua bahagian satu digit (0 hingga 9) boleh membentuk jumlah melebihi 10 hingga 18.",
    frames: [
      {
        whole: 13,
        partA: 8,
        partB: 5,
        focusTarget: "whole",
        showObjects: true,
        showTenFrame: true,
        lead: "Lihat 8 benih di Bahagian A dan 5 benih di Bahagian B. Rangka sepuluh di bawah menunjukkan benih yang sama.",
        reason: "8 dan 5 memenuhi 10 dan 3 lagi — jumlah semua ialah 13.",
        nextLabel: "Lihat jumlah terbesar",
        cueSequence: [
          { text: "Bahagian A ada lapan benih dan Bahagian B ada lima benih.", focus: "bond:bothParts" },
          { text: "Rangka sepuluh menunjukkan benih yang sama: sepuluh dan tiga lagi. Semuanya tiga belas.", focus: "bond:whole" },
        ],
      },
      {
        whole: 18,
        partA: 9,
        partB: 9,
        focusTarget: "bothParts",
        showObjects: true,
        showTenFrame: true,
        lead: "Pasangan terbesar bagi dua bahagian satu digit ialah 9 dan 9.",
        reason: "9 dan 9 membentuk 18 — jumlah terbesar dalam ikatan nombor dua bahagian satu digit.",
        cueSequence: [
          { text: "Sembilan dan sembilan membentuk lapan belas. Ini jumlah terbesar bagi dua nombor satu digit.", focus: "bond:whole" },
        ],
      },
    ],
  },
]);

export const IKATAN_CUBA = Object.freeze([
  {
    id: "ik-c1",
    interactionMode: "split_collection",
    prompt:
      "Asingkan 6 benih kepada pasangan nombor baharu. Jangan guna semula pasangan 4 dan 2, walaupun bertukar bekas.",
    visualSteps: ["Lihat 4 benih dan 2 benih pada permulaan.","Ketik butang alih benih untuk mengubah kumpulan.","Tekan Semak agihan apabila sudah mendapat pasangan baharu."],
    read: "Asingkan enam benih kepada pasangan nombor baharu selain empat dan dua. Ketik butang alih benih, kemudian tekan Semak agihan.",
    total: 6,
    initialA: 4,
    minPart: 0,
    maxPart: 9,
    validationMode: "new_unordered_pair",
    hint: "Ketik butang alih untuk memindahkan benih sehingga mendapat pasangan nombor baharu, kemudian tekan Semak agihan.",
    swapHint:
      "Dua dan empat ialah pasangan nombor yang sama dengan empat dan dua cuma bertukar bekas. Cuba alih lagi untuk pasangan nombor baharu!",
    successSummary: "Bahagian berubah, tetapi jumlah semua kekal 6 benih.",
    successAudio: "Wah, betul! Bahagian berubah, tetapi jumlah semua kekal enam benih.",
    confirmLabel: "Semak agihan",
  },
  {
    id: "ik-c2",
    interactionMode: "split_collection",
    prompt:
      "Tunjukkan pasangan dengan sifar bagi jumlah 5 (kosongkan satu bekas). Ketik butang alih, kemudian tekan Semak pasangan sifar.",
    read: "Tunjukkan pasangan dengan sifar bagi jumlah lima dengan mengosongkan satu bekas. Ketik butang alih, kemudian tekan Semak pasangan sifar.",
    total: 5,
    initialA: 3,
    minPart: 0,
    maxPart: 9,
    validationMode: "zero_pair",
    hint: "Alih semua benih ke satu bekas sahaja supaya bekas satu lagi menjadi sifar, kemudian tekan Semak pasangan sifar.",
    successSummary: "Satu bahagian kosong bernilai sifar, dan jumlah semua kekal 5 benih.",
    successAudio: "Wah, betul! Satu bahagian kosong bernilai sifar, dan jumlah semua kekal lima benih.",
    confirmLabel: "Semak pasangan sifar",
  },
  {
    id: "ik-c3",
    interactionMode: "split_collection",
    prompt:
      "Agihkan 12 benih kepada dua kumpulan satu digit yang baharu (selain 6 dan 6). Ketik butang alih, kemudian tekan Semak agihan.",
    read: "Agihkan dua belas benih kepada dua kumpulan satu digit yang baharu selain enam dan enam. Ketik butang alih, kemudian tekan Semak agihan.",
    total: 12,
    initialA: 6,
    minPart: 0,
    maxPart: 9,
    validationMode: "new_unordered_pair",
    hint: "Alih benih antara Bahagian A dan Bahagian B supaya setiap bahagian antara 0 hingga 9, kemudian tekan Semak agihan.",
    successSummary: "Kedua-dua bahagian ialah nombor satu digit, dan jumlah semua kekal 12 benih.",
    successAudio: "Wah, betul! Kedua-dua bahagian ialah nombor satu digit, dan jumlah semua kekal dua belas benih.",
    confirmLabel: "Semak agihan",
  },
  {
    id: "ik-c4",
    interactionMode: "single_choice",
    title: "Bahagian A ada 4 benih dan Bahagian B ada 5 benih. Berapakah jumlah semua?",
    readQuestion: "Bahagian A ada empat benih dan Bahagian B ada lima benih. Berapakah jumlah semua?",
    choices: [
      { label: "8", value: 8, spoken: "lapan" },
      { label: "9", value: 9, spoken: "sembilan" },
      { label: "10", value: 10, spoken: "sepuluh" },
    ],
    answer: [9],
    hint: "Gabungkan benih di Bahagian A dan Bahagian B dengan membilang terus.",
    hint2: "Mulakan dari empat, kemudian bilang lima langkah lagi.",
    reason: "Wah, betul! Empat dan lima membentuk sembilan.",
    diagramAlways: true,
    diagram: { whole: null, resolvedWhole: 9, partA: 4, partB: 5, unknown: "whole", showObjects: true },
  },
  {
    id: "ik-c5",
    interactionMode: "single_choice",
    title: "Jumlah semua ialah 11. Bahagian A ada 6 benih. Berapakah benih di Bahagian B?",
    readQuestion: "Jumlah semua ialah sebelas. Bahagian A ada enam benih. Berapakah benih di Bahagian B?",
    choices: [
      { label: "4", value: 4, spoken: "empat" },
      { label: "5", value: 5, spoken: "lima" },
      { label: "6", value: 6, spoken: "enam" },
    ],
    answer: [5],
    hint: "Bilang terus dari enam sehingga sampai sebelas.",
    hint2: "Mula selepas enam: tujuh, lapan, sembilan, sepuluh, sebelas. Kira berapa langkah itu.",
    reason: "Wah, betul! Enam dan lima membentuk sebelas.",
    diagramAlways: true,
    diagram: { whole: 11, partA: 6, partB: null, resolvedPartB: 5, unknown: "partB", showObjects: true },
  },
]);

export const IKATAN_INGAT = Object.freeze([
  {
    id: "ik-i1",
    ask: "Jika benih dialih antara dua bahagian tanpa menambah atau membuang, adakah jumlah semua berubah?",
    answer: "Tidak berubah. Bahagian boleh berubah, tetapi jumlah semua kekal sama.",
    widgetType: "part_whole_diagram",
    widgetProps: { whole: 6, partA: 3, partB: 3, showObjects: true, caption: "4 dan 2, atau 3 dan 3 — jumlah semua kekal 6" },
    comparisonModels: [{"whole":6,"partA":4,"partB":2,"showObjects":true,"caption":"Sebelum: 4 dan 2"},{"whole":6,"partA":3,"partB":3,"showObjects":true,"caption":"Selepas: 3 dan 3"}],
  },
  {
    id: "ik-i2",
    ask: "Jika semua 6 benih di Bahagian A dan Bahagian B kosong, apakah ikatan nombornya?",
    answer: "Enam dan sifar membentuk enam. Bekas kosong mewakili sifar.",
    widgetType: "part_whole_diagram",
    widgetProps: { whole: 6, partA: 6, partB: 0, showObjects: true, caption: "6 dan 0 membentuk 6" },
  },
  {
    id: "ik-i3",
    ask: "Jumlah semua ialah 10 dan satu bahagian ialah 7. Bagaimana mencari bahagian satu lagi?",
    answer: "Bilang terus dari tujuh hingga sepuluh. Bahagian satu lagi ialah tiga.",
    widgetType: "part_whole_diagram",
    widgetProps: { whole: 10, partA: 7, partB: 3, showObjects: true, caption: "7 dan 3 membentuk 10" },
  },
  {
    id: "ik-i4",
    ask: "Berapakah jumlah terbesar bagi dua bahagian satu digit (0 hingga 9)?",
    answer: "Lapan belas, iaitu apabila kedua-dua bahagian ialah sembilan dan sembilan.",
    widgetType: "part_whole_diagram",
    widgetProps: { whole: 18, partA: 9, partB: 9, showObjects: true, showTenFrame: true, caption: "9 dan 9 membentuk 18" },
  },
]);

// 10 Pengukuhan Core + 1 Misi Akhir = 11 Core items settled together before Bonus Choice!
export const IKATAN_CORE = Object.freeze([
  {
    id: "ik-k1",
    skill: "cari_jumlah_kecil",
    interactionMode: "single_choice",
    title: "Bahagian A ada 3 benih dan Bahagian B ada 4 benih. Berapakah jumlah semua?",
    readQuestion: "Bahagian A ada tiga benih dan Bahagian B ada empat benih. Berapakah jumlah semua?",
    choices: [
      { label: "7", value: 7, spoken: "tujuh" },
      { label: "6", value: 6, spoken: "enam" },
      { label: "8", value: 8, spoken: "lapan" },
    ],
    answer: [7],
    bond: { whole: 7, partA: 3, partB: 4 },
    hint: "Gabungkan bilangan di Bahagian A dan Bahagian B.",
    hint2: "Mulakan dari tiga, kemudian bilang empat biji benih lagi satu demi satu.",
    reason: "Wah, betul! Tiga dan empat membentuk tujuh.",
    diagramAlways: true,
    diagram: { whole: 7, resolvedWhole: 7, partA: 3, partB: 4, unknown: "whole", showObjects: true },
  },
  {
    id: "ik-k2",
    skill: "pasangan_sifar",
    interactionMode: "single_choice",
    title: "Jumlah semua ialah 8. Bahagian A ada 8 benih. Berapakah benih di Bahagian B?",
    readQuestion: "Jumlah semua ialah lapan. Bahagian A ada lapan benih. Berapakah benih di Bahagian B?",
    choices: [
      { label: "8", value: 8, spoken: "lapan" },
      { label: "1", value: 1, spoken: "satu" },
      { label: "0", value: 0, spoken: "sifar" },
    ],
    answer: [0],
    bond: { whole: 8, partA: 8, partB: 0 },
    hint: "Semua lapan benih sudah berada di Bahagian A. Fikirkan berapa baki di Bahagian B.",
    hint2: "Apabila bekas tidak berisi sebarang benih, bilangannya ialah sifar.",
    reason: "Wah, betul! Lapan dan sifar membentuk lapan.",
    diagramAlways: true,
    diagram: { whole: 8, partA: 8, partB: 0, resolvedPartB: 0, unknown: "partB", showObjects: true },
  },
  {
    id: "ik-k3",
    skill: "pasangan_sama",
    interactionMode: "single_choice",
    title: "Dua bahagian sama banyak membentuk jumlah 10. Berapa benih di setiap bahagian?",
    readQuestion: "Dua bahagian sama banyak membentuk jumlah sepuluh. Berapa benih di setiap bahagian?",
    choices: [
      { label: "4", value: 4, spoken: "empat" },
      { label: "5", value: 5, spoken: "lima" },
      { label: "6", value: 6, spoken: "enam" },
    ],
    answer: [5],
    bond: { whole: 10, partA: 5, partB: 5 },
    hint: "Fikirkan satu nombor yang apabila digandingkan dengan nombor yang sama menjadi sepuluh.",
    hint2: "Bandingkan dua bahagian sama pada rajah sepuluh di atas.",
    reason: "Wah, betul! Lima dan lima ialah pasangan sama yang membentuk sepuluh.",
    diagramAlways: false,
    diagram: { whole: 10, partA: 5, partB: 5, unknown: "bothParts", showObjects: true },
  },
  {
    id: "ik-k4",
    skill: "jumlah_kekal",
    interactionMode: "single_choice",
    title: "Asalnya ada 4 dan 3 benih (jumlah 7). Suku alih 1 benih supaya menjadi 5 dan 2. Berapakah jumlah semua sekarang?",
    readQuestion: "Asalnya ada empat dan tiga benih, jumlah tujuh. Suku alih satu benih supaya menjadi lima dan dua. Berapakah jumlah semua sekarang?",
    choices: [
      { label: "7", value: 7, spoken: "tujuh" },
      { label: "8", value: 8, spoken: "lapan" },
      { label: "6", value: 6, spoken: "enam" },
    ],
    answer: [7],
    bond: { whole: 7, partA: 5, partB: 2 },
    hint: "Fikirkan sama ada Suku menambah atau membuang sebarang benih.",
    hint2: "Tiada benih ditambah atau dibuang. Kira benih pada rajah lima dan dua di atas.",
    reason: "Wah, betul! Jumlah semua kekal tujuh walaupun bahagian berubah daripada empat dan tiga kepada lima dan dua.",
    diagramAlways: false,
    diagram: { whole: 7, resolvedWhole: 7, partA: 5, partB: 2, unknown: "whole", showObjects: true },
  },
  {
    id: "ik-k5",
    skill: "cari_bahagian_a_hilang",
    interactionMode: "single_choice",
    title: "Jumlah semua ialah 9. Bahagian B ada 6 benih. Berapakah benih di Bahagian A?",
    readQuestion: "Jumlah semua ialah sembilan. Bahagian B ada enam benih. Berapakah benih di Bahagian A?",
    choices: [
      { label: "2", value: 2, spoken: "dua" },
      { label: "4", value: 4, spoken: "empat" },
      { label: "3", value: 3, spoken: "tiga" },
    ],
    answer: [3],
    bond: { whole: 9, partA: 3, partB: 6 },
    hint: "Bilang terus dari enam sehingga mencapai sembilan.",
    hint2: "Sebut nombor selepas enam: tujuh, lapan, sembilan. Kira berapa langkah itu.",
    reason: "Wah, betul! Tiga dan enam membentuk sembilan.",
    diagramAlways: true,
    diagram: { whole: 9, partA: 3, resolvedPartA: 3, partB: 6, unknown: "partA", showObjects: false },
  },
  {
    id: "ik-k6",
    skill: "pasangan_alternatif_sama_jumlah",
    interactionMode: "single_choice",
    title: "4 dan 2 membentuk 6. Pasangan nombor baharu manakah yang juga membentuk 6?",
    readQuestion: "Empat dan dua membentuk enam. Pasangan nombor baharu manakah yang juga membentuk enam?",
    choices: [
      { label: "3 dan 2", value: "3-2", spoken: "tiga dan dua" },
      { label: "3 dan 3", value: "3-3", spoken: "tiga dan tiga" },
      { label: "4 dan 3", value: "4-3", spoken: "empat dan tiga" },
    ],
    answer: ["3-3"],
    bond: { whole: 6, partA: 3, partB: 3 },
    hint: "Semak setiap pasangan untuk mencari yang membentuk jumlah tepat enam.",
    hint2: "Bandingkan jumlah setiap pasangan dengan bekalan enam benih pada rajah.",
    reason: "Wah, betul! Tiga dan tiga ialah pasangan baharu yang juga membentuk enam.",
    diagramAlways: false,
    diagram: { whole: 6, partA: 3, partB: 3, unknown: "bothParts", showObjects: true },
  },
  {
    id: "ik-k7",
    skill: "cari_jumlah_melebihi_10",
    interactionMode: "single_choice",
    title: "Bahagian A ada 8 benih dan Bahagian B ada 5 benih. Berapakah jumlah semua?",
    readQuestion: "Bahagian A ada lapan benih dan Bahagian B ada lima benih. Berapakah jumlah semua?",
    choices: [
      { label: "13", value: 13, spoken: "tiga belas" },
      { label: "12", value: 12, spoken: "dua belas" },
      { label: "14", value: 14, spoken: "empat belas" },
    ],
    answer: [13],
    bond: { whole: 13, partA: 8, partB: 5 },
    hint: "Penuhkan sepuluh dahulu daripada lapan, kemudian kira lebihan benih.",
    hint2: "Lihat rangka sepuluh: cukupkan sepuluh benih dahulu dan bilang lebihan di rangka kedua.",
    reason: "Wah, betul! Lapan dan lima membentuk tiga belas.",
    diagramAlways: false,
    diagram: { whole: 13, resolvedWhole: 13, partA: 8, partB: 5, unknown: "whole", showObjects: true, showTenFrame: true },
  },
  {
    id: "ik-k8",
    skill: "cari_bahagian_melebihi_10",
    interactionMode: "single_choice",
    title: "Jumlah semua ialah 14. Bahagian A ada 6 benih. Berapakah benih di Bahagian B?",
    readQuestion: "Jumlah semua ialah empat belas. Bahagian A ada enam benih. Berapakah benih di Bahagian B?",
    choices: [
      { label: "7", value: 7, spoken: "tujuh" },
      { label: "9", value: 9, spoken: "sembilan" },
      { label: "8", value: 8, spoken: "lapan" },
    ],
    answer: [8],
    bond: { whole: 14, partA: 6, partB: 8 },
    hint: "Fikir berapa langkah dari enam untuk cukup sepuluh, kemudian sampai empat belas.",
    hint2: "Dari enam ke sepuluh perlukan empat langkah; dari sepuluh ke empat belas empat langkah lagi.",
    reason: "Wah, betul! Enam dan lapan membentuk empat belas.",
    diagramAlways: true,
    diagram: { whole: 14, partA: 6, partB: 8, resolvedPartB: 8, unknown: "partB", showObjects: false },
  },
  {
    id: "ik-k9",
    skill: "pasangan_maksimum",
    interactionMode: "single_choice",
    title: "Bahagian A ada 9 benih dan Bahagian B ada 9 benih. Berapakah jumlah semua?",
    readQuestion: "Bahagian A ada sembilan benih dan Bahagian B ada sembilan benih. Berapakah jumlah semua?",
    choices: [
      { label: "17", value: 17, spoken: "tujuh belas" },
      { label: "18", value: 18, spoken: "lapan belas" },
      { label: "19", value: 19, spoken: "sembilan belas" },
    ],
    answer: [18],
    bond: { whole: 18, partA: 9, partB: 9 },
    hint: "Penuhkan sepuluh daripada sembilan, kemudian lihat baki benih.",
    hint2: "Lihat rangka sepuluh: satu rangka penuh sepuluh dan baki di rangka kedua.",
    reason: "Wah, betul! Sembilan dan sembilan membentuk lapan belas.",
    diagramAlways: false,
    diagram: { whole: 18, resolvedWhole: 18, partA: 9, partB: 9, unknown: "whole", showObjects: true, showTenFrame: true },
  },
  {
    id: "ik-k10",
    skill: "aplikasi_kebun_bahagian_a",
    interactionMode: "single_choice",
    title: "Aina ada 12 benih. 7 benih diletakkan di Bahagian B. Berapakah benih di Bahagian A?",
    readQuestion: "Aina ada dua belas benih. Tujuh benih diletakkan di Bahagian B. Berapakah benih di Bahagian A?",
    choices: [
      { label: "5", value: 5, spoken: "lima" },
      { label: "6", value: 6, spoken: "enam" },
      { label: "4", value: 4, spoken: "empat" },
    ],
    answer: [5],
    bond: { whole: 12, partA: 5, partB: 7 },
    hint: "Bilang terus dari tujuh sehingga mencapai dua belas.",
    hint2: "Mula selepas tujuh: lapan, sembilan, sepuluh, sebelas, dua belas. Kira langkahnya.",
    reason: "Wah, betul! Lima dan tujuh membentuk dua belas benih.",
    diagramAlways: false,
    diagram: { whole: 12, partA: 5, resolvedPartA: 5, partB: 7, unknown: "partA", showObjects: true },
  },
]);

export const IKATAN_BONUS = Object.freeze([
  {
    id: "ik-b1",
    skill: "bonus_sifar_minimum",
    interactionMode: "single_choice",
    title: "Jumlah semua ialah 1. Jika Bahagian A ada 0 benih, berapakah benih di Bahagian B?",
    readQuestion: "Jumlah semua ialah satu. Jika Bahagian A ada sifar benih, berapakah benih di Bahagian B?",
    choices: [
      { label: "0", value: 0, spoken: "sifar" },
      { label: "1", value: 1, spoken: "satu" },
      { label: "2", value: 2, spoken: "dua" },
    ],
    answer: [1],
    bond: { whole: 1, partA: 0, partB: 1 },
    hint: "Bahagian A kosong, jadi fikirkan di mana benih itu berada.",
    hint2: "Semua benih daripada jumlah satu berada di Bahagian B.",
    reason: "Wah, betul! Sifar dan satu membentuk satu.",
    diagramAlways: true,
    diagram: { whole: 1, partA: 0, partB: 1, resolvedPartB: 1, unknown: "partB", showObjects: true },
  },
  {
    id: "ik-b2",
    skill: "bonus_pasangan_15",
    interactionMode: "single_choice",
    title: "Pasangan satu digit manakah yang membentuk 15?",
    readQuestion: "Pasangan satu digit manakah yang membentuk lima belas?",
    choices: [
      { label: "7 dan 7", value: "7-7", spoken: "tujuh dan tujuh" },
      { label: "8 dan 6", value: "8-6", spoken: "lapan dan enam" },
      { label: "9 dan 6", value: "9-6", spoken: "sembilan dan enam" },
    ],
    answer: ["9-6"],
    bond: { whole: 15, partA: 9, partB: 6 },
    hint: "Cari pasangan yang membentuk tepat sepuluh dan lima lagi.",
    hint2: "Uji setiap pasangan dengan mencukupkan sepuluh dahulu.",
    reason: "Wah, betul! Sembilan dan enam membentuk lima belas.",
    diagramAlways: false,
    diagram: { whole: 15, partA: 9, partB: 6, unknown: "bothParts", showObjects: true },
  },
  {
    id: "ik-b3",
    skill: "bonus_bahagian_17",
    interactionMode: "single_choice",
    title: "Jumlah semua ialah 17. Satu bahagian ialah 8. Apakah bahagian satu lagi?",
    readQuestion: "Jumlah semua ialah tujuh belas. Satu bahagian ialah lapan. Apakah bahagian satu lagi?",
    choices: [
      { label: "9", value: 9, spoken: "sembilan" },
      { label: "8", value: 8, spoken: "lapan" },
      { label: "7", value: 7, spoken: "tujuh" },
    ],
    answer: [9],
    bond: { whole: 17, partA: 8, partB: 9 },
    hint: "Dari lapan, fikir berapa lagi untuk cukup sepuluh, kemudian hingga tujuh belas.",
    hint2: "Dari lapan ke sepuluh perlukan dua langkah; dari sepuluh ke tujuh belas tujuh langkah lagi.",
    reason: "Wah, betul! Lapan dan sembilan membentuk tujuh belas.",
    diagramAlways: false,
    diagram: { whole: 17, partA: 8, partB: 9, resolvedPartB: 9, unknown: "partB", showObjects: true },
  },
]);

export const IKATAN_FINISH_QUESTION = Object.freeze({
  id: "ik-finish",
  skill: "misi_akhir_lapan",
  interactionMode: "single_choice",
  title: "Suku ada 8 benih untuk dua bekas. Bahagian A sudah diisi 5 benih. Berapa benih untuk Bahagian B?",
  readQuestion: "Suku ada lapan benih untuk dua bekas. Bahagian A sudah diisi lima benih. Berapa benih untuk Bahagian B?",
  choices: [
    { label: "2", value: 2, spoken: "dua" },
    { label: "3", value: 3, spoken: "tiga" },
    { label: "4", value: 4, spoken: "empat" },
  ],
  answer: [3],
  bond: { whole: 8, partA: 5, partB: 3 },
  hint: "Bilang terus dari lima sehingga mencapai lapan.",
  hint2: "Sebut nombor selepas lima: enam, tujuh, lapan. Kira berapa langkah itu.",
  reason: "Wah, betul! Lima dan tiga membentuk lapan benih untuk kedua-dua bekas Suku!",
  diagramAlways: true,
  diagram: { whole: 8, partA: 5, partB: 3, resolvedPartB: 3, unknown: "partB", showObjects: true },
});

export const IKATAN_CORE_WITH_FINISH = Object.freeze([...IKATAN_CORE, IKATAN_FINISH_QUESTION]);

/**
 * Enumerates 100% of every unique runtime audio clip queued across all 8 stops
 * (including phrase-level Teroka cues, split_collection instructions/hints/success,
 * separate question prompts, and reusable option word clips).
 */
export function ikatanVoiceScripts() {
  const seen = new Set();
  const list = [];
  const add = (id, text, group, focus = null) => {
    if (!text || seen.has(text)) return;
    seen.add(text);
    list.push({ id, group, text, words: text.trim().split(/\s+/).length, focus });
  };

  add("ik-greeting", IKATAN_MISSION.greeting, "sapaan");
  add("ik-mission", IKATAN_MISSION.story, "misi");
  add("ik-wrong", IKATAN_COPY.wrong, "shared-feedback");
  add("ik-interlude", IKATAN_COPY.bonusInterlude, "pengukuhan-choice");
  add("ik-finish", IKATAN_MISSION.finish, "penutup");
  add("ik-transfer", IKATAN_MISSION.transfer, "penutup-transfer");

  for (const d of IKATAN_EXPLORE) {
    d.frames.forEach((f, fIdx) => {
      (f.cueSequence || []).forEach((seg, sIdx) => {
        add(`${d.id}-f${fIdx + 1}-s${sIdx + 1}`, seg.text, "teroka-phrase", seg.focus);
      });
    });
  }
  for (const c of IKATAN_CUBA) {
    if (c.interactionMode === "split_collection") {
      add(`${c.id}-read`, c.read, "cuba-split");
      add(`${c.id}-h1`, c.hint, "cuba-split-hint");
      if (c.swapHint) add(`${c.id}-swap`, c.swapHint, "cuba-split-hint");
      add(`${c.id}-ok`, c.successAudio, "cuba-split-feedback");
    } else {
      add(`${c.id}-q`, c.readQuestion, "cuba-choice");
      c.choices.forEach((ch, idx) => add(`opt-${ch.spoken.replace(/\s+/g, "-")}`, ch.spoken, "choice-option", `option:${idx}`));
      add(`${c.id}-h1`, c.hint, "cuba-hint");
      if (c.hint2) add(`${c.id}-h2`, c.hint2, "cuba-hint");
      add(`${c.id}-ok`, c.reason, "cuba-feedback");
    }
  }
  for (const r of IKATAN_INGAT) {
    add(`${r.id}-ask`, `${r.ask} ${IKATAN_COPY.promptRecall}`, "ingat");
    add(`${r.id}-ans`, r.answer, "ingat");
  }
  for (const q of [...IKATAN_CORE_WITH_FINISH, ...IKATAN_BONUS]) {
    add(`${q.id}-q`, q.readQuestion, "pengukuhan-question");
    q.choices.forEach((ch, idx) => add(`opt-${ch.spoken.replace(/\s+/g, "-")}`, ch.spoken, "choice-option", `option:${idx}`));
    add(`${q.id}-h1`, q.hint, "pengukuhan-hint");
    if (q.hint2) add(`${q.id}-h2`, q.hint2, "pengukuhan-hint");
    add(`${q.id}-ok`, q.reason, "pengukuhan-feedback");
  }
  return list;
}
