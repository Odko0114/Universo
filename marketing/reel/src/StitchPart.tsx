// Universo half of a TikTok STITCH (Odko 2026-12-18): the viral clip is stitched in the app,
// this video is what plays right after it. Continuity trick: the first frame repeats the
// clip's own caption (same style, same place), then that caption turns into ours.
import React from 'react';
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from './fixtures/Polish';
import { FontFaces, Mark, SANS, SERIF } from './Reel';

const NAVY = '#0B1F3A';
const GOLD = '#e9b949';
const INK = '#f4f1ea';
export const STITCH_TOTAL = 270;

const Caption: React.FC<{ text: string; y: number; size?: number }> = ({ text, y, size = 58 }) => (
  <div style={{ position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center' }}>
    <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.2, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill' }}>{text}</span>
  </div>
);

const PW = 760, PH = 1380;
export const StitchPart: React.FC = () => {
  const f = useCurrentFrame();
  // 0-18: her caption keeps going ("HAHAHAHA…" grows), 18-30: it becomes ours
  const ha = 'HAHAHAHAHAHAHAHA'.slice(0, Math.min(16, 10 + Math.floor(f / 2)));
  const phone = ramp(f, 22, 20, EASE.out);
  const k = PW / 1170;
  const scroll = mix(0, 4300, ramp(f, 60, 50, EASE.smooth));
  const hl = ramp(f, 112, 8, EASE.out);
  const endA = ramp(f, 210, 12, EASE.out);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 80% at 50% 30%, #17305a 0%, ${NAVY} 55%, #050d1c 100%)` }}>
      <FontFaces />
      <div style={{ position: 'absolute', left: 540 - PW / 2, top: 460, width: PW, height: PH, transform: `translateY(${mix(1500, 0, phone)}px)` }}>
        <div style={{ position: 'absolute', inset: -18, borderRadius: 80, background: 'linear-gradient(160deg,#2a3550,#0d1424 60%,#1d2638)', boxShadow: '0 60px 120px -30px rgba(0,0,0,0.8)' }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 62, overflow: 'hidden', background: '#f5f7fb' }}>
          <Img src={staticFile('sv/disc_it.png')} style={{ position: 'absolute', left: 0, top: 0, width: PW, transform: `translateY(${(-scroll * k).toFixed(1)}px)` }} />
          <div style={{ position: 'absolute', left: 95 * k, top: (4552 - scroll) * k, width: 760 * k, height: 150 * k, borderRadius: 16, border: `6px solid ${GOLD}`, boxShadow: `0 0 0 9999px rgba(11,31,58,${0.35 * hl})`, opacity: hl }} />
        </div>
      </div>
      {f < 20 ? <Caption text={ha} y={240} /> : <Caption text={"me when I found 27 computer science master's in Italy in 10 seconds"} y={150} />}
      <Sequence from={210}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}, #06142a)`, opacity: endA, alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
            <Mark size={160} color={INK} />
            <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 108, color: INK }}>Universo</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: GOLD }}>universo-edu.com</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: 'rgba(244,241,234,0.7)' }}>free · 2,899 European universities</div>
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
