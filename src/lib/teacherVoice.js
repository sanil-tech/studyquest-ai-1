// src/lib/teacherVoice.js
// Pengurus Audio Suara Guru Sebenar (Gemini Audio Generation via /api/tts + Storan Kekal Base44)
// Menyokong kawalan penuh Main (Play), Jeda (Pause), Sambung (Resume), dan Ulang (Replay)

import { useEffect, useState } from "react";
import { toast } from "@/components/ui/use-toast";

export const AUDIO_ACCENT_VERSION = "my-v3";

export const TEACHER_VOICES = [
  {
    id: "cikgu_aisyah",
    name: "Cikgu Aisyah",
    subtitle: "Suara guru perempuan · penyayang, ceria & sabar",
  },
  {
    id: "cikgu_hakim",
    name: "Cikgu Hakim",
    subtitle: "Suara guru lelaki · tenang, mesra & jelas",
  },
];

const VOICE_STORAGE_KEY = "studyquest_teacher_voice_id";
const MAX_CLIENT_CACHE = 50;

const audioBytesCache = new Map(); // hash -> { bytes: Uint8Array, mimeType: string }
const preGeneratedManifest = new Map(); // hash -> { url: string, voiceId?: string, mode?: string }
const listeners = new Set();

function loadSavedVoiceId() {
  try {
    if (typeof window === "undefined") return "cikgu_aisyah";
    const saved = window.localStorage.getItem(VOICE_STORAGE_KEY);
    return saved === "cikgu_hakim" ? "cikgu_hakim" : "cikgu_aisyah";
  } catch {
    return "cikgu_aisyah";
  }
}

let state = {
  status: "idle", // "idle" | "loading" | "playing" | "paused"
  activeId: null,
  voiceId: loadSavedVoiceId(),
};

let sharedAudioCtx = null;
let currentSourceNode = null;
let currentAudioBuffer = null;
let currentStartedAt = 0;
let currentPausedOffset = 0;
let currentSeq = 0;
let currentClipId = null;

let currentAudio = null;
let currentAudioObjectUrl = null;
let currentAbortController = null;
let lastPlayRequest = null; // { id, text, studentName, ageTierId, mode }
let requestSeq = 0;

export function normalizeSpeechText(text = "", studentName = "Adik") {
  return String(text || "")
    .replace(/\{student_name\}/g, studentName || "Adik")
    .replace(/\s+/g, " ")
    .trim();
}

export function computeClipHash({
  text = "",
  voiceId = "cikgu_aisyah",
  ageTierId = "early_primary",
  mode = "note",
} = {}) {
  const normalizedVoice = voiceId === "cikgu_hakim" ? "cikgu_hakim" : "cikgu_aisyah";
  const normalizedTier =
    ageTierId === "upper_primary" || ageTierId === "secondary"
      ? ageTierId
      : "early_primary";
  const normalizedMode =
    mode === "story" || mode === "quiz" || mode === "summary" ? mode : "note";
  const normalizedText = normalizeSpeechText(text, "Adik");

  const input = `${AUDIO_ACCENT_VERSION}|${normalizedVoice}|${normalizedTier}|${normalizedMode}|${normalizedText}`;

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const hex1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const hex2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `${AUDIO_ACCENT_VERSION}_${normalizedVoice}_${hex1}${hex2}`;
}

export function registerPreGeneratedAudioManifest(manifestObj) {
  if (!manifestObj || typeof manifestObj !== "object") return;
  Object.entries(manifestObj).forEach(([hash, entry]) => {
    const url = typeof entry === "string" ? entry : entry?.url;
    if (hash && typeof url === "string" && /^https?:\/\//i.test(url)) {
      preGeneratedManifest.set(hash, {
        url,
        voiceId: typeof entry === "object" ? entry.voiceId : undefined,
        mode: typeof entry === "object" ? entry.mode : undefined,
      });
    }
  });
}

function emit() {
  const snapshot = { ...state };
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // Abaikan ralat pendengar UI
    }
  });
}

function setState(patch) {
  state = { ...state, ...patch };
  emit();
}

function showVoiceError(title, description) {
  toast({
    title,
    description,
    variant: "destructive",
  });
}

function rememberCachedAudio(key, entry) {
  if (audioBytesCache.has(key)) {
    audioBytesCache.delete(key);
  } else if (audioBytesCache.size >= MAX_CLIENT_CACHE) {
    const oldestKey = audioBytesCache.keys().next().value;
    if (oldestKey) audioBytesCache.delete(oldestKey);
  }
  audioBytesCache.set(key, entry);
}

export function base64ToUint8Array(base64) {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function ensureUnlockedAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    const silentBuffer = sharedAudioCtx.createBuffer(1, 1, 22050);
    const silentSource = sharedAudioCtx.createBufferSource();
    silentSource.buffer = silentBuffer;
    silentSource.connect(sharedAudioCtx.destination);
    silentSource.start(0);
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function parsePcmWavToAudioBuffer(ctx, uint8) {
  const view = new DataView(uint8.buffer, uint8.byteOffset, uint8.byteLength);
  if (uint8.byteLength < 44) return null;

  const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
  const wave = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
  if (riff !== "RIFF" || wave !== "WAVE") return null;

  let offset = 12;
  let audioFormat = 1;
  let numChannels = 1;
  let sampleRate = 24000;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataSize = 0;

  while (offset + 8 <= uint8.byteLength) {
    const chunkId = String.fromCharCode(
      view.getUint8(offset),
      view.getUint8(offset + 1),
      view.getUint8(offset + 2),
      view.getUint8(offset + 3)
    );
    const chunkSize = view.getUint32(offset + 4, true);
    const chunkStart = offset + 8;

    if (chunkId === "fmt " && chunkStart + 16 <= uint8.byteLength) {
      audioFormat = view.getUint16(chunkStart, true);
      numChannels = view.getUint16(chunkStart + 2, true);
      sampleRate = view.getUint32(chunkStart + 4, true);
      bitsPerSample = view.getUint16(chunkStart + 14, true);
    } else if (chunkId === "data") {
      dataOffset = chunkStart;
      dataSize = Math.min(chunkSize, uint8.byteLength - chunkStart);
      break;
    }

    offset = chunkStart + chunkSize + (chunkSize % 2);
  }

  if (audioFormat !== 1 || bitsPerSample !== 16 || dataOffset < 0 || dataSize <= 0) {
    return null;
  }

  const bytesPerSample = bitsPerSample / 8;
  const frameCount = Math.floor(dataSize / (bytesPerSample * numChannels));
  if (frameCount <= 0) return null;

  const audioBuffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let ch = 0; ch < numChannels; ch++) {
    const channelData = audioBuffer.getChannelData(ch);
    let pos = dataOffset + ch * bytesPerSample;
    const stride = numChannels * bytesPerSample;
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = view.getInt16(pos, true) / 32768;
      pos += stride;
    }
  }
  return audioBuffer;
}

async function decodeBytesToAudioBuffer(ctx, uint8) {
  try {
    const copy = uint8.buffer.slice(uint8.byteOffset, uint8.byteOffset + uint8.byteLength);
    return await ctx.decodeAudioData(copy);
  } catch {
    return parsePcmWavToAudioBuffer(ctx, uint8);
  }
}

function stopActiveSourceNodeOnly() {
  if (currentSourceNode) {
    try {
      currentSourceNode.onended = null;
      currentSourceNode.stop();
      currentSourceNode.disconnect();
    } catch {
      // Abaikan jika sumber telah berhenti
    }
    currentSourceNode = null;
  }
}

function startBufferFromOffset(ctx, buffer, offsetSec, seq, id) {
  stopActiveSourceNodeOnly();
  const safeOffset = Math.max(0, Math.min(offsetSec, Math.max(0, buffer.duration - 0.05)));

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);

  currentSourceNode = source;
  currentAudioBuffer = buffer;
  currentSeq = seq;
  currentClipId = id;
  currentStartedAt = ctx.currentTime - safeOffset;
  currentPausedOffset = safeOffset;

  source.onended = () => {
    if (seq !== requestSeq) return;
    // Hanya tukar kepada idle jika tidak sedang dijeda
    if (state.status === "paused") return;
    currentSourceNode = null;
    currentPausedOffset = 0;
    setState({ status: "idle", activeId: null });
  };

  setState({ status: "playing", activeId: id });
  source.start(0, safeOffset);
}

export function getTeacherVoiceState() {
  return { ...state };
}

export function subscribeTeacherVoice(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setTeacherVoiceId(voiceId) {
  const normalized = voiceId === "cikgu_hakim" ? "cikgu_hakim" : "cikgu_aisyah";
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(VOICE_STORAGE_KEY, normalized);
    }
  } catch {
    // Abaikan ralat localStorage
  }
  stopTeacherVoice();
  setState({ voiceId: normalized });
}

export function pauseTeacherVoice() {
  if (state.status !== "playing") return;

  if (sharedAudioCtx && currentSourceNode && currentAudioBuffer) {
    const elapsed = Math.max(0, sharedAudioCtx.currentTime - currentStartedAt);
    currentPausedOffset = Math.min(elapsed, currentAudioBuffer.duration);
    stopActiveSourceNodeOnly();
    setState({ status: "paused" });
    return;
  }

  if (currentAudio) {
    try {
      currentAudio.pause();
      setState({ status: "paused" });
      return;
    } catch {
      // Abaikan ralat pause
    }
  }

  if (typeof window !== "undefined" && window.speechSynthesis && window.speechSynthesis.speaking) {
    try {
      window.speechSynthesis.pause();
      setState({ status: "paused" });
    } catch {
      stopTeacherVoice();
    }
  }
}

export async function resumeTeacherVoice() {
  if (state.status !== "paused") return;

  const ctx = sharedAudioCtx || ensureUnlockedAudioContext();
  if (ctx && currentAudioBuffer && currentClipId) {
    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      startBufferFromOffset(ctx, currentAudioBuffer, currentPausedOffset, currentSeq, currentClipId);
      return;
    } catch {
      // Teruskan ke sandaran
    }
  }

  if (currentAudio) {
    try {
      setState({ status: "playing" });
      await currentAudio.play();
      return;
    } catch {
      // Abaikan
    }
  }

  if (typeof window !== "undefined" && window.speechSynthesis && window.speechSynthesis.paused) {
    try {
      window.speechSynthesis.resume();
      setState({ status: "playing" });
    } catch {
      stopTeacherVoice();
    }
  }
}

export async function replayTeacherVoice(params) {
  const target = params || lastPlayRequest;
  if (!target) return;

  const ctx = sharedAudioCtx || ensureUnlockedAudioContext();
  if (
    ctx &&
    currentAudioBuffer &&
    currentClipId &&
    (!params || params.id === currentClipId) &&
    (state.status === "playing" || state.status === "paused")
  ) {
    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      startBufferFromOffset(ctx, currentAudioBuffer, 0, currentSeq, currentClipId);
      return;
    } catch {
      // Jatuh semula ke speakAsTeacher
    }
  }

  if (
    currentAudio &&
    currentClipId &&
    (!params || params.id === currentClipId) &&
    (state.status === "playing" || state.status === "paused")
  ) {
    try {
      currentAudio.currentTime = 0;
      setState({ status: "playing", activeId: currentClipId });
      await currentAudio.play();
      return;
    } catch {
      // Jatuh semula ke speakAsTeacher
    }
  }

  stopTeacherVoice();
  await speakAsTeacher(target);
}

export function stopTeacherVoice() {
  requestSeq += 1;

  if (currentAbortController) {
    try {
      currentAbortController.abort();
    } catch {
      // Abaikan ralat batal
    }
    currentAbortController = null;
  }

  stopActiveSourceNodeOnly();
  currentAudioBuffer = null;
  currentPausedOffset = 0;
  currentClipId = null;

  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.onended = null;
      currentAudio.onerror = null;
    } catch {
      // Abaikan ralat pembersihan audio
    }
    currentAudio = null;
  }

  if (currentAudioObjectUrl) {
    try {
      URL.revokeObjectURL(currentAudioObjectUrl);
    } catch {
      // Abaikan ralat revoke
    }
    currentAudioObjectUrl = null;
  }

  if (typeof window !== "undefined" && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Abaikan ralat speechSynthesis
    }
  }

  if (state.status !== "idle" || state.activeId !== null) {
    setState({ status: "idle", activeId: null });
  }
}

async function playAudioBytes(bytes, mimeType, seq, id) {
  if (seq !== requestSeq) return;

  const ctx = sharedAudioCtx || ensureUnlockedAudioContext();
  if (ctx) {
    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      const audioBuffer = await decodeBytesToAudioBuffer(ctx, bytes);
      if (seq !== requestSeq) return;

      if (audioBuffer) {
        startBufferFromOffset(ctx, audioBuffer, 0, seq, id);
        return;
      }
    } catch {
      // Teruskan ke sandaran elemen <audio>
    }
  }

  if (seq !== requestSeq) return;
  const blob = new Blob([bytes], { type: mimeType || "audio/wav" });
  const objectUrl = URL.createObjectURL(blob);
  currentAudioObjectUrl = objectUrl;

  const audio = new Audio(objectUrl);
  audio.preload = "auto";
  currentAudio = audio;
  currentClipId = id;

  audio.onended = () => {
    if (seq !== requestSeq) return;
    currentAudio = null;
    if (currentAudioObjectUrl) {
      URL.revokeObjectURL(currentAudioObjectUrl);
      currentAudioObjectUrl = null;
    }
    setState({ status: "idle", activeId: null });
  };

  audio.onerror = () => {
    if (seq !== requestSeq) return;
    currentAudio = null;
    setState({ status: "idle", activeId: null });
    showVoiceError(
      "Audio Tidak Dapat Dimainkan",
      "Pelayar ini menyekat main balik audio. Sila pastikan bunyi peranti diaktifkan dan cuba lagi."
    );
  };

  setState({ status: "playing", activeId: id });
  await audio.play();
}

function speakWithBrowserFallback(text, voiceId, ageTierId, seq, id) {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    setState({ status: "idle", activeId: null });
    showVoiceError(
      "Suara Tidak Disokong",
      "Pelayar ini tidak menyokong main balik suara automatik."
    );
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices() || [];
    const preferred =
      voices.find((v) => /ms[-_]?MY/i.test(v.lang)) ||
      voices.find((v) => /malay|melayu/i.test(v.name) && !/indonesia/i.test(v.name)) ||
      voices.find((v) => /^ms\b/i.test(v.lang)) ||
      null;

    if (preferred) {
      utterance.voice = preferred;
      utterance.lang = preferred.lang;
    } else {
      utterance.lang = "ms-MY";
    }

    utterance.rate = ageTierId === "early_primary" ? 0.88 : 0.96;
    utterance.pitch = voiceId === "cikgu_hakim" ? 0.92 : 1.06;

    utterance.onend = () => {
      if (seq !== requestSeq) return;
      setState({ status: "idle", activeId: null });
    };
    utterance.onerror = () => {
      if (seq !== requestSeq) return;
      setState({ status: "idle", activeId: null });
    };

    setState({ status: "playing", activeId: id });
    window.speechSynthesis.speak(utterance);
  } catch {
    setState({ status: "idle", activeId: null });
    showVoiceError(
      "Suara Guru Tidak Berfungsi",
      "Sila pastikan audio pelayar diaktifkan dan cuba tekan butang Dengar sekali lagi."
    );
  }
}

export async function speakAsTeacher({
  id = "default",
  text = "",
  studentName = "Adik",
  ageTierId = "early_primary",
  mode = "note",
} = {}) {
  if (typeof window === "undefined") return;

  // Jika klip yang sama sedang dijeda, sambung semula main balik
  if (state.activeId === id && state.status === "paused") {
    await resumeTeacherVoice();
    return;
  }

  // Jika klip yang sama sedang dimainkan, jedakan
  if (state.activeId === id && state.status === "playing") {
    pauseTeacherVoice();
    return;
  }

  // Jika klip yang sama sedang dimuatkan, hentikan
  if (state.activeId === id && state.status === "loading") {
    stopTeacherVoice();
    return;
  }

  const preparedText = normalizeSpeechText(text, studentName);
  const canonicalText = normalizeSpeechText(text, "Adik");

  if (!preparedText) return;

  lastPlayRequest = { id, text, studentName, ageTierId, mode };

  // Buka kunci enjin audio SEGERAK di dalam klik pengguna (sebelum sebarang await)
  ensureUnlockedAudioContext();

  stopTeacherVoice();
  const seq = requestSeq;
  const voiceId = state.voiceId;

  const exactHash = computeClipHash({ text: preparedText, voiceId, ageTierId, mode });
  const canonicalHash = computeClipHash({ text: canonicalText, voiceId, ageTierId, mode });

  // 1. Semak cache memori pelayar dahulu (serta-merta)
  const cached = audioBytesCache.get(exactHash) || audioBytesCache.get(canonicalHash);
  if (cached) {
    try {
      await playAudioBytes(cached.bytes, cached.mimeType, seq, id);
      return;
    } catch {
      audioBytesCache.delete(exactHash);
      audioBytesCache.delete(canonicalHash);
    }
  }

  const controller = new AbortController();
  currentAbortController = controller;
  setState({ status: "loading", activeId: id });

  // 2. Semak fail audio kekal (pra-jana Base44) yang sepadan dengan cincangan teks terkini
  const permanentEntry =
    preGeneratedManifest.get(exactHash) || preGeneratedManifest.get(canonicalHash);

  if (permanentEntry?.url) {
    try {
      const fileRes = await fetch(permanentEntry.url, { signal: controller.signal });
      if (fileRes.ok) {
        const buffer = await fileRes.arrayBuffer();
        if (seq !== requestSeq) return;
        currentAbortController = null;
        const bytes = new Uint8Array(buffer);
        const mimeType = fileRes.headers.get("content-type") || "audio/wav";
        rememberCachedAudio(canonicalHash, { bytes, mimeType });
        await playAudioBytes(bytes, mimeType, seq, id);
        return;
      }
    } catch (err) {
      if (err?.name === "AbortError" || seq !== requestSeq) return;
      // Teruskan ke janaan masa nyata /api/tts
    }
  }

  // 3. Janaan masa nyata melalui Gemini Audio (/api/tts)
  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: preparedText,
        voiceId,
        ageTierId,
        mode,
      }),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await response.json().catch(() => ({})) : null;

    if (seq !== requestSeq) return;
    currentAbortController = null;

    if (response.status === 404 || !isJson) {
      speakWithBrowserFallback(preparedText, voiceId, ageTierId, seq, id);
      return;
    }

    if (!response.ok || !data?.audioBase64) {
      setState({ status: "idle", activeId: null });
      showVoiceError(
        "Suara Guru Tidak Dapat Dijana",
        data?.error || "Perkhidmatan suara guru mengalami ralat sementara. Sila cuba lagi."
      );
      return;
    }

    const bytes = base64ToUint8Array(data.audioBase64);
    const mimeType = data.mimeType || "audio/wav";
    rememberCachedAudio(exactHash, { bytes, mimeType });
    await playAudioBytes(bytes, mimeType, seq, id);
  } catch (err) {
    if (err?.name === "AbortError" || seq !== requestSeq) return;
    currentAbortController = null;

    if (err instanceof TypeError) {
      speakWithBrowserFallback(preparedText, voiceId, ageTierId, seq, id);
      return;
    }

    setState({ status: "idle", activeId: null });
    showVoiceError(
      "Main Balik Suara Terganggu",
      "Sila pastikan bunyi pelayar tidak disenyapkan dan tekan butang Dengar semula."
    );
  }
}

export function useTeacherVoice() {
  const [voiceState, setVoiceState] = useState(() => getTeacherVoiceState());

  useEffect(() => {
    return subscribeTeacherVoice(setVoiceState);
  }, []);

  return {
    ...voiceState,
    speak: speakAsTeacher,
    pause: pauseTeacherVoice,
    resume: resumeTeacherVoice,
    replay: replayTeacherVoice,
    stop: stopTeacherVoice,
    setVoiceId: setTeacherVoiceId,
  };
}
