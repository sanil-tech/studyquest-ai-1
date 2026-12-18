import assert from "node:assert/strict";
import test from "node:test";
import { requestPortalChildSession } from "../src/lib/portalChildSession.mjs";

const child = { id: "qa-child", student_id: "stale-display-id", username: "stale-user" };
const reply = { success: true, authenticated_via: "parent_child_pin", user: { id: child.id }, session_token: "signed-fixture" };

test("sends selected child ID, never cached display identifiers and never drops a zero", async () => {
  let calls = 0;
  const token = await requestPortalChildSession((name, payload) => {
    calls++;
    assert.equal(name, "childLogin");
    assert.deepEqual(payload, { portal_child_id: child.id, pin: "0123" });
    return { data: reply };
  }, child, "0123");
  assert.equal(calls, 1);
  assert.equal(token, reply.session_token);
});
test("refuses a different child, missing token, old response or unsuccessful PIN", async () => {
  for (const data of [{ ...reply, user: { id: "another-child" } }, { ...reply, session_token: "" }, { ...reply, authenticated_via: undefined }, { success: false }]) {
    await assert.rejects(requestPortalChildSession(() => ({ data }), child, "1234"), /belum dapat disahkan/);
  }
});
test("does not invoke server for invalid input or without a selected child", async () => {
  const invoke = () => assert.fail("must not call the server");
  await assert.rejects(requestPortalChildSession(invoke, child, "123"), /4 hingga 6 digit/);
  await assert.rejects(requestPortalChildSession(invoke, {}, "1234"), /Profil anak/);
});
test("distinguishes expired session and locked account from a wrong PIN", async () => {
  await assert.rejects(requestPortalChildSession(() => ({data:{ success: false, code: "PARENT_SESSION_REQUIRED" }}), child, "1234"), /Sesi ibu bapa tamat/);
  const sdkError = { response: { data: { code: "CHILD_ACCOUNT_LOCKED" } } };
  await assert.rejects(requestPortalChildSession(() => Promise.reject(sdkError), child, "1234"), /Akaun murid dikunci/);
  await assert.rejects(requestPortalChildSession(() => ({data:{ success: false, code: "CHILD_PIN_INCORRECT" }}), child, "1234"), /PIN Murid tidak sepadan/);
});
test("surfaces clear retry message when childLogin is rate-limited (429 / CHILD_LOGIN_BUSY)", async () => {
  const busyWithSeconds = { response: { status: 429, data: { code: "CHILD_LOGIN_BUSY", retry_after: 18 } } };
  await assert.rejects(requestPortalChildSession(() => Promise.reject(busyWithSeconds), child, "1234"), /Tunggu 18 saat/);
  const busyStatusOnly = { response: { status: 429, data: {} } };
  await assert.rejects(requestPortalChildSession(() => Promise.reject(busyStatusOnly), child, "1234"), /Sistem sedang sibuk sebentar/);
});
