import fs from 'node:fs';
import {practiceQuestions} from '../../../base44/shared/numberCuratedQuestions.mjs';
import b from '../../../base44/shared/reviewedNumberBankSnapshot.mjs';
import {REVIEWED_NARRATION as narration} from '../../../base44/shared/reviewedNumberNarration.mjs';
import {tenQuestionPresentation,tenAudioPlan,tenAudioScripts} from '../../../base44/shared/kenaliTenAudio.mjs';
import {readTwentyJourney} from '../../../base44/shared/kenaliTwentyLearning.mjs';
import {twentyQuizPrompt,twentyAudioPlan,twentyAudioScripts} from '../../../base44/shared/kenaliTwentyAudio.mjs';
import {numberWord} from '../../../base44/shared/numberBatchReview.mjs';
import {buildBandingDraft} from '../../../base44/shared/lebihKurang.mjs';
import {makePlaceQuestion} from '../../../base44/shared/placeValueMission.mjs';
import {patternQuestions,patternCore,patternBonus} from '../../../base44/shared/polaNomborDraft.mjs';
import {ANGGARAN_FINAL,ANGGARAN_QUESTIONS} from '../../../base44/shared/kenaliAnggaranLearning.mjs';
import {demo,core,bonus} from '../../../src/data/susunanNombor.mjs';
const j=p=>JSON.parse(fs.readFileSync(p));
const draftDir='/tmp/sq-number-voice/';
const snapshots=j('src/data/numberPublishedReviewSnapshots.json');
const read=mission=>fs.existsSync(draftDir+mission+'.json')?j(draftDir+mission+'.json'):
 mission==='ten'?{version:'6b17fb67591cfd1d95500fdf',blocks:snapshots['6b17fb67591cfd1d95500fdf']}:null;
const word=s=>String(s).replace(/\b\d{1,3}\b/g,x=>Number(x)<=100?numberWord(Number(x)):x);
const norm=s=>word(s).toLowerCase().replace(/[.…!?;:“”"'()]/g,' ').replace(/\s*,\s*/g,', ').replace(/\s+/g,' ').trim();
const labels=s=>s.replace(/\b(?:[A-D])[.:]\s*/g,'').replace(/\bPilihan (?:satu|dua|tiga|empat):\s*/gi,'');
const normalizeOptions=(s,choices)=>norm(labels(s)).replace(/,/g,'').endsWith(choices.map(x=>norm(x).replace(/,/g,'')).join(' '));
const all=[];
const add=(m,k,stem,choices,opts={})=>{
 if(!stem||!choices||choices.length<2)return;
 const x=read(m); if(!x)throw Error('No release for '+m);
 const assets=x.blocks.find(x=>x.block_type==='STORY_HOOK').payload.suku_audio;
 const original=assets[k];
 const originalProof=opts.hash?original?.hash===opts.hash:original?.script===narration[m]?.[k];
 const script=opts.script??original?.script??narration[m]?.[k]??'';
 const spokenOptions=opts.spokenOptions??choices;
 const conform=normalizeOptions(script,spokenOptions);
 const valid=originalProof&&original?.voice==='leda'&&typeof original.url==='string'&&original.url.startsWith('https://');
 const url=conform&&valid?original.url:null;
 const prompt=opts.extraStem??stem;
 const replacement=opts.pausedIntro?opts.pausedIntro+' '+prompt:prompt;
 all.push({m,k,version:x.version,stem,choices:choices.map(String),script,sourceUrl:valid?original.url:opts.anchor?assets[opts.anchor]?.url:null,anchor:opts.anchor??null,url,
  excluded:opts.excluded??false, spokenOptions:spokenOptions.map(String),input:[word(replacement),...spokenOptions.map(word).map(s=>/[.?!]$/.test(s)?s:s+'.')].join('\n\n')});
};
for(const mission of ['combine','hundred','place','more','compare','round']){
 for(const [i,q] of (b[mission]??practiceQuestions(mission).map(q=>({prompt:q.stem,visibleOptions:q.choices}))).entries()) add(mission,'soalan-'+i,q.prompt,q.visibleOptions);
}
const band=buildBandingDraft(j('src/data/lebih-atau-kurang-pelan-disemak.json'))?.find(x=>x.block_type==='INTERACTIVE_PRACTICE')?.content?.question;
if(band)add('more','cuba',band.instruction,band.options);
add('hundred','cuba-42','Bilang dulang penuh, kemudian bilang benih di luar. Pilih angka.',['24','40','42']);
const place=makePlaceQuestion(32,'puluh','nilai',1); add('place','cuba-nilai-32-soalan',place.prompt,place.options);
[...demo,...core,...bonus].forEach((q,i)=>add('order','soalan-'+i,q.prompt,q.choices,{extraStem:narration.order['soalan-'+i]?.split(/(?:Pilihan jawapan|Kad nombor)\s*[:.]/)[0]?.trim()}));
[...patternQuestions.filter(q=>q.id.startsWith('guided-')),...patternCore,...patternBonus].forEach((q,i)=>add('pattern','soalan-'+i,q.prompt,q.options,{extraStem:narration.pattern['soalan-'+i]?.split(/\bA[.:] /)[0]?.trim()}));
ANGGARAN_QUESTIONS.forEach(q=>add('estimate',q.id+'-ask',q.stem,q.choices));
add('round','cuba','Bundarkan 76 kepada puluh terdekat.',['70','80','76']);
add('pattern','misi-akhir','Isi nombor pada label kosong.',['27','29','28']);
add('estimate','final-ask',ANGGARAN_FINAL.prompt,ANGGARAN_FINAL.options.map(o=>'Lebih kurang '+o));
for(const mission of ['ten','twenty']){
 const x=read(mission), blocks=x.blocks.map(b=>({...b,content:b.payload}));
 const q=mission==='ten'?blocks.find(b=>b.block_type==='KNOWLEDGE_CHECK').content.questions:readTwentyJourney(blocks).blocks[5].content.questions;
 const h=await (mission==='ten'?tenAudioPlan:twentyAudioPlan)(blocks);
 const texts=(mission==='ten'?tenAudioScripts:twentyAudioScripts)(blocks);
 for(const [i,item] of q.entries()){
  const k='question-'+i, ten=mission==='ten'?tenQuestionPresentation(item):null;
  const stem=ten?.prompt??twentyQuizPrompt[item.skill]??item.stem;
  const noChoices=ten?!ten.readOptions:item.skill==='digit';
  add(mission,k,stem,item.options,{hash:h[k],script:texts[k],excluded:noChoices});
 }
}
fs.writeFileSync(draftDir+'plan.json',JSON.stringify(all,null,2));
for(const m of new Set(all.map(x=>x.m))){
 const a=all.filter(o=>o.m===m);
 console.log(m,a.filter(q=>q.url).length,a.filter(q=>q.excluded).length,a.filter(q=>!q.url&&!q.excluded).length);
}
for(const x of all.filter(q=>!q.url&&!q.excluded))console.log(x.m,x.k,JSON.stringify(x.choices),x.script,x.input.split('\n\n')[0],Boolean(x.sourceUrl));
