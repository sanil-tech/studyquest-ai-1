import {readFileSync} from 'node:fs';
import {buildBentukStudioSpec} from '../src/data/kssr/bentukStudioSpec.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../src/data/kssr/'+n+'.json',import.meta.url)));
const ds=read('draf-studio-bab7'), visual=read('draf-visual-bab7'), clips=read('bentukLedaClips'), takes=read('bentukGroupedTakes');
const missing=[];
const missions=ds.map(d=>{
 const {scripts,clips:c,groupedTakes}=buildBentukStudioSpec(d,visual[d.id],clips[d.id],takes[d.id]).story.sukuJourney;
 const covered=new Set([...Object.keys(c),...Object.entries(groupedTakes).flatMap(([p,t])=>[p.startsWith('soalan-')?p+'-stem':p,...t.windows.map((_,i)=>p+'-pilihan-'+i)])]);
 const gaps=Object.entries(scripts).filter(([k])=>!covered.has(k));
 gaps.forEach(([slot,text])=>missing.push({mission:d.id,slot,text}));
 return {mission:d.id,total:Object.keys(scripts).length,coverage:Object.keys(scripts).length-gaps.length,missing:gaps.length};
});
const total=missions.reduce((s,m)=>s+m.total,0);
const summary={total,covered:total-missing.length,missing:missing.length,missions};
console.log(JSON.stringify(process.argv.includes('--include-gaps')?{...summary,gaps:missing}:summary,null,2));
if(process.argv.includes('--require-full')&&missing.length)process.exitCode=1;
