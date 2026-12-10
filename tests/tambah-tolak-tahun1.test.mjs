import assert from "node:assert/strict";
import { test } from "node:test";
import { ADD_SUB_CHAPTER, ADD_SUB_STOPS, ADD_SUB_PROJECTS } from "../src/data/kssr/tambahTolakTahun1.mjs";
import fs from "node:fs";
const taxonomy = JSON.parse(fs.readFileSync(new URL("../src/data/officialCurriculumTaxonomy.json",import.meta.url),"utf8"));
const locate = x => x && typeof x==="object" ? (x.topic_name==="Tambah dan Tolak"&&x.subtopics ? x : Object.values(x).map(locate).find(Boolean)) : null;

test("12 missions follow the chapter's order and keep five adventure stops",()=>{
  assert.deepEqual(ADD_SUB_CHAPTER.map(n=>n.title),locate(taxonomy).subtopics.map(n=>n.name));
  assert.deepEqual(ADD_SUB_STOPS,["Misi","Teroka","Cuba","Ingat","Pengukuhan"]);
  assert.equal(ADD_SUB_PROJECTS.length,3);
});
test("every lesson has an original opening, worked teaching, practice, flashcards, resolution and independent 5+5",()=>{
  const all=ADD_SUB_CHAPTER;
  assert.equal(new Set(all.map(n=>n.mission)).size,12);
  assert.equal(new Set(all.map(n=>n.ending)).size,12);
  for(const n of all){
    assert.ok(n.art&&n.reflection&&n.ending&&n.pages&&n.dskp.length);
    assert.ok(n.worked.length>=3&&n.cards.length>=3);
    assert.equal(n.core.length,5);assert.equal(n.bonus.length,5);
    assert.equal(new Set([...n.core,...n.bonus].map(q=>q.stem)).size,10,n.id);
    for(const q of [n.practice,...n.core,...n.bonus]){
      assert.ok(q.stem&&q.hint&&q.feedback,n.id);
      assert.equal(q.choices.length,3);assert.equal(new Set(q.choices).size,3,q.stem);
      assert.equal(q.choices.filter(a=>a===q.answer).length,1,q.stem);
    }
  }
});
test("arithmetic proof: operations, blanks, regrouping and repetition remain in scope",()=>{
  for(const n of ADD_SUB_CHAPTER){
    for(const q of [n.practice,...n.core,...n.bonus]){
      const p=q.proof;if(!p)continue;
      const [a,b]=p.values;
      const isAdd=p.mode==="+"||p.mode==="repeat+";
      const result=p.values.reduce((x,y)=>isAdd?x+y:x-y);
      const answer=p.blank==="start"?a:p.blank?b:result;
      assert.equal(Number(q.answer),answer,q.stem);
      assert.ok(result>=0&&result<=100);
      if(n.id==="tambah-mudah")assert.ok(a%10+b%10<10,q.stem);
      if(n.id==="tambah-lagi")assert.ok(a%10+b%10>=10,q.stem);
      if(n.id==="tolak-mudah")assert.ok(a%10>=b%10,q.stem);
      if(n.id==="tolak-lagi")assert.ok(a%10<b%10,q.stem);
      if(n.id==="tambah-cepat"||n.id==="tolak-cepat")assert.ok(a<=18&&b<=9&&result<=18,q.stem);
      if(p.mode==="repeat+"||p.mode==="repeat−"){
        const terms=p.mode==="repeat+"?p.values:p.values.slice(1);
        assert.equal(new Set(terms).size,1);
        assert.ok(n.bonus.includes(q)||[2,5,10].includes(terms[0]),q.stem);
      }
    }
    for(const {visual:{kind,values}} of n.worked){
      if(kind==="equation"||kind==="column"){
        const [a,op,b,c]=values;
        assert.equal(op==="+"?a+b:a-b,c,n.id);
      }
    }
  }
});
test("board layouts do not contain negative counts and first chapters keep original and Edisi 3 references separate",()=>{
  assert.deepEqual(ADD_SUB_CHAPTER[0].dskp,["2.1.1","2.1.2","2.1.3"]);
  assert.deepEqual(ADD_SUB_CHAPTER[0].alignment,["2.1.1","2.1.2"]);
  assert.equal(ADD_SUB_CHAPTER.at(-1).dskp[0],"2.6.1");
  assert.equal(ADD_SUB_CHAPTER.at(-1).alignment[0],"2.5.1");
  for(const {worked} of ADD_SUB_CHAPTER){
    for(const {visual} of worked){
      assert.ok(visual.values.filter(x=>typeof x==="number").every(x=>x>=0&&x<=100));
      if(["remove","compare"].includes(visual.kind))assert.ok(visual.values[0]>=visual.values[1]);
    }
  }
});
