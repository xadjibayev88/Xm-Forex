"""Original music and SFX for the promo30 film, synthesized from scratch (no samples, no third-party audio).

120 BPM, 4/4, 15 bars = 30 s, A minor (Am - F - C - G). The film grid starts at 0 on a downbeat.

  uv run --with numpy python3 scripts/make-music.py public/audio/promo30/music/promo30.wav
"""

import sys
import wave

import numpy as np

SR = 44100
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 15
N = int(SR * BAR * BARS)
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)


def t_at(bar, beat=1, frac=0.0):
    return ((bar - 1) * 4 + (beat - 1) + frac) * BEAT


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    L[i : i + len(sig)] += sig * gain * (1 - max(pan, 0))
    R[i : i + len(sig)] += sig * gain * (1 + min(pan, 0))


def env(n, attack, decay):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / decay)


def kick():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.002, 0.16)


def snare():
    n = int(0.25 * SR)
    noise = rng.standard_normal(n)
    noise = np.diff(noise, prepend=0)  # brighter
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * t) * env(n, 0.001, 0.05)
    return (noise * env(n, 0.001, 0.07) * 0.5 + tone * 0.6)


def hat(open_=False):
    n = int((0.18 if open_ else 0.06) * SR)
    noise = np.diff(rng.standard_normal(n), n=2, prepend=[0, 0])
    return noise * env(n, 0.0005, 0.05 if open_ else 0.015) * 0.18


def saw(freq, dur, voices=3, detune=0.006):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for v in range(voices):
        f = freq * (1 + detune * (v - (voices - 1) / 2))
        out += 2 * ((t * f + rng.random()) % 1) - 1
    return out / voices


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def note(midi):
    return 440 * 2 ** ((midi - 69) / 12)


# Am, F, C, G as (bass root, triad) in MIDI
CHORDS = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]


def pad(chord, dur):
    n = int(dur * SR)
    sig = sum(saw(note(m), dur, voices=3, detune=0.008) for m in chord) / len(chord)
    sig = lowpass(sig, 1400)
    t = np.arange(n) / SR
    shape = np.clip(t / 0.25, 0, 1) * np.clip((dur - t) / 0.3, 0, 1)
    return sig * shape


def bass(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(4 * np.pi * freq * t)
    return sig * env(n, 0.004, dur * 0.7) * np.clip((dur - t) / 0.02, 0, 1)


def pluck(freq):
    dur = 0.35
    n = int(dur * SR)
    sig = lowpass(saw(freq, dur, voices=2, detune=0.003), 3000)
    return sig * env(n, 0.002, 0.12)


def whoosh(dur=0.5):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    t = np.arange(n) / SR
    shape = np.sin(np.pi * t / dur) ** 2
    return lowpass(noise, 1800) * shape * 0.5


def click():
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 1800 * t) * env(n, 0.0005, 0.006)


full = set(range(3, 10)) | set(range(11, 15))
for bar in range(1, BARS + 1):
    root, triad = CHORDS[(bar - 1) % 4]
    start = t_at(bar)
    # pad every bar (ring-out on the last one)
    add(pad(triad, BAR * (1.6 if bar == BARS else 1.0)), start, 0.16, 0)
    if bar in full:
        for beat in range(1, 5):
            add(kick(), t_at(bar, beat), 0.9)
            if beat in (2, 4):
                add(snare(), t_at(bar, beat), 0.32)
            for half in (0, 0.5):
                add(hat(open_=half == 0.5 and beat == 4), t_at(bar, beat, half), 1.0, 0.2)
            for half in (0, 0.5):
                add(bass(note(root), BEAT / 2 * 0.95), t_at(bar, beat, half), 0.38)
    elif bar in (1, 2):
        for beat in range(1, 5):
            add(hat(), t_at(bar, beat, 0.5), 0.8, 0.2)
        if bar == 2:
            add(whoosh(BAR / 2), t_at(2, 3), 0.25)
    elif bar == 10:  # breakdown under "Avval demo. Keyin real."
        add(bass(note(root), BAR), start, 0.3)
    elif bar == BARS:
        add(kick(), start, 0.9)
        add(bass(note(root), BAR), start, 0.3)
    if bar >= 11 and bar < BARS:  # arp on the ending
        arp = triad + [triad[0] + 12]
        for k in range(8):
            add(pluck(note(arp[k % 4] + 12)), t_at(bar, 1, k * 0.5), 0.1, -0.3 if k % 2 else 0.3)

# SFX on the film's cues
for bar in (6, 8):
    add(whoosh(0.4), t_at(bar) - 0.2, 0.22)
for cue in (t_at(14, 1), t_at(14, 3)):
    add(click(), cue, 0.25)

# fade out the last bar's tail, normalize to -1 dBFS
fade = int(1.2 * SR)
ramp = np.linspace(1, 0, fade)
L[-fade:] *= ramp
R[-fade:] *= ramp
peak = max(np.abs(L).max(), np.abs(R).max())
gain = 10 ** (-1 / 20) / peak
stereo = (np.stack([L, R], axis=1) * gain * 32767).astype(np.int16)

out = sys.argv[1]
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(stereo.tobytes())
print(out, f"{N / SR:.2f}s")
