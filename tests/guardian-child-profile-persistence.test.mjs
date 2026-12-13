import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { transform } from "esbuild";
import { childProfileUpdateResult } from "../base44/shared/childProfileSettings.mjs";
import { fetchGuardianChildProfile, saveGuardianChildProfile } from "../src/lib/guardianChildProfile.mjs";

const initial = { id: "child-1", student_id: "SQ-QA", school_name: "SK Ujian", country: "Malaysia",
  state: "Sabah", district: "Kota Kinabalu", class_name: "1A", gender: "female",
  date_of_birth: "2019-01-01", pin_hash: "not-for-browser", email: "not-for-browser", linked_parent_id: "parent-1" };

function simulatedClient(row = initial, { ignoreWrite = false } = {}) {
  let record = { ...row };
  const calls = [];
  const newBrowser = () => ({ functions: { invoke: async (fn, body) => {
    calls.push(fn);
    if (fn === "updateChildProfile") {
      const { child_id, ...changes } = body;
      if (child_id !== record.id) return { data: { success: false } };
      if (!ignoreWrite) record = { ...record, ...changes };
      return { data: { success: true, user: { id: child_id, ...changes } } };
    }
    return { data: { success: true, profile: childProfileUpdateResult(record, true) } };
  } } });
  return { newBrowser, calls };
}

test("school, class, and location persist in a new browser; an optional field can be cleared", async () => {
  const { newBrowser, calls } = simulatedClient();
  const edit = { school_name: " SK Baharu ", class_name: "1B", district: "Penampang", date_of_birth: "" };
  const saved = await saveGuardianChildProfile(newBrowser(), initial.id, edit);
  const reopened = await fetchGuardianChildProfile(newBrowser(), "SQ-QA");
  assert.deepEqual(reopened, saved);
  assert.equal(reopened.class_name, "1B");
  assert.equal(reopened.date_of_birth, "");
  assert.deepEqual(calls, ["updateChildProfile", "fetchParentChildren", "fetchParentChildren"]);
});

test("successful save response is insufficient if the server readback is unchanged", async () => {
  const { newBrowser } = simulatedClient(initial, { ignoreWrite: true });
  await assert.rejects(saveGuardianChildProfile(newBrowser(), initial.id, { school_name: "SK Baharu" }), /belum dapat disahkan/);
});

test("the portal fails closed on a server error or a different child", async () => {
  for (const payload of [{ success: false }, { success: true, profile: { id: "other" } }]) {
    const client = { functions: { invoke: async () => ({ data: payload }) } };
    await assert.rejects(fetchGuardianChildProfile(client, initial.id), /tidak dapat disahkan/);
  }
});

test("the actual read handler returns school fields without credentials and blocks non-guardians", async () => {
  const source = await readFile(new URL("../base44/functions/fetchParentChildren/entry.ts", import.meta.url), "utf8");
  const { code } = await transform(source.replace(/^import .*\n/gm, ""), { loader: "ts" });
  const linkSets = new Set();
  let user = { id: "parent-1", app_role: "parent" };
  const db = { entities: {
    User: { get: async id => (id === initial.id ? initial : id === user?.id ? user : null),
      filter: async () => [initial] },
    ParentChildRelationship: { filter: async q => linkSets.has(q.parent_id) ? [{}] : [] },
    LinkRequest: { filter: async () => [] },
  } };
  let handler;
  const register = { serve: fn => { handler = fn; } };
  const createClient = () => ({ auth: { me: async () => user }, asServiceRole: db });
  const extractToken = req => req.headers.get("X-Child-Session-Token");
  new Function("Deno", "createClientFromRequest", "childProfileUpdateResult", "extractChildToken", code)(
    register, createClient, childProfileUpdateResult, extractToken
  );
  const call = (headers = {}) => handler(new Request("https://example.invalid", {
    method: "POST", headers, body: JSON.stringify({ profile_child_id: "SQ-QA" }),
  }));
  const response = await call();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("Cache-Control"), /no-store/);
  const data = (await response.json()).profile;
  for (const key of ["school_name","class_name","gender","date_of_birth","country","state","district"]) {
    assert.equal(data[key], initial[key]);
  }
  assert.equal("pin_hash" in data || "email" in data || "linked_parent_id" in data, false);
  assert.equal((await call({ "X-Child-Session-Token": "not-a-guardian-mode" })).status, 403);
  user = { id: "other-parent", app_role: "parent" };
  assert.equal((await call()).status, 403);
  linkSets.add(user.id);
  assert.equal((await call()).status, 200);
  user = { id: "student-actor", app_role: "student" };
  assert.equal((await call()).status, 403);
  user = null;
  assert.equal((await call()).status, 401);
});
