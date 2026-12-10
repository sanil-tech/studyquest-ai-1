// A transport success isn't an acknowledgement that the expected account changed.
export async function saveAndConfirmStudentPin(invoke, childId, pin, action = "reset_pin") {
  if (!childId || typeof pin !== "string" || !/^\d{4,6}$/.test(pin)) throw new Error("PIN Murid mestilah 4 hingga 6 digit.");
  const response = await invoke("resetChildCredentials", { child_id: childId, action, new_pin: pin });
  const receipt = response?.data ?? response;
  if (receipt?.success !== true || receipt?.pin_verified !== true ||
      receipt?.child_id !== childId || receipt?.pin_enabled !== true) {
    throw new Error(receipt?.error || "Pelayan belum mengesahkan PIN Murid. Jangan cuba log masuk dahulu.");
  }
  return receipt;
}
