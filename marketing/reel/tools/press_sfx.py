#!/usr/bin/env python3
"""Sound effects for the hydraulic-press reel (own synthesis, no samples).
Hydraulic motor drone + creak while pressing, a paper/plastic crunch + thump at every tab
collapse (frames from src/press.json), big crunch + clank at the last one, steam hiss,
release hiss on the lift, pop + ding when the slab becomes a phone, whoosh into the screen.
usage: python3 tools/press_sfx.py src/press.json <total_frames> public/press/sfx.wav
"""
import json, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000; FPS = 30
d = json.load(open(sys.argv[1])); total = int(sys.argv[2]); out = sys.argv[3]
N = int(total / FPS * SR) + SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)
T = dict(hold=168, lift=(188, 214), morph=(208, 244), zoom=(246, 288))

def add(sig, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i] * g
    L[i:i+len(sig)] += sig * np.cos((pan + 1) * np.pi / 4); R[i:i+len(sig)] += sig * np.sin((pan + 1) * np.pi / 4)

def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, hi): return sosfilt(butter(2, hi, 'lowpass', fs=SR, output='sos'), x)
def hp(x, lo): return sosfilt(butter(2, lo, 'highpass', fs=SR, output='sos'), x)

def crunch(big=False):
    dur = 0.45 if big else 0.22
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    k = 90 if big else 40
    for _ in range(k):  # crackles
        i = int(rng.uniform(0, 0.75) ** 1.6 * n)
        ln = int(rng.uniform(0.0008, 0.004) * SR)
        if i + ln >= n: continue
        s[i:i+ln] += rng.standard_normal(ln) * np.exp(-np.arange(ln) / (ln / 4)) * rng.uniform(0.3, 1)
    s = bp(s, 900, 7000) * 1.2
    s += bp(rng.standard_normal(n), 300, 2500) * np.exp(-t / (0.09 if big else 0.05)) * 0.6
    f0 = 70 if big else 95
    s += np.sin(2 * np.pi * f0 * t * (1 - 0.3 * t)) * np.exp(-t / (0.16 if big else 0.07)) * (1.3 if big else 0.8)
    if big:  # metallic clank
        for fr, a in ((420, .5), (1130, .35), (2470, .2)):
            s += a * np.sin(2 * np.pi * fr * t) * np.exp(-t / 0.25)
    return s

def hiss(dur, rise=0.05, fall=0.4):
    n = int(dur * SR); t = np.arange(n) / SR
    env = np.minimum(1, t / rise) * np.exp(-np.maximum(0, t - rise) / fall)
    return hp(rng.standard_normal(n), 2500) * env * 0.35

# motor drone + creak while pressing and lifting
def drone(t0, t1, f0, f1, g):
    n = int((t1 - t0) * SR); t = np.arange(n) / SR
    fr = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(fr) / SR
    s = 0.5 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    s += lp(rng.standard_normal(n), 400) * 0.5
    env = np.minimum(1, t / 0.08) * np.minimum(1, (t[-1] - t) / 0.12)
    add(s * env, t0, g=g)
drone(0, T['hold'] / FPS, 48, 62, 0.22)
drone(T['lift'][0] / FPS, T['lift'][1] / FPS, 60, 45, 0.18)
n = int(T['hold'] / FPS * SR); t = np.arange(n) / SR
creak = bp(rng.standard_normal(n), 180, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * t) ** 2) * 0.12 * np.minimum(1, t / 0.4)
add(creak, 0)

ev = d['events']
for j, e in enumerate(ev):
    big = j == len(ev) - 1
    add(crunch(big), e['f'] / FPS, pan=rng.uniform(-0.4, 0.4), g=1.0 if big else 0.75)

add(hiss(1.2, 0.05, 0.5), T['hold'] / FPS + 0.05, g=0.9)          # steam
add(hiss(0.9, 0.02, 0.35), T['lift'][0] / FPS, g=1.0)               # release
# pop + ding at the phone
tt = np.arange(int(0.9 * SR)) / SR
pop = np.sin(2 * np.pi * 180 * tt * (1 - 0.8 * tt)) * np.exp(-tt / 0.04) * 0.8
ding = (0.5 * np.sin(2 * np.pi * 1318.5 * tt) + 0.3 * np.sin(2 * np.pi * 1975.5 * tt) + 0.12 * np.sin(2 * np.pi * 2637 * tt)) * np.exp(-tt / 0.35)
add(pop, (T['morph'][0] + 6) / FPS); add(ding * 0.55, (T['morph'][0] + 8) / FPS)
# whoosh into the screen
n = int(1.4 * SR); t = np.arange(n) / SR
w = rng.standard_normal(n); env = np.sin(np.pi * np.minimum(1, t / 1.4)) ** 2
w = bp(w, 400, 3500) * env * 0.35
add(w, T['zoom'][0] / FPS - 0.1)

mx = max(np.abs(L).max(), np.abs(R).max()); L /= mx / 0.89; R /= mx / 0.89
wavfile.write(out, SR, (np.stack([L, R], 1) * 32767).astype(np.int16))
print('ok', out, len(L) / SR)
