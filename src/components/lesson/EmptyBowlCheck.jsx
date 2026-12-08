import React, { useState } from "react";
import { Button } from "@/components/ui/button";

export default function EmptyBowlCheck({ figure, children, onReveal, showExample = false }) {
  const [answer, setAnswer] = useState(null);
  const solved = answer === 0;
  const choose = number => { setAnswer(number); if (number === 0) onReveal?.(); };
  return (
    <div className="space-y-3">
      <div className="mx-auto max-w-xs">{figure}</div>
      {!solved && !showExample && <p className="font-semibold">Lihat ke dalam mangkuk. Pilih bilangannya.</p>}
      <div role="group" aria-label="Pilih bilangan guli di dalam mangkuk" className="grid grid-cols-3 gap-2">
        {[1, 0, 2].map(number => <Button key={number} type="button" variant="outline"
          className="min-h-12 text-xl" aria-pressed={answer === number} disabled={solved} onClick={() => choose(number)}>{number}</Button>)}
      </div>
      <div role="status" aria-live="polite">
        {answer === null ? null : solved ? <p className="rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-950">
          Betul, 0 biji guli. Mangkuk masih ada.
        </p> : <p className="rounded-xl bg-amber-50 p-3 text-amber-950">
          Cuba lagi. Kira guli sahaja, bukan mangkuk.
        </p>}
      </div>
      {showExample && !solved && <Button type="button" variant="outline" className="min-h-11" onClick={() => choose(0)}>Tunjukkan contoh</Button>}
      {solved && children}
    </div>
  );
}
