export const STUDENT_PORTRAIT_CHANGED = "studyquest-student-portrait";
const pictorial = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u20E3]/u;
function cosmetic(value, preset) {
  if (typeof value !== "string" || !value.trim() || value.length > 40) return null;
  if (value.startsWith("css-avatar:")) {
    const art = preset(value);
    return art ? { ...art, source: value, kind: "preset" } : null;
  }
  if (pictorial.test(value) && !/[\p{L}<>]/u.test(value.replaceAll(/\p{Regional_Indicator}/gu, ""))) return { kind: "emoji", emoji: value, source: value };
  return null;
}
function photoUrl(value) {
  if (typeof value !== "string" || !/^https:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.username || url.password ? null : url.href;
  } catch { return null; }
}
export function studentPortrait(profile, preset = () => null, { allowPhoto = true, placeholder = "🦧" } = {}) {
  const choice = [profile?.profile_picture_url, profile?.selected_avatar, profile?.avatar_emoji, profile?.avatar]
    .map(value => cosmetic(value, preset)).find(Boolean) || { kind: "emoji", emoji: placeholder, source: "" };
  const src = allowPhoto && photoUrl(profile?.profile_picture_url);
  return src ? { kind: "photo", src, fallback: choice } : choice;
}
export function portraitUpdate(saved, expectedId) {
  if (!expectedId || saved?.id !== expectedId || !Object.hasOwn(saved, "profile_picture_url")) return null;
  return { profile_picture_url: saved.profile_picture_url || "", selected_avatar: saved.selected_avatar || saved.avatar_emoji || "",
    avatar_emoji: saved.avatar_emoji || saved.selected_avatar || "" };
}
export function notifyStudentPortrait(id) {
  if (typeof window === "undefined" || !id) return;
  window.dispatchEvent(new CustomEvent(STUDENT_PORTRAIT_CHANGED, { detail: id }));
  try { localStorage.setItem(STUDENT_PORTRAIT_CHANGED, JSON.stringify({ id, at: Date.now() })); } catch { /* storage optional */ }
}
