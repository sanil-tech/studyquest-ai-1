import {openLab,prepareOffline} from "./onboarding-progress-lab.mjs";
import {existsSync,writeFileSync} from "node:fs";
import {setTimeout as delay} from "node:timers/promises";
const [journal,progress,serialized,fault,flag,start]=process.argv.slice(2);
const db=openLab(journal,progress);
try{
 const s=JSON.parse(serialized);
 const result=await prepareOffline(db,s,{fault,beforeClaim:flag?async()=>{
  writeFileSync(flag,"observed-absent");
  const expires=Date.now()+8000;
  while(!existsSync(start)&&Date.now()<expires)await delay(10);
  if(!existsSync(start))throw Error("Race barrier timed out");
 }:undefined});
 console.log(JSON.stringify(result));
}finally{db.close();}
