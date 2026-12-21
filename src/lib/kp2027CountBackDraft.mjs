export const countBackStart=10;
export const countBackVoice={
 intro:"Bekas Adam ada sepuluh guli. Jom bilang ke belakang. Ketik guli yang ditanda untuk keluarkan satu.",
 prompt:"Cuba sebut berapa guli yang tinggal sebelum kamu semak.",
 afterZero:"Sekarang bekas Adam kosong. Tiada guli tinggal. Itu sifar."
};
export function removeOne(n){
 if(!Number.isInteger(n)||n<0||n>10)throw new RangeError("Bilangan guli di luar skop.");
 return Math.max(0,n-1);
}
