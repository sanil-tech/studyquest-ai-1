import { KP2027_KENALI_ROUTE, KSSR_KENALI_TEN_ID } from "@/lib/kp2027KenaliRoute.mjs";
import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Box, Clock3, Compass, Ruler, Sparkles } from "lucide-react";
import SukatanStoryHero,{SUKATAN_STORY} from "@/components/lesson/SukatanStoryHero";
import { BENTUK_APPROVED_COVER, islandMissionAction, islandMissionStops } from "@/lib/adventureIslandMaps.mjs";
import { ISLAND_SECRETS } from "@/data/islandSecrets.mjs";
import { ADD_SUB_STORY_MEDIA } from "@/data/kssr/tambahTolakCeritaMedia.mjs";
import { ADD_SUB_STORIES } from "@/data/kssr/tambahTolakCeritaTahun1.mjs";
import { NUMBER_BOOK_ART } from "@/data/numberBookArt.mjs";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import rambutan from "@/assets/images/story_t1_kebun_rambutan_1796045542756.jpg";
import guli from "@/assets/images/story_guli_bakul_bilik_1796077480061.jpg";
import zero from "@/assets/images/kenali-sifar-storybook.webp";
import write from "@/assets/images/tulis-0-10-papan-siap.webp";
import twenty from "@/assets/images/kenali-11-20-storybook.webp";
import writeTwenty from "@/assets/images/tulis-11-20-storybook.webp";
import hundred from "@/assets/images/kenali-21-100-bekalan-benih.webp";
import twoBaskets from "@/assets/images/dua-bakul-suku.webp";
import pulauGaya from "@/assets/images/pulau-nombor-gaya.webp";
import pulauManukan from "@/assets/images/pulau-operasi-manukan.webp";
import pulauMamutik from "@/assets/images/pulau-pecahan-mamutik.webp";
import { JAM_STORY_ART } from "@/data/kssr/kenaliJamDraft.mjs";
import pulauSulug from "@/assets/images/pulau-masa-sulug.webp";
import pulauSapi from "@/assets/images/pulau-wang-sapi.webp";
import pulauSukatan from "@/assets/images/pulau-sukatan-peta.jpg";
import "@/components/pecahanMissionCards.css";
import "./adventureIslands.css";

const NUMBER_ART = [
  [rambutan,"Bandingkan dua bakul rambutan.","8 · 5"],
  [guli,"Bilang guli satu demi satu.","1–10"],
  [zero,"Cari bakul yang kosong.","0"],
  [write,"Tulis nombor pada label.","0–10"],
  [NUMBER_BOOK_ART.combine,"Gabungkan dua kumpulan.","Gabung"],
  [twenty,"Bilang guli hingga dua puluh.","11–20"],
  [writeTwenty,"Tulis nombor dan nama nombor.","11–20"],
  [hundred,"Bilang bekalan benih Suku.","21–100"],
  [NUMBER_BOOK_ART.place,"Kenal rumah puluh dan sa.","Puluh · sa"],
  [twoBaskets,"Cari nombor yang lebih atau kurang.","< >"],
  [NUMBER_BOOK_ART.order,"Cari nombor di sepanjang laluan.","Susun"],
  [NUMBER_BOOK_ART.pattern,"Sambung pola pada papan tanda.","Pola"],
  [NUMBER_BOOK_ART.estimate,"Teka lebih kurang berapa banyak.","Anggar"],
  ["https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/f6ffe2882b6785cb940a296818168b25_kenali-bundar-haris-suku-dua-stesen.png","Bantu Haris pilih stesen terdekat.","Bundar"],
];

const TIME_ART = {
  "kenali-waktu": ["/kenali-waktu/misi-suku-v2.svg","Kenal pagi, tengah hari, petang dan malam."],
  "kenali-jam": [JAM_STORY_ART.opening.url,"Kenal dua jarum dan teroka muka jam."],
  "sebut-tulis-waktu": [pulauSulug,"Sebut dan tulis waktu pada jam."],
  "hari-minggu-bulan": [pulauSulug,"Susun hari, minggu dan bulan."],
  "selesaikan-masa": [pulauSulug,"Gunakan masa dan waktu dalam cerita."],
};
const CLOCK_MARK=<Clock3 size={20} aria-hidden="true"/>;
const GROUPS = {
  bentuk: [[1,"Jejak Bentuk 3D"]],
  sukatan: [[2,"Jejak Panjang"],[4,"Jejak Jisim"],[7,"Jejak Isi Padu Cecair"]],
  time: [[2,"Jejak Waktu"],[5,"Pengembaraan Masa"]],
  number: [[5,"Jejak Nombor"],[10,"Jambatan Nombor"],[14,"Puncak Nombor"]],
  "add-sub": [[4,"Jejak Tambah"],[8,"Jejak Tolak"],[12,"Cabaran Suku"]],
};
const TONES = ["gold","mint","violet"];
// Original aerial island illustrations inspired by Sabah, not maps or site photos.
const ISLANDS = [
  ["Pulau Nombor","Nombor hingga 100",pulauGaya,"0–100","number"],
  ["Pulau Tambah dan Tolak","Tambah dan Tolak (Asas)",pulauManukan,"+ −","add-sub"],
  ["Pulau Pecahan","Pecahan",pulauMamutik,"½","fraction"],
  ["Pulau Wang","Wang",pulauSapi,"RM","money"],
  ["Pulau Masa dan Waktu","Masa dan Waktu",pulauSulug,CLOCK_MARK,"time"],
  ["Pulau Sukatan","Panjang, Jisim dan Isi Padu Cecair",pulauSukatan,<Ruler size={20} aria-hidden="true"/>,"sukatan"],
  ["Pulau Bentuk","Bentuk",BENTUK_APPROVED_COVER,<Box size={20} aria-hidden="true"/>,"bentuk"],
];
const chapterInfo = chapter => ISLANDS.find(row=>row[4]===chapter)||ISLANDS[0];

export function AdventureIslandPicker({links}) {
  const dialog=React.useRef(null);
  const opener=React.useRef(null);
  const [secret,setSecret]=React.useState(null);
  function openSecret(key,event) {
    opener.current=event.currentTarget;
    setSecret(ISLAND_SECRETS[key]);
  }
  React.useEffect(()=>{
    if(secret&&dialog.current&&!dialog.current.open)dialog.current.showModal();
  },[secret]);
  return <section className="ai-picker" aria-labelledby="ai-picker-title">
    <div className="ai-picker-heading">
      <p>Matematik · Tahun 1</p>
      <h1 id="ai-picker-title">Peta Pengembaraan</h1>
      <div>Pilih pulau untuk mula mengembara bersama Suku.</div>
      <img src={sukuPortrait} alt="" width="96" height="96" />
    </div>
    <ul className="ai-island-grid">
      {ISLANDS.map(([name,title,art,mark,key],i)=>links[key]&&<li key={key} data-island={key}>
        <div className="ai-island-card">
        <Link to={links[key]} className="ai-island-link" aria-label={`${name}, Bab ${i+1}: ${title}`}>
          <div className="ai-island-sea" aria-hidden="true">
            <img src={art} alt="" width="960" height="529" loading="eager" decoding="async" />
            <span className="ai-island-mark">{mark}</span>
          </div>
          <div className="ai-island-caption">
            <span>Bab {i+1}</span>
            <h2>{name}</h2>
            <p>{title}</p>
            <strong>Teroka pulau <ArrowRight size={16} aria-hidden="true"/></strong>
          </div>
        </Link>
        {ISLAND_SECRETS[key]&&<button type="button" className="ai-secret-trigger" aria-haspopup="dialog" aria-label={`Rahsia ${ISLAND_SECRETS[key].name}`} onClick={event=>openSecret(key,event)}>
          <Sparkles aria-hidden="true" size={15}/> Rahsia
        </button>}
        </div>
      </li>)}
    </ul>
    <dialog className="ai-secret-dialog" ref={dialog} aria-labelledby="ai-secret-title"
      onClose={()=>{setSecret(null);opener.current?.focus();}}>
      {secret&&<>
        <p className="ai-secret-kicker"><Sparkles aria-hidden="true" size={18}/> Rahsia Suku</p>
        <h2 id="ai-secret-title">{secret.name}, Sabah</h2>
        <p>{secret.fact}</p>
        <small>{secret.artNote ?? "Ilustrasi 3D diilhamkan oleh pulau ini."}</small>
        <form method="dialog"><button type="submit" autoFocus>Tutup</button></form>
      </>}
    </dialog>
  </section>;
}

function MissionPicture({src}) {
  const [failed,setFailed]=React.useState(false);
  return <img className="ai-mission-img" src={failed?sukuPortrait:src} alt="" loading="eager"
    decoding="async" onError={()=>setFailed(true)} />;
}

export default function NumberAdventureTrail({lessons,subjectId,topicId,statusForLesson,chapter="number",mapTo,previewDestination,showKp2027Kenali=false}) {
  const addSub=chapter==="add-sub", time=chapter==="time", sukatan=chapter==="sukatan", bentuk=chapter==="bentuk";
  const [island,title]=chapterInfo(chapter);
  const showPilot=showKp2027Kenali && chapter==="number";
  const stops=islandMissionStops(lessons,chapter,topicId).filter(s=>!showPilot || s.lesson.id!==KSSR_KENALI_TEN_ID).map(s=>({...s,status:statusForLesson(s.lesson)}));
  const complete=stops.filter(s=>s.status==="completed").length;
  const loading=stops.length>0&&stops.every(s=>s.status==null||s.status==="loading"||s.status==="unknown");
  return <div className="ai-chapter" data-chapter={chapter}>
    <div className="ai-topbar">
      <Link to={mapTo||`/study/${subjectId}`}><ArrowLeft size={18} aria-hidden="true"/> Peta Pengembaraan</Link>
      <span>Bab {bentuk?7:sukatan?6:time?5:addSub?2:1} · Tahun 1</span>
    </div>
    <header className="ai-chapter-hero">
      <div><p><Compass size={17} aria-hidden="true"/>{island} · Matematik</p>
      <h1>{title}</h1>
      <div>{bentuk?"Teroka bentuk 3D di Pondok Bentuk bersama Suku.":sukatan?"Mari ukur, timbang dan sukat bersama Suku.":time?"Ikut Suku kenal waktu dalam sehari dan teroka muka jam.":addSub?"Bantu Suku cari jumlah dan baki.":"Ikut Suku kenal nombor dari 0 hingga 100."}</div></div>
      <img src={sukuPortrait} alt="Suku Penyu" width="104" height="104" />
    </header>
    <section className="pm-missions ai-missions" aria-labelledby="ai-missions-title">
      <div className="pm-missions-heading">
        <div><p className="pm-missions-kicker">Jejak Suku</p><h2 id="ai-missions-title">Pilih misi</h2></div>
        <span className="pm-missions-count" aria-live="polite">{loading?`${stops.length} misi`:`${complete}/${stops.length} selesai`}</span>
      </div>
      {showPilot&&<section aria-label="Matematik Tahun 1 KP2027" className="my-4 rounded-2xl border border-emerald-200 bg-white p-4">
        <p className="text-sm font-bold text-teal-800">Matematik Tahun 1 · KP2027</p>
        <h3 className="text-xl font-extrabold">Kenali 1–9</h3>
        <p>Bantu Aina dan Adam kira guli bersama Suku.</p>
        <Link to={KP2027_KENALI_ROUTE} className="pm-mission-primary mt-3" aria-label="Mula Kenali 1–9">Mula <ArrowRight size={16} aria-hidden="true"/></Link>
      </section>}
      {GROUPS[chapter].map(([end,group],index)=>{
        const start=index===0?0:GROUPS[chapter][index-1][0];
        const segment=stops.filter(({stop})=>stop>start&&stop<=end);
        if(!segment.length)return null;
        return <section className="ai-mission-group" key={group} aria-labelledby={`ai-jejak-${index}`}>
          <h3 id={`ai-jejak-${index}`} data-tone={TONES[index]}>{group}</h3>
          <ol className="pm-mission-grid" start={start+1}>
            {segment.map(({lesson,stop,name,mission,status})=>{
              const [art,hint,mark] = bentuk?[BENTUK_APPROVED_COVER,"Padankan objek dengan nama bentuknya.",<Box size={18} aria-hidden="true"/>]:sukatan?[null,SUKATAN_STORY[mission]?.opening,<Ruler size={18} aria-hidden="true"/>]:time?[...TIME_ART[mission],CLOCK_MARK]:addSub
                ? [ADD_SUB_STORY_MEDIA[mission].opening,ADD_SUB_STORIES[mission].title,index===0?"+":index===1?"−":"+ −"]
                : NUMBER_ART[stop-1];
              const action=islandMissionAction(subjectId,topicId,lesson.id,status,chapter);
              return <li key={lesson.id} value={stop} className="pm-mission-card" data-tone={TONES[(stop-1)%TONES.length]}>
                <div className="pm-mission-art">
                  {sukatan?<div className="pointer-events-none" aria-hidden="true"><SukatanStoryHero kind={mission}/></div>:<MissionPicture src={art}/>}
                  <span className="pm-mission-index">Misi {stop}</span>
                  <span className="pm-mission-medallion" aria-hidden="true">{mark}</span>
                </div>
                <div className="pm-mission-content">
                  <div className="pm-mission-status" data-state={action.state}><i aria-hidden="true">{action.state==="done"?"✓":""}</i>{action.label}</div>
                  <h4>{name}</h4><p>{hint}</p>
                  <div className="pm-mission-actions">
                    <Link className="pm-mission-primary" to={previewDestination?.({lesson,name,mission})||action.to} aria-label={action.verb+": "+name}>{action.verb}<ArrowRight size={16} aria-hidden="true"/></Link>
                  </div>
                </div>
              </li>;
            })}
          </ol>
        </section>;
      })}
    </section>
  </div>;
}
