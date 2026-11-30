// src/lib/teacherVoice.js
// Pengurus Audio Suara Guru Sebenar (Gemini TTS melalui /api/tts)
// Menyokong pemilihan Cikgu Aisyah / Cikgu Hakim, cache audio pantas & kawalan mula/henti

import { useEffect, useState } from "react";
import { toast } from "sonner";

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
const MAX_CLIENT_CACHE = 40;

const audioUrlCache = new Map();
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

let currentAudio = null;
let currentAbortController = null;
let requestSeq = 0;

function emit() {
  const snapshot = { ...state };
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // Ignore subscriber error
    }
  });
}

function setState(patch) {
  state = { ...state, ...patch };
  emit();
}

function rememberCachedUrl(key, url) {
  if (audioUrlCache.has(key)) {
    audioUrlCache.delete(key);
  } else if (audioUrlCache.size >= MAX_CLIENT_CACHE) {
    const oldestKey = audioUrlCache.keys().next().value;
    if (oldestKey) {
      const oldestUrl = audioUrlCache.get(oldestKey);
      audioUrlCache.delete(oldestKey);
      if (oldestUrl) {
        try {
          URL.revokeObjectURL(oldestUrl);
        } catch {
          // Ignore revoke error
        }
      }
    }
  }
  audioUrlCache.set(key, url);
}

function base64ToBlobUrl(base64, mimeType = "audio/wav") {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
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
    // Ignore storage error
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
      // Ignore abort error
    }
    currentAbortController = null;
  }

  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.onended = null;
      currentAudio.onerror = null;
    } catch {
      // Ignore audio cleanup error
    }
    currentAudio = null;
  }

  if (typeof window !== "undefined" && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speechSynthesis cancel error
    }
  }

  if (state.status !== "idle" || state.activeId !== null) {
    setState({ status: "idle", activeId: null });
  }
}

async function playAudioUrl(url, seq, id) {
  const audio = new Audio(url);
  currentAudio = audio;

  audio.onended = () => {
    if (seq !== requestSeq) return;
    currentAudio = null;
    setState({ status: "idle", activeId: null });
  };

  audio.onerror = () => {
    if (seq !== requestSeq) return;
    currentAudio = null;
    setState({ status: "idle", activeId: null });
    toast.error("Audio suara guru tidak dapat dimainkan pada pelayar ini.");
  };

  setState({ status: "playing", activeId: id });
  await audio.play();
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

  stopTeacherVoice();
  const seq = requestSeq;
  const voiceId = state.voiceId;
  const cacheKey = `${voiceId}|${ageTierId}|${mode}|${preparedText}`;

  const cachedUrl = audioUrlCache.get(cacheKey);
  if (cachedUrl) {
    try {
      await playAudioUrl(cachedUrl, seq, id);
      return;
    } catch {
      audioUrlCache.delete(cacheKey);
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

    const data = await response.json().catch(() => ({}));

    if (seq !== requestSeq) return;
    currentAbortController = null;

    if (!response.ok || !data?.audioBase64) {
      setState({ status: "idle", activeId: null });
      toast.error(
        data?.error || "Suara guru tidak dapat dijana buat masa ini. Sila cuba lagi."
      );
      return;
    }

    const objectUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || "audio/wav");
    rememberCachedUrl(cacheKey, objectUrl);
    await playAudioUrl(objectUrl, seq, id);
  } catch (err) {
    if (err?.name === "AbortError" || seq !== requestSeq) return;
    currentAbortController = null;
    setState({ status: "idle", activeId: null });
    toast.error("Sambungan ke pelayan suara guru terganggu. Sila cuba sebentar lagi.");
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
