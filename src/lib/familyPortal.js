import { base44 } from "@/api/base44Client";
import { getChildSessionToken } from "@/lib/childSessionToken";

export async function familyPortal(action, payload = {}) {
  const token = payload.viewer === "student" ? getChildSessionToken() : null;
  try {
    const response = await base44.functions.invoke("familyPortal", {
      action, ...payload, ...(token ? { child_session_token: token } : {}),
    });
    const data = response?.data ?? response;
    if (data?.success !== true) throw new Error(data?.error || "Status belum dapat disahkan.");
    return data;
  } catch (error) {
    throw new Error(error?.response?.data?.error || error?.message || "Sila cuba muat semula.");
  }
}

export function onPortalRefresh(callback) {
  const refresh = () => { if (document.visibilityState === "visible") void callback(); };
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.removeEventListener("focus", refresh);
    document.removeEventListener("visibilitychange", refresh);
  };
}
