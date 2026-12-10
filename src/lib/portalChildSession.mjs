/** Use the same server-verified PIN as Log Masuk Murid. */
export async function requestPortalChildSession(invoke, child, pin) {
  const credential = String(child?.student_id || child?.username || "").trim();
  if (!child?.id || !credential) {
    throw new Error("ID Murid tidak tersedia. Semak profil anak dalam Portal Ibu Bapa.");
  }
  if (!/^\d{4,6}$/.test(pin)) throw new Error("Masukkan PIN murid yang sah.");
  const response = await invoke("childLogin", { username: credential, pin });
  const data = response?.data;
  if (data?.success !== true || data.user?.id !== child.id
    || typeof data.session_token !== "string" || !data.session_token) {
    throw new Error("Sesi murid tidak dapat disahkan. Semak PIN dan cuba lagi.");
  }
  return data.session_token;
}
