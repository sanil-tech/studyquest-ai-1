import { KENALI_SIFAR_STORY } from "./kenaliSifarStory.js";

const clean = v => typeof v === "string" ? v.trim() : "";
const parse = v => typeof v === "string" ? JSON.parse(v) : v ?? {};
const legacyVersion = "6b0f58757ce65866b848cf77";
const ten = 10;
function pickVisual(q, version, index) {
  const v = q.visual;
  if (version !== legacyVersion || v?.type !== "compare_groups" || v.topCount !== 0 || v.bottomCount !== 0) return v || null;
  // In the old version the generator inserted a redundant empty group in these two questions.
  if (index === 1) return null; // Text already states the problem.
  if (index === 5) return { ...v, singleGroup: true, bottomLabel: "", caption: "" };
  return v;
}
function readPractice(item, index) {
  const label = clean(item?.label);
  const empty = item?.category === "sifar";
  if (!label || (!empty && item?.category !== "ada_objek")) return null;
  // Draw objects only when their kind and count can safely be read from the published label.
  const countMatch = label.match(/\b([1-5])\s*(?:biji\s+|batang\s+)?(epal|biskut|pensel|guli)\b/i);
  const kind = /kotak/i.test(label) ? "kotak" : /mangkuk/i.test(label) ? "mangkuk" : /pinggan/i.test(label) ? "pinggan" : "bakul";
  const emptyItem = /pensel/i.test(label) ? "pensel" : /guli/i.test(label) ? "guli" : "epal";
  return { id: "published-practice-" + index, title: label, container: kind,
    showIllustration: empty || Boolean(countMatch), count: empty ? 0 : Number(countMatch?.[1] || 1),
    item: empty ? emptyItem : (countMatch?.[2]?.toLowerCase() || "objek") };
}
export function getPublishedKenaliSifarJourney(shell) {
  if (!shell?.lesson_version_id || !Array.isArray(shell.blocks)) return null;
  try {
    const get = type => {
      const found = shell.blocks.filter(b => b.block_type === type);
      if (found.length !== 1) throw new Error("missing or duplicate block " + type);
      return parse(found[0].content);
    };
    const story = get("STORY_HOOK"), objective = get("LEARNING_OBJECTIVE");
    const concept = get("CONCEPT_CPA"), example = get("WORKED_EXAMPLE");
    const practice = get("INTERACTIVE_PRACTICE"), recap = get("KEY_TAKEAWAY"), quiz = get("KNOWLEDGE_CHECK");
    get("MISSION_COMPLETE");
    const old = shell.lesson_version_id === legacyVersion;
    const openingText = old ? KENALI_SIFAR_STORY.text : clean(story.story_text);
    const openingQuestion = old ? KENALI_SIFAR_STORY.question : clean(story.help_continuation);
    // This journey is deliberately scoped to the approved Adam/Aina opening and expected answer 0.
    // A changed story needs revalidation rather than silently using a mismatched answer or asset.
    if (!old && (openingText !== KENALI_SIFAR_STORY.text || openingQuestion !== KENALI_SIFAR_STORY.question)) return null;
    const concepts = [concept.concrete, concept.pictorial, concept.abstract].map(c =>
      ({ title:clean(c?.title), text:clean(c?.explanation), visual:c?.visual || null }));
    if (old) {
      // Approved copy correction for version 2; shared by Studio and the pupil.
      const sentence = "Nombor 0 mewakili konsep sifar atau tiada nilai.";
      if (concepts[2].text.endsWith(sentence)) {
        concepts[2].text = concepts[2].text.slice(0, -sentence.length) + "Sifar bermaksud tiada objek yang dikira.";
      }
    }
    concepts.push({title:"Contoh",text:clean(example.problem_statement),visual:example.visual||null,
      steps:(example.solution_steps||[]).map(clean).filter(Boolean),
      reasoning:clean(example.correct_reasoning)});
    if (concepts.some(c=>!c.title||!c.text)) return null;
    const practiceCards = (practice.seed_data?.items || []).map(readPractice);
    if (!practiceCards.length || practiceCards.some(c=>!c)) return null;
    const summary = (recap.summary_points||[]).map(clean).filter(Boolean);
    const flashcards = (recap.flashcards||[]).map((c,i)=>({title:clean(c.term),prompt:"Apakah maksud " + clean(c.term) + "?",
       answer:clean(c.definition),symbol:clean(recap.poster?.flashcardVisuals?.[i]?.symbol)||clean(c.term)}));
    if (!summary.length || !flashcards.length || flashcards.some(c=>!c.title||!c.answer)) return null;
    if (!Array.isArray(quiz.questions) || quiz.questions.length !== ten) return null;
    const questions=quiz.questions.map((q,i)=>{
      const prompt=clean(q.stem || q.question), choices=(q.options||[]).map(clean);
      const correct = Number(q.correct_index);
      if (!prompt || choices.length<2 || choices.some(v=>!v) || String(q.correct_index??"").trim()==="" ||
          !Number.isInteger(correct) || correct<0 || correct>=choices.length) throw new Error("bad quiz bank");
      return {id:"published-question-"+i,prompt,choices,correct,feedback:clean(q.explanation),
        visual:pickVisual(q,shell.lesson_version_id,i),tag:clean(q.misconception_tag)};
    });
    return {versionId:shell.lesson_version_id,objective:clean(objective.i_can_statement),
      opening:{text:openingText,question:openingQuestion},concepts,practiceCards,summary,flashcards,
      coreQuestions:questions.slice(0,3),optionalQuestions:questions.slice(3)};
  } catch { return null; }
}
