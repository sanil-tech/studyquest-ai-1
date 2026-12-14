// Server-owned release evidence only. Empty until a project-authorized reviewer verifies
// the stored version, records the listening checklist and Quality Gate, and release is approved.
// Each reviewed entry binds the exact version to {kind, packageDigest, reviewerId, evidenceRef,
// listening:"PASS", responsive:"PASS", studio:"PASS", reviewedAt: ISO timestamp}.
// Never populate this from a client request or audio slot counts.
export const BAB5_HUMAN_REVIEWS=Object.freeze(Object.create(null));

export function matchingBab5HumanReview(profile,versionId,reviewerId,record){
 return Boolean(profile&&versionId&&reviewerId&&record?.kind===profile.kind&&
  record.packageDigest===profile.packageDigest&&record.reviewerId===reviewerId&&
  typeof record.evidenceRef==="string"&&record.evidenceRef.trim()&&
  record.listening==="PASS"&&record.responsive==="PASS"&&record.studio==="PASS"&&
  Number.isFinite(Date.parse(record.reviewedAt))&&Date.parse(record.reviewedAt)<=Date.now());
}
export function approvedBab5Preview(profile,version,reviewer,record){
 return Boolean(version?.preview_status==="APPROVED"&&version.preview_checklist_completed===true&&
  reviewer?.id===version.previewed_by&&matchingBab5HumanReview(profile,version.id,reviewer?.id,record)&&
  Date.parse(version.previewed_at)>=Date.parse(record.reviewedAt)&&Date.parse(version.previewed_at)<=Date.now());
}
