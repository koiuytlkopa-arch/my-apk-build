"""BKORTOWER - small UI toolkit (all drawn with canvas instructions)."""
import math

from kivy.graphics import Color, Line, Mesh, Quad, RoundedRectangle, Triangle
from kivy.uix.behaviors import ButtonBehavior
from kivy.uix.widget import Widget

import fx


def ease_out_back(t):
    t = max(0.0, min(1.0, t))
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2


def add_star(cv, cx, cy, R, col, rot=0.0):
    """Filled 5-point star (triangle fan from the centre)."""
    if R <= 0.5:
        return
    verts = [cx, cy, 0, 0]
    for i in range(11):
        a = rot + math.pi / 2 + i * math.pi / 5
        rad = R if i % 2 == 0 else R * 0.42
        verts.extend([cx + math.cos(a) * rad, cy + math.sin(a) * rad, 0, 0])
    cv.add(Color(*col))
    cv.add(Mesh(vertices=verts, indices=list(range(12)), mode='triangle_fan'))


def add_bolt(cv, cx, cy, s, col):
    cv.add(Color(*col))
    cv.add(Triangle(points=[cx + 0.15 * s, cy + s, cx - 0.5 * s, cy - 0.1 * s, cx + 0.12 * s, cy - 0.1 * s]))
    cv.add(Triangle(points=[cx - 0.12 * s, cy + 0.1 * s, cx + 0.5 * s, cy + 0.1 * s, cx - 0.15 * s, cy - s]))


def add_snow(cv, cx, cy, s, col, width=2.0):
    cv.add(Color(*col))
    for k in range(3):
        a = k * math.pi / 3 + math.pi / 6
        dx, dy = math.cos(a) * s, math.sin(a) * s
        cv.add(Line(points=[cx - dx, cy - dy, cx + dx, cy + dy], width=width))
        for sgn in (1, -1):
            bx, by = cx + dx * 0.62 * sgn, cy + dy * 0.62 * sgn
            for da in (0.7, -0.7):
                bb = a + (math.pi if sgn < 0 else 0) + da
                cv.add(Line(points=[bx, by, bx + math.cos(bb) * s * 0.28, by + math.sin(bb) * s * 0.28], width=width * 0.8))


def add_pause(cv, cx, cy, s, col):
    cv.add(Color(*col))
    cv.add(RoundedRectangle(pos=(cx - s * 0.62, cy - s * 0.7), size=(s * 0.45, s * 1.4), radius=[s * 0.1]))
    cv.add(RoundedRectangle(pos=(cx + s * 0.17, cy - s * 0.7), size=(s * 0.45, s * 1.4), radius=[s * 0.1]))


def add_speaker(cv, cx, cy, s, col, on=True, width=2.0):
    cv.add(Color(*col))
    cv.add(Quad(points=[cx - s * 0.9, cy - s * 0.3, cx - s * 0.45, cy - s * 0.3,
                        cx - s * 0.45, cy + s * 0.3, cx - s * 0.9, cy + s * 0.3]))
    cv.add(Triangle(points=[cx - s * 0.45, cy - s * 0.3, cx + s * 0.25, cy - s * 0.85, cx + s * 0.25, cy + s * 0.85]))
    cv.add(Triangle(points=[cx - s * 0.45, cy + s * 0.3, cx + s * 0.25, cy + s * 0.85, cx - s * 0.45, cy - s * 0.3]))
    if on:
        cv.add(Line(circle=(cx + s * 0.1, cy, s * 0.8, 50, 130), width=width))
        cv.add(Line(circle=(cx + s * 0.1, cy, s * 1.15, 50, 130), width=width))
    else:
        cv.add(Line(points=[cx + s * 0.5, cy - s * 0.4, cx + s * 1.1, cy + s * 0.4], width=width))
        cv.add(Line(points=[cx + s * 0.5, cy + s * 0.4, cx + s * 1.1, cy - s * 0.4], width=width))


def add_lock(cv, cx, cy, s, col, width=2.0):
    cv.add(Color(*col))
    cv.add(RoundedRectangle(pos=(cx - s * 0.7, cy - s * 0.75), size=(s * 1.4, s * 1.0), radius=[s * 0.18]))
    cv.add(Line(circle=(cx, cy + s * 0.25, s * 0.45, -90, 90), width=width))
    cv.add(Line(points=[cx - s * 0.45, cy + s * 0.25, cx - s * 0.45, cy + s * 0.05], width=width))
    cv.add(Line(points=[cx + s * 0.45, cy + s * 0.25, cx + s * 0.45, cy + s * 0.05], width=width))


class GButton(ButtonBehavior, Widget):
    """Chunky 3-D looking button drawn from primitives."""

    def __init__(self, text='', color=(0.20, 0.50, 1.0), text_scale=0.46, **kw):
        super().__init__(**kw)
        self.text = text
        self.col = color
        self.text_scale = text_scale
        self.bind(pos=self.redraw, size=self.redraw, state=self.redraw)

    def set_text(self, text):
        self.text = text
        self.redraw()

    def redraw(self, *a):
        cv = self.canvas
        cv.clear()
        x, y = self.pos
        w, h = self.size
        if w <= 1 or h <= 1:
            return
        down = self.state == 'down'
        lip = max(3.0, h * 0.08)
        r = min(h * 0.32, 22.0 + h * 0.1)
        c = self.col
        k = 0.82 if down else 1.0
        cv.add(Color(0, 0, 0, 0.35))
        cv.add(RoundedRectangle(pos=(x, y - lip * 0.6), size=(w, h), radius=[r]))
        cv.add(Color(c[0] * 0.55, c[1] * 0.55, c[2] * 0.55, 1))
        cv.add(RoundedRectangle(pos=(x, y), size=(w, h), radius=[r]))
        top = lip * (0.4 if down else 1.0)
        cv.add(Color(min(1, c[0] * k + 0.04), min(1, c[1] * k + 0.04), min(1, c[2] * k + 0.04), 1))
        cv.add(RoundedRectangle(pos=(x, y + top), size=(w, h - lip), radius=[r]))
        cv.add(Color(1, 1, 1, 0.16))
        cv.add(RoundedRectangle(pos=(x + w * 0.04, y + top + (h - lip) * 0.52), size=(w * 0.92, (h - lip) * 0.42),
                                radius=[r * 0.8]))
        if self.text:
            th = h * self.text_scale
            fx.get_atlas().draw(cv, self.text, x + w / 2.0, y + top + (h - lip) / 2.0, th, (1, 1, 1, 1), shadow=max(1.0, th * 0.07))
