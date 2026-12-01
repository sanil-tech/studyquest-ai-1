// Avatar Evolution & Real-Life RPG Companion System for StudyQuest
// Each school subject has an illustrated RPG guardian companion that grows through 10 stages based on XP
// and derives real-life RPG attributes (INT, DEX, VIT, WIS) from authentic student study activity.

import numerixImg from "@/assets/images/rpg_mascot_numerix_owl_1796126330314.jpg";
import lexisImg from "@/assets/images/rpg_mascot_lexis_fox_1796126329001.jpg";
import sparkyImg from "@/assets/images/rpg_mascot_sparky_mouse_1796126330030.jpg";
import shelldonImg from "@/assets/images/rpg_mascot_shelldon_turtle_1796126331012.jpg";
import skylerImg from "@/assets/images/rpg_mascot_skyler_eagle_1796126330859.jpg";
import rimauImg from "@/assets/images/rpg_mascot_rimau_tiger_1796126331413.jpg";

// === Unified 10-Stage Evolution System ===
// Bayi (1-3) → Pelajar (4-6) → Master (7-9) → Lagenda (10)

const STAGE_DEFS = [
  { stage: 1, name: "Telur Misteri", xpRequired: 0, emoji: "🥚", tier: "bayi", animation: "bounce" },
  { stage: 2, name: "Baru Menetas", xpRequired: 120, emoji: "🐣", tier: "bayi", animation: "bounce" },
  { stage: 3, name: "Perantis Rimba", xpRequired: 350, emoji: "🐾", tier: "bayi", animation: "wiggle" },
  { stage: 4, name: "Penjelajah", xpRequired: 700, emoji: "✨", tier: "pelajar", animation: "float" },
  { stage: 5, name: "Pelajar Rajin", xpRequired: 1200, emoji: "📚", tier: "pelajar", animation: "pulse" },
  { stage: 6, name: "Pakar Muda", xpRequired: 2000, emoji: "🌟", tier: "pelajar", animation: "swing" },
  { stage: 7, name: "Sarjana", xpRequired: 3000, emoji: "🔮", tier: "master", animation: "pulse" },
  { stage: 8, name: "Master Ilmu", xpRequired: 4500, emoji: "💫", tier: "master", animation: "wiggle" },
  { stage: 9, name: "Profesor Agung", xpRequired: 6500, emoji: "🎓", tier: "master", animation: "pulse" },
  { stage: 10, name: "Raja Penjaga", xpRequired: 9000, emoji: "👑", tier: "lagenda", animation: "pulse" },
];

const STAGE_DESCS = [
  "Telur penjaga {c} menyimpan potensi {s} di {h}.",
  "{c} menetas! {t} mula bersinar dengan tenaga ilmu.",
  "{c} melangkah sebagai perantis {s} yang berdisiplin.",
  "{c} meneroka dunia {s} bersama peralatan penjelajah!",
  "{c} menguasai kemahiran asas {s} dengan mantap.",
  "{c} membuktikan kepakaran baharu dalam arena {s}!",
  "{c} diiktiraf sebagai sarjana bijak di Hutan Ilmu.",
  "{c} mencapai penguasaan tinggi dalam cabang {s}!",
  "{c} membimbing penjelajah muda dengan hikmah {s}.",
  "{c} dinobatkan sebagai Raja Penjaga {s} Hutan Ilmu!",
];

const buildStages = (creature, subject, habitat, trait) =>
  STAGE_DEFS.map((def, i) => ({
    ...def,
    description: STAGE_DESCS[i]
      .replace(/{c}/g, creature)
      .replace(/{s}/g, subject)
      .replace(/{h}/g, habitat)
      .replace(/{t}/g, trait),
  }));

export const STAGE_TIERS = {
  bayi: {
    label: "Perantis",
    color: "text-[#4C6058]",
    bg: "bg-[#F7F8F4]",
    border: "border-[#DEE3D8]",
    ring: "ring-[#D4E2DA]",
  },
  pelajar: {
    label: "Penjelajah",
    color: "text-[#133E30]",
    bg: "bg-[#EDF4F0]",
    border: "border-[#BFD7CA]",
    ring: "ring-[#8BB5A2]",
  },
  master: {
    label: "Sarjana",
    color: "text-[#0F5132]",
    bg: "bg-[#E6F4EC]",
    border: "border-[#99CBB4]",
    ring: "ring-[#133E30]",
  },
  lagenda: {
    label: "Lagenda",
    color: "text-[#92400E]",
    bg: "bg-[#FEF6E7]",
    border: "border-[#F5D08A]",
    ring: "ring-[#F59E0B]",
  },
};

export const CREATURES = [
  {
    id: "mat",
    name: "Numerix",
    title: "Penjaga Nombor Arkana",
    rpgClass: "Sarjana Arkana",
    primaryStat: "INT",
    statBonusLabel: "+4 INT (Kebijaksanaan)",
    subject: "Matematik",
    subjectIcon: "📐",
    emoji: "🦉",
    accentHex: "#133E30",
    glowRgba: "rgba(19, 62, 48, 0.42)",
    bgGradient: "from-[#EDF4F0] to-[#F7F8F4]",
    borderColor: "border-[#B9D3C5]",
    textColor: "text-[#133E30]",
    imageUrl: numerixImg,
    description: "Burung hantu cendekiawan dengan kompas emas dan jubah zamrud. Setiap latihan nombor mempertajamkan kuasa arkana logiknya.",
    stages: buildStages("Numerix", "matematik", "menara astrolab", "Bulu zamrud keemasan"),
  },
  {
    id: "lex",
    name: "Lexis",
    title: "Pengembara Kata Rimba",
    rpgClass: "Pengembara Kata",
    primaryStat: "DEX",
    statBonusLabel: "+4 DEX (Ketepatan)",
    subject: "Bahasa Inggeris",
    subjectIcon: "📖",
    emoji: "🦊",
    accentHex: "#B45309",
    glowRgba: "rgba(217, 119, 6, 0.42)",
    bgGradient: "from-[#FEF6E7] to-[#F7F8F4]",
    borderColor: "border-[#E9D19B]",
    textColor: "text-[#92400E]",
    imageUrl: lexisImg,
    description: "Rubah lincah berselendang pengembara dengan gulungan kata purba. Kepantasan dan ketepatannya meningkat pada setiap bacaan.",
    stages: buildStages("Lexis", "bahasa Inggeris", "perpustakaan rimba", "Telinga peka"),
  },
  {
    id: "atom",
    name: "Sparky",
    title: "Alkemis Sains Rimba",
    rpgClass: "Alkemis Rimba",
    primaryStat: "INT",
    statBonusLabel: "+4 INT (Kebijaksanaan)",
    subject: "Sains",
    subjectIcon: "🔬",
    emoji: "🐭",
    accentHex: "#0F766E",
    glowRgba: "rgba(15, 118, 110, 0.42)",
    bgGradient: "from-[#E8F5F3] to-[#F7F8F4]",
    borderColor: "border-[#B2D8D2]",
    textColor: "text-[#115E59]",
    imageUrl: sparkyImg,
    description: "Tikus makmal bergogel tembaga yang mencipta ramuan cahaya botani. Setiap eksperimen membuka penemuan sains baharu.",
    stages: buildStages("Sparky", "sains", "makmal botani", "Gogel alkemis"),
  },
  {
    id: "krono",
    name: "Shelldon",
    title: "Penjaga Kronikel Zaman",
    rpgClass: "Penjaga Masa",
    primaryStat: "VIT",
    statBonusLabel: "+4 VIT (Disiplin)",
    subject: "Sejarah",
    subjectIcon: "🏛️",
    emoji: "🐢",
    accentHex: "#92400E",
    glowRgba: "rgba(180, 83, 9, 0.4)",
    bgGradient: "from-[#F5F1E6] to-[#F7F8F4]",
    borderColor: "border-[#DDD1B3]",
    textColor: "text-[#78350F]",
    imageUrl: shelldonImg,
    description: "Penyu kuno bercengkerang ukiran emas yang memelihara ketekunan masa. Konsistensi belajar harian menguatkan perisainya.",
    stages: buildStages("Shelldon", "sejarah", "kuil kronikel purba", "Cengkerang berukir emas"),
  },
  {
    id: "atlas",
    name: "Skyler",
    title: "Peninjau Langit & Peta",
    rpgClass: "Peninjau Langit",
    primaryStat: "DEX",
    statBonusLabel: "+4 DEX (Ketepatan)",
    subject: "Geografi",
    subjectIcon: "🌍",
    emoji: "🦅",
    accentHex: "#1D4ED8",
    glowRgba: "rgba(37, 99, 235, 0.36)",
    bgGradient: "from-[#EDF3FA] to-[#F7F8F4]",
    borderColor: "border-[#BFD2EA]",
    textColor: "text-[#1E3A8A]",
    imageUrl: skylerImg,
    description: "Helang peninjau berperisai kulit dengan kompas langit. Pandangannya yang tajam memetakan seluruh benua ilmu.",
    stages: buildStages("Skyler", "geografi", "puncak banjaran tinggi", "Sayap perisai langit"),
  },
  {
    id: "sastera",
    name: "Rimau",
    title: "Kesatria Bahasa & Sastera",
    rpgClass: "Kesatria Harimau",
    primaryStat: "WIS",
    statBonusLabel: "+4 WIS (Hikmah)",
    subject: "Bahasa Melayu",
    subjectIcon: "🇲🇾",
    emoji: "🐯",
    accentHex: "#133E30",
    glowRgba: "rgba(245, 158, 11, 0.45)",
    bgGradient: "from-[#EDF4F0] to-[#FEF8EB]",
    borderColor: "border-[#C5D8CE]",
    textColor: "text-[#10261F]",
    imageUrl: rimauImg,
    description: "Harimau bangsawan berkerongsang songket emas yang memartabatkan warisan bahasa. Setiap karangan dan kuiz menyalakan hikmahnya.",
    stages: buildStages("Rimau", "bahasa Melayu", "balai sastera emas", "Belang kesatria diraja"),
  },
];

// Shop Items — RPG accessories students can buy with Syiling Emas and equip
export const AVATAR_ITEMS = [
  { id: "hat_grad", slot: "hat", name: "Topi Graduasi", emoji: "🎓", price: 50, description: "Untuk makhluk yang bijak!" },
  { id: "hat_crown", slot: "hat", name: "Mahkota Diraja", emoji: "👑", price: 100, description: "Lambang keagungan!" },
  { id: "hat_cap", slot: "hat", name: "Topi Bola", emoji: "🧢", price: 30, description: "Gaya sukan!" },
  { id: "hat_wizard", slot: "hat", name: "Topi Ahli Sihir", emoji: "🎩", price: 60, description: "Kuasa sihir!" },
  { id: "hat_party", slot: "hat", name: "Topi Parti", emoji: "🥳", price: 20, description: "Sambutan meriah!" },
  { id: "glasses_cool", slot: "glasses", name: "Cermin Gelap", emoji: "🕶️", price: 40, description: "Nampak macho!" },
  { id: "glasses_nerd", slot: "glasses", name: "Cermin Bijak", emoji: "🤓", price: 25, description: "Jenius sejati!" },
  { id: "glasses_goggle", slot: "glasses", name: "Goggle Sains", emoji: "🥽", price: 35, description: "Untuk eksperimen!" },
  { id: "acc_cape", slot: "accessory", name: "Jubah Hero", emoji: "🦸", price: 80, description: "Hero sebenar!" },
  { id: "acc_backpack", slot: "accessory", name: "Backpack", emoji: "🎒", price: 45, description: "Sedia berkelah!" },
  { id: "acc_guitar", slot: "accessory", name: "Gitar", emoji: "🎸", price: 70, description: "Bintang muzik!" },
  { id: "acc_star", slot: "accessory", name: "Bintang Bersinar", emoji: "⭐", price: 15, description: "Bersinar cerah!" },
];

// === Helper Functions ===

export const getCreatureById = (id) => CREATURES.find((c) => c.id === id) || CREATURES[0];

export const getCreatureStage = (creatureId, xp = 0) => {
  const creature = getCreatureById(creatureId);
  let stage = creature.stages[0];
  for (const s of creature.stages) {
    if (xp >= s.xpRequired) stage = s;
  }
  return stage;
};

export const getCreatureStageProgress = (creatureId, xp = 0) => {
  const creature = getCreatureById(creatureId);
  const currentStage = getCreatureStage(creatureId, xp);
  const idx = creature.stages.findIndex((s) => s.stage === currentStage.stage);
  const nextStage = idx < creature.stages.length - 1 ? creature.stages[idx + 1] : null;

  if (!nextStage) {
    return { currentStage, nextStage: null, percent: 100, xpToNext: 0, isMaxStage: true };
  }

  const xpInCurrent = xp - currentStage.xpRequired;
  const xpForNext = nextStage.xpRequired - currentStage.xpRequired;
  const percent = Math.min(Math.round((xpInCurrent / xpForNext) * 100), 100);

  return { currentStage, nextStage, percent, xpToNext: nextStage.xpRequired - xp, isMaxStage: false };
};

export const getItemById = (id) => AVATAR_ITEMS.find((i) => i.id === id);

export const parseOwnedItems = (raw) => {
  if (!raw) return [];
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const parseEquippedItems = (raw) => {
  if (!raw) return {};
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

// Position for equipped item overlays on the avatar
export const getItemPosition = (slot) => {
  switch (slot) {
    case "hat": return { top: "-6px", left: "50%", transform: "translateX(-50%)" };
    case "glasses": return { top: "24%", left: "50%", transform: "translateX(-50%)" };
    case "accessory": return { bottom: "-4px", right: "-4px" };
    default: return { top: "0", right: "0" };
  }
};

// Framer Motion animation variants
export const getAnimationProps = (animationName) => {
  const animations = {
    bounce: { y: [0, -6, 0] },
    wiggle: { rotate: [-3, 3, -3, 0] },
    pulse: { scale: [1, 1.03, 1] },
    float: { y: [0, -5, 0] },
    swing: { rotate: [0, 4, -4, 0] },
  };
  const transitions = {
    bounce: { repeat: Infinity, duration: 2.2, ease: "easeInOut" },
    wiggle: { repeat: Infinity, duration: 2.5, ease: "easeInOut" },
    pulse: { repeat: Infinity, duration: 2.6, ease: "easeInOut" },
    float: { repeat: Infinity, duration: 3.2, ease: "easeInOut" },
    swing: { repeat: Infinity, duration: 2.8, ease: "easeInOut" },
  };
  return {
    animate: animations[animationName] || animations.float,
    transition: transitions[animationName] || transitions.float,
  };
};

// === Real-Life RPG Attribute Engine ===
// Transparently computes INT, DEX, VIT, WIS from authentic study records (XP, quizzes, streak, study minutes, KSSR mastery, and equipped gear).
export const computeRpgAttributes = ({
  xp = 0,
  level = 1,
  streakDays = 0,
  quizzes = [],
  sessions = [],
  kssrSummary = {},
  creatureId = "mat",
  equippedItems = {},
} = {}) => {
  const creature = getCreatureById(creatureId);
  const safeQuizzes = Array.isArray(quizzes) ? quizzes : [];
  const safeSessions = Array.isArray(sessions) ? sessions : [];

  const avgQuizScore = safeQuizzes.length > 0
    ? safeQuizzes.reduce((sum, q) => sum + (Number(q?.score) || 0), 0) / safeQuizzes.length
    : Math.round((Number(kssrSummary?.average_ewma) || 0) * 100);

  const totalMinutes = safeSessions.reduce((sum, s) => sum + (Number(s?.duration_minutes) || 0), 0);
  const masteredSkills = Number(kssrSummary?.total_skills || kssrSummary?.mastered_count || 0);
  const equippedCount = Object.values(equippedItems || {}).filter(Boolean).length;

  const intValue = Math.min(
    99,
    8 + Math.floor(xp / 120) + Math.max(0, level - 1) * 3 + (creature.primaryStat === "INT" ? 4 : 0) + (equippedItems?.hat ? 3 : 0)
  );
  const dexValue = Math.min(
    99,
    8 + Math.round(avgQuizScore * 0.45) + Math.min(20, safeQuizzes.length * 2) + (creature.primaryStat === "DEX" ? 4 : 0) + (equippedItems?.glasses ? 3 : 0)
  );
  const vitValue = Math.min(
    99,
    8 + streakDays * 4 + Math.min(30, Math.floor(totalMinutes / 10)) + Math.min(12, safeSessions.length * 2) + (creature.primaryStat === "VIT" ? 4 : 0) + (equippedItems?.accessory ? 3 : 0)
  );
  const wisValue = Math.min(
    99,
    8 + Math.max(0, level - 1) * 4 + Math.min(35, masteredSkills * 3) + equippedCount * 3 + (creature.primaryStat === "WIS" ? 4 : 0)
  );

  const stats = [
    {
      code: "INT",
      label: "Kebijaksanaan",
      value: intValue,
      percent: Math.min(100, intValue),
      sourceHint: `${xp.toLocaleString()} XP · Tahap ${level}`,
      accent: "#133E30",
    },
    {
      code: "DEX",
      label: "Ketepatan",
      value: dexValue,
      percent: Math.min(100, dexValue),
      sourceHint: safeQuizzes.length > 0 ? `Purata ${Math.round(avgQuizScore)}%` : "Selesaikan kuiz pertama",
      accent: "#B45309",
    },
    {
      code: "VIT",
      label: "Disiplin",
      value: vitValue,
      percent: Math.min(100, vitValue),
      sourceHint: `${streakDays} hari berturut · ${totalMinutes} min`,
      accent: "#0F766E",
    },
    {
      code: "WIS",
      label: "Hikmah",
      value: wisValue,
      percent: Math.min(100, wisValue),
      sourceHint: `${masteredSkills} kemahiran · ${equippedCount} kelengkapan`,
      accent: "#1D4ED8",
    },
  ];

  const powerRating = intValue + dexValue + vitValue + wisValue;

  let rankTitle = "Perantis Hutan Ilmu";
  if (level >= 15 || xp >= 6500) rankTitle = "Lagenda Penjaga Agung";
  else if (level >= 10 || xp >= 3000) rankTitle = "Sarjana Diraja";
  else if (level >= 6 || xp >= 1200) rankTitle = "Kesatria Penjelajah";
  else if (level >= 3 || xp >= 350) rankTitle = "Penjelajah Muda";

  return {
    stats,
    powerRating,
    rankTitle,
    equippedCount,
  };
};

// === Backward Compatibility — default to first creature (Mat) ===
export const AVATAR_STAGES = CREATURES[0].stages;
export const getAvatarStage = (xp = 0) => getCreatureStage(CREATURES[0].id, xp);
export const getStageProgress = (xp = 0) => getCreatureStageProgress(CREATURES[0].id, xp);
export const getNextStage = (xp = 0) => getCreatureStageProgress(CREATURES[0].id, xp).nextStage;

// CSS Avatar Presets — for profile picture selection (separate from creature system)
export const CSS_AVATAR_PRESETS = [
  { id: "war_01", emoji: "🥷", bg: "from-red-500 via-orange-500 to-amber-500" },
  { id: "war_02", emoji: "🛡️", bg: "from-blue-600 via-indigo-600 to-cyan-500" },
  { id: "war_03", emoji: "⚔️", bg: "from-rose-500 via-purple-600 to-indigo-600" },
  { id: "war_04", emoji: "🪓", bg: "from-amber-600 via-amber-700 to-amber-900" },
  { id: "war_05", emoji: "🏹", bg: "from-emerald-600 via-teal-600 to-cyan-600" },
  { id: "war_06", emoji: "🔱", bg: "from-orange-600 via-red-600 to-stone-700" },
  { id: "her_01", emoji: "🦸", bg: "from-blue-500 via-red-500 to-yellow-400" },
  { id: "her_02", emoji: "⚡", bg: "from-yellow-400 via-orange-500 to-red-500" },
  { id: "her_03", emoji: "🕶️", bg: "from-zinc-700 via-slate-800 to-zinc-900" },
  { id: "her_04", emoji: "🧜‍♂️", bg: "from-cyan-500 via-blue-500 to-indigo-600" },
  { id: "her_05", emoji: "🧬", bg: "from-lime-400 via-emerald-500 to-teal-700" },
  { id: "her_06", emoji: "🛡️", bg: "from-indigo-600 via-purple-600 to-pink-500" },
  { id: "cyb_01", emoji: "🤖", bg: "from-slate-700 via-zinc-800 to-gray-600" },
  { id: "cyb_02", emoji: "👾", bg: "from-emerald-500 via-teal-600 to-cyan-500" },
  { id: "cyb_03", emoji: "🚀", bg: "from-amber-400 via-orange-500 to-red-600" },
  { id: "cyb_04", emoji: "💻", bg: "from-fuchsia-500 via-purple-600 to-indigo-700" },
  { id: "cyb_05", emoji: "🎧", bg: "from-pink-500 via-rose-500 to-violet-600" },
  { id: "cyb_06", emoji: "🦾", bg: "from-cyan-600 via-slate-700 to-blue-900" },
  { id: "bst_01", emoji: "🦊", bg: "from-orange-500 via-red-500 to-yellow-400" },
  { id: "bst_02", emoji: "🐉", bg: "from-cyan-400 via-blue-500 to-emerald-500" },
  { id: "bst_03", emoji: "🐯", bg: "from-amber-500 via-yellow-600 to-zinc-800" },
  { id: "bst_04", emoji: "🐼", bg: "from-stone-300 via-stone-500 to-stone-700" },
  { id: "bst_05", emoji: "🐶", bg: "from-amber-400 via-orange-400 to-amber-600" },
  { id: "bst_06", emoji: "🐱", bg: "from-purple-400 via-pink-400 to-indigo-500" },
  { id: "mys_01", emoji: "🔮", bg: "from-purple-600 via-fuchsia-600 to-pink-500" },
  { id: "mys_02", emoji: "🔥", bg: "from-red-600 via-rose-500 to-amber-400" },
  { id: "mys_03", emoji: "✨", bg: "from-indigo-900 via-purple-800 to-slate-900" },
  { id: "mys_04", emoji: "🦅", bg: "from-amber-500 via-red-500 to-rose-600" },
  { id: "mys_05", emoji: "❄️", bg: "from-sky-400 via-blue-500 to-teal-400" },
  { id: "mys_06", emoji: "⏳", bg: "from-emerald-600 via-teal-700 to-slate-800" },
];

export const resolveCssAvatar = (url) => {
  if (!url || typeof url !== "string" || !url.startsWith("css-avatar:")) return null;
  const id = url.replace("css-avatar:", "");
  return CSS_AVATAR_PRESETS.find((a) => a.id === id) || null;
};