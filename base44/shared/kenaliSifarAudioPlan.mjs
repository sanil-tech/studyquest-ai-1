import { reviewKenaliSifarLesson, ZERO_MISSION_GUIDE, ZERO_MISSION_QUESTION } from "./kenaliSifarLessonReview.mjs";

import { ZERO_ACCESS_REVIEW, ZERO_BOWL_ACTION_TEXT, zeroQuizHint } from "./kenaliSifarAccessibleReview.mjs";
import { reviewKenaliSifarTeroka } from "./kenaliSifarTerokaReview.mjs";

export const ZERO_AUDIO_LESSON_ID = "6b0f56ff80badfbfdf2a8fbf";
export const ZERO_AUDIO_PROFILE = "suku-leda-ms-my-v1";
export const ZERO_AUDIO_STATIC = ["mission","mission-result","practice","practice-number"];
export const ZERO_AUDIO_FIXED = [
  "mission-retry","practice-feedback-empty","practice-feedback-full","practice-feedback-retry",
  "worked-guli-1","worked-guli-2","worked-guli-3","worked-pencil-1","worked-pencil-2","worked-pencil-3",
  "quiz-feedback-correct","quiz-feedback-retry",
];
export const ZERO_AUDIO_BLOCK = "STORY_HOOK";
export const ZERO_WELCOME_CLIP = "mission-welcome";
export const ZERO_WELCOME_TITLE = "Sedia untuk misi pertama?";
export const ZERO_WELCOME_CUE = "Jom ikut Suku Penyu ke beranda dan kenali maksud sifar.";
export const ZERO_CORE_INTRO_CLIP = "core-round-intro";
export const ZERO_CORE_INTRO_TEXT = "Jom jawab lima soalan. Ini latihan, bukan ujian.";
export const ZERO_BASKET_REVEAL_CLIP = "basket-reveal-answer";
export const ZERO_BASKET_REVEAL_TEXT = "Tiada epal dalam bakul Adam. Bilangannya sifar.";
export const ZERO_PENCIL_COMPLETE_CLIP = "pencil-box-complete";
export const ZERO_PENCIL_COMPLETE_TEXT = "Kotak masih ada. Tiada pensel di dalamnya. Itulah sifar.";

export function audioBlockPayload(block) {
  try {
    const raw = block?.payload ?? block?.content;
    return (typeof raw === "string" ? JSON.parse(raw) : raw) ?? {};
  } catch { return {}; }
}

function clean(text) {
  return typeof text === "string" ? text.replace(/\{student_name\}/gi, "adik").replace(/\s+/g, " ").trim() : "";
}

export function zeroVersionScripts(blocks) {
  const get = type => audioBlockPayload(blocks.find(b => b.block_type === type));
  const { concept, example: worked, revision } = reviewKenaliSifarTeroka(get("CONCEPT_CPA"), get("WORKED_EXAMPLE"));
  const {story,recap,quiz,revised} = reviewKenaliSifarLesson({story:get("STORY_HOOK"),practice:get("INTERACTIVE_PRACTICE"),recap:get("KEY_TAKEAWAY"),quiz:get("KNOWLEDGE_CHECK"),terokaRevision:revision});
  const accessible = story.zero_access_revision === ZERO_ACCESS_REVIEW;
  /** @type {Record<string, string>} */
  const parts = {
    "concept-0": clean(concept.concrete?.explanation),
    "concept-1": clean(concept.pictorial?.explanation),
    "concept-2": clean(concept.abstract?.explanation),
    "concept-3": clean(worked.problem_statement) + (accessible ? " " + ZERO_BOWL_ACTION_TEXT : ""),
    recap: Array.isArray(recap.summary_points) ? recap.summary_points.map(clean).filter(Boolean).join(" ") : "",
  };
  if (revision) {
    parts[ZERO_PENCIL_COMPLETE_CLIP] = "Sifar batang pensel dalam kotak. " + ZERO_PENCIL_COMPLETE_TEXT;
    parts[ZERO_BASKET_REVEAL_CLIP] = ZERO_BASKET_REVEAL_TEXT;
    parts[ZERO_CORE_INTRO_CLIP] = ZERO_CORE_INTRO_TEXT;
    parts[ZERO_WELCOME_CLIP] = ZERO_WELCOME_TITLE + " " + ZERO_WELCOME_CUE;
  }
  if (revised) parts["mission-r2"] = clean("Hai, adik! " + ZERO_MISSION_GUIDE + " " + story.story_text + " " + ZERO_MISSION_QUESTION);
  if (Array.isArray(worked.solution_steps)) {
    worked.solution_steps.forEach((step, index) => {
      const spoken = clean(step).replace(/^\s*(?:langkah\s*\d+\s*[.:)-]?|\d+[.)])\s*/i, "").trim();
      if (spoken) parts["worked-step-" + (index + 1)] = spoken;
    });
  }
  if (!Array.isArray(quiz.questions) || quiz.questions.length !== 10 ||
      !Array.isArray(recap.flashcards) || recap.flashcards.length !== 3) return null;
  recap.flashcards.forEach((row, index) => {
    const term = clean(row?.term), definition = clean(row?.definition);
    parts["flash-" + index + "-front"] = clean(row?.prompt) || (term ? "Apakah maksud " + term + "?" : "");
    parts["flash-" + index + "-back"] = definition;
  });
  quiz.questions.forEach((q, index) => {
    const prompt = clean(q?.stem || q?.question);
    const options = Array.isArray(q?.options) ? q.options.map(clean) : [];
    const spoken = /(?:menyebut|sebutan|disebut)/i.test(prompt) && /\b(?:angka|nombor)\s+0\b/i.test(prompt)
      ? "Lihat angka dalam soalan. Bagaimanakah kita menyebut nombor ini?" : prompt;
    if (accessible) parts["quiz-" + index + "-hint"] = clean(zeroQuizHint(q));
    parts["quiz-" + index + "-feedback"] = clean(q?.explanation) ? "Bagus! " + clean(q.explanation) : "";
    parts["quiz-" + index] = !spoken || options.length < 2 || options.some(v => !v) ? "" :
      (spoken + (/[.!?]$/.test(spoken) ? " " : ". ") + "Pilihan jawapan. " +
        options.map(v => v.replace(/[.!?]$/, "")).join(". ") + ".");
  });
  for (const [key, value] of Object.entries(parts)) {
    if (!value || value.length > 700) return null;
    parts[key] = value.replace(/\b0\b/g, "sifar");
  }
  return parts;
}

export async function zeroAudioPlan(blocks) {
  const sources = zeroVersionScripts(blocks);
  if (!sources) return null;
  // Fixed scripts are immutable within the profile. Bump the profile if the character or fixed copy changes.
  const inputs = [...ZERO_AUDIO_FIXED.map(id => [id, id]), ...Object.entries(sources)];
  const entries = await Promise.all(inputs.map(async ([id, script]) => {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ZERO_AUDIO_PROFILE + "|" + id + "|" + script));
    return [id, Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,"0")).join("")];
  }));
  return Object.fromEntries(entries);
}

export function validZeroAudioAsset(entry, hash, appId) {
  if (!hash || entry?.hash !== hash || entry?.voice !== "leda" || typeof entry?.url !== "string") return false;
  try {
    const url = new URL(entry.url);
    if (url.protocol !== "https:") return false;
    if (url.hostname === "media.base44.com") {
      return url.pathname.startsWith("/files/public/" + appId + "/");
    }
    if (url.hostname === "base44.app") {
      return url.pathname.startsWith("/api/apps/" + appId + "/files/mp/public/" + appId + "/") ||
        url.pathname.startsWith("/files/public/" + appId + "/");
    }
    return false;
  } catch { return false; }
}

export function readZeroAudioManifest(blocks) {
  return audioBlockPayload(blocks.find(b => b.block_type === ZERO_AUDIO_BLOCK)).suku_audio ?? {};
}