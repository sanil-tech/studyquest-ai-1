import React, { useId } from "react";

export default function NumberNeighborsRecall({ revealed }) {
  const id = useId();
  const grass = id + "-grass";
  const wood = id + "-wood";
  const mainWood = id + "-main-wood";
  return (
    <figure className="mx-auto max-w-lg overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50">
      <svg viewBox="0 0 360 154" role="img" aria-labelledby={id} className="block h-auto w-full">
        <title id={id}>{revealed ? "Papan 29 di sebelah kiri papan 30." : "Papan kosong di sebelah kiri papan 30."}</title>
        <defs>
          <linearGradient id={grass} x2="0" y2="1"><stop stopColor="#edf9e6"/><stop offset="1" stopColor="#b1d49a"/></linearGradient>
          <linearGradient id={wood} x2="0" y2="1"><stop stopColor="#fff2d4"/><stop offset="1" stopColor={revealed ? "#f8ce85" : "#edcf9d"}/></linearGradient>
          <linearGradient id={mainWood} x2="0" y2="1"><stop stopColor="#207763"/><stop offset="1" stopColor="#104c40"/></linearGradient>
        </defs>
        <rect width="360" height="154" fill={`url(#${grass})`}/>
        <path d="M0 106Q54 72 117 99T235 93Q302 71 360 98V154H0Z" fill="#aacd8e"/>
        <path d="M0 130q150-29 360-4v28H0Z" fill="#efd6a2"/>
        <ellipse cx="93" cy="133" rx="38" ry="7" fill="#674f27" opacity=".19"/>
        <ellipse cx="267" cy="133" rx="44" ry="7" fill="#674f27" opacity=".2"/>
        <path d="M88 79h10v53H88zM262 72h10v60h-10z" fill="#9c663d" stroke="#744e2d" strokeWidth="2"/>
        <rect x="34" y="30" width="118" height="65" rx="11" fill="#6c5731" opacity=".17" transform="translate(2 4)"/>
        <rect x="34" y="30" width="118" height="65" rx="11" fill={`url(#${wood})`} stroke={revealed ? "#25715c" : "#805630"} strokeWidth={revealed ? 3.5 : 2.5}/>
        <path d="M45 43q27 9 57 1m-56 36q41-8 98-1" stroke="#a66f3e" strokeWidth="1.5" opacity=".2" fill="none"/>
        <rect x="201" y="23" width="132" height="74" rx="12" fill="#294c37" opacity=".22" transform="translate(2 4)"/>
        <rect x="201" y="23" width="132" height="74" rx="12" fill={`url(#${mainWood})`} stroke="#174b3e" strokeWidth="2.5"/>
        <path d="M210 34h112m-112 51q45-5 112-1" stroke="#aaddba" strokeWidth="1.5" opacity=".25" fill="none"/>
        <path d="M165 63h25m-9-9 9 9-9 9" stroke="#345844" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        <text x="93" y="76" textAnchor="middle" fontWeight="800" fontSize="40" fill="#392911">{revealed ? 29 : "?"}</text>
        <text x="267" y="76" textAnchor="middle" fontWeight="900" fontSize="45" fill="#fffbed">30</text>
      </svg>
    </figure>
  );
}
