import {createContext,useCallback,useContext,useEffect,useRef,useState} from "react";
import {compareRecorded} from "@/lib/kp2027CompareRecorded.mjs";

const CompareVoice=createContext(null);
export const hasCompareClips=items=>items.every(x=>Boolean(compareRecorded[spoken(x).text]?.url));
const ALLOWED_AUDIO_HOSTS=[
 "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/",
 "https://media.base44.com/files/public/6b2a36c57f3e8627a3520ab5/",
];
const isAllowedAudioHost=url=>typeof url==="string"&&ALLOWED_AUDIO_HOSTS.some(prefix=>url.startsWith(prefix));
export const spoken=x=>typeof x==="string"?{text:x}:x;
export function useCompareVoice(){return useContext(CompareVoice);}
export function useComparePrompt(items){
 const voice=useCompareVoice();
 const {ensure,release}=voice;
 const key=JSON.stringify(items.filter(x=>x&&spoken(x).text).map(spoken));
 useEffect(()=>{ensure(JSON.parse(key),key);return ()=>release(key);},[key,ensure,release]);
 return {unlocked:key==="[]"||!voice.enabled||(voice.queueKey===key&&voice.ready),current:voice.queueKey===key};
}
export function CompareVoiceProvider({children,recorded=compareRecorded}){
 const [state,set]=useState({enabled:true,busy:false,cue:null,ready:false,failed:false,errorKind:null,queueKey:"",playbackId:0});
 const enabled=useRef(true),serial=useRef(0),player=useRef(null),last=useRef([]),media=useRef(null),activeKey=useRef(null);
 const clean=useCallback(()=>{
  const p=player.current;player.current=null;
  if(!p)return;
  clearTimeout(p.timer);clearInterval(p.segmentTimer);
  if(p.a){for(const event of ["playing","pause","waiting","seeking","seeked","timeupdate","loadedmetadata","ended","error"])p.a["on"+event]=null;p.a.pause();}
 },[]);
 const stop=useCallback(()=>{
  ++serial.current; activeKey.current=null; clean();
  set(s=>({...s,busy:false,cue:null,ready:false,failed:false,errorKind:null}));
 },[clean]);
 useEffect(()=>()=>{++serial.current;clean();},[clean]);
 const play=useCallback((payload)=>{
  ++serial.current; clean(); const token=serial.current;
  const items=payload.map(spoken).filter(x=>x?.text);
  last.current=items;activeKey.current=JSON.stringify(items);
  set(s=>({...s,busy:enabled.current&&items.length>0,cue:null,ready:false,failed:false,errorKind:null,queueKey:JSON.stringify(items),playbackId:token}));
  if(!enabled.current||!items.length)return;
  const finish=(ok,errorKind="playback")=>{if(token!==serial.current)return;clean();set(s=>({...s,busy:false,cue:null,ready:ok,failed:!ok,errorKind:ok?null:errorKind}));};
  const run=i=>{
   if(token!==serial.current)return;
   clean();
   if(i===items.length){finish(true);return;}
   const {text,focus=null,timeline,segment,clip:inlineClip}=items[i], clip=inlineClip||recorded[text];
   if(!isAllowedAudioHost(clip?.url)){finish(false);return;}
   const a=media.current??(media.current=new Audio());
   a.src=clip.url;
   if(segment&&(!(segment.to>segment.from)||segment.from<0||segment.to>clip.seconds)){finish(false);return;}
   a.playbackRate=clip.playbackRate??.88;
   player.current={a,timer:setTimeout(()=>finish(false),40000)};
   const current=player.current;
   const isCurrent=()=>token===serial.current&&player.current===current;
   let cueActive=false;
   const publishCue=cue=>{if(isCurrent())set(s=>s.cue===cue?s:{...s,cue});};
   const hide=()=>{cueActive=false;publishCue(null);};
   const sync=()=>{if(isCurrent()&&cueActive&&!a.paused&&!a.seeking){
    if(segment&&a.currentTime>=segment.to){advance();return;}
    if(segment&&a.currentTime<segment.from){publishCue(null);return;}
    publishCue(timeline ? (timeline.find(c=>a.currentTime>=c.from&&a.currentTime<c.to)?.focus??null) : focus);
   }};
   const show=()=>{if(!isCurrent())return;clearTimeout(player.current.timer);cueActive=true;sync();};
   a.onplaying=show;
   a.ontimeupdate=timeline||segment?sync:null;
   a.onpause=()=>{if(isCurrent())clearTimeout(player.current.timer);hide();};
   a.onwaiting=()=>{if(isCurrent()){clearTimeout(player.current.timer);player.current.timer=setTimeout(()=>finish(false),40000);}hide();};
   a.onseeking=hide;
   a.onseeked=()=>{if(!a.paused&&a.readyState>=3)show();};
   const advance=()=>{
    if(!isCurrent())return;
    set(s=>({...s,cue:null}));
    clean();
    if(i===items.length-1){finish(true);return;}
    player.current={timer:setTimeout(()=>run(i+1),140)};
   };
   a.onended=advance;
   if(segment){
    a.onloadedmetadata=()=>{if(isCurrent()&&a.currentTime<segment.from)a.currentTime=segment.from;};
    try{a.currentTime=segment.from;}catch{}
    current.segmentTimer=setInterval(sync,25);
   }
   a.onerror=()=>finish(false);
   a.play().catch(error=>{if(isCurrent())finish(false,error?.name==="NotAllowedError"?"autoplay":"playback");});
  };
  run(0);
 },[clean,recorded]);
 const ensure=useCallback((items,key)=>{if(activeKey.current!==key)play(items);},[play]);
 const release=useCallback(key=>{if(activeKey.current===key)stop();},[stop]);
 const toggle=()=>{
  enabled.current=!enabled.current;
  set(s=>({...s,enabled:enabled.current}));
  if(enabled.current)play(last.current);else stop();
 };
 return <CompareVoice.Provider value={{...state,play,stop,ensure,release,toggle,pause:()=>player.current?.a?.pause(),resume:()=>player.current?.a?.play().catch(()=>{}),replay:()=>play(last.current)}}>{children}</CompareVoice.Provider>;
}
