"""The street: houses described once, painted by any style."""
from wc import *

def pot(P, S, x, base, w, plant=1., tree=False):
    h = w * .95; c = S['pot']
    P.wash([(x - w / 2, base - h), (x + w / 2, base - h), (x + w * .36, base), (x - w * .36, base)], c, 1.1)
    P.wash(rect(x - w * .56, base - h - w * .12, w * 1.12, w * .2), c, 1.5)
    P.wash([(x + w * .08, base - h), (x + w / 2, base - h), (x + w * .36, base), (x + w * .1, base)], S['shade'], .7, edge=.2)
    P.line([(x - w / 2, base - h), (x - w * .36, base), (x + w * .36, base), (x + w / 2, base - h)], 1.8); P.line(rect(x - w * .56, base - h - w * .12, w * 1.12, w * .2), 1.6, close=True)
    if tree:
        top = base - h - w * 1.9 * plant
        for o in (-3, 2): P.line([(x + o, base - h), (x + o * 2.5, top)], 2.6, .85, 3, keep=True)
        P.leaves(x, top - w * .55 * plant, w * 1.12 * plant, w * 1.3 * plant, int(360 * plant * max(1, (w / 56) ** 1.5)), S['green'], S['bloom2'], size=S['dab'] * .95, ratio=.22)
        P.leaves(x, base - h - w * .3, w * .55, w * .34, int(50 * max(1, (w / 56) ** 1.6)), S['green'], size=S['dab'] * .8)
    else:
        P.leaves(x, base - h - w * .62 * plant, w * .72 * plant, w * .72 * plant, int(130 * plant * max(1, (w / 48) ** 1.5)), S['green'], S['bloom2'], size=S['dab'] * .85, ratio=.2)

def scene(P, S, k, cx, base, w):
    """what waits behind an open door"""
    u = w / 100; X = lambda x: cx + (x - 50) * u; Y = lambda y: base - y * u
    q = lambda *p: [(X(a), Y(b)) for a, b in p]
    if k == 'table':
        for sx in (1, -1):
            f = lambda x: 50 + sx * (x - 50)
            P.wash(q((f(12), 0), (f(12), 78), (f(18), 78), (f(18), 40), (f(36), 40), (f(36), 0), (f(30), 0), (f(30), 33), (f(18), 33), (f(18), 0)), S['dark'], 1.3)
            P.line(q((f(12), 0), (f(12), 78), (f(18), 78), (f(18), 40), (f(36), 40), (f(36), 0)), 1.6)
        P.wash(q((30, 55), (70, 55), (70, 61), (30, 61)), S['accent'], 1.3); P.wash(q((47, 0), (53, 0), (53, 55), (47, 55)), S['accent'], 1.3)
        P.line(q((30, 55), (70, 55), (70, 61), (30, 61)), 1.6, close=True); P.wash(q((44, 61), (55, 61), (57, 74), (42, 74)), S['cup'], 1.); P.line(q((44, 61), (42, 74), (57, 74), (55, 61)), 1.6)
        P.line(q((50, 235), (50, 142)), 1.8, keep=True); P.wash(q((38, 130), (62, 130), (55, 142), (45, 142)), S['lamp'], 1.4); P.line(q((38, 130), (62, 130), (55, 142), (45, 142)), 1.8, close=True)
    elif k == 'smoke':
        for x in (30, 50, 70):
            pts = [(x + 6 * math.sin(i * .9 + x), 62 + i * 9) for i in range(9)]
            P.wash(q(*[(a - 3, b) for a, b in pts], *[(a + 3, b) for a, b in reversed(pts)]), S['smoke'], .8, bleed=2); P.line(q(*pts), 1.4, .55, 2)
        P.wash(q((12, 34), (88, 34), (82, 52), (18, 52)), S['accent'], 1.3); P.wash(q((8, 52), (92, 52), (92, 58), (8, 58)), S['dark'], 1.5)
        for x in (20, 80): P.wash(q((x - 3, 0), (x + 3, 0), (x + 3, 34), (x - 3, 34)), S['dark'], 1.4)
        for x in (22, 38, 54, 70): P.wash(q((x, 58), (x + 11, 58), (x + 10, 65), (x + 1, 65)), S['meat'], 1.4)
        P.line(q((12, 34), (88, 34), (82, 52), (18, 52)), 1.6, close=True); P.line(q((8, 52), (92, 52), (92, 58), (8, 58)), 1.6, close=True)
    elif k == 'rug':
        P.wash(q((16, 26), (84, 26), (84, 150), (16, 150)), S['rug'], 1.3)
        for y in (36, 48, 132, 142): P.wash(q((16, y), (84, y), (84, y + 5), (16, y + 5)), S['lamp'], 1.2)
        for wd, y in [(8, 66), (20, 73), (32, 80), (44, 87), (32, 94), (20, 101), (8, 108)]: P.wash(q((50 - wd / 2, y), (50 + wd / 2, y), (50 + wd / 2, y + 7), (50 - wd / 2, y + 7)), S['dark'], 1.5)
        P.line(q((16, 26), (84, 26), (84, 150), (16, 150)), 1.8, close=True); P.line(q((8, 151), (92, 151)), 3.4, keep=True)
        for i in range(12): P.line(q((18 + i * 5.8, 26), (18 + i * 5.8, 15)), 1.5, keep=True)
    elif k == 'agave':
        P.wash(q((0, 44), (100, 44), (100, 50), (0, 50)), S['dark'], 1.4)
        for a in (-68, -46, -24, 0, 24, 46, 68):
            t = math.radians(a); L = 52; wx, wy = math.cos(t) * 6, math.sin(t) * 6; ex, ey = 50 + math.sin(t) * L, 52 + math.cos(t) * L; mx, my = 50 + math.sin(t) * L * .45, 52 + math.cos(t) * L * .45
            P.wash(q((50, 50), (mx - wx, my + wy), (ex, ey), (mx + wx, my - wy)), S['agave'], 1.2); P.line(q((50, 50), (mx - wx, my + wy), (ex, ey), (mx + wx, my - wy)), 1.4, close=True)
        P.wash(q((40, 4), (60, 4), (64, 32), (36, 32)), S['cup'], 1.); P.line(q((36, 32), (40, 4), (60, 4), (64, 32)), 1.7, close=True); P.line(q((37, 23), (63, 23)), 1.3)
    elif k == 'tower':
        P.wash(q((26, 0), (74, 0), (74, 78), (26, 78)), S['cup'], 1.1, vary=.8); P.wash(q((32, 85), (68, 85), (68, 128), (32, 128)), S['cup'], 1.1, vary=.8)
        P.wash(q(*[(50 + 18 * math.cos(t), 135 + 20 * math.sin(t)) for t in np.linspace(0, math.pi, 15)]), S['accent'], 1.3, vary=.8)
        for a, b, c, d in ((21, 79, 78, 85), (28, 72, 128, 135)): P.wash(q((a, c), (b, c), (b, d), (a, d)), S['accent'], 1.25); P.line(q((a, c), (b, c), (b, d), (a, d)), 1.6, close=True)
        ar = lambda x, y, w_, h: [(x - w_, y), (x - w_, y + h - w_)] + [(x - w_ * math.cos(t), y + h - w_ + w_ * math.sin(t)) for t in np.linspace(0, math.pi, 9)] + [(x + w_, y)]
        for x, y, w_, h in ((50, 0, 10, 38), (41, 90, 6, 30), (59, 90, 6, 30)): P.wash(q(*ar(x, y, w_, h)), S['dark'], 1.45); P.line(q(*ar(x, y, w_, h)), 1.5)
        P.wash(q(*[(50 + 6 * math.cos(t), 58 + 6 * math.sin(t)) for t in np.linspace(0, 6.28, 12)]), S['dark'], 1.2)
        for x in (41, 59): P.wash(q((x - 3.5, 100), (x + 3.5, 100), (x + 1.6, 109), (x - 1.6, 109)), S['lamp'], 1.6)
        P.line(q((26, 0), (26, 78)), 1.8); P.line(q((74, 0), (74, 78)), 1.8); P.line(q((32, 85), (32, 128)), 1.7); P.line(q((68, 85), (68, 128)), 1.7)
        P.line(q(*[(50 + 18 * math.cos(t), 135 + 20 * math.sin(t)) for t in np.linspace(0, math.pi, 15)]), 1.8); P.line(q((50, 155), (50, 172)), 1.8, keep=True); P.line(q((45, 166), (55, 166)), 1.8, keep=True)
    elif k == 'flags':
        cs = [S['accent'], S['rug'], S['agave'], S['lamp'], S['meat']]
        for r, y in enumerate((208, 172, 136)):
            sag = lambda x: y - 13 * (1 - ((x - 50) / 62) ** 2)
            for i in range(5):
                x = -4 + i * 22 + (r % 2) * 3; a, b = sag(x), sag(x + 17); c = cs[(i + r * 2) % 5]
                f = [(x, a), (x + 17, b), (x + 17, b - 21), (x + 14, b - 26), (x + 11, b - 21), (x + 8.5, b - 26), (x + 6, b - 21), (x + 3, b - 26), (x, a - 21)]
                P.wash(q(*f), c, 1.35); P.line(q(*f), 1.3, .8, close=True)
                P.wash(q((x + 8.5, b - 5), (x + 12, b - 10), (x + 8.5, b - 15), (x + 5, b - 10)), S['glow2'], .9, edge=.2)
            P.line(q(*[(x, sag(x)) for x in range(-12, 113, 8)]), 1.7, keep=True)
        st = [(50 + (31 if i % 2 == 0 else 13) * math.sin(i * math.pi / 7), 58 + (31 if i % 2 == 0 else 13) * math.cos(i * math.pi / 7)) for i in range(14)]
        P.line(q((50, 124), (50, 88)), 1.6, keep=True)
        for i in range(7): P.wash(q(st[2 * i - 1], st[2 * i], st[(2 * i + 1) % 14], (50, 58)), cs[(0, 3, 1, 0, 2, 3, 1)[i]], 1.4)
        P.line(q(*st), 1.8, close=True); P.wash(q(*[(50 + 12 * math.cos(t), 58 + 12 * math.sin(t)) for t in np.linspace(0, 6.28, 14)]), S['accent'], 1.3)
        for i in (2, 3, 4): x, y = st[2 * i]; P.line(q((x, y), (x + (i - 3) * 3, y - 16)), 1.6, keep=True)
    elif k == 'case':
        P.wash(q((20, 100), (80, 96), (80, 158), (20, 162)), S['cup'], 1.1, vary=.8); P.line(q((20, 100), (80, 96), (80, 158), (20, 162)), 1.7, close=True)
        for x in (40, 60): P.line(q((x, 99), (x, 160)), 1.1, .5)
        P.line(q((28, 110), (37, 122), (47, 118), (55, 132), (66, 138)), 2., keep=True)
        P.wash(q((66, 138), (60, 149), (63, 155), (69, 155), (72, 149)), S['accent'], 1.7)
        P.wash(q((12, 0), (88, 0), (88, 50), (12, 50)), S['rug'], 1.3, vary=.8); P.line(q((12, 0), (88, 0), (88, 50), (12, 50)), 1.9, close=True)
        for x in (24, 70): P.wash(q((x, 0), (x + 7, 0), (x + 7, 50), (x, 50)), S['dark'], 1.3); P.line(q((x, 0), (x + 7, 0), (x + 7, 50), (x, 50)), 1.3, close=True)
        P.wash(q((41, 14), (59, 14), (59, 32), (41, 32)), S['lamp'], 1.2); P.line(q((41, 14), (59, 14), (59, 32), (41, 32)), 1.2, close=True)
        hat = lambda a, b, y0: [(50 + a * math.cos(t), y0 + b * math.sin(t)) for t in np.linspace(0, 6.28, 20)]
        P.wash(q((34, 56), (37, 76), (44, 80), (56, 80), (63, 76), (66, 56)), S['lamp'], 1.35); P.wash(q((34, 57), (66, 57), (65, 64), (35, 64)), S['accent'], 1.5); P.wash(q(*hat(36, 5.5, 55)), S['lamp'], 1.35)
        P.line(q((34, 58), (37, 76), (44, 80), (56, 80), (63, 76), (66, 58)), 1.7); P.line(q(*hat(36, 5.5, 55)), 1.7, close=True)

def door(P, S, cx, base, w, h, col, opened=False, inside='table', steps=1, tone=1.):
    f = w * .15; hole = arch(cx, base, w, h)
    P.wash(arch(cx, base, w + 2 * f, h + f), S['trim'], S.get('trimk', .5), holes=[hole], edge=.8)
    P.wash([(cx + w / 2, base), (cx + w / 2, base - h + w / 2), (cx + w / 2 + f, base - h + w / 2), (cx + w / 2 + f, base)], S['shade'], .55, edge=.2)
    if opened:
        P.wash(hole, S['glow'], 1.0, col2=S['glow2'], vary=.8)
        P.wash([(cx - w / 2, base), (cx + w / 2, base), (cx + w * .3, base - h * .1), (cx - w * .3, base - h * .1)], S['shade'], .8, edge=.2)
        scene(P, S, inside, cx, base - h * .035, w * .56)
        for sx in (-1, 1):
            q = [(cx + sx * w / 2, base), (cx + sx * w / 2, base - h + w * .36), (cx + sx * w * .29, base - h + w * .56), (cx + sx * w * .29, base - h * .05)]
            P.wash(q, col, 1.25 * tone); P.wash(q, S['shade'], .35, edge=.2); P.line(q, 2.2, close=True)
            P.line([(cx + sx * w * .44, base - h * .06), (cx + sx * w * .44, base - h + w * .55)], 1.3); 
    else:
        P.wash(hole, col, 1.1 * tone, vary=.8)
        for i in (0, 1):
            px = cx - w * .41 + i * w * .46
            for y0, hh in ((.07, .2), (.31, .16), (.51, .2)):
                q = rect(px, base - h * (y0 + hh), w * .36, h * hh); P.wash(q, S.get('panel', col), .75 * tone); P.line(q, 1.4, .8, close=True)
        P.line([(cx, base), (cx, base - h)], 2.2, keep=True); P.wash([(cx - w * .5, base - h + w * .5), (cx + w * .5, base - h + w * .5), (cx + w * .42, base - h + w * .22), (cx, base - h), (cx - w * .42, base - h + w * .22)], S['shade'], .5, edge=.2)
        for sx in (-1, 1): P.wash([(cx + sx * w * .07 + 4.5 * math.cos(t), base - h * .47 + 4.5 * math.sin(t)) for t in np.linspace(0, 6.28, 9)], S['knob'], 1.6)
    P.line(hole, 2.3); P.line(arch(cx, base, w + 2 * f, h + f), 2.3)
    for i in range(steps):
        q = rect(cx - w / 2 - f * (1.3 + i * .8), base + i * 13, w + f * (2.6 + i * 1.6), 13)
        P.wash(q, S['stone'], .6); P.line(q, 1.7, close=True)

def window(P, S, cx, y, w, h, balcony=False, lit=False, plants=True):
    f = 12; x = cx - w / 2
    P.wash(rect(x - f, y - f, w + 2 * f, h + 2 * f), S['trim'], S.get('trimk', .5), holes=[rect(x, y, w, h)], edge=.8)
    if S['medium'] != 'wc': P.wash(rect(x, y, w, h), S['trim'], 1)
    pw, ph = (w - 9) / 2, (h - 16) / 3
    for i in (0, 1):
        for j in range(3):
            P.wash(rect(x + 2 + i * (pw + 5), y + 2 + j * (ph + 6), pw, ph), S['lit'] if lit else S['glass'], 1.05 if lit else .95, col2=None if lit else S['glass2'], vary=.9)
    P.wash([(x, y), (x + w, y), (x + w, y + h * .1), (x + w * .16, y + h * .16), (x + w * .16, y + h), (x, y + h)], S['shade'], .5, edge=.2)
    P.line(rect(x, y, w, h), 1.9, close=True); P.line(rect(x - f, y - f, w + 2 * f, h + 2 * f), 2., close=True); P.line([(cx, y), (cx, y + h)], 1.7)
    if balcony:
        bx, bw, by = x - 38, w + 76, y + h + 2; ry = by - h * .36
        P.wash(rect(bx - 6, by, bw + 12, 15), S['trim'], S.get('trimk', .5), edge=.8); P.wash([(bx, by + 15), (bx + bw, by + 15), (bx + bw - 14, by + 40), (bx + 20, by + 40)], S['shade'], .75, edge=.15)
        for sx in (bx + 14, bx + bw - 26): P.line([(sx, by + 15), (sx + 6, by + 34), (sx + 12, by + 15)], 1.8)
        P.line(rect(bx - 6, by, bw + 12, 15), 1.9, close=True)
        if plants:
            pot(P, S, bx + 18, by, 26, .95); pot(P, S, bx + bw - 18, by, 26, 1.1)
        P.line([(bx, ry), (bx + bw, ry)], 3., .95, keep=True); P.line([(bx, by - 5), (bx + bw, by - 5)], 1.8, keep=True)
        n = int(bw / 13)
        for i in range(n + 1): P.line([(bx + i * bw / n, ry), (bx + i * bw / n, by)], 1.7, .85, .8, keep=True)
    else:
        P.wash(rect(x - f - 7, y + h + f, w + 2 * f + 14, 9), S['trim'], S.get('trimk', .5), edge=.8); P.line(rect(x - f - 7, y + h + f, w + 2 * f + 14, 9), 1.7, close=True)

def lantern(P, S, x, y):
    P.line([(x, y - 34), (x, y - 14)], 2, keep=True); q = [(x - 9, y - 10), (x + 9, y - 10), (x + 6, y + 14), (x - 6, y + 14)]
    P.wash(q, S['lit'], 1.2); P.line(q, 1.8, close=True); P.line([(x - 12, y - 10), (x, y - 18), (x + 12, y - 10)], 2, keep=True)

def house(P, S, H, base, opened=False):
    x, w, h, wall, band = H['x'], H['w'], H['h'], H['wall'], H['band']; top = base - h; bh = H.get('bh', h * .19)
    if wall == '#FFF1DC': S = dict(S, trim='#2541C8')
    d = H['door']; dw, dh = d['w'], d['h']; dcx = x + d['x']; f = dw * .15
    more = [(x + e['x'], e) for e in H.get('more', [])]
    holes = [arch(c, base, e['w'] * 1.3, e['h'] + e['w'] * .15) for c, e in [(dcx, d)] + more] + [rect(x + a['x'] - a['w'] / 2 - 12, top + a['y'] - 12, a['w'] + 24, a['h'] + 24) for a in H.get('win', [])]
    op = S['medium'] != 'wc'; g = S.get('gaps', .3)
    P.wash(rect(x, top, w, h - (0 if op else bh * .97)), wall, H.get('k', 1), holes=[] if op else holes, gaps=0 if op else g, col2=H.get('wall2'), vary=.75)
    P.wash(rect(x, base - bh, w, bh), band, H.get('kb', 1), holes=[] if op else holes, gaps=0 if op else g * .8, vary=.75)
    P.wash([(x, top), (x + w, top), (x + w, top + 20), (x + w * .1, top + 34), (x + w * .07, base), (x, base)], S['shade'], S.get('sh', .6), holes=holes, edge=.25)
    for a, b, c, e in H.get('dap', []): P.dapple(rect(x + a, top + b, c, e), S['shade'], S.get('dapk', .8), .47, holes=holes)
    P.wash(rect(x - 5, top - 15, w + 10, 17), S['trim'], S.get('trimk', .5), edge=.9); P.line(rect(x - 5, top - 15, w + 10, 17), 2.1, close=True)
    P.line([(x, top), (x, base)], 2.1); P.line([(x + w, top), (x + w, base)], 2.1)
    for a in H.get('win', []): window(P, S, x + a['x'], top + a['y'], a['w'], a['h'], a.get('bal', False), a.get('lit', False) or (opened and S.get('nightlit', False)), a.get('pl', True))
    door(P, S, dcx, base, dw, dh, d['c'], opened or d.get('open', False), d.get('in', 'table'))
    for c, e in more: door(P, S, c, base, e['w'], e['h'], e['c'], opened or e.get('open', False), e.get('in', 'table'))
    if H.get('lan'): lantern(P, S, x + H['lan'][0], top + H['lan'][1])

def ground(P, S, base, W, H):
    P.wash(rect(-30, base, W + 60, 20), S['stone'], .75, gaps=.1, streak='x'); P.line([(-10, base + 1), (W + 10, base)], 2.2); P.line([(-10, base + 24), (W + 10, base + 21)], 2.)
    P.wash(rect(-30, base + 22, W + 60, H - base + 40), S['road'], .9, gaps=S.get('rgaps', .34), col2=S.get('road2'), vary=.9, streak='x')
    P.wash(rect(-30, base + 22, W + 60, 26), S['shade'], .8, bleed=5)
    r = P.r; y = base + 40; row = 0
    while y < H + 10:
        s = 34 + row * 9; x = -20 + r.uniform(0, s)
        while x < W + 20:
            if r.random() < .52:
                L = s * r.uniform(.5, .95); P.line([(x, y + 3), (x + L * .3, y - 3), (x + L * .75, y - 3), (x + L, y + 3)], 1.4, .5, 1., keep=True)
                if r.random() < .3: P.wash([(x, y + 2), (x + L * .3, y - 5), (x + L * .8, y - 5), (x + L, y + 2), (x + L * .5, y + 9)], S['road'], .8)
            x += s * r.uniform(.9, 1.2)
        y += 17 + row * 5; row += 1

def lettering(P, text, cx, base, width, col, sag=14, col2=None, k=1., track=-.018, lift=1., shade=None):
    """a shop name painted by hand straight onto the wall, on a slight arc"""
    import json, os
    G = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'letters.json')))
    tot = sum(G[c]['w'] + track for c in text) - track; s = width / tot; R = (width / 2) ** 2 / (2 * sag); x = -tot / 2; solid, holes = [], []
    for i, c in enumerate(text):
        g = G[c]; mid = (x + g['w'] / 2) * s; t = mid / R + math.sin(i * 2.7) * .012; dy = math.sin(i * 1.9) * .9; ca, sa = math.cos(t), math.sin(t)
        area = lambda q: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(q, q[1:] + q[:1])); big = max(g['c'], key=lambda q: abs(area(q))); sg = area(big) > 0
        for q in g['c']:
            pts = []
            for px, py in q:
                u, v = (px - g['w'] / 2) * s, -py * s + dy; pts.append((cx + R * math.sin(mid / R) + u * ca - v * sa, base + R * (1 - math.cos(mid / R)) + u * sa + v * ca))
            (solid if (area(q) > 0) == sg else holes).append(pts)
        x += g['w'] + track
    b, m = P.mask(solid, holes, warp=.35)
    if lift: P.lift(b, m, lift)
    P.lay(b, m, col, k, edge=.8, vary=.75, col2=col2)
    for q in solid + holes: P.line(q, 1.25, .8, .35, close=True)
