const all = (stage, number) => stage === 'primary' ? number <= 6 : number <= 5;
const offered = {
  math: all, bm: all, english: all, science: all,
  history: (stage, number) => stage === 'secondary' || number >= 4,
  geography: (stage, number) => stage === 'secondary' && number <= 3,
};
const names = {
  math: ['matematik','mathematics','math'], bm: ['bahasa melayu','bahasa malaysia','malay','bm'],
  english: ['bahasa inggeris','english'], science: ['sains','science'],
  history: ['sejarah','history'], geography: ['geografi','geography'],
};
const clean = value => String(value || '').toLowerCase().trim().replace(/\s+/g, ' ');
const keyOf = value => Object.keys(names).find(key => key === clean(value) || names[key].includes(clean(value)));
const priority = Object.keys(offered);
export function schoolGrade(value) {
  const match = clean(value).match(/^(tahun|darjah|standard|year|tingkatan|form)\s*([1-6])$/);
  if (!match) return null;
  const stage = ['tingkatan','form'].includes(match[1]) ? 'secondary' : 'primary';
  const number = Number(match[2]);
  return all(stage,number) ? { stage, number } : null;
}
export function mathTopicForGrade(topic, level) {
  const grade=schoolGrade(level), topicGrade=schoolGrade(topic?.form_level);
  return Boolean(grade && topicGrade && grade.stage===topicGrade.stage && grade.number===topicGrade.number);
}
export function studentSubjectCatalog({subjects=[], level, levels=[], topics=[], lessons=[]}) {
  const grade=schoolGrade(level);
  if (!grade) return [];
  const publishedTopics=new Set(lessons.filter(l=>l.content_status==='published' && l.published_version_id).map(l=>l.topic_id));
  return subjects.flatMap(subject=>{
    const key=keyOf(subject.name);
    if (subject.is_active===false || !key || !offered[key](grade.stage,grade.number)) return [];
    if (subject.level_id && !mathTopicForGrade({form_level:levels.find(item=>item.id===subject.level_id&&item.is_active!==false)?.name},level)) return [];
    const ready=key==='math' && topics.some(topic=>topic.subject_id===subject.id && mathTopicForGrade(topic,level) && publishedTopics.has(topic.id));
    return [{...subject,key,ready}];
  }).sort((a,b)=>Number(b.ready)-Number(a.ready)||priority.indexOf(a.key)-priority.indexOf(b.key));
}
export function openedStudentSubject(catalog,target) {
  return catalog.find(subject=>subject.ready && (subject.id===target || subject.key===keyOf(target))) || null;
}
