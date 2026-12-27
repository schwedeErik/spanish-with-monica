"""Extra paintings for the real site: keys on hooks, Monica's window, sun and moon."""
import sys, time
from scenes import *
def saveA(rgb, a, path, q=72):
    Image.fromarray((np.dstack([rgb, np.clip(a, 0, 1)]) * 255 + .5).astype(np.uint8), 'RGBA').save(path, quality=q, method=6)
def edgefade(P, l, t, r, b, soft=70):
    y, x = np.mgrid[0:P.H, 0:P.W].astype(F); n = (P.md - .5) * 150 + (P.hi - .5) * 34
    d = np.minimum.reduce([x - l, P.W - r - x, y - t, P.H - b - y]) + n; return sstep(0, soft, d)

def cov(P, b, m):
    """remember what is really painted, everything else stays transparent"""
    x0, y0, x1, y1 = b; P.cover[y0:y1, x0:x1] = np.maximum(P.cover[y0:y1, x0:x1], m)
circ = lambda cx, cy, r, n=30: [(cx + r * math.cos(6.2832 * i / n), cy + r * math.sin(6.2832 * i / n)) for i in range(n)]

def key(P, S, ax, ay, ang, s, metal, metal2):
    """an old door key hanging from (ax, ay), swung by ang degrees, s = scale"""
    t = math.radians(ang); c, q = math.cos(t), math.sin(t)
    T = lambda pts: [(ax + (x * c - y * q) * s, ay + (x * q + y * c) * s) for x, y in pts]
    bow = [circ(0, 26, 25), circ(-27, 62, 25), circ(27, 62, 25)]; holes = [circ(0, 26, 12), circ(-27, 62, 12), circ(27, 62, 12)]
    neck = [[(-17, 86), (17, 86), (13, 100), (-13, 100)], [(-19, 100), (19, 100), (19, 109), (-19, 109)], [(-8, 109), (8, 109), (8, 292), (-8, 292)], [(-13, 206), (13, 206), (13, 215), (-13, 215)]]
    bit = [(8, 232), (52, 232), (52, 246), (38, 246), (38, 256), (52, 256), (52, 284), (30, 284), (30, 272), (18, 272), (18, 284), (8, 284)]
    b, m = P.mask([T(p) for p in bow + neck + [bit]], [T(h) for h in holes], warp=.6)
    if m is None: return
    cov(P, b, m); P.lift(b, m, 1.); P.lay(b, m, metal, 1.05, col2=metal2, vary=.9, edge=.9)
    P.wash([T([(2, 109), (8, 109), (8, 292), (2, 292)]), T([(30, 232), (52, 232), (52, 246), (38, 246), (38, 256), (52, 256), (52, 284), (30, 284)])], S['shade'], .75, edge=.2, warp=.6)
    for p in bow: P.line(T(p), 2., .95, .7, close=True)
    for h in holes: P.line(T(h), 1.7, .9, .6, close=True)
    for p in neck: P.line(T(p), 1.8, .95, .6, close=True)
    P.line(T(bit), 2., .95, .6, close=True); P.flush()

def keys(theme):
    """nothing but keys on nails: the page itself is the wall"""
    st = {'day': 'manana', 'dusk': 'atardecer'}[theme]; W, H = 2400, 680; P, S = new(st, W, H, 131); day = theme == 'day'
    P.img[:] = hexc('#FFFFFF' if day else '#2B2154'); P.cover = np.zeros((H, W), F); y0 = 74; yc = y0 + 34
    mets = [('#D49A35', '#B87722'), ('#A9A6A0', '#8C8A8C'), ('#C98A3C', '#A9652B'), ('#E0B24C', '#C48A2E'), ('#96867A', '#B09A82')] if day else [('#F0B24A', '#D08A34'), ('#C3B2C6', '#A595B4'), ('#E09A50', '#C0703F'), ('#FFCB66', '#DB9A44'), ('#C7A49C', '#DDB79A')]
    for x, angs, s in [(400, [0], 1.72), (1200, [-34, -17, 0, 17, 34], 1.46), (2000, [-49, -38, -27, -16, -5, 6, 17, 28, 39, 50], 1.27)]:
        one = len(angs) == 1; R = 0 if one else 44
        order = range(len(angs)) if one else sorted(range(5), key=lambda i: -abs(angs[i])) if len(angs) == 5 else list(range(0, 10, 2)) + list(range(1, 10, 2))
        for j in order:
            t = math.radians(angs[j]); key(P, S, x - math.sin(t) * R, y0 - 12 * s if one else yc + math.cos(t) * R - 6, angs[j], s * (1 + .05 * math.sin(j * 2.3)), *mets[(j * 2 + len(angs) - one) % 5])
        if not one: # the ring that holds them
            b, m = P.mask([circ(x, yc, 50, 34)], [circ(x, yc, 39, 34)], warp=.5); cov(P, b, m); P.lift(b, m, 1.); P.lay(b, m, '#8F8A90' if day else '#CDB8C8', 1.1, edge=.9)
            P.line(circ(x, yc, 50, 34), 1.9, .95, .6, close=True); P.line(circ(x, yc, 39, 34), 1.7, .9, .6, close=True); P.flush()
        nail = circ(x, y0 + (5 if one else -2), 13, 20); b, m = P.mask([nail], warp=.4); cov(P, b, m); P.lift(b, m, 1.); P.lay(b, m, '#4A4656' if day else '#E9D3C4', 1.1, edge=.8); P.line(nail, 1.8, .95, .5, close=True)
        c = {400: '#C9298A', 1200: '#2F7F8B', 2000: '#E2542F'}[x] if day else {400: '#F07F9A', 1200: '#5FC0B2', 2000: '#FF9A5A'}[x]
        a, e = x - (6 if one else 10), y0 + (34 if one else 46); rb = [(a - 9, e), (a + 9, e - 3), (a + 3, e + 70), (a - 32, e + 158), (a - 42, e + 138), (a - 60, e + 146), (a - 25, e + 62)]
        b, m = P.mask([rb]); cov(P, b, m); P.lift(b, m, 1.); P.lay(b, m, c, 1.1, vary=.9, edge=.9); P.line(rb, 1.8, .95, .7, close=True); P.flush()
    a = np.clip(gaussian_filter(P.cover, 1.1) * 1.7, 0, 1); sh = gaussian_filter(np.roll(P.cover, (20, 24), (0, 1)), 8) * (.2 if day else .5) * (.75 + .5 * P.md)
    al = a + (1 - a) * sh; rgb = (P.finish() * a[..., None] + hexc('#4B4680' if day else '#120B2E') * ((1 - a) * sh)[..., None]) / np.maximum(al, 1e-4)[..., None]
    saveA(np.clip(rgb, 0, 1), al, f'{OUT}site-keys-{theme}.webp', 80)

def edge(_):
    """one hand-torn wet edge, used as a mask by every painting on the site"""
    W, H = 1200, 600; P = Paint(W, H, seed=171); y, x = np.mgrid[0:H, 0:W].astype(F)
    n = (P.noise(150) - .5) * 70 + (P.noise(42) - .5) * 46 + (P.noise(9) - .5) * 12
    d = lambda v, soft: sstep(0, soft, v - 4 + n * np.clip(v / 14, 0, 1) * .55)
    a = d(np.minimum(x, W - 1 - x), 72) * d(y, 66) * d(H - 1 - y, 44); saveA(np.zeros((H, W, 3), F), a, f'{OUT}site-edge.webp', 60)

def windowbox(theme):
    st = {'day': 'manana', 'dusk': 'atardecer'}[theme]; day = theme == 'day'; W, H = 1500, 1490; dy = 90; P, S = new(st, W, H, 141)
    wall, wall2 = ('#C6DEDC', '#DFEBE4') if day else ('#5A5FA3', '#8372AE'); x, y, w, h = 465, 190 + dy, 570, 760; hole = rect(x, y, w, h)
    P.wash(rect(-30, -30, W + 60, H + 60), wall, 1., col2=wall2, vary=.85); P.dapple(rect(0, 0, W, 900), S['shade'], .24 if day else .2, .47)
    fr = rect(x - 34, y - 34, w + 68, h + 68); b, m = P.mask([fr]); P.lift(b, m, 1.); P.wash(fr, S['trim'], S['trimk'] if day else .8, holes=[hole], edge=.8)
    P.wash([(x + w, y), (x + w + 34, y), (x + w + 34, y + h + 34), (x + w, y + h + 34)], S['shade'], .5, edge=.2); P.line(fr, 2.4, close=True); P.line(hole, 2.4, close=True)
    sh = '#2F7F8B' if day else '#C25A3E'; sw = 262; solid = []
    for sx in (-1, 1): # open shutters with slats
        x0 = x - 34 - sw - 6 if sx < 0 else x + w + 40; q = [(x0, y - 22), (x0 + sw, y - 6), (x0 + sw, y + h + 6), (x0, y + h + 24)] if sx < 0 else [(x0, y - 6), (x0 + sw, y - 22), (x0 + sw, y + h + 24), (x0, y + h + 6)]
        P.wash([(a + 16, c + 18) for a, c in q], S['shade'], .8, bleed=6, edge=.1); b, m = P.mask([q]); solid.append((b, m)); P.lift(b, m, 1.); P.wash(q, sh, 1., vary=.8, edge=.8); P.line(q, 2.4, close=True)
        for k in range(2):
            ya, yb = y + 26 + k * (h * .5), y + h * .5 - 14 + k * (h * .5) - (12 if k else 0); P.line(rect(x0 + 34, ya, sw - 68, yb - ya), 1.8, close=True)
            for j in range(1, 13): yy = ya + (yb - ya) * j / 13; P.wash(rect(x0 + 38, yy - 4, sw - 76, 9), S['shade'], .8, edge=.2); P.line([(x0 + 36, yy), (x0 + sw - 36, yy)], 1.3, .7, .8)
    sill = rect(x - 70, y + h + 34, w + 140, 34); b, m = P.mask([sill]); P.lift(b, m, 1.); P.wash(sill, S['trim'], S['trimk'] if day else .8, edge=.8); P.line(sill, 2.4, close=True); P.wash(rect(x - 60, y + h + 68, w + 120, 34), S['shade'], .8, bleed=6, edge=.1)
    bx = [(x - 30, y + h + 6), (x + w + 30, y + h + 6), (x + w + 12, y + h + 120), (x - 12, y + h + 120)]; b, m = P.mask([bx]); P.lift(b, m, 1.); P.wash(bx, S['pot'], 1.1, col2='#D9824F' if day else '#A3524A', vary=.9); P.line(bx, 2.4, close=True)
    P.flush(); hb, hm = P.mask([hole]); boxb, boxm = P.mask([bx]); P.cover = np.zeros((H, W), F)
    for b, m in solid: cov(P, b, m)
    if not day: P.glow(750, 560 + dy, 620, '#FFB04A', .34)
    for i, (cx, cy, rx, ry, n, fl, q) in enumerate([(560, 985, 170, 74, 1100, S['bloom'], .42), (760, 1000, 190, 70, 1200, S['bloom2'], .4), (955, 985, 170, 78, 1100, S['bloom3'], .5), (640, 1100, 90, 120, 620, S['bloom3'], .4), (900, 1105, 80, 130, 560, S['bloom'], .4), (1130, 120, 300, 130, 2400, S['bloom3'], .55), (1330, 330, 90, 220, 1100, S['bloom'], .5), (210, 90, 190, 90, 1100, S['bloom'], .45)]):
        re(P, 10 + i); P.leaves(cx, cy + dy, rx, ry, n, S['green'], fl, size=S['dab'], ratio=q)
    a = np.ones((H, W), F); x0, y0, x1, y1 = hb; a[y0:y1, x0:x1] = 1 - hm; x0, y0, x1, y1 = boxb; a[y0:y1, x0:x1] = np.maximum(a[y0:y1, x0:x1], boxm)
    saveA(P.finish(), np.maximum(a * edgefade(P, 20, 70, 20, 30, 170), P.cover), f'{OUT}site-window-{theme}.webp')
    # what you see while there is no photo: closed panes with a lamp behind
    P, S = new(st, w, h, 142); P.wash(rect(-20, -20, w + 40, h + 40), S['glass'] if day else S['lit'], .95, col2=S['glass2'] if day else '#FFD98A', vary=1.)
    P.wash([(-20, -20), (w * .34, -20), (w * .16, h + 20), (-20, h + 20)], '#F4F1EA' if day else '#F6C98A', .9); P.wash([(w * .66, -20), (w + 20, -20), (w + 20, h + 20), (w * .84, h + 20)], '#F4F1EA' if day else '#F6C98A', .9)
    for q in [rect(w / 2 - 11, -20, 22, h + 40)] + [rect(-20, h * k - 8, w + 40, 16) for k in (.33, .66)]: b, m = P.mask([q]); P.lift(b, m, 1.); P.wash(q, S['trim'], S['trimk']); P.line(q, 2, close=True)
    save(P.finish(), f'{OUT}site-pane-{theme}.webp')

def phone(arg):
    """the same street, upright: five doors that fit on a phone without scrolling sideways"""
    theme, opened = arg.split('-')[0], arg.endswith('open'); day = theme == 'day'; st = 'manana' if day else 'atardecer'
    W, H = 960, 1060; P, S = new(st, W, H, 211 if day else 233); base = H - 150; C = W // 5; S = dict(S, dab=S['dab'] * .72)
    pick = [0, 1, 2, 3] if day else [3, 0, 2, 1]; L = lambda *i: not day and 1 in i; w0 = S['walls']
    D = lambda x, c, k, op=False: dict(x=x, w=100, h=205, c=c, open=op, **{'in': k}); lit = lambda on: dict(lit=on and not day)
    hs = [dict(x=0, w=C, h=590, door=D(96, w0[pick[0]][3], 'table', True), win=[dict(x=96, y=96, w=58, h=128, bal=True, **lit(True))], dap=[(0, 0, C, 380)], lan=(166, 300)),
          dict(x=C, w=2 * C, h=700, door=D(96, w0[pick[1]][3], 'smoke'), more=[D(288, w0[4][3], 'rug')], win=[dict(x=72, y=84, w=56, h=122, **lit(False)), dict(x=192, y=84, w=56, h=122, bal=True, **lit(True)), dict(x=312, y=84, w=56, h=122, **lit(True))], dap=[(210, 0, 174, 420)]),
          dict(x=3 * C, w=C, h=560, door=D(96, w0[pick[2]][3], 'agave'), win=[dict(x=96, y=92, w=58, h=124, bal=True, **lit(False))], dap=[(0, 0, C, 350)], lan=(166, 270)),
          dict(x=4 * C, w=C, h=650, door=D(96, w0[pick[3]][3], 'table'), win=[dict(x=96, y=104, w=58, h=130, bal=True, **lit(True))], dap=[(60, 0, 132, 420)])]
    for h, i in zip(hs, pick): h.update(wall=w0[i][0], wall2=w0[i][1], band=w0[i][2], bh=84, lan=None if day else h.get('lan'))
    sil = [rect(h['x'], base - h['h'] - 14, h['w'], h['h'] + 14) for h in hs]
    if day: re(P, 90); P.wash([(40, 60), (400, 20), (700, 70), (930, 40), (1010, 520), (-50, 520)], S['sky'], .85, bleed=26, gaps=.5, holes=sil, edge=.15)
    else:
        dusk(P, W, H, base - 420); re(P, 90); P.wash([(-10, 330), (150, 262), (330, 300), (560, 235), (760, 290), (970, 240), (970, 520), (-10, 520)], '#A8709A', .6, bleed=5); P.img = np.clip(P.img, 0, 1)
        for q in sil: b, m = P.mask([q]); P.lift(b, m, 1.)
    ground(P, S, base, W, H)
    for i, h in enumerate(hs): re(P, i); house(P, S, h, base, opened)
    re(P, 200); lettering(P, 'spanishteacher.mx', 2 * C, base - 262, 336, **SIGN[st])
    top = [base - h['h'] for h in hs]
    for i, (x, y, rx, ry, fl, q) in enumerate([(40, top[0] + 4, 84, 44, S['bloom'], .5), (C + 330, top[1] + 2, 92, 44, S['bloom3'], .55), (3 * C + 104, top[2], 104, 54, S['bloom3'], .58), (4 * C + 150, top[3] + 6, 80, 50, S['bloom'], .5), (3 * C + 8, top[2] + 120, 26, 110, S['bloom'], .45)]):
        re(P, 30 + i); P.leaves(x, y, rx, ry, int(rx * ry / 5.5), S['green'], fl, size=S['dab'] * .92, ratio=q)
    for i, x in enumerate((C, 2 * C, 3 * C, 4 * C)): re(P, 50 + i); pot(P, S, x, base + 12, 34, 1. if i % 2 else 1.15, tree=True)
    if not day:
        for h in hs:
            for a in h['win']:
                if a.get('lit') or opened: P.glow(h['x'] + a['x'], base - h['h'] + a['y'] + a['h'] / 2, 84, '#FFB04A', .34)
            for d in [h['door']] + h.get('more', []):
                if d['open'] or opened: P.glow(h['x'] + d['x'], base - 90, 120, '#FFB04A', .42); P.glow(h['x'] + d['x'], base + 34, 96, '#FFB04A', .3)
            if h['lan']: P.glow(h['x'] + h['lan'][0], base - h['h'] + h['lan'][1], 54, '#FFC25A', .6)
    if day: tofade(P, '#FFFFFF', 24, 110)
    save(P.finish(), f"{OUT}site-phone-{'open' if opened else 'street'}-{theme}.webp", 80)

def sprig(theme):
    """one branch of bougainvillea, to lay over the corner of the photo"""
    day = theme == 'day'; W, H = 900, 520; P, S = new('manana' if day else 'atardecer', W, H, 241); P.img[:] = hexc('#FFFFFF' if day else '#2B2154'); P.cover = np.zeros((H, W), F)
    stem = [(890, 470), (846, 330), (780, 226), (680, 160), (560, 128), (430, 128), (300, 150), (190, 196)]; twigs = [[(780, 226), (700, 236), (640, 280)], [(680, 160), (640, 96), (580, 62)], [(430, 128), (380, 176), (350, 226)]]
    for q, w in [(stem, 5.)] + [(t, 3.2) for t in twigs]:
        P.line(q, w, .95, 3., keep=True); b, m = P.mask([list(q) + [(x + w * .7, y + w * .7) for x, y in reversed(q)]]); cov(P, b, np.clip(gaussian_filter(m, 1.2) * 2.2, 0, 1))
    P.flush()
    for i, (x, y, rx, ry, n, q) in enumerate([(790, 224, 92, 88, 330, .64), (668, 156, 100, 70, 300, .62), (840, 372, 48, 70, 120, .58), (540, 122, 80, 52, 170, .6), (410, 134, 66, 44, 100, .56), (286, 158, 50, 36, 56, .52), (196, 196, 30, 26, 24, .5), (640, 284, 50, 44, 80, .6), (352, 226, 30, 34, 30, .55), (582, 62, 40, 30, 44, .5)]):
        re(P, 60 + i); P.leaves(x, y, rx, ry, n, S['green'], S['bloom3'] if i % 3 else S['bloom'], size=S['dab'] * 1.75, ratio=q, spray=.2)
    a = np.clip(P.cover * 1.15, 0, 1); saveA(P.finish(), a, f'{OUT}site-sprig-{theme}.webp', 82)

def orbs(_):
    for n, c, c2, sd in (('sun', '#FFC23D', '#FF9A4A', 151), ('moon', '#FFF0CF', '#EBCFB4', 152)):
        W = 420; P = Paint(W, W, seed=sd, wobble=3.4, grain=.2); disc = [(W / 2 + 150 * math.cos(t), W / 2 + 150 * math.sin(t)) for t in np.linspace(0, 6.2832, 60)]
        b, m = P.mask([disc]); P.lay(b, m, c, 1.15, col2=c2, vary=1., edge=1.); rgb = P.finish(); a = np.zeros((W, W), F); x0, y0, x1, y1 = b; a[y0:y1, x0:x1] = m
        yy, xx = np.mgrid[0:W, 0:W].astype(F); d = np.hypot(xx - W / 2, yy - W / 2); halo = np.clip(1 - (d - 130) / 78, 0, 1) ** 2 * .42 * (.6 + .8 * P.md)
        saveA(rgb * a[..., None] + hexc(c) * (1 - a[..., None]), np.maximum(a, halo), f'{OUT}site-{n}.webp', 90)
if __name__ == '__main__':
    t = time.time(); globals()[sys.argv[1]](sys.argv[2]); print(*sys.argv[1:], round(time.time() - t, 1), 's')
