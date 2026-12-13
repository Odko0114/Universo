// Universo "SATISFYING SIEVE" reel — 1080×1920, 30fps (rebuilt 2026-12-13).
// Hook: a physics ball sieve (matter-js, tools/sieve_sim.js → src/sieve.json, seed 300).
// Each shelf is one real Discover filter. Big balls can't pass shelf 1, etc.; a gold
// sweeper clears the rejects. Exactly 27 balls reach the phone = the real result count
// for Computer Science & IT · Master · Italy on universo-edu.com/discover?scope=all.
// Then we zoom into that phone: the real captured page with the same filters.
import React from 'react';
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EASE, Grain, mix, ramp } from './fixtures/Polish';
import { FontFaces, Mark, SANS, SERIF } from './Reel';
import SIM from './sieve.json';

const NAVY = '#0B1F3A';
const GOLD = '#e9b949';
const INK = '#f4f1ea';
const S = SIM as any;
const SIMF: number = S.frames; // 470
const { L, R, TH } = S as { L: number; R: number; TH: number };
const PHN = S.phone as { l: number; r: number; top: number; bot: number };

export const T = { zoom: [352, 402], ui: [402, 590], end: [590, 650] } as const;
export const SIEVE_TOTAL = 650;

// counts shown (real, from the live API on origin/main, 2026-12-13)
const COUNTS: [number, number][] = [[0, 2899], [118, 821], [222, 794], [318, 27]];
const LABELS = ['COMPUTER SCIENCE & IT', "MASTER'S", 'ITALY'];

// ───────── camera (world → screen)
const camAt = (f: number) => {
  const k = (a: number, d: number) => ramp(f, a, d, EASE.smooth);
  let cy = 780;
  cy = mix(cy, 1560, k(128, 58));
  cy = mix(cy, 2330, k(230, 56));
  cy = mix(cy, 2930, k(322, 40));
  cy = mix(cy, 3240, k(T.zoom[0], 46));
  const z = mix(1, 3.55, ramp(f, T.zoom[0] + 6, 44, (t) => t * t * (3 - 2 * t)));
  return { cx: 540, cy, z };
};

const PAL: string[][] = [
  ['#ff6b6b', '#ff8e53', '#f06595', '#ff922b', '#fa5252'],
  ['#845ef7', '#5c7cfa'],
  ['#20c997', '#38d9a9', '#3bc9db', '#51cf66'],
  ['#ffd43b'],
];

const yAtShelf = (k: number, x: number) => {
  const s = S.shelves[k];
  return s.y0 + Math.tan(TH) * (s.dir > 0 ? x - L : R - x);
};

const World: React.FC = () => {
  const f = Math.min(useCurrentFrame(), SIMF - 1);
  const fr = useCurrentFrame();
  const row: number[] = S.pos[f];
  const pads: number[][] = S.pads[f];
  const fadeBalls = 1 - ramp(fr, T.zoom[0] + 26, 18, EASE.out);
  return (
    <svg width={1080} height={4000} viewBox="0 0 1080 4000" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <defs>
        {PAL.map((p, ci) => p.map((c, j) => (
          <radialGradient key={`${ci}-${j}`} id={`g${ci}-${j}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#fff" stopOpacity={0.95} />
            <stop offset="22%" stopColor={c} />
            <stop offset="100%" stopColor={c} stopOpacity={1} />
          </radialGradient>
        )))}
        <linearGradient id="bar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e9eef7" /><stop offset="1" stopColor="#8a97ad" /></linearGradient>
        <linearGradient id="pad" x1="0" x2="1"><stop offset="0" stopColor="#f7d774" /><stop offset="1" stopColor="#c8962a" /></linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      {/* glass walls */}
      <g stroke="rgba(190,210,240,0.22)" strokeWidth={10} strokeLinecap="round" fill="none">
        <line x1={L - 7} y1={-3000} x2={L - 7} y2={yAtShelf(0, L)} />
        <line x1={R + 6} y1={-3000} x2={R + 6} y2={yAtShelf(0, R) - 600} />
        <line x1={R + 7} y1={yAtShelf(0, R) + 62} x2={R + 7} y2={yAtShelf(1, R)} />
        <line x1={L - 6} y1={S.shelves[0].y0 + 60} x2={L - 6} y2={yAtShelf(1, L) - 600} />
        <line x1={L - 7} y1={yAtShelf(1, L) + 62} x2={L - 7} y2={S.funnel.top} />
        <line x1={R + 6} y1={S.shelves[1].y0 + 60} x2={R + 6} y2={yAtShelf(2, R) - 600} />
        <line x1={L} y1={S.funnel.top} x2={PHN.l} y2={PHN.top} />
        <line x1={R} y1={S.funnel.top} x2={PHN.r} y2={PHN.top} />
      </g>
      {/* shelves: bars + steep runoff + gate */}
      {S.shelves.map((s: any, k: number) => {
        const ang = (s.dir * TH * 180) / Math.PI;
        const open = ramp(fr, s.open, 10, EASE.out);
        const sx = (s.dir > 0 ? R : L) - s.dir * 6, sy = yAtShelf(k, s.dir > 0 ? R : L) + 17;
        const ra = s.dir * 35;
        const lab = yAtShelf(k, s.dir > 0 ? L + 30 : R - 30);
        const passed = ramp(fr, s.open + 14, 10, EASE.out);
        return (
          <g key={k}>
            {s.bars.map(([x, y]: number[], i: number) => (
              <rect key={i} x={x - 7} y={y} width={14} height={30} rx={4} fill="url(#bar)" transform={`rotate(${ang} ${x} ${y + 15})`} />
            ))}
            <rect x={sx} y={sy - 15} width={520} height={30} rx={6} fill="url(#bar)" opacity={0.85} transform={`rotate(${ra} ${sx} ${sy})${s.dir < 0 ? ` translate(-520 0)` : ''}`} />
            <rect x={s.gate[0] - 8} y={s.gate[1] - 600 - open * 640} width={16} height={600} rx={6} fill="#ff8a3d" opacity={0.95} />
            {/* filter label on the high end of the shelf */}
            <g transform={`translate(${s.dir > 0 ? L + 24 : R - 24} ${lab + 62}) rotate(${ang})`}>
              <g transform={s.dir > 0 ? '' : 'translate(-560 0)'}>
                <rect x={0} y={-2} width={560} height={74} rx={37} fill={mix(0, 1, passed) > 0.5 ? GOLD : 'rgba(11,31,58,0.92)'} stroke={GOLD} strokeWidth={4} />
                <text x={s.dir > 0 ? 34 : 526} y={47} textAnchor={s.dir > 0 ? 'start' : 'end'} fontFamily={SANS} fontWeight={800} fontSize={34} letterSpacing="0.06em" fill={passed > 0.5 ? NAVY : INK}>{LABELS[k]}</text>
              </g>
            </g>
            {/* sweeper */}
            {pads[k][0] > -4000 && (
              <g transform={`rotate(${ang} ${pads[k][0]} ${pads[k][1]})`}>
                <rect x={pads[k][0] - 18} y={pads[k][1] - 280} width={36} height={560} rx={12} fill={GOLD} opacity={0.35} filter="url(#glow)" />
                <rect x={pads[k][0] - 9} y={pads[k][1] - 280} width={18} height={560} rx={9} fill="url(#pad)" />
              </g>
            )}
          </g>
        );
      })}
      {/* phone in the world (balls fall in through its open top) */}
      <PhoneWorld />
      {/* balls */}
      <g opacity={fadeBalls}>
        {row && Array.from({ length: S.n }, (_, i) => {
          const x = row[i * 2], y = row[i * 2 + 1];
          if (x === -9999) return null;
          const ci = S.cls[i];
          const pal = PAL[ci];
          return <circle key={i} cx={x} cy={y} r={S.r[i]} fill={`url(#g${ci}-${i % pal.length})`} />;
        })}
      </g>
    </svg>
  );
};

// phone around the sim's container: screen = [l..r] × [top..bot]
const SCR_SRC = 2690; // image y shown at the top of the phone screen (country/field/degree selects)
const PhoneWorld: React.FC = () => {
  const fr = useCurrentFrame();
  const w = PHN.r - PHN.l, h = PHN.bot - PHN.top;
  const k = w / 1170;
  const lit = mix(0.18, 1, ramp(fr, T.zoom[0] + 10, 30, EASE.out));
  return (
    <g>
      <rect x={PHN.l - 22} y={PHN.top - 60} width={w + 44} height={h + 90} rx={46} fill="#111a2c" stroke="#3a4766" strokeWidth={5} />
      <clipPath id="scr"><rect x={PHN.l} y={PHN.top - 40} width={w} height={h + 40} rx={26} /></clipPath>
      <g clipPath="url(#scr)">
        <rect x={PHN.l} y={PHN.top - 40} width={w} height={h + 40} fill="#f5f7fb" />
        <image href={staticFile('sv/disc_it.png')} x={PHN.l} y={PHN.top - 40 - SCR_SRC * k} width={w} height={7600 * k} opacity={lit} />
        <rect x={PHN.l} y={PHN.top - 40} width={w} height={h + 40} fill="#0B1F3A" opacity={(1 - lit) * 0.7} />
      </g>
      <rect x={540 - 40} y={PHN.top - 46} width={80} height={10} rx={5} fill="#2a3550" />
    </g>
  );
};

// ───────── HUD: TikTok-classic caption (white, black outline) + live count
const Cap: React.FC<{ text: string; from: number; to: number; y?: number; size?: number }> = ({ text, from, to, y = 190, size = 66 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const pop = mix(0.86, 1, ramp(f, from, 6, EASE.snappy));
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', transform: `scale(${pop})` }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.16, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', letterSpacing: '-0.01em' }}>{text}</span>
    </div>
  );
};

const Counter: React.FC = () => {
  const f = useCurrentFrame();
  let v = COUNTS[0][1];
  for (let i = 1; i < COUNTS.length; i++) {
    const [at, n] = COUNTS[i];
    const prev = COUNTS[i - 1][1];
    if (f >= at) v = Math.round(mix(prev, n, ramp(f, at, 22, EASE.out)));
  }
  const o = 1 - ramp(f, T.zoom[0], 12, EASE.out);
  const bump = COUNTS.slice(1).reduce((acc, [at]) => acc + (f >= at && f < at + 22 ? Math.sin(((f - at) / 22) * Math.PI) * 0.08 : 0), 0);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', opacity: o, transform: `scale(${1 + bump})` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 132, color: v === 27 ? GOLD : '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{v.toLocaleString('en-US')}</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', marginTop: 6, letterSpacing: '0.08em' }}>UNIVERSITIES</div>
    </div>
  );
};

const SieveScene: React.FC = () => {
  const f = useCurrentFrame();
  const { cx, cy, z } = camAt(f);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 120% 80% at 50% 30%, #17305a 0%, #0B1F3A 55%, #050d1c 100%)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 4000, transformOrigin: '0 0', transform: `translate(540px, 960px) scale(${z.toFixed(4)}) translate(${-cx}px, ${-cy}px)` }}>
        <World />
      </div>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(5,13,28,0.78) 0%, rgba(5,13,28,0.55) 26%, rgba(5,13,28,0) 38%)', opacity: 1 - ramp(f, T.zoom[0], 14, EASE.out) }} />
    </AbsoluteFill>
  );
};

// ───────── Universo half: the real filtered page in a phone
const PW = 780, PH = 1400, PX = 150, PY = 300;
const UI: React.FC = () => {
  const f = useCurrentFrame();
  const s = PW / 1170;
  const scroll = mix(SCR_SRC, 4990, ramp(f, 96, 50, EASE.inOut));
  const hl = ramp(f, 14, 10, EASE.out) * (1 - ramp(f, 90, 8, EASE.out));
  const enter = ramp(f, 0, 12, EASE.out);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 80% at 50% 30%, #17305a 0%, ${NAVY} 55%, #050d1c 100%)` }}>
      <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, transform: `scale(${mix(1.12, 1, enter)})`, transformOrigin: '50% 40%' }}>
        <div style={{ position: 'absolute', inset: -16, borderRadius: 78, background: 'linear-gradient(160deg,#2a3550,#0d1424 60%,#1d2638)', boxShadow: '0 60px 120px -30px rgba(0,0,0,0.8), 0 0 0 1.5px rgba(255,255,255,0.12) inset' }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 62, overflow: 'hidden', background: '#f5f7fb' }}>
          <Img src={staticFile('sv/disc_it.png')} style={{ position: 'absolute', left: 0, top: 0, width: PW, transform: `translateY(${(-scroll * s).toFixed(2)}px)` }} />
          {/* highlight the real result line "27 universities · showing 1–27" */}
          <div style={{ position: 'absolute', left: 95 * s, top: (4552 - scroll) * s, width: 760 * s, height: 150 * s, borderRadius: 18, border: `6px solid ${GOLD}`, boxShadow: `0 0 0 9999px rgba(11,31,58,${0.35 * hl})`, opacity: hl }} />
        </div>
      </div>
      <Cap text="Universo does it in one search." from={4} to={92} y={120} size={62} />
      <Cap text="Save the ones you like. Free." from={96} to={188} y={120} size={62} />
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, 16, EASE.out);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}, #06142a)`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: p, transform: `scale(${mix(0.9, 1, p)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        <Mark size={200} color={INK} />
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 120, color: INK, letterSpacing: '-0.01em' }}>Universo</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: GOLD, letterSpacing: '0.04em' }}>universo-edu.com · free</div>
      </div>
    </AbsoluteFill>
  );
};

const Flash: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = f < at ? ramp(f, at - 3, 3, EASE.out) : 1 - ramp(f, at, 7, EASE.out);
  return <AbsoluteFill style={{ background: '#fff', opacity: o * 0.9, pointerEvents: 'none' }} />;
};

export const Sieve: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <FontFaces />
    <Sequence from={0} durationInFrames={T.ui[0]}><SieveScene /></Sequence>
    <Sequence from={T.ui[0]} durationInFrames={T.ui[1] - T.ui[0]}><UI /></Sequence>
    <Sequence from={T.end[0]} durationInFrames={T.end[1] - T.end[0]}><End /></Sequence>
    <Sequence from={0} durationInFrames={T.ui[0]}>
      <Counter />
      <Cap text="Sorting 2,899 universities until only mine are left" from={0} to={104} />
      <Cap text="Only Computer Science" from={104} to={206} />
      <Cap text="Only Master's" from={206} to={300} />
      <Cap text="Only Italy" from={300} to={352} />
      <Cap text="27 left. Straight into my phone." from={352} to={402} />
    </Sequence>
    <Flash at={T.ui[0]} />
    <AbsoluteFill style={{ pointerEvents: 'none' }}><Grain opacity={0.05} /></AbsoluteFill>
  </AbsoluteFill>
);
