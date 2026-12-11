import test from "node:test";
import assert from "node:assert/strict";
import {tolakLagiLedaSample} from "../src/data/kssr/tambahTolakLedaPreview.mjs";

test("Leda preview serves prerecorded clips only for the fictional QA name and requested scene",()=>{
  const intro=tolakLagiLedaSample("tolak-lagi"," Nisa ","opening");
  const finish=tolakLagiLedaSample("tolak-lagi","Nisa","closing");
  assert.ok(intro?.startsWith("https://media.base44.com/")&&finish&&intro!==finish);
  for(const args of [["tolak-lagi","Aisyah","opening"],["tolak-lagi","","closing"],["tolak-lagi","Nisa","bonus"],["tambah-lagi","Nisa","opening"]]){
    assert.equal(tolakLagiLedaSample(...args),null);
  }
});
