#!/usr/bin/env python3
"""Sound effects for the Sieve reel, driven by the physics sim's collision events.
Marble clacks (ball-ball), metallic tings (ball-bar), sweeper swooshes, gate clunks,
a bell when the count lands on 27, a whoosh into the phone. No music (music comes
from a licensed track, mixed separately).
usage: python3 tools/sieve_sfx.py src/sieve.json <total_frames> out/sfx.wav
"""
import json, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
FPS = 30
d = json.load(open(sys.argv[1]))
total = int(sys.argv[2])
out = sys.argv[3]
N = int(total / FPS * SR) + SR
L = np.zeros(N); Rch = np.zeros(N)
rng = np.random.default_rng(3)

def add(sig, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i] * g
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * l; Rch[i:i + len(sig)] += sig * r

def clack(freq, tau, dur=0.12):
    t = np.arange(int(dur * SR)) / SR
    s = 0.6 * np.sin(2 * np.pi * freq * t) * np.exp(-t / tau)
    s += 0.3 * np.sin(2 * np.pi * freq * 2.71 * t) * np.exp(-t / (tau * 0.5))
    n = rng.standard_normal(len(t)) * np.exp(-t / 0.0015) * 0.5
    return s + n

RAD = {0: 26, 1: 18, 2: 13.5, 3: 7.5}
events = d['events']
by_f = {}
for f, v, kind, x, cls in events:
    by_f.setdefault(f, []).append((v, kind, x, cls))
for f, evs in by_f.items():
    evs.sort(key=lambda e: -e[0])
    for v, kind, x, cls in evs[:4]:
        g = min(1.0, v / 9) ** 1.3 * 0.55
        r = RAD[cls]
        jitter = rng.uniform(0.92, 1.08)
        if kind == 'b':
            freq = (5200 - r * 110) * jitter
            sig = clack(freq, 0.018 + r * 0.0007)
        else:
            freq = (6200 - r * 120) * jitter
            sig = clack(freq, 0.035 + r * 0.001, 0.2) * 0.8
        add(sig, f / FPS + rng.uniform(0, 1 / FPS), pan=(x - 540) / 700, g=g)

def noise_sweep(dur, f0, f1, env_pow=1.0):
    n = int(dur * SR)
    w = rng.standard_normal(n)
    out = np.zeros(n)
    seg = 1024
    for i in range(0, n, seg):
        fc = f0 + (f1 - f0) * (i / n)
        sos = butter(2, [max(60, fc * 0.6), min(SR / 2 - 100, fc * 1.4)], btype='band', fs=SR, output='sos')
        out[i:i + seg] = sosfilt(sos, w[i:i + seg])
    t = np.linspace(0, 1, n)
    env = np.sin(np.pi * t) ** env_pow
    return out * env

for s in d['shelves']:
    o = s['open']
    add(noise_sweep(2.0, 500, 1400, 0.7) * 0.35, o / FPS, pan=0.0)  # sweeper scrape
    t = np.arange(int(0.25 * SR)) / SR
    clunk = np.sin(2 * np.pi * 90 * t) * np.exp(-t / 0.06) + 0.4 * np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.03)
    add(clunk * 0.5, o / FPS, pan=0.5 if s['dir'] > 0 else -0.5)

def bell(f0, dur=1.6):
    t = np.arange(int(dur * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f0 * m * t) * np.exp(-t / (0.9 / m)) for m, a in [(1, 0.6), (2.0, 0.25), (3.01, 0.12), (4.2, 0.06)])

add(bell(1046.5) * 0.35, 340 / FPS)          # count lands on 27
add(noise_sweep(0.55, 300, 6000, 2.0) * 0.5, 386 / FPS)  # whoosh into the phone
add(bell(1318.5, 1.0) * 0.18, 416 / FPS)      # highlight on "27 universities"
add(noise_sweep(0.4, 2000, 600, 1.5) * 0.25, 498 / FPS)  # scroll
add(bell(784, 2.2) * 0.3, 592 / FPS)          # end card

mix = np.stack([L, Rch], axis=1)[: int(total / FPS * SR)]
peak = np.max(np.abs(mix)) or 1
mix = mix / peak * 0.89
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
print('wrote', out, mix.shape[0] / SR, 's')
