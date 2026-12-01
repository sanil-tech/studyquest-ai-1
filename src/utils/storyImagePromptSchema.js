// src/utils/storyImagePromptSchema.js
// Skema JSON Berstruktur (Structured JSON Schema) untuk Kejuruteraan Prompt Imej Cerita KSSR
// Memisahkan secara eksplisit 4 dimensi visual utama daripada Story Hook:
// 1. `characters` (Watak, peranan, rupa & posisi)
// 2. `objects` (Objek konkrit, bilangan tepat, warna, bekas & pemilik)
// 3. `action` (Aksi / interaksi utama yang sedang berlaku)
// 4. `environment` (Persekitaran, latar tempat, pencahayaan & prop sokongan)

export const STORY_IMAGE_PROMPT_JSON_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "StudyQuestStoryImagePromptSchema",
  description:
    "Structured visual context schema extracted from a Malaysian KSSR/KSSM story hook for precise children's storybook illustration generation.",
  type: "object",
  additionalProperties: false,
  required: [
    "schema_version",
    "characters",
    "objects",
    "action",
    "environment",
    "visual_style",
    "compiled_prompt"
  ],
  properties: {
    schema_version: {
      type: "string",
      enum: ["1.0"]
    },
    characters: {
      type: "array",
      minItems: 1,
      description: "Explicit list of characters appearing in the illustration.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "role", "age_group", "appearance", "position"],
        properties: {
          name: { type: "string", minLength: 1 },
          role: {
            type: "string",
            enum: ["student", "teacher", "parent", "vendor", "mascot", "sibling"]
          },
          age_group: {
            type: "string",
            enum: ["child_7_9", "preteen_10_12", "teen_13_17", "adult", "mascot"]
          },
          appearance: { type: "string", minLength: 1 },
          position: {
            type: "string",
            enum: ["left", "center", "right", "background"]
          }
        }
      }
    },
    objects: {
      type: "array",
      description: "Exact countable objects, colors, containers, and owners mentioned in the story.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["item", "count", "color", "container", "owner", "visual_arrangement"],
        properties: {
          item: { type: "string", minLength: 1 },
          count: {
            type: ["integer", "null"],
            minimum: 0,
            maximum: 100
          },
          color: { type: "string" },
          container: { type: "string" },
          owner: { type: "string" },
          visual_arrangement: { type: "string", minLength: 1 }
        }
      }
    },
    action: {
      type: "object",
      additionalProperties: false,
      required: ["primary_verb", "description_en", "description_ms", "interaction_focus"],
      properties: {
        primary_verb: {
          type: "string",
          enum: [
            "counting",
            "sorting",
            "packing",
            "comparing",
            "sharing",
            "slicing",
            "paying",
            "measuring",
            "observing"
          ]
        },
        description_en: { type: "string", minLength: 1 },
        description_ms: { type: "string", minLength: 1 },
        interaction_focus: { type: "string", minLength: 1 }
      }
    },
    environment: {
      type: "object",
      additionalProperties: false,
      required: ["setting_id", "setting_name", "location_ms", "props", "lighting", "mood"],
      properties: {
        setting_id: {
          type: "string",
          enum: [
            "bedroom_study",
            "classroom",
            "school_orchard",
            "school_playground",
            "school_canteen",
            "school_bookshop",
            "home_kitchen"
          ]
        },
        setting_name: { type: "string", minLength: 1 },
        location_ms: { type: "string", minLength: 1 },
        props: {
          type: "array",
          items: { type: "string" }
        },
        lighting: { type: "string", minLength: 1 },
        mood: { type: "string", minLength: 1 }
      }
    },
    visual_style: {
      type: "object",
      additionalProperties: false,
      required: ["art_style", "composition", "aspect_ratio", "no_text_overlay"],
      properties: {
        art_style: { type: "string" },
        composition: { type: "string" },
        aspect_ratio: { type: "string", enum: ["16:9", "4:3", "1:1"] },
        no_text_overlay: { type: "boolean" }
      }
    },
    compiled_prompt: {
      type: "string",
      minLength: 10
    }
  }
};

const KNOWN_CHARACTER_PROFILES = [
  {
    key: "cikgu farah",
    regex: /\bcikgu\s+farah\b/i,
    name: "Cikgu Farah",
    role: "teacher",
    age_group: "adult",
    appearance: "kind smiling Malaysian female primary teacher wearing a floral tudung headscarf and baju kurung"
  },
  {
    key: "cikgu aisyah",
    regex: /\bcikgu\s+aisyah\b/i,
    name: "Cikgu Aisyah",
    role: "teacher",
    age_group: "adult",
    appearance: "warm Malaysian female teacher wearing a pastel tudung headscarf and modest attire"
  },
  {
    key: "cikgu hakim",
    regex: /\bcikgu\s+hakim\b/i,
    name: "Cikgu Hakim",
    role: "teacher",
    age_group: "adult",
    appearance: "friendly Malaysian male teacher wearing a collared batik shirt"
  },
  {
    key: "ibu",
    regex: /\bibu\b|\bemak\b|\bmak\b/i,
    name: "Ibu",
    role: "parent",
    age_group: "adult",
    appearance: "smiling Malaysian mother wearing a soft floral tudung and home blouse"
  },
  {
    key: "pak cik",
    regex: /\bpak\s+cik(?:\s+[A-Z][a-z]+)?\b/i,
    name: "Pak Cik",
    role: "vendor",
    age_group: "adult",
    appearance: "friendly elderly Malaysian stall vendor wearing a collared shirt and apron"
  },
  {
    key: "mak cik",
    regex: /\bmak\s+cik(?:\s+[A-Z][a-z]+)?\b/i,
    name: "Mak Cik",
    role: "vendor",
    age_group: "adult",
    appearance: "cheerful Malaysian auntie wearing glasses and a neat tudung"
  },
  {
    key: "aina",
    regex: /\baina\b/i,
    name: "Aina",
    role: "student",
    age_group: "child_7_9",
    appearance: "7-year-old Malaysian girl with neat black pigtails and cheerful expression"
  },
  {
    key: "adam",
    regex: /\badam\b/i,
    name: "Adam",
    role: "student",
    age_group: "child_7_9",
    appearance: "7-year-old Malaysian boy with short dark hair and bright smile"
  },
  {
    key: "amir",
    regex: /\bamir\b/i,
    name: "Amir",
    role: "student",
    age_group: "child_7_9",
    appearance: "7-year-old Malaysian boy in school attire with joyful face"
  },
  {
    key: "siti",
    regex: /\bsiti\b/i,
    name: "Siti",
    role: "student",
    age_group: "child_7_9",
    appearance: "7-year-old Malaysian girl wearing a neat white tudung"
  },
  {
    key: "farah",
    regex: /\bfarah\b/i,
    name: "Farah",
    role: "student",
    age_group: "child_7_9",
    appearance: "7-year-old Malaysian girl with hair clips and friendly smile"
  },
  {
    key: "raju",
    regex: /\braju\b/i,
    name: "Raju",
    role: "student",
    age_group: "child_7_9",
    appearance: "7-year-old Malaysian Indian boy with short curly hair and warm smile"
  },
  {
    key: "mei ling",
    regex: /\bmei\s+ling\b/i,
    name: "Mei Ling",
    role: "student",
    age_group: "child_7_9",
    appearance: "7-year-old Malaysian Chinese girl with twin braids and bright smile"
  }
];

const OBJECT_EN_MAP = {
  guli: "glossy glass marbles",
  pensel: "wooden pencils",
  epal: "fresh apples",
  rambutan: "hairy red rambutan fruits",
  bola: "colorful play balls",
  karipap: "crispy golden curry puffs (karipap)",
  kuih: "traditional Malaysian kuih",
  biskut: "butter biscuits",
  piza: "round pizza slices",
  kek: "sliced cake",
  lidi: "bundled counting sticks (lidi)",
  wang: "Malaysian Ringgit notes and coins",
  duit: "Malaysian Ringgit notes and coins",
  syiling: "Malaysian sen coins",
  buku: "illustrated school books"
};

const COLOR_EN_MAP = {
  merah: "red",
  kuning: "yellow",
  biru: "blue",
  hijau: "green",
  ungu: "purple",
  oren: "orange"
};

const CONTAINER_EN_MAP = {
  bakul: "woven rattan basket",
  bekas: "large clear glass container",
  balang: "clear glass jar",
  "beg sekolah": "open school backpack",
  beg: "school bag",
  pinggan: "ceramic plate",
  dulang: "serving tray",
  kotak: "cardboard box"
};

function stripMascotNoise(raw = "") {
  return String(raw || "")
    .replace(/suku\s+penyu/gi, "")
    .replace(/ejen\s+suku/gi, "")
    .trim();
}

function extractCharactersFromStory(storyText, metadata = {}) {
  const cleanStory = stripMascotNoise(storyText);
  const matched = [];
  const seenNames = new Set();

  for (const prof of KNOWN_CHARACTER_PROFILES) {
    // Skip student "Farah" if "Cikgu Farah" already matched
    if (prof.key === "farah" && seenNames.has("Cikgu Farah")) continue;
    const idx = cleanStory.search(prof.regex);
    if (idx !== -1 && !seenNames.has(prof.name)) {
      seenNames.add(prof.name);
      matched.push({
        idx,
        name: prof.name,
        role: prof.role,
        age_group: prof.age_group,
        appearance: prof.appearance
      });
    }
  }

  // Catch generic "Cikgu" if no named teacher matched
  if (!matched.some((c) => c.role === "teacher") && /\bcikgu\b/i.test(cleanStory)) {
    matched.unshift({
      idx: 0,
      name: "Cikgu",
      role: "teacher",
      age_group: "adult",
      appearance: "warm Malaysian primary school teacher wearing modest attire"
    });
  }

  matched.sort((a, b) => a.idx - b.idx);

  if (matched.length === 0) {
    const grade = String(metadata?.grade || "");
    const ageGroup = /tingkatan/i.test(grade)
      ? "teen_13_17"
      : /tahun\s*[456]/i.test(grade)
      ? "preteen_10_12"
      : "child_7_9";
    return [
      {
        name: "Aina",
        role: "student",
        age_group: ageGroup,
        appearance: "Malaysian primary school girl with pigtails and friendly smile",
        position: "left"
      },
      {
        name: "Adam",
        role: "student",
        age_group: ageGroup,
        appearance: "Malaysian primary school boy with short hair and cheerful smile",
        position: "right"
      }
    ];
  }

  const positions = matched.length === 1 ? ["center"] : matched.length === 2 ? ["left", "right"] : ["center", "left", "right"];
  return matched.slice(0, 3).map((c, i) => ({
    name: c.name,
    role: c.role,
    age_group: c.age_group,
    appearance: c.appearance,
    position: positions[i] || "center"
  }));
}

function extractObjectsFromStory(storyText, characters) {
  const cleanStory = stripMascotNoise(storyText);
  const clauses = cleanStory
    .split(/(?:manakala|tetapi|kemudian|dan\s+(?=[A-Z])|[.,;])/i)
    .map((c) => c.trim())
    .filter(Boolean);

  const countRegex =
    /(\d+)\s*(?:biji|batang|buah|ekor|keping|helai|ikat|berkas|bungkus|kotak)?\s*(guli|pensel|epal|rambutan|bola|karipap|kuih|biskut|piza|kek|lidi|wang|duit|syiling|buku)\s*(merah|kuning|biru|hijau|ungu|oren)?/i;

  const objects = [];
  const ownerCandidates = characters.map((c) => c.name);

  const emptyRegex =
    /(?:tiada|kosong|sifar)\s*(?:biji|batang|buah|ekor|keping|helai)?\s*(guli|pensel|epal|rambutan|bola|karipap|kuih|biskut|piza|kek|lidi|wang|duit|syiling|buku)|(?:bakul|bekas|kotak|pinggan|dulang)(?:\s+[a-z]+){0,3}\s+(?:kosong|tiada\s+isi)/i;

  for (const clause of clauses) {
    const m = clause.match(countRegex);
    const emptyMatch = !m ? clause.match(emptyRegex) : null;
    if (m || emptyMatch) {
      const count = m ? Math.max(0, Math.min(100, Number(m[1]))) : 0;
      const fallbackItemMatch = cleanStory.match(
        /\b(guli|pensel|epal|rambutan|bola|karipap|kuih|biskut|piza|kek|lidi|wang|duit|syiling|buku)\b/i
      );
      const itemMs = m
        ? m[2].toLowerCase()
        : (emptyMatch[1] || (fallbackItemMatch ? fallbackItemMatch[1] : "epal")).toLowerCase();
      const colorMs = m ? (m[3] || "").toLowerCase() : "";

      let container = "";
      for (const [k, v] of Object.entries(CONTAINER_EN_MAP)) {
        if (new RegExp(`\\b${k}\\b`, "i").test(clause) || new RegExp(`\\b${k}\\b`, "i").test(cleanStory)) {
          container = v;
          break;
        }
      }

      let owner = "";
      for (const name of ownerCandidates) {
        if (new RegExp(`\\b${name}\\b`, "i").test(clause)) {
          owner = name;
          break;
        }
      }

      const colorEn = COLOR_EN_MAP[colorMs] || "";
      const itemEn = OBJECT_EN_MAP[itemMs] || itemMs;
      const side = objects.length === 0 ? "left" : "right";
      const resolvedContainer = container || "wooden table";
      const resolvedOwner = owner || (ownerCandidates[objects.length] || "");

      objects.push({
        item: itemMs,
        count,
        color: colorMs || "",
        container: resolvedContainer,
        owner: resolvedOwner,
        visual_arrangement:
          count === 0
            ? `Empty ${resolvedOwner ? `${resolvedOwner}'s ` : ""}${resolvedContainer} with 0 ${itemEn} (completely empty) on the ${side} side of the table`
            : `Exactly ${count} ${colorEn ? `${colorEn} ` : ""}${itemEn} clearly countable${
                container ? ` inside/beside ${resolvedOwner ? `${resolvedOwner}'s ` : "the "}${container}` : ""
              } on the ${side} side of the table`
      });
    }
  }

  // Fallback for qualitative object mentions without explicit counts (e.g., "satu bekas besar berisi banyak guli berwarna")
  if (objects.length === 0) {
    const itemMatch = cleanStory.match(
      /\b(guli|pensel|epal|rambutan|bola|karipap|kuih|biskut|piza|kek|lidi|wang|duit|syiling|buku)\b/i
    );
    const itemMs = itemMatch ? itemMatch[1].toLowerCase() : "guli";
    let container = "wooden table";
    for (const [k, v] of Object.entries(CONTAINER_EN_MAP)) {
      if (new RegExp(`\\b${k}\\b`, "i").test(cleanStory)) {
        container = v;
        break;
      }
    }
    const isColorful = /berwarna|pelbagai\s+warna/i.test(cleanStory);
    const itemEn = OBJECT_EN_MAP[itemMs] || itemMs;

    objects.push({
      item: itemMs,
      count: null,
      color: isColorful ? "berwarna-warni" : "",
      container,
      owner: ownerCandidates[0] || "",
      visual_arrangement: `Many ${isColorful ? "bright colorful " : ""}${itemEn} clearly visible inside ${container}`
    });
  }

  return objects.slice(0, 4);
}

function extractActionFromStory(storyText, helpText = "") {
  const combined = `${storyText} ${helpText}`.toLowerCase();

  if (/(mengemas|kemas|masukkan\s+ke\s+dalam\s+beg)/i.test(combined)) {
    return {
      primary_verb: "packing",
      description_en: "neatly packing and organizing their items on the wooden desk",
      description_ms: "mengemas dan menyusun barang masing-masing di atas meja",
      interaction_focus: "hands organizing countable items beside each container"
    };
  }
  if (/(menyusun|susun|asing)/i.test(combined)) {
    return {
      primary_verb: "sorting",
      description_en: "sorting items neatly into separate open containers by group",
      description_ms: "menyusun objek ke dalam bekas berasingan mengikut kumpulan",
      interaction_focus: "carefully arranging items inside open containers"
    };
  }
  if (/(membanding|banding|lebih\s+banyak|lebih\s+sedikit)/i.test(combined)) {
    return {
      primary_verb: "comparing",
      description_en: "comparing two separate groups of items side by side",
      description_ms: "membandingkan kuantiti dua kumpulan objek secara bersebelahan",
      interaction_focus: "side-by-side comparison of two groups on the table"
    };
  }
  if (/(potong|pecahan|bahagi\s+sama)/i.test(combined)) {
    return {
      primary_verb: "slicing",
      description_en: "slicing food into equal fraction parts on a wooden board",
      description_ms: "memotong makanan kepada bahagian pecahan yang sama besar",
      interaction_focus: "equal sliced portions clearly shown on the table"
    };
  }
  if (/(bayar|beli|harga|kaunter|wang|ringgit|sen)/i.test(combined)) {
    return {
      primary_verb: "paying",
      description_en: "paying with Malaysian Ringgit notes and coins at the shop counter",
      description_ms: "membayar menggunakan wang kertas dan syiling di kaunter",
      interaction_focus: "exchanging Malaysian currency notes and coins over the counter"
    };
  }
  if (/(ukur|panjang|timbang|jisim|isi\s+padu)/i.test(combined)) {
    return {
      primary_verb: "measuring",
      description_en: "measuring and comparing classroom objects carefully",
      description_ms: "mengukur dan membandingkan ukuran objek di atas meja",
      interaction_focus: "measuring tools and objects aligned clearly"
    };
  }

  return {
    primary_verb: "counting",
    description_en: "cheerfully counting and inspecting the objects together",
    description_ms: "mengira dan meneliti bilangan objek bersama-sama dengan ceria",
    interaction_focus: "pointing and counting clearly visible objects on the table"
  };
}

function extractEnvironmentFromStory(storyText, helpText = "") {
  const combined = stripMascotNoise(`${storyText} ${helpText}`).toLowerCase();

  if (/(beg\s+sekolah|meja\s+belajar)/i.test(combined)) {
    return {
      setting_id: "bedroom_study",
      setting_name: "cozy Malaysian home study corner with wooden desk, sunlit window, and bookshelves",
      location_ms: "Ruang belajar di rumah dengan beg sekolah",
      props: ["wooden study desk", "open school backpacks", "notebooks", "bookshelf"],
      lighting: "warm morning sunlight through wooden window",
      mood: "cheerful and focused"
    };
  }
  if (/(bilik\s+mereka|bilik\s+tidur|barang\s+permainan|di\s+rumah)/i.test(combined)) {
    return {
      setting_id: "bedroom_study",
      setting_name: "tidy Malaysian children's bedroom with toy shelves, wooden table, and sunlit window",
      location_ms: "Bilik permainan yang kemas di rumah",
      props: ["toy shelves", "wooden play table", "woven rattan baskets"],
      lighting: "warm golden sunlight streaming through window",
      mood: "playful and tidy"
    };
  }
  if (/(kebun|dusun|memetik|pokok\s+buah)/i.test(combined)) {
    return {
      setting_id: "school_orchard",
      setting_name: "sunny Malaysian school fruit orchard with tropical trees and wooden table",
      location_ms: "Kebun buah-buahan sekolah",
      props: ["tropical fruit trees", "wooden garden table", "woven rattan baskets"],
      lighting: "bright tropical morning daylight",
      mood: "lively outdoor discovery"
    };
  }
  if (/(taman\s+permainan|padang|gelongsor)/i.test(combined)) {
    return {
      setting_id: "school_playground",
      setting_name: "sunny Malaysian primary school park and playground with wooden bench and slide",
      location_ms: "Taman permainan dan padang sekolah",
      props: ["wooden park bench", "playground slide", "tropical palm trees"],
      lighting: "bright cheerful daylight",
      mood: "energetic and friendly"
    };
  }
  if (/(kantin|gerai|karipap|nasi\s+lemak)/i.test(combined)) {
    return {
      setting_id: "school_canteen",
      setting_name: "clean Malaysian primary school canteen counter with food trays and warm tiles",
      location_ms: "Kantin sekolah",
      props: ["canteen counter", "stainless serving trays", "school dining benches"],
      lighting: "warm sunlit school recess light",
      mood: "welcoming and lively"
    };
  }
  if (/(kedai\s+buku|koperasi|kaunter)/i.test(combined)) {
    return {
      setting_id: "school_bookshop",
      setting_name: "Malaysian school bookshop counter with bookshelves, stationery holders, and cash register",
      location_ms: "Kedai buku / koperasi sekolah",
      props: ["bookshop counter", "colorful bookshelves", "stationery jars"],
      lighting: "warm indoor natural light",
      mood: "helpful and engaging"
    };
  }
  if (/(dapur|piza|pizza|kek)/i.test(combined)) {
    return {
      setting_id: "home_kitchen",
      setting_name: "warm Malaysian family kitchen with wooden dining table and potted herbs",
      location_ms: "Dapur rumah yang mesra",
      props: ["wooden dining table", "cutting board", "kitchen shelves"],
      lighting: "warm afternoon kitchen sunlight",
      mood: "cozy family learning"
    };
  }

  return {
    setting_id: "classroom",
    setting_name: "bright Malaysian primary school classroom with chalkboard, student posters, and sunlit windows",
    location_ms: "Bilik darjah sekolah rendah Malaysia",
    props: ["wooden classroom activity table", "green chalkboard", "open wooden windows"],
    lighting: "bright natural classroom daylight",
    mood: "warm, curious, and encouraging"
  };
}

/**
 * Menyusun prompt penjanaan imej deterministik daripada 4 komponen skema JSON:
 * characters + objects + action + environment + visual_style.
 */
export function compileImagePromptFromSchema(schemaObj) {
  if (!schemaObj || typeof schemaObj !== "object") return "";
  const style = schemaObj.visual_style || {};
  const env = schemaObj.environment || {};
  const act = schemaObj.action || {};
  const chars = Array.isArray(schemaObj.characters) ? schemaObj.characters : [];
  const objs = Array.isArray(schemaObj.objects) ? schemaObj.objects : [];

  const charDesc = chars
    .map((c) => `${c.name} (${c.appearance}, positioned on the ${c.position})`)
    .join("; ");
  const objDesc = objs.map((o) => o.visual_arrangement).join("; ");
  const propsDesc = Array.isArray(env.props) && env.props.length > 0 ? env.props.join(", ") : "";

  return [
    `${style.art_style || "Warm Malaysian children's storybook watercolor and hand-painted illustration"}, ${style.aspect_ratio || "16:9"} ${style.composition || "wide banner"}.`,
    env.setting_name ? `Environment: ${env.setting_name} (${env.lighting || "warm daylight"}).` : "",
    propsDesc ? `Props: ${propsDesc}.` : "",
    charDesc ? `Characters: ${charDesc}.` : "",
    act.description_en ? `Action: ${act.description_en} (${act.interaction_focus || ""}).` : "",
    objDesc ? `Objects: ${objDesc}.` : "",
    style.no_text_overlay !== false ? "No text, labels, or watermark written inside the image." : ""
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Menormalkan dan mengesahkan objek skema JSON prompt imej supaya mematuhi STORY_IMAGE_PROMPT_JSON_SCHEMA.
 */
export function validateStoryImagePromptSchema(candidate) {
  const errors = [];
  if (!candidate || typeof candidate !== "object") {
    return { valid: false, errors: ["Schema payload must be an object."], sanitized: null };
  }

  if (!Array.isArray(candidate.characters) || candidate.characters.length === 0) {
    errors.push("Missing non-empty 'characters' array.");
  }
  if (!Array.isArray(candidate.objects)) {
    errors.push("Missing 'objects' array.");
  }
  if (!candidate.action || typeof candidate.action !== "object" || !candidate.action.description_en) {
    errors.push("Missing 'action' object with 'description_en'.");
  }
  if (!candidate.environment || typeof candidate.environment !== "object" || !candidate.environment.setting_name) {
    errors.push("Missing 'environment' object with 'setting_name'.");
  }

  const sanitized = {
    schema_version: "1.0",
    characters: Array.isArray(candidate.characters) && candidate.characters.length > 0
      ? candidate.characters.slice(0, 4).map((c, idx) => ({
          name: String(c?.name || `Watak ${idx + 1}`),
          role: ["student", "teacher", "parent", "vendor", "mascot", "sibling"].includes(c?.role)
            ? c.role
            : "student",
          age_group: ["child_7_9", "preteen_10_12", "teen_13_17", "adult", "mascot"].includes(c?.age_group)
            ? c.age_group
            : "child_7_9",
          appearance: String(c?.appearance || "Malaysian primary school character"),
          position: ["left", "center", "right", "background"].includes(c?.position)
            ? c.position
            : idx === 0
            ? "left"
            : "right"
        }))
      : [],
    objects: Array.isArray(candidate.objects)
      ? candidate.objects.slice(0, 6).map((o) => ({
          item: String(o?.item || "object"),
          count:
            o?.count === null || o?.count === undefined || Number.isNaN(Number(o.count))
              ? null
              : Math.max(0, Math.min(100, Math.round(Number(o.count)))),
          color: String(o?.color || ""),
          container: String(o?.container || "wooden table"),
          owner: String(o?.owner || ""),
          visual_arrangement: String(o?.visual_arrangement || `${o?.count ?? ""} ${o?.item || "object"}`.trim())
        }))
      : [],
    action: {
      primary_verb: [
        "counting",
        "sorting",
        "packing",
        "comparing",
        "sharing",
        "slicing",
        "paying",
        "measuring",
        "observing"
      ].includes(candidate.action?.primary_verb)
        ? candidate.action.primary_verb
        : "counting",
      description_en: String(candidate.action?.description_en || "counting objects together at the table"),
      description_ms: String(candidate.action?.description_ms || "mengira objek bersama-sama di atas meja"),
      interaction_focus: String(candidate.action?.interaction_focus || "clear view of objects being handled")
    },
    environment: {
      setting_id: [
        "bedroom_study",
        "classroom",
        "school_orchard",
        "school_playground",
        "school_canteen",
        "school_bookshop",
        "home_kitchen"
      ].includes(candidate.environment?.setting_id)
        ? candidate.environment.setting_id
        : "classroom",
      setting_name: String(candidate.environment?.setting_name || "Malaysian primary school classroom"),
      location_ms: String(candidate.environment?.location_ms || "Bilik darjah"),
      props: Array.isArray(candidate.environment?.props)
        ? candidate.environment.props.map((p) => String(p)).filter(Boolean)
        : [],
      lighting: String(candidate.environment?.lighting || "warm natural daylight"),
      mood: String(candidate.environment?.mood || "cheerful and educational")
    },
    visual_style: {
      art_style: String(
        candidate.visual_style?.art_style ||
          "Warm Malaysian children's storybook watercolor and hand-painted illustration"
      ),
      composition: String(candidate.visual_style?.composition || "wide storybook scene"),
      aspect_ratio: ["16:9", "4:3", "1:1"].includes(candidate.visual_style?.aspect_ratio)
        ? candidate.visual_style.aspect_ratio
        : "16:9",
      no_text_overlay: candidate.visual_style?.no_text_overlay !== false
    },
    compiled_prompt: ""
  };

  sanitized.compiled_prompt = compileImagePromptFromSchema(sanitized);

  return {
    valid: errors.length === 0,
    errors,
    sanitized
  };
}

/**
 * Mengekstrak dan membina objek JSON berstruktur lengkap daripada `story_hook`
 * yang memisahkan 'characters', 'objects', 'action', dan 'environment'.
 * Jika LLM telah menjana `story_hook.image_prompt_schema`, medan yang sah akan digabung dan dinormalkan.
 */
export function extractStoryImagePromptSchema(storyHook = {}, metadata = {}) {
  const storyText = String(storyHook?.story_text || "").trim();
  const helpText = String(storyHook?.help_continuation || "").trim();

  const characters = extractCharactersFromStory(storyText, metadata);
  const objects = extractObjectsFromStory(storyText, characters);
  const action = extractActionFromStory(storyText, helpText);
  const environment = extractEnvironmentFromStory(storyText, helpText);

  const aiSchema =
    storyHook?.image_prompt_schema && typeof storyHook.image_prompt_schema === "object"
      ? storyHook.image_prompt_schema
      : null;

  const mergedCandidate = {
    schema_version: "1.0",
    characters:
      Array.isArray(aiSchema?.characters) && aiSchema.characters.length > 0
        ? aiSchema.characters
        : characters,
    objects:
      Array.isArray(aiSchema?.objects) &&
      aiSchema.objects.length > 0 &&
      aiSchema.objects.length >= objects.length
        ? aiSchema.objects
        : objects,
    action:
      aiSchema?.action && typeof aiSchema.action === "object" && aiSchema.action.description_en
        ? { ...action, ...aiSchema.action }
        : action,
    environment:
      aiSchema?.environment && typeof aiSchema.environment === "object" && aiSchema.environment.setting_name
        ? { ...environment, ...aiSchema.environment }
        : environment,
    visual_style: {
      art_style: "Warm Malaysian children's storybook watercolor and hand-painted illustration",
      composition: "wide children's picture book scene, expressive faces, objects clearly visible",
      aspect_ratio: "16:9",
      no_text_overlay: true
    }
  };

  return validateStoryImagePromptSchema(mergedCandidate).sanitized;
}
