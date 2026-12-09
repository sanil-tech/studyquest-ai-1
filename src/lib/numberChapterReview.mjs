export const NUMBER_YEAR = "Tahun 1";
export const NUMBER_CHAPTER = "Nombor hingga 100";
export const NUMBER_REVIEW = Object.freeze({
  "Banyak dan Sedikit": { mode:"curated", id:"compare" },
  "Kenali 1 hingga 10": { mode:"published", id:"6b17fb6747998697494cbba2", mission:"ten", version:"6b17fb67591cfd1d95500fdf" },
  "Kenali Sifar": { mode:"published", id:"6b0f56ff80badfbfdf2a8fbf", mission:"zero", version:"6b17f273a2491551259fb410" },
  "Tulis 0 hingga 10": { mode:"batch", id:"write" },
  "Kombinasi Nombor": { mode:"batch", id:"combine" },
  "Kenali 11 hingga 20": { mode:"published", id:"6b1809819764159d77cc0d40", mission:"twenty", version:"6b1809820c1d087dc462b669" },
  "Tulis 11 hingga 20": { mode:"published", id:"6b189fbc3d6ad874a6fdb23c", mission:"writeTwenty", version:"6b189fbc0d3fe038c9ef83f2" },
  "Kenali 21 hingga 100": { mode:"branch", id:"hundred" },
  "Kenali Nilai Tempat dan Nilai Digit": { mode:"branch", id:"place" },
  "Lebih atau Kurang": { mode:"branch", id:"more" },
  "Susunan Nombor": { mode:"branch", id:"order" },
  "Pola Nombor": { mode:"branch", id:"pattern" },
  "Kenali Anggaran": { mode:"branch", id:"estimate" },
  "Kenali Bundar": { mode:"curated", id:"round" },
  "Selesaikan": { mode:"batch", id:"solve" }
});
// This is the editor's checklist, not a production or TTS permission.
export const NUMBER_REVIEW_STORAGE = "studyquest:number-review:2026-12-09-illustrated-v1";
export function readNumberReviewMarks(storage) {
  try {
    const saved = JSON.parse(storage.getItem(NUMBER_REVIEW_STORAGE));
    return Array.isArray(saved) ? [...new Set(saved.filter(name => Object.hasOwn(NUMBER_REVIEW, name)))] : [];
  } catch {
    return [];
  }
}
export function saveNumberReviewMarks(storage, marks) {
  try {
    storage.setItem(NUMBER_REVIEW_STORAGE, JSON.stringify(marks));
    return true;
  } catch {
    return false;
  }
}

export const NUMBER_LABELS = Object.freeze({published:"Versi terbit · pratonton",batch:"Draf Test Data",branch:"Draf semakan cabang",curated:"Draf adaptasi modul"});
export const numberReviewEntry = entry => entry?.year===NUMBER_YEAR && entry?.topic_name===NUMBER_CHAPTER && Object.hasOwn(NUMBER_REVIEW, entry.subtopic_name) ? NUMBER_REVIEW[entry.subtopic_name] : null;
export const publishedReviewPath = ({ id, version })=>"/study/6a3f275441dc4ee0d0d5abe9/6a67751abb108f8219842e83?lessonId="+encodeURIComponent(id)+"&lesson_version_id="+encodeURIComponent(version)+"&published_preview=1";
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
