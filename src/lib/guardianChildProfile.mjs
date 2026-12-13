export async function fetchGuardianChildProfile(client, childId) {
  const response = await client.functions.invoke("fetchParentChildren", { profile_child_id: childId });
  const result = response?.data ?? response;
  if (result?.success !== true || !result.profile?.id ||
      (result.profile.id !== childId && result.profile.student_id !== childId)) {
    throw new Error("Profil ini tidak dapat disahkan oleh pelayan.");
  }
  return result.profile;
}

export async function saveGuardianChildProfile(client, childId, changes) {
  if (!childId) throw new Error("Profil anak tidak dapat dikenal pasti.");
  const response = await client.functions.invoke("updateChildProfile", { ...changes, child_id: childId });
  const result = response?.data ?? response;
  if (result?.success !== true || result.user?.id !== childId) {
    throw new Error(result?.error || "Gagal menyimpan profil anak.");
  }

  // Read using the same path as a fresh browser, not the update response or a local copy.
  const profile = await fetchGuardianChildProfile(client, childId);
  if (profile.id !== childId || Object.entries(changes).some(([key, value]) =>
    String(profile[key] ?? "").trim() !== String(value ?? "").trim())) {
    throw new Error("Perubahan belum dapat disahkan pada pelayan. Semak profil atau cuba lagi.");
  }
  return profile;
}
