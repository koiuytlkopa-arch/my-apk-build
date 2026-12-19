"""BKORTOWER - procedural audio.

No audio assets are shipped: every sound effect and the music loop are
synthesised once (in a background thread) into WAV files inside the app's
user-data folder, then loaded with Kivy's SoundLoader.
"""
import math
import os
import random
import threading
import time
import wave
from array import array

from kivy.clock import Clock

try:
    from kivy.core.audio import SoundLoader
except Exception:                                    # pragma: no cover
    SoundLoader = None

SR = 22050
MSR = 11025
TAU = math.pi * 2.0
VERSION = 'v2'

_SIN = [math.sin(TAU * i / 2048.0) for i in range(2048)]


def _osc(shape, ph):
    ph -= int(ph)
    if shape == 'sine':
        return _SIN[int(ph * 2048) & 2047]
    if shape == 'tri':
        return 4.0 * abs(ph - 0.5) - 1.0
    if shape == 'saw':
        return 2.0 * ph - 1.0
    if shape == 'square':
        return 1.0 if ph < 0.5 else -1.0
    return 0.0


def tone(freq, dur, vol=0.5, shape='sine', a=0.005, r=0.08, sr=SR, decay=0.0, f1=None):
    """One note. `decay` = exponential decay rate, `f1` = glide target frequency."""
    n = int(dur * sr)
    out = [0.0] * n
    ph = 0.0
    for i in range(n):
        t = i / float(sr)
        u = i / float(max(1, n))
        f = freq if f1 is None else freq + (f1 - freq) * u
        ph += f / sr
        env = min(1.0, t / a) if a > 0 else 1.0
        rem = dur - t
        if rem < r:
            env *= max(0.0, rem / r)
        if decay:
            env *= math.exp(-decay * t)
        out[i] = _osc(shape, ph) * env * vol
    return out


def noise(dur, vol=0.5, lp=0.3, decay=10.0, sr=SR, seed=1):
    rnd = random.Random(seed)
    n = int(dur * sr)
    out = [0.0] * n
    y = 0.0
    for i in range(n):
        y += lp * ((rnd.random() * 2 - 1) - y)
        out[i] = y * vol * math.exp(-decay * i / float(sr))
    return out


class Buf:
    def __init__(self, dur, sr=SR):
        self.sr = sr
        self.d = [0.0] * int(dur * sr)

    def add(self, t0, samples, vol=1.0):
        i0 = int(t0 * self.sr)
        d = self.d
        for k, s in enumerate(samples):
            j = i0 + k
            if j >= len(d):
                break
            d[j] += s * vol
        return self


def _hz(note):
    """MIDI note number -> Hz."""
    return 440.0 * 2 ** ((note - 69) / 12.0)


# ----------------------------------------------------------------------------
# sound effects
# ----------------------------------------------------------------------------
def s_click():
    return Buf(0.08).add(0, tone(1100, 0.07, 0.45, 'sine', r=0.05, decay=22)).d


def s_deny():
    return Buf(0.2).add(0, tone(220, 0.18, 0.4, 'square', r=0.08, decay=8, f1=160)).d


def s_launch(var=0):
    b = Buf(0.3)
    b.add(0, tone(240 + var * 40, 0.26, 0.38, 'saw', a=0.01, r=0.12, f1=700 + var * 80))
    b.add(0, noise(0.22, 0.22, 0.35, 9.0, seed=3 + var))
    return b.d


def s_hit(var=0):
    b = Buf(0.35)
    b.add(0, noise(0.3, 0.9, 0.22 + 0.06 * var, 13.0, seed=7 + var))
    b.add(0, tone(150 - var * 15, 0.3, 0.8, 'sine', a=0.002, r=0.1, decay=9, f1=60))
    return b.d


def s_clash():
    b = Buf(0.22)
    b.add(0, noise(0.2, 0.7, 0.6, 18.0, seed=11))
    b.add(0, tone(1400, 0.15, 0.25, 'square', a=0.001, r=0.05, decay=25, f1=900))
    return b.d


def s_capture():
    b = Buf(0.75)
    for k, n in enumerate((72, 76, 79, 84)):
        b.add(k * 0.07, tone(_hz(n), 0.45, 0.32, 'tri', a=0.004, r=0.2, decay=3.5))
        b.add(k * 0.07, tone(_hz(n) * 2, 0.3, 0.12, 'sine', a=0.004, r=0.15, decay=5))
    b.add(0, noise(0.15, 0.4, 0.3, 20.0, seed=5))
    return b.d


def s_lost():
    b = Buf(0.7)
    for k, n in enumerate((67, 62)):
        b.add(k * 0.16, tone(_hz(n), 0.45, 0.35, 'saw', a=0.01, r=0.25, decay=3.5))
    return b.d


def s_reinforce():
    return Buf(0.2).add(0, tone(660, 0.16, 0.3, 'sine', r=0.08, decay=14, f1=880)).d


def s_power():
    b = Buf(0.8)
    b.add(0, tone(220, 0.6, 0.35, 'saw', a=0.02, r=0.25, f1=1320))
    b.add(0.25, tone(1760, 0.4, 0.2, 'sine', a=0.01, r=0.25, decay=5))
    b.add(0.3, noise(0.4, 0.25, 0.7, 6.0, seed=9))
    return b.d


def s_freeze():
    b = Buf(0.9)
    for k in range(7):
        b.add(k * 0.06, tone(1500 + k * 260, 0.35, 0.18, 'sine', a=0.002, r=0.2, decay=7))
    b.add(0, tone(90, 0.7, 0.35, 'sine', a=0.02, r=0.3, f1=45))
    return b.d


def s_star():
    b = Buf(0.5)
    b.add(0, tone(_hz(84), 0.45, 0.35, 'sine', a=0.002, r=0.2, decay=5))
    b.add(0, tone(_hz(91), 0.35, 0.2, 'sine', a=0.002, r=0.2, decay=6))
    return b.d


def s_win():
    b = Buf(1.9)
    seq = ((60, 0.0), (64, 0.14), (67, 0.28), (72, 0.42))
    for n, t0 in seq:
        b.add(t0, tone(_hz(n), 0.5, 0.30, 'tri', a=0.005, r=0.25, decay=2.0))
    for n in (72, 76, 79, 84):
        b.add(0.62, tone(_hz(n), 1.2, 0.2, 'tri', a=0.01, r=0.6, decay=1.2))
    b.add(0.62, tone(_hz(48), 1.2, 0.3, 'sine', a=0.01, r=0.6))
    return b.d


def s_lose():
    b = Buf(1.6)
    for k, n in enumerate((69, 65, 62, 57)):
        b.add(k * 0.28, tone(_hz(n), 0.6, 0.3, 'saw', a=0.01, r=0.35, decay=2.5))
    return b.d


SOUNDS = [
    ('click', s_click, 1), ('deny', s_deny, 1), ('launch', s_launch, 2), ('hit', s_hit, 3),
    ('clash', s_clash, 1), ('capture', s_capture, 1), ('lost', s_lost, 1),
    ('reinforce', s_reinforce, 1), ('power', s_power, 1), ('freeze', s_freeze, 1),
    ('star', s_star, 1), ('win', s_win, 1), ('lose', s_lose, 1),
]


def music_loop():
    """9.6 s ambient/epic loop: Am - F - C - G, pad + bass + arpeggio."""
    bpm = 100.0
    beat = 60.0 / bpm
    bar = beat * 4
    chords = [(57, (57, 60, 64)), (53, (53, 57, 60)), (48, (55, 60, 64)), (55, (55, 59, 62))]
    b = Buf(bar * 4, MSR)
    for ci, (root, notes) in enumerate(chords):
        t0 = ci * bar
        for n in notes:                                    # warm pad
            b.add(t0, tone(_hz(n), bar, 0.10, 'tri', a=0.5, r=0.5, sr=MSR), 1.0)
        for k in range(4):                                  # bass pulse
            b.add(t0 + k * beat, tone(_hz(root - 12), beat * 0.95, 0.30, 'sine', a=0.01, r=0.1, sr=MSR, decay=1.8))
        pat = [0, 1, 2, 1, 2, 1, 2, 1] if ci % 2 == 0 else [0, 2, 1, 2, 0, 2, 1, 2]
        for k, idx in enumerate(pat):                       # arpeggio
            n = notes[idx] + 12
            b.add(t0 + k * beat / 2, tone(_hz(n), beat * 0.9, 0.11, 'sine', a=0.004, r=0.1, sr=MSR, decay=3.2))
        time.sleep(0)
    return b.d


def write_wav(path, samples, sr=SR, gain=0.9):
    peak = max(0.001, max(abs(s) for s in samples)) if samples else 1.0
    g = gain / peak if peak > gain else 1.0
    data = array('h', [max(-32767, min(32767, int(math.tanh(s * g * 1.1) * 32767))) for s in samples])
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(data.tobytes())


class Sfx:
    def __init__(self, folder, muted=False):
        self.folder = folder
        self.muted = muted
        self.snd = {}
        self.music_snd = None
        self.music_wanted = False
        self.gen_done = False
        self.loaded = False
        self.last = {}
        self.rr = {}
        try:
            os.makedirs(folder, exist_ok=True)
        except Exception:
            pass

    # ---- generation (thread) ----
    def start(self):
        if SoundLoader is None:
            return
        threading.Thread(target=self._generate, daemon=True).start()
        Clock.schedule_interval(self._poll, 0.25)

    def _path(self, name):
        return os.path.join(self.folder, '%s_%s.wav' % (VERSION, name))

    def _generate(self):
        try:
            for name, fn, variants in SOUNDS:
                for v in range(variants):
                    p = self._path('%s%d' % (name, v))
                    if not os.path.exists(p):
                        data = fn(v) if variants > 1 else fn()
                        write_wav(p, data, SR)
                    time.sleep(0)
            p = self._path('music')
            if not os.path.exists(p):
                write_wav(p, music_loop(), MSR, gain=0.8)
        except Exception:
            pass
        self.gen_done = True

    def _poll(self, dt):
        if not self.gen_done:
            return True
        try:
            for name, fn, variants in SOUNDS:
                lst = []
                for v in range(variants):
                    s = SoundLoader.load(self._path('%s%d' % (name, v)))
                    if s is not None:
                        lst.append(s)
                self.snd[name] = lst
            self.music_snd = SoundLoader.load(self._path('music'))
            if self.music_snd is not None:
                self.music_snd.loop = True
                self.music_snd.volume = 0.30
        except Exception:
            pass
        self.loaded = True
        if self.music_wanted:
            self.music(True)
        return False

    # ---- playback ----
    def play(self, name, vol=1.0):
        if self.muted or not self.loaded:
            return
        lst = self.snd.get(name)
        if not lst:
            return
        now = time.time()
        if now - self.last.get(name, 0) < 0.045:
            return
        self.last[name] = now
        k = self.rr.get(name, 0)
        self.rr[name] = k + 1
        s = lst[random.randrange(len(lst))] if len(lst) > 1 else lst[0]
        try:
            s.volume = max(0.0, min(1.0, vol))
            s.stop()
            s.play()
        except Exception:
            pass

    def music(self, on):
        self.music_wanted = on
        if not self.loaded or self.music_snd is None:
            return
        try:
            if on and not self.muted:
                if self.music_snd.state != 'play':
                    self.music_snd.play()
            else:
                self.music_snd.stop()
        except Exception:
            pass

    def set_muted(self, m):
        self.muted = m
        self.music(self.music_wanted)

    def duck(self, low):
        if self.music_snd is not None:
            try:
                self.music_snd.volume = 0.12 if low else 0.30
            except Exception:
                pass
