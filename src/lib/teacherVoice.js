// src/lib/teacherVoice.js
// Pengurus Audio Suara Guru Sebenar (Gemini Audio Generation via /api/tts + Storan Kekal Base44)
// Menggunakan Gemini Audio (Aoede/Kore/Charon) secara eksklusif — TIADA lagi suara robotik pelayar (speechSynthesis).
// Menyokong kawalan penuh Main (Play), Jeda (Pause), Sambung (Resume), dan Ulang (Replay).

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
let lastPlayRequest = null;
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
    } catch {
      // Abaikan ralat pause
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
      // Teruskan ke sandaran elemen <audio>
    }
  }

  if (currentAudio) {
    try {
      setState({ status: "playing" });
      await currentAudio.play();
    } catch {
      // Abaikan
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

async function requestGeminiAudioFromServer({
  text,
  voiceId,
  ageTierId,
  mode,
  signal,
}) {
  const endpoints = ["/api/tts", "/api/teacher-voice"];
  let lastError = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    const endpoint = endpoints[attempt % endpoints.length];
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Accept: "audio/wav, application/json",
        },
        body: JSON.stringify({
          text,
          voiceId,
          ageTierId,
          mode,
        }),
        signal,
      });

      const contentType = (response.headers.get("content-type") || "").toLowerCase();

      // Laluan pantas: terima binari WAV terus daripada pelayan Gemini TTS
      if (response.ok && contentType.includes("audio/")) {
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength > 44) {
          return {
            bytes: new Uint8Array(buffer),
            mimeType: contentType.split(";")[0] || "audio/wav",
          };
        }
      }

      // Laluan JSON (serasi ke belakang atau ralat berstruktur)
      if (contentType.includes("application/json")) {
        const data = await response.json().catch(() => ({}));
        if (response.ok && data?.audioBase64) {
          return {
            bytes: base64ToUint8Array(data.audioBase64),
            mimeType: data.mimeType || "audio/wav",
          };
        }
        const err = new Error(
          data?.error || `Pelayan suara memulangkan ralat (HTTP ${response.status}).`
        );
        err.status = response.status;
        throw err;
      }

      // Jika bukan audio dan bukan JSON (cth. 502/503/504 atau hos statik 404)
      const err = new Error(
        response.status === 404
          ? "Pelayan suara Gemini (/api/tts) tidak ditemui pada hos ini. Sila terbitkan pelajaran dengan audio kekal Base44 terlebih dahulu."
          : `Pelayan suara tidak memberi jawapan audio yang sah (HTTP ${response.status}).`
      );
      err.status = response.status;
      err.retryable = response.status >= 500 || response.status === 404;
      throw err;
    } catch (err) {
      if (err?.name === "AbortError") throw err;
      lastError = err;
      const shouldRetry =
        attempt === 0 && (err instanceof TypeError || err?.retryable || err?.status >= 500);
      if (shouldRetry) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error("Gagal menghubungi pelayan suara Gemini.");
}

export async function speakAsTeacher({
  id = "default",
  text = "",
  studentName = "Adik",
  ageTierId = "early_primary",
  mode = "note",
} = {}) {
  if (typeof window === "undefined") return;

  if (state.activeId === id && state.status === "paused") {
    await resumeTeacherVoice();
    return;
  }

  if (state.activeId === id && state.status === "playing") {
    pauseTeacherVoice();
    return;
  }

  if (state.activeId === id && state.status === "loading") {
    stopTeacherVoice();
    return;
  }

  const preparedText = normalizeSpeechText(text, studentName);
  const canonicalText = normalizeSpeechText(text, "Adik");

  if (!preparedText) return;

  lastPlayRequest = { id, text, studentName, ageTierId, mode };

  // Buka kunci AudioContext SEGERAK di dalam klik pengguna (sebelum sebarang await)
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
      // Teruskan ke janaan masa nyata Gemini Audio (/api/tts)
    }
  }

  // 3. Janaan suara guru sebenar melalui Gemini Audio (/api/tts) — tiada suara robotik pelayar
  try {
    const { bytes, mimeType } = await requestGeminiAudioFromServer({
      text: preparedText,
      voiceId,
      ageTierId,
      mode,
      signal: controller.signal,
    });

    if (seq !== requestSeq) return;
    currentAbortController = null;

    rememberCachedAudio(exactHash, { bytes, mimeType });
    await playAudioBytes(bytes, mimeType, seq, id);
  } catch (err) {
    if (err?.name === "AbortError" || seq !== requestSeq) return;
    currentAbortController = null;
    setState({ status: "idle", activeId: null });
    showVoiceError(
      "Suara Guru Gemini Tidak Dapat Dimainkan",
      err?.message || "Sambungan ke pelayan suara guru terganggu. Sila tekan Dengar sekali lagi."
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
