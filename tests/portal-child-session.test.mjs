import assert from "node:assert/strict";
import test from "node:test";
import { requestPortalChildSession } from "../src/lib/portalChildSession.mjs";

const child = { id: "qa-child", student_id: "SQ-TEST", username: "qa-pupil" };
const reply = { success: true, user: { id: child.id }, session_token: "signed-fixture" };

test("uses the server PIN route and returns the signed token for the selected child", async () => {
  let calls = 0;
  const token = await requestPortalChildSession((name, payload) => {
    calls++;
    assert.equal(name, "childLogin");
    assert.deepEqual(payload, { username: "SQ-TEST", pin: "1234" });
    return { data: reply };
  }, child, "1234");
  assert.equal(calls, 1);
  assert.equal(token, reply.session_token);
});

test("rejects a wrong child identity, missing token, or unsuccessful PIN response", async () => {
  for (const data of [{ ...reply, user: { id: "another-child" } },
    { ...reply, session_token: "" }, { ...reply, success: false }]) {
    await assert.rejects(requestPortalChildSession(() => ({ data }), child, "1234"), /tidak dapat disahkan/);
  }
});

test("does not send an incomplete PIN or a profile with no usable login ID", async () => {
  const invoke = () => assert.fail("must not call the server");
  await assert.rejects(requestPortalChildSession(invoke, child, "123"), /PIN/);
  await assert.rejects(requestPortalChildSession(invoke, { id: child.id }, "1234"), /ID Murid/);
});

test("preserves a server rejection instead of treating it as authorization", async () => {
  await assert.rejects(
    requestPortalChildSession(() => Promise.reject(new Error("request rejected")), child, "1234"),
    /request rejected/,
  );
});
