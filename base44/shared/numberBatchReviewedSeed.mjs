export default {
  "write": {
    "name": "Tulis 0 hingga 10",
    "sp": "1.3.1",
    "missionTitle": "Jejak Angka di Papan Tanda",
    "call": "Papan tanda laluan Suku masih kosong. Jom tulis nombor!",
    "objective": "Saya boleh tulis nombor sifar hingga sepuluh dalam angka dan perkataan.",
    "explore": [
      {
        "title": "Tulis sifar",
        "say": "Mula pada titik jingga. Ikut anak panah hingga bentuknya tertutup.",
        "numbers": [
          0
        ]
      },
      {
        "title": "Tulis satu",
        "say": "Mulakan di atas. Tarik garis lurus ke bawah.",
        "numbers": [
          1
        ]
      },
      {
        "title": "Tulis enam",
        "say": "Ikut anak panah hingga gelung bawah tertutup.",
        "numbers": [
          6
        ]
      },
      {
        "title": "Tulis sepuluh",
        "say": "Tulis satu dahulu. Tulis sifar di sebelah kanannya.",
        "numbers": [
          10
        ]
      }
    ],
    "try": "Tulis angka pada kertas. Tulis nama nombornya di bawah.",
    "remember": "Sebut nama nombor dahulu. Ketik kad untuk semak.",
    "finish": "Papan tanda Suku sudah berlabel. Sekarang laluan lebih mudah diikuti!",
    "items": [
      {
        "n": 0,
        "format": "angka"
      },
      {
        "n": 10,
        "format": "perkataan"
      },
      {
        "n": 1,
        "format": "angka"
      },
      {
        "n": 6,
        "format": "perkataan"
      },
      {
        "n": 2,
        "format": "angka"
      },
      {
        "n": 3,
        "format": "perkataan"
      },
      {
        "n": 4,
        "format": "angka"
      },
      {
        "n": 5,
        "format": "perkataan"
      },
      {
        "n": 8,
        "format": "angka"
      },
      {
        "n": 9,
        "format": "perkataan"
      }
    ]
  },
  "combine": {
    "name": "Kombinasi Nombor",
    "sp": "1.4.1",
    "missionTitle": "Dua Bekas Bekal Suku",
    "call": "Suku mahu susun bekal dalam dua bekas. Jom cuba beberapa cara!",
    "objective": "Saya boleh tunjuk dua kumpulan yang membentuk bilangan yang sama.",
    "explore": [
      {
        "title": "Dua dan empat",
        "say": "Kira kedua-dua bekas. Semuanya enam.",
        "numbers": [
          2,
          4
        ]
      },
      {
        "title": "Tiga dan tiga",
        "say": "Pindahkan satu snek ke bekas kiri. Semuanya masih enam.",
        "numbers": [
          3,
          3
        ]
      },
      {
        "title": "Sifar dan enam",
        "say": "Kira bekas kosong: sifar. Enam snek ada di bekas sebelah.",
        "numbers": [
          0,
          6
        ]
      }
    ],
    "try": "Pindahkan snek dari satu bekas ke bekas yang lain.",
    "remember": "Bahagian boleh berubah. Jumlahnya kekal jika tiada snek ditambah atau dibuang.",
    "finish": "Bekal Suku sudah tersusun. Kamu tunjuk beberapa cara membahagikan jumlah yang sama!",
    "items": [
      {
        "a": 0,
        "b": 6
      },
      {
        "a": 3,
        "b": 3
      },
      {
        "a": 1,
        "b": 5
      },
      {
        "a": 2,
        "b": 5
      },
      {
        "a": 4,
        "b": 4
      },
      {
        "a": 1,
        "b": 8
      },
      {
        "a": 0,
        "b": 7
      },
      {
        "a": 2,
        "b": 2
      },
      {
        "a": 1,
        "b": 3
      },
      {
        "a": 3,
        "b": 2
      }
    ]
  },
  "solve": {
    "name": "Selesaikan",
    "sp": "1.10.1",
    "missionTitle": "Pameran Koleksi Suku",
    "call": "Label bekalan pameran Suku tercicir. Jom cari nombor yang betul!",
    "objective": "Saya boleh guna rajah dan nombor untuk menyelesaikan masalah harian.",
    "explore": [
      {
        "title": "Cari maklumat",
        "say": "Suku ada dua dulang benih penuh dan empat benih di luar.",
        "numbers": [
          24
        ]
      },
      {
        "title": "Pilih cara mengira",
        "say": "Kira dulang dahulu. Kemudian sambung kira benih di luar.",
        "numbers": [
          24
        ]
      },
      {
        "title": "Semak label",
        "say": "Dua puluh dan empat ialah dua puluh empat. Labelnya 24.",
        "numbers": [
          24
        ]
      },
      {
        "title": "Banding jika ditanya",
        "say": "Bekas A ada 24. Bekas B ada 42. Lihat kumpulan sepuluh dahulu.",
        "numbers": [
          24,
          42
        ]
      }
    ],
    "try": "Kira dulang penuh dahulu. Kemudian kira benih di luar.",
    "remember": "Lihat apa yang ditanya. Pilih cara yang sesuai, kemudian semak jawapan.",
    "finish": "Label pameran sudah tepat. Pengunjung boleh tahu bilangan setiap koleksi!",
    "items": [
      {
        "n": 20,
        "object": "benih",
        "ask": "jumlah"
      },
      {
        "n": 35,
        "object": "guli",
        "ask": "nama"
      },
      {
        "n": 42,
        "object": "pemadam",
        "ask": "jumlah"
      },
      {
        "n": 58,
        "object": "benih",
        "ask": "nama"
      },
      {
        "n": 63,
        "object": "guli",
        "ask": "banding",
        "other": 58
      },
      {
        "n": 71,
        "object": "pemadam",
        "ask": "nama"
      },
      {
        "n": 89,
        "object": "benih",
        "ask": "jumlah"
      },
      {
        "n": 94,
        "object": "guli",
        "ask": "nama"
      },
      {
        "n": 100,
        "object": "pemadam",
        "ask": "jumlah"
      },
      {
        "n": 27,
        "object": "benih",
        "ask": "nama"
      }
    ]
  }
};
