"""BKORTOWER - Tower war with global painting. 40 levels."""
import json
import math
import os
import random

from kivy.app import App
from kivy.clock import Clock
from kivy.core.window import Window
from kivy.graphics import Color, Ellipse, Rectangle, RoundedRectangle
from kivy.uix.boxlayout import BoxLayout
from kivy.uix.floatlayout import FloatLayout
from kivy.uix.modalview import ModalView
from kivy.uix.screenmanager import FadeTransition, Screen, ScreenManager
from kivy.uix.widget import Widget

import fx
import ui
from game import Game
from levels import LEVEL_COUNT, THEMES
from sfx import Sfx

Window.clearcolor = (0.04, 0.05, 0.09, 1)


class Save:
    def __init__(self, path):
        self.path = path
        self.data = {'unlocked': 1, 'stars': {}, 'muted': False}
        try:
            with open(path) as f:
                self.data.update(json.load(f))
        except Exception:
            pass

    def write(self):
        try:
            with open(self.path, 'w') as f:
                json.dump(self.data, f)
        except Exception:
            pass

    def complete(self, level, stars):
        old = self.data['stars'].get(str(level), 0)
        self.data['stars'][str(level)] = max(old, stars)
        self.data['unlocked'] = max(self.data['unlocked'], min(LEVEL_COUNT, level + 1))
        self.write()

    def total_stars(self):
        return sum(self.data['stars'].values())


# ----------------------------------------------------------------------------
# main menu: animated background, title and level cards (one drawn widget)
# ----------------------------------------------------------------------------
class MenuView(Widget):
    COLS, ROWS = 8, 5

    def __init__(self, **kw):
        super().__init__(**kw)
        rnd = random.Random(5)
        self.stars = [(rnd.random(), rnd.random(), rnd.uniform(0.6, 2.0), rnd.uniform(0, 6.28)) for _ in range(80)]
        self.orbs = [(rnd.random(), rnd.random(), rnd.uniform(0.18, 0.4), rnd.uniform(0, 6.28),
                      rnd.choice([(0.25, 0.45, 1.0), (0.6, 0.3, 1.0), (0.2, 0.8, 0.9), (1.0, 0.35, 0.4)]))
                     for _ in range(6)]
        self.t = 0.0
        self.rects = {}
        self.press = None
        self.deny = (0, 0.0)
        self.ev = None
        self.snd_rect = (0, 0, 0)
        self.bind(pos=self.relayout, size=self.relayout)

    def start(self):
        self.t = 0.0
        if self.ev is None:
            self.ev = Clock.schedule_interval(self.tick, 1 / 30.)

    def stop(self):
        if self.ev is not None:
            self.ev.cancel()
            self.ev = None

    def relayout(self, *a):
        W, H = self.width, self.height
        if W <= 0 or H <= 0:
            return
        u = H / 360.0
        mx, gap = 24 * u, 8 * u
        top_pad, bot_pad = 118 * u, 14 * u
        cw = (W - 2 * mx - (self.COLS - 1) * gap) / self.COLS
        avail = H - top_pad - bot_pad
        ch = min(cw * 0.98, (avail - (self.ROWS - 1) * gap) / self.ROWS)
        gh = ch * self.ROWS + gap * (self.ROWS - 1)
        y0 = self.y + bot_pad + (avail - gh) / 2.0 + gh - ch
        x0 = self.x + (W - (cw * self.COLS + gap * (self.COLS - 1))) / 2.0
        self.rects = {}
        for n in range(1, LEVEL_COUNT + 1):
            r, c = divmod(n - 1, self.COLS)
            self.rects[n] = (x0 + c * (cw + gap), y0 - r * (ch + gap), cw, ch)
        rad = 15 * u
        self.snd_rect = (self.x + W - 16 * u - rad, self.y + H - 16 * u - rad, rad)

    def tick(self, dt):
        self.t += dt
        if self.deny[1] > 0:
            self.deny = (self.deny[0], self.deny[1] - dt)
        self.draw()

    # ---- drawing ----
    def draw(self):
        if not self.rects:
            return
        app = App.get_running_app()
        cv = self.canvas
        cv.clear()
        add = cv.add
        A = fx.get_atlas()
        glow = fx.glow_texture()
        W, H, t = self.width, self.height, self.t
        u = H / 360.0
        x0, y0 = self.x, self.y
        add(Color(0.035, 0.045, 0.09, 1))
        add(Rectangle(pos=self.pos, size=self.size))
        for ox, oy, sz, ph, col in self.orbs:
            px = x0 + W * (ox + 0.05 * math.sin(t * 0.3 + ph))
            py = y0 + H * (oy + 0.05 * math.cos(t * 0.27 + ph))
            g = H * sz * 1.5
            add(Color(col[0], col[1], col[2], 0.20))
            add(Rectangle(texture=glow, pos=(px - g, py - g), size=(g * 2, g * 2)))
        for sx, sy, ss, ph in self.stars:
            a = 0.35 + 0.5 * (0.5 + 0.5 * math.sin(t * 1.8 + ph))
            add(Color(1, 1, 1, a))
            r = ss * u * 0.9
            add(Ellipse(pos=(x0 + sx * W - r, y0 + sy * H - r), size=(r * 2, r * 2)))
        # title
        ty = y0 + H - 58 * u
        add(Color(0.3, 0.55, 1, 0.45))
        add(Rectangle(texture=glow, pos=(x0 + W * 0.2, ty - 50 * u), size=(W * 0.6, 100 * u)))
        title = 'BKORTOWER'
        th = 46 * u
        total = A.width(title, th)
        px = x0 + W / 2 - total / 2
        for i, ch in enumerate(title):
            k = 0.5 + 0.5 * math.sin(t * 2.4 - i * 0.55)
            col = (0.35 + 0.65 * k, 0.65 + 0.35 * k, 1.0, 1)
            wch = A.adv(ch, th)
            A.draw(cv, ch, px + wch / 2, ty + math.sin(t * 2.0 + i * 0.5) * 2.0 * u, th, col, 2.4 * u)
            px += wch
        A.draw(cv, 'CONQUER THE MAP', x0 + W / 2, ty - 34 * u, 11 * u, (0.75, 0.85, 1, 0.85), 0.8 * u)
        # stats
        ui.add_star(cv, x0 + 28 * u, y0 + H - 24 * u, 11 * u, (1, 0.85, 0.25, 1))
        A.draw(cv, '%d/%d' % (app.save.total_stars(), LEVEL_COUNT * 3), x0 + 44 * u, y0 + H - 24 * u, 14 * u,
               (1, 1, 1, 1), 1.2 * u, 'left')
        # sound button
        sx, sy, sr = self.snd_rect
        add(Color(0, 0, 0, 0.45))
        add(Ellipse(pos=(sx - sr, sy - sr), size=(sr * 2, sr * 2)))
        ui.add_speaker(cv, sx - sr * 0.12, sy, sr * 0.5, (1, 1, 1, 0.95) if not app.sfx.muted else (1, 0.5, 0.5, 0.95),
                       on=not app.sfx.muted, width=1.6 * u)
        # level cards
        unlocked = app.save.data['unlocked']
        for n in range(1, LEVEL_COUNT + 1):
            self.draw_card(add, A, n, n <= unlocked, n == unlocked and app.save.data['stars'].get(str(n), 0) == 0, u, glow)

    def draw_card(self, add, A, n, ok, current, u, glow):
        x, y, w, h = self.rects[n]
        app = App.get_running_app()
        e = ui.ease_out_back((self.t - 0.03 * n - 0.1) * 3.5)
        if e <= 0:
            return
        s = e * (0.93 if self.press == n else 1.0)
        if self.deny[0] == n and self.deny[1] > 0:
            x += math.sin(self.deny[1] * 60) * 4 * u
        cx, cy = x + w / 2, y + h / 2
        w2, h2 = w * s, h * s
        x, y = cx - w2 / 2, cy - h2 / 2
        stars = app.save.data['stars'].get(str(n), 0)
        theme = THEMES[((n - 1) // 8) % len(THEMES)]
        if not ok:
            base, top = (0.12, 0.14, 0.20), (0.19, 0.21, 0.29)
        elif stars:
            base, top = (0.10, 0.36, 0.24), (0.16, 0.58, 0.38)
        else:
            base, top = (0.10, 0.22, 0.60), (0.18, 0.40, 0.92)
        r = h2 * 0.2
        lip = h2 * 0.07
        if current:
            pu = 0.5 + 0.5 * math.sin(self.t * 4)
            add(Color(1, 0.85, 0.3, 0.25 + 0.3 * pu))
            add(Rectangle(texture=glow, pos=(cx - w2 * 0.95, cy - h2 * 0.95), size=(w2 * 1.9, h2 * 1.9)))
        add(Color(0, 0, 0, 0.35))
        add(RoundedRectangle(pos=(x, y - lip * 0.7), size=(w2, h2), radius=[r]))
        add(Color(base[0], base[1], base[2], 1))
        add(RoundedRectangle(pos=(x, y), size=(w2, h2), radius=[r]))
        add(Color(top[0], top[1], top[2], 1))
        add(RoundedRectangle(pos=(x, y + lip), size=(w2, h2 - lip), radius=[r]))
        add(Color(1, 1, 1, 0.13))
        add(RoundedRectangle(pos=(x + w2 * 0.05, y + lip + (h2 - lip) * 0.55), size=(w2 * 0.9, (h2 - lip) * 0.4),
                             radius=[r * 0.8]))
        if ok:
            ac = theme['accent']
            add(Color(ac[0], ac[1], ac[2], 0.9))
            add(Ellipse(pos=(x + w2 * 0.08, y + h2 - w2 * 0.2), size=(w2 * 0.12, w2 * 0.12)))
            A.draw(self.canvas, str(n), cx, cy + h2 * 0.08, h2 * 0.42, (1, 1, 1, 1), h2 * 0.03)
            for k in range(3):
                col = (1, 0.85, 0.25, 1) if k < stars else (0, 0, 0, 0.35)
                ui.add_star(self.canvas, cx + (k - 1) * h2 * 0.25, y + h2 * 0.2 + lip, h2 * 0.1, col)
        else:
            ui.add_lock(self.canvas, cx, cy + h2 * 0.02, h2 * 0.26, (0.5, 0.54, 0.66, 1), 1.6 * u)

    # ---- input ----
    def card_at(self, x, y):
        for n, (rx, ry, rw, rh) in self.rects.items():
            if rx <= x <= rx + rw and ry <= y <= ry + rh:
                return n
        return None

    def on_touch_down(self, touch):
        if not self.collide_point(*touch.pos):
            return False
        sx, sy, sr = self.snd_rect
        if (touch.pos[0] - sx) ** 2 + (touch.pos[1] - sy) ** 2 <= (sr * 1.4) ** 2:
            App.get_running_app().toggle_mute()
            return True
        n = self.card_at(*touch.pos)
        if n is not None:
            self.press = n
            touch.ud['card'] = n
            return True
        return False

    def on_touch_up(self, touch):
        if 'card' in touch.ud:
            n = touch.ud.pop('card')
            self.press = None
            if self.card_at(*touch.pos) == n:
                app = App.get_running_app()
                if n <= app.save.data['unlocked']:
                    app.sfx.play('click', 0.8)
                    app.play(n)
                else:
                    app.sfx.play('deny', 0.6)
                    self.deny = (n, 0.3)
            return True
        return False


class MenuScreen(Screen):
    def __init__(self, **kw):
        super().__init__(**kw)
        self.view = MenuView()
        self.add_widget(self.view)

    def on_pre_enter(self, *a):
        self.view.start()

    def on_leave(self, *a):
        self.view.stop()


class GameScreen(Screen):
    def __init__(self, **kw):
        super().__init__(**kw)
        self.game = Game(size_hint=(1, 1))
        self.add_widget(self.game)


# ----------------------------------------------------------------------------
# dialogs
# ----------------------------------------------------------------------------
class Panel(FloatLayout):
    """Rounded dialog with animated title/stars. Buttons are added as children."""

    def __init__(self, title, accent, stars=None, sub='', sfx=None, **kw):
        super().__init__(**kw)
        self.title, self.accent, self.stars, self.sub, self.sfx = title, accent, stars, sub, sfx
        self.t = 0.0
        self.revealed = 0
        self.bind(pos=self.redraw, size=self.redraw)
        self.ev = Clock.schedule_interval(self.tick, 1 / 60.)

    def stop(self):
        if self.ev is not None:
            self.ev.cancel()
            self.ev = None

    def tick(self, dt):
        self.t += dt
        if self.stars:
            for i in range(self.revealed, self.stars):
                if self.t > 0.45 + i * 0.4 + 0.1:
                    self.revealed = i + 1
                    if self.sfx:
                        self.sfx.play('star', 0.9)
        self.redraw()

    def redraw(self, *a):
        cv = self.canvas.before
        cv.clear()
        add = cv.add
        x, y = self.pos
        W, H = self.size
        if W <= 1:
            return
        u = H / 300.0
        A = fx.get_atlas()
        glow = fx.glow_texture()
        ac = self.accent
        r = 22 * u
        add(Color(0, 0, 0, 0.5))
        add(RoundedRectangle(pos=(x - 2 * u, y - 8 * u), size=(W + 4 * u, H + 4 * u), radius=[r]))
        add(Color(ac[0] * 0.8, ac[1] * 0.8, ac[2] * 0.8, 1))
        add(RoundedRectangle(pos=(x - 3 * u, y - 3 * u), size=(W + 6 * u, H + 6 * u), radius=[r]))
        add(Color(0.07, 0.09, 0.15, 1))
        add(RoundedRectangle(pos=(x, y), size=(W, H), radius=[r]))
        add(Color(ac[0], ac[1], ac[2], 0.18))
        add(Rectangle(texture=glow, pos=(x - W * 0.1, y + H * 0.45), size=(W * 1.2, H * 0.8)))
        e = ui.ease_out_back(self.t * 3.0)
        A.draw(self.canvas.before, self.title, x + W / 2, y + H - 44 * u, 38 * u * e, (1, 1, 1, 1), 2.4 * u)
        if self.stars is not None:
            R = 34 * u
            for i in range(3):
                sx = x + W / 2 + (i - 1) * R * 2.5
                sy = y + H * 0.54 + (9 * u if i == 1 else 0)
                add(Color(0, 0, 0, 0.35))
                ui.add_star(self.canvas.before, sx, sy, R, (0.12, 0.14, 0.22, 1))
                st = 0.45 + i * 0.4
                if i < self.stars and self.t > st:
                    k = ui.ease_out_back((self.t - st) / 0.4)
                    pul = 0.5 + 0.5 * math.sin(self.t * 4 + i)
                    add(Color(1, 0.85, 0.3, 0.35 + 0.2 * pul))
                    add(Rectangle(texture=glow, pos=(sx - R * 2 * k, sy - R * 2 * k), size=(R * 4 * k, R * 4 * k)))
                    ui.add_star(self.canvas.before, sx, sy, R * k * (1.0 + 0.04 * pul), (1, 0.84, 0.25, 1),
                                rot=(1 - min(1, k)) * 0.8)
        if self.sub:
            A.draw(self.canvas.before, self.sub, x + W / 2, y + H * 0.35, 15 * u, (0.8, 0.88, 1, 0.9), 1.2 * u)


# ----------------------------------------------------------------------------
class BkorApp(App):
    title = 'BKORTOWER'

    def build(self):
        self.save = Save(os.path.join(self.user_data_dir, 'save.json'))
        self.sfx = Sfx(os.path.join(self.user_data_dir, 'snd'), muted=bool(self.save.data.get('muted')))
        self.sfx.start()
        self.sfx.music(True)
        self.level = 1
        self.modal = None
        self.panel = None
        self.sm = ScreenManager(transition=FadeTransition(duration=0.2))
        self.menu = MenuScreen(name='menu')
        self.gs = GameScreen(name='game')
        self.sm.add_widget(self.menu)
        self.sm.add_widget(self.gs)
        self.gs.game.sfx = self.sfx
        self.gs.game.bind(on_finish=self.on_finish, on_pause=self.open_pause)
        Window.bind(on_keyboard=self.on_key)
        return self.sm

    # ---- flow ----
    def toggle_mute(self):
        self.save.data['muted'] = not self.sfx.muted
        self.sfx.set_muted(not self.sfx.muted)
        self.save.write()
        self.sfx.play('click', 0.6)

    def close_modal(self):
        if self.panel is not None:
            self.panel.stop()
            self.panel = None
        if self.modal is not None:
            self.modal.dismiss()
            self.modal = None
        self.gs.game.paused = False
        self.sfx.duck(False)

    def play(self, level):
        self.level = level
        self.close_modal()
        self.sm.current = 'game'
        self.gs.game.load(level)
        self.sfx.duck(True)

    def go_menu(self):
        self.close_modal()
        self.gs.game.stop()
        self.sm.current = 'menu'
        self.sfx.duck(False)

    def on_key(self, window, key, *a):
        if key == 27 and self.sm.current == 'game':
            if self.modal is not None and self.panel is not None and self.panel.title == 'PAUSED':
                self.close_modal()
            elif self.modal is None and not self.gs.game.finished:
                self.open_pause()
            return True
        return False

    def on_pause(self):
        if self.sm.current == 'game' and self.modal is None and self.gs.game.running and not self.gs.game.finished:
            self.open_pause()
        self.sfx.music(False)
        return True

    def on_resume(self):
        self.sfx.music(True)

    # ---- dialogs ----
    def _modal(self, panel, size_hint):
        m = ModalView(size_hint=size_hint, auto_dismiss=False, background='', background_color=(0, 0, 0, 0),
                      overlay_color=(0, 0, 0, 0.62))
        m.add_widget(panel)
        self.modal, self.panel = m, panel
        m.open()

    def _buttons(self, panel, items, height=0.22):
        row = BoxLayout(orientation='horizontal', spacing=14, size_hint=(0.88, height),
                        pos_hint={'center_x': 0.5, 'y': 0.08})
        for text, col, fn in items:
            b = ui.GButton(text=text, color=col)
            b.bind(on_release=lambda *a, fn=fn: (self.sfx.play('click', 0.8), fn()))
            row.add_widget(b)
        panel.add_widget(row)

    def open_pause(self, *a):
        game = self.gs.game
        if self.modal is not None or not game.running or game.finished:
            return
        game.paused = True
        self.sfx.duck(True)
        panel = Panel('PAUSED', (0.3, 0.55, 1.0), None, 'LEVEL %d' % self.level, self.sfx)
        self._buttons(panel, [('RESUME', (0.2, 0.7, 0.4), self.close_modal),
                              ('RETRY', (0.2, 0.5, 1.0), lambda: self.play(self.level)),
                              ('MENU', (0.45, 0.48, 0.62), self.go_menu)], 0.24)
        self._modal(panel, (0.58, 0.72))

    def on_finish(self, game, won, stars):
        if won:
            self.save.complete(self.level, stars)
        if self.modal is not None:
            self.close_modal()
        pct = int(100 * game.counts[1] / float(64 * 36))
        if won:
            panel = Panel('VICTORY', (0.25, 0.8, 0.45), stars, 'PAINT %d%%' % pct, self.sfx)
            items = []
            if self.level < LEVEL_COUNT:
                items.append(('NEXT', (0.2, 0.7, 0.4), lambda: self.play(self.level + 1)))
            items.append(('RETRY', (0.2, 0.5, 1.0), lambda: self.play(self.level)))
            items.append(('MENU', (0.45, 0.48, 0.62), self.go_menu))
        else:
            panel = Panel('DEFEAT', (1.0, 0.35, 0.35), 0, 'TRY AGAIN', self.sfx)
            items = [('RETRY', (0.2, 0.5, 1.0), lambda: self.play(self.level)),
                     ('MENU', (0.45, 0.48, 0.62), self.go_menu)]
        self._buttons(panel, items, 0.24)
        self._modal(panel, (0.64, 0.82))


if __name__ == '__main__':
    BkorApp().run()
