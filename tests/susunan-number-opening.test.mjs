import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { susunan } from "../src/data/susunanNombor.mjs";

test("Susunan Nombor opens with 29 and 31 as clues, not the answer", () => {
  assert.match(susunan.story, /belum ada nombor/);
  assert.match(susunan.mission, /29 dan 31[\s\S]*papan di tengah/);
  assert.doesNotMatch(susunan.story + susunan.mission, /30/);
  const preview = readFileSync(new URL("../src/components/lesson/SusunanNomborPreview.jsx", import.meta.url), "utf8");
  assert.match(preview, /pembukaan-susunan-nombor-29-31\.webp/);
  assert.match(preview, /29 di kiri dan 31 di kanan[\s\S]*papan tanpa nombor/);
});
