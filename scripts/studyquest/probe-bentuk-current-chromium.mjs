import assert from "node:assert/strict";
import {chromium} from "playwright-core";
import pack from "@sparticuz/chromium";
import {readFileSync,mkdirSync,writeFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
const root="/tmp/sq7-current", site=root+"/site", out=root+"/evidence";
const hash=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
const d=JSON.parse(readFileSync(new URL("draf-studio-bab7.json",import.meta.url)));
const assets=new Map(readFileSync(root+"/assets-urls.txt","utf8").trim().split("\n").map(row=>row.split(" ")));
const versions=Object.fromEntries(readFileSync(root+"/author.jsonl","utf8").trim().split("\n").map(l=>{let x=JSON.parse(l);return [x.id,x.version]}));
const width=Number(process.env.SQ_WIDTH||390),mode=process.env.SQ_MOTION||"reduce",variant=process.env.SQ_VARIANT||"art";
const ids=process.argv.slice(2).length?process.argv.slice(2):["kenali-bentuk-2d","pola-bentuk-2d","pola-bentuk-3d"];
const base=out+"/"+width+"-"+mode+"-"+variant;
mkdirSync(base,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:await pack.executablePath(),args:pack.args});
const report={version:b.version(),source:readFileSync(site+"/draft-commit.txt","utf8").trim(),build:Object.fromEntries(["fixture.js","fixture.css","main.css","index.html"].map(f=>[f,hash(site+"/"+f)])),suite:hash(new URL(import.meta.url)),width,mode,variant,runs:[]};
for(const id of ids){
 const m=d.find(x=>x.id===id);if(!m)throw new Error(id);
 const p=await b.newPage({viewport:{width,height:960},reducedMotion:mode});p.setDefaultTimeout(4200);
 const wanted=assets.get(id), expectedPath=root+"/art/"+new URL(wanted).pathname.split("/").at(-1);
 const run={id,fingerprint:versions[id],core:0,bonus:0,routes:[],shots:[],geometry:{},monitors:[],errors:[],assetSha256:hash(expectedPath)};report.runs.push(run);
 p.on("pageerror",e=>run.errors.push(e.message));
 await p.route("**/*",r=>{const u=new URL(r.request().url());if(u.href===wanted){run.routes.push([wanted,variant]);return variant==="fallback"?r.abort():r.fulfill({path:expectedPath});}
  const f=site+u.pathname;return u.hostname==="127.0.0.1"&&r.request().method()==="GET"&&existsSync(f)?r.fulfill({path:f}):r.abort();});
 const article=p.locator("article").first();
 const button=(label,target=article)=>target.getByRole("button",{name:label,exact:typeof label==="string"}).last();
 const click=async(label,target=article)=>{const b=button(label,target);if(await b.count())return b.click();if(typeof label==="string"){const t=target.getByRole("button").filter({has:target.page().getByText(label,{exact:true})}).last();if(await t.count())return t.click();}throw Error("No button: "+label+" / "+JSON.stringify(await target.getByRole("button").allTextContents()));};
 const state=async n=>{const s=await article.evaluate(el=>({scroll:document.documentElement.scrollWidth,doc:innerWidth,article:el.getBoundingClientRect().width,inner:el.scrollWidth,header:el.querySelector("h3")?.innerText,media:matchMedia("(prefers-reduced-motion:reduce)").matches}));assert.equal(s.doc,width);assert.equal(s.media,mode==="reduce");assert.ok(s.scroll<=width+1&&s.inner<=s.article+1,JSON.stringify(s));run.monitors.push({state:n,...s});};
 const shot=async name=>{const image=base+"/"+id+"-"+name+".png";await p.screenshot({path:image});run.shots.push({name,width,sha256:hash(image)});};
 async function panel(phase){
  const fig=article.locator("figure").first();
  await fig.waitFor();
  const pic=fig.locator("img[data-story-panel]");
  if(variant==="fallback"){
   await fig.locator("svg").first().waitFor();
   assert.equal(await pic.count(),0);
  } else {
   await pic.evaluate(e=>e.decode());
   assert.equal(await pic.getAttribute("src"),wanted);
   const box=await pic.evaluate(e=>{const s=getComputedStyle(e),v=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return {top:v.top,left:v.left,width:v.width,height:v.height,pTop:p.top,pWidth:p.width,pHeight:p.height,transform:s.transform};});
   assert.ok(box.width>0&&box.pHeight>0&&Math.abs(box.width-box.pWidth)<2);
   assert.equal(box.transform==="none",phase==="Misi");
   if(phase==="Misi")assert.ok(Math.abs(box.top-box.pTop)<1);
   else assert.ok(Math.abs((box.pTop-box.top)-box.height/2)<2,JSON.stringify(box));
   run.geometry[phase]=box;
  }
  if(id.startsWith("pola-")&&variant==="fallback"){
   const station=fig.getByLabel("Barisan dari kiri ke kanan");
   const slots=await station.locator(":scope > div").evaluateAll(es=>es.map(x=>({b:x.getBoundingClientRect().toJSON(),v:x.querySelector("[role=img]")?.getAttribute("aria-label")})));
   assert.equal(slots.length,6);
   assert.equal(slots.filter(x=>x.v==="Ruang kosong").length,phase==="Misi"?1:0);
   if(phase==="Misi")assert.equal(slots[2].v,"Ruang kosong");
   assert.ok(slots.every((v,i)=>v.b.width>0&&v.b.left>=-1&&v.b.right<=width+1&&(!i||v.b.top>slots[i-1].b.top||v.b.left>=slots[i-1].b.right-1)));
   if(phase==="Misi Berjaya"){
    const previous=run.geometry.Misi;assert.deepEqual(slots.map((x,i)=>x.v!==previous[i].v?i:null).filter(x=>x!==null),[2]);
    assert.equal(slots[2].v,id.endsWith("3d")?"Blok dengan muka-muka persegi":"Kad bulat");
   }
   run.geometry[phase]=slots;
  }
 }
 try{
 await p.goto("http://127.0.0.1:8188/index.html?misi="+id);
 await state("Misi");await panel("Misi");await shot("mula");
 await click("Mulakan Pengembaraan");
 for(let i=0;i<m.teroka.length;i++){await state("Teroka "+(i+1));await click(i===m.teroka.length-1?"Pergi ke Cuba":"Lihat contoh seterusnya");}
 for(let i=0;i<m.cuba.length;i++){
  await state("Cuba "+(i+1));const t=m.cuba[i];const area=article.getByRole("group",{name:"Pilihan tindakan"});
  if(t.mode?.startsWith("creative")){
   assert.equal(await button("Simpan reka bentuk").count(),0);
   for(let j=0;j<t.completion.minPlaced;j++){await click(t.items[j],area);await click("Letak di tempat "+(j+1));}
   await click("Simpan reka bentuk");
  } else {
   const targets=t.mode==="accepted-pairs"?t.completion.acceptedPairs[0]:t.tapOrder;
   if(i===0){
    const incorrect=t.items.find(v=>!targets.includes(v));
    if(id==="kenali-bentuk-2d"){assert.equal(await article.getByRole("img",{name:"Kertas untuk surihan",exact:true}).count(),1);await shot("surihan-kosong");}
    if(incorrect){await click(incorrect,area);await article.getByRole("status").filter({hasText:/Cuba lagi/}).first().waitFor();assert.equal(await button("Cuba seterusnya").count(),0);run.wrongCuba=true;}
    if(id==="kenali-bentuk-2d"){assert.equal(await article.getByRole("img",{name:"Kad bulat",exact:true}).count(),0);assert.equal(await article.getByRole("img",{name:"Kertas untuk surihan",exact:true}).count(),1);await shot("surihan-salah");}
   }
   for(const x of targets)await click(x,area);
   if(i===0&&id==="kenali-bentuk-2d"){assert.equal(await article.getByRole("img",{name:"Kad bulat",exact:true}).count(),1);assert.equal(await article.getByRole("img",{name:"Kertas untuk surihan",exact:true}).count(),0);await shot("surihan-betul");}
  }
  await click(i===m.cuba.length-1?"Pergi ke Ingat":"Cuba seterusnya");
 }
 for(let i=0;i<m.ingat.length;i++){await state("Ingat "+(i+1));await click("Sentuh kad untuk semak");await click(i===m.ingat.length-1?"Pergi ke Pengukuhan":"Kad seterusnya");}
 for(let i=0;i<10;i++){
  if(i===5){await state("Misi Berjaya");await panel("Misi Berjaya");await shot("akhir");await click("Cuba Bonus");await click("Mula Bonus");}
  const q=i<5?m.core[i]:m.bonus[i-5];await state((i<5?"Pengukuhan ":"Bonus ")+((i%5)+1));
  if(i===0){
   await click(q.choices.find(c=>c!==q.answer));
   await article.getByRole("status").filter({hasText:/Cuba lagi/}).first().waitFor();
   assert.equal(await button("Soalan seterusnya").count(),0);run.wrongCore=true;
  }
  await click(q.answer);await article.getByRole("status").filter({hasText:/Betul!/}).first().waitFor();
  await click(i%5!==4?"Soalan seterusnya":i===4?"Selesai":"Selesai Bonus");run[i<5?"core":"bonus"]++;
 }
 await article.getByText("Syabas! Bonus selesai.",{exact:true}).waitFor();
 await p.reload();await state("Reset");assert.equal(await button("Mulakan Pengembaraan").count(),1);
 assert.deepEqual(run.errors,[]);run.pass=true;
 }catch(e){run.pass=false;run.error=e.message;await shot("gagal");}
 console.log(JSON.stringify({id,width,mode,variant,pass:run.pass,core:run.core,bonus:run.bonus,last:run.monitors.at(-1)?.state,error:run.error}));await p.close();
}
await b.close();writeFileSync(base+"/run-"+ids.join("-")+".json",JSON.stringify(report,null,2)+"\n");
if(report.runs.some(r=>!r.pass))process.exitCode=1;
