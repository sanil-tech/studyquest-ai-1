const compareSet = [[8,5,"lebih banyak"],[2,6,"lebih sedikit"],[5,5,"sama banyak"],[9,4,"lebih banyak"],[3,7,"lebih sedikit"],[3,3,"sama banyak"],[4,7,"lebih banyak","B"],[2,8,"lebih sedikit"],[6,6,"sama banyak"],[8,3,"lebih banyak"]];
const roundSet = [23,37,45,60,95,12,54,72,84,100];
export function practiceQuestions(kind){
 if(kind==="compare")return compareSet.map(([a,b,relation,focus],i)=>{
   const choices=["lebih banyak","lebih sedikit","sama banyak"];
   const rotate=i%3;
   return {stem:focus?"Bandingkan kumpulan B dengan kumpulan A. Kumpulan B …":"Bandingkan kumpulan A dengan kumpulan B. Kumpulan A …", visual:{type:"compare_groups",topLabel:"Kumpulan A",topCount:a,topItem:"rambutan",bottomLabel:"Kumpulan B",bottomCount:b,bottomItem:"rambutan",showPairing:false}, choices:[...choices.slice(rotate),...choices.slice(0,rotate)],answer:relation,hint:"Padankan satu buah daripada setiap kumpulan. Perhatikan kumpulan yang ada baki.",explanation:a===b?"Semua buah berpasangan. Tiada baki, jadi sama banyak.":(a>b?"Kumpulan A":"Kumpulan B")+" masih ada baki. Kumpulan itu lebih banyak."};
 });
 if(kind==="round")return roundSet.map((n,i)=>{
   const left=Math.floor(n/10)*10,right=Math.min(100,left+10), at=Math.min(90,left),answer=Math.round(n/10)*10;
   const choices=n%10===0?[n,n>0?n-10:n+10,n>=100?80:n+10]:[left,right,left>=10?left-10:right+10];
   const rotate=i%3;
   return {stem:"Bundarkan "+n+" kepada puluh terdekat.",visual:{type:"number_line_hill",start:at,target:n,showArrow:false},choices:[...choices.slice(rotate),...choices.slice(0,rotate)].map(String),answer:String(answer),hint:"Lihat nombor puluh di kiri dan kanan. Kira jarak ke setiap satu.",explanation:n%10===0?n+" sudah nombor puluh penuh.":n%10===5?"Jaraknya sama. Pilih puluh yang lebih besar, iaitu "+answer+".":"Puluh terdekat bagi "+n+" ialah "+answer+"."};
 });
 return [];
}
