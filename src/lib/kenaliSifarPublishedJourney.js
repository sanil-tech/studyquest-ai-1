import { reviewedLessonPlaybackManifest, reviewKenaliSifarLesson, readZeroDiagram, ZERO_MISSION_QUESTION, ZERO_MISSION_GUIDE } from "../../base44/shared/kenaliSifarLessonReview.mjs";
import { ZERO_ACCESS_REVIEW, ZERO_BOWL_ACTION_TEXT } from "../../base44/shared/kenaliSifarAccessibleReview.mjs";
import { ZERO_ROUND_SIZE } from "./kenaliSifarJourney.js";
import { KENALI_SIFAR_STORY } from "./kenaliSifarStory.js";
import { reviewKenaliSifarTeroka, reviewedTerokaPlaybackManifest } from "../../base44/shared/kenaliSifarTerokaReview.mjs";

function isApprovedStorybookImage(value) {
  const url = typeof value === "string" ? value.trim() : "";
  if (!url) return true;
  return /^(?:\/assets\/|data:image\/)/.test(url) && /kenali-sifar-storybook/i.test(url)
    || /^data:image\/webp;base64,/i.test(url);
}

const clean = v => typeof v === "string" ? v.trim() : "";
const parse = v => typeof v === "string" ? JSON.parse(v) : v ?? {};
const legacyVersion = "6b0f58757ce65866b848cf77";
const ten = 2 * ZERO_ROUND_SIZE;
// Five direct checks first, then five applications drawn from the same ten-item bank.
const legacyCore = [0, 1, 2, 3, 5];
const legacyBonus = [4, 6, 7, 8, 9];
function pickVisual(q, version, index) {
  if (q.visual?.type === "zero_container") return readZeroDiagram(q.visual);
  const v = q.visual;
  if (version !== legacyVersion || v?.type !== "compare_groups" || v.topCount !== 0 || v.bottomCount !== 0) return v || null;
  // In the old version the generator inserted a redundant empty group in these two questions.
  if (index === 1) return null; // Text already states the problem.
  if (index === 5) return { ...v, singleGroup: true, bottomLabel: "", caption: "" };
  return v;
}
function normalizeKenaliSifarPracticeCategory(value) {
  const key = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (key === "isi" || key === "berisi" || key === "ada_isi" || key === "ada_objek") return "ada_objek";
  if (key === "sifar" || key === "kosong" || key === "tiada_objek") return "sifar";
  return value;
}

export function normalizeKenaliSifarPracticeSeed(seed) {
  if (!seed || typeof seed !== "object" || Array.isArray(seed)) return seed;
  const normalize = rows => Array.isArray(rows) ? rows.map(row => {
    if (!row || typeof row !== "object") return row;
    const category = normalizeKenaliSifarPracticeCategory(row.category);
    return category === row.category ? row : { ...row, category };
  }) : rows;
  return { ...seed, items: normalize(seed.items), targets: normalize(seed.targets) };
}

function readPractice(item, index) {
  const label = clean(item?.label);
  const empty = item?.category === "sifar";
  if (!label || (!empty && item?.category !== "ada_objek")) return null;
  const genericCount = label.match(/\b([1-5])\b|satu\b|dua\b|tiga\b|empat\b|lima\b/i);
  const wordCount = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5 };
  const parsedCount = genericCount ? (Number(genericCount[1]) || wordCount[genericCount[0].toLowerCase()] || 2) : 2;
  const kind = /kotak/i.test(label) ? "kotak" : /mangkuk/i.test(label) ? "mangkuk" : /pinggan/i.test(label) ? "pinggan" : "bakul";
  const emptyItem = /pensel/i.test(label) ? "pensel" : /guli/i.test(label) ? "guli" : /biskut/i.test(label) ? "biskut" : "epal";
  const visual = readZeroDiagram(item.visual);
  if (visual && visual.target === "isi" && empty === (visual.count === 0)) {
    return {id:"published-practice-"+index,title:label,showIllustration:true,...visual};
  }
  // Legacy prose without a typed diagram stays text-only; never invent an object.
  return {id:"published-practice-"+index,title:label,showIllustration:false,container:kind,count:empty?0:parsedCount,item:emptyItem};
}
export function getPublishedKenaliSifarJourney(shell, options = {}) {
  const allowDraft = Boolean(options?.allowDraft);
  if (!shell || !Array.isArray(shell.blocks)) return null;
  if (!allowDraft && !shell.lesson_version_id) return null;
  if (shell.is_fallback === true || shell.ai_provider === "offline-template") return null;
  try {
    const get = type => {
      const found = shell.blocks.filter(b => b.block_type === type);
      if (found.length !== 1) throw new Error("missing or duplicate block " + type);
      return parse(found[0].content ?? found[0].payload);
    };
    const storedStory = get("STORY_HOOK");
    const { concept, example, revision } = reviewKenaliSifarTeroka(get("CONCEPT_CPA"), get("WORKED_EXAMPLE"));
    const {story,objective,practice,recap,quiz,revised,archived} = reviewKenaliSifarLesson({story:storedStory,
      objective:get("LEARNING_OBJECTIVE"),practice:get("INTERACTIVE_PRACTICE"),recap:get("KEY_TAKEAWAY"),quiz:get("KNOWLEDGE_CHECK"),terokaRevision:revision});
    get("MISSION_COMPLETE");
    const accessible = story.zero_access_revision === ZERO_ACCESS_REVIEW;
    const versionId = shell.lesson_version_id || "draft-preview";
    const old = versionId === legacyVersion;
    const openingText = old ? KENALI_SIFAR_STORY.text : clean(story.story_text);
    const openingQuestion = old ? KENALI_SIFAR_STORY.question : clean(story.help_continuation);
    // Reject contradictory custom image URLs or altered opening story so approved illustration always matches.
    if (!old && (!isApprovedStorybookImage(story.image_url) || openingText !== KENALI_SIFAR_STORY.text || openingQuestion !== KENALI_SIFAR_STORY.question)) return null;
    const concepts = [concept.concrete, concept.pictorial, concept.abstract].map(c =>
      ({ title:clean(c?.title), text:clean(c?.explanation), visual:c?.visual || null }));
    if (old) {
      // Approved copy correction for version 2; shared by Studio and the pupil.
      const sentence = "Nombor 0 mewakili konsep sifar atau tiada nilai.";
      if (concepts[2].text.endsWith(sentence)) {
        concepts[2].text = concepts[2].text.slice(0, -sentence.length) + "Sifar bermaksud tiada objek yang dikira.";
      }
    }
    concepts.push({title:revision ? "Cuba dengan bekas lain" : "Contoh",text:clean(example.problem_statement) + (accessible ? " " + ZERO_BOWL_ACTION_TEXT : ""),visual:example.visual||null,
      steps:(example.solution_steps||[]).map(clean).filter(Boolean),
      reasoning:clean(example.correct_reasoning)});
    if (concepts.some(c=>!c.title||!c.text)) return null;
    const practiceCards = (normalizeKenaliSifarPracticeSeed(practice.seed_data)?.items || []).map(readPractice);
    if (!practiceCards.length || practiceCards.some(c=>!c)) return null;
    const summary = (recap.summary_points||[]).map(clean).filter(Boolean);
    const flashcards = (recap.flashcards||[]).map((c,i)=>({title:clean(c.term),prompt:clean(c.prompt) || "Apakah maksud " + clean(c.term) + "?", visual:readZeroDiagram(c.visual),
       answer:clean(c.definition),symbol:clean(recap.poster?.flashcardVisuals?.[i]?.symbol)||clean(c.term)}));
    if (!summary.length || (old ? !flashcards.length : flashcards.length !== 3) || flashcards.some(c=>!c.title||!c.answer)) return null;
    if (!Array.isArray(quiz.questions) || quiz.questions.length !== ten) return null;
    const seenStems = new Set();
    const questions=quiz.questions.map((q,i)=>{
      let prompt=clean(q.stem || q.question), feedback=clean(q.explanation);
      const choices=(q.options||[]).map(clean);
      if (old && i === 8) {
        prompt = "Jika tiada buah di dalam bakul, adakah bilangan buah lebih daripada sifar?";
        feedback = "Tidak. Bakul masih ada, tetapi bilangan buah ialah sifar.";
      }
      if (old && i === 9) {
        prompt = "Dua bekas tidak berisi guli. Berapakah bilangan guli di dalam kedua-dua bekas itu?";
        feedback = "Kita mengira guli, bukan bekas. Tiada guli di dalam kedua-dua bekas: bilangannya sifar.";
      }
      const correct = Number(q.correct_index);
      const stemKey = prompt.toLowerCase().replace(/\s+/g, " ");
      const uniqueChoices = new Set(choices.map(v => v.toLowerCase()));
      if (!prompt || choices.length<2 || choices.some(v=>!v) ||
          (!old && (seenStems.has(stemKey) || uniqueChoices.size !== choices.length || !feedback)) ||
          String(q.correct_index??"").trim()==="" ||
          !Number.isInteger(correct) || correct<0 || correct>=choices.length) throw new Error("bad quiz bank");
      seenStems.add(stemKey);
      return {id:"published-question-"+i,sourceIndex:i,prompt,choices,correct,feedback,
        visual:pickVisual(q,versionId,i),hint:clean(q.hint),tag:clean(q.misconception_tag)};
    });
    return {versionId,accessible,isDraftPreview:allowDraft,sukuAudio:reviewedLessonPlaybackManifest(reviewedTerokaPlaybackManifest(story.suku_audio || null, revision),archived),terokaRevision:revision,objective:clean(objective.i_can_statement),
      opening:{text:openingText,question:revised ? ZERO_MISSION_QUESTION : openingQuestion,guided:revised,guide:revised ? ZERO_MISSION_GUIDE : null},concepts,practiceCards,summary,flashcards,
      coreQuestions: old ? legacyCore.map(i=>questions[i]) : questions.slice(0,ZERO_ROUND_SIZE),
      optionalQuestions: old ? legacyBonus.map(i=>questions[i]) : questions.slice(ZERO_ROUND_SIZE)};
  } catch { return null; }
}