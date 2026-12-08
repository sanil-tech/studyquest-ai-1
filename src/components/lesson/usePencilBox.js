import { useRef, useState } from "react";
import { PENCIL_IDS, isOutsidePencilBox, isPencilDrag, removePencil } from "@/lib/kenaliSifarPencilBox.mjs";

export default function usePencilBox(onEmpty, boardRef, buttonRefs, statusRef) {
  const [remaining, setRemaining] = useState(PENCIL_IDS);
  const remainingRef = useRef(PENCIL_IDS);
  const pointer = useRef(null);
  const suppressClick = useRef(null);
  const [drag, setDrag] = useState(null);

  function remove(id, keyboard) {
    const before = remainingRef.current;
    const after = removePencil(before, id);
    if (before === after) return;
    remainingRef.current = after;
    setRemaining(after);
    if (keyboard) (after.length ? buttonRefs.current[after[0]] : statusRef.current)?.focus({ preventScroll: true });
    if (after.length === 0) onEmpty?.();
  }

  function bind(id) {
    return {
      onPointerDown(event) {
        if (!event.isPrimary || event.button !== 0 || pointer.current) return;
        suppressClick.current = null;
        pointer.current = { id, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove(event) {
        const start = pointer.current;
        if (start?.pointerId !== event.pointerId) return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        start.moved ||= isPencilDrag(dx, dy);
        if (start.moved) setDrag({ id, dx, dy });
      },
      onPointerUp(event) {
        const start = pointer.current;
        if (start?.pointerId !== event.pointerId) return;
        pointer.current = null;
        setDrag(null);
        const moved = start.moved || isPencilDrag(event.clientX - start.x, event.clientY - start.y);
        if (!moved) return;
        suppressClick.current = id;
        if (isOutsidePencilBox(event.clientX, event.clientY, boardRef.current?.getBoundingClientRect())) remove(id, false);
      },
      onPointerCancel(event) {
        if (pointer.current?.pointerId !== event.pointerId) return;
        pointer.current = null;
        suppressClick.current = id;
        setDrag(null);
      },
      onLostPointerCapture(event) {
        if (pointer.current?.pointerId !== event.pointerId) return;
        pointer.current = null;
        suppressClick.current = id;
        setDrag(null);
      },
      onClick(event) {
        if (event.detail > 0 && suppressClick.current === id) return;
        remove(id, event.detail === 0);
      },
    };
  }

  function reset() {
    pointer.current = null;
    suppressClick.current = null;
    setDrag(null);
    remainingRef.current = PENCIL_IDS;
    setRemaining(PENCIL_IDS);
  }

  return { remaining, drag, bind, reset, remove };
}
