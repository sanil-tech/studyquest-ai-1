// src/lib/teacherVoice.js
// Pengurus Audio Suara Guru Sebenar (Gemini TTS melalui /api/tts + Web Audio API unlock)
// Menyokong Cikgu Aisyah / Cikgu Hakim, cache audio pantas, penyahkodan WAV tahan pelayar,
// dan sandaran suara pelayar jika hos statik tidak menjalankan pelayan /api/tts.

import { useEffect, useState } from "react";
import { toast } from "@/components/ui/use-toast";

export const TEACHER_VOICES = [
  {
    id: "cikgu_aisyah",
    name: "Cikgu Aisyah",
    subtitle: "Suara guru perempuan · lembut & mesra",
  },
  {
    id: "cikgu_hakim",
    name: "Cikgu Hakim",
    subtitle: "Suara guru lelaki · tenang & jelas",
  },
];

const VOICE_STORAGE_KEY = "studyquest_teacher_voice_id";
const CLIENT_CACHE_VERSION = "my-v2";
const MAX_CLIENT_CACHE = 40;

const audioBytesCache = new Map(); // cacheKey -> { bytes: Uint8Array, mimeType: string }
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
  status: "idle", // "idle" | "loading" | "playing"
  activeId: null,
  voiceId: loadSavedVoiceId(),
};

let sharedAudioCtx = null;
let currentSourceNode = null;
let currentAudio = null;
let currentAudioObjectUrl = null;
let currentAbortController = null;
let requestSeq = 0;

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

function base64ToUint8Array(base64) {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Membuka kunci AudioContext secara segerak sewaktu klik pengguna
 * supaya pelayar/iframe tidak menyekat main balik audio selepas panggilan fetch() tidak segerak.
 */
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
    // Mainkan 1 sampel senyap secara segerak untuk mengesahkan gerak isyarat pengguna (iOS/Safari/iframe)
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

/**
 * Penyahkod PCM WAV (16-bit) secara langsung sebagai sandaran jika decodeAudioData
 * menolak header RIFF tertentu (contoh: chunk tambahan atau kadar sampel 24kHz pada pelayar lama).
 */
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

  // Laluan Utama: Web Audio API yang telah dibuka kunci (kebal terhadap sekatan autoplay selepas fetch)
  const ctx = sharedAudioCtx || ensureUnlockedAudioContext();
  if (ctx) {
    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      const audioBuffer = await decodeBytesToAudioBuffer(ctx, bytes);
      if (seq !== requestSeq) return;

      if (audioBuffer) {
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        currentSourceNode = source;

        source.onended = () => {
          if (seq !== requestSeq) return;
          currentSourceNode = null;
          setState({ status: "idle", activeId: null });
        };

        setState({ status: "playing", activeId: id });
        source.start(0);
        return;
      }
    } catch {
      // Teruskan ke sandaran elemen <audio>
    }
  }

  // Laluan Sandaran: Elemen HTMLAudioElement
  if (seq !== requestSeq) return;
  const blob = new Blob([bytes], { type: mimeType || "audio/wav" });
  const objectUrl = URL.createObjectURL(blob);
  currentAudioObjectUrl = objectUrl;

  const audio = new Audio(objectUrl);
  audio.preload = "auto";
  currentAudio = audio;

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

/**
 * Sandaran suara pelayar (hanya digunakan jika hos statik tidak mempunyai pelayan /api/tts).
 */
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

  // Ketik semula butang yang sama akan menghentikan bacaan
  if (state.activeId === id && (state.status === "loading" || state.status === "playing")) {
    stopTeacherVoice();
    return;
  }

  const preparedText = String(text || "")
    .replace(/\{student_name\}/g, studentName || "Adik")
    .replace(/\s+/g, " ")
    .trim();

  if (!preparedText) return;

  // Buka kunci enjin audio SEGERAK di dalam klik pengguna (sebelum sebarang await)
  ensureUnlockedAudioContext();

  stopTeacherVoice();
  const seq = requestSeq;
  const voiceId = state.voiceId;
  const cacheKey = `${CLIENT_CACHE_VERSION}|${voiceId}|${ageTierId}|${mode}|${preparedText}`;

  const cached = audioBytesCache.get(cacheKey);
  if (cached) {
    try {
      await playAudioBytes(cached.bytes, cached.mimeType, seq, id);
      return;
    } catch {
      audioBytesCache.delete(cacheKey);
    }
  }

  const controller = new AbortController();
  currentAbortController = controller;
  setState({ status: "loading", activeId: id });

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

    // Jika aplikasi dijalankan di hos statik tanpa endpoint /api/tts (404 / HTML SPA)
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
    rememberCachedAudio(cacheKey, { bytes, mimeType });
    await playAudioBytes(bytes, mimeType, seq, id);
  } catch (err) {
    if (err?.name === "AbortError" || seq !== requestSeq) return;
    currentAbortController = null;

    // Jika pelayan tempatan tidak dapat dicapai, cuba sandaran suara pelayar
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
    stop: stopTeacherVoice,
    setVoiceId: setTeacherVoiceId,
  };
}
