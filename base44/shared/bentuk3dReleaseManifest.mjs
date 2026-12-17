// Server only. Bound to reviewed draft version; do not import from the browser.
export default {
  "approved": {
    "mission": "kenali-bentuk-3d",
    "chapter": 7,
    "sp": "7.1.1",
    "island": "Pulau Bentuk",
    "secret": "Pulau Tiga",
    "source": "8f79f66b3f16aa4b9f3083f71d5b621e32f892e8",
    "media": {
      "format": "studio-suku-draft-v1",
      "kind": "kenali-bentuk-3d",
      "diagrams": "bentuk-v1",
      "releaseReady": false,
      "opening": {
        "title": "Kotak alat Pameran Bentuk",
        "text": "Aina dan Adam membawa enam objek ke Pondok Bentuk. Kad nama mereka tercampur.",
        "task": "Padankan setiap objek dengan nama bentuknya.",
        "artPrompt": "Ilustrasi cerita 3D realistik mesra murid Tahun 1 Malaysia, cahaya lembut, pulau tropika Sabah, format 2:1; objek utama mudah dilihat tanpa teks AI. Enam model mudah: dadu, kotak kasut, tin, topi pesta berbentuk kon tanpa brim, bola dan piramid dengan tapak empat segi sama.",
        "greeting": "Hai, apa khabar? Dah sedia untuk mulakan pengembaraan hari ini?"
      },
      "closing": {
        "title": "Misi Berjaya",
        "text": "Syabas! Suku, Aina dan Adam meletakkan enam objek pada dulang pameran yang betul. Terima kasih kerana belajar dengan Suku!",
        "skill": "Menamakan kubus, kuboid, silinder, kon, sfera dan piramid bertapak segi empat sama.",
        "artPrompt": "Babak penutup menyambung gambar pembukaan, watak dan rupa objek kekal, format 2:1, tanpa teks AI. Enam model mudah: dadu, kotak kasut, tin, topi pesta berbentuk kon tanpa brim, bola dan piramid dengan tapak empat segi sama. Perubahan selepas misi: Suku, Aina dan Adam meletakkan enam objek pada dulang pameran yang betul."
      },
      "spCodes": [
        "7.1.1"
      ],
      "explore": [
        {
          "title": "Kubus dan kuboid",
          "say": "Lihat Suku pusing dadu dan kotak kasut. Dadu berbentuk kubus. Kotak kasut berbentuk kuboid.",
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "rows": [
              [
                "dadu",
                "kotak-kasut"
              ]
            ]
          }
        },
        {
          "title": "Silinder dan kon",
          "say": "Tin berbentuk silinder. Topi pesta ini berbentuk kon.",
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "rows": [
              [
                "tin",
                "topi-pesta"
              ]
            ]
          }
        },
        {
          "title": "Sfera dan piramid",
          "say": "Bola berbentuk sfera. Ini piramid. Lihat tapaknya: segi empat sama.",
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "rows": [
              [
                "bola",
                "piramid-persegi"
              ]
            ]
          }
        }
      ],
      "practice": [
        {
          "prompt": "Sentuh objek berbentuk kubus.",
          "items": [
            "Dadu",
            "Tin",
            "Bola"
          ],
          "answer": "Dadu",
          "hint": "Cari objek seperti kotak kecil. Mukanya segi empat sama.",
          "feedback": "Wah, pandainya! Dadu berbentuk kubus.",
          "tapOrder": [
            "Dadu"
          ],
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "feedbackRows": [
              [
                "dadu"
              ]
            ],
            "rows": [
              [
                "dadu",
                "tin",
                "bola"
              ]
            ]
          },
          "steps": [
            {
              "say": "Sentuh objek berbentuk kubus.",
              "target": "Dadu",
              "options": [
                "Dadu",
                "Tin",
                "Bola"
              ]
            }
          ]
        },
        {
          "prompt": "Sentuh objek berbentuk kuboid.",
          "items": [
            "Dadu",
            "Kotak kasut",
            "Bola"
          ],
          "answer": "Kotak kasut",
          "hint": "Cari kotak yang memanjang.",
          "feedback": "Bagus! Kotak kasut berbentuk kuboid.",
          "tapOrder": [
            "Kotak kasut"
          ],
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "feedbackRows": [
              [
                "kotak-kasut"
              ]
            ],
            "rows": [
              [
                "dadu",
                "kotak-kasut",
                "bola"
              ]
            ]
          },
          "steps": [
            {
              "say": "Sentuh objek berbentuk kuboid.",
              "target": "Kotak kasut",
              "options": [
                "Dadu",
                "Kotak kasut",
                "Bola"
              ]
            }
          ]
        },
        {
          "prompt": "Sentuh kon dahulu. Kemudian, sentuh silinder.",
          "items": [
            "Tin",
            "Topi pesta",
            "Dadu"
          ],
          "answer": "Topi pesta, Tin",
          "hint": "Cari yang tirus dahulu. Kemudian cari yang mempunyai dua hujung bulat.",
          "feedback": "Wah, bijak! Topi pesta berbentuk kon. Tin berbentuk silinder.",
          "tapOrder": [
            "Topi pesta",
            "Tin"
          ],
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "feedbackRows": [
              [
                "topi-pesta",
                "tin"
              ]
            ],
            "rows": [
              [
                "tin",
                "topi-pesta",
                "dadu"
              ]
            ]
          },
          "steps": [
            {
              "say": "Sentuh kon dahulu. Kemudian, sentuh silinder.",
              "target": "Topi pesta",
              "options": [
                "Tin",
                "Topi pesta",
                "Dadu"
              ]
            },
            {
              "say": "Pilih lagi.",
              "target": "Tin",
              "options": [
                "Tin",
                "Topi pesta",
                "Dadu"
              ]
            }
          ]
        },
        {
          "prompt": "Sentuh sfera dan piramid.",
          "items": [
            "Bola",
            "Piramid bertapak segi empat sama",
            "Tin"
          ],
          "answer": "Bola, Piramid bertapak segi empat sama",
          "hint": "Cari bola yang membulat dan piramid yang berhujung runcing.",
          "feedback": "Syabas! Bola berbentuk sfera. Tapak piramid ini berbentuk segi empat sama.",
          "tapOrder": [
            "Bola",
            "Piramid bertapak segi empat sama"
          ],
          "tapMode": "unordered",
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "feedbackRows": [
              [
                "bola",
                "piramid-persegi"
              ]
            ],
            "rows": [
              [
                "bola",
                "piramid-persegi",
                "tin"
              ]
            ]
          },
          "steps": [
            {
              "say": "Sentuh sfera dan piramid.",
              "target": "Bola",
              "options": [
                "Bola",
                "Piramid bertapak segi empat sama",
                "Tin"
              ]
            },
            {
              "say": "Pilih lagi.",
              "target": "Piramid bertapak segi empat sama",
              "options": [
                "Bola",
                "Piramid bertapak segi empat sama",
                "Tin"
              ]
            }
          ]
        }
      ],
      "cards": [
        {
          "front": "Bentuk dadu?",
          "back": "Kubus.",
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "rows": [
              [
                "dadu"
              ]
            ]
          }
        },
        {
          "front": "Bentuk kotak kasut?",
          "back": "Kuboid.",
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "rows": [
              [
                "kotak-kasut"
              ]
            ]
          }
        },
        {
          "front": "Bentuk tin?",
          "back": "Silinder.",
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "rows": [
              [
                "tin"
              ]
            ]
          }
        },
        {
          "front": "Bentuk topi pesta yang tirus?",
          "back": "Kon.",
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "rows": [
              [
                "topi-pesta"
              ]
            ]
          }
        },
        {
          "front": "Bentuk bola?",
          "back": "Sfera.",
          "visual": {
            "type": "shape-grid",
            "solidModels": true,
            "rows": [
              [
                "bola"
              ]
            ]
          }
        },
        {
          "front": "Tapak persegi dan muka tepi segi tiga. Bentuk apa?",
          "back": "Piramid tapak segi empat sama.",
          "visual": {
            "type": "shape-zones",
            "solidModels": true,
            "form": "piramid-persegi",
            "targets": [
              "tapak"
            ]
          }
        }
      ],
      "clips": {
        "opening": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/61583c87f0538314f74c012a6e2f3cd4_speech_cda3a745.audio",
        "closing": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6ba7137e61a3655f7d24737351c09dca_speech_fdc3453b.audio",
        "bonus-intro": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4810357f2806a9e94badf4cc8b326734_speech_234daa66.audio",
        "bonus-done": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2c6538822cb3b3cc83f0fb0127124761_speech_88517085.audio",
        "teroka-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/57d229ab52f4c3e9c9016c38e3e49cfd_speech_e639b4b3.audio",
        "teroka-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ba3baab2702e02d6f8dda19d4b2a62b2_speech_d95c3998.audio",
        "teroka-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ab1a1b421abd354bc38f8c28f80f76d2_speech_057390e0.audio",
        "cuba-0-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3227ce6ae0f82a0b707c1b6f5291e388_speech_4aac4cc2.audio",
        "cuba-0-betul": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8ab3219632ce65563546edd8df8dd8c0_speech_b29a4c75.audio",
        "cuba-1-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b524da9d0a22249abb49bf37fb92ac21_speech_639f84c2.audio",
        "cuba-1-betul": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/423d8fa27af8cd0c6fd86c2d0e016d88_speech_c1820f01.audio",
        "cuba-2-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0ee1cf71be999eff2d1d7a2e88ec5176_speech_8f2304f3.audio",
        "cuba-2-betul": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7b9e7d004a6edc496f3e4e34275f221c_speech_dbbc383d.audio",
        "cuba-3-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/95b27e844717834859721dda23777890_speech_affe689a.audio",
        "cuba-3-betul": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ccdb4c76fa757092b246057373f0fb38_speech_c2eeff3f.audio",
        "ingat-0-teka": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/200583101af5c12edd766766c1338f7d_speech_2d909be4.audio",
        "ingat-0-jawapan": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8aded597470a2ef39fe668d87be8a45d_speech_8b159e2e.audio",
        "ingat-1-teka": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/eebaddcad51dc64fe11f4a225c9c27bc_speech_9f204213.audio",
        "ingat-1-jawapan": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/c19330fc53f6a0044dc00181a7763959_speech_bb7b7d08.audio",
        "ingat-2-teka": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/24f94082cc43ab896551531f13c35dd4_speech_785ba646.audio",
        "ingat-2-jawapan": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f369cf697550a93076f320ce38a7905f_speech_958df6e0.audio",
        "ingat-3-teka": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/8ef3c3357982c09a8334a6573500580f_speech_e876d1b3.audio",
        "ingat-3-jawapan": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b2a9c91f6b9612bd443c9c14cf34de71_speech_db08a687.audio",
        "ingat-4-teka": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7c3db1d21b0d6f6b9c0c4487632d86bd_speech_a7555af0.audio",
        "ingat-4-jawapan": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/acc71925bdcf09804defa93317f5e285_speech_ec395f6b.audio",
        "ingat-5-teka": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ebfdcef73edf77c5bb6f8950a2c4a6ad_speech_00747900.audio",
        "ingat-5-jawapan": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7633e1d3bc64ca20fc4c53a6259f5e7d_speech_32a053ae.audio",
        "soalan-0-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/c0e85cccf0bb8bf98278b5a9ca95af3e_speech_089e878f.audio",
        "soalan-1-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/de2ed1b5da700ae02a96abadeff3cce8_speech_5a915d5d.audio",
        "soalan-2-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/9fe066348b4263e79eb38550224104e8_speech_6b849a2a.audio",
        "soalan-3-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/6094f502ec527cb75b5ea68a63ab6d74_speech_d1a59834.audio",
        "soalan-4-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f2cf961b44e528e13a1248baaba6dbab_speech_5d122b82.audio",
        "soalan-5-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d5de1550c0c0613711d04220a674597f_speech_339c621f.audio",
        "soalan-6-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0cefbd2e03644083aee5c308da09c79d_speech_65775a8e.audio",
        "soalan-7-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f6b71d73b74038e748f8dfaac87826f7_speech_87f92c43.audio",
        "soalan-8-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/514b6b16201c9f715de75032ed5581c6_speech_81262793.audio",
        "soalan-9-cuba": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/9b975dc6e64f4e6d6e03a818986d1b20_speech_b2a29e6e.audio"
      },
      "groupedTakes": {
        "cuba-0-0": {
          "parts": [
            "Sentuh objek berbentuk kubus.",
            "Dadu.",
            "Tin.",
            "Bola."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 8.28,
          "sha256": "4b3ab79ed92273cd79dbb90950268481de0b488020e3545137652585d1fde8d0",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/552bea04be414c6fc4dfba770af6966b_speech_54df594f.audio",
          "windows": [
            [
              3.19,
              4.115,
              4.83,
              5.45
            ],
            [
              5.45,
              6.105,
              6.5,
              6.995
            ],
            [
              6.995,
              7.525,
              8.28,
              8.28
            ]
          ]
        },
        "cuba-1-0": {
          "parts": [
            "Sentuh objek berbentuk kuboid.",
            "Dadu.",
            "Kotak kasut.",
            "Bola."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 7.12,
          "sha256": "0cc86e723eaa68818a60cf8ab41e831e59a399a17f3625aaf5365cc904d55457",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/c32a66ae8dafb53ee8712bdbed1e6f8f_speech_0295d4e0.audio",
          "windows": [
            [
              2.585,
              3.015,
              3.71,
              4.06
            ],
            [
              4.06,
              4.445,
              5.42,
              5.805
            ],
            [
              5.805,
              6.225,
              7.12,
              7.12
            ]
          ]
        },
        "cuba-2-0": {
          "parts": [
            "Sentuh kon dahulu. Kemudian, sentuh silinder.",
            "Tin.",
            "Topi pesta.",
            "Dadu."
          ],
          "model": "gemini_3_8_flash_tts",
          "voice": "Leda",
          "duration": 9.32,
          "sha256": "dad4394e256deda46a795411db3557d5e55a80310538a86625f91d01e0928f19",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/69abeec6e0e545e3b86f8bce7634b99b_speech_6b6839a7.audio",
          "windows": [
            [
              5.05,
              5.53,
              5.96,
              6.3
            ],
            [
              6.3,
              6.71,
              7.6,
              8
            ],
            [
              8,
              8.43,
              8.98,
              9.32
            ]
          ]
        },
        "cuba-2-1": {
          "parts": [
            "Pilih satu lagi.",
            "Tin.",
            "Topi pesta.",
            "Dadu."
          ],
          "model": "gemini_3_8_flash_tts",
          "voice": "Leda",
          "duration": 6.08,
          "sha256": "9b27377411019640e559fd7694b42609ea92431b1daccb6d39a62a5fe9bb911a",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/518561f33b0645390aa31e34e70cd5eb_speech_8a83ca7b.audio",
          "windows": [
            [
              1.85,
              2.57,
              2.89,
              3.34
            ],
            [
              3.34,
              3.77,
              4.56,
              4.96
            ],
            [
              4.96,
              5.39,
              5.82,
              6.08
            ]
          ]
        },
        "cuba-3-0": {
          "parts": [
            "Sentuh sfera dan piramid.",
            "Bola.",
            "Piramid bertapak segi empat sama.",
            "Tin."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 11.6,
          "sha256": "60f88fc02d7cb6197ca074aa384e7108f9e62ca53fe38c426b7e6e03c671532a",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/2fc69dbb5b6f1b3b9dd71d59b498939b_speech_3e09c948.audio",
          "windows": [
            [
              3.49,
              4.515,
              5.06,
              5.99
            ],
            [
              5.99,
              6.955,
              9.1,
              10.045
            ],
            [
              10.045,
              11.025,
              11.6,
              11.6
            ]
          ]
        },
        "cuba-3-1": {
          "parts": [
            "Pilih satu lagi.",
            "Bola.",
            "Piramid bertapak segi empat sama.",
            "Tin."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 7.32,
          "sha256": "5e81a563c2baf7e5c88df8145d5f0862d2bdd35d988ab71fe791de8ef974c45a",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f8b5a326a06985faadff4e9d1548a5bd_speech_5324a3b2.audio",
          "windows": [
            [
              1.8,
              2.315,
              2.9,
              3.34
            ],
            [
              3.34,
              3.815,
              6.01,
              6.445
            ],
            [
              6.445,
              6.915,
              7.32,
              7.32
            ]
          ]
        },
        "soalan-0": {
          "parts": [
            "Dadu berbentuk apa? Sentuh satu jawapan.",
            "Kubus.",
            "Kuboid.",
            "Kon."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 7.8,
          "sha256": "54de52873d07a8c6e99dea05284a7877f3b88c98b5896bf559f6d73f15e28459",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/888dbb33cd863a321cf8d97c5453d327_speech_f68fa7de.audio",
          "windows": [
            [
              3.91,
              4.305,
              5.16,
              5.48
            ],
            [
              5.48,
              5.835,
              6.38,
              6.745
            ],
            [
              6.745,
              7.145,
              7.8,
              7.8
            ]
          ]
        },
        "soalan-1": {
          "parts": [
            "Apakah bentuk kotak kasut ini? Sentuh satu jawapan.",
            "Kubus.",
            "Silinder.",
            "Kuboid."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 8.68,
          "sha256": "fb433df571a64c12edc3b777b8da5e862f3773f5a8ecde7bb66018214ac26d71",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/28dda24395f2f465c24d1a14787dbc85_speech_24e6891c.audio",
          "windows": [
            [
              4.45,
              4.875,
              5.55,
              5.92
            ],
            [
              5.92,
              6.325,
              7.08,
              7.475
            ],
            [
              7.475,
              7.905,
              8.68,
              8.68
            ]
          ]
        },
        "soalan-2": {
          "parts": [
            "Tin ini berbentuk apa? Sentuh satu jawapan.",
            "Sfera.",
            "Silinder.",
            "Kon."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 7.6,
          "sha256": "e375c965c5147dda7135cfaeaed0e40a8d0ec79671704ce3502cc11987d2a15e",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d396589239f02e1bd192833598fdd25e_speech_a3b06f17.audio",
          "windows": [
            [
              3.98,
              4.325,
              5.03,
              5.355
            ],
            [
              5.355,
              5.715,
              6.45,
              6.785
            ],
            [
              6.785,
              7.155,
              7.6,
              7.6
            ]
          ]
        },
        "soalan-3": {
          "parts": [
            "Apakah bentuk bola ini? Sentuh satu jawapan.",
            "Sfera.",
            "Silinder.",
            "Piramid tapak segi empat sama."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 9.4,
          "sha256": "6aae6ea68467174bfd41d63ff392fe123ba612b4a8ca3741c8da909f06ecd70f",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/425cc435a607afe2036cf6a10d641b31_speech_85625598.audio",
          "windows": [
            [
              3.865,
              4.195,
              5,
              5.305
            ],
            [
              5.305,
              5.645,
              6.52,
              6.815
            ],
            [
              6.815,
              7.145,
              9.4,
              9.4
            ]
          ]
        },
        "soalan-4": {
          "parts": [
            "Lihat tapaknya. Apakah nama bentuk ini? Sentuh satu jawapan.",
            "Kon.",
            "Kuboid.",
            "Piramid tapak segi empat sama."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 11,
          "sha256": "5c62513e31114d538be2a98573fcd954d9e21c15dace9086db96dd0e7e5dc51b",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/94a6cf88c730fdf63aaabc604e4a4802_speech_24a51cf0.audio",
          "windows": [
            [
              5.265,
              5.675,
              6.17,
              6.67
            ],
            [
              6.67,
              7.205,
              7.96,
              8.49
            ],
            [
              8.49,
              9.055,
              11,
              11
            ]
          ]
        },
        "soalan-5": {
          "parts": [
            "Apakah bentuk topi pesta ini? Sentuh satu jawapan.",
            "Sfera.",
            "Silinder.",
            "Kon."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 8.96,
          "sha256": "2551baf1eb9066ac768d78d668a5560813cf65ed29c74175b08564d72839688f",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/30f87b9092920f647afde8e123ab70c5_speech_4a66a8fd.audio",
          "windows": [
            [
              4.495,
              4.955,
              5.65,
              6.125
            ],
            [
              6.125,
              6.635,
              7.36,
              7.83
            ],
            [
              7.83,
              8.335,
              8.96,
              8.96
            ]
          ]
        },
        "soalan-6": {
          "parts": [
            "Bentuk apakah model batang kapur ini? Sentuh satu jawapan.",
            "Kon.",
            "Silinder.",
            "Kuboid."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 8.48,
          "sha256": "f18310e2f08a2e60ae20137641e2e65e23f09a14aec9f0c9bac2a67402f56531",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7a7e7bb44187df13df99d5ecfd08eb61_speech_d7f64cda.audio",
          "windows": [
            [
              4.835,
              5.155,
              5.78,
              6.08
            ],
            [
              6.08,
              6.415,
              7.16,
              7.425
            ],
            [
              7.425,
              7.725,
              8.48,
              8.48
            ]
          ]
        },
        "soalan-7": {
          "parts": [
            "Apakah bentuk manik bulat tanpa lubang ini? Sentuh satu jawapan.",
            "Sfera.",
            "Bulatan.",
            "Kon."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 9.16,
          "sha256": "f8f517c5f5aad6338752aeb548ebe361b53512b39501aa43da52a53146b307d7",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/75c3741a73cd49336f82876cbd3ec0f4_speech_863e9612.audio",
          "windows": [
            [
              4.815,
              5.315,
              5.99,
              6.405
            ],
            [
              6.405,
              6.855,
              7.6,
              8.03
            ],
            [
              8.03,
              8.495,
              9.16,
              9.16
            ]
          ]
        },
        "soalan-8": {
          "parts": [
            "Dadu ini dipusing. Apakah bentuknya sekarang? Sentuh satu jawapan.",
            "Kuboid.",
            "Sfera.",
            "Kubus."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 9.64,
          "sha256": "d239051185ea7b0b7fb6bdc3d7bfe7eaf69a9ea194d71eedea1b48bc7a8309ac",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/33fa35d9baafe7da5326557b521d69fb_speech_da97024d.audio",
          "windows": [
            [
              5.475,
              5.905,
              6.45,
              6.905
            ],
            [
              6.905,
              7.395,
              8.07,
              8.435
            ],
            [
              8.435,
              8.835,
              9.64,
              9.64
            ]
          ]
        },
        "soalan-9": {
          "parts": [
            "Hadiah manakah berbentuk kuboid seperti kotak kasut? Sentuh satu jawapan.",
            "Bola.",
            "Kotak pensel panjang.",
            "Tin."
          ],
          "model": "gemini_2_5_flash_tts",
          "voice": "Leda",
          "duration": 11.16,
          "sha256": "a520091c9994348ccdcd296e211be19725ceb89784a1d06b3a84e2b64ad62665",
          "url": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7376f4c04254dc07f4b9e04e5ee2a109_speech_be8ed983.audio",
          "windows": [
            [
              5.92,
              6.325,
              6.95,
              7.395
            ],
            [
              7.395,
              7.875,
              9.44,
              9.91
            ],
            [
              9.91,
              10.415,
              11.16,
              11.16
            ]
          ]
        }
      }
    },
    "questions": [
      {
        "round": "core",
        "stem": "Dadu berbentuk apa?",
        "options": [
          "Kubus",
          "Kuboid",
          "Kon"
        ],
        "retry": "Lihat muka dadu yang berbentuk segi empat sama.",
        "visual": {
          "type": "shape-grid",
          "solidModels": true,
          "rows": [
            [
              "dadu"
            ]
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Dadu"
        },
        "tp_level": "TP2"
      },
      {
        "round": "core",
        "stem": "Apakah bentuk kotak kasut ini?",
        "options": [
          "Kubus",
          "Silinder",
          "Kuboid"
        ],
        "retry": "Lihat kotak yang memanjang.",
        "visual": {
          "type": "shape-grid",
          "solidModels": true,
          "rows": [
            [
              "kotak-kasut"
            ]
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Kotak kasut"
        },
        "tp_level": "TP2"
      },
      {
        "round": "core",
        "stem": "Tin ini berbentuk apa?",
        "options": [
          "Sfera",
          "Silinder",
          "Kon"
        ],
        "retry": "Perhatikan bentuk tin dan kedua-dua hujungnya.",
        "visual": {
          "type": "shape-grid",
          "solidModels": true,
          "rows": [
            [
              "tin"
            ]
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Tin"
        },
        "tp_level": "TP2"
      },
      {
        "round": "core",
        "stem": "Apakah bentuk bola ini?",
        "options": [
          "Sfera",
          "Silinder",
          "Piramid tapak segi empat sama"
        ],
        "retry": "Lihat bentuk bola dari semua arah.",
        "visual": {
          "type": "shape-grid",
          "solidModels": true,
          "rows": [
            [
              "bola"
            ]
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Bola"
        },
        "tp_level": "TP2"
      },
      {
        "round": "core",
        "stem": "Lihat tapaknya. Apakah nama bentuk ini?",
        "options": [
          "Kon",
          "Kuboid",
          "Piramid tapak segi empat sama"
        ],
        "retry": "Perhatikan tapak dan muka tepinya.",
        "visual": {
          "type": "shape-zones",
          "solidModels": true,
          "form": "piramid-persegi",
          "targets": [
            "tapak"
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Model dari sudut bawah"
        },
        "tp_level": "TP2"
      },
      {
        "round": "practice",
        "stem": "Apakah bentuk topi pesta ini?",
        "options": [
          "Sfera",
          "Silinder",
          "Kon"
        ],
        "retry": "Lihat hujung yang tirus dan tapak bulat.",
        "visual": {
          "type": "shape-grid",
          "solidModels": true,
          "rows": [
            [
              "topi-pesta"
            ]
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Topi pesta"
        },
        "tp_level": "TP3"
      },
      {
        "round": "practice",
        "stem": "Bentuk apakah model batang kapur ini?",
        "options": [
          "Kon",
          "Silinder",
          "Kuboid"
        ],
        "retry": "Lihat kedua-dua hujung batang.",
        "visual": {
          "type": "shape-grid",
          "solidModels": true,
          "rows": [
            [
              "kapur"
            ]
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Batang kapur"
        },
        "tp_level": "TP3"
      },
      {
        "round": "practice",
        "stem": "Apakah bentuk manik bulat tanpa lubang ini?",
        "options": [
          "Sfera",
          "Bulatan",
          "Kon"
        ],
        "retry": "Fikir sama ada objek itu mempunyai ruang atau hanya gambar rata.",
        "visual": {
          "type": "shape-grid",
          "solidModels": true,
          "rows": [
            [
              "manik"
            ]
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Manik"
        },
        "tp_level": "TP3"
      },
      {
        "round": "practice",
        "stem": "Dadu ini dipusing. Apakah bentuknya sekarang?",
        "options": [
          "Kuboid",
          "Sfera",
          "Kubus"
        ],
        "retry": "Lihat sama ada bentuk muka berubah apabila dipusing.",
        "visual": {
          "type": "shape-grid",
          "solidModels": true,
          "rows": [
            [
              "dadu",
              "dadu@pusing"
            ]
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Dadu yang sama dari dua sudut"
        },
        "tp_level": "TP3"
      },
      {
        "round": "practice",
        "stem": "Hadiah manakah berbentuk kuboid seperti kotak kasut?",
        "options": [
          "Bola",
          "Kotak pensel panjang",
          "Tin"
        ],
        "retry": "Cari objek memanjang dengan permukaan rata seperti kotak kasut.",
        "visual": {
          "type": "shape-grid",
          "solidModels": true,
          "rows": [
            [
              "kotak-pensel",
              "bola",
              "tin"
            ]
          ],
          "showResult": "on-feedback",
          "accessibleBrief": "Kotak pensel, bola dan tin"
        },
        "tp_level": "TP3"
      }
    ]
  },
  "privateBank": [
    {
      "answer": 0,
      "feedback": "Bentuk keseluruhan dadu ialah kubus.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/65393d151c0dd0a0bdce9d2e56502ce0_speech_324b69f3.audio",
      "afterRows": null
    },
    {
      "answer": 2,
      "feedback": "Kotak ini berbentuk kuboid. Ia memanjang dan mempunyai permukaan rata.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/c2113605953b308334ffdb099a060f3d_speech_0dacbf57.audio",
      "afterRows": null
    },
    {
      "answer": 1,
      "feedback": "Silinder mempunyai dua hujung rata berbentuk bulatan.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3a0dc59e06c31413390b6ec8790eebe9_speech_0f071358.audio",
      "afterRows": null
    },
    {
      "answer": 0,
      "feedback": "Sfera membulat dari semua arah, seperti bola.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/89b6f3fdb7b67936e481fb3abdcf04f8_speech_34743edd.audio",
      "afterRows": null
    },
    {
      "answer": 2,
      "feedback": "Piramid ini mempunyai empat permukaan segi tiga yang bertemu di puncak dan satu tapak segi empat sama.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d13d0a8e797940c298e1aa86cad77604_speech_392636d6.audio",
      "afterRows": null
    },
    {
      "answer": 2,
      "feedback": "Kon menjadi semakin tirus hingga ke satu bucu.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e4a97ae9a06c03ddffae103238bcb69e_speech_13e314f6.audio",
      "afterRows": null
    },
    {
      "answer": 1,
      "feedback": "Batang kapur model ini mempunyai dua hujung rata berbentuk bulatan.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3b31f352a6e46ac4337726732e5b3792_speech_bb32cf38.audio",
      "afterRows": null
    },
    {
      "answer": 0,
      "feedback": "Manik memenuhi ruang. Ia sfera, bukan bulatan rata.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/a7d3cfe4c91142f8117c46afba890cae_speech_a0bff5b9.audio",
      "afterRows": null
    },
    {
      "answer": 2,
      "feedback": "Apabila dadu dipusing, semua muka dadu kekal segi empat sama.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/b39b3bf0652704d9a4a97d45c7ac31e4_speech_c6646d05.audio",
      "afterRows": null
    },
    {
      "answer": 1,
      "feedback": "Kotak pensel panjang menyerupai kotak kasut: kedua-duanya berbentuk kuboid.",
      "count": 3,
      "successAudio": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/189b4b364768a8f17f75a299ea295bae_speech_1f909ba6.audio",
      "afterRows": [
        [
          "kotak-pensel"
        ]
      ]
    }
  ],
  "scriptCount": 111,
  "packageHash": "c651362774d0ff9dd451d361bf8f652830ab835d6ae5f1acd7917c2f7d86f4b3",
  "bankHash": "32af9cabc62e4fb89dbe626466e54084a51f8d59f923485a4dd286e3de43927e",
  "objective": "Menamakan kubus, kuboid, silinder, kon, sfera dan piramid bertapak segi empat sama."
};
