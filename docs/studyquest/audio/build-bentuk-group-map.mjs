import fs from 'node:fs';
import {validateDataTakes} from '../../../src/lib/dataGroupedTake.mjs';
const dir='docs/studyquest/audio/';
const plan=JSON.parse(fs.readFileSync(dir+'bab7-group-plan.json'));
const json=f=>JSON.parse(fs.readFileSync(dir+f));
const candidates=Object.assign({},...fs.readdirSync(dir).filter(f=>/^bab7-master-candidates-.+\.json$/.test(f)).map(json));
const pcm=Object.assign({},...fs.readdirSync(dir).filter(f=>/^bab7-pcm-.+\.json$/.test(f)).map(json));
const map={}, rejected=[];
const ms=n=>Math.round(n*1000)/1000;
for(const {id,key,parts} of plan){
 const input=parts.join('\n\n'), url=candidates[input]; if(!url)continue;
 const data=pcm[input];
 if(!data||data.error){rejected.push({id,key,why:data?.error??'PCM belum diaudit'});continue;}
 const {duration,pauses,sha256}=data;
 const n=parts.length-1;
 const gaps=pauses.filter(([a,b])=>a>.15&&b<duration-.02&&b-a>=.445).slice(-n);
 const cuts=gaps.map(([a,b])=>ms((a+b)/2));
 const windows=gaps.map(([a,b],i)=>[cuts[i],ms(b-.035),ms(Math.min(gaps[i+1]?gaps[i+1][0]+.07:duration,cuts[i+1]??duration)),cuts[i+1]??duration]);
 const validSpeech=gaps.length===n&&gaps.every(([a,b],i)=>cuts[i]>=a+.025&&cuts[i]<=b-.025&&(gaps[i+1]?.[0]??duration)-b>=.19&&(gaps[i+1]?.[0]??duration)-b<=Math.max(3.65,.18*parts[i+1].length));
 const row={parts,model:'gemini_2_5_flash_tts',voice:'Leda',duration,sha256,url,windows};
 const scripts=Object.fromEntries(parts.map((p,i)=>[i?key+'-pilihan-'+(i-1):key+(key.startsWith('soalan-')?'-stem':''),p]));
 if(!validSpeech||!validateDataTakes({[key]:row},scripts)[key]){rejected.push({id,key,parts,why:'Cue perlu semakan',duration,pauses});continue;}
 (map[id]??={})[key]=row;
}
fs.writeFileSync('src/data/kssr/bentukGroupedTakes.json',JSON.stringify(map,null,2)+'\n');
fs.writeFileSync(dir+'bab7-group-review.json',JSON.stringify(rejected,null,2)+'\n');
console.log(JSON.stringify({total:plan.length,candidates:Object.keys(candidates).length,byMission:Object.fromEntries(Object.entries(map).map(([k,v])=>[k,Object.keys(v).length])),rejected:rejected.length}));
