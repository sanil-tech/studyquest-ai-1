export function independentMeasureMove(count,target,choice){
 if(!Number.isInteger(target)||target<=0||!Number.isInteger(count)||count<0||count>target)return {next:0,result:"retry"};
 if(choice==="Tambah satu klip")return count<target ? {next:count+1,result:"place"} : {next:count,result:"retry"};
 if(choice==="Sudah penuh"&&count===target)return {next:count,result:"finish"};
 return {next:count,result:"retry"};
}
