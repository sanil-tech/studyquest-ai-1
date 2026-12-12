// Semakan draf Studio: fokus waktu dalam sehari dan urutan peristiwa; tiada audio atau penerbitan.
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
    "imageUrl": "/kenali-waktu/misi.svg",
    "text": "Di tepi pantai, Suku terjumpa empat kad jadualnya yang bercampur. Suku berjanji hendak makan tengah hari bersama Kawan Ketam.",
    "helpContinuation": "Bantu Suku susun empat kad dari pagi hingga malam. Bilakah mereka akan makan bersama?",
    "dialogue": "Hai, apa khabar? Jom bantu Suku susun jadualnya!"
  },
  "iCanStatement": "Saya boleh menyatakan pagi, tengah hari, petang dan malam serta menyusun peristiwa dalam sehari.",
  "cpa": {
    "concrete": {
      "title": "Perhatikan waktu dalam cerita Suku",
      "explanation": "Dalam cerita ini, Suku melihat matahari terbit pada waktu pagi. Matahari tinggi ketika mereka makan tengah hari. Matahari hampir terbenam pada waktu petang. Pada waktu malam, langit gelap dan Suku melihat bintang.",
      "custom_image_url": "/kenali-waktu/urutan.svg"
    },
    "pictorial": {
      "title": "Susun waktu dalam sehari",
      "explanation": "Pagi → Tengah hari → Petang → Malam. Anak panah menunjukkan waktu yang datang seterusnya.",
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
    "problem": "Suku lihat matahari terbit. Kemudian Suku makan bersama Kawan Ketam. Yang mana berlaku dahulu?",
    "steps": [
      "Cari gambar matahari terbit. Ia berlaku pada waktu pagi.",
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
          "label": "Suku lihat matahari terbit",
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
      "stem": "Matahari baru terbit. Apakah waktunya?",
      "options": [
        "Pagi",
        "Tengah hari",
        "Petang",
        "Malam"
      ],
      "correct_index": 0,
      "explanation": "Matahari baru terbit pada waktu pagi.",
      "custom_image_url": "/kenali-waktu/pagi.svg",
      "round": "core",
      "tp_level": "TP1",
      "misconception_tag": "waktu_dalam_sehari"
    },
    {
      "stem": "Matahari tinggi. Suku hendak makan bersama Kawan Ketam. Apakah waktunya dalam cerita ini?",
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
      "stem": "Antara pagi dengan petang, waktu manakah dahulu?",
      "options": [
        "Petang",
        "Pagi",
        "Malam",
        "Tengah hari"
      ],
      "correct_index": 1,
      "explanation": "Pagi datang sebelum petang.",
      "round": "practice",
      "tp_level": "TP2",
      "misconception_tag": "urutan_peristiwa"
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
      "stem": "Suku melihat matahari terbit dan kemudian melihat bintang. Yang manakah berlaku dahulu?",
      "options": [
        "Melihat bintang",
        "Kedua-duanya serentak",
        "Melihat matahari terbit",
        "Tidak dapat ditentukan"
      ],
      "correct_index": 2,
      "explanation": "Dalam cerita ini, Suku melihat matahari terbit pada waktu pagi, sebelum melihat bintang pada waktu malam.",
      "round": "practice",
      "tp_level": "TP2",
      "misconception_tag": "urutan_peristiwa"
    },
    {
      "stem": "Kad malam datang selepas kad petang. Kad manakah betul-betul sebelum kad malam?",
      "options": [
        "Petang",
        "Pagi",
        "Tengah hari",
        "Malam"
      ],
      "correct_index": 0,
      "explanation": "Dalam jadual ini, petang tepat sebelum malam.",
      "round": "practice",
      "tp_level": "TP2",
      "misconception_tag": "urutan_peristiwa"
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
        "definition": "Dalam cerita ini, Suku melihat matahari terbit."
      },
      {
        "term": "Tengah hari",
        "definition": "Dalam cerita ini, Suku makan bersama Kawan Ketam."
      },
      {
        "term": "Petang",
        "definition": "Dalam cerita ini, matahari hampir terbenam."
      },
      {
        "term": "Malam",
        "definition": "Dalam cerita ini, Suku melihat bintang."
      }
    ]
  },
  "badgeName": "Penyusun Jadual Suku",
  "celebrationMessage": "Syabas! Jadual Suku sudah tersusun dari pagi hingga malam. Terima kasih kerana membantu Suku dan Kawan Ketam!"
};
