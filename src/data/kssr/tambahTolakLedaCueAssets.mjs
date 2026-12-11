// Word onsets measured from the exact Leda WAV assets. A duration mismatch falls back to the audio clock.
const timed=(duration,starts)=>starts.map((start,index)=>[start,duration,Math.min(.78,(starts[index+1]??duration)-start)]);
export const LEDA_COUNT_CUES=Object.freeze({
  "kenali-tambah:teroka-1":timed(14.36,[5.64,7,8.28,12.36,13.4]),
  "kenali-tambah:teroka-2:2":timed(6.76,[4.8,5.94]),
  "kenali-tambah:teroka-3":timed(12.8,[.74,1.96,3.22]),
  "tambah-cepat:teroka-1":timed(9.2,[4.94]),
  "tambah-cepat:teroka-3":timed(11.28,[.82,2.6,3.7]),
  "tambah-mudah:teroka-1:2":timed(6.84,[3.38,5.04]),
  "tambah-mudah:teroka-1:3":timed(8.6,[2.82,4.3,5.8,7.3]),
  "tambah-mudah:teroka-1:4":timed(6.96,[2,3.42,4.7,5.84]),
  "kenali-tolak:teroka-3":timed(8.88,[.76,2.06,3.82]),
  "tolak-cepat:teroka-1":timed(8.96,[4.72]),
  "tolak-cepat:teroka-3":timed(8.16,[.76,2.06,3.88]),
  "selesaikan:teroka-1":timed(10.44,[4.5,6.2]),
  "selesaikan:teroka-3":timed(7.56,[.64,2.42,4.64]),
  "tambah-berulang:teroka-3":timed(9.56,[.72,2.32,3.32,4.52]),
  "tolak-berturut:teroka-3":timed(10.56,[.78,2.06,3.14,4.12,5.4]),
});
export const countNarration=(key,otherwise)=>otherwise;
