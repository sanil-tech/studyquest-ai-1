const digits=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"];
export function numberWord(n){
  if(n<10)return digits[n];
  if(n===10)return "sepuluh";
  if(n===11)return "sebelas";
  if(n<20)return digits[n-10]+" belas";
  if(n===100)return "seratus";
  return digits[Math.floor(n/10)]+" puluh"+(n%10?" "+digits[n%10]:"");
}
export const splitTen=n=>[Math.floor(n/10),n%10];
const nAt=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
export function validNumberReview(ds){
  const {write,combine,solve}=ds||{};
  if(![write,combine,solve].every(l=>l?.items?.length===10&&l.call&&l.finish&&l.objective))return false;
  return write.explore.map(x=>x.numbers[0]).join(",")==="0,1,6,10"&&
    write.items.every(i=>nAt(i.n,0,10)&&["angka","perkataan"].includes(i.format))&&new Set(write.items.map(i=>i.n)).size===10&&
    [0,10].every(n=>write.items.slice(0,5).some(i=>n===i.n))&&
    combine.explore.map(x=>x.numbers.join("+")).join(",")==="2+4,3+3,0+6"&&
    combine.items.every(({a,b})=>nAt(a,0,9)&&nAt(b,0,9)&&a+b<=9)&&
    new Set(combine.items.map(({a,b})=>[Math.min(a,b),Math.max(a,b)].join("+"))).size===10&&
    combine.items.slice(0,5).some(({a,b})=>a===0||b===0)&&
    combine.items.slice(0,5).some(({a,b})=>a===b)&&
    new Set(combine.items.slice(0,5).map(({a,b})=>a+b)).size>=3&&
    solve.items.every(({n,object,ask,other})=>nAt(n,11,100)&&["benih","guli","pemadam"].includes(object)&&
       ["jumlah","nama","banding"].includes(ask)&&(ask!=="banding"||(nAt(other,11,100)&&n!==other)))&&
    new Set(solve.items.map(i=>i.n)).size===10&&solve.items.slice(5).some(i=>i.n===100)&&
    solve.items.slice(0,5).some(i=>i.ask==="banding");
}
export function makeNumberTask(key,item,index){
  if(key==="write"){
    const w=numberWord(item.n),isDigit=item.format==="angka";
    return {stem:isDigit?"Taip nombor ini dalam angka.":"Taip nombor ini dalam perkataan.",cue:isDigit?w:String(item.n),answer:isDigit?String(item.n):w,
      hint:isDigit?"Lihat contoh bentuk angka di Teroka.":item.n===10?"Nama nombor ini ditulis tanpa ruang.":"Semak huruf satu demi satu."};
  }
  const n=key==="combine"?item.a+item.b:item.n;
  const banding=item.ask==="banding";
  const stem=key==="combine"?"Berapa jumlah snek dalam kedua-dua bekas?":banding?"Koleksi mana ada lebih banyak?":item.ask==="nama"?"Kira koleksi ini. Pilih nama nombor yang betul.":"Berapa "+(item.object==="pemadam"?"batang pemadam": "biji "+item.object)+" untuk pameran?";
  const val=banding?(n>item.other?"A":"B"):n;
  const opts=banding?["A","B"]:[...new Set([n,n===0?1:n-1,n===100?90:n+1])];
  if(!banding)for(let j=0;j<index%opts.length;j++)opts.push(opts.shift());
  const convert=x=>item.ask==="nama"?numberWord(x):String(x);
  return {stem,answer:convert(val),choices:opts.map(convert),hint:key==="combine"?"Kira kedua-dua bahagian. Bekas kosong tidak menambah bilangan.":banding?"Bandingkan bilangan kumpulan sepuluh dahulu.":"Kira kumpulan sepuluh dahulu, kemudian tambah kiraan objek tunggal."};
}
