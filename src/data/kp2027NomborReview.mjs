export const orderLesson={
 key:"susunan",sp:"1.1.3",title:"Susunan Nombor",subtitle:"Papan tanda laluan kebun",
 greeting:"Hai, saya Suku! Hari ini kita susun nombor mengikut tertib menaik dan menurun.",
 mission:"Kita dah tahu bekalan mana banyak dan sedikit. Di laluan kebun, papan tanda pula bercampur! Tolong Suku susun papan tanda supaya rakan kita tahu arah.",
 close:"Papan tanda sudah tersusun. Kamu boleh mula daripada nombor kecil untuk menaik dan nombor besar untuk menurun.",
 transfer:"Tulis nombor 12, 15 dan 19 pada tiga kad. Susun menaik, kemudian tukar arah.",
 recall:[["Apakah maksud tertib menaik?","Daripada nombor kecil ke nombor besar."],["Apakah maksud tertib menurun?","Daripada nombor besar ke nombor kecil."],["Adakah susunan menaik mesti melangkah sama jauh?","Tidak. 14, 16 dan 19 menaik walaupun jaraknya berbeza. Ikut sela satu atau sepuluh hanya apabila diminta."]]
};
export const ordinalLesson={
 key:"kedudukan",sp:"1.1.4",title:"Kedudukan Nombor",subtitle:"Barisan rakan di pintu kebun",
 greeting:"Hai, saya Suku! Hari ini kita cari kedudukan pertama hingga kesepuluh.",
 mission:"Papan tanda sudah siap. Rakan-rakan sedang beratur di pintu kebun. Bantu Suku cari rakan mengikut kedudukannya. Kita mula dari pintu.",
 close:"Suku sudah jumpa rakan-rakannya! Ingat, cari dari mana barisan bermula sebelum kamu menyebut kedudukan.",
 transfer:"Susun tiga mainan menghadap satu penanda. Tunjuk mainan pertama dan ketiga. Tukar tempat mereka dan sebut kedudukan baharu.",
 recall:[["Dari mana kita mula mencari kedudukan?","Cari tanda mula. Dalam misi ini, tanda mula ialah pintu kebun."],["Jika tiga rakan ada di depan seekor arnab, apakah kedudukan arnab?","Keempat. Tiga rakan datang dahulu."],["Apakah kedudukan selepas kesembilan?","Kesepuluh."]]
};
export const bondLesson={
 key:"ikatan",sp:"1.2.1",title:"Ikatan Nombor",subtitle:"Dua petak, satu bekalan",
 greeting:"Hai, saya Suku! Hari ini kita belajar tentang ikatan nombor hingga lapan belas.",
 mission:"Rakan-rakan sudah sampai di kebun. Ada benih untuk dua petak. Boleh bantu Suku bahagikan benih dengan cara berbeza tanpa mengubah jumlahnya?",
 close:"Benih sudah dibahagi. Dua bahagian boleh berubah, tetapi jumlah benih tetap sama. Terima kasih kerana membantu!",
 transfer:"Ambil 6 penutup botol. Bahagikan ke dua pinggan. Cuba 4 dan 2, kemudian cuba cara lain. Bilang semuanya selepas setiap pertukaran.",
 recall:[["Jika semua 6 benih di kiri, berapa di kanan?","Sifar. 6 dan 0 masih membentuk 6."],["Jika satu bahagian ada 8 dan satu lagi 5, berapakah keseluruhannya?","13."],["Berapa jumlah terbesar bagi dua bahagian yang setiap satunya satu digit?","18, iaitu 9 dan 9."]]
};
export const lessons=[orderLesson,ordinalLesson,bondLesson];
const ascending=(a,b)=>a-b;
const descending=(a,b)=>b-a;
export const arrangements=[
 {list:[28,21,25,23],direction:"menaik",answer:[21,23,25,28]},
 {list:[35,39,33,37],direction:"menurun",answer:[39,37,35,33]},
];
export const sequence=(start,delta,index,wrong)=>{
 if(![1,-1,10,-10].includes(delta)) throw new Error("Sela mesti satu atau sepuluh");
 const values=Array.from({length:4},(_,i)=>start+i*delta);
 if(values.some(n=>n<0||n>100)||index<0||index>3)throw new Error("Susunan di luar skop");
 return {values,index,answer:values[index],wrong,direction:delta>0?"menaik":"menurun",step:Math.abs(delta)===1?"satu-satu":"sepuluh-sepuluh",delta};
};
export const orderDemos=[sequence(28,1,2,[33,34]),sequence(70,-10,1,[50,80])];
export const orderPractice=[
 sequence(18,1,2,[17,19]),sequence(64,-1,3,[60,66]),sequence(10,10,2,[25,45]),
 sequence(100,-10,2,[70,95]),sequence(46,-1,1,[41,52]),
 sequence(0,10,3,[20,21]),sequence(38,1,3,[40,42]),sequence(92,-10,1,[81,92]),
 sequence(53,10,0,[54,63]),sequence(11,-1,3,[0,10]),
];
export const names=["pertama","kedua","ketiga","keempat","kelima","keenam","ketujuh","kelapan","kesembilan","kesepuluh"];
export const friends=[
 ["Aran","🐢"],["Bela","🐰"],["Cici","🐱"],["Dara","🐸"],["Eli","🐼"],
 ["Fifi","🐵"],["Gani","🦊"],["Hani","🐨"],["Ira","🐹"],["Jaja","🐶"]
];
export const ordinalPractice=[1,3,5,8,10,2,4,6,7,9];
export function ordinalOptions(n){
 const choices=n===1?[2,1,3]:n===10?[9,8,10]:[n-1,n+1,n];
 // Vary the position of the correct option without changing the words.
 const shift=n%3;
 return [...choices.slice(shift),...choices.slice(0,shift)].map(i=>names[i-1]);
}
export const pairs=(t)=>{
 if(!Number.isInteger(t)||t<1||t>18)throw new Error("Jumlah mesti dalam lingkungan 1–18");
 return Array.from({length:10},(_,a)=>[a,t-a]).filter(([,b])=>b>=0&&b<=9);
};
export const bondPractice=[
 {total:4,left:1,wrong:[2,4]}, {total:6,left:6,wrong:[1,5]}, {total:10,left:6,wrong:[2,5]},
 {total:13,left:5,wrong:[7,9]}, {total:18,left:9,wrong:[6,8]},
 {total:7,left:3,wrong:[1,2]}, {total:9,left:4,wrong:[6,7]}, {total:11,left:9,wrong:[1,3]},
 {total:15,left:7,wrong:[4,9]}, {total:16,left:9,wrong:[5,8]}
];
export const getOrder=(direction,values)=>[...values].sort(direction==="menaik"?ascending:descending);
