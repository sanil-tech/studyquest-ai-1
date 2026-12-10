import React from "react";

export default function PatternNumberLine({ values, showSteps = true }) {
  if (!Array.isArray(values) || values.length < 2 || !values.every(Number.isInteger)) return null;
  const first = values[0];
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) return null;
  const delta = values[1] - first;
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const stops = new Set(values);
  const x = n => 30 + (n - min) * 320 / (max - min);
  const signed = (delta < 0 ? "−" : "+") + Math.abs(delta);
  const direction = delta < 0 ? "Turun" : "Naik";
  const description = "Garis nombor. Mula di " + first + ". Singgah di " + values.slice(1).join(", ") + "." + (showSteps ? " " + direction + " " + Math.abs(delta) + " langkah setiap kali." : "");
  return (
    <figure className="mx-auto w-full max-w-lg rounded-2xl border border-sky-200 bg-sky-50 p-2 sm:p-3">
      <svg viewBox="0 0 380 112" role="img" aria-label={description} className="block h-auto w-full">
        <path d="M20 76H358m-6-4 6 4-6 4" stroke="#164e63" strokeWidth="2" fill="none" strokeLinejoin="round"/>
        {ticks.map(n => <line key={n} x1={x(n)} x2={x(n)} y1={stops.has(n) ? 69 : 72} y2={stops.has(n) ? 83 : 80}
          stroke={stops.has(n) ? "#164e63" : "#527687"} strokeWidth={stops.has(n) ? 2 : 1.5}/>)}
        {values.slice(1).map((end, index) => {
          const from = x(values[index]);
          const to = x(end);
          const middle = (from + to) / 2;
          const dir = to > from ? 1 : -1;
          const tip = to - dir * 3;
          return <g key={index} aria-hidden="true">
            <path d={`M${from} 70 Q${middle} 7 ${tip} 67`} fill="none" stroke="#0f766e" strokeWidth="2.5" strokeLinecap="round"/>
            <path d={`M${tip-dir*12} 61 L${tip} 67 L${tip-dir*2} 54`} fill="none" stroke="#0f766e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            {showSteps&&<text x={middle} y="27" textAnchor="middle" fill="#064e3b" fontWeight="800" fontSize="19">{signed}</text>}
          </g>;
        })}
        {showSteps&&ticks.length<=8&&ticks.filter(n=>!stops.has(n)).map(n=><text key={n} x={x(n)} y="103" fontSize="15" fill="#345761" textAnchor="middle">{n}</text>)}
        {values.map(n => <g key={n} aria-hidden="true">
          <circle cx={x(n)} cy="76" r={n===first?6:4.5} fill={n===first?"#a45400":"#0f766e"} stroke="white" strokeWidth="1.5"/>
          <text x={x(n)} y="104" fontSize="20" fontWeight="800" fill="#083344" textAnchor="middle">{n}</text>
        </g>)}
      </svg>
      <figcaption className="text-center text-sm font-semibold text-sky-950">Mula di {first}.{showSteps&&" "+direction+" "+Math.abs(delta)+" langkah setiap kali."}</figcaption>
    </figure>
  );
}
