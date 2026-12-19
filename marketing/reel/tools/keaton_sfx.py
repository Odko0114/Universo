# Synthesised impact for the Keaton reel: low thump + wooden crack + dust hiss (no samples used).
import numpy as np, wave, sys
sr = 44100; n = int(sr * 1.6); t = np.arange(n) / sr
rng = np.random.default_rng(19)
thump = np.sin(2 * np.pi * (55 + 40 * np.exp(-t * 18)) * t) * np.exp(-t * 7) * 0.9
crack = rng.standard_normal(n) * np.exp(-t * 28) * 0.55
b = np.convolve(crack, np.ones(6) / 6, mode='same')  # soften the crack a little
hiss = rng.standard_normal(n) * np.exp(-t * 3.2) * 0.12
hiss = np.convolve(hiss, np.ones(40) / 40, mode='same') * 4
x = thump + b + hiss
x = np.tanh(x * 1.4) * 0.8
x[: int(sr * 0.004)] *= np.linspace(0, 1, int(sr * 0.004))
pcm = (x * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
