// Universo "ENVELOPE" reel — 1080×1920, 30fps (2026-12-14).
// Hook (mystery): hands open a kraft envelope and pull out a blank card (Pexels 7317430).
// Freeze, push in, the deadlines write themselves onto the card in marker. Push into the
// white of the card → match cut to the white of the real /scholarship-deadlines page.
// Every date on the card is on that page (live, checked 2026-12-14):
//   Sweden (SISGP step 1: apply to a master's) 15 Jan 2027 · Finland joint application
//   7–21 Jan 2027 · Austria Ernst Mach semester grant 1 Feb 2027.
// Music: "Lofi Reel" (Pixabay, free licence) — public/env/music-lofi-reel.mp3.
import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { EASE, Grain, mix, ramp } from './fixtures/Polish';
import { FontFaces, Mark, SANS, SERIF } from './Reel';

const NAVY = '#0B1F3A';
const GOLD = '#e9b949';
const INK = '#f4f1ea';
const PEN = '#1a2a4f';

// output-frame timeline
export const E = { freeze: 169, push: [169, 205], write: 196, outro: [372, 404], page: [400, 566], end: [566, 626] } as const;
export const ENV_TOTAL = 626;
const RATE = 1.6; // footage speed before the freeze (segment starts 0.4 s in)

// card centre on the freeze frame (1080×1920 space) and where we push into the white
const CARD = { x: 470, y: 1135, rot: -6.4 };
const WHITE = { x: 640, y: 1150 };

const camera = (f: number) => {
  // push 1 → 1.85 around the card, then 1.85 → 14 into a blank white patch
  const k1 = ramp(f, E.push[0], E.push[1] - E.push[0], EASE.smooth);
  const k2 = ramp(f, E.outro[0], E.outro[1] - E.outro[0], (t) => t * t * t);
  const z = mix(mix(1, 1.85, k1), 14, k2);
  const cx = mix(mix(540, CARD.x, k1), WHITE.x, k2);
  const cy = mix(mix(960, CARD.y, k1), WHITE.y, k2);
  return { z, cx, cy };
};

const Line: React.FC<{ text: string; at: number; size: number; y: number; bold?: boolean; under?: boolean }> = ({ text, at, size, y, under }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 20, EASE.out);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, whiteSpace: 'nowrap', clipPath: `inset(-20px ${(100 - p * 100).toFixed(2)}% -20px -10px)` }}>
      <span style={{ fontFamily: 'Caveat', fontWeight: 700, fontSize: size, color: PEN, lineHeight: 1 }}>{text}</span>
      {under && <div style={{ position: 'absolute', left: 0, right: 8, bottom: -10, height: 5, borderRadius: 3, background: '#c0392b', opacity: 0.85 }} />}
    </div>
  );
};

const Writing: React.FC = () => (
  // card-local block, rotated with the card; left/top chosen to sit clear of the thumb
  <div style={{ position: 'absolute', left: CARD.x - 262, top: CARD.y - 118, width: 560, height: 260, transform: `rotate(${CARD.rot}deg) skewX(-4deg)`, transformOrigin: '50% 50%' }}>
    <Line text="Still open:" at={E.write} size={54} y={0} under />
    <Line text="Sweden — 15 Jan" at={E.write + 28} size={58} y={70} />
    <Line text="Finland — 7–21 Jan" at={E.write + 56} size={58} y={136} />
    <Line text="Austria — 1 Feb" at={E.write + 84} size={58} y={202} />
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { z, cx, cy } = camera(f);
  const whiteOut = ramp(f, E.outro[1] - 10, 10, EASE.out);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(540px, 960px) scale(${z.toFixed(4)}) translate(${-cx}px, ${-cy}px)` }}>
        {f < E.freeze ? (
          <OffthreadVideo src={staticFile('env/env.mp4')} startFrom={12} playbackRate={RATE} muted style={{ width: 1080, height: 1920 }} />
        ) : (
          <Img src={staticFile('env/freeze.png')} style={{ width: 1080, height: 1920 }} />
        )}
        {f >= E.freeze && <div style={{ opacity: 1 - ramp(f, E.outro[0], 12, EASE.out) }}><Writing /></div>}
      </div>
      {/* top shade so the caption reads over the footage */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 28%)', opacity: 1 - ramp(f, E.outro[0], 12, EASE.out) }} />
      <AbsoluteFill style={{ background: '#fff', opacity: whiteOut }} />
    </AbsoluteFill>
  );
};

const Cap: React.FC<{ text: string; from: number; to: number; y?: number; size?: number; pill?: boolean }> = ({ text, from, to, y = 190, size = 68, pill }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const pop = mix(0.86, 1, ramp(f, from, 6, EASE.snappy));
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', transform: `scale(${pop})` }}>
      <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.16, color: '#fff', letterSpacing: '-0.01em', ...(pill ? { background: 'rgba(11,31,58,0.94)', padding: '18px 30px', borderRadius: 22, display: 'inline-block', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.45)' } : { WebkitTextStroke: '12px #000', paintOrder: 'stroke fill' }) }}>{text}</span>
    </div>
  );
};

// Real page, full screen. Starts zoomed into its white body (matches the white card), pulls back, scrolls.
const PAGE_W = 1170; // capture width (390 css px × 3)
const Page: React.FC = () => {
  const f = useCurrentFrame();
  const s = 1080 / PAGE_W;
  const back = ramp(f, 0, 30, EASE.smooth);
  const z = mix(4.5, 1, back);
  // scroll (capture px): show title, then the dated list
  const scroll = mix(0, 1000, ramp(f, 44, 70, EASE.inOut));
  // focus point in screen space for the pull-back: the white area under the intro text
  const fx = 950, fy = 900;
  return (
    <AbsoluteFill style={{ background: '#fff', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${fx}px ${fy}px`, transform: `scale(${z.toFixed(4)})` }}>
        <Img src={staticFile('env/deadlines.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, transform: `translateY(${(-scroll * s).toFixed(2)}px)` }} />
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, 16, EASE.out);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}, #06142a)`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: p, transform: `scale(${mix(0.9, 1, p)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <Mark size={190} color={INK} />
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 116, color: INK, letterSpacing: '-0.01em' }}>Universo</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: GOLD, letterSpacing: '0.02em', textAlign: 'center', lineHeight: 1.35 }}>universo-edu.com/scholarship-deadlines<br />free · link in bio</div>
      </div>
    </AbsoluteFill>
  );
};

export const Envelope: React.FC = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 8, ENV_TOTAL - 30, ENV_TOTAL], [0, 0.85, 0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <FontFaces />
      <style>{`@font-face{font-family:Caveat;src:url(${staticFile('caveat-700.woff2')}) format('woff2');font-weight:700}`}</style>
      <Audio src={staticFile('env/music-lofi-reel.mp3')} volume={vol} />
      <Sequence from={0} durationInFrames={E.page[0]}><Hook /></Sequence>
      <Sequence from={E.page[0]} durationInFrames={E.page[1] - E.page[0]}><Page /></Sequence>
      <Sequence from={E.end[0]} durationInFrames={E.end[1] - E.end[0]}><End /></Sequence>
      <Cap text="Open it before 15 January." from={0} to={E.write - 4} />
      <Cap text="Every date from the official page." from={E.write + 112} to={E.outro[0] + 6} size={60} />
      <Cap text="All of them on one free page." from={E.page[0] + 8} to={E.page[0] + 86} y={1560} size={58} pill />
      <Cap text="Link in bio → universo-edu.com" from={E.page[0] + 86} to={E.page[1]} y={1560} size={54} pill />
      <AbsoluteFill style={{ pointerEvents: 'none' }}><Grain opacity={0.04} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
