// Reviewed facts for the first Studio pilot. AI may propose the story, never the answer key.
export const WANG_PROFILE = 'kssr-y1-wang-kenali-v1';
export const WANG_DRAFT_KEY = 'studyquest:studio:draf:' + WANG_PROFILE;
export const WANG_REFERENCE = 'https://fliphtml5.com/ivvr/cdrj/Matematik_Tahun_1_SK_Jilid_2/19/';
export const WANG_VOICE = Object.freeze({provider:'base44', voice:'Leda', locale:'ms-MY', status:'not_generated'});
const coins=['5sen','10sen','20sen','50sen'], notes=['RM1','RM5','RM10'];
const spoken={'5sen':'lima sen','10sen':'sepuluh sen','20sen':'dua puluh sen','50sen':'lima puluh sen',RM1:'satu ringgit',RM5:'lima ringgit',RM10:'sepuluh ringgit'};
const label=(id)=>id.replace('sen',' sen');
const visual=(...items)=>({type:'money_visual',items,caption:''});
const type=(id)=>coins.includes(id)?'Duit syiling':'Wang kertas';
export const isKenaliWang = (x={}) => (x.grade ?? x.year) === 'Tahun 1' &&
  x.subject === 'Matematik' && (x.topic ?? x.topic_name) === 'Wang' &&
  (x.subtopic ?? x.subtopic_name) === 'Kenali Wang' && x.sp_code === '4.1.1';

const identification = [
  ['core','5sen','10sen','20sen','50sen'],
  ['core','10sen','5sen','50sen','20sen'],
  ['core','20sen','50sen','5sen','10sen'],
  ['core','RM1','RM10','RM5',null],
  ['core','RM5','RM10','RM1',null],
  ['bonus','50sen','20sen','10sen','5sen'],
  ['bonus','RM10','RM1','RM5',null]
];
export function wangQuestions() {
  const questions=identification.map(([round,id,...distractors],i)=>{
    const options=distractors.filter(Boolean).map(code=>spoken[code]);
    const pos=i%(options.length+1);
    options.splice(pos,0,spoken[id]);
    return {round,stem:'Bagaimanakah kamu menyebut nilai wang ini?',visual:visual(id),options,correct_index:pos,
      explanation:`Ini ${type(id).toLowerCase()} bernilai ${spoken[id]}.`};
  });
  for (const [id,position] of [['20sen',0],['RM1',1],['50sen',1]]) {
    const options=position ? ['Wang kertas','Duit syiling'] : ['Duit syiling','Wang kertas'];
    questions.push({round:'bonus',stem:'Ini duit syiling atau wang kertas?',visual:visual(id),options,
      correct_index:options.indexOf(type(id)),explanation:`Ini ${type(id).toLowerCase()}.`});
  }
  return questions;
}
export function checkWangQuestions(questions) {
  const expected=wangQuestions();
  return Array.isArray(questions) && questions.length===expected.length &&
    expected.every((ref,i)=>{
      const q=questions[i];
      return q && q.round===ref.round && q.stem===ref.stem &&
        q.visual?.type===ref.visual.type && JSON.stringify(q.visual?.items)===JSON.stringify(ref.visual.items) &&
        !q.visual?.caption && JSON.stringify(q.options)===JSON.stringify(ref.options) &&
        Number.isInteger(q.correct_index) && q.correct_index===ref.correct_index &&
        q.explanation===ref.explanation;
    });
}
export const WANG_STORY_PROMPT = `Topik Kenali Wang, Matematik Tahun 1 KSSR, SP 4.1.1. Jana hanya teks latar draf, bukan fakta wang, jawapan atau skrip audio. Aina berada di kedai buku sekolah. Suku mengajak murid mengecam duit syiling dan wang kertas. Berikan dua ayat Bahasa Melayu Malaysia yang pendek (jumlah paling banyak 30 patah perkataan). Tiada nilai wang, harga, tambah, tukar atau kira wang, dan tiada watak lain. Jangan reka apa yang ada atau bilangan objek dalam gambar. Balas JSON {"story_hook":{"story_text":"..."}} sahaja.`;
const storyVariation=(raw)=>{
  const story=raw?.story_hook?.story_text?.trim();
  return story && story.split(/\s+/).length<=30 &&
    /Aina/i.test(story) && /kedai buku/i.test(story) &&
    !/[\d{}<>]|\bringgit\b|\bsen\b|\b(?:jumlah|harga|menukar|tambah|tolak|membayar|diskaun)\b/i.test(story) ? story : null;
};
export function fillKenaliWangPilot(shell, raw) {
  const lesson=structuredClone(shell);
  const [mission,objective,cpa,example,cuba,quiz,recall,closing]=lesson.blocks;
  const variation=storyVariation(raw);
  const story=variation||'Aina singgah di kedai buku sekolah. Suku mengajak Aina melihat duit syiling dan wang kertas.';
  const invite='Jom bantu Aina kenal duit syiling dan wang kertas.';
  const greeting='Hai, apa khabar?';
  lesson.metadata.title='Kenali Wang';
  lesson.studio_pilot = {profile:WANG_PROFILE, reference:WANG_REFERENCE, editorialStatus:'under_review',
    voice:{...WANG_VOICE}, aiStoryAccepted:Boolean(variation)};
  lesson.blocks=lesson.blocks.map(b=>({...b,status:'filled'}));
  Object.assign(mission.content,{story_text:story,help_continuation:invite,mascot_dialogue:greeting,
    tts_script:[greeting,story,invite].join(' '),banner_theme:'kedai_buku_wang'});
  objective.content.i_can_statement='Saya boleh kenal duit syiling dan wang kertas Malaysia.';
  cpa.content.concrete={title:'Duit syiling',explanation:'Ini duit syiling. Lihat angka dan perkataan sen.',visual:visual(...coins)};
  cpa.content.pictorial={title:'Wang kertas',explanation:'Ini wang kertas. Cari huruf RM di depan angka.',visual:visual(...notes)};
  cpa.content.abstract={title:'Baca nilai wang',explanation:'Baca 20 sen sebagai dua puluh sen. Baca RM1 sebagai satu ringgit.',key_term:'RM',key_definition:'RM ialah simbol ringgit Malaysia.'};
  Object.assign(example.content,{problem_statement:'Adakah RM5 ini duit syiling atau wang kertas?',visual:visual('RM5'),
    solution_steps:['Lihat bentuk wang ini.','Cari tanda RM5.','Ini wang kertas lima ringgit.'],
    common_mistake:'Memilih berdasarkan warna sahaja.',correct_reasoning:'Lihat bentuk dan baca nilai pada wang.'});
  cuba.content.widget_type='quiz_wheel'; // Underlying editor schema; pilot preview uses direct touch.
  cuba.content.instruction='Sentuh jawapan yang betul.';
  cuba.content.seed_data={questions:['5sen','RM1','50sen','RM10'].map(id=>({question:`${label(id)} ini duit syiling atau wang kertas?`,
    options:['Duit syiling','Wang kertas'], visual:visual(id), correct_index:id.startsWith('RM')?1:0, explanation:`Ini ${type(id).toLowerCase()}.`}))};
  Object.assign(quiz.content,{title:'Pengukuhan',questions:wangQuestions(),quiz_round_size:5,studio_core_bonus:true});
  Object.assign(recall.content,{summary_points:['Lihat bentuk wang.','Baca angka dan tanda pada wang.'],memory_tip:'Lihat bentuk. Baca nilainya.',
    flashcards:[...coins,...notes].map(id=>({term:label(id),definition:`${type(id)}: ${spoken[id]}.`}))});
  Object.assign(closing.content,{celebration_message:'Syabas! Kamu sudah kenal duit syiling dan wang kertas Malaysia.',
    badge_name:''});
  return lesson;
}
