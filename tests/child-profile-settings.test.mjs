import test from "node:test";
import assert from "node:assert/strict";
import { childProfileUpdateResult, needsGuardianForProfileEdit } from "../base44/shared/childProfileSettings.mjs";

test("a managed pupil can choose an avatar or a companion but can't edit school or photo", () => {
  const scope = { managed: true, guardian: false, inChildMode: true };
  assert.equal(needsGuardianForProfileEdit({ ...scope, body: { selected_avatar: "🐢", clear_profile_picture: true } }), false);
  assert.equal(needsGuardianForProfileEdit({ ...scope, body: { selected_creature: "lex" } }), false);
  for (const field of ["fullName", "grade", "school", "dateOfBirth", "class_name", "profile_picture_url"]) {
    assert.equal(needsGuardianForProfileEdit({ ...scope, body: { [field]: null } }), true);
  }
});

test("a verified guardian manages official fields in guardian mode, not in pupil view", () => {
  const scope = { managed: true, guardian: true, body: { school_year: "Tahun 2", profile_picture_url: null } };
  assert.equal(needsGuardianForProfileEdit({ ...scope, inChildMode: false }), false);
  assert.equal(needsGuardianForProfileEdit({ ...scope, inChildMode: true }), true);
  assert.equal(needsGuardianForProfileEdit({ ...scope, managed: false, guardian: false, inChildMode: false }), false);
});

test("profile saves return the chosen appearance without PIN or auth data", () => {
  const row = { id: "QA", selected_avatar: "🐢", selected_creature: "lex", profile_picture_url: "", education_level: "Tahun 1", full_name: "Synthetic", pin_hash: "never-return", child_login_pin: "never-return", password_hash: "never-return" };
  assert.deepEqual(childProfileUpdateResult(row, false), { id: "QA", selected_avatar: "🐢", profile_picture_url: "", selected_creature: "lex", education_level: "Tahun 1" });
  assert.equal(childProfileUpdateResult(row, true).full_name, "Synthetic");
  assert.equal("pin_hash" in childProfileUpdateResult(row, true), false);
});
