import {createContext,useCallback,useContext,useEffect,useRef,useState} from "react";
import {compareRecorded} from "@/lib/kp2027CompareRecorded.mjs";

const CompareVoice=createContext(null);
const allowedHost="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/";
export const spoken=x=>typeof x==="string"?{text:x}:x;
export function useCompareVoice(){return useContext(CompareVoice);}
export function useComparePrompt(items){
 const voice=useCompareVoice();
 const {play,stop}=voice;
 const key=JSON.stringify(items.filter(x=>x&&spoken(x).text).map(spoken));
 useEffect(()=>{play(JSON.parse(key));return stop;},[key,play,stop]);
 return {unlocked:key==="[]"||!voice.enabled||(voice.queueKey===key&&voice.ready),current:voice.queueKey===key};
}
export function CompareVoiceProvider({children}){
 const [state,set]=useState({enabled:true,busy:false,cue:null,ready:false,failed:false,queueKey:""});
 const enabled=useRef(true),serial=useRef(0),player=useRef(null),last=useRef([]);
 const clean=useCallback(()=>{
  const p=player.current;player.current=null;
  if(!p)return;
  clearTimeout(p.timer);
  if(p.a){for(const event of ["playing","pause","waiting","seeking","seeked","ended","error"])p.a["on"+event]=null;p.a.pause();}
 },[]);
 const stop=useCallback(()=>{
  ++serial.current; clean();
  set(s=>({...s,busy:false,cue:null,ready:false,failed:false}));
 },[clean]);
 useEffect(()=>()=>{++serial.current;clean();},[clean]);
 const play=useCallback((payload)=>{
  ++serial.current; clean(); const token=serial.current;
  const items=payload.map(spoken).filter(x=>x?.text);
  last.current=items;
  set(s=>({...s,busy:enabled.current&&items.length>0,cue:null,ready:false,failed:false,queueKey:JSON.stringify(items)}));
  if(!enabled.current||!items.length)return;
  const finish=ok=>{if(token!==serial.current)return;clean();set(s=>({...s,busy:false,cue:null,ready:ok,failed:!ok}));};
  const run=i=>{
   if(token!==serial.current)return;
   clean();
   if(i===items.length){finish(true);return;}
   const {text,focus=null}=items[i], clip=compareRecorded[text];
   if(!clip?.url?.startsWith(allowedHost)){finish(false);return;}
   const a=new Audio(clip.url);
   a.playbackRate=clip.playbackRate??.88;
   player.current={a,timer:setTimeout(()=>finish(false),40000)};
   const isCurrent=()=>token===serial.current&&player.current?.a===a;
   const hide=()=>{if(isCurrent())set(s=>({...s,cue:null}));};
   const show=()=>{if(!isCurrent())return;clearTimeout(player.current.timer);set(s=>({...s,cue:focus}));};
   a.onplaying=show;
   a.onpause=()=>{if(isCurrent())clearTimeout(player.current.timer);hide();};
   a.onwaiting=()=>{if(isCurrent()){clearTimeout(player.current.timer);player.current.timer=setTimeout(()=>finish(false),40000);}hide();};
   a.onseeking=hide;
   a.onseeked=()=>{if(!a.paused&&a.readyState>=3)show();};
   a.onended=()=>{
    if(token!==serial.current||player.current?.a!==a)return;
    set(s=>({...s,cue:null}));
    clean();
    if(i===items.length-1){finish(true);return;}
    player.current={timer:setTimeout(()=>run(i+1),140)};
   };
   a.onerror=()=>finish(false);
   a.play().catch(()=>{if(player.current?.a===a)finish(false);});
  };
  run(0);
 },[clean]);
 const toggle=()=>{
  enabled.current=!enabled.current;
  set(s=>({...s,enabled:enabled.current}));
  if(enabled.current)play(last.current);else stop();
 };
 return <CompareVoice.Provider value={{...state,play,stop,toggle,replay:()=>play(last.current)}}>{children}</CompareVoice.Provider>;
}
