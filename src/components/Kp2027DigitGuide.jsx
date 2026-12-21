import React, {useEffect, useId, useRef, useState} from "react";
import {RotateCcw} from "lucide-react";
import {digitStrokeFrame, paperStrokes, planDigitStrokes} from "@/lib/kp2027PaperStrokes";

const digitViewport = "0 0 70 84";
// Two contiguous, separately drawn digit paths: 1 on the left, 0 on the right.
const tenStrokes=[
  paperStrokes[1][0],
  ["M69 16 C52 16 50 34 50 43 C50 56 55 66 69 66 C83 66 88 55 88 42 C88 30 83 16 69 16 Z",[69,16]]
];
const digitOrigin = "translate(5 2)";
const digitCanvas = "mx-auto block h-auto w-full max-w-[106px]";
const ink = {fill:"none", stroke:"#08665a", strokeWidth:3.7, strokeLinecap:"round"};

export function WritingGuidePanels({demonstration, example}) {
  return <div className="mt-2 grid grid-cols-2 gap-2" data-digit-panels>
    <div className="min-w-0 rounded-xl border border-amber-200 bg-white p-1.5" data-writing-panel="demonstration">
      <p className="text-center text-sm font-bold text-teal-950">Cara menulis</p>
      {demonstration}
    </div>
    <div className="min-w-0 rounded-xl border border-amber-200 bg-white p-1.5" data-writing-panel="example">
      <p className="text-center text-sm font-bold text-teal-950">Contoh angka</p>
      {example}
    </div>
  </div>;
}

export function DigitGuide({ n, word }) {
  const marker = useId().replaceAll(":", "");
  const lines = useRef([]);
  const pointer = useRef(null);
  const [run, replay] = useState(0);
  const [phase, setPhase] = useState({phase:"static", index:0});
  const strokes = n===10?tenStrokes:paperStrokes[n];
  const viewport = n===10?"0 0 102 84":digitViewport;
  const multi = strokes?.length > 1;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = lines.current.slice(0, strokes?.length ?? 0);
    const cursor = pointer.current;
    let request;
    const showStatic = () => {
      cancelAnimationFrame(request);
      elements.forEach(path => path?.removeAttribute("stroke-dasharray"));
      cursor?.setAttribute("visibility", "hidden");
      setPhase({phase:"static", index:0});
    };

    const change = () => {
      if (motion.matches) showStatic();
      else replay(value=>value+1);
    };
    const cleanup = () => {
      cancelAnimationFrame(request);
      motion.removeEventListener("change",change);
    };
    motion.addEventListener("change",change);
    if (motion.matches || !cursor || !elements.length || elements.some(path=>!path?.getTotalLength)) {
      showStatic();
      return cleanup;
    }

    const lengths = elements.map(path=>path.getTotalLength());
    const plan = planDigitStrokes(lengths);
    if (lengths.some(length=>!Number.isFinite(length)||length<=0)) {
      showStatic();
      return cleanup;
    }
    let previousPhase;
    let previousIndex;
    const start = performance.now();
    const tick = now => {
      const frame = digitStrokeFrame(plan, now-start);
      const drawing = frame.phase==="drawing";
      elements.forEach((path, index)=>{
        const length = lengths[index];
        if (index < frame.index) path.removeAttribute("stroke-dasharray");
        else {
          const travelled = drawing && index===frame.index ? length*frame.progress : 0;
          path.setAttribute("stroke-dasharray", travelled+" "+(length+1));
        }
      });
      if (drawing) {
        const point = elements[frame.index].getPointAtLength(lengths[frame.index]*frame.progress);
        cursor.setAttribute("cx", String(point.x));
        cursor.setAttribute("cy", String(point.y));
      }
      cursor.setAttribute("visibility", drawing?"visible":"hidden");
      if (frame.phase!==previousPhase || frame.index!==previousIndex) {
        previousPhase=frame.phase;
        previousIndex=frame.index;
        setPhase({phase:frame.phase,index:frame.index});
      }
      if (frame.phase!=="done") request=requestAnimationFrame(tick);
    };
    tick(start);
    return cleanup;
  },[n,run,strokes]);

  if (!strokes) return null;
  const direction = n===10?"Tulis 1 dahulu. Angkat pensel. Tulis 0 di kanannya.":multi ? "Mula di 1. Angkat pensel. Sambung di 2." : "Mula di titik jingga. Ikut anak panah.";
  const status = phase.phase==="lift" ? "Angkat pensel" : phase.phase==="drawing" ? (multi?"Strok "+(phase.index+1):"Ikut titik yang bergerak") : phase.phase==="done"?"Contoh tulisan lengkap":"Lihat arah tulisan";
  return <figure data-digit={n} data-stroke-phase={phase.phase} data-active-stroke={phase.index} className="mx-auto w-full max-w-sm rounded-2xl border border-amber-200 bg-amber-50 p-3 text-center">
    <figcaption className="break-words text-2xl font-extrabold text-teal-950">{n} · {word}</figcaption>
    <WritingGuidePanels demonstration={<svg viewBox={viewport} role="img" aria-label={"Cara menulis angka "+n+". "+direction} className={digitCanvas} data-digit-demo>
      <defs><marker id={marker} viewBox="0 0 9 9" refX="7" refY="4.5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#08665a"/></marker></defs>
      <g transform={digitOrigin}>
        {strokes.map(([d],i)=><path key={"jejak-"+i} d={d} fill="none" stroke="#849b91" strokeWidth="2" strokeDasharray="2 3"/>)}
        {strokes.map(([d],i)=><path ref={element=>{lines.current[i]=element}} key={"strok-"+i} d={d} {...ink}/>)}
        {strokes.map(([d,[x,y]],i)=><g key={"mula-"+i}>
          {n===8?<path d="M18 22 Q21 18 26 16.5" fill="none" stroke="#08665a" strokeWidth="2.8" markerEnd={"url(#"+marker+")"}/>:<path d={d} fill="none" stroke="transparent" strokeWidth="3.7" markerEnd={"url(#"+marker+")"}/>}
          <circle cx={x} cy={y} r="3" fill="#bd5706"/>
          {multi&&<text x={x+(i===0?-10:10)} y={y+(i===0?-5:2)} fontSize="9" fill="#102e2b" fontWeight="700" textAnchor="middle">{i+1}</text>}
        </g>)}
        <circle ref={pointer} r="3.7" fill="#153b79" stroke="white" strokeWidth="1" visibility="hidden"/>
      </g>
    </svg>} example={<svg viewBox={viewport} role="img" aria-label={"Contoh angka "+n+" siap ditulis"} className={digitCanvas} data-digit-example>
          <g transform={digitOrigin}>
            {strokes.map(([d],i)=><path key={"contoh-"+i} d={d} {...ink}/>)}
          </g>
        </svg>}/>
    <p className="mt-2 text-sm font-semibold">{direction}</p>
    <p className="min-h-6 text-sm font-bold text-teal-900">{status}</p>
    <button type="button" className="mt-1 inline-flex min-h-12 items-center gap-2 rounded-xl border border-teal-700 bg-white motion-reduce:hidden px-3 py-2 font-bold text-teal-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800" onClick={()=>replay(value=>value+1)}><RotateCcw size={18} aria-hidden="true"/> Tunjuk cara sekali lagi</button>
  </figure>;
}
