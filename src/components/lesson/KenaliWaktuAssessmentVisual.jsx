import React from "react";
import transfer from "@/data/kssr/kenaliWaktuTransferCore.json";

function Scene({tile}){
 if(!Number.isInteger(tile)||tile<0||tile>=transfer.tiles.length)return null;
 if(tile===4||tile===5){
  const {image,width,panelHeight}=transfer.directionPair;
  return <div role="img" aria-label={transfer.tiles[tile]}
   className="w-full rounded-xl border border-emerald-900/30 bg-no-repeat"
   style={{aspectRatio:width+"/"+panelHeight,backgroundImage:'url("'+image+'")',
    backgroundSize:"100% 200%",backgroundPosition:tile===4?"center top":"center bottom"}}/>;
 }
 return <div role="img" aria-label={transfer.tiles[tile]}
  className="aspect-[3/2] w-full rounded-xl border border-emerald-900/30 bg-no-repeat"
  style={{backgroundImage:`url("${transfer.image}")`,backgroundSize:"200% 300%",
   backgroundPosition:`${(tile%2)*100}% ${Math.floor(tile/2)*50}%`}}/>;
}

export default function KenaliWaktuAssessmentVisual({tiles}){
 if(!Array.isArray(tiles))return null;
 if(tiles.length===1)return <div className="mx-auto w-full max-w-xl"><Scene tile={tiles[0]}/></div>;
 if(tiles.length!==2)return null;
 return <div role="group" aria-label="Bandingkan gambar A dan B" className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-2 sm:gap-4">
  {tiles.map((tile,i)=><figure className="m-0 min-w-0" key={tile}>
   <Scene tile={tile}/><figcaption className="mt-1 text-center font-bold">Gambar {i===0?"A":"B"}</figcaption>
  </figure>)}
 </div>;
}
