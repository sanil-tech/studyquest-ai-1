import React from "react";
import {MoneyPhoto} from "@/components/lesson/MoneyPhotos";
import {WANG_MISSIONS} from "@/data/kssr/wangTahun1.mjs";
import suku from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import kenali from "@/assets/images/story_t4_kedai_buku_wang_1796045546674.jpg";
import nilai from "@/assets/images/nilai-wang-babak-pasang.webp";
import tukar from "@/assets/images/tukar-wang-babak-pasang.webp";
import catat from "@/assets/images/catat-wang-babak-pasang.webp";
import selesai from "@/assets/images/selesaikan-babak-pasang.webp";
import "./wangMissionMap.css";

const scenes={
 "kenali-wang":{art:kenali,tone:"gold",tag:"Kenal wang",hint:"Cari duit syiling dan wang kertas.",coin:"5 sen"},
 "nilai-wang":{art:nilai,pair:true,tone:"jade",tag:"Kira nilai",hint:"Kira jumlah wang untuk membeli barang.",coin:"20 sen"},
 "tukar-wang":{art:tukar,pair:true,tone:"purple",tag:"Tukar wang",hint:"Tukar wang tanpa mengubah nilainya.",coin:"10 sen"},
 "dapat-dan-catat-wang":{art:catat,pair:true,tone:"rose",tag:"Buku catatan",hint:"Catat wang yang kamu dapat, belanja dan simpan.",coin:"50 sen"},
 "selesaikan":{art:selesai,pair:true,tone:"ocean",tag:"Cabaran akhir",hint:"Kira harga dan cari baki wang.",coin:"20 sen"}
};

export function WangMapHero(){
 return <header className="wm-hero">
  <div className="wm-hero-content">
   <p className="wm-kicker">Bab 4 · Matematik Tahun 1</p>
   <h1>Peta Pengembaraan Wang</h1>
   <p>Ikut Suku ke kedai buku. Kenal wang, tukar syiling dan kira baki!</p>
  </div>
  <div className="wm-mascot"><img src={suku} alt="Suku Penyu" /></div>
 </header>;
}

export default function WangMissionMap({statuses={},onSelect}){
 const completed=WANG_MISSIONS.filter(m=>statuses[m.id]?.completed===true).length;
 return <section className="wm-map" aria-label="Pilih misi Wang">
  <div className="wm-map-heading">
   <div><p className="wm-kicker">Jejak Suku</p><h2>Pilih misi</h2></div>
   <div className="wm-count">
    <span>{completed} daripada {WANG_MISSIONS.length} misi selesai</span>
    <div className="wm-meter" aria-hidden="true">{WANG_MISSIONS.map((m,i)=><i key={m.id} data-done={i<completed?"true":"false"}/>)}</div>
   </div>
  </div>
  <ol className="wm-grid" role="list">
   {WANG_MISSIONS.map((mission,i)=>{
    const s=scenes[mission.id], status=statuses[mission.id];
    const done=status?.completed===true;
    const resume=!done&&Boolean(status?.checkpoint);
    const state=done?"done":resume?"resume":"new";
    const action=done?"Ulang kaji":resume?"Sambung misi":"Mulakan Pengembaraan";
    return <li key={mission.id} className="wm-card" data-tone={s.tone}>
     {/* Fetch every map illustration when the chapter opens, even inside a scrolled view. */}
     <div className="wm-art">
      <div className="wm-shot" data-pair={s.pair?"true":"false"} aria-hidden="true"><img src={s.art} alt="" loading="eager"
       width={s.pair?1800:1376} height={s.pair?600:768} /></div>
      <span className="wm-index"><b>{String(i+1).padStart(2,"0")}</b><span>Misi {i+1}</span></span>
      <div className="wm-coin" aria-hidden="true"><MoneyPhoto value={s.coin}/></div>
     </div>
     <div className="wm-content">
      <div className="wm-meta">
       <span className="wm-tag">{s.tag}</span>
       <span className="wm-state" data-state={state}><i aria-hidden="true">{done?"✓":""}</i>{done?"Selesai":resume?"Sedang belajar":"Belum mula"}</span>
      </div>
      <h3>{mission.title}</h3>
      <p>{s.hint}</p>
      <div className="wm-actions">
       <button type="button" className="wm-button" aria-label={action+": "+mission.title} onClick={()=>onSelect(mission.id)}>{action}<i aria-hidden="true"/></button>
       {done&&!status?.bonusClaimed&&<button type="button" className="wm-bonus" aria-label={"Cuba Bonus: "+mission.title} onClick={()=>onSelect(mission.id,"bonus")}>Cuba Bonus</button>}
      </div>
     </div>
    </li>;
   })}
  </ol>
 </section>;
}
