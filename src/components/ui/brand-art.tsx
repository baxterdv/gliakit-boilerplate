import * as React from "react";

import { cn } from "@/lib/utils";

/*
  Image placeholders in the theme's colours: covers, thumbnails and
  banners without image files. By default a quiet one: a soft tint of the
  brand (or a signal colour, by seed) with a small picture glyph, so a
  layout reads as "an image goes here" without the art competing with it.
  The same seed always gives the same tint, and a new brand colour repaints
  every placeholder. When the name (or a hint, like "Instagram post · 4:5")
  says what the item is, the placeholder draws a small mock-up of it
  instead of the glyph: a slide, a doc page, a post, a video, a poster, a
  logo, a site, a sheet, a board, an email or a photo, in the brand's
  colours. Four bolder designs (an aurora, flowing lines, glass panels, a
  halo) remain for when one is asked for.
*/

export const ART_KINDS = ["placeholder", "orbs", "waves", "blocks", "rings", "scene"] as const;
type ArtKind = (typeof ART_KINDS)[number];

// The brand first, then the signal colours, so most covers lead with the brand.
const ACCENTS = ["var(--primary)", "var(--signal-cyan)", "var(--signal-violet)", "var(--signal-orange)", "var(--signal-magenta)"];

/** Small seeded random numbers (mulberry32), so art is stable across renders. */
function seeded(seed: string) {
  let h = 1779033703;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 3432918353) >>> 0;
  return () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const mix = (color: string, pct: number, other = "black") => `color-mix(in oklch, ${color} ${pct}%, ${other})`;

/** The deep ground the designs glow on: near-black, tinted by the brand. */
const DEEP = "#07070d";

/**
 * The bolder designs, drawn like product art rather than clip art: light on
 * a deep brand-tinted ground, fine lines, soft glow and a little grain.
 * orbs: an aurora of blurred colour. waves: a ribbon of fine flowing lines.
 * blocks: glass panels of an interface over a grid. rings: a halo with
 * orbit lines. Seeded, so the same name keeps the same art.
 */
function Design({ kind, rand, a, b }: { kind: Exclude<ArtKind, "placeholder" | "scene">; rand: () => number; a: string; b: string }) {
  const r = (min: number, max: number) => min + rand() * (max - min);
  const id = `art-${React.useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const url = (name: string) => `url(#${id}-${name})`;
  const glass = { fill: url("glass"), stroke: "white", strokeOpacity: 0.22, strokeWidth: 0.5 };
  /** Under each glass panel, a dark frost, so the glow behind shows round its edges rather than through it. */
  const frost = { fill: DEEP, opacity: 0.62 };
  let art: React.ReactNode;
  switch (kind) {
    case "orbs":
      art = (
        <g transform={`rotate(${r(-24, -10)} 100 50)`}>
          <g filter={url("aura")}>
            <ellipse cx={r(40, 80)} cy={r(30, 42)} rx={r(70, 90)} ry={r(14, 20)} fill={a} opacity={0.95} />
            <ellipse cx={r(110, 150)} cy={r(58, 70)} rx={r(60, 80)} ry={r(12, 18)} fill={b} opacity={0.9} />
            <ellipse cx={r(80, 120)} cy={r(46, 54)} rx={r(40, 60)} ry={r(5, 8)} fill={mix(a, 50, b)} opacity={0.9} />
          </g>
          <ellipse cx={r(80, 120)} cy={r(47, 52)} rx={r(30, 46)} ry="2.2" fill="white" opacity={0.32} filter={url("glow")} />
        </g>
      );
      break;
    case "waves": {
      // One ribbon of fine lines that twists as it crosses: each line shifts a little from the last.
      const top = r(18, 32);
      const [p1, p2, p3] = [r(-60, -40), r(36, 56), r(-18, 6)];
      const lines = 28;
      art = (
        <>
          <ellipse cx={r(70, 100)} cy={r(40, 55)} rx="64" ry="22" fill={a} opacity={0.5} filter={url("soft")} />
          <ellipse cx={r(120, 160)} cy={r(50, 65)} rx="48" ry="18" fill={b} opacity={0.4} filter={url("soft")} />
          {Array.from({ length: lines }, (_, i) => {
            const t = i / (lines - 1);
            const y = top + t * 44;
            const d = `M-10 ${y + 8 * t} C 55 ${y + p1 + 58 * t}, 135 ${y + p2 - 50 * t}, 210 ${y + p3 + 22 * t}`;
            return <path key={i} d={d} fill="none" stroke={url("line")} strokeWidth={0.55} opacity={0.3 + 0.7 * Math.sin(Math.PI * t)} />;
          })}
        </>
      );
      break;
    }
    case "blocks": {
      // Glass panels of an interface, lit from behind, over a faint grid.
      const x = r(26, 48);
      const y = r(22, 30);
      const bars = Array.from({ length: 6 }, () => r(6, 22));
      art = (
        <>
          {Array.from({ length: 21 }, (_, i) => (
            <line key={`v${i}`} x1={i * 10} y1="0" x2={i * 10} y2="100" stroke="white" strokeOpacity={0.05} strokeWidth={0.3} />
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 10} x2="200" y2={i * 10} stroke="white" strokeOpacity={0.05} strokeWidth={0.3} />
          ))}
          <circle cx={x + r(80, 110)} cy={y + r(10, 30)} r={r(34, 42)} fill={a} opacity={0.8} filter={url("soft")} />
          <circle cx={x + r(0, 20)} cy={y + r(55, 75)} r={r(22, 28)} fill={b} opacity={0.6} filter={url("soft")} />
          <rect x={x} y={y} width="96" height="74" rx="4" {...frost} />
          <rect x={x} y={y} width="96" height="74" rx="4" {...glass} />
          <rect x={x + 8} y={y + 8} width="26" height="2.4" rx="1.2" fill="white" opacity={0.55} />
          <rect x={x + 8} y={y + 14} width="44" height="1.6" rx="0.8" fill="white" opacity={0.22} />
          {bars.map((h, i) => (
            <rect key={i} x={x + 8 + i * 9} y={y + 62 - h} width="5" height={h} rx="1" fill={url("line")} opacity={i === bars.length - 2 ? 1 : 0.55} />
          ))}
          <rect x={x + 62} y={y - 12} width="70" height="46" rx="4" {...frost} />
          <rect x={x + 62} y={y - 12} width="70" height="46" rx="4" {...glass} />
          <circle cx={x + 72} cy={y - 2} r="3.2" fill={b} opacity={0.9} />
          <rect x={x + 79} y={y - 4} width="30" height="2" rx="1" fill="white" opacity={0.5} />
          <rect x={x + 70} y={y + 8} width="54" height="1.4" rx="0.7" fill="white" opacity={0.2} />
          <rect x={x + 70} y={y + 13} width="40" height="1.4" rx="0.7" fill="white" opacity={0.2} />
          <path d={`M${x + 70} ${y + 28} C ${x + 84} ${y + 18}, ${x + 98} ${y + 30}, ${x + 124} ${y + 19}`} fill="none" stroke={url("line")} strokeWidth="0.9" />
        </>
      );
      break;
    }
    case "rings": {
      // A halo: a dark disc with a lit rim, its glow, and orbit lines around it.
      const cx = r(112, 150);
      const cy = r(44, 58);
      const disc = r(24, 30);
      art = (
        <>
          <circle cx={cx} cy={cy} r={disc * 2.6} fill={url("halo")} />
          {Array.from({ length: 7 }, (_, i) => (
            <circle key={i} cx={cx} cy={cy} r={disc + 9 + i * 11} fill="none" stroke="white" strokeOpacity={0.16 - i * 0.018} strokeWidth={0.35} />
          ))}
          {[0, 2, 4].map((ring, i) => {
            const angle = r(0, Math.PI * 2);
            const radius = disc + 9 + ring * 11;
            return <circle key={i} cx={cx + Math.cos(angle) * radius} cy={cy + Math.sin(angle) * radius} r={0.9 + i * 0.3} fill="white" opacity={0.85} />;
          })}
          <circle cx={cx} cy={cy} r={disc} fill="none" stroke={url("line")} strokeWidth="3" filter={url("soft")} />
          <circle cx={cx} cy={cy} r={disc} fill={mix(a, 8, DEEP)} stroke={url("line")} strokeWidth="1.1" />
        </>
      );
      break;
    }
  }
  return (
    <svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(a, 24, DEEP)} />
          <stop offset="1" stopColor={mix(b, 12, DEEP)} />
        </linearGradient>
        <linearGradient id={`${id}-line`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity={0.14} />
          <stop offset="1" stopColor="white" stopOpacity={0.03} />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0.3" stopColor={a} stopOpacity={0.55} />
          <stop offset="1" stopColor={b} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-vignette`} cx="0.5" cy="0.45" r="0.8">
          <stop offset="0.6" stopColor="black" stopOpacity={0} />
          <stop offset="1" stopColor="black" stopOpacity={0.45} />
        </radialGradient>
        <filter id={`${id}-soft`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id={`${id}-aura`} x="-60%" y="-200%" width="220%" height="500%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id={`${id}-glow`} x="-60%" y="-400%" width="220%" height="900%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        <filter id={`${id}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="200" height="100" fill={url("ground")} />
      {art}
      <rect width="200" height="100" fill={url("vignette")} />
      <rect width="200" height="100" filter={url("grain")} opacity={0.07} style={{ mixBlendMode: "overlay" }} />
    </svg>
  );
}

/** What an item is, read from its name and hint: the mock-up drawn for it. */
type Mock = "slides" | "cv" | "doc" | "post" | "story" | "video" | "poster" | "logo" | "website" | "sheet" | "board" | "email" | "photo";
const MOCK_RULES: [RegExp, Mock][] = [
  [/\b(cv|resume|résumé)\b/i, "cv"],
  [/presentation|\bslides?\b|\bdeck\b|keynote|pitch/i, "slides"],
  [/\b(reels?|stor(y|ies)|tiktok|shorts?|9:16)\b/i, "story"],
  [/instagram|social|\bposts?\b|4:5|1:1|tweet|linkedin|facebook|pinterest/i, "post"],
  [/poster|flyer|brochure|magazine|\bcover\b|lookbook|invitation|\binvite\b|\bmenu\b|\bcards?\b|certificate|banner|leaflet/i, "poster"],
  [/video|\bfilm\b|movie|youtube|vlog|\bclips?\b|trailer|animation|episode|thumbnail/i, "video"],
  [/\blogos?\b|wordmark|emblem|monogram/i, "logo"],
  [/website|landing|web ?page|homepage|link in bio|\bsite\b|\bweb\b/i, "website"],
  [/\bsheets?\b|spreadsheet|budget|tracker|\btable\b/i, "sheet"],
  [/whiteboard|mind ?map|brainstorm|\bboard\b|moodboard/i, "board"],
  [/email|newsletter/i, "email"],
  [/\bdocs?\b|document|report|letter|proposal|paper|essay|article|e-?book|contract/i, "doc"],
  [/photo|picture|\bimage\b|editor|landscape|shoot|camera/i, "photo"],
];
/** The most specific kind the name or the hint names (rules run most specific first: a CV before a doc, a post before a poster). */
function mockOf(...texts: (string | undefined)[]) {
  const hits = texts.map((t) => (t ? MOCK_RULES.findIndex(([re]) => re.test(t)) : -1)).filter((i) => i >= 0);
  return hits.length ? MOCK_RULES[Math.min(...hits)][1] : null;
}

// Each mock-up: its artboard size inside a 200 × 150 view, and what's drawn on it (its own coordinates).
type Ink = { a: string; b: string; soft: string; softB: string; paper: string; text: string; line: string };
const ARTBOARD: Record<Mock, [number, number]> = {
  slides: [150, 84], cv: [86, 116], doc: [86, 116], post: [93, 116], story: [66, 118], video: [150, 84],
  poster: [88, 118], logo: [100, 100], website: [160, 100], sheet: [150, 96], board: [160, 100], email: [130, 104], photo: [160, 106],
};

function MockContent({ mock, w, h, ink, r }: { mock: Mock; w: number; h: number; ink: Ink; r: (min: number, max: number) => number }) {
  const { a, b, soft, softB, text, line } = ink;
  const lines = (x: number, y: number, widths: number[], gap = 6, hgt = 2.5) =>
    widths.map((lw, i) => <rect key={`${x}-${y}-${i}`} x={x} y={y + i * gap} width={lw} height={hgt} rx={hgt / 2} style={{ fill: line }} />);
  const hills = (x: number, y: number, ww: number, hh: number) => (
    <>
      <path d={`M${x} ${y + hh} L${x + ww * 0.3} ${y + hh * r(0.35, 0.5)} L${x + ww * 0.55} ${y + hh * 0.75} L${x + ww * 0.78} ${y + hh * r(0.3, 0.45)} L${x + ww} ${y + hh * 0.7} L${x + ww} ${y + hh} Z`} style={{ fill: a }} />
      <circle cx={x + ww * r(0.62, 0.8)} cy={y + hh * r(0.22, 0.32)} r={Math.min(ww, hh) * 0.11} style={{ fill: b }} />
    </>
  );
  switch (mock) {
    case "slides": {
      const pts = Array.from({ length: 6 }, (_, i) => [86 + i * 11, 64 - r(6, 30) - i * 2.2]);
      return (
        <>
          <rect x="10" y="14" width="56" height="7" rx="2" style={{ fill: text }} />
          <rect x="10" y="25" width="40" height="7" rx="2" style={{ fill: a }} />
          {lines(10, 42, [50, 42, 30])}
          <path d={`M86 66 ${pts.map(([x, y]) => `L${x} ${y}`).join(" ")} L141 66 Z`} style={{ fill: soft }} />
          <path d={`M${pts.map(([x, y]) => `${x} ${y}`).join(" L")}`} style={{ fill: "none", stroke: a, strokeWidth: 2.2, strokeLinejoin: "round", strokeLinecap: "round" }} />
          <rect x="86" y="66" width="55" height="1.2" style={{ fill: line }} />
        </>
      );
    }
    case "cv":
      return (
        <>
          <rect x="0" y="0" width="28" height={h} style={{ fill: soft }} />
          <circle cx="14" cy="17" r="8" style={{ fill: a }} />
          {lines(6, 34, [16, 12, 16, 10], 6, 2)}
          {lines(6, 64, [14, 16, 11], 6, 2)}
          <rect x="35" y="11" width="40" height="6" rx="2" style={{ fill: text }} />
          <rect x="35" y="21" width="26" height="3" rx="1.5" style={{ fill: a }} />
          {lines(35, 33, [44, 40, 42, 30])}
          <rect x="35" y="61" width="20" height="3" rx="1.5" style={{ fill: a }} />
          {lines(35, 70, [44, 38, 42, 26, 40])}
        </>
      );
    case "doc":
      return (
        <>
          <rect x="9" y="11" width="44" height="6" rx="2" style={{ fill: text }} />
          <rect x="9" y="21" width="24" height="3" rx="1.5" style={{ fill: a }} />
          {lines(9, 31, [68, 64, 68, 42])}
          <rect x="9" y="58" width="68" height="22" rx="2.5" style={{ fill: soft }} />
          {[a, b, a, b].map((fill, i) => {
            const bh = r(6, 15);
            return <rect key={i} x={15 + i * 11} y={77 - bh} width="7" height={bh} rx="1" style={{ fill }} />;
          })}
          {lines(62, 64, [10, 8, 10], 5, 2)}
          {lines(9, 88, [68, 60, 66, 36])}
        </>
      );
    case "post":
      return (
        <>
          <circle cx="11" cy="9" r="4.5" style={{ fill: a }} />
          <rect x="19" y="7.5" width="26" height="3" rx="1.5" style={{ fill: text }} />
          <rect x="0" y="18" width={w} height="64" style={{ fill: softB }} />
          {hills(0, 18, w, 64)}
          <path d="M8 92 c-2.5 -3 -6 -1 -4 2 l4 4 l4 -4 c2 -3 -1.5 -5 -4 -2Z" style={{ fill: a }} transform="translate(0 -2)" />
          {lines(8, 100, [62, 44], 6, 2.5)}
        </>
      );
    case "story":
      return (
        <>
          <rect x="0" y="0" width={w} height={h} style={{ fill: softB }} />
          {hills(0, 20, w, h - 20)}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={6 + i * 19} y="6" width="16" height="2" rx="1" style={{ fill: "white", opacity: i ? 0.55 : 1 }} />
          ))}
          <rect x="8" y={h - 26} width="40" height="6" rx="2" style={{ fill: "white" }} />
          <rect x="8" y={h - 16} width="26" height="3" rx="1.5" style={{ fill: "white", opacity: 0.8 }} />
        </>
      );
    case "video":
      return (
        <>
          <rect x="0" y="0" width={w} height={h} style={{ fill: softB }} />
          {hills(0, 10, w, h - 10)}
          <circle cx={w / 2} cy={h / 2 - 4} r="13" style={{ fill: "white", opacity: 0.95 }} />
          <path d={`M${w / 2 - 4} ${h / 2 - 11} L${w / 2 + 7} ${h / 2 - 4} L${w / 2 - 4} ${h / 2 + 3} Z`} style={{ fill: a }} />
          <rect x="8" y={h - 8} width={w - 16} height="2.5" rx="1.25" style={{ fill: "white", opacity: 0.6 }} />
          <rect x="8" y={h - 8} width={(w - 16) * r(0.25, 0.6)} height="2.5" rx="1.25" style={{ fill: "white" }} />
        </>
      );
    case "poster":
      return (
        <>
          <rect x="0" y="0" width={w} height="64" style={{ fill: a }} />
          <circle cx={w * r(0.55, 0.75)} cy={r(26, 36)} r={r(16, 22)} style={{ fill: b }} />
          <circle cx={w * 0.22} cy="50" r="6" style={{ fill: "white", opacity: 0.45 }} />
          <rect x="9" y="72" width="60" height="8" rx="2" style={{ fill: text }} />
          <rect x="9" y="84" width="44" height="8" rx="2" style={{ fill: text }} />
          {lines(9, 99, [52, 38], 6, 2.5)}
          <rect x="9" y={h - 8} width="20" height="2.5" rx="1.25" style={{ fill: a }} />
        </>
      );
    case "logo": {
      const pick = Math.floor(r(0, 3));
      return (
        <>
          <circle cx={w / 2} cy="40" r="22" style={{ fill: a }} />
          {pick === 0 && <path d={`M${w / 2 - 11} 49 L${w / 2} 28 L${w / 2 + 11} 49 Z`} style={{ fill: "white" }} />}
          {pick === 1 && <circle cx={w / 2} cy="40" r="9" style={{ fill: "none", stroke: "white", strokeWidth: 5 }} />}
          {pick === 2 && <path d={`M${w / 2 - 10} 46 C ${w / 2 - 10} 30, ${w / 2 + 10} 30, ${w / 2 + 10} 34 C ${w / 2 + 10} 50, ${w / 2 - 6} 50, ${w / 2 - 10} 46 Z`} style={{ fill: b }} />}
          <rect x={w / 2 - 24} y="72" width="48" height="7" rx="2" style={{ fill: text }} />
          <rect x={w / 2 - 14} y="84" width="28" height="2.5" rx="1.25" style={{ fill: line }} />
        </>
      );
    }
    case "website":
      return (
        <>
          <rect x="0" y="0" width={w} height="9" style={{ fill: soft }} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={6 + i * 5} cy="4.5" r="1.6" style={{ fill: i === 0 ? a : line }} />
          ))}
          <rect x="10" y="20" width="56" height="7" rx="2" style={{ fill: text }} />
          <rect x="10" y="31" width="40" height="7" rx="2" style={{ fill: a }} />
          {lines(10, 44, [52, 40], 6, 2.5)}
          <rect x="10" y="57" width="24" height="7" rx="3.5" style={{ fill: a }} />
          <rect x="88" y="17" width="62" height="48" rx="3" style={{ fill: softB }} />
          {hills(88, 17, 62, 48)}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={10 + i * 48} y="74" width="44" height="18" rx="2.5" style={{ fill: "none", stroke: line, strokeWidth: 1.2 }} />
          ))}
        </>
      );
    case "sheet":
      return (
        <>
          <rect x="0" y="0" width={w} height="14" style={{ fill: soft }} />
          {Array.from({ length: 5 }, (_, i) => <rect key={`r${i}`} x="0" y={14 + i * 16} width={w} height="0.9" style={{ fill: line }} />)}
          {[38, 76, 114].map((x) => <rect key={x} x={x} y="0" width="0.9" height={h} style={{ fill: line }} />)}
          {Array.from({ length: 5 }, (_, i) => (
            <React.Fragment key={i}>
              <rect x="6" y={19 + i * 16} width={r(16, 26)} height="3" rx="1.5" style={{ fill: line }} />
              <rect x="120" y={18 + i * 16} width={r(8, 26)} height="6" rx="1.5" style={{ fill: i % 2 ? b : a }} />
            </React.Fragment>
          ))}
        </>
      );
    case "board": {
      const notes = [
        [14, 14, a, -4],
        [62, 22, b, 3],
        [110, 12, soft, -2],
        [36, 58, softB, 4],
        [92, 60, a, -3],
      ] as const;
      return (
        <>
          <path d="M34 34 C 50 50, 70 50, 80 42 M100 40 C 110 60, 104 70, 110 76" style={{ fill: "none", stroke: line, strokeWidth: 1.4, strokeDasharray: "3 3" }} />
          {notes.map(([x, y, fill, rot], i) => (
            <g key={i} transform={`rotate(${rot} ${x + 15} ${y + 13})`}>
              <rect x={x} y={y} width="32" height="27" rx="2" style={{ fill, opacity: fill === a || fill === b ? 0.85 : 1 }} />
              <rect x={x + 5} y={y + 7} width="20" height="2.5" rx="1.25" style={{ fill: "white", opacity: 0.85 }} />
            </g>
          ))}
        </>
      );
    }
    case "email":
      return (
        <>
          <rect x="0" y="0" width={w} height="20" style={{ fill: a }} />
          <circle cx="13" cy="10" r="4" style={{ fill: "white" }} />
          <rect x="22" y="8.5" width="26" height="3" rx="1.5" style={{ fill: "white", opacity: 0.85 }} />
          <rect x="12" y="30" width="58" height="6" rx="2" style={{ fill: text }} />
          {lines(12, 42, [106, 98, 104, 70])}
          <rect x="12" y="72" width="36" height="9" rx="4.5" style={{ fill: a }} />
          {lines(12, 92, [80], 6, 2)}
        </>
      );
    case "photo":
      return (
        <>
          <rect x="0" y="0" width={w} height={h} style={{ fill: softB }} />
          {hills(0, 0, w, h)}
        </>
      );
  }
}

/** A small mock-up of what the item is, on its artboard, centred in the slot. */
function Mockup({ mock, a, b, rand }: { mock: Mock; a: string; b: string; rand: () => number }) {
  const r = (min: number, max: number) => min + rand() * (max - min);
  const [w, h] = ARTBOARD[mock];
  const x = (200 - w) / 2;
  const y = (150 - h) / 2;
  const paper = "color-mix(in oklch, var(--card), white 6%)";
  const ink: Ink = {
    a,
    b,
    paper,
    soft: mix(a, 18, paper),
    softB: mix(b, 22, paper),
    text: "color-mix(in oklch, var(--foreground) 82%, transparent)",
    line: "color-mix(in oklch, var(--muted-foreground) 34%, transparent)",
  };
  const round = mock === "logo" ? 10 : mock === "story" || mock === "post" ? 6 : 3.5;
  // The artboard's rounded corners clip what's drawn full-bleed on it.
  const clip = `mock-${React.useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 size-full" aria-hidden="true">
      <rect x={x} y={y + 2.5} width={w} height={h} rx={round} style={{ fill: "black", opacity: 0.07 }} />
      <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "hidden" }}>
        <defs>
          <clipPath id={clip}>
            <rect x="0" y="0" width={w} height={h} rx={round} />
          </clipPath>
        </defs>
        <rect x="0" y="0" width={w} height={h} rx={round} style={{ fill: paper }} />
        <g clipPath={`url(#${clip})`}>
          <MockContent mock={mock} w={w} h={h} ink={ink} r={r} />
        </g>
      </svg>
      <rect x={x} y={y} width={w} height={h} rx={round} style={{ fill: "none", stroke: "color-mix(in oklch, var(--foreground) 10%, transparent)", strokeWidth: 0.8 }} />
    </svg>
  );
}

/** A small picture glyph (frame, hill, sun), sized to the slot but never large. */
function Glyph({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ stroke: color, width: "clamp(14px, 14cqi, 36px)", height: "auto" }}
    >
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="9" cy="9.5" r="1.75" />
      <path d="m21 16-4.5-4.5L7 20" />
    </svg>
  );
}

/** What a scene shows, read from its caption: a city at night, mountains at dawn, or the sea at dusk. */
const SCENE_RULES: [RegExp, "city" | "mountains" | "sea"][] = [
  [/\b(sea|ocean|beach|coast|harbou?r|sunset|lake|waves?|shore|island)\b/i, "sea"],
  [/\b(mountains?|forest|dawn|sunrise|valley|hills?|desert|dunes?|field|meadow|snow)\b/i, "mountains"],
];
/** Whether a caption describes a filmed or photographed scene, which draws as a still ("Neon street in the rain"). */
export const SCENE_WORDS = /\b(street|rain|city|night|neon|rooftop|dawn|dusk|sunset|sunrise|mountains?|forest|sea|ocean|beach|desert|dunes?|drone|aerial|flyover|pullback|shot|scene|skyline|harbou?r|alley|cyclist|traffic|landscape|coast|valley)\b/i;

/**
 * A full-bleed film still in the theme's colours, for a video or image tool's
 * work: the sky, the land and the light seeded from the caption, so a shot
 * and its takes are the same place in different light. Decorative; the
 * caption says what it is.
 */
function Scene({ seed, a, b }: { seed: string; a: string; b: string }) {
  const rand = seeded(seed);
  const r = (min: number, max: number) => min + rand() * (max - min);
  const id = `scene-${React.useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const kind = SCENE_RULES.find(([re]) => re.test(seed))?.[1] ?? "city";
  const dark = "#05060b";
  const sky =
    kind === "city"
      ? [mix(a, 22, dark), mix(b, 34, "#141428"), mix(a, 55, "#2a1830")]
      : kind === "mountains"
        ? [mix(a, 26, "#101830"), mix(b, 40, "#f2b48a"), "#ffd9a8"]
        : [mix(a, 30, "#0c1430"), mix(b, 45, "#e86f5a"), "#ffc27a"];
  const horizon = kind === "city" ? 58 : kind === "mountains" ? 52 : 50;
  const buildings = Array.from({ length: 16 }, (_, i) => ({ x: i * 10 + r(-2, 2), w: r(7, 12), h: r(14, 40) }));
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="0.62" stopColor={sky[1]} />
          <stop offset="1" stopColor={sky[2]} />
        </linearGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={kind === "sea" ? mix(b, 40, "#1a2240") : mix(a, 18, "#0b0c14")} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient id={`${id}-vignette`} cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>
      <rect width="160" height="90" fill={`url(#${id}-sky)`} />
      {kind === "city" && (
        <>
          {buildings.map((bd, i) => (
            <rect key={i} x={bd.x} y={horizon - bd.h} width={bd.w} height={bd.h} fill={mix(a, 10, "#07080e")} />
          ))}
          {buildings.flatMap((bd, i) =>
            Array.from({ length: Math.floor(bd.h / 5) }, (_, k) =>
              rand() > 0.55 ? <rect key={`${i}-${k}`} x={bd.x + 1.5 + (k % 2) * 3.5} y={horizon - bd.h + 2 + k * 4.5} width={1.6} height={1.6} fill={rand() > 0.4 ? "#ffc979" : b} opacity={0.85} /> : null,
            ),
          )}
          <circle cx={r(30, 130)} cy={horizon - r(8, 18)} r={7} fill={b} opacity={0.75} filter={`url(#${id}-glow)`} />
          <rect x="0" y={horizon} width="160" height={90 - horizon} fill={`url(#${id}-ground)`} />
          {/* The wet street: the lights drawn down into it. */}
          {buildings.slice(0, 12).map((bd, i) => (
            <rect key={`r${i}`} x={bd.x + bd.w / 2 - 0.6} y={horizon + 1} width={1.2} height={r(8, 22)} fill={i % 3 ? "#ffc979" : b} opacity={0.22} />
          ))}
          {Array.from({ length: 70 }, (_, i) => {
            const x = r(-10, 160);
            const y = r(-5, 85);
            return <line key={`d${i}`} x1={x} y1={y} x2={x - 2} y2={y + 7} stroke="#cfe0ff" strokeWidth={0.25} opacity={0.35} />;
          })}
        </>
      )}
      {kind === "mountains" && (
        <>
          <circle cx={r(55, 110)} cy={horizon - 6} r={7} fill="#fff1d6" opacity={0.95} filter={`url(#${id}-glow)`} />
          {[0, 1, 2].map((layer) => {
            const y = horizon - 14 + layer * 9;
            const points = Array.from({ length: 9 }, (_, i) => `${i * 20},${y + r(-10, 6)}`).join(" ");
            return <polygon key={layer} points={`0,90 ${points} 160,${y} 160,90`} fill={mix(a, 22 - layer * 6, layer === 2 ? dark : "#1b2236")} opacity={0.6 + layer * 0.2} />;
          })}
        </>
      )}
      {kind === "sea" && (
        <>
          <circle cx={r(60, 100)} cy={horizon - 7} r={8} fill="#fff0d0" filter={`url(#${id}-glow)`} />
          <rect x="0" y={horizon} width="160" height={90 - horizon} fill={`url(#${id}-ground)`} />
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={r(55, 105)} y={horizon + 2 + i * 2.6} width={r(4, 18 - i * 0.6)} height={0.6} fill="#ffe2b0" opacity={0.6 - i * 0.03} />
          ))}
        </>
      )}
      <rect width="160" height="90" fill={`url(#${id}-vignette)`} />
    </svg>
  );
}

/**
 * The scene and the four designs are dark in both themes, like a photo. Whatever is laid over them reads the theme's
 * text colours as light ones here, so a label written with the usual tokens (text-foreground, text-muted-foreground,
 * text-primary-ink) keeps its contrast on the art in a light theme too.
 */
const ON_DARK_ART = {
  "--foreground": "#f4f4f7",
  "--card-foreground": "#f4f4f7",
  "--muted-foreground": "#c6c6d0",
  "--primary-ink": "color-mix(in oklch, var(--primary) 45%, white)",
} as React.CSSProperties;

/** A cover for an item, from its name in the theme's colours: a quiet placeholder unless a design is asked for. */
/** Where a stored picture (an id in `src`) is served from. */
const STORED = "https://studio.gliakit.com/api/studio/assets";

function BrandArt({
  seed,
  kind = "placeholder",
  glyph = true,
  hint,
  src,
  fit = "cover",
  className,
  children,
}: {
  /** A real picture in place of the art: a file's address, or the id of one Studio stores (an imported app's cover, photo or illustration). */
  src?: string;
  /** How a real picture fills its box: cropped to it, or shown whole. */
  fit?: "cover" | "contain";
  /** Usually the item's name; the same seed always gives the same art. */
  seed: string;
  kind?: ArtKind;
  /** The placeholder's picture glyph; off for art behind text (heroes, banners). */
  glyph?: boolean;
  /** What the item is, beside its name ("Instagram post · 4:5", "A4 portrait"): picks the mock-up. */
  hint?: string;
  className?: string;
  /** Laid over the art, centred (an icon, a label). */
  children?: React.ReactNode;
}) {
  if (src) {
    return (
      <div data-slot="brand-art" className={cn("relative isolate overflow-hidden", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a stored picture of any size, shown as it is */}
        <img src={/^[a-z0-9]{12,40}$/.test(src) ? `${STORED}/${src}` : src} alt={hint || seed} loading="lazy" decoding="async" className={cn("absolute inset-0 size-full", fit === "contain" ? "object-contain" : "object-cover")} />
        {children ? <div className="absolute inset-0 flex items-center justify-center">{children}</div> : null}
      </div>
    );
  }
  const rand = seeded(seed);
  const first = Math.floor(rand() * 3) === 0 ? 1 + Math.floor(rand() * 4) : 0;
  const a = ACCENTS[first];
  const b = ACCENTS[(first + 1 + Math.floor(rand() * 4)) % ACCENTS.length];
  if (kind === "placeholder") {
    // A known kind of item draws its mock-up where the glyph would be.
    // From the name and the hint (its format), the more specific: "Meadow lookbook" · "Instagram post" is a post, "CV" · "A4 portrait" a CV.
    const mock = glyph && !children ? mockOf(seed, hint) : null;
    return (
      <div
        data-slot="brand-art"
        className={cn("relative isolate overflow-hidden", className)}
        style={{
          containerType: "inline-size",
          background: `linear-gradient(180deg, ${mix(a, 16, "var(--muted)")}, ${mix(a, 7, "var(--muted)")})`,
        }}
      >
        {mock ? (
          <Mockup mock={mock} a={mix(a, 92, "var(--foreground)")} b={mix(b, 85, "var(--foreground)")} rand={rand} />
        ) : (
          glyph && !children && <Glyph color={mix(a, 35, "var(--muted-foreground)")} />
        )}
        {children && <div className="relative grid size-full place-items-center">{children}</div>}
      </div>
    );
  }
  if (kind === "scene") {
    return (
      <div data-slot="brand-art" className={cn("relative isolate overflow-hidden bg-black text-foreground", className)} style={ON_DARK_ART}>
        <Scene seed={seed} a={mix(a, 85, "white")} b={mix(b, 85, "white")} />
        {children && <div className="relative grid size-full place-items-center">{children}</div>}
      </div>
    );
  }
  return (
    <div data-slot="brand-art" className={cn("relative isolate overflow-hidden text-foreground", className)} style={{ ...ON_DARK_ART, background: DEEP }}>
      <Design kind={kind} rand={rand} a={mix(a, 92, "white")} b={mix(b, 88, "white")} />
      {children && <div className="relative grid size-full place-items-center">{children}</div>}
    </div>
  );
}

export { BrandArt };
