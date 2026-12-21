export const title="Kenali Sifar dan 10";
export const sp="1.1.1";
export const word={0:"sifar",1:"satu",2:"dua",3:"tiga",9:"sembilan",10:"sepuluh"};
export const practice=[
 {id:"p0",count:0,options:[2,0,10],answer:0},
 {id:"p10",count:10,options:[10,0,9],answer:10},
];
export const reinforcement=[
 {id:"q1",count:0,object:"pensel",options:[1,10,0],answer:0},
 {id:"q2",count:10,object:"pensel",options:[9,10,0],answer:10},
 {id:"q3",count:9,options:[10,0,9],answer:9},
 {id:"q4",digit:0,options:["sepuluh","sifar","satu"],answer:"sifar"},
 {id:"q5",digit:10,options:["sepuluh","sifar","sembilan"],answer:"sepuluh"},
];
export function nextCount(current,index){
 return Number.isInteger(current)&&current>=0&&current<10&&current===index?current+1:current;
}
export function revealCount(lessonStep,revealed,marks){
 if(lessonStep===0)return revealed?0:null;
 return marks===10?10:null;
}
