import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import seedImage from "@/assets/images/kp2027-pumpkin-seed-real.webp";
import { seedTransferDelta } from "./seedTransfer.mjs";

// Pointer capture makes the same drag gesture work with mouse, touchscreen and pen.
export default function SeedBasketTransfer({ partA, partB, minA, maxA, enabled, onTransfer, labelA, labelB }) {
  const root = useRef(null);
  const gesture = useRef(null);
  const [drag, setDrag] = useState(null);
  const [target, setTarget] = useState(null);
  const canMove = (side) => enabled && (side === "a" ? partA > minA : partA < maxA);
  const sideAt = (x, y) => {
    const el = document.elementFromPoint(x, y)?.closest("[data-seed-basket]");
    return el && root.current?.contains(el) ? el.dataset.seedBasket : null;
  };
  const clear = () => {
    gesture.current = null;
    setDrag(null);
    setTarget(null);
  };
  useEffect(() => {
    if (!enabled) {
      gesture.current = null;
      setDrag(null);
      setTarget(null);
    }
  }, [enabled]);

  function begin(e, side, index) {
    if (!canMove(side) || !e.isPrimary || e.button !== 0 || gesture.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = { id: e.pointerId, side, index, startX: e.clientX, startY: e.clientY, moved: false };
  }
  function track(e) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - g.startX, e.clientY - g.startY) >= 8) g.moved = true;
    if (g.moved) {
      setDrag({ side: g.side, index: g.index, x: e.clientX, y: e.clientY });
      setTarget(sideAt(e.clientX, e.clientY));
    }
  }
  function finish(e) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const moved = g.moved || Math.hypot(e.clientX - g.startX, e.clientY - g.startY) >= 8;
    const delta = seedTransferDelta({
      from: g.side, target: sideAt(e.clientX, e.clientY), moved, enabled: canMove(g.side),
    });
    clear();
    if (delta) onTransfer(delta);
  }
  function cancel(e) {
    if (gesture.current?.id === e.pointerId) clear();
  }

  return (
    <section className="le-basket-scene" ref={root} style={{ "--le-seed-img": `url(${seedImage})` }}>
      {enabled && <p className="le-basket-tip">Seret satu biji benih ke bakul sebelah. Boleh juga ketik benih.</p>}
      <div className="le-basket-pair" role="group" aria-label="Dua bakul benih">
        {[["a", partA, labelA, labelB], ["b", partB, labelB, labelA]].map(([side, count, label, other]) => (
          <div className="le-basket" key={side} data-seed-basket={side}
            data-drop-ready={drag && target === side && drag.side !== side && canMove(drag.side) ? "true" : undefined}>
            <div className="le-basket-label"><span>{label}</span><strong>{count}</strong></div>
            <div className="le-basket-interior" aria-label={`${label}: ${count} biji benih`}>
              {count === 0 && <span className="le-basket-empty">Kosong · 0</span>}
              {Array.from({ length: count }, (_, index) => (
                <button key={index} type="button" className="le-basket-seed"
                  aria-label={`Alih biji benih ${index + 1} dari ${label} ke ${other}`}
                  disabled={!canMove(side)}
                  data-drag-source={drag?.side === side && drag?.index === index ? "true" : undefined}
                  onPointerDown={(e) => begin(e, side, index)}
                  onPointerMove={track} onPointerUp={finish}
                  onPointerCancel={cancel} onLostPointerCapture={cancel}
                  onClick={(e) => { if (e.detail === 0 && canMove(side)) onTransfer(side === "a" ? -1 : 1); }}>
                  <span className="le-basket-seed-picture" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="le-basket-total" role="status" aria-live="polite">Jumlah semua: {partA + partB} biji benih</p>
      {drag && createPortal(<span aria-hidden="true" className="le-basket-drag-ghost"
        style={{ left: drag.x, top: drag.y, backgroundImage: `url(${seedImage})` }} />, document.body)}
    </section>
  );
}
