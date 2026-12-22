# Panduan Pengarang `MissionSpec v1` — StudyQuest Learning Engine

Dokumen ringkas ini menerangkan cara mengarang misi pembelajaran baharu di atas **Learning Engine v1** tanpa menulis halaman React pemain atau fungsi backend tersuai.

## 1. Struktur Fail Minimum Bagi 1 Misi Baharu
1. **Model Pedagogi Kanonik (`base44/shared/<misi>Model.mjs`):** Menyimpan teks hentian, bank soalan, dan skrip audio penuh (sumber tunggal kebenaran untuk ujian kontrak & grader pelayan).
2. **Grader Pelayan (`base44/shared/engineGraders/<misi>Grader.mjs`):** Mengikat `lessonId`, `versionId`, `matchesVersion`, `matchesHook`, `matchesBank`, `gradeAnswers`, dan `checkSingle` kepada `enginePracticeOperation` sedia ada (**0 fungsi Deno baharu** apabila disalurkan melalui endpoint enjin berparameter).
3. **Spesifikasi Klien (`src/data/engine/<misi>Spec.mjs`):** Membina objek `MissionSpec v1` deklaratif dan menapis payload Pengukuhan melalui `sanitizeClientMissionSpec(rawSpec, { stripReasons: true })` supaya **tiada kunci jawapan atau alasan eksklusif** dibundelkan dalam klien.
4. **Pembalut Pratonton Admin (`src/pages/AdminEnginePilot<Misi>.jsx`):** 15–25 baris yang memanggil `<LearningEngineShell spec={...} recorded={...} mode="preview" />` dan didaftarkan **hanya sekali** di dalam `<AdminRoute />`.

## 2. Mod Interaksi & Widget Boleh Guna Semula
| Kunci | Kegunaan |
| --- | --- |
| `widgetType: "part_whole_diagram"` | Rajah SVG *bahagian–bahagian–keseluruhan* dengan benih konkrit, label `Kosong · 0`, dan rangka sepuluh automatik (`showTenFrame: true`) untuk jumlah 11–18. |
| `interactionMode: "split_collection"` | Manipulatif agihan 2 bekas dengan butang sentuh ≥ 48px (`different_from_initial`, `zero_pair`, `target_part`) yang membuktikan keabadian jumlah (*conservation*). |
| `interactionMode: "single_choice"` | Soalan pilihan tunggal dengan sokongan `onValidateChoice` (mod pelayan *zero-key*), petunjuk 2 tahap, bantuan rajah automatik selepas salah ke-2, dan sorotan pilihan neutral S309. |
| `interactionMode: "sequence_sort"` / `"gap_fill"` / `"guided_demo"` | Interaksi susunan & jujukan garis nombor/dulang benih (digunakan oleh Pilot A `Susunan Nombor`). |
| `customWidgets` (*Escape Hatch*) | Dibenarkan hanya jika interaksi pedagogi benar-benar unik (contoh: surih huruf/angka); wajib didokumentasikan dan diukur berasingan dalam metrik. |

## 3. Contoh Ringkas Konfigurasi `MissionSpec v1`
```js
import { ENGINE_SCHEMA_VERSION, sanitizeClientMissionSpec } from "../../../base44/shared/learningEngineSpec.mjs";

const rawSpec = {
  meta: {
    schemaVersion: ENGINE_SCHEMA_VERSION,
    missionId: "kp2027-ikatan-nombor",
    curriculum: "KP2027",
    year: "Tahun 1",
    spCode: "1.2.1",
    title: "Ikatan Nombor",
  },
  theme: { worldHeader: "Kebun Suku Penyu", portraitSrc: "...", portraitAlt: "..." },
  storyArt: {
    opening: { src: "...", alt: "..." },
    closing: { src: "...", alt: "..." },
  },
  copy: { wrong: "...", partial: "...", promptRecall: "..." },
  stops: {
    sapaan: { title: "Kenali misi hari ini", text: "..." },
    misi: { title: "...", text: "..." },
    teroka: [{ id: "t1", widgetType: "part_whole_diagram", title: "...", frames: [/* ... */] }],
    cuba: [{ id: "c1", interactionMode: "split_collection", total: 6, initialA: 4, validationMode: "different_from_initial" }],
    ingat: [{ id: "i1", ask: "...", answer: "...", widgetType: "part_whole_diagram", widgetProps: { whole: 6, partA: 3, partB: 3 } }],
    pengukuhan: { core: [/* ... */], bonus: [/* ... */], bonusInterlude: "..." },
    misiAkhir: { title: "...", question: { /* single_choice */ } },
    penutup: { finishText: "...", physicalTransferText: "..." },
  },
};

export const CLIENT_SPEC = sanitizeClientMissionSpec(rawSpec, { stripReasons: true });
```

## 4. Gerbang Prasemak Wajib Sebelum Semakan
1. `node scripts/check-learning-engine-spec.mjs` → lulus pengesahan skema, allowlist audio, cue monotonik, dan `clientLeaks === 0`.
2. `assertClientSpecClean(CLIENT_SPEC, { strictPengukuhan: true }).clean === true`.
3. Ujian kontrak, keselamatan pelayan, ganjaran fixture, ESLint, binaan Vite, dan matriks Chromium 320/360/390/768/1280 px.
