// Plan for the HYDRAULIC PRESS reel (2026-12-15): tab cards, crush curve, collapse events.
// Shared by src/Press.tsx (visuals) and tools/press_sfx.py (crunch sounds) → src/press.json.
import fs from 'fs';
let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const TITLES = [
  'ernst mach grant eligibility', 'NAWA banach pakistan', 'ireland government scholarship',
  'holland scholarship how much', 'VLIR-UOS country list', 'forum: anyone got DAAD from PK?',
  'eiffel scholarship age limit', 'chevening eligible countries', 'türkiye burslari 2027 dates',
  'study in italy free??', 'stipendium hungaricum pakistan', 'is swedish institute open for PK',
  'erasmus mundus pakistani students', 'DAAD scholarship pakistan 2027',
];
const ACC = ['#4dabf7', '#ff922b', '#51cf66', '#f06595', '#845ef7', '#fcc419', '#20c997', '#ff6b6b', '#5c7cfa', '#94d82d', '#22b8cf', '#e599f7', '#ffa94d', '#74c0fc'];
const N = TITLES.length, PITCH = 72, HMIN = 5, ANVIL = 1480;
const H0 = N * PITCH, HF = N * HMIN;
const FC = 14, FE = 168; // contact, fully crushed
const order = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
const cards = TITLES.map((title, i) => ({ title, acc: ACC[i], dx: Math.round((rnd() - 0.5) * 90), rot: +((rnd() - 0.5) * 5).toFixed(2), k: order.indexOf(i) }));
const D = (f) => { const t = Math.min(1, Math.max(0, (f - FC) / (FE - FC))); const e = t + 0.012 * Math.sin(t * 2 * Math.PI * 9); return (H0 - HF) * Math.min(1, Math.max(0, e)); };
const per = PITCH - HMIN;
const events = [];
for (let k = 0; k < N; k++) {
  let f = FC; while (D(f) < (k + 1) * per - 0.5 && f < 400) f += 0.25;
  const i = order[k]; events.push({ f: +f.toFixed(2), card: i });
}
fs.writeFileSync('src/press.json', JSON.stringify({ N, PITCH, HMIN, ANVIL, H0, HF, FC, FE, per, cards, events }, null, 1));
console.log(events.map((e) => e.f).join(' '));
