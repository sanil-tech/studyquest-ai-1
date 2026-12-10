import assert from "node:assert/strict";
import test from "node:test";
import { saveAndConfirmStudentPin } from "../src/lib/studentPinSave.mjs";
const receipt = { success: true, pin_verified: true, child_id: "test-pupil", pin_enabled: true };
test("confirms the selected pupil and preserves a leading zero", async () => {
  const r=await saveAndConfirmStudentPin((name, p) => {
    assert.equal(name, "resetChildCredentials");
    assert.deepEqual(p, { child_id:"test-pupil", action:"reset_pin", new_pin:"0456" });
    return {data:receipt};
  }, "test-pupil", "0456");
  assert.equal(r,receipt);
});
test("does not mistake a partial acknowledgement for PIN saved", async () => {
  for (const d of [{}, {success:true}, {...receipt,child_id:"other"}, {...receipt,pin_enabled:false}]) {
    await assert.rejects(saveAndConfirmStudentPin(()=>({data:d}),"test-pupil","0456"), /belum mengesahkan/);
  }
});
