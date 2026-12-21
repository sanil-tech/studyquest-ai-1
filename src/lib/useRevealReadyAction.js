import { useEffect, useRef } from "react";

const MAX_PHONE_WIDTH = 480;

export function readyActionScrollPlan({ rect, width, viewTop = 0, viewHeight, reducedMotion, editing = false }) {
  if (width > MAX_PHONE_WIDTH || width <= 0 || viewHeight <= 0 || !rect || rect.height <= 0 || editing) return null;
  const viewBottom = viewTop + viewHeight;
  // Any visible vertical slice counts as visible. Do not shift the lesson just to add padding.
  if (rect.bottom > viewTop && rect.top < viewBottom) return null;
  return { behavior: reducedMotion ? "instant" : "smooth", block: "center", inline: "nearest" };
}

/**
 * One opportunity to reveal a newly unlocked action per mounted lesson step.
 * Use a distinct key per qualifying transition. Do not enroll steadily enabled actions.
 */
export function useRevealReadyAction({ ready, stepKey, suspended = false }) {
  const actionRef = useRef(null);
  const considered = useRef(new Set());

  useEffect(() => {
    if (!ready || suspended || stepKey == null || considered.current.has(stepKey)) return undefined;

    const id = window.requestAnimationFrame(() => {
      const action = actionRef.current;
      if (!action || !action.isConnected || action.disabled || action.getAttribute("aria-disabled") === "true") return;
      if (considered.current.has(stepKey)) return;
      // Consume the opportunity even when the button is already visible or on a wide screen.
      // Reflow, resizing, replay, and changing focus must not trigger a delayed second scroll.
      considered.current.add(stepKey);
      const viewport = window.visualViewport;
      const focused = document.activeElement;
      const editing = Boolean(focused?.isContentEditable || focused?.matches?.("input, textarea, select"));
      const plan = readyActionScrollPlan({
        rect: action.getBoundingClientRect(),
        width: window.innerWidth,
        viewTop: viewport?.offsetTop ?? 0,
        viewHeight: viewport?.height ?? window.innerHeight,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        editing,
      });
      if (plan) action.scrollIntoView(plan);
    });
    return () => window.cancelAnimationFrame(id);
  }, [ready, stepKey, suspended]);

  return actionRef;
}
