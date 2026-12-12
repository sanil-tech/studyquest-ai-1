export const PADANAN_LATIHAN = Object.freeze([{atas:4,bawah:7},{atas:4,bawah:4},{atas:6,bawah:3}]);
export const PADANAN_JARAK = Object.freeze({atas:4,bawah:4});
export const mulaPadanan = () => ({dipilih:null,pasangan:[],pesan:null});
export const padananSelesai = (state,{atas,bawah}) => state.pasangan.length===Math.min(atas,bawah);
export function sentuhObjek(state,model,baris,index){
  if (!["atas","bawah"].includes(baris)||!Number.isInteger(index)||index<0||index>=model[baris]||
      state.pasangan.some(p=>p[baris]===index)||padananSelesai(state,model))return state;
  if(baris==="atas")return {...state,dipilih:index,pesan:null};
  if(state.dipilih===null)return {...state,pesan:"atas-dahulu"};
  return {dipilih:null,pasangan:[...state.pasangan,{atas:state.dipilih,bawah:index}],pesan:null};
}
export function beriPetunjuk(state,model){
  if(padananSelesai(state,model))return null;
  const baris=state.dipilih===null?"atas":"bawah";
  return {baris,index:Array.from({length:model[baris]},(_,i)=>i).find(i=>!state.pasangan.some(p=>p[baris]===i))};
}
