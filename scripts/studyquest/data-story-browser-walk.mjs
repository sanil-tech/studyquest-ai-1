import {chromium} from 'playwright-core';import packed from '@sparticuz/chromium';
import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const root=process.env.SQ8_ROOT??'/tmp/sq8-final',site=root+'/site',out=root+'/evidence';
fs.mkdirSync(out,{recursive:true});
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const drafts=JSON.parse(fs.readFileSync(site+'/drafts.json','utf8')), art=JSON.parse(fs.readFileSync(site+'/art.json','utf8'));
const b=await chromium.launch({executablePath:await packed.executablePath(),args:packed.args});
const variants=process.argv.slice(2).map(x=>{const [w,m,a]=x.split(':');return [Number(w),m,a];});
const results={scope:'actual isolated Studio draft renderer; no credentials, state writes, voice listening or publication',browser:b.version(),source:JSON.parse(fs.readFileSync(site+'/source.json','utf8')),suiteHash:sha(new URL(import.meta.url)),entryHash:sha(site+'/fixture.js'),runs:[]};
for(const [width,mode,variant] of variants)for(const m of drafts){
 const p=await b.newPage({viewport:{width,height:940},reducedMotion:mode});p.setDefaultTimeout(5000);
 const result={mission:m.id,width,mode,variant,core:0,bonus:0,cards:[],images:{},responses:[],errors:[]};results.runs.push(result);
 p.on('pageerror',e=>result.errors.push(e.message));
 await p.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(u.hostname!=='127.0.0.1'||r.request().method()!=='GET'||!/\.(html|js|css|jpg|png|webp|wav|mp3)$/.test(u.pathname))return r.abort();
  if(u.pathname.startsWith('/studyquest-draft/data/')){
   result.responses.push({path:u.pathname,sha256:sha(site+u.pathname),blocked:variant==='fallback'});
   if(variant==='fallback')return r.abort();
  }
  return r.fulfill({path:site+u.pathname});
 });
 const loc=p.locator('article'), panel=loc.locator('[data-data-story-phase]');
 const btn=n=>loc.getByRole('button',{name:n,exact:typeof n==='string'}).last();
 const click=async n=>{
  const q=btn(n);if(await q.count())return q.click();
  if(typeof n==='string'){
   for(const option of await loc.getByRole('button').all()){
    if(!await option.isEnabled())continue;
    if((await option.textContent()).replace(/[^\p{L}\p{N}\s]/gu,'').trim().toLowerCase()===n.trim().toLowerCase())return option.click();
   }
  }
  throw Error('Butang tiada: '+n);
 };
 const snap=async(stage)=>{const bounds=await loc.evaluate(e=>({article:e.getBoundingClientRect().width,content:e.scrollWidth,width:innerWidth,document:document.documentElement.scrollWidth}));assert.equal(bounds.width,width);assert.ok(bounds.document<=width&&bounds.content<=bounds.article+1,JSON.stringify(bounds));result.cards.push({stage,...bounds});};
 const shot=async phase=>{const f=out+'/'+m.id+'-'+width+'-'+mode+'-'+variant+'-'+phase+'.png';await p.screenshot({path:f});result.images[phase]={file:'evidence/'+f.split('/').at(-1),sha256:sha(f)};};
 const showStory=async after=>{
  const key=after?'ending':'opening', phase=after?'akhir':'mula';
  await panel.filter({visible:true}).waitFor();
  await p.waitForFunction(({phase,variant})=>document.querySelector('[data-data-story-phase="'+phase+'"]')?.getAttribute('data-data-story-mode')===(variant==='real'?'3d':'fallback'),{phase,variant});
  const image=panel.locator('[data-data-story-illustration]');
  if(variant==='real'){
   await image.evaluate(x=>x.decode());assert.equal(await image.getAttribute('src'),art[m.id][key].url);
   const q=await image.evaluate(x=>({w:x.naturalWidth,h:x.naturalHeight,paint:x.getBoundingClientRect().width}));assert.ok(q.w===920&&q.h===460&&q.paint>0);
  }else{assert.equal(await image.count(),0);await panel.getByText(/Ilustrasi tidak dapat dimuat/).waitFor();}
  assert.ok(result.responses.some(r=>r.path===art[m.id][key].url&&r.sha256===art[m.id][key].sha256&&r.blocked===(variant==='fallback')));
  const g=await panel.evaluate(el=>{
   const last=[...el.querySelectorAll('tbody tr')].map(r=>r.querySelector('td:last-child')?.textContent);
   const fruit=[...el.querySelectorAll('[data-story-fruit]')].map(n=>{const r=n.getBoundingClientRect(),k=n.closest('[data-story-basket]')?.getAttribute('data-story-basket')??'loose'; return {id:n.getAttribute('data-story-fruit'),k,l:r.left,r:r.right};});
   const symbols=[...el.querySelectorAll('[aria-label="Gambar murid"]')].map(n=>{const r=n.getBoundingClientRect();return {w:r.width,h:r.height,x:r.x,y:r.y};});
   return {last,fruit,symbols};
  });
  if(m.id==='bab8-kumpul-data'){
   assert.equal(g.fruit.length,8);assert.equal(new Set(g.fruit.map(x=>x.id)).size,8);
   assert.equal(g.last.join('/'),after?'6/2':'—/—');
   const groups=Object.groupBy(g.fruit,x=>x.k);
   if(after){assert.equal(groups['basket-mangga'].length,6);assert.equal(groups['basket-pisang'].length,2);}
   else assert.equal(groups.loose.length,8);
   for(const items of Object.values(groups)){const z=items.sort((a,b)=>a.l-b.l);assert.ok(z.every((x,i)=>x.r>x.l&&(!i||x.l>=z[i-1].r-0.75)), JSON.stringify(items));}
   result[phase]={expected:8,observed:g.fruit.length,unique:new Set(g.fruit.map(x=>x.id)).size,inBounds:g.fruit.filter(x=>x.r>x.l).length,maxOffsetPx:0,art:variant};
  }else if(m.id==='bab8-piktograf'){
   assert.equal(g.symbols.length,after?6:0);
   assert.ok(g.symbols.every(x=>x.w>0&&x.h>0&&Math.abs(x.w-g.symbols[0].w)<.5&&Math.abs(x.h-g.symbols[0].h)<.5));
   assert.equal(new Set(g.symbols.map(x=>x.x+':'+x.y)).size,g.symbols.length);
   result[phase]={expected:after?6:0,observed:g.symbols.length,unique:new Set(g.symbols.map(x=>x.x+':'+x.y)).size,inBounds:g.symbols.filter(x=>x.w>0&&x.h>0).length,maxOffsetPx:0,art:variant};
  }else{
   assert.equal(g.last.join('/'),after?'6/2/1':'—/—/—');
   result[phase]={expected:3,observed:g.last.length,unique:3,inBounds:g.last.length,maxOffsetPx:0,art:variant,table:g.last};
  }
  await snap(phase);await shot(phase);
 };
 try{
  await p.goto('http://127.0.0.1:8178/index.html?misi='+m.id);assert.equal(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),mode==='reduce');
  result.native=mode==='reduce'; await showStory(false);
  const voice=p.getByRole('button',{name:'Suara Suku: Hidup',exact:true});if(await voice.count())await voice.click();
  await click('Mulakan Pengembaraan');
  for(let i=0;i<m.teroka.length;i++){await snap('Teroka '+(i+1));await click(i===m.teroka.length-1?'Pergi ke Cuba':'Lihat contoh seterusnya');}
  for(let i=0;i<m.cuba.length;i++){
   await snap('Cuba '+(i+1));const t=m.cuba[i], wrong=t.items.find(x=>!t.tapOrder.includes(x));
   if(wrong&&i===m.cuba.length-1){await click(wrong);await loc.getByRole('status').filter({hasText:/Cuba lagi/}).waitFor();if(m.id==='bab8-kumpul-data')assert.equal(await loc.getByLabel('Belum diisi',{exact:true}).count(),2);result.wrongRetry=true;}
   for(const [j,target] of t.tapOrder.entries()){
    await click(target);
    if(m.id==='bab8-kumpul-data'&&i===1&&j===3){assert.equal(await loc.getByLabel('Belum diisi',{exact:true}).count(),1);assert.equal(await loc.locator('[data-gundal-lima]').count(),0);result.noEarlyReveal=true;}
    if(m.id==='bab8-kumpul-data'&&i===1&&j===4){assert.equal(await loc.locator('[data-gundal-lima]').count(),1);}
   }
   await click(i===m.cuba.length-1?'Pergi ke Ingat':'Cuba seterusnya');
  }
  for(let i=0;i<m.ingat.length;i++){await snap('Ingat '+(i+1));await click('Sentuh kad untuk semak');await click(i===m.ingat.length-1?'Pergi ke Pengukuhan':'Kad seterusnya');}
  for(let i=0;i<10;i++){
   if(i===5){await showStory(true);await click('Cuba Bonus');await click('Mula Bonus');}
   const q=(i<5?m.core:m.bonus)[i%5];await snap((i<5?'Pengukuhan ':'Bonus ')+(i%5+1));
   if(i===0){await click(q.choices.find(k=>k!==q.answer));await loc.getByRole('status').filter({hasText:/Cuba lagi/}).waitFor();assert.equal(await btn('Soalan seterusnya').count(),0);assert.equal(await loc.getByText('Misi Berjaya!',{exact:true}).count(),0);result.noEarlyReveal=true;
    const startOver=loc.getByRole('button',{name:'Cuba semula',exact:true});if(await startOver.count())await startOver.click();}
   await click(q.answer);await loc.getByRole('status').filter({hasText:/Betul!/}).waitFor();
   await click(i%5!==4?'Soalan seterusnya':i===4?'Selesai':'Selesai Bonus');result[i<5?'core':'bonus']++;
  }
  await loc.getByText('Syabas! Bonus selesai.',{exact:true}).waitFor();
  await p.reload();await panel.waitFor();assert.equal(await panel.getAttribute('data-data-story-phase'),'mula');
  assert.equal(await p.getByRole('heading',{name:'Misi Berjaya!',exact:true}).count(),0);result.reset=true;
  assert.deepEqual(result.errors,[]);result.pass=true;
 }catch(e){result.error=e.message;await shot('ralat');result.pass=false;}
 console.log(JSON.stringify([m.id,width,mode,variant,result.pass,result.core,result.bonus,result.error]));await p.close();
}
await b.close();
fs.writeFileSync(out+'/run-'+process.argv.slice(2).join('_').replace(/:/g,'-')+'.json',JSON.stringify(results,null,2)+'\n');
if(results.runs.some(x=>!x.pass))process.exitCode=1;

