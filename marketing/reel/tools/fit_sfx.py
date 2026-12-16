#!/usr/bin/env python3
"""Sound effects for the perfect-fit reel (own synthesis, no samples).
Wooden clunk + rattle on the two failed drops, swish on lifts, soft tension tick while aligning,
deep 'thunk' + air puff + chime on the perfect fit, pop on the rise, paper swish as the passport
cover opens, whoosh into the screen and on the fast page scroll.
usage: python3 tools/fit_sfx.py <total_frames> public/fit/sfx.wav
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000; FPS = 30
total = int(sys.argv[1]); out = sys.argv[2]
N = int(total / FPS * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(16)

def add(sig, frame, pan=0.0, g=1.0):
    i = int(frame / FPS * SR)
    if i >= N: return
    sig = sig[: N - i] * g
    L[i:i+len(sig)] += sig * np.cos((pan + 1) * np.pi / 4); R[i:i+len(sig)] += sig * np.sin((pan + 1) * np.pi / 4)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, hi): return sosfilt(butter(2, hi, 'lowpass', fs=SR, output='sos'), x)
def hp(x, lo): return sosfilt(butter(2, lo, 'highpass', fs=SR, output='sos'), x)
def env(n, tau): return np.exp(-np.arange(n) / SR / tau)

def clunk(big=False):
    n = int(0.5 * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for fr, a, tau in ((110, 1.0, 0.09), (240, 0.7, 0.06), (520, 0.45, 0.035), (980, 0.25, 0.02)):
        s += a * np.sin(2 * np.pi * fr * t) * np.exp(-t / tau)
    s += bp(rng.standard_normal(n), 400, 3000) * np.exp(-t / 0.012) * 0.9
    if not big:  # rattle: a few small knocks after
        for k, dt in enumerate((0.08, 0.15, 0.2, 0.24)):
            i = int(dt * SR); m = int(0.06 * SR)
            tt = np.arange(m) / SR
            s[i:i+m] += (0.35 / (k + 1)) * (np.sin(2 * np.pi * 300 * tt) * np.exp(-tt / 0.02) + bp(rng.standard_normal(m), 800, 4000) * np.exp(-tt / 0.006))
    return s * 0.8

def thunk():
    n = int(0.9 * SR); t = np.arange(n) / SR
    s = 1.3 * np.sin(2 * np.pi * 62 * t * (1 - 0.15 * t)) * np.exp(-t / 0.18)
    s += 0.6 * np.sin(2 * np.pi * 130 * t) * np.exp(-t / 0.08)
    s += lp(rng.standard_normal(n), 900) * np.exp(-t / 0.06) * 0.9  # air puff
    for fr, a in ((1568, .18), (2093, .14), (3136, .09)):  # chime
        s += a * np.sin(2 * np.pi * fr * t) * np.exp(-np.maximum(0, t - 0.06) / 0.45) * (t > 0.06)
    return s

def swish(dur, lo=600, hi=5000, g=0.25):
    n = int(dur * SR); t = np.arange(n) / SR
    e = np.sin(np.pi * t / dur) ** 2
    return bp(rng.standard_normal(n), lo, hi) * e * g

def tick():
    n = int(0.05 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.008) + bp(rng.standard_normal(n), 2000, 6000) * np.exp(-t / 0.004)) * 0.18

def pop():
    n = int(0.25 * SR); t = np.arange(n) / SR
    fr = 300 + 900 * t / 0.25
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.07) * 0.5

def whoosh(dur, g=0.4):
    n = int(dur * SR); t = np.arange(n) / SR
    e = (t / dur) ** 2 * np.exp(-np.maximum(0, t - 0.8 * dur) / 0.05)
    x = rng.standard_normal(n)
    return (lp(x, 1500) * 0.6 + bp(x, 1500, 6000) * 0.4) * e * g

add(swish(0.4, g=0.15), 0, -0.3)
add(clunk(), 13, -0.35)
add(swish(0.6), 34, 0.0)
add(clunk(), 66, 0.35)
add(swish(0.7), 84, 0.2)
for k, fr in enumerate((110, 116, 121, 126, 130, 133)): add(tick(), fr, 0.0, 0.6 + 0.1 * k)
add(swish(0.35, 300, 2000, 0.3), 137, 0)
add(thunk(), 147, 0, 1.0)
add(pop(), 180, 0)
add(swish(0.6, 1500, 8000, 0.22), 188, 0.3)
add(whoosh(1.2), 214)
add(whoosh(0.9, 0.3), 343)
m = np.max(np.abs(np.concatenate([L, R])))
L /= m / 0.9; R /= m / 0.9
wavfile.write(out, SR, (np.stack([L, R], 1) * 32767).astype(np.int16))
print('ok', out)
