import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { missionMapPath, matchingMissionMapChapter } from "../src/lib/missionMapNavigation.mjs";
test("return to the same subject and chapter, gracefully falling back to its map",()=>{
 assert.equal(missionMapPath("math","nombor-hingga-100"),"/study/math?bab=nombor-hingga-100");
 assert.equal(missionMapPath("math",null),"/study/math");
 assert.equal(missionMapPath("",null),"/study");
 assert.equal(missionMapPath("math","a&b"),"/study/math?bab=a%26b");
 assert.equal(matchingMissionMapChapter([{id:"first"}],"first"),"first");
 assert.equal(matchingMissionMapChapter([{id:"first"}],"hidden"),null);
});
test("the four lesson viewers share the return path, while the studio keeps its separate preview map",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const lessons=read("src/pages/LessonPage.jsx");
 assert.equal((lessons.match(/onMap=\{backToMissionMap\}/g)||[]).length,4);
 assert.match(read("src/pages/StudyPage.jsx"),/marker.focus\(\{preventScroll:true\}\)/);
 assert.match(read("src/components/AdminContentStudio.jsx"),/onMap=\{\(\)=>setShowNumberMap\(true\)\}/);
});