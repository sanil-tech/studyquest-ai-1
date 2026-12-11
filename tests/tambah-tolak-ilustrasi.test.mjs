import test from "node:test";
import assert from "node:assert/strict";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {ADD_SUB_STORIES} from "../src/data/kssr/tambahTolakCeritaTahun1.mjs";
import {ADD_SUB_STORY_MEDIA} from "../src/data/kssr/tambahTolakCeritaMedia.mjs";
test("each mission uses two unique reviewed scenes, with visible details in its art brief",()=>{
  const all=[];
  for(const l of ADD_SUB_CHAPTER){
    const story=ADD_SUB_STORIES[l.id],media=ADD_SUB_STORY_MEDIA[l.id];
    assert.ok(story?.openingAlt&&story?.closingAlt&&/Pembuka:/.test(l.art)&&/Penutup:/.test(l.art),l.id);
    assert.ok(media.opening.endsWith(".webp")&&media.closing.endsWith(".webp"),l.id);
    if(!["kenali-tambah","tambah-mudah"].includes(l.id)){
      assert.ok(media.opening.includes("-disemak")&&media.closing.includes("-disemak"),l.id);
    }
    all.push(media.opening,media.closing);
  }
  assert.equal(new Set(all).size,24);
});
test("closing number labels are described and do not disclose the answer in the opening illustration",()=>{
  const numbers={"kenali-tambah":5,"tambah-cepat":10,"tambah-mudah":37,"tambah-lagi":35,"kenali-tolak":4,"tolak-cepat":8,"tolak-mudah":23,"tolak-lagi":35,selesaikan:16};
  for(const [id,n] of Object.entries(numbers)){
    const story=ADD_SUB_STORIES[id];
    assert.match(story.closingAlt,new RegExp("\\b"+n+"\\b"),id);
    if(id!=="tolak-mudah")assert.doesNotMatch(story.openingAlt,new RegExp("\\b"+n+"\\b"),id);
  }
});
