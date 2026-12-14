import test from "node:test";
import assert from "node:assert/strict";
import {assertLeda25Preflight} from "../scripts/studyquest/require-leda25-preflight.mjs";

test("passes only an exact Base44 Leda 2.5 dry run", () => {
  assert.deepEqual(assertLeda25Preflight({dry_run:true,model:"gemini_2_5_flash_tts",usage:{credits:.4}}),
    {model:"gemini_2_5_flash_tts",voice:"Leda",response_format:"wav"});
  for (const model of ["gemini_3_8_flash_tts", "automatic", undefined]) {
    assert.throws(() => assertLeda25Preflight({dry_run:true,model,usage:{credits:.4}}), /Penjanaan dihentikan/);
  }
  assert.throws(() => assertLeda25Preflight({dry_run:false,model:"gemini_2_5_flash_tts",usage:{credits:.4}}));
  assert.throws(() => assertLeda25Preflight({dry_run:true,model:"gemini_2_5_flash_tts"}));
});
