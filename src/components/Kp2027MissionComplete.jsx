import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, RotateCcw } from "lucide-react";

const confettiColors = ["#f59e0b", "#22a899", "#2563eb", "#ec4899"];
const confettiPieces = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 11 + 5) % 98 + "%",
  animationDelay: i % 4 * 65 + "ms",
  backgroundColor: confettiColors[i % confettiColors.length],
  "--sq-confetti-drift": (i % 2 ? -1 : 1) * (10 + (i % 5) * 5) + "px",
  borderRadius: i % 3 ? "2px" : "50%",
}));

// CSS only: no reward effects or persistence. Parent mounts this only after completion;
// replaying Suku or toggling mute does not remount the celebration.
export function MissionComplete({ art, finishScript, onRestart, actionsLocked=false, returnActionRef, mapTo="/study?subject=math" }) {
  const practiceSummary = finishScript.replace(/^Syabas!\s*/u, "");
  return <div data-mission-complete className="space-y-4">
    <style>{`
      @keyframes sq-mission-enter {
        from { opacity: .86; transform: translateY(5px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes sq-mission-confetti {
        0% { opacity: 0; transform: translateY(0) rotate(0); }
        26% { opacity: .8; }
        100% { opacity: 0; transform: translate(var(--sq-confetti-drift), 85px) rotate(160deg); }
      }
      [data-sq-mission-confetti] { display: none; }
      @media (prefers-reduced-motion: no-preference) {
        [data-sq-mission-card] { animation: sq-mission-enter .42s ease-out both; }
        [data-sq-mission-confetti] { display: block; animation: sq-mission-confetti 1.25s ease-out both; }
      }
    `}</style>
    <div data-sq-mission-card className="relative isolate overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50 px-4 py-5 text-center sm:px-7 sm:py-7">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {confettiPieces.map((style, i) => <span key={i} data-sq-mission-confetti className="absolute top-2 h-2 w-1.5" style={style}/>)}
      </div>
      <div className="grid gap-4 sm:grid-cols-[128px_minmax(0,1fr)] sm:items-center sm:text-left">
        <img src={art.suku} alt="Suku Penyu" width={1024} height={1024} loading="eager" className="mx-auto aspect-square w-28 rounded-full object-cover shadow-md ring-4 ring-white sm:w-32"/>
        <div className="min-w-0 space-y-2">
          <h2 className="text-3xl font-extrabold leading-tight text-teal-950 sm:text-4xl">Syabas! Misi berjaya!</h2>
          <p className="text-lg font-medium leading-snug text-slate-900">{practiceSummary}</p>
          <p className="font-bold text-teal-900">Teruskan usaha kamu!</p>
        </div>
      </div>
      <figure className="mx-auto mt-5 w-full max-w-lg rounded-2xl border border-teal-200 bg-white p-2 sm:mt-6">
        <img src={art.story} alt="Aina dan Adam bermain guli bersama." width={1376} height={768} loading="eager" className="block w-full rounded-xl bg-teal-50"/>
        <figcaption className="px-1 pb-1 pt-2 text-base font-bold text-teal-950">Aina dan Adam sudah tahu bilangan guli!</figcaption>
      </figure>
    </div>
    <nav aria-label="Selepas misi" className="flex flex-wrap items-center justify-center gap-2">
      {actionsLocked ? <button type="button" disabled className="inline-flex min-h-12 max-w-full items-center justify-center rounded-xl bg-teal-900 px-4 py-3 text-center font-bold text-white opacity-60">Kembali ke peta</button> : <Link ref={returnActionRef} to={mapTo} className="inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-xl text-center bg-teal-800 px-4 py-3 font-bold text-white hover:bg-teal-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800">Kembali ke peta <ChevronRight aria-hidden="true" size={20}/></Link>}
      <button type="button" disabled={actionsLocked} onClick={onRestart} className="inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-xl text-center border border-teal-700 px-4 py-3 font-bold text-teal-950 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"><RotateCcw aria-hidden="true" size={18}/> Cuba semula</button>
    </nav>
    <aside aria-label="Nota tentang latihan" className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">Latihan ini tidak menyimpan markah atau ganjaran.</aside>
  </div>;
}
