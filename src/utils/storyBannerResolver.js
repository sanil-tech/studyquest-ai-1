// src/utils/storyBannerResolver.js
// Pustaka penyelesaian banner ilustrasi buku cerita kanak-kanak Malaysia (Watercolor Storybook)
// berdasarkan analisis semantik penuh cerita permulaan (STORY_HOOK).

import imgKebunRambutan from "@/assets/images/story_t1_kebun_rambutan_1796045542756.jpg";
import imgBerkasPuluh from "@/assets/images/story_t1_berkas_puluh_1796045544837.jpg";
import imgKantinKaripap from "@/assets/images/story_t2_kantin_karipap_1796045543896.jpg";
import imgPizaPecahan from "@/assets/images/story_t3_piza_pecahan_1796045545370.jpg";
import imgKedaiBukuWang from "@/assets/images/story_t4_kedai_buku_wang_1796045546674.jpg";
import imgKelasJamBentuk from "@/assets/images/story_t5_kelas_jam_bentuk_1796045547396.jpg";
import imgGuliBakulBilik from "@/assets/images/story_guli_bakul_bilik_1796077480061.jpg";
import imgCikguBekasGuli from "@/assets/images/story_cikgu_bekas_guli_1796077480357.jpg";
import imgBakulEpalBuah from "@/assets/images/story_bakul_epal_buah_1796077483214.jpg";
import imgTamanPermainanBola from "@/assets/images/story_taman_permainan_bola_1796077483293.jpg";
import imgBegSekolahPensel from "@/assets/images/story_beg_sekolah_pensel_1796078441204.jpg";

/**
 * Membersihkan nama maskot ("Suku Penyu", "Ejen Suku") daripada teks sebelum padanan kata kunci
 * supaya perkataan "Suku" pada nama maskot TIDAK mencetuskan gambar Pecahan/Piza secara salah.
 */
function stripMascotNames(rawText) {
  return String(rawText || "")
    .replace(/suku\s+penyu/gi, "maskot_penyu")
    .replace(/ejen\s+suku/gi, "maskot_ejen")
    .toLowerCase();
}

const BANNER_THEME_MAP = {
  kebun_rambutan: imgKebunRambutan,
  bakul_epal: imgBakulEpalBuah,
  guli_bakul_bilik: imgGuliBakulBilik,
  cikgu_bekas_guli: imgCikguBekasGuli,
  beg_sekolah_pensel: imgBegSekolahPensel,
  kelas_berkas_lidi: imgBerkasPuluh,
  taman_permainan_bola: imgTamanPermainanBola,
  kantin_karipap: imgKantinKaripap,
  dapur_piza_pecahan: imgPizaPecahan,
  kedai_buku_wang: imgKedaiBukuWang,
  meja_jam_bentuk: imgKelasJamBentuk
};

/**
 * Menyelesaikan imej ilustrasi buku cerita berwarna-warni (Watercolor Storybook) yang tepat
 * dengan jalan cerita permulaan (watak, objek, dan latar tempat).
 */
export function resolveStoryBanner(content) {
  const candidateImg = String(content?.image_url || content?.visual_url || "").trim();
  if (candidateImg) {
    return candidateImg;
  }

  // Analisis semantik daripada teks cerita & subtopik SAHAJA (tanpa mascot_dialogue)
  const rawTheme = String(content?.banner_theme || "").trim().toLowerCase();
  const storyOnly = stripMascotNames(
    `${content?.story_text || ""} ${content?.help_continuation || ""}`
  );
  const fullContext = stripMascotNames(
    `${content?.topic || ""} ${content?.subtopic || ""} ${rawTheme} ${content?.story_text || ""} ${content?.help_continuation || ""}`
  );

  // 1. Padanan objek konkrit langsung daripada teks cerita (sentiasa mengatasi tema lama jika tersilap)
  // 1a. Cerita Beg Sekolah / Pensel (Aina & Adam mengemas beg sekolah / mengira pensel)
  if (
    (/(beg\s+sekolah|\bpensel\b)/i.test(storyOnly) &&
      !/(wang|ringgit|\bsen\b|duit|syiling|bayar|kedai\s+buku|koperasi|kaunter)/i.test(storyOnly))
  ) {
    return imgBegSekolahPensel;
  }

  // 1b. Cerita Guli (di dalam Kelas bersama Cikgu / Bekas Besar vs di dalam Bakul di Bilik / Rumah)
  if (/\bguli\b/i.test(storyOnly)) {
    const storyTextLower = stripMascotNames(content?.story_text || "");
    if (
      rawTheme === "guli_bakul_bilik" ||
      (/(di\s+dalam\s+bilik|bilik\s+mereka|bilik\s+permainan|di\s+rumah)/i.test(storyTextLower) &&
        !/\bcikgu\b/i.test(storyTextLower))
    ) {
      return imgGuliBakulBilik;
    }
    if (
      rawTheme === "cikgu_bekas_guli" ||
      /(cikgu|kelas|bilik\s+darjah|bekas\s+besar|balang\s+besar|waktu\s+rehat|sekolah)/i.test(
        storyTextLower
      )
    ) {
      return imgCikguBekasGuli;
    }
    return imgGuliBakulBilik;
  }

  // 1c. Cerita Buah Epal di dalam Bakul
  if (/(epal|apple)/i.test(storyOnly)) {
    return imgBakulEpalBuah;
  }

  // 1d. Cerita Buah Rambutan / Kebun Buah
  if (/(rambutan|kebun|dusun|memetik\s+buah|pokok\s+buah)/i.test(storyOnly)) {
    return imgKebunRambutan;
  }

  // 1e. Cerita Taman Permainan / Padang / Bola
  if (/(taman\s+permainan|padang|\bbola\b|gelongsor|rekreasi)/i.test(storyOnly)) {
    return imgTamanPermainanBola;
  }

  // 2. Semak kod tepat `banner_theme` daripada katalog 11 ilustrasi buku cerita
  if (rawTheme && BANNER_THEME_MAP[rawTheme]) {
    return BANNER_THEME_MAP[rawTheme];
  }

  // 3. Cerita Guli daripada konteks penuh
  if (/\bguli\b/i.test(fullContext)) {
    return imgGuliBakulBilik;
  }

  // 4. Cerita Pecahan / Piza / Kek (Hanya jika benar-benar berkaitan pecahan atau piza)
  if (
    /(pecahan|piza|pizza|\bkek\b|setengah|separuh|satu\s+per\s+dua|satu\s+per\s+empat|dua\s+per\s+empat|tiga\s+per\s+empat|suku\s+bahagian|1\/2|1\/4|2\/4|3\/4)/i.test(
      fullContext
    )
  ) {
    return imgPizaPecahan;
  }

  // 5. Cerita Kantin / Makanan / Karipap / Kuih
  if (/(kantin|karipap|nasi\s+lemak|gerai\s+makanan|waktu\s+makan|beli\s+kuih|biskut|donat)/i.test(fullContext)) {
    return imgKantinKaripap;
  }

  // 6. Cerita Wang / Kedai Buku / Pembayaran di Kaunter (Hanya jika berkaitan wang/beli/kedai)
  if (
    /(wang|ringgit|\bsen\b|harga|duit|syiling|kedai\s+buku|koperasi|kaunter|bayar|beli\s+buku|beli\s+pensel)/i.test(
      fullContext
    )
  ) {
    return imgKedaiBukuWang;
  }

  // 7. Cerita Masa & Waktu (Jam) / Bentuk Geometri 3D & 2D
  if (
    /(masa\s+dan\s+waktu|jarum\s+jam|muka\s+jam|pukul\s+\d|kubus|kuboid|silinder|sfera|piramid|\bkon\b|bentuk\s+3d|bentuk\s+2d)/i.test(
      fullContext
    )
  ) {
    return imgKelasJamBentuk;
  }

  // 8. Cerita Bilik Tidur / Mengemas Permainan di Rumah
  if (/(bilik\s+mereka|bilik\s+tidur|barang\s+permainan|di\s+rumah)/i.test(storyOnly)) {
    return imgGuliBakulBilik;
  }

  // 9. Cerita Aktiviti Bilik Darjah / Berkas Lidi Puluh & Sa
  if (/(lidi|berkas|puluh|\bsa\b|pembilang)/i.test(fullContext)) {
    return imgBerkasPuluh;
  }

  if (/(di\s+dalam\s+kelas|bilik\s+darjah|cikgu|aktiviti\s+kelas)/i.test(storyOnly)) {
    return imgCikguBekasGuli;
  }

  if (/(buah|mangga|pisang|tembikai)/i.test(fullContext)) {
    return imgBakulEpalBuah;
  }

  return imgKebunRambutan;
}

const COLOR_MAP = {
  merah: { code: "red", hex: "#E11D48", light: "#FFE4E6", label: "Merah" },
  kuning: { code: "yellow", hex: "#EAB308", light: "#FEF9C3", label: "Kuning" },
  biru: { code: "blue", hex: "#2563EB", light: "#DBEAFE", label: "Biru" },
  hijau: { code: "green", hex: "#16A34A", light: "#DCFCE7", label: "Hijau" },
  ungu: { code: "purple", hex: "#9333EA", light: "#F3E8FF", label: "Ungu" },
  oren: { code: "orange", hex: "#EA580C", light: "#FFEDD5", label: "Oren" }
};

/**
 * Menganalisis teks cerita permulaan untuk mengekstrak watak, latar tempat,
 * dan kumpulan bilangan objek (cth: "Aina: 8 Guli Merah", "Adam: 5 Guli Kuning").
 */
export function analyzeStoryScene(content) {
  const rawStory = String(content?.story_text || "").trim();
  const rawHelp = String(content?.help_continuation || "").trim();
  const combined = stripMascotNames(`${rawStory} ${rawHelp}`);

  let setting = "classroom";
  let settingLabel = "Aktiviti di Dalam Kelas";

  if (/(di\s+dalam\s+bilik|bilik\s+mereka|bilik\s+tidur|bilik\s+permainan|mengemas\s+barang\s+permainan|di\s+rumah|ruang\s+tamu)/i.test(combined)) {
    setting = "bedroom";
    settingLabel = "Bilik Permainan di Rumah";
  } else if (/(dapur|piza|pizza|potong\s+kek)/i.test(combined)) {
    setting = "kitchen";
    settingLabel = "Di Dapur Rumah";
  } else if (/(kantin|gerai|meja\s+makan|karipap|nasi\s+lemak)/i.test(combined)) {
    setting = "canteen";
    settingLabel = "Kantin Sekolah";
  } else if (/(kedai\s+buku|koperasi|kaunter|kedai\s+alat\s+tulis|kedai\s+runcit)/i.test(combined)) {
    setting = "bookshop";
    settingLabel = "Kedai Buku Sekolah";
  } else if (/(kebun|dusun|pokok|taman|padang|luar\s+kelas)/i.test(combined)) {
    setting = "orchard";
    settingLabel = "Kebun & Taman Sekolah";
  }

  let objectType = "marble";
  let objectLabel = "Guli";
  if (/\bguli\b/i.test(combined)) {
    objectType = "marble";
    objectLabel = "Guli";
  } else if (/\brambutan\b/i.test(combined)) {
    objectType = "rambutan";
    objectLabel = "Rambutan";
  } else if (/\bepal\b|\bapple\b/i.test(combined)) {
    objectType = "apple";
    objectLabel = "Epal";
  } else if (/\bbola\b/i.test(combined)) {
    objectType = "ball";
    objectLabel = "Bola";
  } else if (/\bkaripap\b|\bkuih\b|\bbiskut\b/i.test(combined)) {
    objectType = "karipap";
    objectLabel = /biskut/i.test(combined) ? "Biskut" : "Karipap";
  } else if (/\bpensel\b/i.test(combined)) {
    objectType = "pencil";
    objectLabel = "Pensel";
  } else if (/\blidi\b/i.test(combined)) {
    objectType = "lidi";
    objectLabel = "Ikat Lidi";
  } else if (/\bbuku\b/i.test(combined)) {
    objectType = "book";
    objectLabel = "Buku";
  } else if (/gula-gula/i.test(combined)) {
    objectType = "candy";
    objectLabel = "Gula-gula";
  }

  const candidateStudents = ["Aina", "Adam", "Amir", "Siti", "Farah", "Raju", "Mei Ling", "Ali", "Sara", "Haziq"];
  const clauses = rawStory
    .split(/(?:manakala|tetapi|dan\s+(?=[A-Z])|[.,;])/i)
    .map((c) => c.trim())
    .filter(Boolean);

  const groups = [];
  const itemWords =
    "guli|rambutan|epal|pisang|karipap|kuih|biskut|gula-gula|pensel|buku|bola|itik|ayam|ikan|arnab|kucing|lidi";
  const groupRegex = new RegExp(
    `(\\d+)\\s*(?:biji|batang|buah|ekor|keping|helai|ikat|berkas|bungkus|kotak)?\\s*(${itemWords})\\s*(merah|kuning|biru|hijau|ungu|oren)?`,
    "i"
  );
  const emptyRegex = new RegExp(
    `(?:tiada|kosong|sifar)\\s*(?:biji|batang|buah|ekor|keping|helai)?\\s*(${itemWords})|(?:bakul|bekas|kotak|pinggan|dulang)(?:\\s+[a-z]+){0,3}\\s+(?:kosong|tiada\\s+isi)`,
    "i"
  );

  for (const clause of clauses) {
    const matches = [...clause.matchAll(new RegExp(groupRegex.source, "gi"))];
    if (matches.length > 0) {
      for (const m of matches) {
        const count = Math.max(0, Math.min(99, Number(m[1])));
        const rawColor = (m[3] || "").toLowerCase();
        const colorInfo = COLOR_MAP[rawColor] || null;

        let ownerName = "";
        for (const st of candidateStudents) {
          if (new RegExp(`\\b${st}\\b`, "i").test(clause)) {
            ownerName = st;
            break;
          }
        }

        const index = groups.length;
        const defaultColors = [COLOR_MAP.merah, COLOR_MAP.kuning, COLOR_MAP.biru, COLOR_MAP.hijau];
        const resolvedColor = colorInfo || defaultColors[index % defaultColors.length];
        const labelOwner = ownerName && matches.length === 1 ? ownerName : `Kumpulan ${index + 1}`;

        groups.push({
          owner: labelOwner,
          count,
          colorCode: resolvedColor.code,
          colorHex: resolvedColor.hex,
          colorLight: resolvedColor.light,
          colorLabel: colorInfo ? colorInfo.label : "",
          summaryBadge:
            count === 0
              ? `0 ${objectLabel}${colorInfo ? ` ${colorInfo.label}` : ""} (Kosong)`
              : `${count} ${objectLabel}${colorInfo ? ` ${colorInfo.label}` : ""}`
        });
      }
      continue;
    }

    const emptyMatch = clause.match(emptyRegex);
    if (emptyMatch) {
      const rawColor = "";
      const colorInfo = COLOR_MAP[rawColor] || null;
      let ownerName = "";
      for (const st of candidateStudents) {
        if (new RegExp(`\\b${st}\\b`, "i").test(clause)) {
          ownerName = st;
          break;
        }
      }
      const index = groups.length;
      const defaultColors = [COLOR_MAP.merah, COLOR_MAP.kuning, COLOR_MAP.biru, COLOR_MAP.hijau];
      const resolvedColor = defaultColors[index % defaultColors.length];
      const labelOwner = ownerName || `Kumpulan ${index + 1}`;

      groups.push({
        owner: labelOwner,
        count: 0,
        colorCode: resolvedColor.code,
        colorHex: resolvedColor.hex,
        colorLight: resolvedColor.light,
        colorLabel: "",
        summaryBadge: `0 ${objectLabel} (Kosong)`
      });
    }
  }

  return {
    setting,
    settingLabel,
    objectType,
    objectLabel,
    groups: groups.slice(0, 2)
  };
}

/**
 * Sentiasa gunakan ilustrasi buku cerita bergambar (watercolor storybook) secara lalai
 * supaya menarik minat kanak-kanak 7 tahun, kecuali jika mod rajah SVG dipilih secara eksplisit.
 */
export function shouldUseDynamicScene(content) {
  return content?.visual_mode === "dynamic_scene";
}
