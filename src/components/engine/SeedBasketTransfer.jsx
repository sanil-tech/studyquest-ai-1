import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createPortal } from "react-dom";
import seedImage from "@/assets/images/kp2027-pumpkin-seed-real.webp";
import basketPlate from "@/assets/images/ikatan-bakul-rotan-interaktif.webp";
import { seedTransferDelta } from "./seedTransfer.mjs";

// Concrete story props, shared by the guided demonstration and independent practice.
// Counts are authoritative; a drag is only committed once on a valid release.
const SeedBasketTransfer = forwardRef(function SeedBasketTransfer({
  partA, partB, minA = 0, maxA = 9, enabled = false, onTransfer,
  labelA = "Bahagian A", labelB = "Bahagian B", allowedFrom = null,
  unknown = null, total = null, hideTotal = false, focus = null,
  countStep = 0, counting = false, showTip = enabled, onBusyChange,
}, ref) {
  const root = useRef(null);
  const gesture = useRef(null);
  const flightTimer = useRef(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const [drag, setDrag] = useState(null);
  const [target, setTarget] = useState(null);
  const [flying, setFlying] = useState(null);
  const [arrival, setArrival] = useState(null);
  const canMove = (side) => enabled && !flying && (!allowedFrom || side === allowedFrom) &&
    (side === "a" ? partA > minA : partA < maxA);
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
      if (flightTimer.current) {
        clearTimeout(flightTimer.current);
        flightTimer.current = null;
        setFlying(null);
        onBusyChange?.(false);
      }
    }
  }, [enabled, onBusyChange]);
  useEffect(() => () => clearTimeout(flightTimer.current), []);
  // Bring BOTH targets into view after narration, rather than scrolling to
  // the confirmation button while children are about to drag objects.
  useEffect(() => {
    if (!enabled) return;
    const timer = setTimeout(() => {
      const el = root.current;
      const rect = el?.getBoundingClientRect();
      if (rect && (rect.top < 8 || rect.bottom > innerHeight - 8)) {
        el.scrollIntoView({block:"center", behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [enabled]);

  function commit(delta) {
    const side = delta < 0 ? "b" : "a";
    setArrival({side, index: side === "a" ? partA : partB, stamp: Date.now()});
    onTransfer?.(delta);
  }
  // The accessible fallback performs the same visible transfer as dragging.
  function animateTransfer(side, selectedIndex = null) {
    if (!canMove(side) || gesture.current || flightTimer.current) return false;
    const index = selectedIndex ?? (side === "a" ? partA : partB) - 1;
    const destSide = side === "a" ? "b" : "a";
    const source = root.current?.querySelector(`[data-seed-basket="${side}"] [data-seed-index="${index}"]`);
    const dest = root.current?.querySelector(`[data-seed-basket="${destSide}"] .le-basket-interior`);
    if (!source || !dest) return false;
    const a = source.getBoundingClientRect(), b = dest.getBoundingClientRect();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      commit(side === "a" ? -1 : 1);
      return true;
    }
    const n = side === "a" ? partB : partA;
    const sx = a.x + a.width/2, sy = a.y + a.height/2;
    const ex = b.x + (n%3+0.5)*b.width/3, ey = b.y + (Math.floor(n/3)+0.5)*b.height/3;
    onBusyChange?.(true);
    setFlying({side,index,x:sx,y:sy,dx:ex-sx,dy:ey-sy});
    flightTimer.current = setTimeout(() => {
      flightTimer.current = null;
      setFlying(null);
      if (enabledRef.current) commit(side === "a" ? -1 : 1);
      onBusyChange?.(false);
    }, 720);
    return true;
  }
  useImperativeHandle(ref, () => ({ animateTransfer }));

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
    // Tap/keyboard alternative animates; real drags already followed the pupil's finger.
    if (delta && moved) commit(delta);
    else if (delta) animateTransfer(g.side, g.index);
  }
  function cancel(e) {
    if (gesture.current?.id === e.pointerId) clear();
  }
  const masked = (side) => unknown === "bothParts" || unknown === (side === "a" ? "partA" : "partB");
  const sides = [["a", partA, labelA, labelB], ["b", partB, labelB, labelA]];
  const shownTotal = total ?? ((typeof partA === "number" && typeof partB === "number") ? partA + partB : null);
  return (
    <section className="le-basket-scene" ref={root} data-story-basket="true"
      style={{ "--le-seed-img": `url(${seedImage})`, "--le-basket-plate": `url(${basketPlate})` }}>
      {showTip && <p className="le-basket-tip">Seret satu biji benih ke bakul sebelah. Boleh juga ketik benih.</p>}
      <div className="le-basket-labels">
        {sides.map(([side,count,label]) => (
          <div key={side} className="le-basket-label" data-basket-label={side}><span>{label}</span><strong>{masked(side) || count == null ? "?" : count}</strong></div>
        ))}
      </div>
      <div className="le-basket-pair" role="group" aria-label="Dua bakul rotan Suku">
        {sides.map(([side, count, label, other]) => {
          const visible = masked(side) ? (side === "b" && counting ? countStep : 0) : (count ?? 0);
          const highlighted = focus === "bothParts" || focus === (side === "a" ? "partA" : "partB");
          return (
            <div className="le-basket" key={side} data-seed-basket={side}
              data-drop-ready={drag && target === side && drag.side !== side && canMove(drag.side) ? "true" : undefined}
              data-basket-focus={highlighted ? "true" : undefined}>
              <div className="le-basket-interior" aria-label={`${label}: ${masked(side) ? "belum diketahui" : visible + " biji benih"}`}>
                {visible === 0 && <span className="le-basket-empty">{masked(side) ? "?" : "Kosong · 0"}</span>}
                {Array.from({ length: visible }, (_, index) => {
                  const isMoving = (drag?.side === side && drag?.index === index) || (flying?.side === side && flying?.index === index);
                  const activeCount = counting && side === "b" && index === visible-1;
                  const arriving = arrival?.side === side && arrival.index === index;
                  return (
                    <button key={index} type="button" className="le-basket-seed"
                      data-seed-index={index}
                      aria-label={enabled ? `Alih biji benih ${index + 1} dari ${label} ke ${other}` : `Biji benih ${index+1} di ${label}`}
                      disabled={!canMove(side)} tabIndex={canMove(side) ? 0 : -1}
                      data-drag-source={isMoving ? "true" : undefined}
                      data-count-active={activeCount ? "true" : undefined}
                      data-arrived={arriving ? arrival.stamp : undefined}
                      onPointerDown={(e) => begin(e, side, index)}
                      onPointerMove={track} onPointerUp={finish}
                      onPointerCancel={cancel} onLostPointerCapture={cancel}
                      onClick={(e) => { if (e.detail === 0 && canMove(side)) animateTransfer(side, index); }}>
                      <span className="le-basket-seed-picture" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
        {enabled && allowedFrom && !drag && !flying && (
          <span className="le-basket-gesture-cue" aria-hidden="true">{allowedFrom === "a" ? "→" : "←"}</span>
        )}
      </div>
      <p className="le-basket-total" data-basket-total={hideTotal ? "?" : shownTotal ?? "?"}
        data-basket-whole-focus={focus === "whole" ? "true" : undefined} role="status" aria-live="polite">
        Jumlah semua: {hideTotal || shownTotal == null ? "?" : shownTotal + " biji benih"}
      </p>
      {drag && createPortal(<span aria-hidden="true" className="le-basket-drag-ghost"
        style={{ left: drag.x, top: drag.y, backgroundImage: `url(${seedImage})` }} />, document.body)}
      {flying && createPortal(<span aria-hidden="true" className="le-basket-drag-ghost le-basket-flying"
        style={{ left: flying.x, top: flying.y, "--flight-x": `${flying.dx}px`, "--flight-y": `${flying.dy}px`, backgroundImage: `url(${seedImage})` }} />, document.body)}
    </section>
  );
});
export default SeedBasketTransfer;
