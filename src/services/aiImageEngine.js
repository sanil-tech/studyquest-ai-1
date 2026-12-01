import { base44 } from "@/api/base44Client";
import {
  generateDynamicImagePrompt,
  buildStyledBlockImagePrompt
} from "@/utils/generateDynamicImagePrompt";
import { extractStoryImagePromptSchema } from "@/utils/storyImagePromptSchema";

/**
 * Static fallback asset mapper by topic domain and story scene context
 */
export function getStaticFallbackImage(topic = "", storyText = "") {
  const combinedText = `${topic} ${storyText}`.toLowerCase();

  if (combinedText.includes("roti") || combinedText.includes("donut") || combinedText.includes("talam") || combinedText.includes("kak siti") || combinedText.includes("bakery")) {
    return "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800&auto=format&fit=crop&q=80"; // Bakery / Donuts
  }
  if (combinedText.includes("epal") || combinedText.includes("buah") || combinedText.includes("bakul") || combinedText.includes("pak cik abu") || combinedText.includes("kedai buah")) {
    return "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=800&auto=format&fit=crop&q=80"; // Apples / Fruit Shop
  }
  if (combinedText.includes("belon") || combinedText.includes("pesta") || combinedText.includes("karnival")) {
    return "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&auto=format&fit=crop&q=80"; // Balloons
  }
  if (combinedText.includes("pensel") || combinedText.includes("alat tulis") || combinedText.includes("pembaris") || combinedText.includes("sekolah")) {
    return "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&auto=format&fit=crop&q=80"; // Pencils / Stationery
  }
  if (combinedText.includes("wang") || combinedText.includes("duit") || combinedText.includes("ringgit") || combinedText.includes("sen") || combinedText.includes("syiling")) {
    return "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=80"; // Money / Coins
  }
  if (combinedText.includes("jam") || combinedText.includes("waktu") || combinedText.includes("masa") || combinedText.includes("clock")) {
    return "https://images.unsplash.com/photo-1508962914676-134849a727f0?w=800&auto=format&fit=crop&q=80"; // Clock / Time
  }
  if (combinedText.includes("bentuk") || combinedText.includes("geometri") || combinedText.includes("shape") || combinedText.includes("kubus") || combinedText.includes("sfera")) {
    return "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80"; // Shapes / Geometry
  }
  if (combinedText.includes("pecahan") || combinedText.includes("fraction") || combinedText.includes("pizza")) {
    return "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80"; // Pizza / Fraction
  }
  if (combinedText.includes("pokok") || combinedText.includes("bunga") || combinedText.includes("siram") || combinedText.includes("taman")) {
    return "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&auto=format&fit=crop&q=80"; // Garden / Plants
  }
  if (combinedText.includes("sains") || combinedText.includes("pernafasan") || combinedText.includes("organ") || combinedText.includes("lab")) {
    return "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80"; // Science Lab
  }
  if (combinedText.includes("bahasa") || combinedText.includes("words") || combinedText.includes("tatabahasa") || combinedText.includes("buku")) {
    return "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80"; // Books / Reading
  }
  // Generic primary math / learning fallback
  return "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&auto=format&fit=crop&q=80";
}

async function invokeImageGenerationPipeline({
  prompt,
  subject = "Matematik",
  topic = "Nombor hingga 100",
  structuredSchema = null,
  visualStyleId = "watercolor_storybook",
  blockType = "STORY_HOOK",
  aspectRatio = "16:9",
  sourceText = "",
  cardLabel = "",
  customInstruction = ""
}) {
  let serverErrorMessage = "";

  // 1. Cuba titik akhir pelayan StudyQuest (/api/generate-block-image) terlebih dahulu
  try {
    const res = await fetch("/api/generate-block-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        subject,
        topic,
        visualStyleId,
        blockType,
        aspectRatio,
        sourceText,
        cardLabel,
        customInstruction
      })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.url) {
      return { url: data.url, model: data.model || "", isFallback: false };
    }
    if (data?.error) {
      serverErrorMessage = data.error;
    }
  } catch (err) {
    console.warn("/api/generate-block-image unavailable:", err);
  }

  // 2. Cuba integrasi base44 Core GenerateImage (jika disambungkan)
  try {
    const generateFn =
      base44?.integrations?.Core?.GenerateImage || base44?.integrations?.Core?.generateImage;
    if (generateFn) {
      const res = await generateFn({
        prompt,
        ...(structuredSchema ? { image_prompt_schema: structuredSchema } : {})
      });
      if (res?.url || res?.image_url) {
        return { url: res.url || res.image_url, isFallback: false };
      }
    }
  } catch (err) {
    console.warn("base44.integrations.Core.GenerateImage failed:", err);
  }

  // 3. Cuba fungsi backend base44 generateAIImage (jika disambungkan)
  try {
    if (base44?.functions?.invoke) {
      const res = await base44.functions.invoke("generateAIImage", {
        prompt,
        subject,
        topic,
        visual_style: visualStyleId,
        block_type: blockType,
        ...(structuredSchema ? { image_prompt_schema: structuredSchema } : {})
      });
      if (res?.data?.url || res?.data?.image_url) {
        return { url: res.data.url || res.data.image_url, isFallback: false };
      }
    }
  } catch (err) {
    console.warn("base44.functions.invoke('generateAIImage') failed:", err);
  }

  return { url: "", error: serverErrorMessage };
}

/**
 * Dynamic AI Image Generation Service for StudyQuest Scenes
 */
export async function generateSceneImage({
  subject = "Matematik",
  grade = "Tahun 1",
  topic = "Nombor hingga 100",
  sceneType = "STORY",
  visualDescription = "",
  storyHook = null,
  imagePromptSchema = null,
  visualStyleId = "watercolor_storybook",
  customInstruction = ""
}) {
  const structuredSchema =
    imagePromptSchema ||
    (storyHook
      ? extractStoryImagePromptSchema(storyHook, { subject, grade, topic, sceneType })
      : null);

  const prompt = generateDynamicImagePrompt({
    subject,
    grade,
    topic,
    sceneType,
    visualDescription,
    storyHook,
    imagePromptSchema: structuredSchema,
    visualStyleId,
    customInstruction
  });

  const generated = await invokeImageGenerationPipeline({
    prompt,
    subject,
    topic,
    structuredSchema,
    visualStyleId,
    blockType: "STORY_HOOK"
  });

  if (generated?.url) return generated.url;

  return getStaticFallbackImage(topic, storyHook?.story_text || visualDescription);
}

/**
 * Penjanaan semula imej AI khusus untuk mana-mana blok atau kad dalam Visual Diagnostics,
 * dengan sokongan gaya visual pilihan + arahan gaya tambahan.
 * Tidak memaparkan foto stok rawak jika pelayan AI gagal — ralat jelas dipulangkan kepada pengguna.
 */
export async function generateBlockCustomImage({
  cardType = "STORY_HOOK",
  cardLabel = "",
  diagnostics = null,
  sourceText = "",
  visualStyleId = "watercolor_storybook",
  customInstruction = "",
  promptOverride = "",
  storyHook = null,
  metadata = {}
}) {
  const subject = metadata?.subject || "Matematik";
  const topic = metadata?.subtopic || metadata?.topic || "Konsep Pembelajaran KSSR";

  const structuredSchema =
    cardType === "STORY_HOOK" && storyHook
      ? storyHook?.image_prompt_schema ||
        extractStoryImagePromptSchema(storyHook, {
          subject,
          grade: metadata?.grade || "Tahun 1",
          topic,
          sceneType: "STORY"
        })
      : null;

  const prompt =
    (promptOverride && promptOverride.trim()) ||
    buildStyledBlockImagePrompt({
      cardType,
      cardLabel,
      diagnostics,
      sourceText,
      visualStyleId,
      customInstruction,
      storyHook,
      metadata
    });

  const aspectRatio =
    cardType === "MISSION_COMPLETE" || cardType === "KEY_TAKEAWAY_FLASHCARD" ? "4:3" : "16:9";

  const generated = await invokeImageGenerationPipeline({
    prompt,
    subject,
    topic,
    structuredSchema,
    visualStyleId,
    blockType: cardType,
    aspectRatio,
    sourceText,
    cardLabel,
    customInstruction
  });

  if (generated?.url) {
    return {
      url: generated.url,
      prompt,
      visualStyleId,
      isFallback: false
    };
  }

  throw new Error(
    generated?.error ||
      "Penjana imej AI belum tersedia. Pastikan sambungan pelayan dan kunci API imej aktif."
  );
}

export default generateSceneImage;
