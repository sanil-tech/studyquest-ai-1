/**
 * Dynamic AI Image Prompt Generator
 * Membina prompt imej dinamik berstruktur mengikut gaya visual pilihan guru/admin
 * untuk setiap blok pembelajaran KSSR & KSSM.
 */

import {
  extractStoryImagePromptSchema,
  validateStoryImagePromptSchema,
  compileImagePromptFromSchema
} from "@/utils/storyImagePromptSchema";

export const VISUAL_STYLE_PRESETS = [
  {
    id: "watercolor_storybook",
    label: "Cat Air Buku Cerita",
    description: "Ilustrasi cat air buku cerita kanak-kanak Malaysia",
    artStylePrompt:
      "Warm Malaysian children's storybook watercolor and hand-painted illustration, soft ink outlines, inviting sunlight"
  },
  {
    id: "3d_clay_pixar",
    label: "3D Animasi / Clay",
    description: "Gaya animasi 3D lembut mesra kanak-kanak",
    artStylePrompt:
      "Cheerful 3D animated claymation children's educational illustration, tactile matte surfaces, soft studio lighting, rounded expressive forms"
  },
  {
    id: "flat_vector_textbook",
    label: "Vektor Buku Teks",
    description: "Ilustrasi vektor rata moden ala buku teks KSSR",
    artStylePrompt:
      "Clean modern flat vector Malaysian primary school textbook illustration, crisp geometric silhouettes, balanced pastel classroom palette"
  },
  {
    id: "crayon_pastel",
    label: "Krayon & Pensel Warna",
    description: "Lukisan tangan pensel warna & pastel lembut",
    artStylePrompt:
      "Playful hand-drawn colored pencil and soft oil pastel children's classroom artwork on warm textured paper, expressive cheerful strokes"
  },
  {
    id: "papercraft_collage",
    label: "Kraf Kertas Berlapis",
    description: "Diorama kraf potongan kertas 3D",
    artStylePrompt:
      "Layered 3D paper-cut collage and craft cardboard diorama illustration, subtle paper shadows, vibrant tactile educational scene"
  }
];

export function getVisualStylePreset(styleId = "watercolor_storybook") {
  return (
    VISUAL_STYLE_PRESETS.find((preset) => preset.id === styleId) ||
    VISUAL_STYLE_PRESETS[0]
  );
}

export function getPromptSeed(str = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return (Math.abs(hash) % 900000) + 100000;
}

const MALAY_TO_ENGLISH_VISUAL_TOKENS = [
  [/\bguli\b/gi, "glossy glass marbles"],
  [/\bepal\b/gi, "fresh red apples"],
  [/\brambutan\b/gi, "red rambutan fruits"],
  [/\bpensel\b/gi, "colorful wooden pencils"],
  [/\bbola\b/gi, "colorful play balls"],
  [/\bkaripap\b/gi, "golden curry puffs"],
  [/\bkuih\b/gi, "traditional Malaysian kuih"],
  [/\bbiskut\b/gi, "butter biscuits"],
  [/\bpiza\b|\bpizza\b/gi, "sliced round pizza"],
  [/\bkek\b/gi, "sliced birthday cake"],
  [/\blidi\b/gi, "bundled counting sticks"],
  [/\bbakul\s+kosong\b/gi, "completely empty woven rattan basket with zero items inside"],
  [/\bbekas\s+kosong\b/gi, "completely empty clear container with zero items inside"],
  [/\bbakul\b/gi, "woven rattan basket"],
  [/\bbekas\b/gi, "clear classroom container"],
  [/\bbalang\b/gi, "transparent glass jar"],
  [/\bpinggan\b/gi, "ceramic plate"],
  [/\bdulang\b/gi, "wooden serving tray"],
  [/\bkotak\b/gi, "cardboard box"],
  [/\bbeg\s+sekolah\b/gi, "open school backpack"],
  [/\bbatang\s+puluh\b|\brumah\s+puluh\b/gi, "wooden base-ten tens rods"],
  [/\bkubus\s+sa\b|\brumah\s+sa\b/gi, "wooden base-ten unit cubes"],
  [/\bblok\b/gi, "colorful wooden counting blocks"],
  [/\bsyiling\b/gi, "Malaysian sen coins"],
  [/\bwang\b|\bduit\b|\bringgit\b/gi, "Malaysian Ringgit paper notes and coins"],
  [/\bjam\b/gi, "friendly analog wall clock with clear hands"],
  [/\bpecahan\b|\bsetengah\b|\bsuku\b/gi, "equal fraction pie slices"],
  [/\bsifar\b|\bkosong\b|\btiada\b/gi, "zero / empty container"],
  [/\bmerah\b/gi, "red"],
  [/\bkuning\b/gi, "yellow"],
  [/\bbiru\b/gi, "blue"],
  [/\bhijau\b/gi, "green"],
  [/\boren\b/gi, "orange"],
  [/\bungu\b/gi, "purple"],
  [/\bmembanding\w*|\bbanding\w*/gi, "comparing two groups side by side"],
  [/\bsimbol\s+lebih\s+atau\s+kurang\b/gi, "greater-than and less-than comparison"],
  [/\blebih\s+banyak\b/gi, "more objects"],
  [/\blebih\s+sedikit\b/gi, "fewer objects"],
  [/\bbilangan\s+objek\b/gi, "countable objects"],
  [/\bangka\b/gi, "numeral"],
  [/\bsimbol\b/gi, "math symbol"]
];

function translateVisualHintsToEnglish(text = "") {
  let out = String(text || "").trim();
  for (const [pattern, replacement] of MALAY_TO_ENGLISH_VISUAL_TOKENS) {
    out = out.replace(pattern, replacement);
  }
  return out
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function generateDynamicImagePrompt({
  subject = "Matematik",
  grade = "Tahun 1",
  topic = "Nombor hingga 100",
  sceneType = "STORY",
  visualDescription = "",
  storyText = "",
  storyHook = null,
  imagePromptSchema = null,
  visualStyleId = "watercolor_storybook",
  customInstruction = ""
}) {
  const stylePreset = getVisualStylePreset(visualStyleId);
  const cleanCustom = translateVisualHintsToEnglish(customInstruction);

  // Jika skema berstruktur disediakan atau ada teks cerita penuh, bina prompt tepat
  // daripada 4 dimensi terpisah: characters, objects, action, dan environment.
  if (imagePromptSchema) {
    const schemaWithStyle = {
      ...imagePromptSchema,
      visual_style: {
        ...(imagePromptSchema.visual_style || {}),
        art_style: cleanCustom
          ? `${stylePreset.artStylePrompt}, ${cleanCustom}`
          : stylePreset.artStylePrompt
      }
    };
    const { sanitized } = validateStoryImagePromptSchema(schemaWithStyle);
    if (sanitized?.compiled_prompt) return sanitized.compiled_prompt;
  }

  if (storyHook || (storyText && storyText.trim().length > 10)) {
    const hookInput = storyHook || { story_text: storyText, help_continuation: visualDescription };
    const schemaObj = extractStoryImagePromptSchema(hookInput, { subject, grade, topic, sceneType });
    if (schemaObj) {
      const styledSchema = {
        ...schemaObj,
        visual_style: {
          ...(schemaObj.visual_style || {}),
          art_style: cleanCustom
            ? `${stylePreset.artStylePrompt}, ${cleanCustom}`
            : stylePreset.artStylePrompt
        }
      };
      const compiled = compileImagePromptFromSchema(styledSchema);
      if (compiled) return compiled;
    }
  }

  const fullContextText = `${storyText} ${visualDescription} ${topic}`.toLowerCase();
  let specificSceneDesc = "";

  if (fullContextText.includes("roti") || fullContextText.includes("donut") || fullContextText.includes("donat") || fullContextText.includes("talam") || fullContextText.includes("kak siti") || fullContextText.includes("bakery")) {
    specificSceneDesc = "in a warm cozy bakery shop helping Kak Siti. Showing two serving trays on a wooden counter, one tray full of delicious chocolate donuts and another tray with only a few strawberry donuts";
  } else if (fullContextText.includes("epal") || fullContextText.includes("buah") || fullContextText.includes("bakul") || fullContextText.includes("pak cik abu") || fullContextText.includes("kedai buah")) {
    specificSceneDesc = "helping Pak Cik Abu at a vibrant Malaysian fruit stall. 3 large woven baskets filled with 10 shiny red apples each, and 5 red apples on a wooden table";
  } else if (fullContextText.includes("sifar") || fullContextText.includes("tiada objek") || fullContextText.includes("kosong") || fullContextText.includes("zero")) {
    specificSceneDesc = "standing in a bright classroom looking curiously at a clean empty plate and empty bowl with zero objects inside";
  } else if (fullContextText.includes("banyak") || fullContextText.includes("sedikit") || fullContextText.includes("banding") || fullContextText.includes("kuantiti")) {
    specificSceneDesc = "comparing two sets of colorful wooden toys on a table, one side with many toys and the other side with very few toys";
  } else if (fullContextText.includes("belon") || fullContextText.includes("pesta") || fullContextText.includes("karnival")) {
    specificSceneDesc = "at a cheerful school carnival holding bunches of bright red, blue and yellow balloons";
  } else if (fullContextText.includes("wang") || fullContextText.includes("duit") || fullContextText.includes("ringgit") || fullContextText.includes("sen")) {
    specificSceneDesc = "at a shop counter holding colorful Malaysian Ringgit coins and paper notes";
  } else if (fullContextText.includes("jam") || fullContextText.includes("waktu") || fullContextText.includes("masa") || fullContextText.includes("clock")) {
    specificSceneDesc = "standing next to a large friendly analog wall clock showing time clearly with big hour and minute hands";
  } else if (fullContextText.includes("bentuk") || fullContextText.includes("kubus") || fullContextText.includes("blok") || fullContextText.includes("sfera")) {
    specificSceneDesc = "building a toy castle with colorful 3D geometric wooden blocks like cubes, cylinders, and pyramids";
  } else if (fullContextText.includes("pecahan") || fullContextText.includes("pizza") || fullContextText.includes("kek") || fullContextText.includes("wafel")) {
    specificSceneDesc = "in a cozy kitchen slicing a delicious round pizza into 4 equal quarter slices on a plate";
  } else if (fullContextText.includes("siram") || fullContextText.includes("pokok") || fullContextText.includes("bunga") || fullContextText.includes("taman")) {
    specificSceneDesc = "in a lush green school garden watering colorful potted flowers and counting flower pots";
  } else if (fullContextText.includes("pensel") || fullContextText.includes("alat tulis") || fullContextText.includes("buku") || fullContextText.includes("pembaris")) {
    specificSceneDesc = "at a bright school desk organizing colorful pencils, erasers, and storybooks into pencil cases";
  } else if (fullContextText.includes("tambah") || fullContextText.includes("jumlah") || fullContextText.includes("gabung")) {
    specificSceneDesc = "combining two baskets of bright red apples together on a wooden table to count the total sum";
  } else if (fullContextText.includes("tolak") || fullContextText.includes("baki") || fullContextText.includes("asing")) {
    specificSceneDesc = "taking away 3 cupcakes from a box of 10 on a kitchen table to see how many remain";
  } else if (fullContextText.includes("susun") || fullContextText.includes("tertib") || fullContextText.includes("pola")) {
    specificSceneDesc = "arranging bright numbered wooden blocks in order on a colorful classroom table";
  } else if (visualDescription && visualDescription.length > 10) {
    specificSceneDesc = translateVisualHintsToEnglish(visualDescription);
  } else {
    specificSceneDesc = `participating in a fun learning adventure about ${translateVisualHintsToEnglish(topic)} in a colorful Malaysian primary school setting`;
  }

  const extra = cleanCustom ? ` Additional visual direction: ${cleanCustom}.` : "";
  const rawPrompt = `${stylePreset.artStylePrompt} of ${specificSceneDesc}.${extra} Bright vivid colors, warm lighting, high detail, no text, numbers, labels, or watermarks inside the image.`;
  return rawPrompt.replace(/[^\x20-\x7E]/g, "").replace(/[\{\}\[\]\<\>]/g, "").trim();
}

/**
 * Membina prompt khusus mengikut blok/kad (CPA, Contoh, Poster, Kad Imbas, Kuiz, Objektif, Latihan)
 * berdasarkan entiti & kata kunci sebenar yang diekstrak oleh Visual Diagnostics + gaya visual pilihan.
 */
export function buildStyledBlockImagePrompt({
  cardType = "STORY_HOOK",
  cardLabel = "",
  diagnostics = null,
  sourceText = "",
  visualStyleId = "watercolor_storybook",
  customInstruction = "",
  storyHook = null,
  metadata = {}
}) {
  const subject = metadata?.subject || "Matematik";
  const grade = metadata?.grade || "Tahun 1";
  const topic = metadata?.subtopic || metadata?.topic || "Konsep Pembelajaran KSSR";

  if (cardType === "STORY_HOOK" && storyHook) {
    return generateDynamicImagePrompt({
      subject,
      grade,
      topic,
      sceneType: "STORY",
      storyHook,
      imagePromptSchema: storyHook?.image_prompt_schema || null,
      visualStyleId,
      customInstruction
    });
  }

  const stylePreset = getVisualStylePreset(visualStyleId);
  const keywords = Array.isArray(diagnostics?.keywords) ? diagnostics.keywords : [];
  const entities = Array.isArray(diagnostics?.entities) ? diagnostics.entities : [];
  const visualElements = Array.isArray(diagnostics?.visualElements) ? diagnostics.visualElements : [];

  const entityLines = [...entities, ...visualElements]
    .map((item) => `${item.label}: ${translateVisualHintsToEnglish(item.value)}`)
    .filter(Boolean)
    .slice(0, 6);

  const keywordHint = translateVisualHintsToEnglish(keywords.slice(0, 8).join(", "));
  const contextHint = translateVisualHintsToEnglish(sourceText).slice(0, 260);
  const customHint = translateVisualHintsToEnglish(customInstruction);

  const roleDescriptorMap = {
    LEARNING_OBJECTIVE: "inspirational Malaysian primary classroom learning goal scene",
    CONCEPT_CPA_CONCRETE: "hands-on concrete math manipulatives scene on a wooden classroom table",
    CONCEPT_CPA_PICTORIAL: "clear side-by-side pictorial math comparison scene",
    CONCEPT_CPA_ABSTRACT: "friendly symbolic math concept visual illustration",
    WORKED_EXAMPLE: "guided step-by-step classroom problem-solving scene",
    INTERACTIVE_PRACTICE: "playful hands-on educational activity scene on a desk",
    KEY_TAKEAWAY_POSTER: "cheerful summary visual banner summarizing the core lesson concept",
    KEY_TAKEAWAY_FLASHCARD: "focused kid-friendly square educational flashcard illustration showing one clear concept",
    KNOWLEDGE_CHECK_QUESTION: "clear visual puzzle scene illustrating the math question scenario",
    MISSION_COMPLETE: "joyful Malaysian primary school celebration badge and trophy scene"
  };

  const sceneFocus = roleDescriptorMap[cardType] || "Malaysian primary school educational scene";
  const aspectHint = cardType === "KEY_TAKEAWAY_FLASHCARD" ? "4:3 centered composition" : "16:9 wide composition";

  return [
    `${stylePreset.artStylePrompt}, ${aspectHint}.`,
    `Subject & Context: ${sceneFocus} for ${grade} ${subject} (${translateVisualHintsToEnglish(topic)}).`,
    cardLabel ? `Card Focus: ${translateVisualHintsToEnglish(cardLabel)}.` : "",
    entityLines.length > 0 ? `Exact Elements & Quantities: ${entityLines.join("; ")}.` : "",
    keywordHint ? `Key Objects & Concepts: ${keywordHint}.` : "",
    contextHint ? `Scenario Reference: ${contextHint}.` : "",
    customHint ? `Custom Style & Scene Request: ${customHint}.` : "",
    cardType === "CONCEPT_CPA_ABSTRACT" || cardType === "KEY_TAKEAWAY_FLASHCARD"
      ? "Kid-friendly educational diagram style on a clean light background, clear countable objects and simple math symbols if needed, no cluttered sentences or watermarks."
      : "Kid-friendly, warm Malaysian school setting, clear countable objects, no cluttered text or watermarks inside the image."
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/[\{\}\[\]\<\>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export default generateDynamicImagePrompt;
