// Private QA: one media element. Every run owns its callbacks and deadlines.
export function createQaPlayer({audio, element, schedule=setTimeout, cancel=clearTimeout, update}) {
  let generation=0, cancelItem=()=>{}, running=false;
  function stop(notify=true) {
    generation++; cancelItem(); cancelItem=()=>{}; running=false;
    const media=element();
    if(media){
      for(const name of ["playing","ended","error","pause","waiting","stalled","timeupdate","seeking"]) media["on"+name]=null;
      media.pause();
    }
    if(notify)update({speaking:false,activeOption:null});
  }
  function start(clips,{audible=true,onComplete,onFailure,onStarted,required=false}={}) {
    stop();
    update({cue:false,status:""});
    if(!audible){update({cue:true});return;}
    const media=element();
    if(!media){update({cue:true,status:"Audio belum tersedia. Guru boleh membaca arahan."});onFailure?.();return;}
    const token=generation;
    running=true;update({speaking:true});
    function finish(status=""){if(token!==generation)return;stop();update({cue:true,status});if(status)onFailure?.();else onComplete?.();}
    function step(index) {
      if(token!==generation)return;
      if(index>=clips.length){finish();return;}
      const {key,option=null,windows}=clips[index];
      const record=audio[key];
      if(!record){finish("Klip suara belum tersedia. Kamu boleh teruskan.");return;}
      let waiting=null,deadline=null,current=true,playing=false,started=false;
      cancelItem=()=>{current=false;cancel(waiting);cancel(deadline);};
      const valid=()=>current&&token===generation;
      const wait=()=>{
        cancel(waiting);
        waiting=schedule(()=>{if(valid())finish("Audio lambat dimuat. Kamu boleh dengar semula atau teruskan.")},8000);
      };
      const focus=()=>{
        if(!valid()||!playing)return;
        const position=media.currentTime;
        update({activeOption:windows ? (windows.find(w=>w.start<=position&&position<w.end)?.option??null) : option});
      };
      media.onplaying=()=>{if(valid()){playing=true;cancel(waiting);waiting=null;if(!started){started=true;onStarted?.(index,key);}focus();}};
      media.ontimeupdate=focus;
      media.onseeking=()=>{
        if(!valid())return;
        update({activeOption:null});
        if(required&&playing)finish("Audio belum selesai. Dengar dari awal atau gunakan panduan tanpa bunyi.");
      };
      media.onended=()=>{
        if(!valid()||(required&&(!media.ended||!playing)))return;
        cancelItem();
        for(const name of ["playing","ended","error","pause","waiting","stalled","timeupdate","seeking"]) media["on"+name]=null;
        update({activeOption:null});step(index+1);
      };
      media.onerror=()=>{if(valid())finish("Klip ini tidak dapat dimainkan. Kamu boleh teruskan.")};
      media.onpause=()=>{if(valid()&&playing&&media.paused&&!media.ended)finish("Audio dijeda. Kamu boleh teruskan atau dengar semula.")};
      media.onwaiting=media.onstalled=()=>{if(valid()){playing=false;update({activeOption:null});wait();}};
      media.src=record.url;media.playbackRate=record.playbackRate??1;media.volume=record.volume??1;
      wait();
      deadline=schedule(()=>{if(valid())finish("Audio mengambil masa terlalu lama. Kamu boleh teruskan.")},60000);
      function rejected(){if(valid())finish("Tekan Dengar suara Suku untuk memainkan audio, atau teruskan bersama guru.");}
      try{Promise.resolve(media.play()).catch(rejected)}catch{rejected()}
    }
    if(clips.length)step(0);else finish();
  }
  return {start,stop,get running(){return running;}};
}
export function choiceTracks(options,optionAudioKey) {
  return options.map((value,option)=>({key:optionAudioKey(value),option})).filter(track=>track.key);
}
export function questionTracks(question,optionAudioKey,{questionOnly={},verifiedCues={}}={}) {
  const key="question-"+question.sourceIndex;
  if([0,1,8].includes(question.sourceIndex)){
    if(questionOnly[key])return [{key:questionOnly[key]},...choiceTracks(question.options,optionAudioKey)];
    // A combined recording without verified boundaries still plays once, with no guessed highlights.
    return [{key,windows:verifiedCues[key]}];
  }
  return [{key},...choiceTracks(question.options,optionAudioKey)];
}
