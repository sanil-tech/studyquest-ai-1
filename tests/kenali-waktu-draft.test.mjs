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
 for(const q of d.questions){assert.ok(q.options.length>=2);assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.options[q.correct_index]);assert.ok(q.explanation);}
 assert.equal(new Set(d.questions.map(x=>x.correct_index)).size,4);
});

test('Sapaan Suku arrives before the mission and uses the same updated Leda clip in Studio',()=>{
 const renderer=readFileSync('src/components/lesson/ReviewedStudioJourney.jsx','utf8');
 assert.ok(renderer.indexOf('data-suku-greeting')>=0);
 assert.ok(renderer.indexOf('data-suku-greeting')<renderer.indexOf('Misi: Susun jadual Suku'));
 assert.equal(d.story.dialogue,'Hai, apa khabar? Dah sedia untuk mulakan pengembaraan hari ini?');
 assert.match(d.story.sukuJourney.clips.opening,/^https:\/\/media\.base44\.com\//);
 assert.match(d.story.text,/empat kad gambar yang bercampur/);
 assert.doesNotMatch(d.story.text,/Kawan Ketam/);
 assert.doesNotMatch(d.story.text+" "+d.story.helpContinuation,/tengah hari/i);
 assert.match(d.story.helpContinuation,/Bilakah Suku makan bersama Kawan Ketam/);
 assert.ok(renderer.includes('clip==="opening"?KENALI_WAKTU_OPENING_CLIP'));
 assert.equal(Object.keys(d.story.sukuJourney.clips).filter(k=>!/^soalan-\d+-(stem|pilihan-\d+)$/.test(k)).length,38);
});

test('Contoh pagi menggunakan rutin bangun tidur, termasuk latihan dan jawapan',()=>{
 assert.match(d.story.sukuJourney.explore[0],/bangun tidur/);
 assert.match(d.practice.seed_data.items.find(x=>x.category==='pagi').label,/bangun tidur/);
 assert.match(d.questions[0].stem,/langit mula cerah/i);
 assert.doesNotMatch(d.questions[0].stem,/bangun tidur/);
 assert.equal(d.questions[0].options[d.questions[0].correct_index],'Pagi');
 assert.equal(d.questions[7].options[d.questions[7].correct_index],'Bangun tidur');
 assert.match(d.takeaway.flashcards[0].definition,/bangun tidur/);
});
