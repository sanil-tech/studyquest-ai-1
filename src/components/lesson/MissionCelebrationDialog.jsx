import React, { useEffect, useRef } from "react";
import "./missionCelebrationDialog.css";

export default function MissionCelebrationDialog({ open, onClose, preview = false, label = "Sambutan Misi Berjaya", children, actions }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (!open) return;
    const current = dialog.current;
    if (!current) return;
    const previous = document.activeElement;
    current.showModal();
    return () => {
      if (current.open) current.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);
  if (!open) return null;
  return <dialog ref={dialog} className="sq-mission-celebration-dialog" aria-label={label}
    onCancel={event => { event.preventDefault(); onClose(); }}>
    {preview && <p className="sq-mission-celebration-example">Pratonton · Ganjaran contoh</p>}
    {children}
    <div className="sq-mission-celebration-actions">{actions}</div>
  </dialog>;
}
