const seq = (n, prefix, icon) => Array.from({length:n}, (_,i)=>({id:prefix+i, icon, value:1}));
const packs = (n,prefix) => Array.from({length:n},(_,i)=>({id:prefix+i,value:10}));
const counter=(tokens)=>tokens.reduce((s,t)=>s+t.value,0);
const group=(label,tokens,shape)=>({label,tokens,total:counter(tokens),...(shape?{shape}:{})});
const frame=(lead,groups,eq)=>({lead,groups,eq});
const boxes=(n,prefix,icon)=>[packs(Math.floor(n/10),prefix+'p'),seq(n%10,prefix+'s',icon)];
const all=(...xs)=>xs.flat();
const plus=(a,b,c)=>a+" + "+b+" = "+c;
const minus=(a,b,c)=>a+" − "+b+" = "+c;

export function buildAddSubDemo(visual,topicId) {
  const {kind,values:v,icon}=visual;
  const [x,y]=v;
  const first=seq(x,'a',icon), other=seq(y,'b',icon);
  let steps;
  if(kind==='join') {
    const berries=icon==="🍓";
    const storyBerries=berries&&x===3&&y===2;
    const together=all(first,other);
    const plate=(label)=>berries?{...group(label,together,"plate"),splitAfter:x,parts:[x,y]}:group(label,together);
    steps=[
      frame(storyBerries?"Lihat 3 strawberi Aina dan 2 strawberi Adam.":"Lihat dua kumpulan.",[group(berries?(storyBerries?"Pinggan Aina":"Pinggan asal"):"Kumpulan pertama",first,berries?"plate":undefined),group(berries?(storyBerries?"Dulang Adam":"Dulang strawberi tambahan"):"Kumpulan kedua",other,berries?"tray":undefined)]),
      frame(berries?"Alihkan "+y+" strawberi ke pinggan yang sama.":"Bawa kumpulan kedua ke kumpulan pertama.",[plate(berries?"Di atas satu pinggan":"Kumpulan pertama"),group(berries?(storyBerries?"Dulang Adam kini kosong":"Dulang kini kosong"):"Kumpulan kedua",[],berries?"tray":undefined)]),
      frame(storyBerries?"Mula dengan 3. Sambung bilang strawberi yang ditambah: 4, 5.":"Bilang semua dalam satu kumpulan.",[plate(berries?"Jumlah di atas pinggan":"Jumlah")],plus(x,y,x+y)),
    ];
  } else if(kind==='remove') {
    steps=Array.from({length:y+1},(_,i)=>{
      const left=first.slice(i), removed=first.slice(0,i);
      return frame(i===0?"Lihat kumpulan sebelum diambil.":i===y?"Bilang yang masih tinggal.":"Ambil satu lagi.",
        [group(icon==="🍪"?"Masih di atas dulang":icon==="🧁"?"Masih di atas dulang":"Masih ada",left,["🍪","🧁"].includes(icon)?"tray":undefined),group(icon==="🍪"?"Di dalam bekas":icon==="🧁"?"Di atas piring":"Sudah diambil",removed,icon==="🍪"?"tin":icon==="🧁"?"plate":undefined)],i===y?minus(x,y,x-y):undefined);
    });
  } else if(kind==='compare') {
    steps=Array.from({length:y+1},(_,i)=>({
      lead:i===0?"Lihat dua baris biskut.":i===y?"Bilang biskut Aina yang tiada pasangan.":"Padankan satu biskut Aina dengan satu biskut Adam.",
      groups:[group("Aina",first),group("Adam",other)], pairs:i, unpaired:i===y, eq:i===y?minus(x,y,x-y):undefined,
    }));
  } else if(kind==='line'&&v.length>1) {
    if(topicId==='tambah-berulang'){
      const allPek=v.slice(1).map((n,i)=>seq(n-v[i],"g"+i+"-","🌟"));
      steps=v.map((n,i)=>frame(i===0?"Mula dengan dulang kosong.":"Tuang satu pek. Kini ada "+n+" pelekat.",
        [group("Di atas dulang",all(...allPek.slice(0,i))),group("Masih dalam pek",all(...allPek.slice(i)))],
        i===v.length-1?v.slice(1).map((k,j)=>k-v[j]).join(" + ")+" = "+n:undefined));
    }else if(topicId==='tolak-berturut'){
      const cakes=seq(v[0],"k","🧁");
      steps=v.map((n,i)=>frame(i===0?"Mula dengan enam kek cawan.":"Ambil dua untuk piring "+i+". Tengok baki di dulang.",
        [group("Di atas dulang",cakes.slice(i*2),"tray"),...Array.from({length:3},(_,j)=>group("Piring "+(j+1),j<i?cakes.slice(j*2,j*2+2):[],"plate"))],
        i===3?"6 − 2 − 2 − 2 = 0":undefined));
    }else {
      const distance=Math.abs(v.at(-1)-v[0]);
      steps=v.map((n,i)=>{
        const delta=n-v[i-1];
        return {lead:i===0?"Ini tempat mula. Belum ada lompatan.":(delta>0?"Maju ":"Undur ")+Math.abs(delta)+" langkah. Sampai di "+n+".",
          path:v,at:i,eq:i===v.length-1?(n>v[0]?plus(v[0],distance,n):minus(v[0],distance,n)):undefined};
      });
    }
  } else if(kind==='trade') {
    const loose=seq(x,'s',icon);const [exchange,left]=[loose.slice(0,10),loose.slice(10)];
    steps=[
      frame("Bilang biji benih yang masih longgar.",[group("Biji longgar",loose),group("Dalam paket",[])]),
      frame("Asingkan sepuluh biji untuk satu paket.",[group("Biji longgar",left),group("Akan dimasukkan",exchange)]),
      frame("Ganti sepuluh biji dengan satu paket. Jumlahnya tidak berubah.",[group("Biji longgar",left),group("Dalam paket",packs(1,'new'))], "10 + "+left.length+" = "+x),
    ];
  } else if(kind==='regroup') {
    const [p,s]=boxes(x,"a",icon);
    steps=[
      frame("Lihat ikat reben dan jalur longgar.",[group("Ikat puluh",p),group("Jalur longgar",s)]),
      frame("Pilih satu ikat untuk dibuka.",[group("Ikat yang masih tertutup",p.slice(1)),group("Ikat yang hendak dibuka",p.slice(0,1)),group("Jalur longgar",s)]),
      frame("Satu ikat menjadi sepuluh jalur longgar. Jumlahnya masih sama.",[group("Ikat puluh",p.slice(1)),group("Jalur longgar",all(s,seq(10,"new",icon)))],(x-10-x%10)+" + "+(x%10+10)+" = "+x),
    ];
  } else if(kind==='column') {
    const [a,op,b,result]=v;
    const glyph=topicId==='tolak-lagi'?'🎀':topicId==='tambah-lagi'?'🌰':'✏️';
    const [ta,sa]=boxes(a,"a",glyph),[tb,sb]=boxes(b,"b",glyph);
    if(op==="+"){
      const sum=all(sa,sb), ts=all(ta,tb), trade=sum.length>=10;
      const finalSa=trade?sum.slice(10):sum, finalT=trade?all(ts,packs(1,"baru")):ts;
      steps=[
        frame("Lihat dua kumpulan. Setiap ikat bernilai sepuluh.",[group("Kumpulan pertama",all(ta,sa)),group("Kumpulan kedua",all(tb,sb))]),
        frame("Gabungkan yang longgar dahulu. Biarkan ikat di tempat masing-masing.",[group("Ikat pertama",ta),group("Ikat kedua",tb),group("Sa digabungkan",sum)]),
        ...(trade?[frame("Tukar sepuluh biji kepada satu ikat puluh.",[group("Ikat pertama",ta),group("Ikat kedua",tb),group("Ikat baharu",finalT.slice(-1)),group("Sa yang tinggal",finalSa)])]:[]),
        frame("Satukan semua ikat puluh.",[group("Puluh digabungkan",finalT),group("Sa",finalSa)]),
        frame("Bilang puluh dahulu. Kemudian bilang sa.",[group("Puluh",finalT),group("Sa",finalSa)],plus(a,b,result)),
      ];
      if(trade&&result<100){
        const carry=1, saTotal=sum.length, saDigit=finalSa.length;
        const puluhA=ta.length,puluhB=tb.length,puluhTotal=puluhA+puluhB+carry;
        const phases=["start","ones","carry","total","total"];
        const callouts=[
          "Lihat nombor dalam lajur Puluh dan Sa. Kita mula dengan Sa.",
          (a%10)+" + "+(b%10)+" = "+saTotal+" sa. Tunjuk "+saTotal+" di lajur Sa dahulu.",
          "Tukar 10 sa menjadi 1 puluh. Bawa 1 ke atas "+(puluhA?"angka "+puluhA+" di lajur Puluh":"lajur Puluh")+". Tulis "+saDigit+" di bawah lajur Sa.",
          "Tambah di lajur Puluh: "+[puluhA,puluhB,carry].filter(Boolean).map(n=>n+" puluh").join(" tambah ")+" bersamaan "+puluhTotal+" puluh.",
          puluhTotal+" puluh dan "+saDigit+" sa menjadi "+result+".",
        ];
        steps=steps.map((step,i)=>({...step,lead:callouts[i],
          columnCarry:{a,b,phase:phases[i],saTotal,carry,saDigit,puluhA,puluhB,puluhTotal}}));
      }
    }else{
      const needOpen=sa.length<sb.length;
      const t=needOpen?ta.slice(1):ta;
      const s=needOpen?all(sa,seq(10,"buka",glyph)):sa;
      const remainingT=t.slice(tb.length),remainingS=s.slice(sb.length);
      steps=[
        frame("Lihat bilangan asal: puluh dan sa.",[group("Puluh",ta),group("Sa",sa)]),
        ...(needOpen?[frame("Sa tidak cukup. Buka satu ikat puluh.",[group("Puluh yang tinggal",t),{...group("Sa selepas ditukar",s),splitAfter:sa.length,parts:[sa.length,10]}])]:[]),
        frame("Ambil yang longgar daripada ruang sa.",[group("Puluh",t),group("Sa yang tinggal",remainingS),group("Sudah diambil",s.slice(0,sb.length))]),
        ...(tb.length?[frame("Ambil ikat yang perlu daripada ruang puluh.",[group("Puluh yang tinggal",remainingT),group("Sa yang tinggal",remainingS),group("Sudah diambil",all(t.slice(0,tb.length),s.slice(0,sb.length)))])]:[]),
        frame("Bilang puluh dan sa yang masih tinggal.",[group("Puluh yang tinggal",remainingT),group("Sa yang tinggal",remainingS)],minus(a,b,result)),
      ];
      if(needOpen&&a<100&&b<100){
        const originalPuluh=ta.length, originalSa=sa.length, subtractPuluh=tb.length, subtractSa=sb.length;
        const newPuluh=t.length, newSa=s.length, resultPuluh=remainingT.length, resultSa=remainingS.length;
        steps.splice(1,0,frame("Dua nombor di lajur Sa belum boleh ditolak.",[group("Ikat puluh",ta),group("Jalur longgar",sa)]));
        const phases=["start","blocked","exchange","ones",...(subtractPuluh?["tens"]:[]),"total"];
        const leads=[
          "Ada "+originalPuluh+" puluh dan "+originalSa+" sa. Mula di rumah Sa.",
          originalSa+" sa tak cukup untuk tolak "+subtractSa+" sa. Apa yang boleh kita buat?",
          "Ambil 1 daripada "+originalPuluh+" puluh. Tinggal "+newPuluh+" puluh. Tukar 1 puluh itu kepada 10 sa. Jadi 10 + "+originalSa+" = "+newSa+" sa.",
          "Sekarang "+newSa+" sa cukup. Tolak "+subtractSa+" sa. Tinggal "+resultSa+" sa.",
          ...(subtractPuluh?["Di rumah Puluh, "+newPuluh+" tolak "+subtractPuluh+" tinggal "+resultPuluh+" puluh."]:[]),
          "Tinggal "+resultPuluh+" puluh dan "+resultSa+" sa. Jawapannya "+result+".",
        ];
        steps=steps.map((step,i)=>({...step,lead:leads[i],
          columnBorrow:{phase:phases[i],originalPuluh,originalSa,subtractPuluh,subtractSa,newPuluh,newSa,resultPuluh,resultSa}}));
      }
    }
  }
  return steps?.length>1?steps:null;
}

/** Explore 10 as a physical group, then build 24 and 13 separately. */
export function buildPencilPlaceIntro(){
  const ten=seq(10,"b","✏️");
  const p=packs(2,"aina");
  const loose=seq(4,"aina-sa","✏️");
  const adamP=packs(1,"adam");
  const adamS=seq(3,"adam-sa","✏️");
  return [
    {...frame("Bilang 10 pensel.",[group("Pensel sebelum diikat",ten)]),layout:"pencilSpread"},
    {...frame("Sepuluh pensel menjadi satu ikat. Ini satu puluh.",[group("Satu ikat · 10 batang",ten)]),layout:"pencilGather"},
    frame("Lihat dua ikat Aina. Bilang ikut sepuluh: 10, 20.",[group("Aina · dua ikat",p)]),
    frame("Sambung bilang empat batang longgar: 21, 22, 23, 24.",[group("Aina · dua ikat",p),group("Aina · empat batang longgar",loose)],"20 + 4 = 24"),
    frame("Sekarang giliran Adam. Bilang: 10, 11, 12, 13.",[group("Adam · satu ikat",adamP),group("Adam · tiga batang longgar",adamS)],"10 + 3 = 13"),
  ];
}

export function buildPracticeDemo(question,topicId){
  const proof=question.proof;
  if(!proof||proof.blank)return null;
  if(proof.show?.kind==="line")return buildAddSubDemo(proof.show,topicId);
  const [a,b]=proof.values;
  if(proof.mode==="+"&&proof.show?.kind==="groups")return buildAddSubDemo({kind:"join",values:[a,b],icon:proof.show.icon},topicId);
  if(proof.mode==="−"&&proof.show?.kind==="start")return buildAddSubDemo({kind:"remove",values:[a,b],icon:proof.show.icon},topicId);
  if(proof.show?.kind==="places"&&(proof.mode==="+"||proof.mode==="−")){
    return buildAddSubDemo({kind:"column",values:[a,proof.mode,b,Number(question.answer)],icon:proof.show.icon},topicId);
  }
  if(topicId==="selesaikan"&&proof.mode==="−"){
    // Jump back to the nearest ten, then subtract the rest.
    return buildAddSubDemo({kind:"line",values:[a,a-a%10,a-b]},topicId);
  }
  if(proof.mode==="repeat+"||proof.mode==="repeat−"){
    const [first,...rest]=proof.values;
    const adding=proof.mode==="repeat+";
    const path=adding?[0,first]:[first];
    for(const n of rest)path.push(path.at(-1)+(adding?n:-n));
    const steps=buildAddSubDemo({kind:"line",values:path},"practice-repeat");
    return steps?.map((step,i)=>i===0?step:{...step,
      lead:adding?"Tambah isi satu kumpulan. Jumlah kini "+path[i]+".":"Ambil "+rest[i-1]+". Baki kini "+path[i]+".",
      eq:i===steps.length-1?proof.values.join(adding?" + ":" − ")+" = "+path[i]:undefined});
  }
  return null;
}
