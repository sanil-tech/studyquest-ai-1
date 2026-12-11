// The named clip is inserted in the pause after “Hai” and before the invitation,
// then reused after “Syabas” in the closing. Coordinates from the generic WAVs.
const slots={
 "kenali-tambah":[[18.2,.86,11.77],[18.44,1.29]],
 "tambah-cepat":[[14.16,.83,10.72],[14.16,1.04]],
 "tambah-mudah":[[20.24,.8,17.07],[19.48,1.35]],
 "tambah-lagi":[[16.76,.52,11.4],[20.04,1.08]],
 "kenali-tolak":[[11.76,.91,8.49],[15.36,.98]],
 "tolak-cepat":[[16.08,.69,12.98],[14.92,1.15]],
 "tolak-mudah":[[17.68,.63,13.61],[19.92,1.18]],
 "tolak-lagi":[[21.56,.73,16.35],[17.92,1.29]],
 "cerita-tambah-tolak":[[20.12,1.06,14.83],[18.4,1.02]],
 "selesaikan":[[18.96,.62,13.53],[19.16,1.06]],
 "tambah-berulang":[[20.16,.87,14.17],[16.56,1.16]],
 "tolak-berturut":[[16.88,.85,12.93],[17.52,1.13]],
};
export function ledaNameSlots(mission,part){
 return Object.hasOwn(slots,mission)?slots[mission][part==="closing"?1:0]:null;
}
