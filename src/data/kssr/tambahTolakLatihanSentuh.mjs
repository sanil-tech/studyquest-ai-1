const objects={
 "kenali-tambah":"🍓","kenali-tolak":"🍪","tambah-mudah":"✏️","tolak-mudah":"✏️","tambah-lagi":"🌰","tolak-lagi":"🎀",
 "cerita-tambah-tolak":"🧸","selesaikan":"📘","tambah-berulang":"🧁","tolak-berturut":"🧁"
};
const make=(id,type,a,b,n=0)=>Object.freeze({id,type,a,b,n,icon:objects[id]||"●"});
const rows=[
 ["kenali-tambah","join",[2,3],[3,4]],["tambah-cepat","forward",[6,2],[7,4]],["tambah-mudah","place-add",[23,14],[32,15]],
 ["tambah-lagi","carry",[28,4],[26,8]],["kenali-tolak","remove",[5,2],[8,3]],["tolak-cepat","back",[9,2],[13,4]],
 ["tolak-mudah","place-sub",[46,23],[58,24]],["tolak-lagi","borrow",[42,7],[52,6]],
 ["cerita-tambah-tolak","story",[3,2],[6,2]],["selesaikan","borrow",[31,4],[43,5]],
 ["tambah-berulang","groups",[2,3],[3,5]],["tolak-berturut","take-groups",[12,3,2],[15,5,2]]
];
export const ADD_SUB_TOUCH=Object.freeze(Object.fromEntries(rows.map(([id,type,x,y])=>[
 id,[make(id,type,...x),make(id,id==="cerita-tambah-tolak"?"story-sub":type,...y)]
])));
const verbs={
 join:"Satukan kedua-dua kumpulan.",forward:"Sentuh setiap hentian di sebelah kanan.",back:"Sentuh setiap hentian di sebelah kiri.",
 "place-add":"Satukan yang longgar, kemudian satukan ikatan puluh.",carry:"Satukan yang longgar dan tukar sepuluh menjadi satu ikatan puluh.",
 remove:"Sentuh benda yang hendak dikeluarkan.","place-sub":"Keluarkan yang longgar dahulu, kemudian keluarkan ikatan puluh.",
 borrow:"Jika yang longgar tidak cukup, buka satu ikatan puluh.","story":"Tiga jenis tindakan tidak diperlukan. Pilih tanda yang sesuai.",
 "story-sub":"Pilih tanda yang sesuai.","groups":"Sentuh satu dulang bagi setiap kumpulan.","take-groups":"Sentuh satu kumpulan pada satu masa."
};
const noun={"kenali-tambah":"strawberi","kenali-tolak":"biskut","tambah-mudah":"batang pensel","tolak-mudah":"batang pensel","tambah-lagi":"biji benih","tolak-lagi":"jalur reben","cerita-tambah-tolak":"boneka","selesaikan":"buku","tambah-berulang":"kek cawan","tolak-berturut":"kek cawan"};
const word=n=>n<=11?["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh","sebelas"][n]:n<20?word(n-10)+" belas":word(Math.floor(n/10))+" puluh"+(n%10?" "+word(n%10):"");
export function addSubTouchIntro({id,type,a,b,n}){
 const thing=noun[id], A=word(a), B=word(b);
 if(type==="forward"||type==="back")return "Mula pada "+A+". Buat "+B+" lompatan. "+verbs[type];
 if(type==="groups")return "Ada "+A+" dulang. Setiap dulang berisi "+B+" "+thing+". "+verbs[type];
 if(type==="take-groups")return "Ada "+A+" "+thing+". Ambil "+B+" setiap kali, sebanyak "+word(n)+" kali. "+verbs[type];
 const subtract=["remove","borrow","place-sub","story-sub"].includes(type);
 const action=id==="selesaikan"?" dihantar.":type==="story-sub"?" keluar.":subtract?" diambil.":" lagi datang.";
 const end=type==="story"?"Sentuh tanda yang sesuai untuk boneka yang datang.":type==="story-sub"?"Sentuh tanda yang sesuai untuk boneka yang keluar.":verbs[type];
 return "Ada "+A+" "+thing+". "+B+action+" "+end;
}
export const ADD_SUB_TOUCH_COPY=Object.freeze({
 "join":"Sentuh benda untuk satukan kedua-dua kumpulan.",
 "line-right":"Sentuh nombor yang berikutnya di sebelah kanan.",
 "line-left":"Sentuh nombor yang sebelumnya di sebelah kiri.",
 "remove":"Sentuh benda untuk mengeluarkannya. Lihat yang masih tinggal.",
 "sa-add":"Sentuh benda yang longgar untuk menggabungkannya.",
 "ten-add":"Sentuh ikatan puluh untuk menggabungkannya.",
 "make-ten":"Sentuh kumpulan sepuluh untuk membentuk satu ikatan puluh.",
 "open-ten":"Sentuh satu ikatan puluh. Satu ikatan menjadi sepuluh benda longgar.",
 "sa-sub":"Sentuh benda yang longgar untuk mengeluarkannya.",
 "ten-sub":"Sentuh ikatan puluh untuk mengeluarkannya.",
 "symbol":"Sentuh tanda tambah atau tanda tolak.",
 "group-add":"Sentuh satu dulang. Tambah satu kumpulan pada satu masa.",
 "group-sub":"Sentuh satu kumpulan untuk mengeluarkannya.",
 "again":"Cuba lagi. Dengar arahan Suku dan lihat pada rajah.",
 "done":"Bagus! Kamu sudah buat sendiri. Semak hasil pada rajah."
});
export const addSubTouchStart=()=>({steps:0,wrong:false});
const repeat=(key,n)=>Array.from({length:n},()=>key);
export function addSubTouchSequence({type,a,b,n}){
 const sa=a%10, sb=b%10, ta=Math.floor(a/10), tb=Math.floor(b/10);
 if(type==="forward"||type==="back")return Array.from({length:b},(_,i)=>"number-"+(a+(i+1)*(type==="forward"?1:-1)));
 switch(type){
  case "join":return [...repeat("group-a",a),...repeat("group-b",b)];
  case "remove":return repeat("remove",b);
  case "carry":case "place-add":return [...repeat("sa-add",sa+sb),...(sa+sb>=10?["make-ten"]:[]),...repeat("ten-add",ta+tb)];
  case "borrow":case "place-sub":return [...(sa<sb?["open-ten"]:[]),...repeat("sa-sub",sb),...repeat("ten-sub",tb)];
  case "story":return ["plus",...repeat("group-a",a),...repeat("group-b",b)];
  case "story-sub":return ["minus",...repeat("remove",b)];
  case "groups":return repeat("group-add",a);
  case "take-groups":return repeat("group-sub",n);
  default:return [];
 }
}
export function addSubTouchMove(model,state,key){
 const sequence=addSubTouchSequence(model);
 if(state.steps>=sequence.length)return state;
 return sequence[state.steps]===key?{steps:state.steps+1,wrong:false}:{...state,wrong:true};
}
export function addSubTouchCue(model,key){
 if(key?.startsWith("number-"))return model.type==="forward"?"line-right":"line-left";
 if(key==="plus"||key==="minus")return "symbol";
 return key?.startsWith("group-")&&["group-a","group-b"].includes(key)?"join":key||"done";
}
export function addSubTouchResult({type,a,b,n}){
 if(type==="groups")return a*b;
 if(type==="take-groups")return a-b*n;
 if(type==="story")return a+b;
 if(type==="story-sub")return a-b;
 return ["back","remove","place-sub","borrow"].includes(type)?a-b:a+b;
}
