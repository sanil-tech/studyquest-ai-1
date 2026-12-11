import React from "react";
import toast from "@/assets/images/pecahan-babak-roti-bakar.webp";
import kuih from "@/assets/images/pecahan-babak-kuih-seri-muka.webp";
import banner from "@/assets/images/pecahan-babak-sepanduk.webp";
import "./pecahanMissionCards.css";

const scenes = {
  "satu-perdua": { image:toast, layout:"stack", tone:"gold", values:[[1,2]], label:"Satu perdua", hint:"Kongsi roti sama rata." },
  "satu-perempat": { image:kuih, layout:"pair", tone:"mint", values:[[1,4]], label:"Satu perempat", hint:"Bahagi kuih kepada empat." },
  "dua-tiga-perempat": { image:banner, layout:"pair", tone:"violet", values:[[2,4],[3,4]], label:"Dua perempat dan tiga perempat", hint:"Warnakan sepanduk bersama Suku." },
};

export default function PecahanMissionCards({missions,statusById={},onOpen,onReview,onBonus}) {
  const lookup=id=>statusById?.[id];
  const completed=missions.filter(m=>lookup(m.id)?.completed===true).length;
  return (
    <section className="pm-missions" aria-labelledby="pm-missions-title">
      <div className="pm-missions-heading">
        <div><p className="pm-missions-kicker">Jejak Suku</p><h2 id="pm-missions-title">Pilih misi</h2></div>
        <span className="pm-missions-count" aria-label={completed+" daripada "+missions.length+" misi selesai"}>{completed}/{missions.length} selesai</span>
      </div>
      <ol className="pm-mission-grid">
        {missions.map((mission,i)=>{
          const scene=scenes[mission.id];
          if(!scene)return null;
          const status=lookup(mission.id);
          const done=status?.completed===true, resume=!done&&Boolean(status?.checkpoint);
          const action=done&&onReview?onReview:onOpen;
          const verb=done&&onReview?"Ulang kaji":resume?"Sambung misi":"Mula misi";
          return <li key={mission.id} className="pm-mission-card" data-tone={scene.tone}>
            <div className="pm-mission-art" data-layout={scene.layout}>
              <div className="pm-mission-frame"><img src={scene.image} alt="" width={scene.layout==="stack"?960:1600} height={scene.layout==="stack"?960:800} /></div>
              <span className="pm-mission-index">Misi {i+1}</span>
              <span className="pm-mission-medallion" aria-label={scene.label} role="img">
                {scene.values.map(([a,b])=><span aria-hidden="true" key={a} className="pm-mission-fraction"><b>{a}</b><b>{b}</b></span>)}
              </span>
            </div>
            <div className="pm-mission-content">
              <div className="pm-mission-status" data-state={done?"done":resume?"resume":"new"}>
                <i aria-hidden="true">{done?"✓":""}</i>{done?"Selesai":resume?"Sedang belajar":"Belum mula"}
              </div>
              <h3>{mission.title}</h3>
              <p>{scene.hint}</p>
              <div className="pm-mission-actions">
                {action&&<button className="pm-mission-primary" type="button" aria-label={verb+": "+mission.title} onClick={()=>action(mission.id)}>
                  {verb}<i aria-hidden="true" />
                </button>}
                {done&&status?.bonusClaimed===false&&onBonus&&<button type="button" className="pm-mission-bonus" aria-label={"Cuba bonus: "+mission.title} onClick={()=>onBonus(mission.id)}>Cuba bonus</button>}
              </div>
            </div>
          </li>;
        })}
      </ol>
    </section>
  );
}
