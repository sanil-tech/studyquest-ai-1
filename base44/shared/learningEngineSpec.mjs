// base44/shared/learningEngineSpec.mjs
// Pure ESM MissionSpec v1 contract & validator (shared by Node tests, Deno functions, Vite client, and CLI preflight).

export const ENGINE_SCHEMA_VERSION = "1.0";
export const ALLOWED_AUDIO_HOST = "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/";
export const ALLOWED_AUDIO_HOSTS = Object.freeze([
  ALLOWED_AUDIO_HOST,
  "https://media.base44.com/files/public/6b2a36c57f3e8627a3520ab5/",
]);
export const ALLOWED_CURRICULA = Object.freeze(["KP2027", "KSSR"]);
export const REQUIRED_STOPS = Object.freeze([
  "sapaan",
  "misi",
  "teroka",
  "cuba",
  "ingat",
  "pengukuhan",
  "misiAkhir",
  "penutup",
]);

const FORBIDDEN_CLIENT_KEYS = new Set([
  "answerKey",
  "answer_key",
  "correct_index",
  "correctIndex",
  "correct_answer",
  "serverSecret",
  "resolvedWhole",
  "resolvedPartA",
  "resolvedPartB",
  "resolvedDiagram",
]);

const STRICT_PENGUKUHAN_FORBIDDEN_KEYS = new Set([
  "answer",
  "bond",
  "reason",
  "hint2",
]);

function isNonEmptyString(v) {
  return typeof v === "string" && v.trim().length > 0;
}

/**
 * Validates a MissionSpec v1 object and optionally verifies its audio manifest
 * against S309/S315 invariants (allowlisted host, Leda voice, 64-hex SHA-256,
 * positive duration, and strictly monotonic non-overlapping measured cues).
 */
export function validateMissionSpec(spec, { audioManifest = null, requireAllAudio = false } = {}) {
  const errors = [];
  if (!spec || typeof spec !== "object") {
    return { valid: false, errors: ["Spec must be a non-null object."], clipCount: 0 };
  }

  const meta = spec.meta;
  if (!meta || typeof meta !== "object") {
    errors.push("meta is required.");
  } else {
    if (meta.schemaVersion !== ENGINE_SCHEMA_VERSION) {
      errors.push(`meta.schemaVersion must be "${ENGINE_SCHEMA_VERSION}".`);
    }
    if (!isNonEmptyString(meta.missionId)) errors.push("meta.missionId is required.");
    if (!ALLOWED_CURRICULA.includes(meta.curriculum)) {
      errors.push(`meta.curriculum must be one of ${ALLOWED_CURRICULA.join(", ")}.`);
    }
    if (!isNonEmptyString(meta.year)) errors.push("meta.year is required.");
    if (!isNonEmptyString(meta.spCode)) errors.push("meta.spCode is required.");
    if (!isNonEmptyString(meta.title)) errors.push("meta.title is required.");
  }

  const art = spec.storyArt;
  if (!art?.opening || !isNonEmptyString(art.opening.src) || !isNonEmptyString(art.opening.alt)) {
    errors.push("storyArt.opening.src and storyArt.opening.alt are required.");
  }
  if (!art?.closing || !isNonEmptyString(art.closing.src) || !isNonEmptyString(art.closing.alt)) {
    errors.push("storyArt.closing.src and storyArt.closing.alt are required.");
  }

  const stops = spec.stops;
  if (!stops || typeof stops !== "object") {
    errors.push("stops is required.");
  } else {
    for (const key of REQUIRED_STOPS) {
      if (!stops[key]) errors.push(`stops.${key} is required.`);
    }
    if (!isNonEmptyString(stops.sapaan?.text)) errors.push("stops.sapaan.text is required.");
    if (!isNonEmptyString(stops.misi?.text)) errors.push("stops.misi.text is required.");
    if (!Array.isArray(stops.teroka) || stops.teroka.length === 0) {
      errors.push("stops.teroka must be a non-empty array.");
    }
    if (!Array.isArray(stops.cuba) || stops.cuba.length === 0) {
      errors.push("stops.cuba must be a non-empty array.");
    }
    if (!Array.isArray(stops.ingat) || stops.ingat.length === 0) {
      errors.push("stops.ingat must be a non-empty array.");
    }
    if (!Array.isArray(stops.pengukuhan?.core) || stops.pengukuhan.core.length === 0) {
      errors.push("stops.pengukuhan.core must be a non-empty array.");
    }
    if (!Array.isArray(stops.pengukuhan?.bonus) || stops.pengukuhan.bonus.length === 0) {
      errors.push("stops.pengukuhan.bonus must be a non-empty array.");
    }
    if (!stops.misiAkhir?.question) errors.push("stops.misiAkhir.question is required.");
    if (!isNonEmptyString(stops.penutup?.finishText)) errors.push("stops.penutup.finishText is required.");
  }

  let clipCount = 0;
  if (audioManifest && typeof audioManifest === "object") {
    const entries = Object.entries(audioManifest);
    clipCount = entries.length;
    if (clipCount === 0) errors.push("audioManifest must not be empty.");

    for (const [text, record] of entries) {
      if (!isNonEmptyString(text)) {
        errors.push("audioManifest contains an empty text key.");
        continue;
      }
      if (!record?.url || !ALLOWED_AUDIO_HOSTS.some((prefix) => String(record.url).startsWith(prefix))) {
        errors.push(`Audio clip "${text.slice(0, 40)}" has disallowed or missing URL host.`);
      }
      if (record?.voice !== "Leda") {
        errors.push(`Audio clip "${text.slice(0, 40)}" must use approved voice "Leda".`);
      }
      if (!/^[a-f0-9]{64}$/.test(String(record?.sha256 || ""))) {
        errors.push(`Audio clip "${text.slice(0, 40)}" missing valid 64-hex sha256.`);
      }
      if (!(typeof record?.seconds === "number" && record.seconds > 0)) {
        errors.push(`Audio clip "${text.slice(0, 40)}" must have positive measured seconds.`);
      }
      const timeline = record?.timeline;
      if (timeline !== undefined) {
        if (!Array.isArray(timeline)) {
          errors.push(`Audio clip "${text.slice(0, 40)}" timeline must be an array.`);
        } else {
          for (let i = 0; i < timeline.length; i++) {
            const cue = timeline[i];
            if (
              typeof cue?.from !== "number" ||
              typeof cue?.to !== "number" ||
              cue.from < 0 ||
              cue.to <= cue.from ||
              cue.to > record.seconds
            ) {
              errors.push(`Audio clip "${text.slice(0, 40)}" has out-of-bounds cue at index ${i}.`);
            }
            if (i > 0 && cue.from < timeline[i - 1].to) {
              errors.push(`Audio clip "${text.slice(0, 40)}" has overlapping cue at index ${i}.`);
            }
          }
        }
      }
    }

    if (requireAllAudio && Array.isArray(spec.requiredAudioTexts)) {
      for (const text of spec.requiredAudioTexts) {
        if (!audioManifest[text]) {
          errors.push(`Required audio script missing from manifest: "${text.slice(0, 60)}"`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors, clipCount };
}

function scrubDiagram(diagram, diagramAlways) {
  if (!diagram || typeof diagram !== "object") return undefined;
  if (diagramAlways === false) return undefined;
  const clean = { ...diagram };
  delete clean.resolvedWhole;
  delete clean.resolvedPartA;
  delete clean.resolvedPartB;
  if (clean.unknown === "whole") clean.whole = null;
  if (clean.unknown === "partA") clean.partA = null;
  if (clean.unknown === "partB") clean.partB = null;
  if (clean.unknown === "bothParts") {
    clean.partA = null;
    clean.partB = null;
  }
  return clean;
}

/**
 * Strips server-authoritative answer keys, hidden bond metadata, resolved diagram
 * answers, hint2 spoilers, and exclusive post-answer reasons from
 * `stops.pengukuhan.{core,bonus}` and `stops.misiAkhir.question` when preparing
 * build-time zero-key client packages.
 */
export function sanitizeClientMissionSpec(spec, { stripReasons = true, includeMisiAkhir = true } = {}) {
  const clone = structuredClone(spec);
  const scrubQuestion = (q) => {
    if (!q || typeof q !== "object") return q;
    const out = { ...q };
    if (Array.isArray(out.answer)) {
      out.answerLength = out.answer.length;
    }
    delete out.answer;
    delete out.answerKey;
    delete out.answer_key;
    delete out.correct_index;
    delete out.correctIndex;
    delete out.correct_answer;
    delete out.bond;
    delete out.hint2;
    if (stripReasons) delete out.reason;
    if (out.diagram) {
      const cleanedDiagram = scrubDiagram(out.diagram, out.diagramAlways);
      if (cleanedDiagram) out.diagram = cleanedDiagram;
      else delete out.diagram;
    }
    return out;
  };
  if (Array.isArray(clone?.stops?.pengukuhan?.core)) {
    clone.stops.pengukuhan.core = clone.stops.pengukuhan.core.map(scrubQuestion);
  }
  if (Array.isArray(clone?.stops?.pengukuhan?.bonus)) {
    clone.stops.pengukuhan.bonus = clone.stops.pengukuhan.bonus.map(scrubQuestion);
  }
  if (includeMisiAkhir && clone?.stops?.misiAkhir?.question) {
    clone.stops.misiAkhir.question = scrubQuestion(clone.stops.misiAkhir.question);
  }
  return clone;
}

/**
 * Ensures a client-facing MissionSpec payload does not leak server-only grading keys.
 * When `strictPengukuhan` is true, recursively rejects `answer`, `bond`, `reason`,
 * `hint2`, and unmasked unknown diagram values inside `stops.pengukuhan.*` and
 * `stops.misiAkhir.question`.
 */
export function assertClientSpecClean(payload, { strictPengukuhan = false } = {}) {
  const leaks = [];
  const inProtectedSection = (p) =>
    p.startsWith("stops.pengukuhan.core[") ||
    p.startsWith("stops.pengukuhan.bonus[") ||
    p.startsWith("stops.misiAkhir.question");

  const walk = (node, path) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach((item, idx) => walk(item, `${path}[${idx}]`));
      return;
    }
    if (strictPengukuhan && inProtectedSection(path) && path.endsWith(".diagram")) {
      if (node.unknown === "whole" && node.whole !== null && node.whole !== undefined) {
        leaks.push(`${path}.whole`);
      }
      if (node.unknown === "partA" && node.partA !== null && node.partA !== undefined) {
        leaks.push(`${path}.partA`);
      }
      if (node.unknown === "partB" && node.partB !== null && node.partB !== undefined) {
        leaks.push(`${path}.partB`);
      }
    }
    for (const [k, v] of Object.entries(node)) {
      const nextPath = path ? `${path}.${k}` : k;
      if (FORBIDDEN_CLIENT_KEYS.has(k)) {
        leaks.push(nextPath);
      } else if (strictPengukuhan && inProtectedSection(nextPath) && STRICT_PENGUKUHAN_FORBIDDEN_KEYS.has(k)) {
        leaks.push(nextPath);
      }
      walk(v, nextPath);
    }
  };
  walk(payload, "");
  return { clean: leaks.length === 0, leaks };
}

/**
 * Computes a deterministic SHA-256 hex digest of an audio manifest (sorted keys).
 * Uses Web Crypto API (supported in Node 20+, Deno, and modern browsers).
 */
export async function computeAudioManifestDigest(audioManifest) {
  const canonical = Object.keys(audioManifest || {})
    .sort()
    .map((key) => {
      const r = audioManifest[key];
      return `${key}|${r?.sha256 || ""}|${r?.url || ""}`;
    })
    .join("\n");
  const bytes = new TextEncoder().encode(canonical);
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
