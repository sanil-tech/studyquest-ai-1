import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createManifest} from './export-bab7-bentuk-leda.mjs';
const prefix='docs/studyquest/audio/';
const route='https://media.base44.com/files/public/'+ '6a3f271e41dc4ee0d0d5abdf/';
const target='src/data/kssr/bentukLedaClips.json';
const receiptPath='docs/studyquest/evidence/bab7-leda-solo-verified-2026-12-16.json';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const raw=read(target);
let verified={};
try{verified=read(receiptPath).verified;}catch(e){if(e.code!=='ENOENT')throw e;}
const files=readdirSync(prefix).filter(x=>/^bab7-solo-capture-2026-12-16-\d+-\d+\.json$/.test(x)).sort();
const captured=new Map();
const manifest=createManifest(),authored=new Map(manifest.items.flatMap(({text,bindings})=>bindings.map(({missionId,slot})=>[missionId+'/'+slot,text])));
const failures=[], checked=new Set(), bad=new Set();
for(const file of files){
 for(const row of read(prefix+file).results){
  if(row.url)captured.set(row.i,row);else failures.push({i:row.i,error:row.error});
 }
}
function parseWav(b){
 if(b.length<44||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WAVE'||b.readUInt32LE(4)!==b.length-8)throw Error('Invalid WAV');
 let fmt,pcm;
 for(let at=12;at+8<=b.length;){
  const len=b.readUInt32LE(at+4), start=at+8;
  if(start+len>b.length)throw Error('Truncated chunk');
  const name=b.toString('ascii',at,at+4);
  if(name==='fmt ')fmt=b.subarray(start,start+len);
  if(name==='data')pcm=b.subarray(start,start+len);
  at=start+len+(len%2);
 }
 if(!fmt||fmt.length<16||fmt.readUInt16LE(0)!==1||fmt.readUInt16LE(2)!==1||fmt.readUInt32LE(4)!==24000||fmt.readUInt16LE(14)!==16||!pcm||pcm.length%2!==0)throw Error('Wrong PCM format');
 let peak=0,nonzero=0;
 for(let j=0;j<pcm.length;j+=2){const a=Math.abs(pcm.readInt16LE(j));if(a>peak)peak=a;if(a>128)nonzero++;}
 const duration=pcm.length/48000;
 if(duration<.22||duration>90||peak<256||nonzero<120)throw Error('Unexpected duration or silent PCM');
 return {duration, peak, wavSha256:createHash('sha256').update(b).digest('hex')};
}
let changed=0;
for(const {i,x,url,credits} of captured.values()){
 try{
  if(!url.startsWith(route)||!/^[-\w.]+\.audio$/.test(url.slice(route.length))||!Number.isFinite(credits))throw Error('Invalid source or debit');
  if(!Array.isArray(x.bindings)||!x.bindings.length||x.bindings.some(([m,k])=>authored.get(m+'/'+k)!==x.text||raw[m]?.[k]&&(raw[m][k].url!==url||raw[m][k].text!==x.text)))throw Error('Script changed or accepted clip already exists');
  let pcm=verified[i]?.url===url&&verified[i]?.text===x.text&&verified[i]?.pcm;
  if(!pcm){const bytes=execFileSync('curl',['--silent','--show-error','--fail','--connect-timeout','5','--max-time','18',url],{maxBuffer:6*1024*1024});pcm=parseWav(bytes);}
  verified[i]={url,text:x.text,bindings:x.bindings,credits,pcm};
  checked.add(i);
  for(const [m,k] of x.bindings){
   raw[m]??={};
   if(raw[m][k])continue;
   raw[m][k]={text:x.text,url};changed++;
  }
 }catch(e){bad.add(i);failures.push({i,error:String(e)});}
}
writeFileSync(target,JSON.stringify(raw,null,2)+'\n');
const summary={captured:captured.size,checked:checked.size,appliedSlots:Object.values(verified).reduce((s,v)=>s+v.bindings.length,0),addedThisRun:changed,credits:[...captured.values()].reduce((s,v)=>s+v.credits,0),pendingFailures:failures.filter(x=>!checked.has(x.i)).reduce((out,x)=>({...out,[x.i]:x.error}),{})};
writeFileSync(receiptPath,JSON.stringify({voice:'Leda',model:'gemini_3_8_flash_tts',scope:'Draft; original approved singles and grouped takes unchanged. Exact authored text + successful download + PCM fingerprint; not listening review.',summary,verified},null,2)+'\n');
console.log(JSON.stringify(summary));
