import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {KENALI_WAKTU_DRAFT as draft} from '../src/data/kssr/kenaliWaktuDraft.mjs';
import {splitReviewedQuiz,advanceReviewedStop,isReviewedStudioLesson} from '../src/lib/reviewedStudioJourney.mjs';
test('Jejak Suku does not complete until the five core questions are solved',()=>{
 let status={stop:0,furthest:0,done:false};
 for(let i=0;i<4;i++){status=advanceReviewedStop(status);assert.equal(status.stop,i+1);assert.equal(status.done,false);}
 assert.strictEqual(advanceReviewedStop(status),status);
 assert.equal(advanceReviewedStop(status,{coreSolved:true}).done,true);
 const {core,bonus}=splitReviewedQuiz(draft.questions);
 assert.deepEqual(core.map(x=>x.index),[0,1,2,3,4]);
 assert.deepEqual(bonus.map(x=>x.index),[5,6,7,8,9]);
 assert.equal(isReviewedStudioLesson({blocks:[]}),false);
 assert.match(readFileSync('public/kenali-waktu/misi-berjaya.svg','utf8'),/Pagi.*Tengah hari.*Petang.*Malam/);
});
