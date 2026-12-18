import { base44 } from "@/api/base44Client";
import { getChildSessionToken } from "@/lib/childSessionToken";

const READ_ACTIONS = new Set(["inbox", "list"]);
const READ_CACHE_TTL_MS = 10_000;
const REFRESH_THROTTLE_MS = 2_000;

const readCache = new Map();
const inFlight = new Map();

function cacheKey(action, payload) {
  return `${action}:${payload?.viewer || "parent"}:${payload?.student_id || ""}`;
}

export function clearFamilyPortalCache() {
  readCache.clear();
}

export async function familyPortal(action, payload = {}) {
  const isRead = READ_ACTIONS.has(action);
  const key = isRead ? cacheKey(action, payload) : null;

  if (isRead && key) {
    const cached = readCache.get(key);
    if (cached && Date.now() - cached.at < READ_CACHE_TTL_MS) {
      return cached.data;
    }
    const existing = inFlight.get(key);
    if (existing) return existing;
  } else {
    readCache.clear();
  }

  const token = payload.viewer === "student" ? getChildSessionToken() : null;
  const run = (async () => {
    try {
      const response = await base44.functions.invoke("familyPortal", {
        action, ...payload, ...(token ? { child_session_token: token } : {}),
      });
      const data = response?.data ?? response;
      if (data?.success !== true) throw new Error(data?.error || "Status belum dapat disahkan.");
      if (isRead && key) {
        readCache.set(key, { at: Date.now(), data });
      }
      return data;
    } catch (error) {
      throw new Error(error?.response?.data?.error || error?.message || "Sila cuba muat semula.");
    } finally {
      if (isRead && key) inFlight.delete(key);
    }
  })();

  if (isRead && key) inFlight.set(key, run);
  return run;
}

export function onPortalRefresh(callback) {
  let lastRun = 0;
  const refresh = () => {
    if (document.visibilityState !== "visible") return;
    const now = Date.now();
    if (now - lastRun < REFRESH_THROTTLE_MS) return;
    lastRun = now;
    void callback();
  };
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.removeEventListener("focus", refresh);
    document.removeEventListener("visibilitychange", refresh);
  };
}
