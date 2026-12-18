const pinMessages = {
  PARENT_SESSION_REQUIRED: "Sesi ibu bapa tamat. Log masuk semula ke Portal Ibu Bapa.",
  PARENT_CHILD_UNAVAILABLE: "Profil anak ini tidak dapat disahkan untuk akaun ibu bapa ini. Muat semula senarai anak.",
  CHILD_PIN_REQUIRED: "Masukkan PIN Murid 4 hingga 6 digit.",
  CHILD_ACCOUNT_LOCKED: "Akaun murid dikunci. Gunakan Urus PIN Murid untuk membuka kunci.",
  CHILD_PIN_DISABLED: "Log masuk PIN dinyahdayakan. Semak Urus PIN Murid.",
  CHILD_PIN_NOT_SET: "PIN Murid belum ditetapkan. Tetapkan satu di Urus PIN Murid dahulu.",
  CHILD_PIN_INCORRECT: "PIN Murid tidak sepadan. Semak PIN anak, bukan PIN Penjaga.",
  CHILD_LOGIN_BUSY: "Sistem sedang sibuk sebentar. Tunggu beberapa saat dan tekan Mula Belajar semula.",
};
function sessionError(code, retryAfter) {
  if (code === "CHILD_LOGIN_BUSY" && Number.isFinite(Number(retryAfter)) && Number(retryAfter) > 0) {
    return new Error(`Sistem sedang sibuk sebentar. Tunggu ${Math.ceil(Number(retryAfter))} saat dan tekan Mula Belajar semula.`);
  }
  const message = Object.hasOwn(pinMessages, code) ? pinMessages[code]
    : "Mod Anak belum dapat disahkan. Muat semula halaman. Jika masih gagal, log masuk semula ke Portal Ibu Bapa.";
  return new Error(message);
}

export async function requestPortalChildSession(invoke, child, pin) {
  const id = typeof child?.id === "string" ? child.id.trim() : "";
  if (!id) throw sessionError("PARENT_CHILD_UNAVAILABLE");
  if (typeof pin !== "string" || !/^\d{4,6}$/.test(pin)) throw sessionError("CHILD_PIN_REQUIRED");
  let response;
  try {
    response = await invoke("childLogin", { portal_child_id: id, pin });
  } catch (error) {
    const errPayload = error?.response?.data ?? error?.data;
    const errStatus = error?.response?.status ?? error?.status;
    const code = errPayload?.code ?? (errStatus === 429 ? "CHILD_LOGIN_BUSY" : undefined);
    throw sessionError(code, errPayload?.retry_after);
  }
  const data = response?.data ?? response;
  if (data?.success !== true) throw sessionError(data?.code, data?.retry_after);
  if (data.authenticated_via !== "parent_child_pin" || data.user?.id !== id ||
      typeof data.session_token !== "string" || !data.session_token) {
    throw sessionError();
  }
  return data.session_token;
}
