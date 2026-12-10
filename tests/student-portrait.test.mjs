import test from "node:test";
import assert from "node:assert/strict";
import { portraitUpdate, studentPortrait } from "../src/lib/studentPortrait.mjs";

const art = value => value === "css-avatar:night" ? { emoji: "🦉", bg: "from-blue-100 to-blue-200" } : null;

test("uploaded photo wins over stale preset on every portrait", () => {
  const p = studentPortrait({profile_picture_url:"https://assets.example/photo.jpg",selected_avatar:"css-avatar:night",avatar_emoji:"🦖"}, art);
  assert.equal(p.kind,"photo");
  assert.equal(p.src,"https://assets.example/photo.jpg");
  assert.equal(p.fallback.emoji,"🦉");
});
test("preset works in either stored field and is never used as an image URL", () => {
  for (const key of ["profile_picture_url","selected_avatar","avatar_emoji"]) {
    const p=studentPortrait({[key]:"css-avatar:night"}, art);
    assert.equal(p.kind,"preset");
    assert.equal(p.emoji,"🦉");
  }
  assert.equal(studentPortrait({profile_picture_url:"css-avatar:obsolete",selected_avatar:"🦊"},art).emoji,"🦊");
});
test("private-only consumers may suppress photos and use the same fallback", () => {
  assert.equal(studentPortrait({profile_picture_url:"https://assets.example/photo.jpg",avatar_emoji:"🦊"},art,{allowPhoto:false}).emoji,"🦊");
  assert.equal(studentPortrait({profile_picture_url:"javascript:alert(1)", avatar_emoji:"invalid"},art).emoji,"🦧");
});
test("only an exact verified identity can refresh photo; an empty receipt removes old photo", () => {
  assert.equal(portraitUpdate({id:"other",profile_picture_url:""},"qa"),null);
  assert.equal(portraitUpdate({id:"qa",avatar_emoji:"🦊"},"qa"),null);
  assert.deepEqual(portraitUpdate({id:"qa",profile_picture_url:null,selected_avatar:"🦊"},"qa"),
    {profile_picture_url:"", selected_avatar:"🦊", avatar_emoji:"🦊"});
});
