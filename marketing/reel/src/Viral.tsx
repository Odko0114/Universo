// Universo "VIRAL CLIP" template (Wants & Needs style) — 2026-12-18.
// 1) A famous free-to-use clip plays EXACTLY as the original: no added captions, no branding (Odko 2026-12-18).
// 2) At its peak moment the frame freezes; the clip's own motion carries into our animation
//    (match cut), which lands in a phone showing the real site.
// 3) Short end: universo-edu.com + "Same Start. Equal Chance."
// Every reel = one entry in VIRALS (clip file, timings, captions, product screen). Clip rights:
// public domain, CC BY, Pexels/Pixabay licence, or the creator's written OK for ads — log it in CREDITS.
import React from 'react';
import { AbsoluteFill, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EASE, Grain, mix, ramp } from './fixtures/Polish';
import { FontFaces, Mark, SANS, SERIF } from './Reel';

const NAVY = '#0B1F3A';
const GOLD = '#e9b949';
const INK = '#f4f1ea';

export type ViralSpec = {
  id: string;
  clip: string; // staticFile path, 1080x1920 30fps, pre-cut (tools/viral_cut.sh)
  peak: number; // frame where the clip freezes (the hook's climax)
  caps: [number, number, string][]; // [from, to, text] over the clip
  // the match cut: things in motion at the peak keep moving in our world
  bridge: { kind: 'blocks'; color: string; count: number } | { kind: 'whiteout' } | { kind: 'phone'; reveal: number; swipe: number };
  // phone: ONE continuous shot — clip plays full-screen on a phone screen, camera pulls back at `reveal`, feed swipes to Universo at `swipe` // whiteout: clip flashes white, phone zooms out of the white
  capY?: number;
  screen: { img: string; srcW: number; scrollTo: number; hl: [number, number, number, number] };
  screenCaps: [number, number, string][]; // relative to screen start
  total: number;
};

export const VIRALS: ViralSpec[] = [
  {
    id: 'Viral-Keaton',
    // Steamboat Bill, Jr. (1928), Buster Keaton — public domain (Wikimedia Commons,
    // File:Steamboat Bill Jr. (1928) by Charles Riesner.webm, 58:57–59:07)
    clip: 'viral/keaton_hook.mp4',
    peak: 0,
    caps: [], // hook untouched
    bridge: { kind: 'phone', reveal: 178, swipe: 222 },
    screen: { img: 'sv/disc_it.png', srcW: 1170, scrollTo: 4300, hl: [95, 4552, 760, 150] },
    screenCaps: [[18, 130, "when your one plan falls apart, here are 27 more"]],
    total: 420,
  },
  {
    id: 'Viral-Tacoma',
    // Tacoma Narrows Bridge, 7 Nov 1940 — public domain (Wikimedia Commons, File:Tacoma Narrows Bridge destruction.ogv)
    clip: 'viral/tacoma_hook.mp4',
    peak: 0,
    caps: [], // RULE: hook = the original clip untouched (its own text only). Universo text only after the transition.
    bridge: { kind: 'phone', reveal: 168, swipe: 214 },
    screen: { img: 'sv/disc_it.png', srcW: 1170, scrollTo: 4300, hl: [95, 4552, 760, 150] },
    screenCaps: [[18, 130, 'one plan can collapse. here are 27 more']],
    total: 420,
  },
  {
    id: 'Viral-Jenga',
    clip: 'viral/jenga_hook.mp4',
    peak: 172,
    caps: [
      [0, 154, 'me putting all my hopes on ONE university'],
      [154, 184, 'the rejection email:'],
    ],
    bridge: { kind: 'blocks', color: '#e8cba3', count: 16 },
    // real page: universo-edu.com/discover?scope=all&field=Computer+Science+%26+IT&degree=Master&country=Italy
    // "27 universities · showing 1–27" — live API 2026-12-18
    screen: { img: 'sv/disc_it.png', srcW: 1170, scrollTo: 4300, hl: [95, 4552, 760, 150] },
    screenCaps: [
      [6, 120, 'plan B, C, D… 27 that actually fit me'],
    ],
    total: 420,
  },
];

const BRIDGE = 34; // frames of the falling-blocks bridge
const SCREEN = 120; // frames on the phone

const Cap: React.FC<{ text: string; from: number; to: number; y?: number }> = ({ text, from, to, y = 250 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ramp(f, from, 4, EASE.out);
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center' }}>
      <span style={{
        display: 'inline-block', fontFamily: SANS, fontWeight: 800, fontSize: 68, lineHeight: 1.15, color: '#fff',
        WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', transform: `scale(${mix(0.92, 1, p)})`,
      }}>{text}</span>
    </div>
  );
};

// pseudo-random but deterministic
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// the clip's falling blocks keep falling into our world and stack up as cards in the phone
const PW = 760, PH = 1380, PX = 160, PY = 300;
const Bridge: React.FC<{ color: string; count: number }> = ({ color, count }) => {
  const f = useCurrentFrame(); // 0..BRIDGE+
  const bg = ramp(f, 0, 8, EASE.out);
  const phoneIn = ramp(f, 4, 18, EASE.out);
  return (
    <AbsoluteFill style={{ background: `rgba(11,31,58,${bg})` }}>
      <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, transform: `translateY(${mix(1400, 0, phoneIn)}px)` }}>
        <div style={{ position: 'absolute', inset: -18, borderRadius: 80, background: 'linear-gradient(160deg,#2a3550,#0d1424 60%,#1d2638)', boxShadow: '0 60px 120px -30px rgba(0,0,0,0.8)' }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 62, background: '#f5f7fb' }} />
      </div>
      {Array.from({ length: count }).map((_, i) => {
        // each block starts where the clip's blocks were (centre-low), tumbles, then lands in a list slot
        const t0 = i * 1.2;
        const p = ramp(f, t0, 20, EASE.out);
        const sx = 420 + rnd(i, 1) * 260, sy = 1150 + rnd(i, 2) * 300;
        const slot = i % 8;
        const tx = PX + 60 + (i >= 8 ? 330 : 0), ty = PY + 380 + slot * 112;
        const x = mix(sx, tx, p), y = mix(sy - 400 * Math.sin(p * Math.PI) * (0.5 + rnd(i, 3)), ty, p);
        const rot = mix((rnd(i, 4) - 0.5) * 720, 0, p);
        const w = mix(180, 310, p), h = mix(56, 92, p);
        const card = ramp(f, t0 + 16, 6, EASE.out);
        return (
          <div key={i} style={{
            position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: mix(4, 16, p),
            transform: `rotate(${rot}deg)`,
            background: card > 0 ? `color-mix(in srgb, ${color} ${Math.round((1 - card) * 100)}%, #ffffff)` : `linear-gradient(180deg, ${color}, #d4b088)`,
            boxShadow: '0 10px 24px rgba(0,0,0,0.35)',
          }}>
            {card > 0 && <div style={{ position: 'absolute', left: 18, top: 18, width: w * 0.6, height: 14, borderRadius: 7, background: `rgba(11,31,58,${0.75 * card})` }} />}
            {card > 0 && <div style={{ position: 'absolute', left: 18, top: 44, width: w * 0.35, height: 10, borderRadius: 5, background: `rgba(11,31,58,${0.3 * card})` }} />}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Screen: React.FC<{ s: ViralSpec['screen']; zoomOut?: boolean }> = ({ s, zoomOut }) => {
  const f = useCurrentFrame();
  const k = PW / s.srcW;
  const fade = zoomOut ? 1 : ramp(f, 0, 8, EASE.out);
  const z = zoomOut ? ramp(f, 0, 18, EASE.out) : 1;
  const zs = mix(1.75, 1, z);
  const scroll = mix(0, s.scrollTo, ramp(f, 10, 40, EASE.smooth));
  const hl = ramp(f, 52, 8, EASE.out);
  const [hx, hy, hw, hh] = s.hl;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 80% at 50% 30%, #17305a 0%, ${NAVY} 55%, #050d1c 100%)` }}>
      <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, transform: `scale(${zs})`, transformOrigin: '50% 47%' }}>
        <div style={{ position: 'absolute', inset: -18, borderRadius: 80, background: 'linear-gradient(160deg,#2a3550,#0d1424 60%,#1d2638)', boxShadow: '0 60px 120px -30px rgba(0,0,0,0.8)' }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 62, overflow: 'hidden', background: '#f5f7fb' }}>
          <Img src={staticFile(s.img)} style={{ position: 'absolute', left: 0, top: 0, width: PW, opacity: fade, transform: `translateY(${(-scroll * k).toFixed(1)}px)` }} />
          <div style={{ position: 'absolute', left: hx * k, top: (hy - scroll) * k, width: hw * k, height: hh * k, borderRadius: 16, border: `6px solid ${GOLD}`, boxShadow: `0 0 0 9999px rgba(11,31,58,${0.35 * hl})`, opacity: hl }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, 12, EASE.out);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}, #06142a)`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: p, transform: `scale(${mix(0.92, 1, p)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        <Mark size={170} color={INK} />
        <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 112, color: INK }}>Universo</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: GOLD }}>universo-edu.com</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: 'rgba(244,241,234,0.7)', letterSpacing: '0.06em' }}>Same Start. Equal Chance.</div>
      </div>
    </AbsoluteFill>
  );
};

const PCY = 960; // phone centre when revealed
const PhoneReveal: React.FC<{ v: ViralSpec; reveal: number; swipe: number }> = ({ v, reveal, swipe }) => {
  const f = useCurrentFrame();
  const s = v.screen;
  const k = PW / s.srcW;
  const COVER = Math.max(1080 / PW, 1920 / PH) * 1.01;
  const r = ramp(f, reveal, 26, EASE.smooth);
  const sc = mix(COVER, 0.94, r);
  const sw = ramp(f, swipe, 14, EASE.swift); // feed swipe
  const local = f - swipe - 14;
  const scroll = local > 0 ? mix(0, s.scrollTo, ramp(local, 8, 40, EASE.smooth)) : 0;
  const hl = local > 0 ? ramp(local, 52, 8, EASE.out) : 0;
  const [hx, hy, hw, hh] = s.hl;
  const bgOn = ramp(f, reveal, 20, EASE.out);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 80% at 50% 30%, #17305a 0%, ${NAVY} 55%, #050d1c 100%)` }}>
      <AbsoluteFill style={{ opacity: 1 - bgOn }}><div style={{ position: 'absolute', inset: 0, background: '#000' }} /></AbsoluteFill>
      <div style={{ position: 'absolute', left: 540 - PW / 2, top: PCY - PH / 2, width: PW, height: PH, transform: `scale(${sc})` }}>
        <div style={{ position: 'absolute', inset: -18, borderRadius: 80, background: 'linear-gradient(160deg,#2a3550,#0d1424 60%,#1d2638)', boxShadow: `0 60px 120px -30px rgba(0,0,0,${0.8 * r})` }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 62, overflow: 'hidden', background: '#000' }}>
          <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-PH * sw}px)` }}>
            <OffthreadVideo src={staticFile(v.clip)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ position: 'absolute', left: 0, top: 0, width: PW, height: PH, background: '#f5f7fb', overflow: 'hidden', transform: `translateY(${PH * (1 - sw)}px)` }}>
            <Img src={staticFile(s.img)} style={{ position: 'absolute', left: 0, top: 0, width: PW, transform: `translateY(${(-scroll * k).toFixed(1)}px)` }} />
            <div style={{ position: 'absolute', left: hx * k, top: (hy - scroll) * k, width: hw * k, height: hh * k, borderRadius: 16, border: `6px solid ${GOLD}`, boxShadow: `0 0 0 9999px rgba(11,31,58,${0.35 * hl})`, opacity: hl }} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const viralTotal = (v: ViralSpec) => v.total;

export const Viral: React.FC<{ v: ViralSpec }> = ({ v }) => {
  const f = useCurrentFrame();
  if (v.bridge.kind === 'phone') {
    const end = v.bridge.swipe + 14 + 120;
    return (
      <AbsoluteFill style={{ background: '#000' }}>
        <FontFaces />
        <Sequence from={0} durationInFrames={end}><PhoneReveal v={v} reveal={v.bridge.reveal} swipe={v.bridge.swipe} /></Sequence>
        <Sequence from={v.bridge.swipe + 14} durationInFrames={120}>
          {v.screenCaps.map(([a, b, t], i) => <Cap key={i} text={t} from={a} to={b} y={70} />)}
        </Sequence>
        <Sequence from={end} durationInFrames={v.total - end}><End /></Sequence>
        <AbsoluteFill style={{ pointerEvents: 'none' }}><Grain opacity={0.035} /></AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const white = v.bridge.kind === 'whiteout';
  const sStart = white ? v.peak : v.peak + BRIDGE;
  const eStart = sStart + SCREEN;
  // freeze: punch-in on the peak frame for a beat before the bridge
  const punch = ramp(f, v.peak, 10, EASE.out);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <FontFaces />
      <Sequence from={0} durationInFrames={v.peak}>
        <OffthreadVideo src={staticFile(v.clip)} muted />
      </Sequence>
      {white ? (
        <AbsoluteFill style={{ background: '#fff', opacity: f < v.peak ? ramp(f, v.peak - 10, 10, EASE.smooth) : 0 }} />
      ) : (<>
      <Sequence from={v.peak} durationInFrames={BRIDGE + 4}>
        <AbsoluteFill style={{ transform: `scale(${mix(1, 1.18, punch)})`, filter: `saturate(${mix(1, 0.3, punch)})` }}>
          <Freeze frame={v.peak - 1}>
            <OffthreadVideo src={staticFile(v.clip)} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      {v.bridge.kind === 'blocks' && (
        <Sequence from={v.peak + 6} durationInFrames={BRIDGE + 4}>
          <Bridge color={v.bridge.color} count={v.bridge.count} />
        </Sequence>
      )}
      </>)}
      <Sequence from={sStart} durationInFrames={SCREEN}>
        <Screen s={v.screen} zoomOut={white} />
        {v.screenCaps.map(([a, b, t], i) => <Cap key={i} text={t} from={a} to={b} y={130} />)}
      </Sequence>
      <Sequence from={eStart} durationInFrames={v.total - eStart}>
        <End />
      </Sequence>
      {v.caps.map(([a, b, t], i) => <Cap key={i} text={t} from={a} to={b} y={v.capY} />)}
      <AbsoluteFill style={{ pointerEvents: 'none' }}><Grain opacity={0.035} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
