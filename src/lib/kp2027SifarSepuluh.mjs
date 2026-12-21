export const title="Kenali Sifar dan 10";
export const sp="1.1.1";
export const word={0:"sifar",1:"satu",2:"dua",3:"tiga",9:"sembilan",10:"sepuluh"};
export const practice=[
 {id:"p0",count:0,options:[2,0,10],answer:0},
 {id:"p10",count:10,options:[10,0,9],answer:10},
 {id:"p-place",place:{puluh:1,sa:0},object:"guli",options:["1:0","0:9","0:1"],answer:"1:0"},
];
export const reinforcement=[
 {id:"q1",count:0,object:"pensel",options:[1,10,0],answer:0},
 {id:"q2",count:10,object:"pensel",layout:"scattered",options:[9,10,0],answer:10},
 {id:"q3",count:9,options:[10,0,9],answer:9},
 {id:"q4",digit:0,pictures:[1,10,0],answer:0},
 {id:"q5",digit:10,pictures:[10,0,9],answer:10},
 {id:"q6",place:{puluh:1,sa:0},options:["0:1","1:0","0:9"],answer:"1:0"},
];
export const sifarPracticeClip=q=>q?.id==="p10"?"practice":undefined;

// Cue IDs describe the four beats. Missing approved recordings use the visual hold.
export const groupingBeats=Object.freeze({
 gather:{ms:650,cue:"group-gather",next:"travel"},
 travel:{ms:1700,cue:"group-travel",next:"focus-ten"},
 "focus-ten":{ms:1150,cue:"group-one-ten",next:"focus-zero"},
 "focus-zero":{ms:1150,cue:"group-zero-ones",next:"done"},
});

export function nextCount(current,index){
 return Number.isInteger(current)&&current>=0&&current<10&&current===index?current+1:current;
}
export function revealCount(lessonStep,revealed,marks){
 if(lessonStep===0)return revealed?0:null;
 return marks===10?10:null;
}
