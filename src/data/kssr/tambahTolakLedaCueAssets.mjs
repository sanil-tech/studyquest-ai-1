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
  "kenali-tambah:cuba:2":timed(9.44,[3.1, 4, 5.06, 6.34, 7.54, 8.5]),
  "tambah-mudah:teroka-2:2":timed(9.2,[1.94, 3.44, 4.32, 5.5, 6.82, 7.38, 8.04]),
  "tambah-mudah:teroka-1:0":timed(13.4,[2.74, 3.62, 4.92, 6.16, 7.28, 8.34, 9.38, 10.4, 11.58, 12.68]),
  "kenali-tolak:teroka-2:3":timed(5.92,[1.38, 3.12, 4.02, 5.12]),
  "tolak-berturut:teroka-1:2":timed(5.92,[1.38, 3.12, 4.02, 5.12]),
  "kenali-tolak:teroka-1":timed(14.04,[4.64, 5.86, 7.2, 8.86, 10.36, 11.84, 12.8]),
  "tambah-lagi:teroka-2:0":timed(20.64,[3, 3.94, 4.76, 6.12, 7.28, 8.66, 9.7, 10.64, 12.34, 13.44, 14.5, 15.86, 17.02, 18.34, 19.68]),
  "cerita-tambah-tolak:teroka-1:2":timed(8.8,[2.98, 3.8, 5.48, 6.84, 7.76]),
  "kenali-tolak:cuba:3":timed(5.8,[1.7, 3.7, 4.56]),
  "cerita-tambah-tolak:teroka-2:2":timed(5.8,[1.7, 3.7, 4.56]),
  "tolak-mudah:teroka-2:3":timed(5.8,[1.7, 3.7, 4.56]),
  "kenali-tolak:teroka-4:2":timed(7.52,[2.92, 4.14, 5.36, 6.78]),
});
const countedAudio=Object.freeze({
  "kenali-tambah:cuba:2": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7481b0398775671f96bd215ca5513373_speech_ed197260.audio",
    "script": "Bilang semua strawberi dalam satu kumpulan. satu, dua, tiga, empat, lima, enam."
  },
  "tambah-mudah:teroka-2:2": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/9c4fb58a13895c57acb9d319ec2abe7d_speech_08816d6f.audio",
    "script": "Bilang semua pensel yang longgar. satu, dua, tiga, empat, lima, enam, tujuh."
  },
  "tambah-mudah:teroka-1:0": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/deea0af04891d49a374c1bb88a2b4e31_speech_a2b13310.audio",
    "script": "Bilang pensel sebelum diikat. satu, dua, tiga, empat, lima, enam, tujuh, lapan, sembilan, sepuluh."
  },
  "kenali-tolak:teroka-2:3": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/1a8305c5c52f4788aff2ca5db1ea87d8_speech_d0f93940.audio",
    "script": "Bilang yang masih tinggal. satu, dua, tiga, empat."
  },
  "tolak-berturut:teroka-1:2": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/1a8305c5c52f4788aff2ca5db1ea87d8_speech_d0f93940.audio",
    "script": "Bilang yang masih tinggal. satu, dua, tiga, empat."
  },
  "kenali-tolak:teroka-1": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/03e6da33423a09ac0d958cebea724388_speech_d7a46d50.audio",
    "script": "Belum ada biskut yang diambil. Bilang biskut di atas dulang. satu, dua, tiga, empat, lima, enam, tujuh."
  },
  "tambah-lagi:teroka-2:0": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0abfb539351e7ee7669101708b3269eb_speech_ff226214.audio",
    "script": "Bilang semua biji benih yang masih longgar. satu, dua, tiga, empat, lima, enam, tujuh, lapan, sembilan, sepuluh, sebelas, dua belas, tiga belas, empat belas, lima belas."
  },
  "cerita-tambah-tolak:teroka-1:2": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/51051f15ba0f3222dc8a21dd9fc19e0d_speech_b1f7e80f.audio",
    "script": "Bilang semua dalam satu kumpulan. satu, dua, tiga, empat, lima."
  },
  "kenali-tolak:cuba:3": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7bacffa6b69610b3258b1c4421db442d_speech_3d3879e0.audio",
    "script": "Bilang yang masih tinggal. satu, dua, tiga."
  },
  "cerita-tambah-tolak:teroka-2:2": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7bacffa6b69610b3258b1c4421db442d_speech_3d3879e0.audio",
    "script": "Bilang yang masih tinggal. satu, dua, tiga."
  },
  "tolak-mudah:teroka-2:3": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7bacffa6b69610b3258b1c4421db442d_speech_3d3879e0.audio",
    "script": "Bilang yang masih tinggal. satu, dua, tiga."
  },
  "kenali-tolak:teroka-4:2": {
    "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/84cef1fc820cf20fb3a93bab94b2ad68_speech_af28af18.audio",
    "script": "Bilang biskut Aina yang tiada pasangan. satu, dua, tiga, empat."
  }
});
export const countNarration=(key,otherwise)=>countedAudio[key]||otherwise;
