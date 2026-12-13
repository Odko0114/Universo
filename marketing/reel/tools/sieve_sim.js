// Ball sieve sim for the Universo "satisfying sieve" reel (rebuild 2026-12-13).
// 4 ball sizes = 4 filters. Big balls can't pass shelf 1 (field), etc. Only the
// 27 smallest reach the phone — 27 = the real result count for
// CS & IT · Master · Italy on universo-edu.com/discover?scope=all.
// Output: sieve.json {frames, n, r[], cls[], pos: [frame][i*2] (null-ish = -9999), shelves, events}
const M = require('matter-js');
const fs = require('fs');
const seed0 = parseInt(process.argv[2] || '7', 10);
let seed = seed0;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

const FPS = 30, PRE = 45, N = 470; // record frames 0..N-1 after PRE pre-roll frames
const engine = M.Engine.create({ gravity: { x: 0, y: 1.5 } });
engine.positionIterations = 10; engine.velocityIterations = 8;
const W = engine.world;
const L = 70, R = 1010, TH = 6 * Math.PI / 180;

const CLASSES = [ // radius, count, rejected at shelf
  { r: 26, n: 30 },
  { r: 18, n: 4 },
  { r: 13.5, n: 30 },
  { r: 7.5, n: 27 },
];
const GAPS = [42, 30, 20];
const SHELF_Y = [900, 1700, 2500];
const DIRS = [1, -1, 1];
const GATE_OPEN = [104, 206, 300]; const SWEEP = 60; // frames per sweep

const st = { isStatic: true, friction: 0.05, restitution: 0.25, label: 'wall' };
const shelves = [];
const gates = []; const shelvesPad = [];
const rect = (cx, cy, w, h, ang, label) => { const b = M.Bodies.rectangle(cx, cy, w, h, { ...st, angle: ang || 0, label: label || 'wall' }); M.World.add(W, b); return b; };

for (let k = 0; k < 3; k++) {
  const d = DIRS[k], y0 = SHELF_Y[k], g = GAPS[k], bw = 14, bh = 30;
  const ang = d * TH; // positive angle = descends to the right
  // line through (L or R start) ; high end at the closed side
  const hiX = d > 0 ? L : R;
  const yAt = (x) => y0 + Math.tan(TH) * (d > 0 ? x - L : R - x);
  const bars = [];
  // sieve bars from high end to the gate
  let x = d > 0 ? L + bw / 2 : R - bw / 2;
  while (d > 0 ? x < R - bw / 2 + 1 : x > L + bw / 2 - 1) {
    rect(x, yAt(x) + bh / 2, bw, bh, ang, 'bar');
    bars.push([Math.round(x), Math.round(yAt(x))]);
    x += d * (bw + g);
  }
  // solid runoff beyond the gate, off frame
  const RA = 35 * Math.PI / 180, RL = 520;
  const sx = (d > 0 ? R : L) - d * 6, sy = yAt(sx) + bh / 2 + 2;
  rect(sx + d * Math.cos(RA) * RL / 2, sy + Math.sin(RA) * RL / 2, RL, bh, d * RA, 'bar');
  // gate at the low end (removable)
  const gx = d > 0 ? R + 6 : L - 6;
  const gate = rect(gx, yAt(gx) - 300, 14, 600);
  gates.push(gate);
  // walls: closed side from this shelf up to the previous shelf / sky
  const top = k === 0 ? -3000 : SHELF_Y[k - 1] + Math.tan(TH) * (R - L) + 62;
  const hx = d > 0 ? L - 7 : R + 7;
  rect(hx, (top + yAt(hiX)) / 2, 14, yAt(hiX) - top + 20);
  // exit-side wall above the gate up to previous shelf
  const ex = d > 0 ? R + 6 : L - 6;
  const eTop = k === 0 ? -3000 : SHELF_Y[k - 1] + 60;
  const eBot = yAt(gx) - 600;
  rect(ex, (eTop + eBot) / 2, 14, eBot - eTop);
  const pad = rect(-5000, -5000, 18, 560); pad.label='pad';
  shelvesPad.push(pad); shelves.push({ yAt0: yAt(L), yAtR: yAt(R), y0, dir: d, gap: g, bars, gate: [Math.round(gx), Math.round(yAt(gx))], open: GATE_OPEN[k] });
}
// funnel under shelf 3 into the phone (opening x 390..690)
const FUN_TOP = 2640, PH_TOP = 2960, PH_BOT = 3520, PH_L = 392, PH_R = 688;
const fl = M.Bodies.rectangle((L + PH_L) / 2, (FUN_TOP + PH_TOP) / 2, Math.hypot(PH_L - L, PH_TOP - FUN_TOP), 14, { ...st, angle: Math.atan2(PH_TOP - FUN_TOP, PH_L - L) });
const fr = M.Bodies.rectangle((R + PH_R) / 2, (FUN_TOP + PH_TOP) / 2, Math.hypot(R - PH_R, PH_TOP - FUN_TOP), 14, { ...st, angle: Math.atan2(FUN_TOP - PH_TOP, R - PH_R) });
M.World.add(W, [fl, fr]);
rect(L - 7, (SHELF_Y[2] + FUN_TOP) / 2, 14, FUN_TOP - SHELF_Y[2] + 60); // left wall shelf3→funnel
rect(PH_L - 7, (PH_TOP + PH_BOT) / 2, 14, PH_BOT - PH_TOP);
rect(PH_R + 7, (PH_TOP + PH_BOT) / 2, 14, PH_BOT - PH_TOP);
rect((PH_L + PH_R) / 2, PH_BOT + 7, PH_R - PH_L + 28, 14);

// balls: rain above the screen, mixed
const balls = [];
const all = [];
CLASSES.forEach((c, ci) => { for (let i = 0; i < c.n; i++) all.push(ci); });
const key = all.map((ci) => rnd() - 0.3 * ci); const ord = all.map((_, i) => i).sort((a, b) => key[a] - key[b]); const all2 = ord.map((i) => all[i]); all.length = 0; all.push(...all2);
all.forEach((ci, i) => {
  const r = CLASSES[ci].r;
  const x = L + 40 + rnd() * (R - L - 80);
  const y = -80 - i * 14 - rnd() * 40;
  const b = M.Bodies.circle(x, y, r, { restitution: 0.35, friction: 0.02, frictionAir: 0.004, density: 0.001 * (ci === 3 ? 1.2 : 1), label: 'ball' });
  b.cls = ci; b.idx = i;
  M.Body.setVelocity(b, { x: (rnd() - 0.5) * 2, y: 4 + rnd() * 3 });
  balls.push(b);
});
M.World.add(W, balls);

let frame = -PRE;
const events = [];
M.Events.on(engine, 'collisionStart', (ev) => {
  if (frame < 0) return;
  for (const p of ev.pairs) {
    const a = p.bodyA, b = p.bodyB;
    if (a.label !== 'ball' && b.label !== 'ball') continue;
    const v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
    if (v < 1.6) continue;
    const ball = a.label === 'ball' ? a : b;
    const other = ball === a ? b : a;
    events.push([frame, +v.toFixed(2), other.label === 'ball' ? 'b' : 'w', Math.round(ball.position.x), ball.cls]);
  }
});

const pos = []; const pads = [];
const alive = new Set(balls);
for (frame = -PRE; frame < N; frame++) {
  // gates
  shelves.forEach((s, k) => { if (frame === s.open) M.World.remove(W, gates[k]); });
  const padPos = [];
  // gentle shaker on the sieves while sieving: nudge resting balls on shelves
  if (frame >= 0 && frame % 3 === 0) {
    for (const b of alive) {
      if (b.speed < 0.6) M.Body.setVelocity(b, { x: b.velocity.x + (rnd() - 0.5) * 1.6, y: b.velocity.y - rnd() * 1.2 });
    }
  }
  for (let sub = 0; sub < 4; sub++) {
    shelves.forEach((s, k) => {
      const t = (frame + sub / 4 - s.open) / SWEEP;
      const p = shelvesPad[k];
      if (t < 0 || t > 1.25) { if (p.position.x > -4000) M.Body.setPosition(p, { x: -5000, y: -5000 }); return; }
      const e = t < 1 ? t * t * (3 - 2 * t) : 1 + (t - 1) * 2;
      const x = s.dir > 0 ? (L + 12) + e * (R + 420 - L) : (R - 12) - e * (R + 420 - L);
      const yl = s.y0 + Math.tan(TH) * (s.dir > 0 ? x - L : R - x);
      M.Body.setAngle(p, s.dir * TH);
      M.Body.setPosition(p, { x, y: yl - 282 }, true);
    });
    M.Engine.update(engine, 1000 / 120);
    for (const b of alive) { const sp = b.speed; if (sp > 11) M.Body.setVelocity(b, { x: b.velocity.x * 11 / sp, y: b.velocity.y * 11 / sp }); }
  }
  for (const b of [...alive]) {
    const { x, y } = b.position;
    if (x < -260 || x > 1340 || y > 3700) { alive.delete(b); M.World.remove(W, b); }
  }
  if (frame >= 0) {
    pads.push(shelvesPad.map((p) => [Math.round(p.position.x), Math.round(p.position.y)]));
    const row = [];
    for (const b of balls) row.push(alive.has(b) ? Math.round(b.position.x) : -9999, alive.has(b) ? Math.round(b.position.y) : -9999);
    pos.push(row);
  }
}
// verdict
const last = pos[pos.length - 1];
const inPhone = balls.filter((b, i) => last[i * 2] > PH_L && last[i * 2] < PH_R && last[i * 2 + 1] > PH_TOP - 40);
const byCls = [0, 0, 0, 0]; inPhone.forEach((b) => byCls[b.cls]++);
const stuck = balls.filter((b, i) => last[i * 2] !== -9999 && !inPhone.includes(b));
// when did the last survivor land in the phone
let landed = -1;
for (let f = 0; f < pos.length; f++) {
  const ok = balls.every((b, i) => b.cls !== 3 || (pos[f][i * 2 + 1] > PH_TOP + 10 && pos[f][i * 2] > PH_L));
  if (ok) { landed = f; break; }
}
console.log(JSON.stringify({ seed: seed0, inPhone: byCls, stuckOutside: stuck.map((b) => b.cls), landed, events: events.length }));
fs.writeFileSync(process.argv[3] || 'sieve.json', JSON.stringify({
  fps: FPS, frames: pos.length, n: balls.length, r: balls.map((b) => CLASSES[b.cls].r), cls: balls.map((b) => b.cls),
  pos, pads, shelves, gaps: GAPS, phone: { l: PH_L, r: PH_R, top: PH_TOP, bot: PH_BOT }, funnel: { top: FUN_TOP, L, R }, L, R, TH,
  events,
}));
