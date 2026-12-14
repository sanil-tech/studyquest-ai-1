import pin from "../data/kssr/kenaliJamMasterPin.json" with {type:"json"};

// The saved release clips and the visible copy/order must all agree.
export function kenaliJamMasterAudio(clips,slot,stem,options){
 const take=pin.takes[slot];
 if(!take||take.stem!==stem||!Array.isArray(options)||take.options.length!==options.length||
   !take.options.every((option,i)=>option===options[i]))return null;
 const anchor=slot.startsWith("soalan-")?slot+"-stem":slot;
 if(clips?.[anchor]!==take.old)return null;
 return take;
}
