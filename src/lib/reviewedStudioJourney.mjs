export const REVIEWED_STUDIO_FORMAT="studio-suku-v1";
export function splitReviewedQuiz(questions=[]){
 const rows=questions.map((question,index)=>({question,index}));
 return {core:rows.filter(x=>x.question.round==="core"),bonus:rows.filter(x=>x.question.round==="practice")};
}
export function advanceReviewedStop(state,{coreSolved=false}={}){
 if(state.done)return state;
 if(state.stop===4)return coreSolved?{...state,done:true}:state;
 const stop=state.stop+1;return {stop,furthest:Math.max(state.furthest,stop),done:false};
}
export function isReviewedStudioLesson(lesson){
 const blocks=Object.fromEntries((lesson?.blocks||[]).map(b=>[b.block_type,b.content]));
 const story=blocks.STORY_HOOK,media=story?.suku_journey;
 if(media?.format!==REVIEWED_STUDIO_FORMAT)return false;
 const {core,bonus}=splitReviewedQuiz(blocks.KNOWLEDGE_CHECK?.questions);
 const calendar=["hari-minggu-bulan","selesaikan-masa"].includes(media.kind);
 if(calendar)return core.length===5&&bonus.length===5&&media.explore?.length===4&&media.storyArt?.opening?.url&&media.storyArt?.ending?.url&&media.missionCards?.length===3&&blocks.INTERACTIVE_PRACTICE?.seed_data?.items?.length===4&&blocks.KEY_TAKEAWAY?.flashcards?.length===4;
 const jam=media.kind==="kenali-jam-dan-masa";
 const readTime=media.kind==="sebut-dan-tulis-waktu";
 return core.length===5&&bonus.length===5&&media.explore?.length===4&&(jam||(readTime&&media.storyArt?.opening?.url&&media.storyArt?.ending?.url)||media.closingArt)&&
  blocks.INTERACTIVE_PRACTICE?.seed_data?.items?.length===(jam?6:4)&&blocks.KEY_TAKEAWAY?.flashcards?.length===4;
}
