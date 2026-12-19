"""BKORTOWER - visual effects toolkit.

* procedural textures (glow, soft disc, terrain, vignette) - no image assets needed
* glyph atlas: digits/letters are rendered once and drawn as textured quads
* particle pool, shock-wave rings, floating texts

Convention used everywhere: instructions are added with `canvas.add(...)`
(never inside a `with canvas:` block) so helpers can be freely mixed.
"""
import math
import random

from kivy.core.text import Label as CoreLabel
from kivy.graphics import Color, Line, Rectangle
from kivy.graphics.texture import Texture


# ----------------------------------------------------------------------------
# pure-python pixel generators (return w, h, bytes) - easy to unit test
# ----------------------------------------------------------------------------
def _smooth(t):
    return t * t * (3.0 - 2.0 * t)


def glow_bytes(n=64, power=2.1):
    buf = bytearray(n * n * 4)
    c = (n - 1) / 2.0
    for j in range(n):
        for i in range(n):
            d = math.hypot(i - c, j - c) / c
            a = 0.0 if d >= 1.0 else (1.0 - d) ** power
            k = (j * n + i) * 4
            buf[k] = buf[k + 1] = buf[k + 2] = 255
            buf[k + 3] = int(255 * a)
    return n, n, bytes(buf)


def disc_bytes(n=48):
    buf = bytearray(n * n * 4)
    c = (n - 1) / 2.0
    for j in range(n):
        for i in range(n):
            d = math.hypot(i - c, j - c) / c
            a = 1.0 if d <= 0.82 else max(0.0, 1.0 - (d - 0.82) / 0.18)
            k = (j * n + i) * 4
            buf[k] = buf[k + 1] = buf[k + 2] = 255
            buf[k + 3] = int(255 * a)
    return n, n, bytes(buf)


def vignette_bytes(w=32, h=18):
    buf = bytearray(w * h * 4)
    for j in range(h):
        for i in range(w):
            dx = (i + 0.5) / w * 2 - 1
            dy = (j + 0.5) / h * 2 - 1
            d = min(1.0, math.sqrt(dx * dx * 0.8 + dy * dy * 1.1) / 1.25)
            a = 0.62 * (d ** 2.6)
            k = (j * w + i) * 4
            buf[k] = buf[k + 1] = buf[k + 2] = 0
            buf[k + 3] = int(255 * a)
    return w, h, bytes(buf)


def terrain_bytes(w, h, base, light, seed):
    """Soft cloudy ground texture (value noise, 3 octaves) with a hex-ish sparkle."""
    rnd = random.Random(seed * 131 + 7)

    def lattice(gw, gh):
        return [[rnd.random() for _ in range(gw + 2)] for _ in range(gh + 2)]

    octs = [(lattice(4, 3), 4, 3, 0.56), (lattice(9, 5), 9, 5, 0.30), (lattice(20, 11), 20, 11, 0.14)]

    def sample(L, gw, gh, u, v):
        fx, fy = u * gw, v * gh
        i, j = int(fx), int(fy)
        tx, ty = _smooth(fx - i), _smooth(fy - j)
        a = L[j][i] * (1 - tx) + L[j][i + 1] * tx
        b = L[j + 1][i] * (1 - tx) + L[j + 1][i + 1] * tx
        return a * (1 - ty) + b * ty

    buf = bytearray(w * h * 4)
    for j in range(h):
        v = j / float(h)
        for i in range(w):
            u = i / float(w)
            n = 0.0
            for L, gw, gh, wt in octs:
                n += sample(L, gw, gh, u, v) * wt
            n = max(0.0, min(1.0, (n - 0.25) * 1.7)) ** 1.25
            n += (rnd.random() - 0.5) * 0.05
            k = (j * w + i) * 4
            for c in range(3):
                val = base[c] + (light[c] - base[c]) * n
                buf[k + c] = max(0, min(255, int(val * 255)))
            buf[k + 3] = 255
    return w, h, bytes(buf)


def _tex(w, h, data, linear=True):
    t = Texture.create(size=(w, h), colorfmt='rgba')
    if linear:
        t.mag_filter = 'linear'
        t.min_filter = 'linear'
    t.blit_buffer(data, colorfmt='rgba', bufferfmt='ubyte')
    return t


_cache = {}


def glow_texture():
    if 'glow' not in _cache:
        _cache['glow'] = _tex(*glow_bytes())
    return _cache['glow']


def disc_texture():
    if 'disc' not in _cache:
        _cache['disc'] = _tex(*disc_bytes())
    return _cache['disc']


def vignette_texture():
    if 'vig' not in _cache:
        _cache['vig'] = _tex(*vignette_bytes())
    return _cache['vig']


def terrain_texture(theme, seed):
    w, h, d = terrain_bytes(96, 54, theme['base'], theme['light'], seed)
    return _tex(w, h, d)


# ----------------------------------------------------------------------------
# glyph atlas
# ----------------------------------------------------------------------------
class Atlas:
    CHARS = '0123456789+-x%/:!?.ABCDEFGHIJKLMNOPQRSTUVWXYZ'

    def __init__(self):
        self.tex = {}
        for ch in self.CHARS:
            try:
                cl = CoreLabel(text=ch, font_size=64, bold=True)
                cl.refresh()
                if cl.texture is not None:
                    self.tex[ch] = cl.texture
            except Exception:
                pass
        hs = [t.height for t in self.tex.values()] or [64]
        self.base_h = float(max(hs))

    def adv(self, ch, h):
        if ch == ' ':
            return h * 0.34
        t = self.tex.get(ch)
        if t is None:
            return h * 0.5
        return t.width * (h / self.base_h) + h * 0.03

    def width(self, s, h):
        return sum(self.adv(c, h) for c in s)

    def draw(self, cv, s, x, y, h, color=(1, 1, 1, 1), shadow=0.0, align='center'):
        """Draw text `s` (uppercase/digits) with its vertical centre at y."""
        s = str(s).upper()
        total = self.width(s, h)
        if align == 'center':
            px = x - total / 2.0
        elif align == 'right':
            px = x - total
        else:
            px = x
        k = h / self.base_h
        for ch in s:
            t = self.tex.get(ch)
            if t is not None:
                gw, gh = t.width * k, t.height * k
                if shadow > 0:
                    cv.add(Color(0, 0, 0, color[3] * 0.55))
                    cv.add(Rectangle(texture=t, pos=(px + shadow, y - gh / 2.0 - shadow), size=(gw, gh)))
                cv.add(Color(color[0], color[1], color[2], color[3]))
                cv.add(Rectangle(texture=t, pos=(px, y - gh / 2.0), size=(gw, gh)))
            px += self.adv(ch, h)
        return total


_atlas = []


def get_atlas():
    if not _atlas:
        _atlas.append(Atlas())
    return _atlas[0]


# ----------------------------------------------------------------------------
# particles / rings / floating text   (all in WORLD coordinates)
# ----------------------------------------------------------------------------
class Particles:
    """Pooled glow particles. Each entry:
    [x, y, vx, vy, life, maxlife, s0, s1, r, g, b, a, drag, grav]"""

    def __init__(self, cap=240):
        self.cap = cap
        self.p = []

    def add(self, x, y, vx, vy, life, s0, s1, col, a=1.0, drag=0.0, grav=0.0):
        if len(self.p) >= self.cap:
            return
        self.p.append([x, y, vx, vy, life, life, s0, s1, col[0], col[1], col[2], a, drag, grav])

    def clear(self):
        self.p = []

    def update(self, dt):
        p = self.p
        i = 0
        while i < len(p):
            q = p[i]
            q[4] -= dt
            if q[4] <= 0:
                p[i] = p[-1]
                p.pop()
                continue
            k = 1.0 - q[12] * dt
            if k < 0:
                k = 0.0
            q[2] *= k
            q[3] = q[3] * k + q[13] * dt
            q[0] += q[2] * dt
            q[1] += q[3] * dt
            i += 1

    def draw(self, cv, tex, w2s, sc):
        add = cv.add
        for q in self.p:
            t = q[4] / q[5]                      # 1 -> 0
            size = (q[7] + (q[6] - q[7]) * t) * sc
            if size < 0.5:
                continue
            x, y = w2s(q[0], q[1])
            add(Color(q[8], q[9], q[10], q[11] * min(1.0, t * 1.6)))
            add(Rectangle(texture=tex, pos=(x - size, y - size), size=(size * 2, size * 2)))


class Rings:
    def __init__(self):
        self.r = []

    def add(self, x, y, r0, r1, life, col, w=2.0):
        self.r.append([x, y, r0, r1, life, life, col, w])

    def clear(self):
        self.r = []

    def update(self, dt):
        for q in self.r:
            q[4] -= dt
        self.r = [q for q in self.r if q[4] > 0]

    def draw(self, cv, w2s, sc, u):
        for q in self.r:
            t = 1.0 - q[4] / q[5]               # 0 -> 1
            e = 1.0 - (1.0 - t) ** 3
            rad = (q[2] + (q[3] - q[2]) * e) * sc
            x, y = w2s(q[0], q[1])
            c = q[6]
            cv.add(Color(c[0], c[1], c[2], (1.0 - t) * 0.9))
            cv.add(Line(circle=(x, y, rad), width=max(1.0, q[7] * u * (1.0 - t * 0.6))))


class Floaters:
    def __init__(self):
        self.f = []

    def add(self, x, y, text, col, h=4.0, life=1.1):
        self.f.append([x, y, text, col, h, life, life])

    def clear(self):
        self.f = []

    def update(self, dt):
        for q in self.f:
            q[6] -= dt
            q[1] += 7.0 * dt * max(0.25, q[6] / q[5])
        self.f = [q for q in self.f if q[6] > 0]

    def draw(self, cv, atlas, w2s, sc):
        for q in self.f:
            t = 1.0 - q[6] / q[5]
            pop = 1.0 + 0.55 * max(0.0, 1.0 - t * 7.0)
            a = 1.0 if t < 0.6 else max(0.0, 1.0 - (t - 0.6) / 0.4)
            x, y = w2s(q[0], q[1])
            c = q[3]
            atlas.draw(cv, q[2], x, y, q[4] * sc * pop, (c[0], c[1], c[2], a), shadow=max(1.0, q[4] * sc * 0.06))


# ----------------------------------------------------------------------------
class NullSfx:
    def play(self, name, vol=1.0):
        pass
