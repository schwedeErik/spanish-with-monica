"""Tiny watercolor / gouache engine. Pigment multiplies like glazes, pools at edges, settles in paper grain."""
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates

F = np.float32
def hexc(h): return np.array([int(h[i:i+2], 16) / 255 for i in (1, 3, 5)], F)
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Paint:
    def __init__(s, W, H, seed=1, wobble=3.0, grain=.28, medium='wc', paper='#FFFFFF', ink='#2A2833', inkw=1.0):
        s.W, s.H, s.r = W, H, np.random.default_rng(seed)
        s.medium, s.grainamt, s.wob, s.ink, s.inkw = medium, grain, wobble, ink, inkw
        s.img = np.ones((H, W, 3), F) * hexc(paper)
        s.lo, s.md, s.hi = s.noise(230), s.noise(46), s.noise(9)
        g = gaussian_filter(s.r.random((H, W)).astype(F), .9); g = (g - g.mean()) / g.std()
        s.g = np.clip(.5 + .15 * g + .35 * (s.noise(4) - .5) + .2 * (s.noise(17) - .5), 0, 1)
        q = s.noise(120); s.bloom = np.exp(-((q - .5) / .035) ** 2) * sstep(.35, .7, s.noise(300))   # backrun edges
        s.paper, s.shade, s.linemode = hexc(paper), None, 'all'
        s.sx, s.sy = (.45 * s.aniso(170, 7) + .55 * s.aniso(260, 26)), (.35 * s.aniso(9, 210) + .65 * s.aniso(34, 240))           # brush streaks, across and down
        s.dx = (s.noise(38) - .5) * 2 * wobble + (s.noise(11) - .5) * wobble
        s.dy = (s.noise(38) - .5) * 2 * wobble + (s.noise(11) - .5) * wobble
        s.lines = []
    def noise(s, sc):
        a = s.r.random((int(s.H / sc) + 4, int(s.W / sc) + 4)).astype(F)
        a = np.asarray(Image.fromarray(a).resize((int(a.shape[1] * sc) + 1, int(a.shape[0] * sc) + 1), Image.BICUBIC))
        o = int(sc); a = a[o:o + s.H, o:o + s.W]
        return np.clip((a - a.min()) / (a.max() - a.min()), 0, 1).astype(F)
    def aniso(s, sx, sy):
        a = s.r.random((int(s.H / sy) + 4, int(s.W / sx) + 4)).astype(F)
        a = np.asarray(Image.fromarray(a).resize((s.W + 8, s.H + 8), Image.BICUBIC))[4:4 + s.H, 4:4 + s.W]
        return np.clip(a, 0, 1).astype(F)
    # ---- masks
    def box(s, polys, pad):
        xs = [p[0] for q in polys for p in q]; ys = [p[1] for q in polys for p in q]
        x0, y0 = max(0, int(min(xs) - pad)), max(0, int(min(ys) - pad))
        x1, y1 = min(s.W, int(max(xs) + pad) + 1), min(s.H, int(max(ys) + pad) + 1)
        return x0, y0, x1, y1
    def mask(s, polys, holes=(), pad=26, warp=1.0):
        x0, y0, x1, y1 = b = s.box(polys, pad)
        if x1 <= x0 or y1 <= y0: return b, None
        im = Image.new('L', ((x1 - x0) * 2, (y1 - y0) * 2), 0); d = ImageDraw.Draw(im)
        for q in polys: d.polygon([((x - x0) * 2, (y - y0) * 2) for x, y in q], fill=255)
        for q in holes: d.polygon([((x - x0) * 2, (y - y0) * 2) for x, y in q], fill=0)
        m = np.asarray(im.resize((x1 - x0, y1 - y0), Image.BOX), F) / 255
        if warp and s.wob:
            yy, xx = np.mgrid[0:y1 - y0, 0:x1 - x0].astype(F)
            m = map_coordinates(m, [yy + s.dy[y0:y1, x0:x1] * warp, xx + s.dx[y0:y1, x0:x1] * warp], order=1, mode='nearest')
        return b, m
    # ---- laying paint
    def lay(s, b, m, col, k=1., edge=.55, vary=.6, col2=None, op=.96, streak='y', grain=None):
        if s.shade and col == s.shade and s.medium != 'wc':
            med, s.medium = s.medium, 'wc'; s.lay(b, m, col, k, edge * .3, vary * .3, None); s.medium = med; return
        x0, y0, x1, y1 = b; sl = np.s_[y0:y1, x0:x1]
        c = hexc(col); lo, md, g = s.lo[sl], s.md[sl], s.g[sl]
        gr = s.grainamt if grain is None else grain
        if s.medium == 'wc':
            rim = np.clip(m - gaussian_filter(m, 2.6), 0, 1) * 1.7 + np.clip(m - gaussian_filter(m, 11), 0, 1) * .55
            d = m * (1 - vary * .72 + vary * (1.0 * lo + .5 * md) + vary * .3 * s.bloom[sl]) + edge * rim * m
            d = d * (1 + gr * (g - .5) * 2) * k
            cc = np.clip(c, .015, .997)[None, None, :]
            if col2 is not None:
                t = sstep(.3, .7, .6 * lo + .4 * md)[..., None]; cc = cc * (1 - t) + np.clip(hexc(col2), .015, .997) * t
            s.img[sl] *= np.exp(np.log(cc) * d[..., None])
        else:
            st = s.sy[sl] if streak == 'y' else s.sx[sl]
            t = ((st - .5) * .13 + (lo - .5) * .15 + (md - .5) * .06 + (g - .5) * .05) * vary * 1.5
            cc = c[None, None, :] * (1 + t[..., None])
            if col2 is not None:
                q = sstep(.35, .7, .5 * lo + .5 * st)[..., None]; cc = cc * (1 - q) + hexc(col2) * (1 + t[..., None]) * q
            near = 1 - np.clip(gaussian_filter(m, 5) * 1.15, 0, 1)
            a = m * np.clip(op * min(1, k) - near * edge * sstep(.45, .75, st) * 1.5, 0, 1)
            s.img[sl] = s.img[sl] * (1 - a[..., None]) + np.clip(cc, 0, 1) * a[..., None]
    def wash(s, poly, col, k=1., holes=(), gaps=0., bleed=0., fade=None, warp=1., **kw):
        polys = poly if isinstance(poly[0][0], (tuple, list)) else [poly]
        b, m = s.mask(polys, holes, pad=26 + int(bleed * 2.5), warp=warp)
        if m is None: return
        x0, y0, x1, y1 = b; sl = np.s_[y0:y1, x0:x1]
        if bleed:
            m = gaussian_filter(m, bleed); m = sstep(.12, .9, m * (.72 + .56 * s.md[sl]))
        if gaps:
            near = 1 - gaussian_filter(m, 16); n = .55 * s.hi[sl] + .45 * s.md[sl]
            m = m * (1 - .93 * (1 - sstep(gaps - .05, gaps + .03, n + .3 - near * .42)))
        if fade:
            axis, a, bb = fade
            t = (np.arange(y0, y1, dtype=F)[:, None] if axis == 'y' else np.arange(x0, x1, dtype=F)[None, :])
            m = m * sstep(a, bb, t + (s.md[sl] - .5) * abs(bb - a) * .5) if a < bb else m * (1 - sstep(bb, a, t + (s.md[sl] - .5) * abs(bb - a) * .5))
        s.lay(b, m, col, k, **kw)
    def lift(s, b, m, amt):
        x0, y0, x1, y1 = b; a = (m * amt)[..., None]; s.img[y0:y1, x0:x1] = s.img[y0:y1, x0:x1] * (1 - a) + s.paper * a
    def glow(s, x, y, r, col, amt=.6):
        x0, y0, x1, y1 = max(0, int(x - r * 2)), max(0, int(y - r * 2)), min(s.W, int(x + r * 2)), min(s.H, int(y + r * 2))
        if x1 <= x0 or y1 <= y0: return
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(F); g = np.exp(-(((xx - x) ** 2 + (yy - y) ** 2) / (r * r))) * amt * (.8 + .4 * s.md[y0:y1, x0:x1])
        s.img[y0:y1, x0:x1] = 1 - (1 - s.img[y0:y1, x0:x1]) * (1 - g[..., None] * hexc(col))
    def dapple(s, poly, col, k=.6, t=.5, holes=()):
        b, m = s.mask([poly], holes)
        if m is None: return
        x0, y0, x1, y1 = b; sl = np.s_[y0:y1, x0:x1]
        ys = [p[1] for p in poly]; fall = (np.arange(y0, y1, dtype=F)[:, None] - min(ys)) / (max(ys) - min(ys)); n = .4 * s.md[sl] + .6 * s.hi[sl] - .3 * np.clip(fall, 0, 1) ** 1.3 + .1
        med, s.medium = s.medium, 'wc'
        s.lay(b, m * sstep(t, t + .05, n), col, k, edge=.4); s.medium = med
    # ---- foliage, one dab at a time
    def leaves(s, cx, cy, rx, ry, n, greens, flowers=(), size=13, ratio=.45, spray=.12, k=1.):
        r = s.r; pad = size * 3; X0, Y0 = int(cx - rx * 1.4 - pad), int(cy - ry * 1.4 - pad)
        X1, Y1 = int(cx + rx * 1.4 + pad), int(cy + ry * 1.4 + pad)
        x0, y0, x1, y1 = max(0, X0), max(0, Y0), min(s.W, X1), min(s.H, Y1)
        if x1 <= x0 or y1 <= y0: return
        cols = list(flowers) + list(greens); nf = len(flowers)
        ims = [Image.new('L', ((x1 - x0) * 2, (y1 - y0) * 2), 0) for _ in cols]; ds = [ImageDraw.Draw(i) for i in ims]
        clumps = [(r.normal(0, .5), r.normal(0, .45), r.uniform(.25, .5)) for _ in range(max(5, n // 45))]
        for i in range(n):
            u, v, q = clumps[r.integers(len(clumps))]
            a = r.uniform(0, 6.283); q *= math.sqrt(r.random()) * (1.7 if r.random() < spray else 1)
            px, py = cx + rx * (u + q * math.cos(a)), cy + ry * (v + q * math.sin(a))
            if ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 > (1.5 if r.random() < spray else 1): continue
            fl = nf and r.random() < ratio
            j = r.integers(nf) if fl else nf + min(len(greens) - 1, int(abs(r.normal(0, .8)) * 1.2 + (v > .2)))
            L = size * r.uniform(.5, 1.25) * (.85 if fl else 1); w = L * r.uniform(.3, .5) * (1.35 if fl else 1); t = r.uniform(0, 6.283)
            ca, sa = math.cos(t), math.sin(t)
            pts = [(-1, 0), (-.5, .75), (.1, 1), (.65, .6), (1, 0), (.6, -.55), (0, -.9), (-.6, -.6)]
            jit = [(p * L / 2 * r.uniform(.85, 1.15), o * w / 2 * r.uniform(.75, 1.2)) for p, o in pts]
            ds[j].polygon([((px + p * ca - o * sa - x0) * 2, (py + p * sa + o * ca - y0) * 2) for p, o in jit], fill=int(r.uniform(120, 255)))
        ms = [np.asarray(i.resize((x1 - x0, y1 - y0), Image.BOX), F) / 255 for i in ims]
        fm = np.zeros((y1 - y0, x1 - x0), F)
        for m in ms[:nf]: fm = np.maximum(fm, m)
        order = list(range(nf, len(cols))) + list(range(nf))
        seen = np.zeros_like(fm)
        if n > 150:
            allm = np.max(ms, axis=0); sl = np.s_[y0:y1, x0:x1]; body = sstep(.13, .4, gaussian_filter(allm, size * .75)) * (.55 + .6 * s.md[sl])
            if s.medium == 'wc': s.lift((x0, y0, x1, y1), body, .55)
            s.lay((x0, y0, x1, y1), np.clip(body, 0, 1), greens[0] if s.medium == 'wc' else greens[-1], .6 if s.medium == 'wc' else .55, edge=.2)
            if nf: s.lay((x0, y0, x1, y1), sstep(.1, .4, gaussian_filter(fm, size * .6)) * (.4 + .6 * s.hi[sl]), cols[0], .42, edge=.2)
        if s.medium == 'wc': s.lift((x0, y0, x1, y1), sstep(.05, .5, np.max(ms, axis=0)), .9)
        for j in order:
            m = ms[j]
            if s.medium == 'wc':
                m = m * (1 - .92 * sstep(.05, .4, fm)) if j >= nf else m * (1 - .55 * sstep(.05, .5, seen)); 
                if j < nf: seen = np.maximum(seen, m)
            s.lay((x0, y0, x1, y1), m, cols[j], k, edge=.45, vary=.35)
        if getattr(s, 'cover', None) is not None: s.cover[y0:y1, x0:x1] = np.maximum(s.cover[y0:y1, x0:x1], sstep(.08, .45, np.max(ms, axis=0)))
    # ---- ink
    def line(s, pts, w=2.2, a=.9, j=1.5, close=False, over=5, keep=False):
        if s.linemode == 'keep' and not keep: return
        s.lines.append((list(pts) + ([pts[0]] if close else []), w, a, j, over))
    def draw_ink(s):
        r = s.r; im = Image.new('L', (s.W * 2, s.H * 2), 0); d = ImageDraw.Draw(im)
        for pts, w, a, j, over in s.lines:
            r = np.random.default_rng(int(sum(abs(x) * 7 + abs(y) * 13 for x, y in pts)) + len(pts)); w *= s.inkw; ph = r.uniform(0, 6.28, 4); fr = r.uniform(.02, .055, 2); T = 0
            for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
                L = math.hypot(xb - xa, yb - ya)
                if L < .5: continue
                ux, uy = (xb - xa) / L, (yb - ya) / L; o = min(over, L * .06) * r.random(); xa -= ux * o; ya -= uy * o; L2 = L + 2 * o
                n = max(1, int(L2 / 7)); prev = None; lift = r.random() < .12 and L > 60; at = r.uniform(.2, .8)
                for i in range(n + 1):
                    t = i / n; q = T + t * L2
                    off = j * (math.sin(q * fr[0] + ph[0]) * .6 + math.sin(q * fr[1] * 2.7 + ph[1]) * .4) + r.normal(0, .16)
                    p = (xa + ux * L2 * t - uy * off, ya + uy * L2 * t + ux * off)
                    if prev and not (lift and abs(t - at) < .05):
                        ww = w * (.72 + .4 * (.5 + .5 * math.sin(q * .021 + ph[2])))
                        v = int(255 * a * (.78 + .22 * math.sin(q * .05 + ph[3])))
                        d.line([prev[0] * 2, prev[1] * 2, p[0] * 2, p[1] * 2], fill=max(60, v), width=max(1, round(ww * 2)))
                    prev = p
                T += L2
        m = np.asarray(im.resize((s.W, s.H), Image.LANCZOS), F) / 255
        return np.clip(m, 0, 1) * (.72 + .5 * s.g)
    def flush(s):
        """draw the waiting ink now, so later paint can cover it"""
        if s.lines: m = np.clip(s.draw_ink(), 0, 1)[..., None]; s.img = s.img * (1 - m) + (hexc(s.ink) * .9 + s.img * .1) * m; s.lines = []
    def finish(s, ink=True, tooth=.022):
        out = s.img.copy()
        if ink and s.lines:
            m = np.clip(s.draw_ink(), 0, 1)[..., None]; out = out * (1 - m) + hexc(s.ink) * m * .9 + out * m * .1
        out *= 1 + tooth * (s.g[..., None] - .5) * (1.2 - out)
        return np.clip(out, 0, 1)
def save(a, path, q=84):
    Image.fromarray((a * 255 + .5).astype(np.uint8)).save(path, quality=q, method=5)
def arch(cx, base, w, h, n=18):
    R = w / 2; return [(cx - R, base), (cx - R, base - h + R)] + [(cx - R * math.cos(math.pi * i / n), base - h + R - R * math.sin(math.pi * i / n)) for i in range(1, n)] + [(cx + R, base - h + R), (cx + R, base)]
def rect(x, y, w, h): return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
