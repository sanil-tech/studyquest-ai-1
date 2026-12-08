import React, { useState } from "react";
import { Button } from "@/components/ui/button";

export default function EmptyBowlCheck({ figure, children, onReveal }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="space-y-3">
      <div className="mx-auto max-w-xs">{figure}</div>
      <p className="rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-950">
        Mangkuk masih ada. Tiada guli di dalamnya. Bilangan guli ialah 0.
      </p>
      {!revealed && children && <Button type="button" variant="outline" className="min-h-12"
        onClick={() => { setRevealed(true); onReveal?.(); }}>Lihat penerangan Suku</Button>}
      {revealed && children}
    </div>
  );
}
