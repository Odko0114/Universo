// Universo "PERFECT FIT" reel — 1080×1920, 30fps (2026-12-16).
// Hook (satisfying shape-sorter): a Nigerian passport block, already falling at frame 0, is tried
// in three holes of a wooden sorter board. The round hole (Invest Your Talent in Italy) and the
// triangle (VLIR-UOS, Belgium) don't take it — clunk, wobble, red stamp. The passport-shaped slot
// (Swedish Institute, Sweden) takes it: slow alignment, then a flush, satisfying sink.
// Transition out of the hook: the passport pops back up, grows into a phone and its cover swings
// open — the inside page IS the real /scholarships-for/nigeria page → zoom into the screen.
// Facts (re-checked on the official pages 2026-12-16): Nigeria is NOT in VLIR-UOS's 25-country
// list (vliruos.be/icp-connect-scholarship-country-list) nor IYT's 2026-27 list of 23
// (investyourtalent.esteri.it current-call); it IS on SI's 34-country list (si.se SISGP page).
// The live page says "10 schemes you can apply for … and 2 popular ones that are not open to you."
// Page capture: tools/cap_fit.mjs (local server on origin/main). Music: "Retro Quirky Fun Upbeat"
// (Pixabay, free licence; first 20 s). SFX: tools/fit_sfx.py (own synthesis).
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { EASE, Grain, mix, ramp } from './fixtures/Polish';
import { FontFaces, Mark, SANS, SERIF } from './Reel';

const NAVY = '#0B1F3A';
const GOLD = '#e9b949';
const INK = '#f4f1ea';
const PASS = '#0f5c36';

export const FT = { imp1: 13, imp2: 66, sink: 147, rise: [178, 200], open: [188, 210], zoom: [212, 250], page: [250, 430], end: [430, 492] } as const;
export const FIT_TOTAL = 492;

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// passport block (at board level) and hole geometry
const PW = 220, PHH = 310;
const A = { x: 300, y: 735 }, B = { x: 780, y: 735 }, C = { x: 540, y: 1282 };
const BOARD = { l: 60, t: 470, w: 960, h: 1170 };

// peg motion: x, y, z (height, 0 = resting on board, <0 = sunk), rot (deg)
const peg = (f: number) => {
  let x = A.x, y = A.y, z = 0, rot = -4;
  if (f < FT.imp1) {
    const t = f / FT.imp1; z = 0.62 * (1 - t * t); rot = mix(-9, -4, t);
  } else if (f < 34) {
    const d = f - FT.imp1; z = 0.07 * Math.abs(Math.sin(d * 0.5)) * Math.exp(-d / 4.5); rot = -4 + 7 * Math.exp(-d / 5) * Math.sin(d * 1.25);
  } else if (f < 56) {
    const t = ramp(f, 34, 22, EASE.smooth); x = mix(A.x, B.x, t); y = A.y - 40 * Math.sin(Math.PI * t); z = 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 0.4 * t; rot = mix(-4, 9, t);
    z = Math.max(z, 0);
  } else if (f < FT.imp2) {
    const t = (f - 56) / (FT.imp2 - 56); x = B.x; y = B.y; z = 0.45 * (1 - t * t); rot = 9;
  } else if (f < 84) {
    const d = f - FT.imp2; x = B.x; y = B.y; z = 0.07 * Math.abs(Math.sin(d * 0.5)) * Math.exp(-d / 4.5); rot = 9 + 6 * Math.exp(-d / 5) * Math.sin(d * 1.3);
  } else if (f < 108) {
    const t = ramp(f, 84, 24, EASE.smooth); x = mix(B.x, C.x, t); y = mix(B.y, C.y, t); z = mix(0, 0.38, Math.min(1, t * 1.6)); rot = mix(9, 24, t);
  } else if (f < 136) {
    const d = f - 108; x = C.x + 6 * Math.exp(-d / 8) * Math.sin(d * 0.5); y = C.y; z = mix(0.38, 0.3, d / 28);
    rot = 24 * Math.exp(-d / 7) * Math.cos(d * 0.42);
  } else if (f < FT.sink) {
    const t = (f - 136) / (FT.sink - 136); x = C.x; y = C.y; z = 0.3 * (1 - t * t); rot = 0;
  } else if (f < FT.rise[0]) {
    x = C.x; y = C.y; rot = 0; z = -ramp(f, FT.sink, 5, EASE.out);
  } else {
    x = C.x; y = C.y; rot = 0; z = mix(-1, 0.25, ramp(f, FT.rise[0], 12, EASE.overshoot));
  }
  return { x, y, z, rot };
};

const impacts = [FT.imp1, FT.imp2, FT.sink];
const shakeAt = (f: number) => {
  let x = 0, y = 0;
  impacts.forEach((fi, j) => {
    const d = f - fi; if (d < 0 || d > 14) return;
    const a = (j === 2 ? 9 : 6) * Math.exp(-d / 3.5);
    x += a * Math.sin(d * 2.4 + j); y += a * 0.8 * Math.cos(d * 3.1 + j);
  });
  return { x, y };
};

const woodTable = `repeating-linear-gradient(92deg, rgba(0,0,0,0.05) 0 3px, transparent 3px 19px, rgba(255,255,255,0.03) 19px 23px, transparent 23px 47px), linear-gradient(180deg, #5b3b22, #3d2715 70%, #2c1b0e)`;
const woodBoard = `repeating-linear-gradient(1deg, rgba(120,70,20,0.10) 0 2px, transparent 2px 14px, rgba(255,240,210,0.06) 14px 17px, transparent 17px 31px), linear-gradient(160deg, #e6c18c 0%, #d4a466 45%, #c38f50 100%)`;
const holeFill = 'radial-gradient(120% 120% at 60% 70%, #3a2412 0%, #1a0e05 55%, #0b0602 100%)';
const holeShadow = 'inset 14px 18px 22px rgba(0,0,0,0.85), inset -3px -4px 0 rgba(255,230,190,0.35)';

const Plate: React.FC<{ x: number; y: number; title: string; sub: string; stamp?: number; ok?: number }> = ({ x, y, title, sub, stamp = 0, ok = 0 }) => (
  <div style={{ position: 'absolute', left: x - 210, top: y, width: 420, height: 92, borderRadius: 12, background: 'linear-gradient(180deg, #e9cf86, #b88f3a)', boxShadow: '0 4px 0 #7a5a1c, 0 10px 18px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, color: '#3b2a0b', letterSpacing: '0.02em', textShadow: '0 1px 0 rgba(255,255,255,0.45)' }}>{title}</div>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: '#5a4313', letterSpacing: '0.12em' }}>{sub}</div>
    {stamp > 0 && (
      <div style={{ position: 'absolute', left: 20, right: 20, top: 100, height: 46, borderRadius: 10, transform: `scale(${mix(1.6, 1, stamp)}) rotate(${mix(-6, -2, stamp)}deg)`, opacity: clamp(stamp * 1.4, 0, 1), background: '#e03131', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 28, letterSpacing: '0.03em', boxShadow: '0 6px 14px rgba(0,0,0,0.35)' }}>✗ NOT OPEN TO NIGERIA</div>
    )}
    {ok > 0 && (
      <div style={{ position: 'absolute', left: 20, right: 20, top: 100, height: 46, borderRadius: 10, transform: `scale(${mix(1.6, 1, ok)}) rotate(${mix(-6, -2, ok)}deg)`, opacity: clamp(ok * 1.4, 0, 1), background: '#2b8a3e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 28, letterSpacing: '0.03em', boxShadow: '0 6px 14px rgba(0,0,0,0.35)' }}>✓ OPEN TO NIGERIA</div>
    )}
  </div>
);

const Board: React.FC<{ f: number }> = ({ f }) => {
  const s1 = ramp(f, FT.imp1 + 3, 7, EASE.snappy) * (f >= FT.imp1 + 3 ? 1 : 0);
  const s2 = ramp(f, FT.imp2 + 3, 7, EASE.snappy) * (f >= FT.imp2 + 3 ? 1 : 0);
  const ok = ramp(f, FT.sink + 4, 8, EASE.snappy) * (f >= FT.sink + 4 ? 1 : 0);
  const glow = f >= FT.sink ? Math.exp(-(f - FT.sink) / 14) : 0;
  return (
    <div style={{ position: 'absolute', left: BOARD.l, top: BOARD.t, width: BOARD.w, height: BOARD.h, borderRadius: 34, background: woodBoard, boxShadow: '0 40px 60px -10px rgba(0,0,0,0.7), inset 0 3px 0 rgba(255,240,210,0.7), inset 0 -8px 0 rgba(90,50,15,0.45)' }}>
      {/* round hole */}
      <div style={{ position: 'absolute', left: A.x - BOARD.l - 150, top: A.y - BOARD.t - 150, width: 300, height: 300, borderRadius: 150, background: holeFill, boxShadow: holeShadow }} />
      {/* triangle hole */}
      <svg style={{ position: 'absolute', left: B.x - BOARD.l - 175, top: B.y - BOARD.t - 160, overflow: 'visible' }} width={350} height={320}>
        <defs>
          <radialGradient id="th" cx="0.6" cy="0.7" r="0.9"><stop offset="0" stopColor="#3a2412" /><stop offset="0.6" stopColor="#1a0e05" /><stop offset="1" stopColor="#0b0602" /></radialGradient>
          <linearGradient id="te" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.9" /><stop offset="1" stopColor="#ffe6be" stopOpacity="0.35" /></linearGradient>
        </defs>
        <polygon points="175,8 342,312 8,312" fill="url(#th)" stroke="url(#te)" strokeWidth={6} strokeLinejoin="round" />
      </svg>
      {/* passport slot */}
      <div style={{ position: 'absolute', left: C.x - BOARD.l - (PW + 8) / 2, top: C.y - BOARD.t - (PHH + 8) / 2, width: PW + 8, height: PHH + 8, borderRadius: 22, background: holeFill, boxShadow: `${holeShadow}, 0 0 ${50 * glow}px ${16 * glow}px rgba(255,214,102,${0.85 * glow})` }} />
      <Plate x={A.x - BOARD.l} y={968 - BOARD.t} title="INVEST YOUR TALENT" sub="ITALY" stamp={s1} />
      <Plate x={B.x - BOARD.l} y={968 - BOARD.t} title="VLIR-UOS" sub="BELGIUM" stamp={s2} />
      <Plate x={C.x - BOARD.l} y={1462 - BOARD.t} title="SWEDISH INSTITUTE" sub="SWEDEN" ok={ok} />
    </div>
  );
};

const Cover: React.FC<{ w: number; h: number; open?: number }> = ({ w, h, open = 0 }) => {
  const k = w / PW;
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '0% 50%', transform: `perspective(1800px) rotateY(${(-170 * open).toFixed(2)}deg)`, backfaceVisibility: 'hidden', borderRadius: 16 * k, background: `linear-gradient(135deg, #187245 0%, ${PASS} 55%, #0b4528 100%)`, boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.18), inset 0 -3px 0 rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: `${30 * k}px ${14 * k}px ${34 * k}px`, overflow: 'hidden' }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 17 * k, color: '#e9cf86', letterSpacing: '0.08em', textAlign: 'center', lineHeight: 1.3 }}>FEDERAL REPUBLIC<br />OF NIGERIA</div>
      <div style={{ width: 74 * k, height: 74 * k, borderRadius: 37 * k, border: `${4 * k}px solid #e9cf86`, opacity: 0.85 }} />
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24 * k, color: '#e9cf86', letterSpacing: '0.18em' }}>PASSPORT</div>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.0) 30%, rgba(255,255,255,0.13) 45%, rgba(255,255,255,0) 60%)' }} />
    </div>
  );
};

// phone geometry (final) — screen maps to full 1080 width at the end of the zoom
const PH = { l: 280, t: 390, w: 520, h: 1090, b: 18 } as const;
const SCR = { x: PH.l + PH.b, y: PH.t + PH.b, w: PH.w - 2 * PH.b, h: PH.h - 2 * PH.b };
const ZF = 1080 / SCR.w;

const Peg: React.FC<{ f: number }> = ({ f }) => {
  const { x, y, z, rot } = peg(f);
  // morph into a phone after the pop
  const m = f >= FT.rise[0] ? ramp(f, FT.rise[0] + 4, 18, EASE.swift) : 0;
  const zz = m > 0 ? mix(z, 0, m) : z;
  const sc = 1 + 0.5 * Math.max(zz, 0) + 0.035 * Math.min(zz, 0);
  const w = mix(PW * sc, PH.w, m), h = mix(PHH * sc, PH.h, m);
  const cx = mix(x, PH.l + PH.w / 2, m), cy = mix(y - 70 * Math.max(zz, 0), PH.t + PH.h / 2, m);
  const up = Math.max(zz, 0);
  const sunk = Math.max(0, -zz);
  const shadow = sunk > 0 ? `inset 0 0 0 rgba(0,0,0,0)` : `${(14 + 80 * up).toFixed(1)}px ${(20 + 100 * up).toFixed(1)}px ${(12 + 50 * up).toFixed(1)}px rgba(0,0,0,${(0.55 - 0.2 * up).toFixed(3)})`;
  const thick = (1 - sunk) * 12 * sc * (1 - m);
  const open = ramp(f, FT.open[0], FT.open[1] - FT.open[0], EASE.smooth);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `rotate(${rot.toFixed(3)}deg)` }}>
      {/* side / thickness */}
      <div style={{ position: 'absolute', left: thick * 0.7, top: thick, width: w, height: h, borderRadius: mix(16, 62, m) * (w / PW > 1 ? 1 : 1), background: '#07301b', boxShadow: shadow, opacity: m > 0.6 ? 0 : 1 }} />
      {/* phone underneath the cover */}
      {m > 0 && (
        <div style={{ position: 'absolute', inset: 0, borderRadius: mix(16, 62, m), background: '#0d0f14', overflow: 'hidden', boxShadow: `0 40px 90px -20px rgba(0,0,0,0.8), 0 0 ${60 * m}px rgba(233,185,73,${0.35 * m})` }}>
          <div style={{ position: 'absolute', left: (PH.b / PH.w) * w, top: (PH.b / PH.h) * h, width: w - (2 * PH.b * w) / PH.w, height: h - (2 * PH.b * h) / PH.h, borderRadius: mix(10, 46, m), overflow: 'hidden', background: '#fff' }}>
            <Img src={staticFile('fit/ng.png')} style={{ position: 'absolute', left: 0, top: 0, width: '100%' }} />
          </div>
        </div>
      )}
      {open < 0.999 && <Cover w={w} h={h} open={open} />}
      {/* sunk: dark gap ring */}
      {sunk > 0 && <div style={{ position: 'absolute', inset: -4, borderRadius: 20, boxShadow: `inset 0 0 0 4px rgba(10,5,2,${0.9 * sunk}), inset 8px 10px 14px rgba(0,0,0,${0.45 * sunk})` }} />}
    </div>
  );
};

const Dust: React.FC<{ f: number }> = ({ f }) => (
  <>
    {impacts.map((fi, j) => {
      const d = f - fi; if (d < 0 || d > 26) return null;
      const P = j === 2 ? C : j === 0 ? A : B;
      const n = j === 2 ? 34 : 16;
      return Array.from({ length: n }).map((_, q) => {
        const ang = (q / n) * Math.PI * 2 + hash(j * 31 + q) * 0.4;
        const sp = (j === 2 ? 11 : 7) * (0.5 + hash(j * 17 + q));
        const r0 = j === 2 ? 170 : 150;
        const px = P.x + Math.cos(ang) * (r0 + sp * d * 1.2);
        const py = P.y + Math.sin(ang) * (r0 * 1.2 + sp * d) - 0.25 * d * d * (j === 2 ? 0 : 1);
        const s = (j === 2 ? 10 : 7) + hash(q + j) * 8;
        const col = j === 2 ? (q % 3 ? '#ffe08a' : '#fff6d5') : '#e8cfa3';
        return <div key={`${j}-${q}`} style={{ position: 'absolute', left: px - s / 2, top: py - s / 2, width: s, height: s, borderRadius: s, background: col, opacity: clamp(1 - d / 26, 0, 1) * (j === 2 ? 0.95 : 0.6), filter: j === 2 ? 'blur(0.5px)' : 'blur(1.5px)' }} />;
      });
    })}
  </>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sh = shakeAt(f);
  const zk = ramp(f, FT.zoom[0], FT.zoom[1] - FT.zoom[0], (t) => t * t * (3 - 2 * t));
  const z = mix(1, ZF, zk);
  const tx = mix(0, -SCR.x * ZF, zk), ty = mix(0, -SCR.y * ZF, zk);
  const fade = 1 - ramp(f, FT.rise[0] + 6, 26, EASE.out) * 0.75;
  const fade2 = 1 - ramp(f, FT.zoom[0] + 4, 20, EASE.out);
  return (
    <AbsoluteFill style={{ background: woodTable, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${(tx + sh.x).toFixed(2)}px, ${(ty + sh.y).toFixed(2)}px) scale(${z.toFixed(4)})` }}>
        <div style={{ opacity: fade * fade2 }}><Board f={f} /></div>
        <Dust f={f} />
        <Peg f={f} />
      </div>
      <AbsoluteFill style={{ background: 'radial-gradient(90% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', opacity: fade2 }} />
      <AbsoluteFill style={{ background: '#fff', opacity: f >= FT.sink ? 0.35 * Math.exp(-(f - FT.sink) / 3) : 0 }} />
    </AbsoluteFill>
  );
};

const Cap: React.FC<{ text: string; from: number; to: number; y?: number; size?: number; pill?: boolean; color?: string }> = ({ text, from, to, y = 200, size = 74, pill, color = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const pop = mix(0.86, 1, ramp(f, from, 6, EASE.snappy));
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', transform: `scale(${pop})` }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.16, color, letterSpacing: '-0.01em', ...(pill ? { background: 'rgba(11,31,58,0.94)', padding: '18px 30px', borderRadius: 22, display: 'inline-block', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.45)' } : { WebkitTextStroke: '12px #000', paintOrder: 'stroke fill' }) }}>{text}</span>
    </div>
  );
};

// Real page, full screen; starts exactly where the zoom into the phone screen ended.
// Capture is 390 css px ×3. Hold on the title + "10 … 2 …" line, glide to the SI entry,
// then rush down to "Not open to Nigerian citizens" (css y 2883) — the two holes that didn't fit.
const Page: React.FC = () => {
  const f = useCurrentFrame();
  const s = 1080 / 1170;
  const scroll = mix(0, 1350, ramp(f, 40, 30, EASE.smooth)) + mix(0, 8580 - 1350, ramp(f, 96, 26, EASE.smooth));
  return (
    <AbsoluteFill style={{ background: '#fff', overflow: 'hidden' }}>
      <Img src={staticFile('fit/ng.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, transform: `translateY(${(-scroll * s).toFixed(2)}px)` }} />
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
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: GOLD, textAlign: 'center', lineHeight: 1.35 }}>Which scholarships fit your passport<br />— Nigeria, India, Pakistan, Bangladesh,<br />Egypt, Iran, Morocco, Kenya</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: INK, opacity: 0.85 }}>universo-edu.com · free</div>
      </div>
    </AbsoluteFill>
  );
};

export const Fit: React.FC = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 6, FIT_TOTAL - 30, FIT_TOTAL], [0, 0.42, 0.5, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <FontFaces />
      <Audio src={staticFile('fit/music-retro-quirky.mp3')} volume={vol} />
      <Audio src={staticFile('fit/sfx.wav')} volume={0.95} />
      <Sequence from={0} durationInFrames={FT.page[0]}><Hook /></Sequence>
      <Sequence from={FT.page[0]} durationInFrames={FT.page[1] - FT.page[0]}><Page /></Sequence>
      <Sequence from={FT.end[0]} durationInFrames={FT.end[1] - FT.end[0]}><End /></Sequence>
      <Cap text="Will a Nigerian passport fit?" from={0} to={84} y={190} />
      <Cap text="Sweden…?" from={84} to={FT.sink} y={190} size={92} />
      <Cap text="PERFECT FIT." from={FT.sink + 2} to={FT.zoom[0] + 6} y={180} size={120} color="#ffe08a" />
      <Cap text="10 you can apply for. 2 you can't." from={FT.page[0] + 8} to={FT.page[0] + 92} y={1560} size={54} pill />
      <Cap text="Eligibility from each official page." from={FT.page[0] + 92} to={FT.page[0] + 128} y={1560} size={52} pill />
      <Cap text="Your passport → universo-edu.com" from={FT.page[0] + 128} to={FT.page[1]} y={1560} size={52} pill />
      <AbsoluteFill style={{ pointerEvents: 'none' }}><Grain opacity={0.04} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
