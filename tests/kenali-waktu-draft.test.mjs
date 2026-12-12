import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {KENALI_WAKTU_DRAFT as d} from '../src/data/kssr/kenaliWaktuDraft.mjs';
test('Kenali Waktu stays within time in a day and sequences four separate events',()=>{
 const lesson=JSON.parse(readFileSync('src/data/officialCurriculumTaxonomy.json')).find(x=>x.level==='Tahun 1'&&x.subject==='Matematik').domains.flatMap(x=>x.topics).find(x=>x.topic_name===d.topic).subtopics.find(x=>x.name===d.subtopic);
 assert.deepEqual(lesson.standard_learning.map(x=>x.sp_code),['5.1.1','5.1.2']);
 const {items,targets}=d.practice.seed_data;
 assert.deepEqual(targets.map(x=>x.title),['1. Pagi','2. Tengah hari','3. Petang','4. Malam']);
 assert.equal(new Set(items.map(x=>x.category)).size,4);
 assert.notDeepEqual(items.map(x=>x.category),targets.map(x=>x.category));
 for(const url of [d.story.imageUrl,d.cpa.pictorial.custom_image_url,...items.map(x=>x.image_url)])assert.match(readFileSync('public'+url,'utf8'),/<svg/);
 assert.equal(d.questions.length,10);
 assert.deepEqual(d.questions.map(x=>x.round),[...Array(5).fill('core'),...Array(5).fill('practice')]);
 for(const q of d.questions){assert.equal(new Set(q.options).size,4);assert.ok(q.options[q.correct_index]);assert.ok(q.explanation);}
 assert.equal(new Set(d.questions.map(x=>x.correct_index)).size,4);
});
