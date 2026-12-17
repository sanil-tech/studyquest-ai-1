import {guidedMission,guidedVisualLedger,triangleZones} from "./bentukGuidedPilot.mjs";
import {bentukFocusPlans} from "./bentukFocus.mjs";
import {buildBentukStudioSpec} from "./bentukStudioSpec.mjs";
import {bentukTaskReducer,emptyBentukTask,isCreativeBentuk} from "./bentukTask.mjs";
import {diagramProblem} from "../../lib/storyDiagramContracts.mjs";
import {validateStoryDiagramPreflight} from "../../lib/storyDiagramPreflight.mjs";
export const bentukProfiles={
 "pola-bentuk-3d":{pages:[66],before:"Enam tapak dengan tapak ketiga kosong.",end:"Kubus biru mengisi tapak ketiga; lima tapak lain tidak berubah.",setting:"Meja pameran Aina",misconception:"Mengulang bentuk kegemaran atau warna, bukan unit bentuk dari kiri.",why:"Unit yang sama diulang mengikut urutan; banding kedudukan yang sama pada unit berikutnya.",specs:[2,3,2,3,"pair","unit","hole3","next3","notPair",3],cuba:[2,3,2,3]},
 "pola-bentuk-2d":{pages:[70],before:"Enam klip dan klip ketiga kosong.",end:"Bulatan karang pada klip ketiga; lima kad lain kekal.",setting:"Ruang bendera Adam dan Aina",misconception:"Warna baharu mengubah pola bentuk atau turutan boleh ditukar.",why:"Pola bentuk ditentukan oleh urutan kad; warna tidak mengubah jenis bentuk.",specs:[2,3,3,"pair",2,"unit","hole3","next3","notPair","color"],cuba:[2,"makeAB",3,3]},
 "selesaikan-bentuk":{pages:[72,73],before:"Pintu pameran tertutup; model 3D dan kad rata terasing.",end:"Pintu dibuka; papan tanda, model dan pola selesai disemak.",setting:"Pondok pameran Adam dan Aina",misconception:"Jumlah sisi berubah apabila kad dipusing, atau jawapan surihan boleh diketahui tanpa semak muka.",why:"Padankan muka, sisi dan bucu yang benar-benar dapat diperiksa, kemudian sahkan pola atau jumlah.",specs:["trace","cone",2,"threeCorners","seven","trace","wheel","firstTwo","robot","label"]}
};
const norm=x=>String(x??"").normalize("NFC").toLowerCase().trim();
const base=x=>typeof x==="string"?x.split("@")[0]:x;
const slug=x=>norm(x).replaceAll(" ","-");
const label=x=>x.replaceAll("-"," ");
const list=x=>Array.isArray(x);
const shapeNames=new Set(["kubus","kuboid","silinder","sfera","kon","piramid-persegi","bulatan","segi-tiga","segi-empat-sama","segi-empat-tepat","kotak-kasut","dadu","tin","bola","kapur","manik","topi-pesta","topi-parti","kotak-pensel"]);
const shape=x=>typeof x==="string"&&shapeNames.has(base(x));
const dimensions={"segi-tiga":3,"segi-empat-sama":4,"segi-empat-tepat":4,bulatan:0};
const facts={kon:[1,1],"piramid-persegi":[5,5],sfera:[0,0]};
const trace={kubus:"segi-empat-sama",silinder:"bulatan",kon:"bulatan",kuboid:"segi-empat-tepat"};
const mapOption=(r,x)=>r.options.find(y=>norm(y)===norm(x))??null;
const uniqueOption=(opts,fn)=>{const xs=opts.filter(fn);return xs.length===1?xs[0]:null;};
function periodResult(tokens,p){
 if(!list(tokens)||tokens.length<=p)return null;
 const unit=Array(p).fill(null);
 for(const [i,t] of tokens.entries()) if(t!==null){const old=unit[i%p];if(!shape(t)||old!==null&&old!==t)return null;unit[i%p]=t;}
 if(unit.includes(null))return null;
 return {unit,missing:tokens.flatMap((t,i)=>t===null?[unit[i%p]]:[])};
}
const join=t=>t.map(label).join(", ");
const normalizedPair=o=>o.split(",").map(slug);
function inspectVisual(v){
 if(v?.type==="shape-grid")return list(v.rows)&&v.rows.length>0&&v.rows.length<=20&&v.rows.every(r=>list(r)&&r.length>0&&r.length<=20&&r.every(shape))?null:"Baris bentuk tidak disokong.";
 if(v?.type==="shape-choice-bank")return v.source==="choices"?null:"Bank rajah tidak mengikut pilihan.";
 if(v?.type==="shape-composition")return typeof v.name==="string"&&list(v.parts)&&(v.parts.length>0||/^kanvas-[23]d$/.test(v.name))&&v.parts.every(x=>x===null||shape(x))?null:"Komposisi tidak sah.";
 if(v?.type==="shape-zones"&&list(v.targets)&&v.targets.length===0)return shape(v.form)?null:"Bentuk zon tidak sah.";
 return diagramProblem(v);
}
function derive(rule, v,r){
 if(!rule?.stem||r.copy!==rule.stem||!v||v.showResult!=="on-feedback"||v.result!=null&&v.type!=="shape-trace"||inspectVisual(v))return null;
 const k=rule.kind, grid=v.rows?.flat()??[], t=v.tokens??[];
 if(typeof k==="string"&&k.startsWith("extra:"))return mapOption(r,extraRules[rule.id]?.[Number(k.slice(6))]?.(v));
 if(Number.isInteger(k)||k==="hole3"||k==="next3"||k==="firstTwo"){
  const x=periodResult(t,Number.isInteger(k)?k:3);
  const pieces=k==="firstTwo"?x?.unit.slice(0,2):x?.missing;if(!pieces?.length)return null;
  return mapOption(r,k==="firstTwo"?pieces.map(label).join(" dan "):join(pieces));
 }
 if(k==="unit"){
  if(t.includes(null)||t.length<4)return null;
  for(let n=1;n<=t.length/2;n++){const p=periodResult(t,n);if(p&&t.length%n===0)return mapOption(r,join(p.unit));} return null;
 }
 if(k==="pair"||k==="notPair"){
  const expected=rule.id==="pola-bentuk-3d"?(k==="pair"?["kuboid","sfera"]:["kubus","kon"]):(k==="pair"?["segi-tiga","segi-empat-sama"]:["segi-tiga","bulatan"]);
  return v.type==="shape-choice-bank"?uniqueOption(r.options,o=>{const a=normalizedPair(o);return a.length===4&&a.every(shape)&&(a.every((x,i)=>x===expected[i%2])===(k==="pair"));}):null;
 }
 if(k==="color")return v.rows?.length===2&&v.rows[0].length===v.rows[1].length&&v.rows[0].every((s,i)=>base(s)===base(v.rows[1][i]))?mapOption(r,"Ya, susunan bentuk tidak berubah"):null;
 if(k==="trace")return v.type==="shape-trace"&&v.stage==="setup"&&trace[v.form]===v.result?mapOption(r,label(v.result)):null;
 if(k==="cone")return mapOption(r,label(grid.find(x=>facts[base(x)]?.every(v=>v===1))??""));
 if(k==="threeCorners")return mapOption(r,label(grid.find(x=>dimensions[base(x)]===3)??""));
 if(k==="seven"){
  const matches=v.pairs?.flatMap((p,i)=>p.reduce((a,x)=>a+(dimensions[base(x)]??NaN),0)===7?[i]:[])??[];
  if(matches.length!==1)return null;
  const pair=v.pairs[matches[0]].map(x=>label(base(x))).sort();
  return uniqueOption(r.options,o=>JSON.stringify(norm(o).split(" dan ").sort())===JSON.stringify(pair));
 }
 if(k==="wheel"){
  const t=v.parts?.find(x=>x?.endsWith("@slot-roda"));
  return t&&dimensions[base(t)]===0?mapOption(r,label(base(t))):null;
 }
 if(k==="robot"){
  const p=["kepala","badan"].map(z=>v.parts?.find(x=>x?.endsWith("@"+z)));
  return p.every(Boolean)?mapOption(r,p.map(x=>label(base(x))).join(" dan ")):null;
 }
 if(k==="label"){
  const i=grid.findIndex(x=>dimensions[base(x)]===3);
  return i>=0&&v.labels?.length===grid.length?mapOption(r,v.labels[i]):null;
 }
 return null;
}
function verifyTask(task,i,profile,id){
 const pick=(s,value)=>bentukTaskReducer(task,s,{type:"pick",value});
 if(task.mode==="accepted-pairs"){
  const expected=[];
  for(const x of task.items)for(const y of task.items)if(x!==y&&dimensions[slug(x)]+dimensions[slug(y)]===7)expected.push([x,y]);
  if(!task.completion?.orderIndependent||task.completion.acceptedPairs.length!==2)return false;
  for(const x of task.items)for(const y of task.items){
   const result=pick(pick(emptyBentukTask(),x),y), accepted=expected.some(p=>p[0]===x&&p[1]===y);
   if(result.done!==accepted||!accepted&&!result.wrong)return false;
  }
  return task.visual.parts.every(x=>x===null);
 }
 if(isCreativeBentuk(task)){
  if(task.visual.parts.length!==0||!/^kanvas-[23]d$/.test(task.visual.name)||task.completion.minPlaced!==2||!Number.isInteger(task.completion.maxPlaced)||task.completion.maxPlaced<2)return false;
  const initial=emptyBentukTask(), act=(s,type,value)=>bentukTaskReducer(task,s,{type,value});
  if(act(initial,"finish").done||act(initial,"place",0)!==initial)return false;
  for(const [i,x] of task.items.entries()){
   const held=act(initial,"pick",x);
   const placed=act(held,"place",0);
   const second=act(placed,"pick",task.items[(i+1)%task.items.length]);
   if(placed.placed[0]!==x||act(placed,"finish").done||act(second,"place",0)!==second||act(second,"place",task.completion.maxPlaced)!==second)return false;
   const finished=act(act(second,"place",1),"finish");
   if(!finished.done||Object.keys(act(placed,"remove",0).placed).length||act(finished,"reset").done)return false;
  }
  return true;
 }
 let expected;
 if(semanticChoices[id])expected=semanticChoices[id][i]?.map(slug);
 else if(profile.cuba){
  const k=profile.cuba[i];
  expected=k==="makeAB"?task.visual.tokens.every(t=>t===null)&&["bulatan","segi-empat-sama","bulatan","segi-empat-sama"]:periodResult(task.visual.tokens,k)?.missing;
 } else if(i===0)expected=task.visual.showResult==="on-feedback"&&trace[task.visual.form]===task.visual.result&&[task.visual.result];
 else if(i===1) expected=task.visual.rows.flat().filter(x=>facts[x]?.every(n=>n===1));
 else if(i===2) expected=periodResult(task.visual.tokens,2)?.missing;
 if(id==="kenali-bentuk-2d"&&i===1&&!same(task.visual?.feedbackRows,[["segi-tiga@besar","segi-tiga@kecil"]]))return false;
 if(!expected?.length||!list(task.tapOrder)||JSON.stringify(expected)!==JSON.stringify(task.tapOrder.map(slug)))return false;
 let s=emptyBentukTask();
 for(const [i,value] of task.tapOrder.entries()){
  const wrong=task.items.find(x=>x!==value);
  if(wrong!==undefined){const r=pick(s,wrong);if(!task.tapMode&&(!r.wrong||r.done||r.picked.length!==s.picked.length))return false;}
  s=pick(s,value);if(s.picked.length!==i+1||s.wrong)return false;
 }
 const reset=bentukTaskReducer(task,s,{type:"reset"});
 return s.done&&reset.picked.length===0&&!reset.done;
}
const state=(initial,during,end,extra={})=>({initial,during,end,reveal:"Paparkan hasil hanya selepas tindakan yang sah.",wrong:"Pilihan salah tidak menambah bentuk atau membuka hasil.",reset:"Mula semula daripada keadaan asal kad.",...extra});
const extraProfiles={
 "kenali-bentuk-3d":{pages:[62,63],before:"Enam objek di atas meja, dulang kosong.",end:"Enam objek disusun pada dulang asal.",setting:"Pondok Bentuk",misconception:"Nama bentuk berubah apabila objek dipusing.",why:"Cari muka atau lengkung yang sepadan dengan bentuk, bukan warna atau kedudukan objek."},
 "ciri-bentuk-3d":{pages:[64,65],before:"Enam model di meja pameran.",end:"Enam model kekal, permukaan rata kubus dan permukaan melengkung bola ditunjukkan.",setting:"Meja pameran model 3D",misconception:"Titik, garisan dan kawasan permukaan disangka sama.",why:"Kenal bahagian leper, pertemuan permukaan, dan penjuru; putar jika bahagian terlindung."},
 "bina-bentuk-3d":{pages:[67],before:"Badan dan bumbung model berasingan.",end:"Bumbung piramid terpasang pada badan kuboid.",setting:"Meja model pondok",misconception:"Bentuk boleh diletak di mana-mana dalam pelan berpandu.",why:"Bina model dengan memilih bentuk yang muat pada bahagian pelan, kemudian bina rekaan bebas."},
 "kenali-bentuk-2d":{pages:[68],before:"Empat kad di tepi papan tanda dengan ruang kosong.",end:"Empat kad memenuhi ruang papan tanda asal.",setting:"Pondok dengan papan tanda",misconception:"Kad dipusing atau dikecilkan, lalu namanya dianggap berubah.",why:"Bentuk rata dapat dikenal melalui sisi dan surihan muka; putaran dan saiz tidak menukar jenis bentuk."},
 "ciri-bentuk-2d":{pages:[69],before:"Kad rata belum dijejak.",end:"Sisi, bucu dan lengkung ditandakan pada kad asal.",setting:"Meja surihan kad",misconception:"Bulatan dikira mempunyai bucu atau sisi lurus.",why:"Bucu ialah titik pertemuan sisi lurus; bulatan ada sisi melengkung dan tiada bucu."},
 "corak-bentuk-2d":{pages:[71],before:"Kepingan poster kapal masih berasingan.",end:"Layar dan badan poster dipasang dengan tiga tingkap bulat.",setting:"Meja poster kapal",misconception:"Tiga tingkap atau kedudukan kepingan boleh berubah apabila memadankan poster.",why:"Gabung bentuk yang muat pada bingkai, kemudian cipta susun atur baharu dengan kepingan yang sama."}
};
for(const [id,p] of Object.entries(extraProfiles))bentukProfiles[id]={...p,specs:Array.from({length:10},(_,i)=>"extra:"+i)};
const first=v=>base(v.rows?.flat()?.[0]);
const all=v=>v.rows?.flat().map(base)??[];
const part=(v,z)=>base(v.parts?.find(x=>x?.endsWith("@"+z)));
const modelNames={dadu:"Kubus","kotak-kasut":"Kuboid","kotak-pensel":"Kuboid",tin:"Silinder",bola:"Sfera","topi-pesta":"Kon",kapur:"Silinder",manik:"Sfera","piramid-persegi":"Piramid tapak segi empat sama"};
const face={"segi-tiga":3,"segi-empat-sama":4,"segi-empat-tepat":4,bulatan:0,kubus:8,kon:1};
const asLabel=x=>x?(modelNames[x]??label(x)):null;
const t0=v=>v.targets?.[0]??"";
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const extraRules={
 "kenali-bentuk-3d":[...Array(4).fill(v=>modelNames[first(v)]),v=>t0(v)==="tapak"?modelNames[v.form]:null,...Array(3).fill(v=>modelNames[first(v)]),v=>new Set(all(v)).size===1?modelNames[first(v)]:null,v=>all(v).filter(x=>modelNames[x]==="Kuboid").join()==="kotak-pensel"?"Kotak pensel panjang":null],
 "ciri-bentuk-3d":[v=>t0(v).startsWith("muka-")?"Permukaan rata":null,v=>t0(v).startsWith("sisi-")?"Sisi":null,v=>t0(v).startsWith("bucu-")?"Bucu":null,v=>all(v).includes("sfera")?"Sfera":null,v=>v.form==="silinder"&&t0(v)==="putar"?"2":null,v=>v.form==="silinder"&&!v.targets?.length?"Bahagian di sekeliling":null,v=>v.form==="kubus"?String(face.kubus):null,v=>v.form==="piramid-persegi"&&t0(v)==="putar"?String(4+4):null,v=>v.form==="kon"&&t0(v)==="putar-tapak"?"Tapak bulat":null,v=>v.rows?.flat().filter(x=>x.includes("@bucu-")).length===1?"Kubus dengan satu titik di penjuru":null],
 "bina-bentuk-3d":[v=>asLabel(part(v,"slot-badan")),v=>asLabel(part(v,"slot-bumbung")),v=>v.type==="shape-choice-bank"?"Silinder di bawah, kon di atas":null,v=>asLabel(part(v,"kepala")),v=>part(v,"kaki-kiri")==="silinder"&&part(v,"kaki-kanan")==="silinder"?"Dua kaki robot":null,v=>part(v,"atas")==="sfera"&&part(v,"bawah-terbalik")==="kon"?"Sfera dan kon":null,v=>v.pairs?.filter(p=>base(p[0])!==base(p[1])).map(p=>p.map(base).map(asLabel).join(" dan ")).join()??null,v=>part(v,"badan")==="kuboid"&&part(v,"ganti")==="kon"?"Badan kuboid":null,v=>all(v).includes("kuboid")?"Kuboid dengan permukaan rata di bawah":null,v=>String(v.parts.filter(p=>base(p)==="silinder").length)+" silinder"],
 "kenali-bentuk-2d":[v=>asLabel(first(v)),v=>v.answerDiagramOnly===true&&same(v.rows,[["segi-tiga@sisi-semua"]])?"Segi tiga":null,v=>asLabel(first(v)),v=>same(v.spokenOptionTargets,["segi-tiga","segi-empat-tepat","bulatan"])&&v.spokenOptionTargets.every(t=>all(v).filter(x=>x===t).length===1)?"Papan memanjang":null,v=>asLabel(first(v)),v=>trace[v.form]===v.result?asLabel(v.result):null,v=>trace[v.form]===v.result?asLabel(v.result):null,v=>v.pairs.some(p=>p.every(x=>base(x)==="bulatan")&&p[0]!==p[1])?"Dua bulatan, satu besar dan satu kecil":null,v=>asLabel(first(v)),v=>v.pairs.some(p=>p.every(x=>dimensions[base(x)]===4))?"Segi empat sama dan segi empat tepat yang memanjang":null],
 "ciri-bentuk-2d":[v=>v.form==="segi-tiga"&&v.markPremise&&v.rotation===31&&triangleZones.some(z=>z.choice&&z.id==="p0")&&t0(v)==="bucu-atas"?"Bucu":null,v=>t0(v).startsWith("lengkung")?"Lengkung":null,v=>String(dimensions[v.form]),v=>String(face[v.form]),v=>all(v).find(x=>face[x]===0)?asLabel("bulatan"):null,v=>String(dimensions[v.form]),v=>new Set(all(v)).size===1?String(face[first(v)]):null,v=>all(v).every(x=>dimensions[x]===4)?"Kedua-duanya ada empat sisi lurus":null,v=>v.rows.flat().filter(x=>x.includes("@sisi-")).length===1?"Satu sisi penuh berwarna":null,v=>asLabel(all(v).find(x=>face[x]===3))],
 "corak-bentuk-2d":[v=>asLabel(part(v,"layar")),v=>asLabel(part(v,"slot-tingkap")),v=>asLabel(part(v,"kepala")),v=>String(v.parts.filter(x=>x?.startsWith("bulatan@tingkap-")).length),v=>asLabel(part(v,"slot-badan")),v=>new Set(all(v)).size===1?asLabel(first(v)):null,v=>3-all(v).filter(x=>x==="bulatan").length===1?"Satu bulatan":null,v=>v.parts.length===5&&!v.parts.some(x=>base(x)==="segi-empat-sama")?"Segi empat sama":null,v=>[part(v,"slot-layar"),part(v,"slot-tingkap")].every(Boolean)?[asLabel(part(v,"slot-layar")),label(part(v,"slot-tingkap"))].join(" dan "):null,v=>new Set(all(v)).size===4?"Susun semula kepingan":null],
};
const semanticChoices={
 "kenali-bentuk-3d":[["Dadu"],["Kotak kasut"],["Topi pesta berbentuk kon","Tin lurus"],["Bola","Piramid bertapak segi empat sama"]],
 "ciri-bentuk-3d":[["Muka atas"],["Bahagian sekeliling silinder"],["Sisi depan","Bucu depan"],["Permukaan atas","Permukaan bawah"]],
 "bina-bentuk-3d":[["Kuboid bertapak persegi","Piramid tapak segi empat sama"],["Kuboid panjang","Kubus"],["Kon","Sfera"]],
 "kenali-bentuk-2d":[["Bulatan"],["Segi tiga besar","Segi tiga kecil"],["Segi empat tepat","Segi empat sama"],["Segi tiga"]],
 "ciri-bentuk-2d":[["Lengkung bulatan"],["Bucu atas","Bucu kiri bawah","Bucu kanan bawah"],["Sisi atas","Sisi kanan","Sisi bawah","Sisi kiri"],["Garisan bawah","Titik atas"]],
 "corak-bentuk-2d":[["Segi tiga","Segi empat tepat"],["Bulatan"],["Bulatan tengah","Kelopak atas","Kelopak kanan","Kelopak bawah","Kelopak kiri"]]
};
const pilot3dArt={pairUrl:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/001efb6f22cd3f2ff3cd1ac2f747591d_bab7-bentuk-3d-pondok-pembukaan-penutup.png",panelAspect:1672/470,opening:{alt:"Enam objek di meja; enam dulang kosong."},ending:{alt:"Enam objek pada dulang asal."}};


export function checkBentukStoryPreflight(draft,visual,art,questionStems,records={},masters={}){
 const p=bentukProfiles[draft?.id]; if(!p)return {enabled:false,authoring:false,errors:["Kontrak bebas bagi misi ini belum dipasang."]};
 let spec;
 try{spec=buildBentukStudioSpec(draft,visual,records,masters);}catch(e){return {enabled:true,authoring:false,errors:["Skema Studio: "+e.message]};}
 const j=spec.story.sukuJourney, d=draft.id, key=d+":opening";
 art=art??(d==="kenali-bentuk-3d"?pilot3dArt:null);
 if(!art?.pairUrl||!(Number.isFinite(art.panelAspect)&&art.panelAspect>0)||!art.opening?.alt||!art.ending?.alt)return {enabled:true,authoring:false,errors:["Asal panel Misi belum sah."]};
 const cards={sapaan:state("Draf belum bermula","Dengar atau baca sapaan","Misi dibuka"),misi:state(p.before,j.opening.task,"Tujuan difahami; hasil belum ditunjukkan")};
 j.explore.forEach((x,i)=>cards["teroka-"+i]=state("Mulakan rajah demonstrasi",x.say,"Lihat ciri yang ditunjukkan"));
 j.practice.forEach((x,i)=>cards["cuba-"+i]=state("Kad kosong / tiada pilihan",x.prompt,x.feedback));
 j.cards.forEach((x,i)=>cards["ingat-"+i]=state(x.front,"Buka Kad Ingat",x.back));
 spec.questions.forEach((q,i)=>cards[(i<5?"teras-":"bonus-")+(i%5+1)]=state("Tiada pilihan ditanda","Pilih satu jawapan",q.explanation,{rule:{kind:p.specs[i],id:d,stem:questionStems?.[i]}}));
 cards["misi-berjaya"]=state("Lima Pengukuhan selesai","Semak kesan sebenar misi",p.end);
 j.preflight={scope:"bentuk-authoring-only",skill:draft.objective,why:p.why,misconception:p.misconception,setting:p.setting,motive:j.opening.text,pupilAction:j.opening.task,success:p.end,camera:"Kekalkan watak, sudut, saiz dan meja; panel bersiri atas/bawah pada fail yang sama.",rendererVersion:"bentuk-v1",
 curriculum:{reference:"Buku Teks Matematik Tahun 1 SK KSSR Semakan 2017 Jilid 2; DSKP m.s. 58",pages:p.pages,sp:draft.sp,status:"verified"},
 art:{opening:{assetId:key,url:art.pairUrl,panel:"top",panelAspect:art.panelAspect,reference:"pasangan-Bab7-Studio",state:p.before},ending:{assetId:d+":ending",url:art.pairUrl,panel:"bottom",panelAspect:art.panelAspect,reference:key,state:p.end}},
 props:{setting:p.setting},renderCases:["story-pair","diagram-counts","wrong-retry","reset","no-early-reveal","quiz-and-bonus","asset-fallback"],cards,audioEvidence:records};
 if(d===guidedMission){
  const plan=bentukFocusPlans[d+":teroka-1"];
  j.preflight.guidedVisual=guidedVisualLedger.map(entry=>({...entry,...(entry.phrase?{audioSha256:plan.sha256,audioClip:plan.clip}:{})}));
 }
 const result=validateStoryDiagramPreflight(j,spec.questions,{deriveAnswer:derive,inspectDiagram:inspectVisual,inspectSteps:(row)=>{const i=Number(row.id.slice(5));const task=j.practice[i];return Boolean(task&&verifyTask(task,i,p,d));}});
 if(d===guidedMission&&result.packet)result.packet={...result.packet,guidedVisual:j.preflight.guidedVisual};
 return result;
}
