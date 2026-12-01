import type { CSSProperties } from "react";

const GAP = 4;
const VIEWPORT_MARGIN = 8;

// Places a fixed list under its trigger, or above it when there is more room there, and caps its
// height to that room so it scrolls inside itself instead of making the page taller.
export const placeListNear = (
  trigger: HTMLElement,
  contentHeight: number,
  preferredMaxHeight: number,
): CSSProperties => {
  const rect = trigger.getBoundingClientRect();
  const below = window.innerHeight - rect.bottom - GAP - VIEWPORT_MARGIN;
  const above = rect.top - GAP - VIEWPORT_MARGIN;
  const wanted = Math.min(contentHeight, preferredMaxHeight);
  const openUp = below < wanted && above > below;
  return {
    left: rect.left,
    width: rect.width,
    maxHeight: Math.max(
      96,
      Math.min(preferredMaxHeight, openUp ? above : below),
    ),
    ...(openUp
      ? { bottom: window.innerHeight - rect.top + GAP }
      : { top: rect.bottom + GAP }),
  };
};
