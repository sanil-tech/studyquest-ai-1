// base44/shared/kp2027IkatanModel.mjs
// Canonical pedagogical model for Pilot B: Ikatan Nombor KP2027 (SK 1.2, SP 1.2.1).
// Scope: Two parts 0-9 forming wholes 1-18 (including zero pairs, conservation, doubles, crossing 10).
// No formal '+' or '=' equations outside SP 1.2.1.

export const IKATAN_SCOPE = Object.freeze({
  year: "Tahun 1",
  sk: "1.2",
  sp: "1.2.1",
  title: "Ikatan Nombor",
  curriculum: "KP2027",
  sourceNote: "DK Matematik Tahun 1 KP2027 (SK 1.2, SP 1.2.1) — susunan halaman Buku Teks Prisma belum disahkan.",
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
  // Reused byte-identical approved Leda clip (SHA-256 d59a2c9e4983...)
  wrong: "Belum tepat. Mari fikir dan cuba sekali lagi.",
  partial: "Bagus! Teruskan langkah seterusnya.",
  promptRecall: "Fikir dahulu. Sudah sedia? Ketik lihat jawapan.",
  // Reused byte-identical approved Leda clip (SHA-256 8360180700ab...)
  bonusInterlude:
    "Wah, kamu hebat! Semua soalan utama selesai. Mahu cuba tiga soalan bonus atau kembali selesaikan misi?",
});

export const IKATAN_MISSION = Object.freeze({
  greeting:
    "Hai, kawan! Bagus sekali kamu jumpa beg benih tadi. Hari ini kita belajar membahagi benih dengan ikatan nombor!",
  story:
    "Suku ada lapan biji benih untuk dua bekas kecil di kebun. Bagaimana kita boleh membahagikan lapan benih ini tanpa mengubah jumlahnya? Jom teroka bersama!",
  finish:
    "Syabas, kawan! Lima dan tiga membentuk lapan. Dua bahagian boleh berubah, tetapi jumlah benih tetap sama. Terima kasih kerana membantu!",
  transfer:
    "Ambil 6 penutup botol atau guli dan dua pinggan kecil. Cuba letakkan 4 dan 2, kemudian alih satu demi satu ke pinggan sebelah sambil membilang jumlah keseluruhannya. (Aktiviti pilihan di rumah — tidak direkod sebagai ujian.)",
});

export const IKATAN_EXPLORE = Object.freeze([
  {
    id: "ik-teroka-1",
    widgetType: "part_whole_diagram",
    title: "Bahagian dan keseluruhan",
    lead: "Lihat dua bekas benih. Bahagian A ada 3 benih dan Bahagian B ada 2 benih.",
    frames: [
      {
        whole: 5,
        partA: 3,
        partB: 2,
        unknown: "whole",
        focusTarget: "bothParts",
        showObjects: true,
        lead: "Kira benih di Bekas A dan Bekas B dahulu. Tiga di Bekas A, dua di Bekas B.",
        reason: "Tiga dan dua ialah dua bahagian bagi satu kumpulan benih.",
        nextLabel: "Gabungkan jumlah",
        spoken: "Lihat dua bekas benih. Bekas A ada tiga benih. Bekas B ada dua benih.",
      },
      {
        whole: 5,
        partA: 3,
        partB: 2,
        unknown: null,
        focusTarget: "whole",
        showObjects: true,
        lead: "Sekarang lihat bulatan di atas. Jumlah keseluruhannya ialah lima.",
        reason: "Tiga dan dua membentuk lima. Itulah ikatan nombor bagi lima.",
        spoken: "Apabila digabungkan, tiga dan dua membentuk lima. Jumlah keseluruhannya ialah lima.",
      },
    ],
  },
  {
    id: "ik-teroka-2",
    widgetType: "part_whole_diagram",
    title: "Jumlah kekal apabila diagih semula",
    lead: "Satu jumlah boleh dibentuk oleh beberapa pasangan nombor yang berbeza.",
    frames: [
      {
        whole: 6,
        partA: 4,
        partB: 2,
        focusTarget: "bothParts",
        showObjects: true,
        lead: "Mula dengan enam benih: empat di Bekas A dan dua di Bekas B.",
        reason: "Empat dan dua membentuk enam.",
        nextLabel: "Alih satu benih",
        spoken: "Ada enam benih semuanya. Empat di Bekas A dan dua di Bekas B membentuk enam.",
      },
      {
        whole: 6,
        partA: 3,
        partB: 3,
        focusTarget: "whole",
        showObjects: true,
        lead: "Alih satu benih dari Bekas A ke Bekas B. Sekarang tiga dan tiga.",
        reason: "Bahagian berubah, tetapi jumlah kekal enam kerana tiada benih ditambah atau dibuang.",
        spoken: "Kita alih satu benih ke Bekas B. Sekarang tiga dan tiga. Jumlahnya kekal enam.",
      },
    ],
  },
  {
    id: "ik-teroka-3",
    widgetType: "part_whole_diagram",
    title: "Pasangan dengan sifar",
    lead: "Bagaimana jika satu bekas kosong?",
    frames: [
      {
        whole: 7,
        partA: 7,
        partB: 0,
        focusTarget: "partB",
        showObjects: true,
        lead: "Bekas A ada tujuh benih. Bekas B kosong, iaitu sifar.",
        reason: "Tujuh dan sifar masih membentuk tujuh. Bekas kosong tetap satu bahagian bernilai sifar.",
        spoken: "Bekas A ada tujuh benih. Bekas B kosong, iaitu sifar. Tujuh dan sifar tetap membentuk tujuh.",
      },
    ],
  },
  {
    id: "ik-teroka-4",
    widgetType: "part_whole_diagram",
    title: "Cari bahagian yang hilang",
    lead: "Jika kita tahu jumlah keseluruhan dan satu bahagian, kita boleh cari bahagian satu lagi.",
    frames: [
      {
        whole: 9,
        partA: 4,
        partB: 5,
        unknown: "partB",
        focusTarget: "partB",
        showObjects: true,
        lead: "Jumlahnya sembilan. Bekas A ada empat benih. Berapa lagi untuk cukup sembilan?",
        reason: "Bilang terus dari empat: lima, enam, tujuh, lapan, sembilan — ada lima langkah.",
        nextLabel: "Lihat bahagian B",
        spoken: "Jumlahnya sembilan. Bekas A ada empat benih. Mari cari baki untuk Bekas B.",
      },
      {
        whole: 9,
        partA: 4,
        partB: 5,
        unknown: null,
        focusTarget: "whole",
        showObjects: true,
        lead: "Bekas B ada lima benih. Empat dan lima membentuk sembilan.",
        reason: "Kita boleh semak dengan membilang semua benih: empat dan lima menjadi sembilan.",
        spoken: "Bekas B ada lima benih. Empat dan lima membentuk sembilan.",
      },
    ],
  },
  {
    id: "ik-teroka-5",
    widgetType: "part_whole_diagram",
    title: "Ikatan nombor hingga lapan belas",
    lead: "Dua bahagian satu digit (0 hingga 9) boleh membentuk jumlah melebihi sepuluh hingga 18.",
    frames: [
      {
        whole: 13,
        partA: 8,
        partB: 5,
        focusTarget: "whole",
        showObjects: true,
        showTenFrame: true,
        lead: "Lihat rangka sepuluh: lapan benih di Bekas A dan lima di Bekas B.",
        reason: "Lapan dan lima memenuhi satu rangka sepuluh dengan tiga lebihan — semuanya tiga belas.",
        nextLabel: "Lihat jumlah terbesar",
        spoken: "Lapan dan lima memenuhi satu rangka sepuluh dan tiga lebihan. Semuanya tiga belas.",
      },
      {
        whole: 18,
        partA: 9,
        partB: 9,
        focusTarget: "bothParts",
        showObjects: true,
        showTenFrame: true,
        lead: "Pasangan terbesar bagi dua bahagian satu digit ialah sembilan dan sembilan.",
        reason: "Sembilan dan sembilan membentuk lapan belas — jumlah terbesar dalam ikatan nombor satu digit.",
        spoken: "Sembilan dan sembilan membentuk lapan belas. Ini jumlah terbesar bagi dua nombor satu digit.",
      },
    ],
  },
]);

export const IKATAN_CUBA = Object.freeze([
  {
    id: "ik-c1",
    interactionMode: "split_collection",
    prompt: "Bahagikan 6 benih kepada pasangan baharu (selain 4 dan 2). Mana-mana cara yang betul diterima!",
    read: "Bahagikan enam benih kepada pasangan baharu selain empat dan dua.",
    total: 6,
    initialA: 4,
    minPart: 0,
    maxPart: 9,
    validationMode: "different_from_initial",
    hint: "Ketik butang alih untuk memindahkan sekurang-kurangnya satu benih ke bekas sebelah.",
    confirmLabel: "Semak pembahagian",
  },
  {
    id: "ik-c2",
    interactionMode: "split_collection",
    prompt: "Tunjukkan pasangan dengan sifar bagi jumlah 5 (kosongkan satu bekas).",
    read: "Tunjukkan pasangan dengan sifar bagi jumlah lima. Kosongkan satu bekas.",
    total: 5,
    initialA: 3,
    minPart: 0,
    maxPart: 9,
    validationMode: "zero_pair",
    hint: "Alih semua benih ke satu bekas sahaja supaya bekas satu lagi menjadi sifar.",
    confirmLabel: "Semak pasangan sifar",
  },
  {
    id: "ik-c3",
    interactionMode: "split_collection",
    prompt: "Bahagikan 12 benih kepada dua bahagian satu digit selain 6 dan 6. Perhatikan rangka sepuluh!",
    read: "Bahagikan dua belas benih kepada dua bahagian satu digit selain enam dan enam.",
    total: 12,
    initialA: 6,
    minPart: 0,
    maxPart: 9,
    validationMode: "different_from_initial",
    hint: "Alih benih antara Bekas A dan Bekas B. Setiap bekas mesti ada paling banyak 9 benih.",
    confirmLabel: "Semak pembahagian",
  },
  {
    id: "ik-c4",
    interactionMode: "single_choice",
    title: "Bekas A ada 4 benih dan Bekas B ada 5 benih. Berapakah jumlah keseluruhannya?",
    read: "Bekas A ada empat benih dan Bekas B ada lima benih. Berapakah jumlah keseluruhannya? Pilihan: lapan, sembilan, sepuluh.",
    choices: [
      { label: "8", value: 8 },
      { label: "9", value: 9 },
      { label: "10", value: 10 },
    ],
    answer: [9],
    hint: "Kira semua benih di Bekas A dan sambung membilang benih di Bekas B.",
    hint2: "Mulakan dari 4, kemudian bilang 5 lagi: 5, 6, 7, 8, 9.",
    reason: "Wah, betul! 4 dan 5 membentuk 9.",
    diagramAlways: true,
    diagram: { whole: 9, resolvedWhole: 9, partA: 4, partB: 5, unknown: "whole", showObjects: true },
  },
  {
    id: "ik-c5",
    interactionMode: "single_choice",
    title: "Jumlah benih ialah 11. Bekas A ada 6 benih. Berapakah benih di Bekas B?",
    read: "Jumlah benih ialah sebelas. Bekas A ada enam benih. Berapakah benih di Bekas B? Pilihan: empat, lima, enam.",
    choices: [
      { label: "4", value: 4 },
      { label: "5", value: 5 },
      { label: "6", value: 6 },
    ],
    answer: [5],
    hint: "Bilang terus dari 6 hingga sampai 11.",
    hint2: "Dari 6: tujuh, lapan, sembilan, sepuluh, sebelas. Ada 5 biji lagi.",
    reason: "Wah, betul! 6 dan 5 membentuk 11.",
    diagramAlways: true,
    diagram: { whole: 11, partA: 6, partB: 5, resolvedPartB: 5, unknown: "partB", showObjects: true },
  },
]);

export const IKATAN_INGAT = Object.freeze([
  {
    id: "ik-i1",
    ask: "Jika benih dialih dari satu bekas ke bekas sebelah tanpa menambah atau membuang, adakah jumlahnya berubah?",
    answer: "Tidak berubah. Bahagian boleh berubah, tetapi jumlah keseluruhan kekal sama.",
    widgetType: "part_whole_diagram",
    widgetProps: { whole: 6, partA: 3, partB: 3, showObjects: true, caption: "4 dan 2, atau 3 dan 3 — jumlah kekal 6" },
  },
  {
    id: "ik-i2",
    ask: "Jika semua 6 benih di Bekas A dan Bekas B kosong, apakah ikatan nombornya?",
    answer: "6 dan 0 membentuk 6. Bekas kosong mewakili sifar.",
    widgetType: "part_whole_diagram",
    widgetProps: { whole: 6, partA: 6, partB: 0, showObjects: true, caption: "6 dan 0 membentuk 6" },
  },
  {
    id: "ik-i3",
    ask: "Jumlah ialah 10 dan satu bahagian ialah 7. Bagaimana mencari bahagian satu lagi?",
    answer: "Bilang dari 7 hingga 10: lapan, sembilan, sepuluh. Bahagian satu lagi ialah 3.",
    widgetType: "part_whole_diagram",
    widgetProps: { whole: 10, partA: 7, partB: 3, showObjects: true, caption: "7 dan 3 membentuk 10" },
  },
  {
    id: "ik-i4",
    ask: "Berapakah jumlah terbesar bagi dua bahagian satu digit (0 hingga 9)?",
    answer: "18, iaitu apabila kedua-dua bahagian ialah 9 dan 9.",
    widgetType: "part_whole_diagram",
    widgetProps: { whole: 18, partA: 9, partB: 9, showObjects: true, showTenFrame: true, caption: "9 dan 9 membentuk 18" },
  },
]);

export const IKATAN_CORE = Object.freeze([
  {
    id: "ik-k1",
    skill: "cari_jumlah_kecil",
    interactionMode: "single_choice",
    title: "Bekas A ada 3 benih dan Bekas B ada 4 benih. Berapakah jumlah keseluruhannya?",
    read: "Bekas A ada tiga benih dan Bekas B ada empat benih. Berapakah jumlah keseluruhannya? Pilihan: tujuh, enam, lapan.",
    choices: [{ label: "7", value: 7 }, { label: "6", value: 6 }, { label: "8", value: 8 }],
    answer: [7],
    bond: { whole: 7, partA: 3, partB: 4 },
    hint: "Gabungkan bilangan di Bekas A dan Bekas B.",
    hint2: "Lihat rajah: bilang dari 3, tambah 4 biji lagi menjadi 7.",
    reason: "Wah, betul! 3 dan 4 membentuk 7.",
    diagramAlways: true,
    diagram: { whole: 7, resolvedWhole: 7, partA: 3, partB: 4, unknown: "whole", showObjects: true },
  },
  {
    id: "ik-k2",
    skill: "pasangan_sifar",
    interactionMode: "single_choice",
    title: "Jumlah benih ialah 8. Bekas A ada 8 benih. Berapakah benih di Bekas B?",
    read: "Jumlah benih ialah lapan. Bekas A ada lapan benih. Berapakah benih di Bekas B? Pilihan: lapan, satu, sifar.",
    choices: [{ label: "8", value: 8 }, { label: "1", value: 1 }, { label: "0", value: 0 }],
    answer: [0],
    bond: { whole: 8, partA: 8, partB: 0 },
    hint: "Semua 8 benih sudah berada di Bekas A. Adakah baki untuk Bekas B?",
    hint2: "Tiada baki bermaksud sifar (0).",
    reason: "Wah, betul! 8 dan 0 membentuk 8.",
    diagramAlways: true,
    diagram: { whole: 8, partA: 8, partB: 0, resolvedPartB: 0, unknown: "partB", showObjects: true },
  },
  {
    id: "ik-k3",
    skill: "pasangan_sama",
    interactionMode: "single_choice",
    title: "Dua bekas berisi sama banyak untuk membentuk jumlah 10. Berapa benih di setiap bekas?",
    read: "Dua bekas berisi sama banyak untuk membentuk jumlah sepuluh. Berapa benih di setiap bekas? Pilihan: empat, lima, enam.",
    choices: [{ label: "4", value: 4 }, { label: "5", value: 5 }, { label: "6", value: 6 }],
    answer: [5],
    bond: { whole: 10, partA: 5, partB: 5 },
    hint: "Cari satu nombor yang apabila digandingkan dengan dirinya sendiri menjadi 10.",
    hint2: "Lihat rajah: 5 di Bekas A dan 5 di Bekas B membentuk 10.",
    reason: "Wah, betul! 5 dan 5 ialah pasangan sama yang membentuk 10.",
    diagramAlways: false,
    diagram: { whole: 10, partA: 5, partB: 5, unknown: null, showObjects: true },
  },
  {
    id: "ik-k4",
    skill: "jumlah_kekal",
    interactionMode: "single_choice",
    title: "Asalnya ada 4 dan 3 benih (jumlah 7). Suku alih 1 benih supaya menjadi 5 dan 2. Berapakah jumlah sekarang?",
    read: "Asalnya ada empat dan tiga benih, jumlah tujuh. Suku alih satu benih supaya menjadi lima dan dua. Berapakah jumlah sekarang? Pilihan: tujuh, lapan, enam.",
    choices: [{ label: "7", value: 7 }, { label: "8", value: 8 }, { label: "6", value: 6 }],
    answer: [7],
    bond: { whole: 7, partA: 5, partB: 2 },
    hint: "Adakah Suku menambah atau membuang sebarang benih?",
    hint2: "Tiada benih ditambah atau dibuang, jadi 5 dan 2 tetap membentuk 7.",
    reason: "Wah, betul! Jumlahnya kekal 7 walaupun bahagian berubah daripada 4 dan 3 kepada 5 dan 2.",
    diagramAlways: false,
    diagram: { whole: 7, resolvedWhole: 7, partA: 5, partB: 2, unknown: "whole", showObjects: true },
  },
  {
    id: "ik-k5",
    skill: "cari_bahagian_kecil",
    interactionMode: "single_choice",
    title: "Jumlah keseluruhan ialah 9. Satu bahagian ialah 6. Apakah bahagian satu lagi?",
    read: "Jumlah keseluruhan ialah sembilan. Satu bahagian ialah enam. Apakah bahagian satu lagi? Pilihan: dua, empat, tiga.",
    choices: [{ label: "2", value: 2 }, { label: "4", value: 4 }, { label: "3", value: 3 }],
    answer: [3],
    bond: { whole: 9, partA: 6, partB: 3 },
    hint: "Bilang dari 6 sehingga mencapai 9.",
    hint2: "Selepas 6 ialah 7, 8, 9 — ada 3 biji lagi.",
    reason: "Wah, betul! 6 dan 3 membentuk 9.",
    diagramAlways: true,
    diagram: { whole: 9, partA: 6, partB: 3, resolvedPartB: 3, unknown: "partB", showObjects: false },
  },
  {
    id: "ik-k6",
    skill: "pilih_pasangan_sepuluh",
    interactionMode: "single_choice",
    title: "Pasangan nombor manakah yang membentuk 10?",
    read: "Pasangan nombor manakah yang membentuk sepuluh? Pilihan: enam dan tiga, tujuh dan tiga, lapan dan tiga.",
    choices: [
      { label: "6 dan 3", value: "6-3" },
      { label: "7 dan 3", value: "7-3" },
      { label: "8 dan 3", value: "8-3" },
    ],
    answer: ["7-3"],
    bond: { whole: 10, partA: 7, partB: 3 },
    hint: "Semak pasangan mana yang cukup tepat 10, bukan kurang atau lebih.",
    hint2: "6 dan 3 ialah 9; 8 dan 3 ialah 11; 7 dan 3 ialah 10.",
    reason: "Wah, betul! 7 dan 3 membentuk tepat 10.",
    diagramAlways: false,
    diagram: { whole: 10, partA: 7, partB: 3, unknown: null, showObjects: true, showTenFrame: true },
  },
  {
    id: "ik-k7",
    skill: "cari_jumlah_melebihi_10",
    interactionMode: "single_choice",
    title: "8 benih di Bekas A dan 5 benih di Bekas B. Berapakah jumlah keseluruhannya?",
    read: "Lapan benih di Bekas A dan lima benih di Bekas B. Berapakah jumlah keseluruhannya? Pilihan: tiga belas, dua belas, empat belas.",
    choices: [{ label: "13", value: 13 }, { label: "12", value: 12 }, { label: "14", value: 14 }],
    answer: [13],
    bond: { whole: 13, partA: 8, partB: 5 },
    hint: "Cukupkan 8 kepada 10 dengan mengambil 2 daripada 5, kemudian lihat bakinya.",
    hint2: "8 dan 2 menjadi 10; baki 3 menjadikan jumlahnya 13.",
    reason: "Wah, betul! 8 dan 5 membentuk 13.",
    diagramAlways: false,
    diagram: { whole: 13, resolvedWhole: 13, partA: 8, partB: 5, unknown: "whole", showObjects: true, showTenFrame: true },
  },
  {
    id: "ik-k8",
    skill: "cari_bahagian_melebihi_10",
    interactionMode: "single_choice",
    title: "Jumlah ialah 14. Bekas A ada 6 benih. Berapa benih di Bekas B?",
    read: "Jumlah ialah empat belas. Bekas A ada enam benih. Berapa benih di Bekas B? Pilihan: tujuh, sembilan, lapan.",
    choices: [{ label: "7", value: 7 }, { label: "9", value: 9 }, { label: "8", value: 8 }],
    answer: [8],
    bond: { whole: 14, partA: 6, partB: 8 },
    hint: "Dari 6, perlukan 4 untuk menjadi 10, kemudian 4 lagi untuk mencapai 14.",
    hint2: "4 dan 4 ialah 8. Jadi 6 dan 8 membentuk 14.",
    reason: "Wah, betul! 6 dan 8 membentuk 14.",
    diagramAlways: true,
    diagram: { whole: 14, partA: 6, partB: 8, resolvedPartB: 8, unknown: "partB", showObjects: false },
  },
  {
    id: "ik-k9",
    skill: "pasangan_maksimum",
    interactionMode: "single_choice",
    title: "Bekas A ada 9 benih dan Bekas B ada 9 benih. Berapakah jumlah keseluruhannya?",
    read: "Bekas A ada sembilan benih dan Bekas B ada sembilan benih. Berapakah jumlah keseluruhannya? Pilihan: tujuh belas, lapan belas, sembilan belas.",
    choices: [{ label: "17", value: 17 }, { label: "18", value: 18 }, { label: "19", value: 19 }],
    answer: [18],
    bond: { whole: 18, partA: 9, partB: 9 },
    hint: "Cukupkan 9 kepada 10 dengan 1, baki 8 lagi.",
    hint2: "10 dan 8 ialah 18. 9 dan 9 ialah pasangan satu digit terbesar.",
    reason: "Wah, betul! 9 dan 9 membentuk 18.",
    diagramAlways: false,
    diagram: { whole: 18, resolvedWhole: 18, partA: 9, partB: 9, unknown: "whole", showObjects: true, showTenFrame: true },
  },
  {
    id: "ik-k10",
    skill: "aplikasi_kebun",
    interactionMode: "single_choice",
    title: "Aina memetik 12 biji benih dan meletakkan 7 biji dalam bekas pertama. Berapa baki untuk bekas kedua?",
    read: "Aina memetik dua belas biji benih dan meletakkan tujuh biji dalam bekas pertama. Berapa baki untuk bekas kedua? Pilihan: lima, enam, empat.",
    choices: [{ label: "5", value: 5 }, { label: "6", value: 6 }, { label: "4", value: 4 }],
    answer: [5],
    bond: { whole: 12, partA: 7, partB: 5 },
    hint: "Jumlah ialah 12 dan satu bahagian ialah 7. Bilang dari 7 hingga 12.",
    hint2: "Selepas 7 ialah 8, 9, 10, 11, 12 — ada 5 biji benih.",
    reason: "Wah, betul! 7 dan 5 membentuk 12 biji benih.",
    diagramAlways: false,
    diagram: { whole: 12, partA: 7, partB: 5, resolvedPartB: 5, unknown: "partB", showObjects: true },
  },
]);

export const IKATAN_BONUS = Object.freeze([
  {
    id: "ik-b1",
    skill: "bonus_sifar_minimum",
    interactionMode: "single_choice",
    title: "Jumlah ialah 1. Jika Bekas A ada 0 benih, berapakah benih di Bekas B?",
    read: "Jumlah ialah satu. Jika Bekas A ada sifar benih, berapakah benih di Bekas B? Pilihan: sifar, satu, dua.",
    choices: [{ label: "0", value: 0 }, { label: "1", value: 1 }, { label: "2", value: 2 }],
    answer: [1],
    bond: { whole: 1, partA: 0, partB: 1 },
    hint: "Bekas A kosong, jadi semua benih berada di Bekas B.",
    hint2: "0 dan 1 membentuk 1.",
    reason: "Wah, betul! 0 dan 1 membentuk 1.",
    diagramAlways: true,
    diagram: { whole: 1, partA: 0, partB: 1, resolvedPartB: 1, unknown: "partB", showObjects: true },
  },
  {
    id: "ik-b2",
    skill: "bonus_pasangan_15",
    interactionMode: "single_choice",
    title: "Pasangan satu digit manakah yang membentuk 15?",
    read: "Pasangan satu digit manakah yang membentuk lima belas? Pilihan: tujuh dan tujuh, lapan dan enam, sembilan dan enam.",
    choices: [
      { label: "7 dan 7", value: "7-7" },
      { label: "8 dan 6", value: "8-6" },
      { label: "9 dan 6", value: "9-6" },
    ],
    answer: ["9-6"],
    bond: { whole: 15, partA: 9, partB: 6 },
    hint: "Semak pasangan mana yang membentuk tepat 15 (10 dan 5).",
    hint2: "9 perlukan 1 untuk jadi 10, baki 5 lagi menjadi 15.",
    reason: "Wah, betul! 9 dan 6 membentuk 15.",
    diagramAlways: false,
    diagram: { whole: 15, partA: 9, partB: 6, unknown: null, showObjects: true, showTenFrame: true },
  },
  {
    id: "ik-b3",
    skill: "bonus_bahagian_17",
    interactionMode: "single_choice",
    title: "Jumlah keseluruhan ialah 17. Satu bahagian ialah 8. Apakah bahagian satu lagi?",
    read: "Jumlah keseluruhan ialah tujuh belas. Satu bahagian ialah lapan. Apakah bahagian satu lagi? Pilihan: sembilan, lapan, tujuh.",
    choices: [{ label: "9", value: 9 }, { label: "8", value: 8 }, { label: "7", value: 7 }],
    answer: [9],
    bond: { whole: 17, partA: 8, partB: 9 },
    hint: "Dari 8, perlukan 2 untuk jadi 10, kemudian 7 lagi untuk mencapai 17.",
    hint2: "2 dan 7 ialah 9. Jadi 8 dan 9 membentuk 17.",
    reason: "Wah, betul! 8 dan 9 membentuk 17.",
    diagramAlways: false,
    diagram: { whole: 17, partA: 8, partB: 9, resolvedPartB: 9, unknown: "partB", showObjects: true, showTenFrame: true },
  },
]);

export const IKATAN_FINISH_QUESTION = Object.freeze({
  id: "ik-finish",
  interactionMode: "single_choice",
  title: "Suku ada 8 benih untuk dua bekas. Bekas A sudah diisi 5 benih. Berapa benih untuk Bekas B?",
  read: "Suku ada lapan benih untuk dua bekas. Bekas A sudah diisi lima benih. Berapa benih untuk Bekas B? Pilihan: dua, tiga, empat.",
  choices: [{ label: "2", value: 2 }, { label: "3", value: 3 }, { label: "4", value: 4 }],
  answer: [3],
  bond: { whole: 8, partA: 5, partB: 3 },
  hint: "Bilang dari 5 hingga mencapai jumlah 8.",
  hint2: "Selepas 5 ialah 6, 7, 8 — ada 3 biji benih lagi.",
  reason: "Wah, betul! 5 dan 3 membentuk 8 benih untuk kedua-dua bekas Suku!",
  diagramAlways: true,
  diagram: { whole: 8, partA: 5, partB: 3, resolvedPartB: 3, unknown: "partB", showObjects: true },
});

/**
 * Returns every unique spoken script required for Pilot B (used to build the
 * audio manifest/cue plan and calculate exact reuse vs new clip counts).
 */
export function ikatanVoiceScripts() {
  const seen = new Set();
  const list = [];
  const add = (id, text, group, targets = []) => {
    if (!text || seen.has(text)) return;
    seen.add(text);
    list.push({ id, group, text, words: text.trim().split(/\s+/).length, targets });
  };

  add("ik-greeting", IKATAN_MISSION.greeting, "sapaan");
  add("ik-mission", IKATAN_MISSION.story, "misi");
  add("ik-wrong", IKATAN_COPY.wrong, "shared-feedback");
  add("ik-partial", IKATAN_COPY.partial, "shared-feedback");
  add("ik-interlude", IKATAN_COPY.bonusInterlude, "pengukuhan-choice");
  add("ik-finish", IKATAN_MISSION.finish, "penutup");
  add("ik-transfer", IKATAN_MISSION.transfer, "penutup-transfer");

  for (const d of IKATAN_EXPLORE) {
    d.frames.forEach((f, idx) => add(`${d.id}-f${idx + 1}`, f.spoken, "teroka", [`bond:${f.focusTarget || "whole"}`]));
  }
  for (const c of IKATAN_CUBA) {
    add(`${c.id}-q`, c.read, "cuba", c.choices ? c.choices.map((_, i) => `option:${i}`) : []);
    if (c.hint) add(`${c.id}-h1`, c.hint, "cuba-hint");
    if (c.hint2) add(`${c.id}-h2`, c.hint2, "cuba-hint");
    if (c.reason) add(`${c.id}-ok`, c.reason, "cuba-feedback");
  }
  for (const r of IKATAN_INGAT) {
    add(`${r.id}-ask`, `${r.ask} ${IKATAN_COPY.promptRecall}`, "ingat");
    add(`${r.id}-ans`, r.answer, "ingat");
  }
  for (const q of [...IKATAN_CORE, ...IKATAN_BONUS, IKATAN_FINISH_QUESTION]) {
    add(`${q.id}-q`, q.read, "pengukuhan", q.choices.map((_, i) => `option:${i}`));
    add(`${q.id}-h1`, q.hint, "pengukuhan-hint");
    add(`${q.id}-h2`, q.hint2, "pengukuhan-hint");
    add(`${q.id}-ok`, q.reason, "pengukuhan-feedback");
  }
  return list;
}
