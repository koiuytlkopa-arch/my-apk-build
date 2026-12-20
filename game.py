"""BKORTOWER - game widget (logic + animated rendering + effects).

Rendering is one canvas rebuilt every frame from primitives and a few
procedural textures. Troops still travel as single squads (cheap), but each
squad is drawn as a marching formation. Everything is in world units
(160 x 90) and converted to screen pixels with `w2s`.
"""
import math
import random

from kivy.clock import Clock
from kivy.graphics import Color, Ellipse, Line, Quad, Rectangle, RoundedRectangle, Triangle
from kivy.graphics.texture import Texture
from kivy.uix.widget import Widget

import fx
import ui
from levels import WORLD_W, WORLD_H, build_level

GW, GH = 64, 36
CELL = WORLD_W / GW
COLB = {0: bytes((0, 0, 0, 0)), 1: bytes((70, 150, 255, 135)), 2: bytes((255, 80, 80, 135))}
TCOL = {0: (0.62, 0.65, 0.72), 1: (0.27, 0.60, 1.0), 2: (1.0, 0.32, 0.32)}
TDARK = {0: (0.28, 0.30, 0.36), 1: (0.09, 0.26, 0.60), 2: (0.58, 0.10, 0.13)}
TLIGHT = {0: (0.85, 0.87, 0.92), 1: (0.66, 0.86, 1.0), 2: (1.0, 0.74, 0.64)}
SQUAD_SPEED = 34.0  # world units per second
GOLD = (1.0, 0.82, 0.25)
ICE = (0.65, 0.92, 1.0)
CONFETTI = [(1, 0.35, 0.4), (1, 0.85, 0.3), (0.4, 0.9, 0.5), (0.4, 0.7, 1), (0.85, 0.5, 1)]
FRACS = (0.25, 0.5, 1.0)
BOOST_TIME, BOOST_CD = 7.0, 20.0
FREEZE_TIME, FREEZE_CD = 5.0, 26.0


class Game(Widget):
    __events__ = ('on_finish', 'on_pause')

    def __init__(self, **kw):
        super().__init__(**kw)
        self.sfx = fx.NullSfx()
        self.tex = Texture.create(size=(GW, GH), colorfmt='rgba')
        self.tex.mag_filter = 'linear'
        self.tex.min_filter = 'linear'
        self.glow = fx.glow_texture()
        self.disc = fx.disc_texture()
        self.vig = fx.vignette_texture()
        self.atlas = fx.get_atlas()
        self.terrain = None
        self.theme = None
        self.parts = fx.Particles(240)
        self.rings = fx.Rings()
        self.floats = fx.Floaters()
        self.buf = bytearray(GW * GH * 4)
        self.cells = [0] * (GW * GH)
        self.counts = [GW * GH, 0, 0]
        self.towers, self.squads, self.waves, self.motes, self.clouds = [], [], [], [], []
        self.level = 1
        self.running = False
        self.finished = False
        self.paused = False
        self.dirty = True
        self.drag = None
        self.sel = None
        self.frac = 0.5
        self.session = 0
        self.t = 0.0
        self.t_level = 0.0
        self.tscale = 1.0
        self.shake = 0.0
        self.shx = self.shy = 0.0
        self.flash = 0.0
        self.flash_col = (1, 1, 1)
        self.boost_t = self.freeze_t = 0.0
        self.cd = [0.0, 0.0]
        self.sc, self.ox, self.oy, self.u = 1.0, 0.0, 0.0, 1.0
        self.frame_avg = 1 / 60.
        self.quality = 1.0
        self.hit = {}
        self.won = False
        self.active = False
        self.bind(pos=self.relayout, size=self.relayout)
        Clock.schedule_interval(self.update, 1 / 60.)

    # ---------- events ----------
    def on_finish(self, won, stars):
        pass

    def on_pause(self):
        pass

    # ---------- coordinates ----------
    def w2s(self, x, y):
        return self.ox + self.shx + x * self.sc, self.oy + self.shy + y * self.sc

    def s2w(self, x, y):
        return (x - self.ox) / self.sc, (y - self.oy) / self.sc

    def relayout(self, *a):
        if self.width <= 0 or self.height <= 0:
            return
        self.sc = min(self.width / WORLD_W, self.height / WORLD_H)
        self.ox = self.x + (self.width - WORLD_W * self.sc) / 2
        self.oy = self.y + (self.height - WORLD_H * self.sc) / 2
        self.u = max(0.5, self.height / 360.0)
        u = self.u
        W, H = self.width, self.height
        right, top, left, bot = self.x + W, self.y + H, self.x + 0, self.y + 0
        self.hit = {
            'pause': (right - 14 * u - 32 * u, top - 8 * u - 32 * u, 32 * u, 32 * u),
        }
        for k in range(3):
            self.hit['f%d' % k] = (left + 14 * u + k * 50 * u, bot + 12 * u, 46 * u, 28 * u)
        ab = 27 * u
        self.hit['a0'] = (right - 14 * u - ab, bot + 14 * u + ab, ab)
        self.hit['a1'] = (right - 14 * u - ab * 3 - 10 * u, bot + 14 * u + ab, ab)

    # ---------- level ----------
    def load(self, level):
        d = build_level(level)
        self.session += 1
        self.level = level
        self.theme = d['theme']
        self.terrain = fx.terrain_texture(self.theme, level)
        self.towers, self.squads, self.waves = [], [], []
        self.parts.clear()
        self.rings.clear()
        self.floats.clear()
        self.cells = [0] * (GW * GH)
        self.buf = bytearray(GW * GH * 4)
        self.counts = [GW * GH, 0, 0]
        for t in d['towers']:
            tw = dict(t)
            tw['pt'] = random.random() * 0.6
            tw['ph'] = random.random() * 6.28
            tw['pop'] = 0.0
            tw['flash'] = 0.0
            tw['shk'] = 0.0
            tw['fx'] = random.random()
            self.towers.append(tw)
        self.ai_think, self.ai_caution, self.ai_grow = d['think'], d['caution'], d['grow']
        self.ai_t = 2.5
        self.finished = False
        self.won = False
        self.running = True
        self.active = True
        self.paused = False
        self.drag = None
        self.sel = None
        self.t_level = 0.0
        self.tscale = 1.0
        self.shake = 0.0
        self.flash = 0.0
        self.boost_t = self.freeze_t = 0.0
        self.cd = [0.0, 0.0]
        rnd = random.Random(level)
        self.motes = [[rnd.uniform(0, WORLD_W), rnd.uniform(0, WORLD_H), rnd.uniform(-1.2, 1.2),
                       rnd.uniform(0.6, 2.2), rnd.uniform(0, 6.28), rnd.uniform(0.4, 1.0)] for _ in range(26)]
        self.clouds = [[rnd.uniform(0, WORLD_W), rnd.uniform(10, WORLD_H - 10), rnd.uniform(1.5, 4.0),
                        rnd.uniform(34, 60)] for _ in range(4)]
        for tw in self.towers:
            if tw['owner']:
                self.paint_disk(tw['x'], tw['y'], 6, tw['owner'])
        self.relayout()
        self.dirty = True

    def stop(self):
        self.session += 1
        self.running = False
        self.active = False
        self.paused = False

    # ---------- painting ----------
    def cell_of(self, x, y):
        i = min(GW - 1, max(0, int(x / CELL)))
        j = min(GH - 1, max(0, int(y / CELL)))
        return j * GW + i

    def paint_disk(self, wx, wy, rad, owner):
        cx, cy = int(wx / CELL), int(wy / CELL)
        ri = int(rad) + 1
        r2 = rad * rad
        cells, counts, buf, col = self.cells, self.counts, self.buf, COLB[owner]
        for j in range(max(0, cy - ri), min(GH, cy + ri + 1)):
            for i in range(max(0, cx - ri), min(GW, cx + ri + 1)):
                if (i - cx) ** 2 + (j - cy) ** 2 <= r2:
                    idx = j * GW + i
                    old = cells[idx]
                    if old != owner:
                        counts[old] -= 1
                        counts[owner] += 1
                        cells[idx] = owner
                        buf[idx * 4: idx * 4 + 4] = col
                        self.dirty = True

    # ---------- effect helpers ----------
    def burst(self, x, y, col, n=14, speed=22.0, life=0.6, size=(2.0, 0.3), grav=0.0, drag=1.6, a=1.0):
        n = max(1, int(n * self.quality))
        for _ in range(n):
            ang = random.random() * 6.2832
            sp = speed * (0.3 + 0.7 * random.random())
            self.parts.add(x, y, math.cos(ang) * sp, math.sin(ang) * sp, life * (0.6 + 0.7 * random.random()),
                           size[0] * (0.6 + 0.6 * random.random()), size[1], col, a, drag, grav)

    def add_shake(self, amt):
        self.shake = min(14.0, max(self.shake, amt))

    def add_flash(self, amt, col=(1, 1, 1)):
        self.flash = max(self.flash, amt)
        self.flash_col = col

    # ---------- actions ----------
    def send(self, owner, i, j, frac=0.5):
        a, b = self.towers[i], self.towers[j]
        n = int(a['troops'] * frac)
        if n < 1:
            return False
        a['troops'] -= n
        dist = max(1.0, math.hypot(b['x'] - a['x'], b['y'] - a['y']))
        self.squads.append(dict(owner=owner, n=n, x0=a['x'], y0=a['y'], x1=b['x'], y1=b['y'],
                                p=0.0, len=dist, to=j, cx=a['x'], cy=a['y'], tr=0.0, ph=random.random() * 6))
        a['pop'] = max(a['pop'], 0.35)
        c = TCOL[owner]
        self.rings.add(a['x'], a['y'], a['r'], a['r'] * 2.1, 0.45, c, 1.8)
        self.burst(a['x'], a['y'], c, 8, 18, 0.45, (1.6, 0.2))
        if owner == 1:
            self.sfx.play('launch', 0.7)
        return True

    def send_player(self, i, j):
        if i is None or j is None or i == j or i >= len(self.towers):
            return
        if self.towers[i]['owner'] != 1:
            return
        self.send(1, i, j, self.frac)

    def arrive(self, s):
        tw = self.towers[s['to']]
        c = TCOL[s['owner']]
        x, y = tw['x'], tw['y']
        if tw['owner'] == s['owner']:
            tw['troops'] += s['n']
            tw['pop'] = max(tw['pop'], 0.5)
            self.burst(x, y, TLIGHT[s['owner']], 6, 12, 0.5, (1.4, 0.2))
            self.floats.add(x, y + tw['r'] + 2, '+%d' % s['n'], (0.6, 1, 0.65), 3.4, 0.9)
            if s['owner'] == 1:
                self.sfx.play('reinforce', 0.6)
            return
        tw['troops'] -= s['n']
        tw['flash'] = 1.0
        tw['shk'] = 1.0
        self.burst(x, y, c, 12, 26, 0.6, (2.0, 0.3))
        self.burst(x, y, (1, 0.95, 0.7), 6, 32, 0.35, (1.4, 0.2))
        self.floats.add(x, y + tw['r'] + 2, '-%d' % s['n'], (1, 0.55, 0.45) if s['owner'] == 1 else (1, 0.8, 0.5), 3.6, 0.9)
        self.add_shake(2.0 + min(4.0, s['n'] * 0.08))
        self.sfx.play('hit', 0.9)
        if tw['troops'] < 0:
            was = tw['owner']
            tw['owner'] = s['owner']
            tw['troops'] = max(1.0, -tw['troops'])
            tw['pop'] = 1.0
            if self.sel == s['to'] and s['owner'] != 1:
                self.sel = None
            self.waves.append([x, y, 2.0, 10.0 if tw['r'] > 7 else 8.5, s['owner']])
            self.rings.add(x, y, tw['r'], 22, 0.9, c, 3.0)
            self.rings.add(x, y, tw['r'], 14, 0.65, (1, 1, 1), 2.0)
            self.burst(x, y, c, 30, 38, 1.0, (2.6, 0.3), grav=-6.0, drag=1.0)
            self.burst(x, y, (1, 1, 1), 12, 30, 0.7, (1.8, 0.2))
            self.add_shake(7.0)
            self.add_flash(0.22 if s['owner'] == 1 else 0.14, c)
            if s['owner'] == 1:
                self.floats.add(x, y + tw['r'] + 6, 'CAPTURED!', GOLD, 4.6, 1.3)
                self.sfx.play('capture', 1.0)
            else:
                self.floats.add(x, y + tw['r'] + 6, 'LOST!', (1, 0.45, 0.4), 4.6, 1.3)
                self.sfx.play('lost', 1.0)

    def clash(self, a, b):
        m = min(a['n'], b['n'])
        a['n'] -= m
        b['n'] -= m
        x, y = (a['cx'] + b['cx']) / 2, (a['cy'] + b['cy']) / 2
        self.burst(x, y, (1, 0.9, 0.6), 10, 24, 0.4, (1.6, 0.2))
        self.burst(x, y, TCOL[a['owner']], 5, 18, 0.5, (1.8, 0.2))
        self.burst(x, y, TCOL[b['owner']], 5, 18, 0.5, (1.8, 0.2))
        self.rings.add(x, y, 1.0, 6.5, 0.4, (1, 1, 1), 1.6)
        self.add_shake(1.8)
        self.sfx.play('clash', 0.6)

    def use_ability(self, k):
        if not self.running or self.finished or self.paused:
            return
        if self.cd[k] > 0:
            self.sfx.play('deny', 0.6)
            return
        if k == 0:
            self.boost_t, self.cd[0] = BOOST_TIME, BOOST_CD
            self.floats.add(WORLD_W / 2, WORLD_H / 2 + 8, 'BOOST!', GOLD, 7.0, 1.4)
            for tw in self.towers:
                if tw['owner'] == 1:
                    self.burst(tw['x'], tw['y'], GOLD, 14, 24, 0.8, (2.2, 0.3), grav=8.0)
                    self.rings.add(tw['x'], tw['y'], tw['r'], tw['r'] * 3, 0.7, GOLD, 2.4)
            self.sfx.play('power', 1.0)
            self.add_flash(0.12, GOLD)
        else:
            self.freeze_t, self.cd[1] = FREEZE_TIME, FREEZE_CD
            self.floats.add(WORLD_W / 2, WORLD_H / 2 + 8, 'FREEZE!', ICE, 7.0, 1.4)
            for tw in self.towers:
                if tw['owner'] == 2:
                    self.burst(tw['x'], tw['y'], ICE, 16, 20, 0.9, (2.2, 0.3), grav=-4.0)
                    self.rings.add(tw['x'], tw['y'], tw['r'], tw['r'] * 3, 0.7, ICE, 2.4)
            self.sfx.play('freeze', 1.0)
            self.add_flash(0.12, ICE)

    def ai_move(self):
        mine = [t for t in self.towers if t['owner'] == 2 and t['troops'] >= 10]
        if not mine:
            return
        src = max(random.sample(mine, min(2, len(mine))), key=lambda t: t['troops'])
        si = self.towers.index(src)
        best, bs = None, -1e9
        for j, t in enumerate(self.towers):
            if t is src or t['owner'] == 2:
                continue
            d = math.hypot(t['x'] - src['x'], t['y'] - src['y'])
            need = t['troops'] + 2 + d * 0.04
            if src['troops'] * 0.5 > need * self.ai_caution:
                score = 100 - d - need * 0.5 + (15 if t['owner'] == 1 else 0)
                if score > bs:
                    best, bs = j, score
        if best is not None:
            self.send(2, si, best, 0.5)
        elif src['troops'] > 28 and random.random() < 0.3:
            own = [j for j, t in enumerate(self.towers) if t['owner'] == 2 and t is not src]
            if own:
                self.send(2, si, min(own, key=lambda j: self.towers[j]['troops']), 0.4)

    # ---------- loop ----------
    def update(self, dt):
        if not self.active:
            return
        raw = min(dt, 0.05)
        self.frame_avg += (dt - self.frame_avg) * 0.05
        self.quality = 1.0 if self.frame_avg < 0.021 else (0.7 if self.frame_avg < 0.030 else 0.45)
        if self.towers and not self.paused:
            self.tscale += (1.0 - self.tscale) * min(1.0, raw * 1.1)
            sdt = raw * self.tscale
            self.t += raw
            self.t_level += raw
            if self.running:
                self.step(sdt)
            self.fx_update(sdt, raw)
        self.render()

    def fx_update(self, sdt, raw):
        self.parts.update(sdt)
        self.rings.update(sdt)
        self.floats.update(sdt)
        self.shake = max(0.0, self.shake - raw * 22.0)
        if self.shake > 0.05:
            a = self.shake * self.u * 0.6
            self.shx, self.shy = random.uniform(-a, a), random.uniform(-a, a)
        else:
            self.shx = self.shy = 0.0
        self.flash = max(0.0, self.flash - raw * 1.6)
        for tw in self.towers:
            tw['pop'] = max(0.0, tw['pop'] - raw * 2.2)
            tw['flash'] = max(0.0, tw['flash'] - raw * 4.0)
            tw['shk'] = max(0.0, tw['shk'] - raw * 5.0)
        for m in self.motes:
            m[0] += m[2] * raw
            m[1] += m[3] * raw * 0.5
            if m[0] < -2:
                m[0] = WORLD_W + 2
            elif m[0] > WORLD_W + 2:
                m[0] = -2
            if m[1] > WORLD_H + 2:
                m[1] = -2
        for c in self.clouds:
            c[0] += c[2] * raw
            if c[0] > WORLD_W + 40:
                c[0] = -40

    def step(self, dt):
        cells = self.cells
        self.boost_t = max(0.0, self.boost_t - dt)
        self.freeze_t = max(0.0, self.freeze_t - dt)
        self.cd[0] = max(0.0, self.cd[0] - dt)
        self.cd[1] = max(0.0, self.cd[1] - dt)
        q = self.quality
        for tw in self.towers:
            o = tw['owner']
            if not o:
                continue
            under = cells[self.cell_of(tw['x'], tw['y'])]
            m = 1.25 if under == o else (0.75 if under else 1.0)
            if o == 2:
                m *= self.ai_grow
                if self.freeze_t > 0:
                    m = 0.0
                    if random.random() < dt * 6 * q:
                        self.parts.add(tw['x'] + random.uniform(-tw['r'], tw['r']), tw['y'] + tw['r'],
                                       random.uniform(-2, 2), random.uniform(1, 4), 0.9, 1.1, 0.2, ICE, 0.9, 0.5, -1.0)
            elif self.boost_t > 0:
                m *= 2.3
                if random.random() < dt * 7 * q:
                    self.parts.add(tw['x'] + random.uniform(-tw['r'], tw['r']), tw['y'] + tw['r'] * 0.5,
                                   random.uniform(-2, 2), random.uniform(6, 12), 0.7, 1.2, 0.2, GOLD, 0.9, 0.8, 0.0)
            if tw['troops'] < tw['cap']:
                tw['troops'] = min(tw['cap'], tw['troops'] + tw['grow'] * m * dt)
            tw['pt'] -= dt
            if tw['pt'] <= 0:
                tw['pt'] = 0.6
                self.paint_disk(tw['x'], tw['y'], 3 + min(tw['troops'], 60) / 15.0, o)
        for w in self.waves[:]:
            w[2] += 28.0 * dt
            self.paint_disk(w[0], w[1], min(w[2], w[3]), w[4])
            if w[2] >= w[3]:
                self.waves.remove(w)
        for s in self.squads[:]:
            sp = SQUAD_SPEED
            if s['owner'] == 2 and self.freeze_t > 0:
                sp *= 0.2
            s['p'] += sp * dt / s['len']
            p = min(1.0, s['p'])
            s['cx'] = s['x0'] + (s['x1'] - s['x0']) * p
            s['cy'] = s['y0'] + (s['y1'] - s['y0']) * p
            self.paint_disk(s['cx'], s['cy'], 1.3, s['owner'])
            s['tr'] -= dt
            if s['tr'] <= 0:
                s['tr'] = 0.05 / max(0.3, q)
                c = TCOL[s['owner']]
                self.parts.add(s['cx'] + random.uniform(-1, 1), s['cy'] + random.uniform(-1, 1),
                               random.uniform(-2, 2), random.uniform(-2, 2), 0.5, 1.6, 0.2, c, 0.55, 1.0, 0.0)
            if s['p'] >= 1.0:
                self.squads.remove(s)
                self.arrive(s)
        # squads of opposite owners fight when they meet on the road
        sq = self.squads
        for i in range(len(sq)):
            a = sq[i]
            if a['n'] <= 0:
                continue
            for j in range(i + 1, len(sq)):
                b = sq[j]
                if b['n'] <= 0 or a['owner'] == b['owner']:
                    continue
                if (a['cx'] - b['cx']) ** 2 + (a['cy'] - b['cy']) ** 2 < 6.5:
                    self.clash(a, b)
                    if a['n'] <= 0:
                        break
        self.squads = [s for s in self.squads if s['n'] > 0]
        if self.freeze_t <= 0:
            self.ai_t -= dt
        if self.ai_t <= 0 and not self.finished:
            self.ai_t = self.ai_think * (0.8 + random.random() * 0.4)
            self.ai_move()
        if not self.finished:
            pl = any(t['owner'] == 1 for t in self.towers) or any(s['owner'] == 1 for s in self.squads)
            en = any(t['owner'] == 2 for t in self.towers) or any(s['owner'] == 2 for s in self.squads)
            if not en:
                self.finish(True)
            elif not pl:
                self.finish(False)

    def finish(self, won):
        self.finished = True
        self.won = won
        self.drag = None
        self.sel = None
        pct = self.counts[1] / float(GW * GH)
        stars = (3 if pct >= 0.5 else 2 if pct >= 0.3 else 1) if won else 0
        self.tscale = 0.3
        if won:
            self.sfx.play('win', 1.0)
            self.add_flash(0.3, (1, 1, 1))
            for _ in range(int(110 * max(0.5, self.quality))):
                self.parts.add(random.uniform(0, WORLD_W), WORLD_H + random.uniform(0, 14), random.uniform(-6, 6),
                               random.uniform(-30, -8), random.uniform(1.8, 3.0), random.uniform(1.4, 2.2), 0.9,
                               random.choice(CONFETTI), 1.0, 0.3, -2.0)
            for tw in self.towers:
                if tw['owner'] == 1:
                    self.burst(tw['x'], tw['y'], GOLD, 14, 34, 1.1, (2.4, 0.3), grav=-8.0)
        else:
            self.sfx.play('lose', 1.0)
            self.add_shake(9.0)
            self.add_flash(0.3, (1, 0.2, 0.2))
        tok = self.session

        def done(dt):
            if self.session != tok:
                return
            self.running = False
            self.dispatch('on_finish', won, stars)
        Clock.schedule_once(done, 1.5)

    # ---------- drawing ----------
    def render(self):
        if not self.hit:
            return
        if self.dirty:
            self.tex.blit_buffer(bytes(self.buf), colorfmt='rgba', bufferfmt='ubyte')
            self.dirty = False
        cv = self.canvas
        cv.clear()
        add = cv.add
        sc, u, t = self.sc, self.u, self.t
        w2s = self.w2s
        ox, oy = self.ox + self.shx, self.oy + self.shy
        ww, wh = WORLD_W * sc, WORLD_H * sc
        add(Color(0.03, 0.035, 0.06, 1))
        add(Rectangle(pos=self.pos, size=self.size))
        if self.terrain is not None:
            add(Color(1, 1, 1, 1))
            add(Rectangle(texture=self.terrain, pos=(ox, oy), size=(ww, wh)))
        # faint map grid
        add(Color(1, 1, 1, 0.045))
        for gx in range(10, int(WORLD_W), 10):
            add(Rectangle(pos=(ox + gx * sc, oy), size=(max(1.0, u * 0.6), wh)))
        for gy in range(10, int(WORLD_H), 10):
            add(Rectangle(pos=(ox, oy + gy * sc), size=(ww, max(1.0, u * 0.6))))
        # territory paint
        add(Color(1, 1, 1, 1))
        add(Rectangle(texture=self.tex, pos=(ox, oy), size=(ww, wh)))
        # drifting cloud shadows + dust motes
        add(Color(0, 0, 0, 0.13))
        for c in self.clouds:
            cx, cy = w2s(c[0], c[1])
            g = c[3] * sc
            add(Rectangle(texture=self.glow, pos=(cx - g, cy - g * 0.6), size=(g * 2, g * 1.2)))
        acc = self.theme['accent'] if self.theme else (1, 1, 1)
        for m in self.motes:
            mx, my = w2s(m[0], m[1])
            a = 0.18 + 0.16 * math.sin(t * 1.5 + m[4])
            g = (0.9 + m[5]) * sc
            add(Color(acc[0], acc[1], acc[2], a))
            add(Rectangle(texture=self.glow, pos=(mx - g, my - g), size=(g * 2, g * 2)))
        add(Color(1, 1, 1, 0.22))
        add(Line(rectangle=(ox, oy, ww, wh), width=max(1.0, u * 1.2)))
        # towers
        for k, tw in enumerate(self.towers):
            self.draw_tower(add, k, tw)
        # squads
        for s in self.squads:
            self.draw_squad(add, s)
        # effects
        self.parts.draw(cv, self.glow, w2s, sc)
        self.rings.draw(cv, w2s, sc, u)
        self.floats.draw(cv, self.atlas, w2s, sc)
        self.draw_drag(add)
        # screen overlays
        if self.freeze_t > 0:
            add(Color(0.45, 0.8, 1.0, 0.09 + 0.03 * math.sin(t * 5)))
            add(Rectangle(pos=self.pos, size=self.size))
        add(Color(1, 1, 1, 1))
        add(Rectangle(texture=self.vig, pos=self.pos, size=self.size))
        if self.flash > 0:
            fc = self.flash_col
            add(Color(fc[0], fc[1], fc[2], min(0.6, self.flash)))
            add(Rectangle(pos=self.pos, size=self.size))
        self.draw_hud(add)
        self.draw_banner(add)

    def draw_tower(self, add, k, tw):
        sc, t, u = self.sc, self.t, self.u
        o = tw['owner']
        cx, cy = self.w2s(tw['x'], tw['y'])
        if tw['shk'] > 0:
            cx += random.uniform(-1, 1) * tw['shk'] * 3 * u
            cy += random.uniform(-1, 1) * tw['shk'] * 3 * u
        pop = tw['pop']
        r = tw['r'] * sc * (1.0 + 0.30 * math.sin(min(1.0, pop) * 3.14159))
        col, dark, light = TCOL[o], TDARK[o], TLIGHT[o]
        pulse = 0.5 + 0.5 * math.sin(t * 2.2 + tw['ph'])
        gc = (1.0, 0.82, 0.35) if (o == 1 and self.boost_t > 0) else col
        # ground: aura + contact shadow
        add(Color(gc[0], gc[1], gc[2], (0.30 + 0.12 * pulse) if o else 0.10))
        add(Rectangle(texture=self.glow, pos=(cx - r * 3.1, cy - r * 3.1), size=(r * 6.2, r * 6.2)))
        by, ty = cy - r * 0.46, cy + r * 0.50            # base / top centres (3/4 view)
        add(Color(0, 0, 0, 0.40))
        add(Ellipse(pos=(cx - r * 1.2, by - r * 0.95), size=(r * 2.5, r * 1.1)))
        # plinth ring in owner colour
        add(Color(dark[0], dark[1], dark[2], 1))
        add(Ellipse(pos=(cx - r * 1.12, by - r * 0.62), size=(r * 2.24, r * 1.25)))
        # stone wall (cylinder)
        add(Color(0.46, 0.48, 0.57, 1))
        add(Ellipse(pos=(cx - r, by - r * 0.52), size=(r * 2, r * 1.04)))
        add(Quad(points=[cx - r, by, cx + r, by, cx + r, ty, cx - r, ty]))
        add(Color(1, 1, 1, 0.10))
        add(Quad(points=[cx - r, by, cx - r * 0.45, by, cx - r * 0.45, ty, cx - r, ty]))
        add(Color(0, 0, 0, 0.18))
        add(Quad(points=[cx + r * 0.35, by - r * 0.1, cx + r, by, cx + r, ty, cx + r * 0.35, ty]))
        add(Color(0, 0, 0, 0.22))
        for i in range(1, 3):
            yy = by + (ty - by) * i / 3.0
            add(Rectangle(pos=(cx - r, yy), size=(r * 2, max(1.0, u * 0.9))))
        # arrow-slit window
        add(Color(0.05, 0.06, 0.10, 0.9))
        add(Rectangle(pos=(cx - r * 0.07, by + (ty - by) * 0.18), size=(r * 0.14, (ty - by) * 0.5)))
        # top deck
        add(Color(0.70, 0.72, 0.80, 1))
        add(Ellipse(pos=(cx - r, ty - r * 0.52), size=(r * 2, r * 1.04)))
        add(Color(0.52, 0.54, 0.63, 1))
        add(Ellipse(pos=(cx - r * 0.84, ty - r * 0.43), size=(r * 1.68, r * 0.86)))
        # merlons on the rim
        add(Color(0.86, 0.88, 0.94, 1))
        for i in range(10):
            a = i * 6.2832 / 10 + 0.31
            c, sn = math.cos(a), math.sin(a)
            px, py = cx + c * r * 0.93, ty + sn * r * 0.48
            if sn < -0.05 or True:
                add(Quad(points=[px - r * 0.085, py - r * 0.02, px + r * 0.085, py - r * 0.02,
                                 px + r * 0.085, py + r * 0.17, px - r * 0.085, py + r * 0.17]))
        # roof tile in owner colour
        add(Color(dark[0] * 0.85, dark[1] * 0.85, dark[2] * 0.85, 1))
        add(Ellipse(pos=(cx - r * 0.66, ty - r * 0.36), size=(r * 1.32, r * 0.72)))
        add(Color(col[0], col[1], col[2], 1))
        add(Ellipse(pos=(cx - r * 0.60, ty - r * 0.30), size=(r * 1.2, r * 0.66)))
        add(Color(1, 1, 1, 0.25))
        add(Rectangle(texture=self.glow, pos=(cx - r * 0.7, ty - r * 0.15), size=(r * 1.2, r * 0.55)))
        if o:
            bx, byy = cx + r * 0.42, ty + r * 0.05
            fy = byy + r * 1.25
            fw, fh = r * 0.95, r * 0.55
            w1 = math.sin(t * 5.0 + tw['ph']) * r * 0.13
            w2 = math.sin(t * 5.0 + tw['ph'] + 1.2) * r * 0.13
            add(Color(0.92, 0.92, 0.96, 1))
            add(Line(points=[bx, byy, bx, fy + r * 0.1], width=max(1.0, u * 1.4)))
            add(Color(dark[0], dark[1], dark[2], 1))
            add(Quad(points=[bx, fy, bx + fw, fy + w1, bx + fw, fy - fh + w2, bx, fy - fh]))
            add(Color(col[0], col[1], col[2], 1))
            add(Quad(points=[bx, fy - fh * 0.12, bx + fw * 0.92, fy + w1 * 0.9 - fh * 0.12,
                             bx + fw * 0.92, fy - fh * 0.85 + w2, bx, fy - fh * 0.85]))
        # capacity ring
        frac = min(1.0, tw['troops'] / tw['cap'])
        rr = r * 1.34
        add(Color(1, 1, 1, 0.14))
        add(Line(circle=(cx, cy, rr), width=max(1.0, u * 1.3)))
        if o:
            full = frac >= 0.999
            add(Color(light[0], light[1], light[2], 0.95 if not full else 0.6 + 0.4 * pulse))
            add(Line(circle=(cx, cy, rr, 0, max(2.0, 360 * frac)), width=max(1.5, u * 1.8)))
        if tw['flash'] > 0:
            add(Color(1, 1, 1, tw['flash'] * 0.75))
            add(Ellipse(pos=(cx - r * 1.1, by - r * 0.6), size=(r * 2.2, ty - by + r * 1.15)))
        if o == 2 and self.freeze_t > 0:
            add(Color(ICE[0], ICE[1], ICE[2], 0.5))
            add(Ellipse(pos=(cx - r * 1.1, by - r * 0.6), size=(r * 2.2, ty - by + r * 1.15)))
            add(Color(1, 1, 1, 0.8))
            add(Line(circle=(cx, cy, rr), width=max(1.0, u * 1.5)))
        # troop number (on the roof)
        num = int(tw['troops'])
        h = r * (0.78 if num < 100 else 0.64)
        self.atlas.draw(self.canvas, str(num), cx, ty - r * 0.02, h, (1, 1, 1, 1), shadow=max(1.0, h * 0.07))
        # selection / hover rings
        src = self.drag[0] if self.drag else self.sel
        if src == k:
            for i in range(6):
                a0 = (t * 110 + i * 60) % 360
                add(Color(1, 0.95, 0.45, 1))
                add(Line(circle=(cx, cy, r * 1.62, a0, a0 + 34), width=max(1.5, u * 2)))
        elif (self.drag or self.sel is not None) and self.hover_tower() == k:
            hc = (0.6, 1, 0.65) if o == 1 else ((1, 0.5, 0.45) if o == 2 else (1, 1, 1))
            add(Color(hc[0], hc[1], hc[2], 0.55 + 0.4 * pulse))
            add(Line(circle=(cx, cy, r * (1.62 + 0.12 * pulse)), width=max(1.5, u * 2.2)))

    def hover_tower(self):
        if self.drag:
            return self.pick(self.drag[1], self.drag[2], None, 4.5)
        return None

    def draw_squad(self, add, s):
        sc, t = self.sc, self.t
        c = TCOL[s['owner']]
        x, y = self.w2s(s['cx'], s['cy'])
        n = s['n']
        ksol = min(10, 3 + int(math.sqrt(n) * 1.1))
        g = (5.0 + math.sqrt(n) * 0.9) * sc
        add(Color(c[0], c[1], c[2], 0.35))
        add(Rectangle(texture=self.glow, pos=(x - g, y - g), size=(g * 2, g * 2)))
        dx, dy = s['x1'] - s['x0'], s['y1'] - s['y0']
        ln = max(0.001, math.hypot(dx, dy))
        dx, dy = dx / ln, dy / ln
        px, py = -dy, dx
        pts = []
        for i in range(ksol):
            row = (i + 1) // 2
            side = 0 if i == 0 else (-1 if i % 2 else 1)
            back, lat = row * 1.7, side * row * 1.3
            bob = math.sin(t * 14 + i * 1.7 + s['ph']) * 0.28
            wx = s['cx'] - dx * back + px * lat
            wy = s['cy'] - dy * back + py * lat + bob
            pts.append(self.w2s(wx, wy))
        rr = 1.3 * sc
        add(Color(1, 1, 1, 0.95))
        for (qx, qy) in pts:
            add(Ellipse(pos=(qx - rr - 1.2, qy - rr - 1.2), size=(rr * 2 + 2.4, rr * 2 + 2.4)))
        add(Color(c[0], c[1], c[2], 1))
        for (qx, qy) in pts:
            add(Ellipse(pos=(qx - rr, qy - rr), size=(rr * 2, rr * 2)))
        add(Color(1, 1, 1, 0.9))
        for (qx, qy) in pts:
            add(Ellipse(pos=(qx - rr * 0.35, qy + rr * 0.05), size=(rr * 0.7, rr * 0.7)))
        self.atlas.draw(self.canvas, str(n), x, y + (2.6 + ksol * 0.1) * sc, 2.6 * sc, (1, 1, 1, 1),
                        shadow=max(1.0, sc * 0.18))

    def draw_drag(self, add):
        if not self.drag:
            return
        i, wx, wy = self.drag
        if i >= len(self.towers):
            return
        a = self.towers[i]
        sc, u, t = self.sc, self.u, self.t
        hv = self.pick(wx, wy, None, 4.5)
        if hv is not None and hv != i:
            b = self.towers[hv]
            wx, wy = b['x'], b['y']
            lc = (0.6, 1, 0.65) if b['owner'] == 1 else ((1, 0.5, 0.45) if b['owner'] == 2 else (1, 1, 1))
        else:
            lc = (0.7, 0.88, 1.0)
        dx, dy = wx - a['x'], wy - a['y']
        ln = math.hypot(dx, dy)
        if ln < 0.5:
            return
        ux, uy = dx / ln, dy / ln
        d = a['r'] + 1.0 + (t * 14.0) % 3.4
        while d < ln - 2.0:
            px, py = self.w2s(a['x'] + ux * d, a['y'] + uy * d)
            g = 0.7 * sc
            add(Color(lc[0], lc[1], lc[2], 0.95))
            add(Ellipse(pos=(px - g, py - g), size=(g * 2, g * 2)))
            d += 3.4
        ex, ey = self.w2s(wx, wy)
        hs = 2.6 * sc
        px, py = -uy, ux
        add(Color(lc[0], lc[1], lc[2], 1))
        add(Triangle(points=[ex, ey, ex - ux * hs * 1.6 + px * hs, ey - uy * hs * 1.6 + py * hs,
                             ex - ux * hs * 1.6 - px * hs, ey - uy * hs * 1.6 - py * hs]))
        send = int(a['troops'] * self.frac)
        self.atlas.draw(self.canvas, str(send), ex + px * hs * 2.2, ey + py * hs * 2.2 + 2 * u, 3.2 * sc,
                        (1, 1, 1, 1), shadow=max(1.0, sc * 0.2))

    # ---------- HUD ----------
    def draw_hud(self, add):
        u, t = self.u, self.t
        W, H = self.width, self.height
        A = self.atlas
        left, bot = self.x, self.y
        right, top = left + W, bot + H
        total = float(GW * GH)
        pf, ef = self.counts[1] / total, self.counts[2] / total
        bw, bh = W * 0.38, 13 * u
        bx, by = left + (W - bw) / 2.0, top - 10 * u - bh
        add(Color(0, 0, 0, 0.55))
        add(RoundedRectangle(pos=(bx - 3 * u, by - 3 * u), size=(bw + 6 * u, bh + 6 * u), radius=[6 * u]))
        add(Color(0.22, 0.24, 0.32, 1))
        add(Rectangle(pos=(bx, by), size=(bw, bh)))
        add(Color(0.27, 0.60, 1.0, 1))
        add(Rectangle(pos=(bx, by), size=(bw * pf, bh)))
        add(Color(1.0, 0.32, 0.32, 1))
        add(Rectangle(pos=(bx + bw * (1 - ef), by), size=(bw * ef, bh)))
        add(Color(1, 1, 1, 0.18))
        add(Rectangle(pos=(bx, by + bh * 0.5), size=(bw, bh * 0.5)))
        for frac_mark, need in ((0.3, 2), (0.5, 3)):
            mx = bx + bw * frac_mark
            add(Color(1, 1, 1, 0.9))
            add(Rectangle(pos=(mx - 0.7 * u, by - 1 * u), size=(1.4 * u, bh + 2 * u)))
            got = pf >= frac_mark
            ui.add_star(self.canvas, mx, by - 8 * u, 5.5 * u, (1, 0.85, 0.25, 1) if got else (0.55, 0.58, 0.68, 0.9))
        A.draw(self.canvas, '%d%%' % int(100 * pf), bx - 8 * u, by + bh / 2, 13 * u, (0.6, 0.82, 1, 1), 1.2 * u, 'right')
        A.draw(self.canvas, '%d%%' % int(100 * ef), bx + bw + 8 * u, by + bh / 2, 13 * u, (1, 0.6, 0.55, 1), 1.2 * u, 'left')
        A.draw(self.canvas, 'LEVEL %d' % self.level, left + 14 * u, top - 18 * u, 15 * u, (1, 1, 1, 1), 1.4 * u, 'left')
        # pause button
        px, py, pw, ph = self.hit['pause']
        add(Color(0, 0, 0, 0.5))
        add(RoundedRectangle(pos=(px, py), size=(pw, ph), radius=[8 * u]))
        ui.add_pause(self.canvas, px + pw / 2, py + ph / 2, 9 * u, (1, 1, 1, 0.95))
        # send fraction pills
        A.draw(self.canvas, 'SEND', left + 14 * u + 8 * u, bot + 12 * u + 28 * u + 7 * u, 8 * u, (1, 1, 1, 0.7), 0.0, 'left')
        for k, f in enumerate(FRACS):
            x, y, w, h = self.hit['f%d' % k]
            on = abs(self.frac - f) < 0.01
            add(Color(0, 0, 0, 0.5))
            add(RoundedRectangle(pos=(x, y), size=(w, h), radius=[h / 2]))
            if on:
                add(Color(0.27, 0.60, 1.0, 1))
                add(RoundedRectangle(pos=(x + 1.5 * u, y + 1.5 * u), size=(w - 3 * u, h - 3 * u), radius=[h / 2]))
            A.draw(self.canvas, '%d' % int(f * 100), x + w / 2, y + h / 2, 12 * u, (1, 1, 1, 1 if on else 0.65), 1.0 * u)
        # abilities
        for k in range(2):
            cx, cy, rad = self.hit['a%d' % k]
            cdmax = BOOST_CD if k == 0 else FREEZE_CD
            act = self.boost_t if k == 0 else self.freeze_t
            rem = self.cd[k]
            ready = rem <= 0
            base = GOLD if k == 0 else ICE
            add(Color(0, 0, 0, 0.5))
            add(Ellipse(pos=(cx - rad - 2 * u, cy - rad - 3 * u), size=(rad * 2 + 4 * u, rad * 2 + 4 * u)))
            add(Color(base[0] * 0.35, base[1] * 0.35, base[2] * 0.35, 1))
            add(Ellipse(pos=(cx - rad, cy - rad), size=(rad * 2, rad * 2)))
            if ready:
                pul = 0.5 + 0.5 * math.sin(t * 5 + k)
                add(Color(base[0], base[1], base[2], 0.35 + 0.35 * pul))
                add(Rectangle(texture=self.glow, pos=(cx - rad * 1.9, cy - rad * 1.9), size=(rad * 3.8, rad * 3.8)))
                add(Color(base[0], base[1], base[2], 1))
                add(Line(circle=(cx, cy, rad), width=2.2 * u))
            else:
                add(Color(0, 0, 0, 0.55))
                add(Ellipse(pos=(cx - rad, cy - rad), size=(rad * 2, rad * 2), angle_start=0,
                            angle_end=360.0 * rem / cdmax))
                add(Color(base[0], base[1], base[2], 0.5))
                add(Line(circle=(cx, cy, rad), width=1.6 * u))
            if act > 0:
                add(Color(1, 1, 1, 0.95))
                add(Line(circle=(cx, cy, rad + 4 * u, 0, 360.0 * act / (BOOST_TIME if k == 0 else FREEZE_TIME)),
                         width=2.4 * u))
            ic = base if ready else (base[0] * 0.6, base[1] * 0.6, base[2] * 0.6)
            if k == 0:
                ui.add_bolt(self.canvas, cx, cy, rad * 0.55, (ic[0], ic[1], ic[2], 1))
            else:
                ui.add_snow(self.canvas, cx, cy, rad * 0.58, (ic[0], ic[1], ic[2], 1), 1.8 * u)
            if not ready:
                A.draw(self.canvas, '%d' % (int(rem) + 1), cx, cy, rad * 0.8, (1, 1, 1, 0.95), 1.2 * u)

    def draw_banner(self, add):
        tl = self.t_level
        if tl > 2.6 or self.theme is None:
            return
        u = self.u
        a = min(1.0, tl * 4) * (1.0 if tl < 2.0 else max(0.0, 1 - (tl - 2.0) / 0.6))
        e = ui.ease_out_back(min(1.0, tl * 2.2))
        cx, cy = self.x + self.width / 2, self.y + self.height * 0.5
        add(Color(0, 0, 0, 0.45 * a))
        add(Rectangle(pos=(self.x, cy - 34 * u * e), size=(self.width, 68 * u * e)))
        self.atlas.draw(self.canvas, 'LEVEL %d' % self.level, cx, cy + 8 * u, 30 * u * e, (1, 1, 1, a), 2.2 * u)
        self.atlas.draw(self.canvas, self.theme['name'].upper(), cx, cy - 18 * u, 12 * u * e,
                        (self.theme['accent'][0], self.theme['accent'][1], self.theme['accent'][2], a), 1.0 * u)

    # ---------- input ----------
    def pick(self, wx, wy, owner=None, tol=3.5):
        best, bd = None, 1e9
        for i, t in enumerate(self.towers):
            if owner is not None and t['owner'] != owner:
                continue
            d = math.hypot(t['x'] - wx, t['y'] - wy)
            if d <= t['r'] + tol and d < bd:
                best, bd = i, d
        return best

    def hud_action(self, x, y):
        px, py, pw, ph = self.hit.get('pause', (0, 0, 0, 0))
        pad = 6 * self.u
        if px - pad <= x <= px + pw + pad and py - pad <= y <= py + ph + pad:
            return 'pause'
        for k in range(3):
            fx_, fy, fw, fh = self.hit['f%d' % k]
            if fx_ - pad / 2 <= x <= fx_ + fw + pad / 2 and fy - pad <= y <= fy + fh + pad:
                return 'f%d' % k
        for k in range(2):
            cx, cy, rad = self.hit['a%d' % k]
            if (x - cx) ** 2 + (y - cy) ** 2 <= (rad + pad) ** 2:
                return 'a%d' % k
        return None

    def on_touch_down(self, touch):
        if not self.collide_point(*touch.pos) or not self.hit:
            return False
        act = self.hud_action(*touch.pos)
        if act:
            if act == 'pause':
                if self.running and not self.finished:
                    self.sfx.play('click', 0.6)
                    self.dispatch('on_pause')
            elif act[0] == 'f':
                self.frac = FRACS[int(act[1])]
                self.sfx.play('click', 0.6)
            else:
                self.use_ability(int(act[1]))
            return True
        if not self.running or self.finished or self.paused:
            return False
        wx, wy = self.s2w(*touch.pos)
        i = self.pick(wx, wy, 1)
        if i is not None:
            touch.ud['from'] = i
            touch.ud['sx'], touch.ud['sy'] = touch.pos
            touch.ud['moved'] = False
            self.drag = (i, wx, wy)
            self.sfx.play('click', 0.5)
            return True
        j = self.pick(wx, wy, None, 4.5)
        if self.sel is not None and j is not None and j != self.sel:
            self.send_player(self.sel, j)
            self.sel = None
            return True
        self.sel = None
        return False

    def on_touch_move(self, touch):
        if 'from' in touch.ud and self.drag:
            wx, wy = self.s2w(*touch.pos)
            self.drag = (touch.ud['from'], wx, wy)
            if math.hypot(touch.pos[0] - touch.ud['sx'], touch.pos[1] - touch.ud['sy']) > 12 * self.u:
                touch.ud['moved'] = True
            return True
        return False

    def on_touch_up(self, touch):
        if 'from' in touch.ud:
            i = touch.ud.pop('from')
            self.drag = None
            if self.running and not self.finished and not self.paused:
                wx, wy = self.s2w(*touch.pos)
                j = self.pick(wx, wy, None, 4.5)
                if touch.ud.get('moved'):
                    if j is not None and j != i:
                        self.send_player(i, j)
                    self.sel = None
                else:
                    self.sel = None if self.sel == i else i
            return True
        return False
