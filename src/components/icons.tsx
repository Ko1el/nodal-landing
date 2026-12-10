import type { ReactElement, SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function Logo(props: P) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden {...props}>
      <rect x="1" y="1" width="26" height="26" rx="8" fill="currentColor" />
      <circle cx="14" cy="14" r="4.2" fill="#05070e" />
      <circle cx="14" cy="14" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function Play(props: P) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden {...props}>
      <circle cx="10" cy="10" r="10" fill="currentColor" />
      <path d="M8.4 6.8v6.4l5-3.2z" fill="#f3f5fb" />
    </svg>
  );
}

export function Arrow(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...base} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Leaf(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...base} {...props}>
      <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" />
      <path d="M5 19l7-7" />
    </svg>
  );
}

export function Bolt(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...base} {...props}>
      <path d="M13 3L5 13h6l-1 8 8-10h-6z" />
    </svg>
  );
}

export function Gauge(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...base} {...props}>
      <path d="M4 16a8 8 0 1116 0" />
      <path d="M12 16l4-5" />
    </svg>
  );
}

export function Shield(props: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...base} {...props}>
      <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

/** Abstract model glyphs — deliberately generic, no third-party marks. */
export const glyphs: ((p: P) => ReactElement)[] = [
  (p) => (
    <svg viewBox="0 0 32 32" aria-hidden {...base} {...p}>
      <circle cx="16" cy="16" r="10" />
      <path d="M6 16h20M16 6c4 4 4 16 0 20M16 6c-4 4-4 16 0 20" />
    </svg>
  ),
  (p) => (
    <svg viewBox="0 0 32 32" aria-hidden {...base} {...p}>
      <path d="M16 4l10 6v12l-10 6-10-6V10z" />
      <path d="M16 16l10-6M16 16v12M16 16L6 10" />
    </svg>
  ),
  (p) => (
    <svg viewBox="0 0 32 32" aria-hidden {...base} {...p}>
      <path d="M16 5v22M5 16h22M8.2 8.2l15.6 15.6M23.8 8.2L8.2 23.8" />
    </svg>
  ),
  (p) => (
    <svg viewBox="0 0 32 32" aria-hidden {...base} {...p}>
      <path d="M6 22c4-12 16-12 20 0" />
      <path d="M10 22c2.5-6 9.5-6 12 0" />
      <circle cx="16" cy="22" r="1.5" />
    </svg>
  ),
  (p) => (
    <svg viewBox="0 0 32 32" aria-hidden {...base} {...p}>
      <rect x="7" y="7" width="18" height="18" rx="5" />
      <circle cx="13" cy="14" r="1.4" />
      <circle cx="19" cy="14" r="1.4" />
      <path d="M12 20h8" />
    </svg>
  ),
  (p) => (
    <svg viewBox="0 0 32 32" aria-hidden {...base} {...p}>
      <path d="M16 4c3 5 9 6 12 6-1 9-6 15-12 18C10 25 5 19 4 10c3 0 9-1 12-6z" />
    </svg>
  ),
  (p) => (
    <svg viewBox="0 0 32 32" aria-hidden {...base} {...p}>
      <circle cx="11" cy="16" r="6" />
      <circle cx="21" cy="16" r="6" />
    </svg>
  ),
  (p) => (
    <svg viewBox="0 0 32 32" aria-hidden {...base} {...p}>
      <path d="M4 24L16 8l12 16M10 24l6-8 6 8" />
    </svg>
  ),
];
