#!/usr/bin/env python3
"""Sound effects for the scratch-card reel (own synthesis, no samples).
Coin scratching (bright crackly noise, dips at each stroke turn), a ding on each reveal,
air swish as the coin lifts between panels, a two-note 'dun-dun' + chime on HALF TRUE,
whoosh as the RESULT window opens into the page, swishes on the scrolls, marker squeaks.
usage: python3 tools/scratch_sfx.py <total_frames> public/scr/sfx.wav
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000; FPS = 30
total = int(sys.argv[1]); out = sys.argv[2]
N = int(total / FPS * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(18)

def add(sig, frame, pan=0.0, g=1.0):
    i = int(frame / FPS * SR)
    if i >= N: return
    sig = sig[: N - i] * g
    L[i:i+len(sig)] += sig * np.cos((pan + 1) * np.pi / 4); R[i:i+len(sig)] += sig * np.sin((pan + 1) * np.pi / 4)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, hi): return sosfilt(butter(2, hi, 'lowpass', fs=SR, output='sos'), x)

def scratch(f0, f1, strokes, p0=0.0):
    n = int((f1 - f0) / FPS * SR); t = np.arange(n) / SR
    u = p0 + (1 - p0) * (t / (n / SR))
    x = rng.standard_normal(n)
    s = bp(x, 1800, 7500) * 0.8 + bp(x, 500, 1800) * 0.35
    crack = (rng.random(n) < 0.004) * rng.standard_normal(n) * 3.0
    s += bp(crack, 2000, 9000)
    grain = lp(np.abs(rng.standard_normal(n)), 60); grain /= grain.max() + 1e-9
    e = (0.25 + 0.75 * np.abs(np.sin(np.pi * u * strokes))) * (0.6 + 0.4 * grain)
    fade = np.minimum(1, np.minimum(t / 0.02, (n / SR - t) / 0.03))
    return s * e * fade * 0.32

def ding(base=1318.5, g=0.3):
    n = int(1.1 * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for k, a in ((1, 1), (2.01, 0.35), (3.0, 0.18)):
        s += a * np.sin(2 * np.pi * base * k * t) * np.exp(-t / (0.35 / k))
    return s * g

def swish(dur, lo=600, hi=5000, g=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    e = np.sin(np.pi * t / dur) ** 2
    return bp(rng.standard_normal(n), lo, hi) * e * g

def dundun():
    n = int(1.6 * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for start, fr in ((0.0, 98.0), (0.32, 73.4)):
        tt = np.maximum(0, t - start); on = t >= start
        s += on * (np.sin(2 * np.pi * fr * tt) + 0.5 * np.sin(2 * np.pi * 2 * fr * tt) + 0.25 * np.sin(2 * np.pi * 3 * fr * tt)) * np.exp(-tt / 0.32) * 0.55
        s += on * lp(rng.standard_normal(n), 700) * np.exp(-tt / 0.03) * 0.5
    for fr, a in ((1568, .14), (2093, .1)):
        tt = np.maximum(0, t - 0.36)
        s += (t > 0.36) * a * np.sin(2 * np.pi * fr * tt) * np.exp(-tt / 0.5)
    return s

def whoosh(dur, g=0.4):
    n = int(dur * SR); t = np.arange(n) / SR
    e = (t / dur) ** 2 * np.exp(-np.maximum(0, t - 0.8 * dur) / 0.05)
    x = rng.standard_normal(n)
    return (lp(x, 1500) * 0.6 + bp(x, 1500, 6000) * 0.4) * e * g

def squeak():
    n = int(0.3 * SR); t = np.arange(n) / SR
    fr = 2400 + 500 * np.sin(2 * np.pi * 9 * t)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / 0.3) ** 2 * 0.05 + bp(rng.standard_normal(n), 2000, 6000) * np.sin(np.pi * t / 0.3) * 0.06

P = [(0, 40, 6, 0.3), (56, 98, 6, 0), (114, 156, 6, 0), (172, 208, 9, 0)]
for k, (a, b, st, p0) in enumerate(P):
    add(scratch(a, b, st, p0), a, (-0.2 + 0.15 * k))
for k, b in enumerate((40, 98, 156)):
    add(ding(1318.5 if k == 0 else 1174.7 if k == 1 else 1046.5), b, 0, 0.9)
    add(swish(0.45, g=0.14), b + 2, 0.2)
add(dundun(), 208, 0, 1.0)
add(whoosh(1.0, 0.45), 244 - 18, 0)
add(swish(0.8, 400, 4000, 0.2), 276 + 44, 0)
add(swish(0.8, 400, 4000, 0.2), 276 + 98, 0)
add(squeak(), 276 + 72, 0.1)
add(squeak(), 276 + 124, 0.1)
add(ding(1568, 0.16), 424, 0)

m = max(np.abs(L).max(), np.abs(R).max(), 1e-9)
g = min(1.0, 0.9 / m)
st = np.stack([L, R], 1)[: int(total / FPS * SR)] * g
wavfile.write(out, SR, (st * 32767).astype(np.int16))
print('ok', out, round(m, 3))
