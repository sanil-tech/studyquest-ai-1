import test from "node:test";
import assert from "node:assert/strict";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {ADD_SUB_LEDA_AUDIO} from "../src/data/kssr/tambahTolakLedaAudio.mjs";
import {buildAddSubLedaMissionScript} from "../src/data/kssr/tambahTolakLedaPlan.mjs";

test("Leda coverage is two correctly mapped no-name clips for each of the twelve lessons",()=>{
  const urls=new Set();
  for(const {id} of ADD_SUB_CHAPTER){
    const clips=ADD_SUB_LEDA_AUDIO[id];
    assert.deepEqual(Object.keys(clips).sort(),["closing","opening"],id);
    for(const [part,{script,url}] of Object.entries(clips)){
      assert.equal(script,buildAddSubLedaMissionScript(id,part));
      assert.match(script,part==="opening"?/^Hai! Apa khabar\?/:/^Syabas!/);
      assert.doesNotMatch(script,/\d|Nisa|DSKP|Penjajaran|Bukan syarat tamat/);
      assert.ok(url.startsWith("https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/"));
      urls.add(url);
    }
  }
  assert.equal(urls.size,24);
});
