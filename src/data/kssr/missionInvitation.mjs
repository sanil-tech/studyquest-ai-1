const genericNames = /^(?:adik|pelajar|pengembara|petualang cilik)$/iu;

// Receive the display name from the lesson renderer; there is no lookup, caching or TTS here.
export function missionInvitationText(opening, studentName) {
 const name = typeof studentName === "string" ? studentName.replace(/\s+/gu, " ").trim() : "";
 const validName = name.length > 0 && name.length <= 80 && !genericNames.test(name);
 return validName && typeof opening?.invitation === "string"
  ? opening.invitation.replaceAll("{student_name}", () => name)
  : opening?.invitationFallback || "";
}
