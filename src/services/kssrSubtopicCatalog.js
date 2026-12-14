// src/services/kssrSubtopicCatalog.js
// Katalog Subtopik Rasmi Matematik KSSR Semakan (Tahun 1 - Tahun 6)
// Menggabungkan taksonomi DSKP KPM rasmi dengan modul kurasi Pustaka KSSR
// supaya setiap subtopik Matematik dipetakan dengan kod SK/SP, widget interaktif,
// dan status kandungan (Modul Kurasi Rasmi vs Perlu Jana Kandungan AI).

import officialTaxonomy from "@/data/officialCurriculumTaxonomy.json";
import { buildKssrLesson, KSSR_MATEMATIK_TAHUN_1_LESSONS } from "@/data/kssr/matematikTahun1";
import sukatanDrafts from "@/data/kssr/draf-studio-bab6.json";
import sukatanLeda from "@/data/kssr/sukatanLedaClips.json";
import bab6Leda38Draft from "@/data/kssr/bab6Leda38DraftClips.json";
import bab6Leda38Takes from "@/data/kssr/bab6Leda38DraftTakes.json";
import { buildStudioDraftSpec, getDraftMissionExact } from "@/data/kssr/draftStudioAdapter.mjs";

const SUKATAN_DRAFTS=sukatanDrafts.map(draft=>buildKssrLesson(buildStudioDraftSpec(draft,{topicNumber:6,topic:"Panjang, Jisim dan Isi Padu Cecair",skTitle:"Unit Bukan Piawai",diagrams:"sukatan-v1",clips:sukatanLeda[draft.id]||{},draftPreviewAssets:bab6Leda38Draft[draft.id]||{},draftPreviewTakes:bab6Leda38Takes[draft.id]||{}})));
import { resolveWidgetType } from "./lessonShellBuilder";

export const KSSR_MATH_YEARS = [
  "Tahun 1",
  "Tahun 2",
  "Tahun 3",
  "Tahun 4",
  "Tahun 5",
  "Tahun 6"
];

/**
 * Menjana kunci unik deterministik bagi satu subtopik Matematik KSSR.
 */
export function buildSubtopicKey(year = "Tahun 1", topicName = "", subtopicName = "") {
  const norm = (v) => String(v || "").trim().toLowerCase().replace(/\s+/g, "_");
  return `${norm(year)}::${norm(topicName)}::${norm(subtopicName)}`;
}

/**
 * Mencari modul kurasi statik yang sepadan 1-dengan-1 dengan subtopik Matematik.
 */
function findCuratedLessonMatch(year, topicName, subtopicName, spList = []) {
  if (year !== "Tahun 1") return null;

  const targetSub = String(subtopicName || "").trim().toLowerCase();
  const targetTopic = String(topicName || "").trim().toLowerCase();

  const draft = getDraftMissionExact(SUKATAN_DRAFTS,{topicName,subtopic:subtopicName,spCode:spList[0]?.sp_code});
  if (draft) return draft;

  const exactBySubtopic = KSSR_MATEMATIK_TAHUN_1_LESSONS.find(
    (lesson) =>
      String(lesson?.meta?.subtopic || "").trim().toLowerCase() === targetSub &&
      (!targetTopic || String(lesson?.meta?.topic || "").trim().toLowerCase() === targetTopic)
  );
  if (exactBySubtopic) return exactBySubtopic;

  // Fallback jika nama subtopik tiada padanan tetapi nama topik + SP tunggal sepadan
  const spCodes = spList.map((s) => s.sp_code);
  return (
    KSSR_MATEMATIK_TAHUN_1_LESSONS.find(
      (lesson) =>
        String(lesson?.meta?.subtopic || "").trim().toLowerCase() === targetSub &&
        spCodes.includes(lesson?.meta?.sp_code)
    ) || null
  );
}

/**
 * Mengembalikan senarai Topik -> Subtopik Matematik KSSR Semakan mengikut Tahun.
 * Setiap subtopik mempunyai:
 * - key, year, domain, topic_number, topic_name, subtopic_name
 * - sk_code, sk_title, sp_code, sp_description, sp_list
 * - recommended_widget
 * - curated_lesson (objek pelajaran kurasi jika wujud, atau null)
 */
export function getKssrMathTopicsWithSubtopics(year = "Tahun 1") {
  const entry = officialTaxonomy.find(
    (item) =>
      item.curriculum === "KSSR Semakan" &&
      item.subject === "Matematik" &&
      item.level === year
  );

  if (!entry || !Array.isArray(entry.domains)) {
    return [];
  }

  const topics = [];
  let topicSeq = 0;

  for (const domain of entry.domains) {
    for (const topic of domain.topics || []) {
      topicSeq += 1;
      const topicNumber = Number(topic.topic_number) || topicSeq;
      const subtopics = (topic.subtopics || []).map((st, stIdx) => {
        const spList = Array.isArray(st.standard_learning) ? st.standard_learning : [];
        const primarySp = spList[0] || {
          sk_code: `${topicNumber}.1`,
          sk_title: topic.topic_name,
          sp_code: `${topicNumber}.1.1`,
          title: st.name
        };
        const spDescription =
          spList.length > 1
            ? spList.map((s) => `${s.sp_code}: ${s.title}`).join(" | ")
            : primarySp.title || st.name;

        const curatedLesson = findCuratedLessonMatch(
          year,
          topic.topic_name,
          st.name,
          spList
        );

        const recommendedWidget = resolveWidgetType(
          "Matematik",
          year,
          topic.topic_name,
          st.name,
          primarySp.sp_code,
          spDescription
        );

        return {
          key: buildSubtopicKey(year, topic.topic_name, st.name),
          order: stIdx + 1,
          year,
          curriculum: "KSSR Semakan",
          subject: "Matematik",
          domain: domain.name,
          topic_number: topicNumber,
          topic_name: topic.topic_name,
          subtopic_name: st.name,
          sk_code: primarySp.sk_code || `${topicNumber}.1`,
          sk_title: primarySp.sk_title || topic.topic_name,
          sp_code: primarySp.sp_code || `${topicNumber}.1.1`,
          sp_description: spDescription,
          sp_list: spList,
          recommended_widget: recommendedWidget,
          curated_lesson: curatedLesson
        };
      });

      topics.push({
        topic_number: topicNumber,
        topic_name: topic.topic_name,
        domain: domain.name,
        subtopics
      });
    }
  }

  return topics;
}

/**
 * Mengira statistik liputan subtopik Matematik KSSR bagi sesuatu tahun.
 */
export function getKssrMathCoverageStats(year = "Tahun 1", generatedMap = {}) {
  const topics = getKssrMathTopicsWithSubtopics(year);
  let totalSubtopics = 0;
  let curatedCount = 0;
  let aiReadyCount = 0;

  for (const t of topics) {
    for (const st of t.subtopics) {
      totalSubtopics += 1;
      if (st.curated_lesson) {
        curatedCount += 1;
      } else if (generatedMap[st.key]) {
        aiReadyCount += 1;
      }
    }
  }

  return {
    totalSubtopics,
    curatedCount,
    aiReadyCount,
    missingCount: Math.max(0, totalSubtopics - curatedCount - aiReadyCount)
  };
}
