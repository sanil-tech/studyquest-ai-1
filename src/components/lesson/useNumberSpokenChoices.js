import {useContext,useEffect,useState} from "react";
import {ReviewNarrationContext} from "@/lib/reviewNarrationContext";
import ledger from "@/data/kssr/bab1ChoiceCues.json";
import {matchNumberChoice,numberSpokenChoice} from "@/lib/bab1SpokenChoices.mjs";
import useStudyQuestMediaClock from "@/components/useStudyQuestMediaClock";
import "./spokenChoiceButtons.css";

function useCue(row){
 const [current,setCurrent]=useState(null);
 useEffect(()=>{setCurrent(null);},[row]);
 const onClock=row?(clock)=>{
   const index=numberSpokenChoice(row,clock);
   setCurrent(now=>now?.row===row&&now.index===index?now:{row,index});
 }:undefined;
 return {onClock,talking:row&&current?.row===row?current.index:-1,overrideUrl:row?.replacement?row.url:undefined};
}
export function useReviewedChoices(mission,slot,stem,choices){
 const ctx=useContext(ReviewNarrationContext);
 const base=ctx?.urls?.[slot];
 return useCue(ctx?.enabled&&base?matchNumberChoice(ledger,mission,slot,base,stem,choices):null);
}
export function useNumberPlayerChoices(player,mission,slot,base,stem,choices){
 const row=base?matchNumberChoice(ledger,mission,slot,base,stem,choices):null;
 const cue=useCue(row);
 useStudyQuestMediaClock(player,row?row.url+"|"+slot:"",cue.onClock?(clock)=>{
   if(player.current?.src!==row.url)cue.onClock({status:"paused"});else cue.onClock(clock);
 }:undefined);
 return cue.talking;
}
