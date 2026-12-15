// Universo "HYDRAULIC PRESS" reel — 1080×1920, 30fps (2026-12-15).
// Hook (satisfying): a hydraulic press, already moving at frame 0, crushes a stack of 14 browser
// tabs (the scholarship searches a Pakistani student has open). Each tab buckles with a crunch,
// the "TABS OPEN" counter on the anvil drops 47 → 1. The press lifts: the flattened slab pops up
// into a phone showing the real page → zoom into the screen → real /scholarships-for/pakistan.
// Plan (cards, crush curve, collapse frames) in src/press.json from tools/press_plan.mjs.
// Page capture: tools/cap_press.mjs (local server on origin/main, 2026-12-15). Every claim in the
// captions is on that page: "9 schemes you can apply for as a Pakistani citizen, and 3 popular ones
// that are not open to you. Eligibility is taken from each scheme's official page."
// Music: "Lofi Reel" (Pixabay, free licence). SFX: tools/press_sfx.py (own synthesis).
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { EASE, Grain, mix, ramp } from './fixtures/Polish';
import { FontFaces, Mark, SANS, SERIF } from './Reel';
import PLAN from './press.json';

const NAVY = '#0B1F3A';
const GOLD = '#e9b949';
const INK = '#f4f1ea';
const P = PLAN as any;
const { N, PITCH, HMIN, ANVIL, H0, HF, FC, FE, per } = P as Record<string, number>;
const CARDS = P.cards as { title: string; acc: string; dx: number; rot: number; k: number }[];
const EVENTS = P.events as { f: number; card: number }[];

export const T = { hold: 168, lift: [188, 214], morph: [208, 244], zoom: [246, 288], page: [288, 458], end: [458, 520] } as const;
export const PRESS_TOTAL = 520;

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const crushD = (f: number) => {
  const t = clamp((f - FC) / (FE - FC), 0, 1);
  return (H0 - HF) * clamp(t + 0.012 * Math.sin(t * 2 * Math.PI * 9), 0, 1);
};
const PLATE_H = 130;
const plateBottom = (f: number) => {
  if (f < FC) return ANVIL - H0 - (FC - f) * 6;
  const crushed = ANVIL - H0 + crushD(f);
  return mix(crushed, 250, ramp(f, T.lift[0], T.lift[1] - T.lift[0], EASE.swift));
};
const thick = (i: number, f: number) => PITCH - clamp(crushD(f) - CARDS[i].k * per, 0, per);

// deterministic pseudo-random
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const shakeAt = (f: number) => {
  let x = 0, y = 0;
  EVENTS.forEach((e, j) => {
    const d = f - e.f;
    if (d < 0 || d > 14) return;
    const a = (j === EVENTS.length - 1 ? 16 : 7) * Math.exp(-d / 4);
    x += a * Math.sin(d * 2.3 + j); y += a * 0.7 * Math.cos(d * 2.9 + j);
  });
  return { x, y };
};

const TabCard: React.FC<{ i: number; bottom: number; t: number }> = ({ i, bottom, t }) => {
  const c = CARDS[i];
  const hb = t >= 12 ? t - 8 : t * 0.8;
  const sq = clamp(hb / 64, 0, 1);
  const w = 660 * (1 + 0.16 * (1 - sq));
  const left = 540 + c.dx * (0.4 + 0.6 * sq) - w / 2;
  return (
    <div style={{ position: 'absolute', left, top: bottom - hb, width: w, height: hb, transform: `rotate(${(c.rot * sq).toFixed(3)}deg)` }}>
      <div style={{ position: 'absolute', left: 0, bottom: 0, width: w, height: 64, transformOrigin: '50% 100%', transform: `scaleY(${sq.toFixed(4)})`, background: '#fbfbfc', borderRadius: '16px 16px 6px 6px', boxShadow: '0 10px 24px -8px rgba(0,0,0,0.55), inset 0 -2px 0 rgba(0,0,0,0.08)', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px 0 30px' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, background: c.acc }} />
        <div style={{ width: 28, height: 28, borderRadius: 14, background: c.acc, flex: 'none', boxShadow: 'inset 0 0 0 5px rgba(255,255,255,0.55)' }} />
        <div style={{ flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: 29, color: '#202124', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title}</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color: '#9aa0a6' }}>×</div>
        <div style={{ position: 'absolute', inset: 0, background: c.acc, opacity: (1 - sq) * 0.85 }} />
      </div>
    </div>
  );
};

const Fragments: React.FC<{ f: number; cardY: (i: number) => number }> = ({ f, cardY }) => (
  <>
    {EVENTS.map((e, j) => {
      const d = f - e.f;
      if (d < 0 || d > 30) return null;
      const c = CARDS[e.card];
      const n = j === EVENTS.length - 1 ? 22 : 12;
      return Array.from({ length: n }).map((_, q) => {
        const r1 = hash(j * 97 + q), r2 = hash(j * 131 + q * 7), r3 = hash(j * 53 + q * 13);
        const side = q % 2 ? 1 : -1;
        const vx = side * (6 + r1 * 13), vy = -(3 + r2 * 10);
        const x = 540 + side * (330 + r3 * 40) + vx * d;
        const y = cardY(e.card) + vy * d + 0.45 * d * d;
        const w = 10 + r2 * 18, h = 5 + r1 * 8;
        return <div key={`${j}-${q}`} style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: q % 3 ? c.acc : '#fbfbfc', opacity: 1 - d / 30, transform: `rotate(${(d * (r3 - 0.5) * 40).toFixed(1)}deg)`, borderRadius: 2 }} />;
      });
    })}
  </>
);

const Steam: React.FC<{ f: number }> = ({ f }) => {
  const d = f - T.hold;
  if (d < 0 || d > 50) return null;
  return (
    <>
      {Array.from({ length: 10 }).map((_, q) => {
        const side = q % 2 ? 1 : -1;
        const dd = d - q * 2;
        if (dd < 0) return null;
        const x = 540 + side * (360 + dd * (3 + hash(q) * 3));
        const y = plateBottom(f) - 40 - dd * (2 + hash(q + 9) * 2);
        const s = 40 + dd * 4;
        return <div key={q} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: s, background: 'rgba(235,240,248,0.5)', filter: 'blur(14px)', opacity: clamp(1 - dd / 34, 0, 1) }} />;
      })}
    </>
  );
};

const steel = (dir = '90deg') => `linear-gradient(${dir}, #5d636d 0%, #c9ced6 22%, #8b929d 48%, #e7eaee 62%, #6b717b 100%)`;

const Machine: React.FC<{ f: number }> = ({ f }) => {
  const pb = plateBottom(f);
  const D = crushD(f);
  const k = clamp(D / (H0 - HF), 0, 1);
  const done = EVENTS.filter((e) => e.f <= f).length;
  const count = done >= N ? 1 : 47 - Math.round((46 * done) / N);
  const lastE = EVENTS.filter((e) => e.f <= f).pop();
  const pop = lastE ? 1 + 0.25 * Math.exp(-(f - lastE.f) / 4) : 1;
  const needle = -125 + 250 * k * (1 - ramp(f, T.lift[0], 20, EASE.smooth)) + (k > 0 && f < T.lift[0] ? Math.sin(f * 1.7) * 2.5 : 0);
  return (
    <>
      {/* columns */}
      <div style={{ position: 'absolute', left: 70, top: 120, width: 80, height: 1620, background: steel(), borderRadius: 8, boxShadow: '0 0 40px rgba(0,0,0,0.6)' }} />
      <div style={{ position: 'absolute', left: 930, top: 120, width: 80, height: 1620, background: steel(), borderRadius: 8, boxShadow: '0 0 40px rgba(0,0,0,0.6)' }} />
      {/* rod */}
      <div style={{ position: 'absolute', left: 495, top: 200, width: 90, height: Math.max(0, pb - PLATE_H - 200), background: 'linear-gradient(90deg, #7d838c, #f4f6f8 35%, #a5abb4 60%, #6c727b)' }} />
      {/* top beam + cylinder */}
      <div style={{ position: 'absolute', left: 40, top: 40, width: 1000, height: 120, background: steel('180deg'), borderRadius: 10, boxShadow: '0 20px 40px rgba(0,0,0,0.6)' }} />
      <div style={{ position: 'absolute', left: 405, top: 150, width: 270, height: 80, background: steel(), borderRadius: '0 0 18px 18px' }} />
      {/* plate */}
      <div style={{ position: 'absolute', left: 175, top: pb - PLATE_H, width: 730, height: PLATE_H, background: steel('180deg'), borderRadius: 8, boxShadow: '0 30px 50px -10px rgba(0,0,0,0.75)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 26, background: 'repeating-linear-gradient(-45deg, #f2c12e 0 26px, #111 26px 52px)' }} />
      </div>
      {/* anvil */}
      <div style={{ position: 'absolute', left: 150, top: ANVIL, width: 780, height: 240, background: 'linear-gradient(180deg, #a9afb8 0%, #646a73 12%, #3c4149 100%)', borderRadius: 10, boxShadow: '0 -2px 0 #d6dae0 inset' }}>
        <div style={{ position: 'absolute', left: 40, top: 46, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: '0.14em', color: '#c9ced6' }}>TABS OPEN</div>
        <div style={{ position: 'absolute', left: 40, top: 80, minWidth: 210, height: 120, borderRadius: 14, background: '#0c0f13', boxShadow: 'inset 0 0 0 4px #22272e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: 104, color: count === 1 ? '#69db7c' : '#ff6b6b', transform: `scale(${pop.toFixed(3)})`, textShadow: `0 0 18px ${count === 1 ? 'rgba(105,219,124,0.7)' : 'rgba(255,107,107,0.7)'}` }}>{count}</span>
        </div>
        {/* gauge */}
        <div style={{ position: 'absolute', left: 560, top: 30, width: 180, height: 180, borderRadius: 90, background: 'radial-gradient(circle, #f4f1ea 0 62%, #2a2f36 63% 70%, #9aa1ab 71%)' }}>
          <div style={{ position: 'absolute', left: 22, top: 22, width: 136, height: 136, borderRadius: 68, background: 'conic-gradient(from 235deg, #51cf66 0 90deg, #fcc419 90deg 170deg, #fa5252 170deg 250deg, transparent 250deg)', WebkitMask: 'radial-gradient(circle, transparent 0 52px, #000 53px 64px, transparent 65px)', mask: 'radial-gradient(circle, transparent 0 52px, #000 53px 64px, transparent 65px)' }} />
          <div style={{ position: 'absolute', left: 87, top: 26, width: 6, height: 66, background: '#c92a2a', borderRadius: 3, transformOrigin: '50% 64px', transform: `rotate(${needle.toFixed(2)}deg)` }} />
          <div style={{ position: 'absolute', left: 78, top: 78, width: 24, height: 24, borderRadius: 12, background: '#2a2f36' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 18, color: '#2a2f36', letterSpacing: '0.12em' }}>BAR</div>
        </div>
      </div>
    </>
  );
};

// phone geometry (final) — screen maps to full 1080 width at the end of the zoom
const PH = { l: 280, t: 390, w: 520, h: 1090, b: 18 } as const;
const SCR = { x: PH.l + PH.b, y: PH.t + PH.b, w: PH.w - 2 * PH.b, h: PH.h - 2 * PH.b };
const ZF = 1080 / SCR.w;

const Slab: React.FC<{ f: number }> = ({ f }) => {
  // flattened stack → phone (overshoot pop)
  const k = ramp(f, T.morph[0], T.morph[1] - T.morph[0], EASE.overshoot);
  const kl = clamp(k, 0, 1.2);
  const slab = { l: 200, t: ANVIL - HF, w: 680, h: HF };
  const l = mix(slab.l, PH.l, kl), t = mix(slab.t, PH.t, kl), w = mix(slab.w, PH.w, kl), h = mix(slab.h, PH.h, kl);
  const strips = 1 - ramp(f, T.morph[0] + 4, 12, EASE.out);
  const bez = ramp(f, T.morph[0] + 3, 10, EASE.out);
  const scr = ramp(f, T.morph[0] + 10, 14, EASE.out);
  return (
    <div style={{ position: 'absolute', left: l, top: t, width: w, height: h, borderRadius: mix(4, 62, clamp(kl, 0, 1)), overflow: 'hidden', boxShadow: `0 40px 90px -20px rgba(0,0,0,${0.8 * bez}), 0 0 ${60 * scr}px rgba(233,185,73,${0.35 * scr})` }}>
      <div style={{ position: 'absolute', inset: 0, background: '#0d0f14', opacity: bez }} />
      <div style={{ position: 'absolute', left: (PH.b / PH.w) * w, top: (PH.b / PH.h) * h, width: w - (2 * PH.b * w) / PH.w, height: h - (2 * PH.b * h) / PH.h, borderRadius: mix(2, 46, clamp(kl, 0, 1)), overflow: 'hidden', background: '#fff', opacity: scr }}>
        <Img src={staticFile('press/pk.png')} style={{ position: 'absolute', left: 0, top: 0, width: '100%' }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column-reverse', opacity: strips }}>
        {CARDS.map((c, i) => <div key={i} style={{ flex: 1, background: i % 2 ? c.acc : '#eef0f3', borderTop: '1px solid rgba(0,0,0,0.25)' }} />)}
      </div>
    </div>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sh = shakeAt(f);
  // bottom of card i: stack built from the anvil upward
  const bottoms: number[] = [];
  let y = ANVIL;
  for (let i = 0; i < N; i++) { bottoms.push(y); y -= thick(i, f); }
  const cardY = (i: number) => bottoms[i] - 6;
  const zk = ramp(f, T.zoom[0], T.zoom[1] - T.zoom[0], (t) => t * t * (3 - 2 * t));
  const z = mix(1, ZF, zk);
  const tx = mix(0, -SCR.x * ZF, zk), ty = mix(0, -SCR.y * ZF, zk);
  const machineFade = 1 - ramp(f, T.zoom[0] + 4, 22, EASE.out);
  const preTremble = f < FC ? Math.sin(f * 3.1) * 1.2 : 0;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(120% 80% at 50% 45%, #2a2f38 0%, #14171c 60%, #0a0c0f 100%)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${(tx + sh.x).toFixed(2)}px, ${(ty + sh.y).toFixed(2)}px) scale(${z.toFixed(4)})` }}>
        {/* floor */}
        <div style={{ position: 'absolute', left: -200, top: 1700, width: 1480, height: 400, background: 'linear-gradient(180deg, #1b1e24, #0b0d10)', opacity: machineFade }} />
        <div style={{ opacity: machineFade }}><Machine f={f} /></div>
        {f < T.morph[0] + 2 && CARDS.map((_, i) => <TabCard key={i} i={i} bottom={bottoms[i] + preTremble * (i % 2 ? 1 : -1)} t={thick(i, f)} />)}
        {f >= T.morph[0] && <Slab f={f} />}
        <Fragments f={f} cardY={cardY} />
        <Steam f={f} />
      </div>
      {/* flash at the pop */}
      <AbsoluteFill style={{ background: '#fff', opacity: 0.5 * Math.exp(-Math.max(0, f - (T.morph[0] + 6)) / 3) * (f >= T.morph[0] + 6 ? 1 : 0) }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%)', opacity: machineFade }} />
    </AbsoluteFill>
  );
};

const Cap: React.FC<{ text: string; from: number; to: number; y?: number; size?: number; pill?: boolean }> = ({ text, from, to, y = 200, size = 70, pill }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const pop = mix(0.86, 1, ramp(f, from, 6, EASE.snappy));
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', transform: `scale(${pop})` }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.16, color: '#fff', letterSpacing: '-0.01em', ...(pill ? { background: 'rgba(11,31,58,0.94)', padding: '18px 30px', borderRadius: 22, display: 'inline-block', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.45)' } : { WebkitTextStroke: '12px #000', paintOrder: 'stroke fill' }) }}>{text}</span>
    </div>
  );
};

// Real page, full screen; starts exactly where the zoom into the phone screen ended.
const Page: React.FC = () => {
  const f = useCurrentFrame();
  const s = 1080 / 1170;
  // capture px (×3 css): hold on the title + "9 … 3 …" line, then glide down the "You can apply" list
  const scroll = mix(0, 900, ramp(f, 34, 34, EASE.inOut)) + mix(0, 2700, ramp(f, 92, 50, EASE.inOut));
  return (
    <AbsoluteFill style={{ background: '#fff', overflow: 'hidden' }}>
      <Img src={staticFile('press/pk.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, transform: `translateY(${(-scroll * s).toFixed(2)}px)` }} />
    </AbsoluteFill>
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
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: GOLD, textAlign: 'center', lineHeight: 1.35 }}>Scholarships for Pakistani students<br />— and India, Bangladesh, Nigeria,<br />Egypt, Iran, Morocco, Kenya</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: INK, opacity: 0.85 }}>universo-edu.com · free · link in bio</div>
      </div>
    </AbsoluteFill>
  );
};

export const Press: React.FC = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 6, PRESS_TOTAL - 30, PRESS_TOTAL], [0, 0.5, 0.6, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <FontFaces />
      <Audio src={staticFile('env/music-lofi-reel.mp3')} volume={vol} />
      <Audio src={staticFile('press/sfx.wav')} volume={0.95} />
      <Sequence from={0} durationInFrames={T.page[0]}><Hook /></Sequence>
      <Sequence from={T.page[0]} durationInFrames={T.page[1] - T.page[0]}><Page /></Sequence>
      <Sequence from={T.end[0]} durationInFrames={T.end[1] - T.end[0]}><End /></Sequence>
      <Cap text="Hydraulic press vs 47 scholarship tabs" from={0} to={96} />
      <Cap text="Pakistani students, this is your laptop" from={96} to={T.morph[0]} />
      <Cap text="47 tabs → 1 page" from={T.morph[0] + 6} to={T.zoom[1] - 4} size={84} y={170} />
      <Cap text="9 you can apply for. 3 you can't." from={T.page[0] + 10} to={T.page[0] + 84} y={1560} size={56} pill />
      <Cap text="Eligibility from each official page." from={T.page[0] + 84} to={T.page[0] + 130} y={1560} size={52} pill />
      <Cap text="Link in bio → universo-edu.com" from={T.page[0] + 130} to={T.page[1]} y={1560} size={52} pill />
      <AbsoluteFill style={{ pointerEvents: 'none' }}><Grain opacity={0.04} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
