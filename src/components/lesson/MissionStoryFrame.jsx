import React from "react";

export default function MissionStoryFrame({src,alt,width,height,children,className="",imageClassName=""}){
  if(!src&&!children)return null;
  return <figure data-mission-story="true" aria-label="Ilustrasi cerita Misi"
    className={"mx-auto w-full min-w-0 max-w-2xl overflow-hidden rounded-2xl border border-emerald-200 bg-[#FAF8EC] "+className}>
    {src?<img src={src} alt={alt} width={width} height={height} decoding="async"
      className={"block h-auto w-full object-contain "+imageClassName}/>:children}
  </figure>;
}
