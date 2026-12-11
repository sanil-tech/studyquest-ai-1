import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("a chapter-only request goes to the map, not the newest lesson",()=>{
 const ui=read("src/pages/LessonPage.jsx"), handler=read("base44/functions/getLearningPackage/entry.ts");
 assert.match(ui,/\(topicId===NUMBER_PRODUCTION_TOPIC\|\|topicId===ADD_SUB_TOPIC\)&&!explicitlySelected/);
 assert.match(ui,/<Navigate replace to=\{missionMapPath\(subjectId,topicId\)\}/);
 assert.match(handler,/if \(topicIdParam === NUMBER_PRODUCTION_TOPIC && !isPreviewParam\)[\s\S]*?subtopic_required[\s\S]*?status: 409/);
});
test("switching exact subtopics retires the previous audio and rejects a mismatched package",()=>{
 const ui=read("src/pages/LessonPage.jsx");
 assert.match(ui,/LessonPageContent key=\{pathname\+search\}/);
 assert.match(ui,/if\(lessonIdParam && !previewVersionId && res\.data\.lesson\?\.id !== lessonIdParam\)/);
 assert.match(ui,/useEffect\(\(\)=>\(\)=>stopTeacherVoice\(\),\[\]\)/);
});
