export const SCHOOL_LEVELS = Object.freeze([
  ...Array.from({ length: 6 }, (_, i) => "Tahun " + (i + 1)),
  ...Array.from({ length: 5 }, (_, i) => "Tingkatan " + (i + 1)),
]);

export function childSetupInput(input = {}) {
  const field = (key, max) => typeof input[key] === "string" ? input[key].trim().slice(0, max) : "";
  const nickname = field("nickname", 60);
  const grade = field("grade", 20);
  const pin = typeof input.pin === "string" ? input.pin : "";
  if (!nickname) return { error: "Masukkan nama panggilan anak.", field: "nickname" };
  if (!SCHOOL_LEVELS.includes(grade)) return { error: "Pilih tahun atau tingkatan anak.", field: "grade" };
  if (!/^\d{4}$/.test(pin)) return { error: "PIN Murid mesti tepat 4 digit.", field: "pin" };
  if (input.pinConfirmation !== pin) return { error: "Kedua-dua PIN Murid mesti sepadan.", field: "pinConfirmation" };
  return { nickname, grade, pin, fullName: field("fullName", 120), schoolName: field("schoolName", 120), className: field("className", 60) };
}
export function childSetupIssue(profile) {
  if (!SCHOOL_LEVELS.includes(profile?.education_level || profile?.school_year)) return "level";
  return profile?.pin_ready === false ? "pin" : null;
}
export function childSetupReceipt(result, expected) {
  const child = result?.student;
  return result?.success === true && result?.profile_ready === true && child?.id && child?.student_id &&
    child?.pin_ready === true && child.education_level === expected.grade && child.nickname === expected.nickname ? child : null;
}
