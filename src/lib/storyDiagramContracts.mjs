// Pure semantic contracts; display labels are not used to identify props.
const int=(n,a=0,b=20)=>Number.isInteger(n)&&n>=a&&n<=b;
const txt=x=>typeof x==="string"&&x.trim().length>0;
const uniq=a=>Array.isArray(a)&&new Set(a).size===a.length;
const list=(a,min=1,max=20)=>Array.isArray(a)&&a.length>=min&&a.length<=max;
const rows=(d,max=20)=>list(d.rows,1,12)&&d.rows.every(r=>txt(r?.label)&&int(r.amount,0,max))&&uniq(d.rows.map(r=>r.label));
const unit=d=>["klip","kiub","blok","batang aiskrim","cawan","gelas"].includes(d.unit);
const amount=d=>int(d.total,1)&&int(d.placed,0,d.total);
const shapes=["dadu","kotak-kasut","tin","bola","topi-parti","piramid-persegi","segi-tiga-sama-sisi","silinder-menegak","kubus","kuboid","kon","silinder","sfera","piramid","bulatan","segi-tiga","segi-empat-sama","segi-empat-tepat","circle","triangle","square","rectangle","cube","cuboid","cone","cylinder","sphere","pyramid"];
const shape=x=>typeof x==="string"&&shapes.includes(x.split("@")[0]);
const tokens=(a,holes=false)=>list(a)&&a.every(x=>shape(x)||(holes&&x===null));
const days=["Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu","Ahad"];
const months=["Januari","Februari","Mac","April","Mei","Jun","Julai","Ogos","September","Oktober","November","Disember"];
const clock=d=>int(d.hour,1,12)&&int(d.minute,0,59)&&d.withoutSeconds!==false&&d.showAnswer!==true&&d.showTime!==true&&d.digitalAnswer==null&&(!d.origin||d.origin==="center")&&(!d.end||(int(d.end.hour,1,12)&&int(d.end.minute,0,59)));
const ordered=(a,expected)=>list(a,1,expected.length)&&a.every(x=>x==="?"||expected.includes(x))&&expected.some((_,start)=>a.every((x,i)=>x==="?"||x===expected[(start+i)%expected.length]));
const toKind=d=>d&&d.type?.startsWith("shape-")?{...d,kind:d.type}:d;
const group=d=>list(d.series,1,9)&&uniq(d.series.map(r=>r.id))&&d.series.every(r=>txt(r.id)&&txt(r.label)&&int(r.count,0,40));
const contracts={
 "length:align":d=>rows(d)&&d.rows.length>=2&&(!d.offsets||(d.offsets.length===d.rows.length&&d.offsets.every(x=>Number.isFinite(x)&&x>=0))),
 "height:height":d=>rows(d)&&d.rows.length>=2&&!d.offsets,
 "distance:distance":d=>rows(d)&&d.rows.length>=2&&txt(d.origin),
 "body:body":d=>list(d.symbols)&&uniq(d.symbols)&&d.symbols.every(s=>["jengkal","langkah","depa"].includes(s))&&JSON.stringify(d.symbols)===JSON.stringify(d.reveals)&&d.spoken?.length===d.symbols.length,
 "body:body-compare":d=>rows(d)&&txt(d.object)&&int(d.total,1,500)&&d.rows.every(r=>int(r.unitSize,1,100)&&r.unitSize*r.amount===d.total)&&uniq(d.rows.map(r=>r.unitSize)),
 "choices:choices":d=>list(d.variants)&&uniq(d.variants)&&d.variants.every(v=>["rapat","ruang","tindih"].includes(v)),
 "choices:equipment":d=>list(d.labels)&&uniq(d.labels)&&d.labels.every(txt),
 "choices:pan-choices":d=>list(d.tilts,3,3)&&d.tilts.every(t=>[-1,0,1].includes(t))&&uniq(d.tilts),
 "balance:object":d=>list(d.objects,2,2)&&d.objects[0]==="Betik"&&d.objects[1]==="Mangga"&&Number.isInteger(d.step)&&d.step===1,
 "balance:lift":d=>list(d.objects,2,2)&&uniq(d.objects)&&d.objects.every(txt)&&[0,1].includes(d.tall)&&typeof d.showContents==="boolean",
 "balance:two-pans":d=>txt(d.left)&&txt(d.right)&&d.left!==d.right&&[-1,0,1].includes(d.tilt)&&typeof d.showObjects==="boolean",
 "balance:units":d=>amount(d)&&d.unit==="kiub"&&txt(d.object),
 "balance:record":d=>rows(d)&&(d.unit==="kiub"||(d.unit==="guli"&&d.sameUnit===true)),
 "balance:different-units":d=>rows(d)&&d.rows.length===2&&d.rows.every(x=>txt(x.materialId))&&uniq(d.rows.map(x=>x.materialId)),
 "volume:levels":d=>int(d.quarters,4,4)&&rows(d,d.quarters)&&d.identical===true&&d.shape==="straight-sided",
 "volume:pour":d=>amount(d)&&txt(d.source),
 "volume:record":d=>rows(d)&&d.unit==="cawan",
 "volume:match":d=>rows(d)&&d.unit==="cawan",
 "volume:add":d=>rows(d)&&unit(d),
 "volume:compare-difference":d=>int(d.total,1)&&int(d.removed,0,d.total)&&d.remaining===d.total-d.removed&&unit(d),
 "volume:different-shapes":d=>!d.rows&&!d.identical,
 // Normalized interface for the chapter-specific adapters. Other kinds fail closed.
 "clock:analogue":clock,
 "analog-clock":clock,
 "clock-sectors":d=>int(d.count,0,4)&&(!d.pointers||JSON.stringify(d.pointers)==="[12,3,6,9]"),
 "compare-clock-sectors":d=>list(d.counts,2,4)&&d.counts.every(x=>int(x,0,4)),
 "clock-comparison":d=>list(d.clocks,2,4)&&d.clocks.every(clock),
 "scene-cards":d=>list(d.items)&&d.items.every(txt)&&(!d.focus||d.focus.every(x=>d.items.includes(x))),
 "ordering-strip":d=>list(d.items)&&d.items.every(txt)&&(!d.focus||d.focus.every(x=>d.items.includes(x))),
 "day-strip":d=>ordered(d.days,days),
 "month-strip":d=>ordered(d.months,months),
 "shape-grid":d=>list(d.rows)&&d.rows.every(r=>tokens(r.tokens??r)),
 "shape-sequence":d=>tokens(d.tokens,true)&&(!d.result||(tokens(d.result)&&d.result.length===d.tokens.length&&d.tokens.every((t,i)=>t===null||t===d.result[i]))),
 "shape-pairs":d=>list(d.pairs)&&d.pairs.every(p=>Array.isArray(p)&&p.length===2&&tokens(p)),
 "shape-zones":d=>shape(d.form)&&list(d.targets)&&uniq(d.targets.map(t=>typeof t==="object"?t.id:t)),
 "shape-trace":d=>shape(d.form)&&shape(d.result)&&d.showResult==="on-feedback"&&["setup","trace"].includes(d.stage),
 "shape-trace-gallery":d=>list(d.examples)&&d.examples.every(x=>shape(x.form)&&shape(x.result)),
 "shape-composition":d=>txt(d.name)&&tokens(d.parts)&&d.parts.every(x=>x.includes("@"))&&uniq(d.parts.map(x=>x.split("@")[1])),
 "data:tally":d=>group(d)&&d.strikeAt===5&&d.series.every(r=>!r.strokes||(r.strokes.groups===Math.floor(r.count/5)&&r.strokes.rest===r.count%5)),
 "data:pictograph":d=>group(d)&&d.unit===1&&txt(d.title)&&d.series.every(r=>!r.symbols||(r.symbols.length===r.count&&r.symbols.every(s=>s===r.symbol))),
 "data:count-table":d=>group(d)&&!d.revealBeforeCorrect,
 "sort":d=>list(d.categories,2,6)&&uniq(d.categories)&&list(d.objects)&&d.objects.every(v=>typeof v==="string"&&d.categories.some(c=>c.toLowerCase()===v.toLowerCase())),
 "objects":d=>list(d.objects)&&uniq(d.objects)&&d.objects.every(txt),
 "tally":d=>txt(d.category)&&int(d.total,0,40),
 "tally-table":d=>txt(d.title)&&d.groups&&Object.entries(d.groups).length>0&&Object.entries(d.groups).every(([k,v])=>txt(k)&&int(v,0,40))&&!(d.revealCountsOnDone&&d.revealCounts!==false),
 "assemble-pictograph":d=>txt(d.category)&&int(d.total,0,40)&&/^1 gambar.*= 1 (?![0-9])/i.test(d.key??""),
 "pictograph":d=>txt(d.title)&&d.groups&&Object.entries(d.groups).length>0&&Object.entries(d.groups).every(([k,v])=>txt(k)&&int(v,0,40))&&/^1 gambar.*= 1 (?![0-9])/i.test(d.key??""),
 "one-to-one":d=>[d.left,d.right].every(r=>txt(r?.label)&&int(r.count,0,40))&&d.left.label!==d.right.label,
};
for(const mode of ["units","record","match"])contracts["length:"+mode]=d=>rows(d)&&unit(d)&&(!("initialCount" in d)||d.initialCount===0);
for(const kind of ["length","volume"])contracts[kind+":different-units"]=d=>rows(d)&&d.rows.length===2&&unit(d)&&d.rows.every(r=>int(r.unitSize,1,100))&&uniq(d.rows.map(r=>r.unitSize));
export function diagramProblem(d){
 d=toKind(d);
 const key=d?.mode?d.kind+":"+d.mode:d?.kind;
 if(!Object.hasOwn(contracts,key))return "Jenis rajah belum disokong: "+key;
 return contracts[key](d)?null:"Data atau geometri tidak sah: "+key;
}
export function deriveDiagramAnswer(rule,d){
 if(!rule||!d)return null;
 d=toKind(d);
 const r=d.rows??[], vals=r.map(x=>x.amount), n=rule.amount;
 const one=(a)=>a.length===1?a[0].label:null;
 const low=()=>vals.length>1?one(r.filter(x=>x.amount===Math.min(...vals))):null;
 const high=()=>vals.length>1?one(r.filter(x=>x.amount===Math.max(...vals))):null;
 const eq=()=>vals.length===2&&vals[0]===vals[1];
 const fmt=(v,u=d.unit)=>Number.isInteger(v)&&txt(u)?v+" "+u:null;
 const select=(name)=>d.labels?.includes(name)?name:null;
 const letter=x=>typeof x==="string"?x.match(/(?:^| )([A-D])$/)?.[1]??null:null;
 const heavy=()=>d.tilt===-1?d.left:d.tilt===1?d.right:null;
 const light=()=>d.tilt===1?d.left:d.tilt===-1?d.right:null;
 const choices=d.variants??[];
 switch(rule.kind){
 case "least":return ["align","height","distance","units","record","levels","body-compare"].includes(d.mode)?low():null;
 case "greatest":return ["align","height","distance","units","record","levels","body-compare"].includes(d.mode)?high():null;
 case "least-letter":return d.kind==="volume"&&d.mode==="record"?letter(low()):null;
 case "single-count":return vals.length===1&&["units","record"].includes(d.mode)?fmt(vals[0]):null;
 case "full":return d.mode==="levels"?one(r.filter(x=>x.amount===d.quarters)):null;
 case "none":return d.mode==="levels"?one(r.filter(x=>x.amount===0)):null;
 case "quarter":return d.mode==="levels"?one(r.filter(x=>x.amount===d.quarters/4)):null;
 case "half":return d.mode==="levels"?one(r.filter(x=>x.amount===d.quarters/2)):null;
 case "water-present":return d.mode==="levels"?one(r.filter(x=>x.amount>0)):null;
 case "water-added":return d.mode==="levels"&&vals.length===2&&vals[1]>vals[0]?"Bertambah":null;
 case "height-vocab":return d.kind==="height"&&high()?"Lebih tinggi":null;
 case "equal-length":return d.kind==="length"&&eq()?"Sama panjang":null;
 case "equal-volume":return d.kind==="volume"&&eq()?"Sama banyak":null;
 case "same-start":return d.kind==="length"&&d.mode==="align"&&d.offsets?.length>1&&new Set(d.offsets).size>1?"Hujung kiri belum sebaris":null;
 case "close-placement":return d.mode==="choices"&&choices.includes("rapat")?"Gambar "+String.fromCharCode(65+choices.indexOf("rapat")):null;
 case "close-gap":return choices.length===1&&choices[0]==="ruang"?"Rapatkan klip":null;
 case "length-different-unit":return d.kind==="length"&&d.mode==="different-units"?(rule.remedy?"Ukur dengan klip sama saiz":"Belum, ukur dengan klip sama saiz"):null;
 case "volume-different-unit":return d.kind==="volume"&&d.mode==="different-units"?"Belum, sukat dengan cawan yang sama":null;
 case "match-span":{const x=r.slice(1).filter(y=>y.amount===vals[0]);return d.kind==="length"&&x.length===1&&letter(x[0].label)?letter(x[0].label)+", "+vals[0]+" batang":null;}
 case "fit":return d.kind==="length"&&d.mode==="units"&&vals.length===2?vals[1]<=vals[0]?"Muat":"Tidak muat":null;
 case "mass-tool":return select("Penimbang dua piring");
 case "volume-tool":return select("Cawan yang sama");
 case "tools-match":return ["Tali","Beg","Air","Klip","Kiub","Cawan"].every(select)?"Tali: klip; beg: kiub; air: cawan":null;
 case "lighter-pan":return d.showObjects&&d.mode==="two-pans"?light():null;
 case "heavier-pan":{const x=d.showObjects&&d.mode==="two-pans"?heavy():null;return rule.genericStone&&x==="Batu kecil"?"Batu":x;}
 case "same-mass":return d.mode==="two-pans"&&d.showObjects&&d.tilt===0?"Sama berat":null;
 case "mass-not-size":return d.mode==="two-pans"&&d.showObjects&&d.tilt===0&&[d.left,d.right].some(x=>x.endsWith("besar"))&&[d.left,d.right].some(x=>x.endsWith("kecil"))?"Jisim":null;
 case "low-pan":return d.mode==="two-pans"&&d.showObjects&&heavy()?"Piring yang turun":null;
 case "right-lighter":return d.mode==="two-pans"&&d.showObjects&&d.tilt===-1?"Lebih ringan":null;
 case "empty-level":return d.mode==="two-pans"&&!d.showObjects&&d.tilt===0?"Piring kosong seimbang":null;
 case "different-vessels":return d.mode==="different-shapes"?"Sukat dengan cawan sama":null;
 case "pour-more":return d.mode==="pour"&&d.placed<d.total?"Terus sukat":null;
 case "volume-exact":{const x=letter(one(r.filter(y=>y.amount===n)));return d.mode==="record"&&x?x+", "+fmt(n):null;}
 case "total-volume-match":{const a=vals.slice(0,2).reduce((x,y)=>x+y,0),x=letter(one(r.slice(2).filter(y=>y.amount===a)));return d.mode==="record"&&x?x+", "+fmt(a):null;}
 case "sum":return d.mode==="add"?fmt(vals.reduce((x,y)=>x+y,0)):null;
 case "remaining":return d.mode==="compare-difference"?fmt(d.remaining):null;
 case "placed-count":return d.kind==="balance"&&d.mode==="units"&&d.placed===d.total?fmt(d.placed):null;
 case "level-pan":return d.mode==="pan-choices"&&d.tilts.filter(x=>x===0).length===1?"Gambar "+String.fromCharCode(65+d.tilts.indexOf(0)):null;
 case "equal-mass-equipment":return one(d.equipment?.filter(x=>x.sameMass)??[]);
 case "equal-record":return d.kind==="balance"&&d.mode==="record"&&d.unit==="kiub"&&eq()?"Sama berat":null;
 case "different-units":return d.kind==="balance"&&d.mode==="different-units"&&uniq(r.map(x=>x.materialId))?"Belum, timbang dengan kiub sama jisim":null;
 case "add-until-equal":return d.kind==="balance"&&d.mode==="units"&&d.placed<d.total?"Tambah satu kiub":null;
 case "delta":return vals.length===2&&d.mode==="record"?fmt(Math.abs(vals[0]-vals[1])):null;
 case "exact":{const x=one(r.filter(y=>y.amount===n));return d.kind==="balance"&&d.mode==="record"&&x?x+", "+fmt(n):null;}
 case "clock-time":return (d.kind==="analog-clock"||(d.kind==="clock"&&d.mode==="analogue"))?d.hour+":"+String(d.minute).padStart(2,"0"):null;
 case "shape-pattern":{const holes=d.tokens?.flatMap((x,i)=>x===null?[i]:[])??[], period=rule.period, slots=d.tokens??[];
  if(d.kind!=="shape-sequence"||holes.length!==1||!int(period,1,6)||slots.length<=period)return null;
  const candidate=Array.from({length:period},(_,k)=>[...new Set(slots.filter((x,i)=>x!==null&&i%period===k))]);
  return candidate.every(x=>x.length===1)?candidate[holes[0]%period][0]:null;}
 case "shape-trace":return d.kind==="shape-trace"&&d.showResult==="on-feedback"&&({"kubus":"segi-empat-sama","silinder":"bulatan","kon":"bulatan","kuboid":"segi-empat-tepat"})[d.form]===d.result?d.result:null;
 case "data-most":case "data-least":{const candidates=d.series??Object.entries(d.groups??{}).map(([label,count])=>({label,count}));const cs=candidates.map(x=>x.count);return cs.length<2?null:one(candidates.filter(x=>x.count===(rule.kind==="data-most"?Math.max(...cs):Math.min(...cs))));}
 case "data-count":{const x=d.series?.find(v=>v.id===rule.seriesId)?.count??d.groups?.[rule.seriesId];return Number.isInteger(x)?String(x):null;}
 case "one-to-one-gap":return d.kind==="one-to-one"&&diagramProblem(d)===null?String(Math.abs(d.left.count-d.right.count)):null;
 default:return null;
 }
}
