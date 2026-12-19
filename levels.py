"""BKORTOWER - level data. 40 levels, generated deterministically."""
import math
import random

WORLD_W, WORLD_H = 160.0, 90.0
LEVEL_COUNT = 40

# Visual themes (ground palette), one per 8 levels.
THEMES = [
    dict(name='Meadow', base=(0.07, 0.20, 0.15), light=(0.19, 0.40, 0.26), accent=(0.55, 0.95, 0.60)),
    dict(name='Dunes',  base=(0.24, 0.17, 0.09), light=(0.50, 0.38, 0.20), accent=(1.00, 0.85, 0.45)),
    dict(name='Frost',  base=(0.07, 0.14, 0.27), light=(0.26, 0.44, 0.62), accent=(0.70, 0.92, 1.00)),
    dict(name='Ember',  base=(0.17, 0.06, 0.07), light=(0.38, 0.15, 0.11), accent=(1.00, 0.60, 0.30)),
    dict(name='Void',   base=(0.09, 0.06, 0.20), light=(0.24, 0.15, 0.42), accent=(0.80, 0.60, 1.00)),
]

# size -> (troop cap, growth per second, radius in world units)
SIZES = {'s': (40, 0.7, 5.0), 'm': (70, 1.0, 6.5), 'l': (99, 1.35, 8.0)}


def _place(rnd, pts, xr, yr, dmin):
    d = dmin
    p = (rnd.uniform(*xr), rnd.uniform(*yr))
    for k in range(400):
        p = (rnd.uniform(*xr), rnd.uniform(*yr))
        if all(math.hypot(p[0] - q[0], p[1] - q[1]) >= d for q in pts):
            return p
        if k % 80 == 79:
            d *= 0.85
    return p


def build_level(n):
    n = max(1, min(LEVEL_COUNT, int(n)))
    rnd = random.Random(n * 7919 + 13)
    total = min(5 + n // 3, 14)          # towers on the map
    ne = min(1 + n // 12, 4)             # enemy towers at start
    dmin = 26 if total <= 8 else (21 if total <= 11 else 18)
    pts, towers = [], []

    def add(owner, xr, yr, troops, size):
        p = _place(rnd, pts, xr, yr, dmin)
        pts.append(p)
        cap, grow, r = SIZES[size]
        towers.append(dict(x=round(p[0], 1), y=round(p[1], 1), owner=owner,
                           troops=float(troops), cap=cap, grow=grow, r=r))

    add(1, (16, 34), (22, 68), 20, 'm')
    add(2, (128, 146), (22, 68), 12 + n * 0.8, 'l' if n >= 20 else 'm')
    for _ in range(ne - 1):
        add(2, (100, 146), (14, 76), 9 + n * 0.6, 'm' if n < 20 else rnd.choice('ms'))
    for _ in range(total - 1 - ne):
        size = rnd.choice('smml')
        add(0, (42, 118), (12, 78),
            rnd.randint(5, 9 + n // 2) + (6 if size == 'l' else 0), size)

    return dict(
        towers=towers,
        theme=THEMES[((n - 1) // 8) % len(THEMES)],
        think=max(0.6, 2.4 - n * 0.045),                       # AI seconds between moves
        caution=1.4 - 0.6 * (n - 1) / (LEVEL_COUNT - 1),        # lower = more aggressive
        grow=1.0 + n * 0.004,                                   # enemy growth bonus
    )
