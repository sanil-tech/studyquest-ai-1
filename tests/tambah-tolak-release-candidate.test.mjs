import assert from "node:assert/strict";
import test from "node:test";
import {makeAddSubPublishCandidate} from "../src/data/kssr/tambahTolakPublishCandidate.mjs";
test("release candidate stays a draft with 12 subtopics and separate adult notes",()=>{
 const p=makeAddSubPublishCandidate();
 assert.equal(p.status,"draft");
 assert.equal(p.slots,693);
 assert.equal(p.topics.length,12);
 assert.equal(p.topicId,"6a67751abb108f8219842e84");
 const book=p.topics.find(t=>t.id==="tolak-berturut");
 assert.equal(book.core.length,5);
 assert.equal(book.bonus.length,5);
 assert.match(book.teacher.enrichment,/DSKP/);
 assert.equal(book.extension,undefined);
 assert.equal(book.teacher.activities[0].name,"Cerdas Ria");
 assert.match(p.topics.find(t=>t.id==="tolak-lagi").narration["cuba-langkah-3"].script,/tiga belas/);
});
