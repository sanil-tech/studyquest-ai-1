import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {missionInvitationText} from "../src/data/kssr/missionInvitation.mjs";
import {buildBentukStudioSpec} from "../src/data/kssr/bentukStudioSpec.mjs";
const json = (name) => JSON.parse(readFileSync(new URL("../src/data/kssr/" + name + ".json", import.meta.url), "utf8"));
const id = "ciri-bentuk-3d";
const draft = json("draf-studio-bab7").find(d => d.id === id);

test("Misi asks the pupil by their supplied display name and has a nameless fallback", () => {
 assert.equal(missionInvitationText(draft.opening,"  Nur   Aisyah "), "Nur Aisyah, boleh bantu Adam?");
 assert.equal(missionInvitationText(draft.opening,"Morry"), "Morry, boleh bantu Adam?");
 for (const name of [undefined, "", "  ", "Pengembara", "Pelajar", "Adik"])
  assert.equal(missionInvitationText(draft.opening,name), "Boleh bantu Adam?");
 assert.match(draft.opening.missionProblem,/Adam belum tahu/);
});
test("Mission data includes the invitation without changing or personalizing the existing Leda audio", () => {
 const clips = json("bentukLedaClips")[id];
 const selected = buildBentukStudioSpec(draft,json("draf-visual-bab7")[id],clips);
 assert.equal(selected.story.sukuJourney.scripts.opening,clips.opening.text);
 assert.equal(selected.story.sukuJourney.clips.opening,clips.opening.url);
 assert.match(selected.story.helpContinuation,/^Boleh bantu Adam\?/);
 assert.equal(selected.story.sukuJourney.opening.invitation, "{student_name}, boleh bantu Adam?");
});
