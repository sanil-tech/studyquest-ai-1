import {GROUPED_LEDA_CLIPS} from "./kenaliWaktuGroupedLeda.mjs";
// Modul Studio: waktu dalam sehari dan urutan peristiwa.
import {KENALI_WAKTU_GREETING,KENALI_WAKTU_STORY,KENALI_WAKTU_MISSION,KENALI_WAKTU_OPENING_CLIP,KENALI_WAKTU_NOON_TEXT,KENALI_WAKTU_NOON_CLIP} from "../../lib/kenaliWaktuOpening.mjs";

import {KW_AUDIT_CLIPS,KW_DAY_TEXT,KW_NIGHT_COMPARE,KW_NIGHT_TEXT,KW_MIDNIGHT_TEXT,KW_ORAL_IMAGE,KW_ORAL_PROMPT,KW_ORAL_RESPONSE,KW_ORAL_CLUE,KW_COMPARE_ART,KW_ROUTINE_INTRO,KW_ROUTINE_QUESTIONS,KW_ROUTINE_CLIPS} from "../../lib/kenaliWaktuAudit.mjs";
import {KENALI_WAKTU_COMPLETION} from "../../../base44/shared/kenaliWaktuProgress.mjs";
import {TIME_DIAL_CLIPS} from "../../lib/kenaliWaktuDial.mjs";

export const KENALI_WAKTU_DRAFT = {
  "id": "kssr-m1-t5-kenali-waktu",
  "topicNumber": 5,
  "topic": "Masa dan Waktu",
  "subtopic": "Kenali Waktu",
  "skCode": "5.1",
  "skTitle": "Hari dan Bulan",
  "spCode": "5.1.1",
  "spTitle": "Menyatakan waktu dalam sehari dan menyusun peristiwa (SP 5.1.1 dan 5.1.2)",
  "title": "Kembalikan Jadual Suku",
  "tpLevel": "TP2",
  "story": {
    "sukuJourney": {
      "format": "studio-suku-v1",
      "completionMode": KENALI_WAKTU_COMPLETION,
      "closingArt": "/kenali-waktu/misi-berjaya-suku-v2.svg",
      "siangMalam": [KW_DAY_TEXT,KW_NIGHT_COMPARE],
      "compareArt": KW_COMPARE_ART,
      "routineIntro": KW_ROUTINE_INTRO,
      "routineQuestions": KW_ROUTINE_QUESTIONS,
      "sayPicture": { "image": KW_ORAL_IMAGE, "prompt": KW_ORAL_PROMPT, "response": KW_ORAL_RESPONSE, "clue": KW_ORAL_CLUE },
      "explore": [
        "Waktu pagi. Suku bangun tidur. Cahaya pagi masuk melalui tingkap.",
        KENALI_WAKTU_NOON_TEXT,
        "Waktu petang. Suku melihat matahari hampir terbenam.",
        KW_NIGHT_TEXT+" "+KW_MIDNIGHT_TEXT
      ],
      "clips": {
        ...KW_ROUTINE_CLIPS,
        "opening": KENALI_WAKTU_OPENING_CLIP,
        "teroka-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/3f0a0a1c22bcb51a9007a575a2747893_speech_cec0fc00.audio",
        "teroka-1": KENALI_WAKTU_NOON_CLIP,
        "teroka-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/f66960047241134816f89b5c11c8fe3b_speech_c40e3edf.audio",
        "teroka-3": KW_AUDIT_CLIPS["teroka-3"],
        "cuba": TIME_DIAL_CLIPS.intro,
        "siang-malam": KW_AUDIT_CLIPS["siang-malam"],
        "cerita-gambar": KW_AUDIT_CLIPS["cerita-gambar"],
        "cerita-jawapan": KW_AUDIT_CLIPS["cerita-jawapan"],
        "dial-pagi": TIME_DIAL_CLIPS.pagi,
        "dial-tengah-hari": TIME_DIAL_CLIPS["tengah-hari"],
        "dial-petang": TIME_DIAL_CLIPS.petang,
        "dial-malam": TIME_DIAL_CLIPS.malam,
        "ingat": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/54147717cad798c717951954374f5942_speech_c64391b7.audio",
        "ingat-teka": KW_AUDIT_CLIPS["ingat-teka"],
        "retry": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/47ce9bdebc3782e11fc8ccdedfa2f43d_speech_288c8677.audio",
        "closing": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/ae5627d627864248627fdcc0ac9d8764_speech_2acfac5a.audio",
        "bonus-intro": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/e16f344c715f8e79d563b95afe10c234_speech_6fbc338d.audio",
        "bonus-done": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d08c24e06c2c3fdb42f518cb86af285e_speech_0e97f278.audio",
        "ingat-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/af1269b53122a6617d517ac95cc85959_speech_00beeb78.audio",
        "ingat-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d832d85fd7493d3218652a7b1fbe4931_speech_5ca05a11.audio",
        "ingat-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/aede5086754fbfbcec6437d858fb01c0_Petang_Leda_Kad_Ingat_Baku.wav",
        "ingat-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d1ec9d863976b9cda09fa202cb560302_speech_475c5350.audio",
    ...GROUPED_LEDA_CLIPS,
        "soalan-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/9d2a4ca2a70e9d98ce84e2586c4130f4_speech_ddfd8599.audio",
        "betul-0": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0493455bbf47ab35f29bd22122dc5e42_speech_6456b70a.audio",
        "soalan-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/09d43b7a2088dd3168cdb5d72eddab83_speech_ef83d38f.audio",
        "betul-1": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/813dbf41bdc0c843b0c8ae585dc87bcc_speech_0ed5804d.audio",
        "soalan-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/50522c87ffbd24af8bbb79c209f97afb_speech_cbc14bcd.audio",
        "betul-2": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/bb8c22fafe0c389e819555053da140de_speech_eea89bb3.audio",
        "soalan-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/16c5690b723519440f5d4955482aad5c_speech_d1bc8d2e.audio",
        "betul-3": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/84779de1c11f02c6f21bb1d972987bea_speech_2f966191.audio",
        "soalan-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/c4d83a70b36a1ee3a14b9bcc7e312bcc_speech_f54291d3.audio",
        "betul-4": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/5effad2743aeb9b4311cdc7d8f5e7fd3_speech_6e1cf97e.audio",
        "soalan-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/778a0c4d51c921b67631791f0f8fd434_speech_56af556f.audio",
        "betul-5": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/d68c785283dc1bbf4dfd58bc57712bbf_speech_f29d0f5e.audio",
        "soalan-6": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/7a47265a9460d728c34a07171938ad65_speech_750e0f05.audio",
        "betul-6": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/21b580573439b10595e6c49a50d61a51_speech_5c33f9dc.audio",
        "soalan-7": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/00714c01a9ff57fbaffcd8684e424fcd_speech_45cbe094.audio",
        "betul-7": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/0a06007395f33acac8cd331de8834d04_speech_8ab875e8.audio",
        "soalan-8": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/4a828b48425f1868d00bd59d79803aca_speech_394a087b.audio",
        "betul-8": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/9efcaa59bbc1ce8984c9719978aeffa9_speech_0f3f68d1.audio",
        "soalan-9": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/de59fa410f57fe536ce6db35213ff375_speech_f2aa2424.audio",
        "betul-9": "https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/5984fe2e7f2d6669a2393db40c5bac93_speech_921ba381.audio"
      }
    },
    "imageUrl": "/kenali-waktu/misi-suku-v2.svg",
    "text": KENALI_WAKTU_STORY,
    "helpContinuation": KENALI_WAKTU_MISSION,
    "dialogue": KENALI_WAKTU_GREETING
  },
  "iCanStatement": "Saya boleh menyatakan pagi, tengah hari, petang dan malam serta menyusun peristiwa dalam sehari.",
  "cpa": {
    "concrete": {
      "title": "Perhatikan waktu dalam cerita Suku",
      "explanation": KW_DAY_TEXT+" "+KW_NIGHT_COMPARE+" "+KW_MIDNIGHT_TEXT+" Dalam cerita ini, Suku bangun tidur pada waktu pagi. Matahari tinggi ketika Suku dan Kawan Ketam makan tengah hari. Matahari hampir terbenam pada waktu petang. Pada waktu malam, Suku melihat bintang.",
      "custom_image_url": "/kenali-waktu/urutan.svg"
    },
    "pictorial": {
      "title": "Susun waktu dalam sehari",
      "explanation": "Pagi → Tengah hari → Petang → Malam. Nombor di bawah gambar menunjukkan urutannya.",
      "custom_image_url": "/kenali-waktu/urutan.svg"
    },
    "abstract": {
      "title": "Apa berlaku dahulu? Apa berlaku selepas itu?",
      "explanation": "Pagi datang dahulu dalam jadual ini. Selepas pagi ialah tengah hari. Selepas tengah hari ialah petang. Selepas petang ialah malam.",
      "key_term": "Urutan",
      "key_definition": "Susunan peristiwa daripada yang berlaku dahulu kepada yang berlaku kemudian."
    }
  },
  "workedExample": {
    "problem": "Suku bangun tidur. Kemudian, Suku makan bersama Kawan Ketam. Yang manakah berlaku dahulu?",
    "steps": [
      "Cari gambar Suku bangun tidur. Dalam cerita ini, Suku bangun pada waktu pagi.",
      "Cari gambar Suku dan Kawan Ketam makan. Dalam cerita ini, mereka makan pada waktu tengah hari.",
      "Pagi dahulu. Tengah hari selepas pagi."
    ],
    "commonMistake": "Menyangka sesuatu aktiviti mesti berlaku pada waktu yang sama setiap hari.",
    "correctReasoning": "Gunakan petunjuk dalam gambar dan cerita. Rutin setiap keluarga boleh berbeza."
  },
  "practice": {
    "widget_type": "drag_and_drop",
    "instruction": "Sentuh satu kad gambar. Kemudian sentuh petak waktu yang sepadan. Susun semua kad jadual Suku dari pagi hingga malam.",
    "seed_data": {
      "target_style": "schedule",
      "items": [
        {
          "id": "petang",
          "label": "Suku lihat matahari hampir terbenam",
          "category": "petang",
          "image_url": "/kenali-waktu/petang.svg"
        },
        {
          "id": "pagi",
          "label": "Suku bangun tidur",
          "category": "pagi",
          "image_url": "/kenali-waktu/pagi.svg"
        },
        {
          "id": "malam",
          "label": "Suku lihat bintang",
          "category": "malam",
          "image_url": "/kenali-waktu/malam.svg"
        },
        {
          "id": "tengah-hari",
          "label": "Suku makan bersama Kawan Ketam",
          "category": "tengah-hari",
          "image_url": "/kenali-waktu/tengah-hari.svg"
        }
      ],
      "targets": [
        {
          "category": "pagi",
          "title": "1. Pagi"
        },
        {
          "category": "tengah-hari",
          "title": "2. Tengah hari"
        },
        {
          "category": "petang",
          "title": "3. Petang"
        },
        {
          "category": "malam",
          "title": "4. Malam"
        }
      ]
    }
  },
  "questions": [
    {
      "stem": "Suku baru bangun tidur. Cahaya matahari mula masuk melalui tingkap. Apakah waktunya dalam cerita ini?",
      "options": [
        "Pagi",
        "Tengah hari",
        "Petang",
        "Malam"
      ],
      "correct_index": 0,
      "explanation": "Dalam cerita ini, Suku bangun tidur pada waktu pagi.",
      "custom_image_url": "/kenali-waktu/pagi.svg",
      "round": "core",
      "tp_level": "TP1",
      "misconception_tag": "waktu_dalam_sehari"
    },
    {
      "stem": "Matahari tinggi. Suku sedang makan bersama Kawan Ketam. Apakah waktunya dalam cerita ini?",
      "options": [
        "Pagi",
        "Tengah hari",
        "Petang",
        "Malam"
      ],
      "correct_index": 1,
      "explanation": "Mereka makan bersama pada waktu tengah hari.",
      "custom_image_url": "/kenali-waktu/tengah-hari.svg",
      "round": "core",
      "tp_level": "TP1",
      "misconception_tag": "waktu_dalam_sehari"
    },
    {
      "stem": "Matahari hampir terbenam. Apakah waktunya?",
      "options": [
        "Pagi",
        "Tengah hari",
        "Petang",
        "Malam"
      ],
      "correct_index": 2,
      "explanation": "Dalam cerita Suku, matahari hampir terbenam pada waktu petang.",
      "custom_image_url": "/kenali-waktu/petang.svg",
      "round": "core",
      "tp_level": "TP1",
      "misconception_tag": "waktu_dalam_sehari"
    },
    {
      "stem": "Langit gelap dan Suku nampak bintang. Apakah waktunya?",
      "options": [
        "Pagi",
        "Tengah hari",
        "Petang",
        "Malam"
      ],
      "correct_index": 3,
      "explanation": "Suku melihat bintang pada waktu malam.",
      "custom_image_url": "/kenali-waktu/malam.svg",
      "round": "core",
      "tp_level": "TP1",
      "misconception_tag": "waktu_dalam_sehari"
    },
    {
      "stem": "Dalam jadual Suku, waktu apakah selepas tengah hari?",
      "options": [
        "Malam",
        "Petang",
        "Pagi",
        "Tengah hari"
      ],
      "correct_index": 1,
      "explanation": "Selepas tengah hari ialah petang.",
      "round": "core",
      "tp_level": "TP2",
      "misconception_tag": "urutan_peristiwa"
    },
    {
      "stem": "Pilih dua waktu yang berlaku ketika masih siang dalam cerita Suku.",
      "options": [
        "Pagi dan tengah hari",
        "Petang dan malam",
        "Tengah hari dan malam",
        "Malam dan tengah malam"
      ],
      "correct_index": 0,
      "explanation": "Pagi dan tengah hari ialah waktu siang.",
      "round": "practice",
      "tp_level": "TP2",
      "misconception_tag": "siang_dan_malam"
    },
    {
      "stem": "Jadual Suku: pagi, ___, petang, malam. Apakah yang hilang?",
      "options": [
        "Petang",
        "Pagi",
        "Malam",
        "Tengah hari"
      ],
      "correct_index": 3,
      "explanation": "Tengah hari berada antara pagi dan petang.",
      "round": "practice",
      "tp_level": "TP2",
      "misconception_tag": "urutan_peristiwa"
    },
    {
      "stem": "Suku bangun tidur dan, selepas itu, melihat bintang. Yang manakah berlaku dahulu?",
      "options": [
        "Melihat bintang",
        "Kedua-duanya serentak",
        "Bangun tidur",
        "Tidak dapat ditentukan"
      ],
      "correct_index": 2,
      "explanation": "Suku bangun tidur pada waktu pagi, sebelum melihat bintang pada waktu malam.",
      "round": "practice",
      "tp_level": "TP2",
      "misconception_tag": "urutan_peristiwa"
    },
    {
      "stem": "Tengah malam sebahagian daripada waktu apa?",
      "options": [
        "Pagi",
        "Malam",
        "Tengah hari",
        "Petang"
      ],
      "correct_index": 1,
      "explanation": "Tengah malam sebahagian daripada waktu malam.",
      "round": "practice",
      "tp_level": "TP2",
      "misconception_tag": "tengah_malam"
    },
    {
      "stem": "Urutan waktu dalam sehari yang manakah betul?",
      "options": [
        "Pagi, petang, tengah hari, malam",
        "Malam, pagi, petang, tengah hari",
        "Pagi, tengah hari, petang, malam",
        "Tengah hari, pagi, malam, petang"
      ],
      "correct_index": 2,
      "explanation": "Kita mula pada pagi, kemudian tengah hari, petang dan malam.",
      "round": "practice",
      "tp_level": "TP2",
      "misconception_tag": "urutan_peristiwa"
    }
  ],
  "takeaway": {
    "summaryPoints": [
      "Pagi → Tengah hari → Petang → Malam",
      "Dalam cerita ini, Suku makan bersama Kawan Ketam pada waktu tengah hari.",
      "Lihat petunjuk dalam gambar dan cerita. Rutin setiap orang boleh berbeza."
    ],
    "memoryTip": "Pagi, tengah hari, petang, malam.",
    "flashcards": [
      {
        "term": "Pagi",
        "definition": "Suku bangun tidur."
      },
      {
        "term": "Tengah hari",
        "definition": "Suku makan bersama Kawan Ketam."
      },
      {
        "term": "Petang",
        "definition": "Suku melihat matahari hampir terbenam."
      },
      {
        "term": "Malam",
        "definition": "Suku mendongak melihat bintang."
      }
    ]
  },
  "badgeName": "Penyusun Jadual Suku",
  "celebrationMessage": "Syabas! Jadual Suku sudah tersusun dari pagi hingga malam. Terima kasih kerana membantu Suku dan Kawan Ketam!"
};
