// Universo "SCRATCH CARD" reel — 1080×1920, 30fps (2026-12-18).
// Hook (satisfying ASMR scratch-off): a lottery-style ticket "STUDY IN GERMANY — FREE?". A gold coin
// is already mid-scratch at frame 0. Three panels: tuition at most public universities → €0;
// Baden-Württemberg, non-EU → €1,500 / semester; money for the student visa → €11,904 / year.
// Last panel "RESULT" is scratched and reveals the real page's own "HALF TRUE" badge.
// Transition out of the hook: the scratched RESULT window expands to full screen — it IS the live
// /study-in/germany page — then scrolls to the €1,500 and €11,904 facts (highlighter swipes).
// Facts re-checked on the official pages 2026-12-18: make-it-in-germany.com glossary (general tuition
// fees abolished 2014, exceptions), mwk.baden-wuerttemberg.de (non-EU €1,500 per semester since WS
// 2017/18), nigeria.diplo.de financial means (university studies €992/month → €11,904 for a year).
// Page capture: tools/cap_scratch.mjs (local server on origin/main). Music: "Lofi Reel" (Pixabay,
// free licence). SFX: tools/scratch_sfx.py (own synthesis).
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { EASE, Grain, mix, ramp } from './fixtures/Polish';
import { FontFaces, Mark, SANS, SERIF } from './Reel';

const NAVY = '#0B1F3A';
const GOLD = '#e9b949';
const INK = '#f4f1ea';

// timeline
export const ST = {
  p: [
    { a: 0, b: 40, p0: 0.3 },
    { a: 56, b: 98, p0: 0 },
    { a: 114, b: 156, p0: 0 },
    { a: 172, b: 208, p0: 0 },
  ],
  expand: [244, 32],
  page: [276, 424],
  end: [424, 484],
} as const;
export const SCRATCH_TOTAL = 484;

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const CARD = { l: 70, t: 370, w: 940, h: 1160 };
type Box = { x: number; y: number; w: number; h: number };
const BOXES: Box[] = [
  { x: 120, y: 620, w: 840, h: 150 },
  { x: 120, y: 825, w: 840, h: 150 },
  { x: 120, y: 1030, w: 840, h: 150 },
  { x: 120, y: 1235, w: 840, h: 240 },
];
const LABELS = ['TUITION · most public universities', 'BADEN-WÜRTTEMBERG · non-EU students', 'MONEY FOR THE STUDENT VISA', 'RESULT'];

// zig-zag scratch path over a box (screen coords), with a little hand jitter
const pathFor = (bx: Box, seed: number) => {
  const m = 26; const k = bx.h > 200 ? 9 : 6;
  const pts: [number, number][] = [];
  for (let i = 0; i <= k; i++) {
    const right = i % 2 === 1;
    const x = right ? bx.x + bx.w - m : bx.x + m;
    const y = bx.y + m + ((bx.h - 2 * m) * i) / k + (hash(seed * 13 + i) - 0.5) * 10;
    pts.push([x + (hash(seed * 7 + i) - 0.5) * 24, y]);
  }
  // cumulative length
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1] };
};
const PATHS = BOXES.map((b, i) => pathFor(b, i + 3));

const pointAt = (P: ReturnType<typeof pathFor>, p: number) => {
  const d = clamp(p, 0, 1) * P.len;
  let i = 1; while (i < P.cum.length - 1 && P.cum[i] < d) i++;
  const t = (d - P.cum[i - 1]) / (P.cum[i] - P.cum[i - 1] || 1);
  const [x0, y0] = P.pts[i - 1], [x1, y1] = P.pts[i];
  return { x: mix(x0, x1, t), y: mix(y0, y1, t), seg: i, ang: Math.atan2(y1 - y0, x1 - x0) };
};
const polyTo = (P: ReturnType<typeof pathFor>, p: number) => {
  if (p <= 0) return '';
  const end = pointAt(P, p);
  const out = P.pts.slice(0, end.seg).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`);
  out.push(`${end.x.toFixed(1)},${end.y.toFixed(1)}`);
  return out.join(' ');
};

// scratch progress of panel i at frame f (eased a little so turns feel natural)
const prog = (i: number, f: number) => {
  const s = ST.p[i];
  if (f < s.a) return s.p0;
  if (f >= s.b) return 1;
  const t = (f - s.a) / (s.b - s.a);
  return mix(s.p0, 1, t * (0.85 + 0.15 * t));
};
const revealed = (i: number, f: number) => f >= ST.p[i].b;

// coin position: on the path while scratching, flies (lifted) between panels
const coin = (f: number) => {
  for (let i = 0; i < 4; i++) {
    const s = ST.p[i];
    if (f < s.b || (i === 3 && f >= s.b)) {
      if (f >= s.a || i === 0) {
        const q = pointAt(PATHS[i], prog(i, f));
        return { x: q.x, y: q.y, lift: i === 3 && f >= s.b ? ramp(f, s.b, 10, EASE.out) * 1.4 : 0, ang: q.ang, on: f < s.b };
      }
      // flying from end of previous panel to start of this one
      const prev = ST.p[i - 1];
      const a = pointAt(PATHS[i - 1], 1), b = pointAt(PATHS[i], 0);
      const t = ramp(f, prev.b, s.a - prev.b, EASE.swift);
      return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), lift: Math.sin(Math.PI * t), ang: 0, on: false };
    }
  }
  return { x: 540, y: 1300, lift: 1, ang: 0, on: false };
};

const silver = 'linear-gradient(135deg, #b9bec6 0%, #eef0f3 22%, #a7adb6 45%, #dfe2e7 62%, #9ea4ad 80%, #d5d9df 100%)';

const Value: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const b = BOXES[i];
  const t = f - ST.p[i].b;
  const pop = t >= 0 ? 1 + 0.09 * Math.exp(-t / 5) * Math.sin(t * 0.9 + 0.6) : 1;
  const big = i === 0 ? '€0' : i === 1 ? '€1,500' : '€11,904';
  const small = i === 0 ? 'no tuition fee' : i === 1 ? 'per semester' : 'for one year';
  const col = i === 0 ? '#1f8a4c' : '#c92a2a';
  return (
    <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 14, background: '#fffaf0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `scale(${pop.toFixed(4)})` }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 104, color: col, letterSpacing: '-0.02em' }}>{big}</span>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 42, color: NAVY, opacity: 0.8 }}>{small}</span>
    </div>
  );
};

// the real page, placed so that its "HALF TRUE" block sits inside the RESULT box, and expanding to full screen
const IMG_W = 1170;
const S0 = 820 / 1074, S1 = 1080 / IMG_W;
const pageY = (f: number) => {
  // image y shown at screen y=300 once full screen
  const a = ST.page[0];
  return 1410 + (3400 - 1410) * ramp(f, a + 44, 26, EASE.smooth) + (5100 - 3400) * ramp(f, a + 98, 24, EASE.smooth);
};
const Window: React.FC<{ f: number }> = ({ f }) => {
  const B = BOXES[3];
  const e = ramp(f, ST.expand[0], ST.expand[1], EASE.smooth);
  const rx = mix(B.x, 0, e), ry = mix(B.y, 0, e), rw = mix(B.w, 1080, e), rh = mix(B.h, 1920, e);
  const s = mix(S0, S1, e);
  const l0 = B.x + 10 - 48 * S0, t0 = B.y + B.h / 2 - 1560 * S0;
  const Y = pageY(f);
  const l = mix(l0, 0, e), t = mix(t0, 300 - Y * S1, e);
  const hl = (x: number, y: number, w: number, h: number, at: number) => {
    const p = ramp(f, at, 10, EASE.out);
    if (p <= 0) return null;
    return <div style={{ position: 'absolute', left: x - 12, top: y - 6, width: (w + 24) * p, height: h + 12, background: 'rgba(255,214,0,0.42)', borderRadius: 6, mixBlendMode: 'multiply' }} />;
  };
  return (
    <div style={{ position: 'absolute', left: rx, top: ry, width: rw, height: rh, overflow: 'hidden', borderRadius: mix(14, 0, e), background: '#fff' }}>
      <div style={{ position: 'absolute', left: l - rx, top: t - ry, width: IMG_W, transformOrigin: '0 0', transform: `scale(${s.toFixed(5)})` }}>
        <Img src={staticFile('scr/de.png')} style={{ position: 'absolute', left: 0, top: 0, width: IMG_W }} />
        {hl(120, 3576, 495, 72, ST.page[0] + 72)}
        {hl(120, 5298, 498, 72, ST.page[0] + 124)}
      </div>
    </div>
  );
};

const Flakes: React.FC<{ f: number }> = ({ f }) => {
  // silver crumbs emitted from the coin while it scratches; fall and fade
  const out: React.ReactNode[] = [];
  for (let g = Math.max(0, f - 22); g <= f; g++) {
    const c = coin(g);
    if (!c.on) continue;
    for (let q = 0; q < 3; q++) {
      const id = g * 3 + q; const d = f - g;
      const ang = hash(id) * Math.PI * 2;
      const sp = 3 + hash(id + 1) * 7;
      const x = c.x + Math.cos(ang) * sp * d;
      const y = c.y + Math.sin(ang) * sp * d * 0.6 + 0.35 * d * d;
      const s = 4 + hash(id + 2) * 9;
      out.push(<div key={id} style={{ position: 'absolute', left: x, top: y, width: s, height: s * 0.7, borderRadius: 2, background: q === 0 ? '#eef0f3' : '#a9afb8', opacity: clamp(1 - d / 22, 0, 1), transform: `rotate(${(hash(id + 3) * 180).toFixed(0)}deg)` }} />);
    }
  }
  return <>{out}</>;
};

const Coin: React.FC<{ f: number }> = ({ f }) => {
  const c = coin(f);
  if (f >= ST.expand[0] + 4) return null;
  const sz = 150 * (1 + 0.18 * c.lift);
  const wob = c.on ? Math.sin(f * 1.7) * 6 : 0;
  const op = 1 - ramp(f, ST.p[3].b + 6, 14, EASE.out);
  return (
    <>
      <div style={{ position: 'absolute', left: c.x - sz / 2 + 20 + 40 * c.lift, top: c.y - sz / 2 + 26 + 50 * c.lift, width: sz, height: sz, borderRadius: sz, background: 'rgba(0,0,0,0.35)', filter: `blur(${8 + 10 * c.lift}px)`, opacity: op }} />
      <div style={{ position: 'absolute', left: c.x - sz / 2 + sz * 0.18, top: c.y - sz / 2 - sz * 0.22, width: sz, height: sz, borderRadius: sz, opacity: op, transform: `rotate(${(-28 + wob).toFixed(2)}deg) scaleX(0.72)`, background: 'radial-gradient(circle at 38% 32%, #fff3c4 0%, #f2c94c 28%, #d39b1f 62%, #9a6a0c 100%)', boxShadow: 'inset 0 0 0 8px #c08a1a, inset 0 0 0 11px #f7d76b, 0 6px 0 #7a5208' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: sz * 0.5, color: '#8a5d0a', textShadow: '0 2px 0 rgba(255,240,190,0.7)' }}>€</div>
      </div>
    </>
  );
};

const Ticket: React.FC<{ f: number }> = ({ f }) => {
  const glow = f >= ST.p[3].b ? Math.exp(-(f - ST.p[3].b) / 18) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: CARD.l, top: CARD.t, width: CARD.w, height: CARD.h, borderRadius: 30, background: 'linear-gradient(170deg, #12305a 0%, #0B1F3A 60%, #081831 100%)', boxShadow: '0 50px 80px -20px rgba(0,0,0,0.75), inset 0 0 0 6px #e9b949, inset 0 0 0 12px #0B1F3A, inset 0 0 0 14px rgba(233,185,73,0.5)' }}>
        {/* flag stripe */}
        <div style={{ position: 'absolute', left: 40, right: 40, top: 34, height: 18, borderRadius: 9, background: 'linear-gradient(90deg, #111 0 33.3%, #dd0000 33.3% 66.6%, #ffce00 66.6% 100%)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 66, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 62, color: GOLD, letterSpacing: '0.04em' }}>STUDY IN GERMANY</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK, letterSpacing: '0.3em' }}>FOR FREE? · SCRATCH</div>
      </div>
      {LABELS.map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: BOXES[i].x + 4, top: BOXES[i].y - 40, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: i === 3 ? GOLD : '#c9d3e3', letterSpacing: '0.08em' }}>{t}</div>
      ))}
      {[0, 1, 2].map((i) => <Value key={i} i={i} f={f} />)}
      <div style={{ position: 'absolute', left: BOXES[3].x - 6, top: BOXES[3].y - 6, width: BOXES[3].w + 12, height: BOXES[3].h + 12, borderRadius: 18, boxShadow: `0 0 ${70 * glow}px ${22 * glow}px rgba(255,214,102,${0.9 * glow})` }} />
      {/* silver layers, masked by the scratch path */}
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <linearGradient id="sv" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b9bec6" /><stop offset="0.22" stopColor="#eef0f3" /><stop offset="0.45" stopColor="#a7adb6" /><stop offset="0.62" stopColor="#dfe2e7" /><stop offset="0.8" stopColor="#9ea4ad" /><stop offset="1" stopColor="#d5d9df" />
          </linearGradient>
          {BOXES.map((b, i) => (
            <mask id={`m${i}`} key={i} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="#fff" />
              <polyline points={polyTo(PATHS[i], prog(i, f))} fill="none" stroke="#000" strokeWidth={b.h > 200 ? 64 : 84} strokeLinecap="round" strokeLinejoin="round" />
            </mask>
          ))}
        </defs>
        {BOXES.map((b, i) => {
          const op = 1 - ramp(f, ST.p[i].b - 2, 6, EASE.out);
          if (op <= 0) return null;
          return (
            <g key={i} mask={`url(#m${i})`} opacity={op}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={14} fill="url(#sv)" />
              {Array.from({ length: Math.floor(b.h / 50) }).map((_, r) => (
                <text key={r} x={b.x + 30 + (r % 2) * 60} y={b.y + 42 + r * 50} fontFamily="Public Sans" fontWeight={800} fontSize={26} fill="#8d939c" opacity={0.55} letterSpacing="6">{'✦ SCRATCH ✦ SCRATCH ✦ SCRATCH ✦ SCRATCH'}</text>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  // small camera push toward the RESULT box before it expands
  const push = ramp(f, ST.p[3].a - 10, 40, EASE.smooth);
  const e = ramp(f, ST.expand[0], ST.expand[1], EASE.smooth);
  const z = mix(mix(1, 1.06, push), 1, e);
  const cy = 1355;
  // shake on the final reveal
  const d = f - ST.p[3].b;
  const sh = d >= 0 && d < 14 ? 7 * Math.exp(-d / 3.5) : 0;
  const shx = sh * Math.sin(d * 2.3), shy = sh * 0.8 * Math.cos(d * 3.1);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(120% 80% at 50% 40%, #3c2a1c 0%, #22170e 70%, #160e08 100%)', overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(92deg, rgba(0,0,0,0.06) 0 3px, transparent 3px 19px, rgba(255,255,255,0.025) 19px 23px, transparent 23px 47px)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `540px ${cy}px`, transform: `translate(${shx.toFixed(2)}px, ${shy.toFixed(2)}px) scale(${z.toFixed(4)})` }}>
        <Ticket f={f} />
        {f >= ST.p[3].a && <WindowUnderSilver f={f} />}
        <Flakes f={f} />
        <Coin f={f} />
        {f >= ST.expand[0] && <Window f={f} />}
      </div>
      <AbsoluteFill style={{ background: 'radial-gradient(90% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)', opacity: 1 - ramp(f, ST.expand[0], 20, EASE.out) }} />
    </AbsoluteFill>
  );
};

// before the expansion the page crop sits under the RESULT silver (inside the pushed camera)
const WindowUnderSilver: React.FC<{ f: number }> = ({ f }) => {
  if (f >= ST.expand[0]) return null;
  const B = BOXES[3];
  const l0 = B.x + 10 - 48 * S0, t0 = B.y + B.h / 2 - 1560 * S0;
  return (
    <>
      <div style={{ position: 'absolute', left: B.x, top: B.y, width: B.w, height: B.h, overflow: 'hidden', borderRadius: 14, background: '#fff' }}>
        <Img src={staticFile('scr/de.png')} style={{ position: 'absolute', left: l0 - B.x, top: t0 - B.y, width: IMG_W * S0 }} />
      </div>
      {/* re-draw the RESULT silver on top (Ticket draws it beneath this crop otherwise) */}
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <linearGradient id="sv3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b9bec6" /><stop offset="0.22" stopColor="#eef0f3" /><stop offset="0.45" stopColor="#a7adb6" /><stop offset="0.62" stopColor="#dfe2e7" /><stop offset="0.8" stopColor="#9ea4ad" /><stop offset="1" stopColor="#d5d9df" />
          </linearGradient>
          <mask id="m3b" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
            <rect x={B.x} y={B.y} width={B.w} height={B.h} fill="#fff" />
            <polyline points={polyTo(PATHS[3], prog(3, f))} fill="none" stroke="#000" strokeWidth={64} strokeLinecap="round" strokeLinejoin="round" />
          </mask>
        </defs>
        <g mask="url(#m3b)" opacity={1 - ramp(f, ST.p[3].b - 2, 6, EASE.out)}>
          <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={14} fill="url(#sv3)" />
          {Array.from({ length: 4 }).map((_, r) => (
            <text key={r} x={B.x + 30 + (r % 2) * 60} y={B.y + 42 + r * 50} fontFamily="Public Sans" fontWeight={800} fontSize={26} fill="#8d939c" opacity={0.55} letterSpacing="6">{'✦ SCRATCH ✦ SCRATCH ✦ SCRATCH ✦ SCRATCH'}</text>
          ))}
        </g>
      </svg>
    </>
  );
};

const Cap: React.FC<{ text: string; from: number; to: number; y?: number; size?: number; pill?: boolean; color?: string }> = ({ text, from, to, y = 170, size = 74, pill, color = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const pop = mix(0.86, 1, ramp(f, from, 6, EASE.snappy));
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', transform: `scale(${pop})` }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.16, color, letterSpacing: '-0.01em', ...(pill ? { background: 'rgba(11,31,58,0.94)', padding: '18px 30px', borderRadius: 22, display: 'inline-block', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.45)' } : { WebkitTextStroke: '12px #000', paintOrder: 'stroke fill' }) }}>{text}</span>
    </div>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, 16, EASE.out);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}, #06142a)`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: p, transform: `scale(${mix(0.9, 1, p)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, padding: '0 70px' }}>
        <Mark size={180} color={INK} />
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 112, color: INK, letterSpacing: '-0.01em' }}>Universo</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: GOLD, textAlign: 'center', lineHeight: 1.35 }}>"Is it free?" — answered with sources<br />Germany · France · Italy · Finland</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: INK, opacity: 0.85 }}>universo-edu.com · free</div>
      </div>
    </AbsoluteFill>
  );
};

export const Scratch: React.FC = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 6, SCRATCH_TOTAL - 30, SCRATCH_TOTAL], [0, 0.32, 0.42, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const P = ST.p;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <FontFaces />
      <Audio src={staticFile('env/music-lofi-reel.mp3')} volume={vol} />
      <Audio src={staticFile('scr/sfx.wav')} volume={0.95} />
      <Sequence from={0} durationInFrames={ST.end[0]}><Hook /></Sequence>
      <Sequence from={ST.end[0]} durationInFrames={ST.end[1] - ST.end[0]}><End /></Sequence>
      <Cap text="Is studying in Germany really FREE?" from={0} to={P[0].b + 4} />
      <Cap text="€0 tuition… so far so good" from={P[0].b + 4} to={P[1].b + 2} />
      <Cap text="…wait. €1,500 a semester?" from={P[1].b + 2} to={P[2].b + 2} />
      <Cap text="And €11,904 for the visa?!" from={P[2].b + 2} to={P[3].b} />
      <Cap text="HALF TRUE." from={P[3].b} to={ST.expand[0] + 10} size={130} color="#ffe08a" />
      <Cap text="Most public universities: €0. Not all." from={ST.page[0] + 4} to={ST.page[0] + 70} y={1540} size={50} pill />
      <Cap text="Every number from the official source." from={ST.page[0] + 70} to={ST.page[0] + 122} y={1540} size={50} pill />
      <Cap text="Your country → universo-edu.com" from={ST.page[0] + 122} to={ST.page[1]} y={1540} size={52} pill />
      <AbsoluteFill style={{ pointerEvents: 'none' }}><Grain opacity={0.04} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
