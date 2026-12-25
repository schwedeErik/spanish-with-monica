import sys, json, time
from street import *
OUT = '../img/'
WC = dict(medium='wc', trim='#DCE1E8', trimk=.4, stone='#CCC6BB', road='#CFC6B0', road2='#DDD8CB', dab=17, knob='#7A5C22', smoke='#C4C8D4', cup='#DDE8EE')
ST = {
 'manana': dict(WC, shade='#A8A2C6', glass='#8AA6B4', glass2='#CBD6D6', lit='#FFD56B', pot='#C9683C', green=['#A9BB4E', '#6A9A42', '#33633A'], bloom=['#C4287E', '#E25C9E', '#A02F8C'], bloom2=['#E2542F', '#F0903F'], bloom3=['#E0315F', '#F27093', '#C6284F'],
   glow='#FFDF8C', glow2='#FFF1C4', dark='#3D3852', accent='#C8503A', lamp='#3F74A8', meat='#8E3B2C', rug='#C23B4A', agave='#5E9A6E', sky='#B7D6EA', gaps=.36, sh=.5, dapk=.5,
   walls=[('#F2B9D3', '#EBCBE4', '#E4DDEA', '#A92C8C'), ('#C6DEDC', '#DCE9E3', '#A7D0CB', '#B0672F'), ('#EC9431', '#F5B255', '#F6E6D0', '#4F8791'), ('#D8CDEB', '#E9DDF0', '#F3C9A9', '#3C6FA0'), ('#F6D77E', '#FAE6A6', '#E9A08A', '#4E8A62')]),
 'anil': dict(WC, trim='#D9E1F0', trimk=.5, stone='#C3CEE4', road='#B9C7E2', road2='#D6DEEF', knob='#1C2E6E', smoke='#B9C4E0', shade='#8D9CCB', glass='#5C76B8', glass2='#B4C3E4', lit='#FFC93C', pot='#6E86C2', green=['#8FA5D6', '#4E69B0', '#22387E'], bloom=['#6F8AC9', '#A9BCE4', '#3A549C'], bloom2=['#7F97D0', '#4E69B0'], bloom3=['#D42C78', '#EE6FA3', '#B01F68'],
   glow='#FFC93C', glow2='#FFE594', dark='#1B2A66', accent='#D2452E', lamp='#2C4DA6', meat='#8E2F22', rug='#CF2F55', agave='#3F9A6C', sky='#C9D6EF', gaps=.36, sh=.6, dapk=.5, panel='#5A72B4',
   walls=[('#B9C8E8', '#D5DFF2', '#8299D2', '#3A57A8'), ('#6D87C8', '#93A8DA', '#33509F', '#1E3278'), ('#DDE5F5', '#EEF2FA', '#9DB0DD', '#2A459A'), ('#4461B0', '#6A84C6', '#22387E', '#7F97D0'), ('#A3B6E0', '#C2D0EC', '#5A75BD', '#2A459A')]),
 'atardecer': dict(WC, trim='#C79BB0', trimk=.8, stone='#8D7397', road='#76608C', road2='#A57C98', knob='#F6C46A', smoke='#E9D3DA', cup='#F6E6E0', shade='#6F5A96', glass='#57518C', glass2='#8D6F9E', lit='#FFB43C', pot='#8A3F3C', green=['#6F7F56', '#3F5D55', '#26364F'], bloom=['#C2356F', '#E2697F', '#8B2C6B'], bloom2=['#E2653F', '#F0A04F'], bloom3=['#D8395F', '#F07F7F', '#9E2C5F'],
   glow='#FFB43C', glow2='#FFE08A', dark='#33244F', accent='#B53A3A', lamp='#3A4E93', meat='#7A2E2C', rug='#B52E4A', agave='#3F7A62', sky=None, gaps=0, sh=.85, dapk=.35, nightlit=True,
   walls=[('#C8637A', '#E08A7C', '#7A3A66', '#3A3D7C'), ('#8A5FA0', '#B57BA2', '#533B7C', '#C25A3E'), ('#E08A4E', '#EFA868', '#A3485A', '#2F5E70'), ('#5A5FA3', '#8372AE', '#39386F', '#D8894A'), ('#B34F62', '#D0716A', '#5E2F5E', '#2F6A66')]),
 'mercado': dict(medium='gouache', trim='#FFF6E6', trimk=1., stone='#D9C9B4', road='#B2623F', road2='#C2764C', dab=22, knob='#FFC22E', smoke='#FFF6E6', cup='#FFF6E6', shade='#B9A6C4', glass='#1F2B6B', glass2='#30418F', lit='#FFD25A', pot='#B5401F', green=['#2E9A66', '#0F6F52', '#0B4A44'], bloom=['#E8367C', '#FF7DA8', '#B81F63'], bloom2=['#FF6B3D', '#FFC22E'], bloom3=['#E8367C', '#FF8FB4', '#C2246B'],
   glow='#FFD25A', glow2='#FFE59A', dark='#171B48', accent='#D93A1E', lamp='#2541C8', meat='#7E2413', rug='#D93A1E', agave='#0F7F5F', sky=None, gaps=0, sh=.7, dapk=.0, panel='#171B48',
   walls=[('#2541C8', '#2E4FDC', '#171F7A', '#FF7A3D'), ('#F58FB0', '#FBA6C0', '#D13C74', '#0F7F5F'), ('#D93A1E', '#E64E2C', '#8A1F14', '#2541C8'), ('#FFF1DC', '#FFF8EC', '#2541C8', '#D93A1E'), ('#0F7F5F', '#16936E', '#0A4B45', '#F58FB0')]),
}
def new(st, W, H, seed):
    S = ST[st]; g = st == 'mercado'
    P = Paint(W, H, seed=seed, wobble=1.9 if g else 3.3 if st != 'atardecer' else 2.6, grain=.1 if g else .2, medium=S['medium'], paper='#FFC22E' if g else '#FFFFFF',
              ink={'manana': '#2A2833', 'anil': '#1B2A66', 'atardecer': '#33203F', 'mercado': '#171B48'}[st], inkw={'manana': 1.15, 'anil': 1.05, 'atardecer': .8, 'mercado': 1.7}[st])
    if st == 'atardecer': P.bloom = P.bloom * .1
    P.shade = S['shade'] if g else None; P.linemode = 'keep' if g else 'all'
    return P, S
def re(P, i): P.r = np.random.default_rng(7000 + i)
def tofade(P, col, y0, y1, side=0):
    """let the painting run out into the page colour"""
    c = hexc(col); y = np.arange(P.H, dtype=F)[:, None] + (P.md - .5) * 90; a = 1 - sstep(y0, y1, y)
    if side:
        x = np.arange(P.W, dtype=F)[None, :] + (P.md - .5) * 130; a = np.maximum(a, 1 - sstep(10, side, x)); a = np.maximum(a, sstep(P.W - side, P.W - 10, x))
    P.img = P.img * (1 - a[..., None]) + c * a[..., None]
def dusk(P, W, H, hz):
    y = np.arange(H, dtype=F)[:, None] / hz + (P.lo - .5) * .22 + (P.md - .5) * .05
    stops = [(0, '#3B2F6E'), (.3, '#6A3F86'), (.52, '#B4557F'), (.74, '#EE8A66'), (.95, '#FFC98A'), (1.4, '#FFDDA8')]
    img = np.zeros((H, W, 3), F)
    for c in range(3): img[..., c] = np.interp(y, [a for a, _ in stops], [hexc(b)[c] for _, b in stops])
    streak = sstep(.55, .9, .6 * P.md + .4 * P.lo)[..., None] * np.exp(-((y - .62) / .22) ** 2)[..., None]
    img = img * (1 - .35 * streak) + hexc('#FFB99A') * .35 * streak
    P.img = np.clip(img * (1 + .1 * (P.g[..., None] - .5)) * (1 - .06 * P.bloom[..., None]), 0, 1)

NAV = ['lessons', 'levels', 'stories', 'prices', 'book']
SIGN = {'manana': dict(col='#A3247F', col2='#7C2A8A', lift=.8), 'atardecer': dict(col='#4A2560', col2='#5E2A66', lift=.35)}
def street(st, opened, W=2400, H=1200):
    P, S = new(st, W, H, {'manana': 11, 'anil': 22, 'atardecer': 33, 'mercado': 44}[st]); base = H - 165
    hs = []; tall = [640, 720, 610, 750, 660] if st != 'mercado' else [560, 690, 590, 740, 640]
    order = {'manana': [0, 1, 2, 3, 4], 'anil': [1, 2, 3, 0, 4], 'atardecer': [3, 0, 1, 2, 4], 'mercado': [2, 0, 1, 4, 3]}[st]
    ins = ['table', 'smoke', 'rug', 'agave', 'table']; mid = {'manana': 2, 'anil': 2, 'atardecer': 1, 'mercado': 2}[st]
    for i in range(5):
        wl, wl2, bd, dc = S['walls'][order[i]]; h = tall[i]; x = i * 480
        win = [dict(x=205, y=h * .15, w=104, h=170, bal=True, lit=st == 'atardecer' and i in (0, 1, 3), pl=st != 'mercado' or i % 2 == 0)] if i % 2 == 0 else [dict(x=130, y=h * .14, w=86, h=170, bal=False, lit=st == 'atardecer' and i == 1), dict(x=320, y=h * .14, w=86, h=170, bal=i == 3, lit=st == 'atardecer' and i == 3)]
        hs.append(dict(x=x, w=480, h=h, wall=wl, wall2=wl2, band=bd, bh=118, win=win, door=dict(x=205, w=150, h=300, c=dc, **{'in': ins[i]}, open=i == mid), dap=[(0, 0, 480, h * .62)] if i % 2 == 0 else [(240, 0, 240, h * .5)], lan=(425 if i == 1 else 400, h - (292 if i == 1 else 330)) if st == 'atardecer' else None))
    sil = [rect(h['x'], base - h['h'] - 14, h['w'], h['h'] + 14) for h in hs]
    if st == 'atardecer':
        dusk(P, W, H, base - 520)
        re(P, 90); by = base - 600
        ch = [rect(1290, by - 190, 90, 240), rect(1520, by - 190, 90, 240), arch(1335, by - 188, 84, 84), arch(1565, by - 188, 84, 84), rect(1378, by - 90, 144, 140), arch(1450, by - 88, 150, 110), rect(1332, by - 300, 6, 40), rect(1562, by - 300, 6, 40)]
        P.wash(ch, '#A876A2', .7, vary=.5)
        P.wash([(0, by + 60), (200, by - 60), (430, by - 10), (700, by - 110), (980, by - 20), (1240, by - 70), (1600, by + 10), (1950, by - 120), (2200, by - 40), (2440, by - 100), (2440, by + 260), (0, by + 260)], '#A8709A', .6, bleed=5)
        P.img = np.clip(P.img, 0, 1)
        for q in sil: b, m = P.mask([q]); P.lift(b, m, 1.)
    elif S['sky']:
        re(P, 90)
        P.wash([(100, base - 900), (900, base - 980), (1500, base - 880), (2300, base - 960), (2500, base - 420), (-60, base - 420)], S['sky'], .85, bleed=34, gaps=.5, holes=sil, edge=.15)
    ground(P, S, base, W, H)
    for i, h in enumerate(hs): re(P, i); house(P, S, h, base, opened)
    if st in SIGN:   # the address, painted on the second house
        re(P, 200); lettering(P, 'spanishteacher.mx', hs[1]['x'] + 248, base - 350, 384, **SIGN[st])
    big = S['bloom3'] if st != 'anil' else S['bloom']
    tops = [base - h['h'] for h in hs]
    spec = [(110, tops[0] + 6, 150, 74, S['bloom'], .5), (820, tops[1] - 2, 150, 60, S['bloom'], .35), (1130, tops[2] - 6, 190, 104, S['bloom3'] if st == 'anil' else big, .58), (1830, tops[3] + 4, 130, 66, S['bloom'], .4), (2300, tops[4] + 4, 150, 84, big, .5), (30, tops[0] + 250, 58, 200, S['bloom'], .45), (1420, tops[2] + 180, 46, 170, S['bloom3'] if st == 'anil' else S['bloom'], .45)]
    for i, (x, y, rx, ry, fl, q) in enumerate(spec):
        re(P, 30 + i); P.leaves(x, y, rx, ry, int(rx * ry / 10), S['green'], fl, size=S['dab'] * .92, ratio=q)
    for i, x in enumerate((482, 962, 1444, 1924)): re(P, 50 + i); pot(P, S, x, base + 16, 58, 1. if i % 2 else 1.12, tree=True)
    if st == 'atardecer':
        for i, h in enumerate(hs):
            for a in h['win']:
                if a.get('lit') or opened: P.glow(h['x'] + a['x'], base - h['h'] + a['y'] + a['h'] / 2, 130, '#FFB04A', .34)
            if h['door']['open'] or opened: P.glow(h['x'] + 205, base - 130, 190, '#FFB04A', .42); P.glow(h['x'] + 205, base + 50, 150, '#FFB04A', .3)
            P.glow(h['x'] + h['lan'][0], base - h['h'] + h['lan'][1], 85, '#FFC25A', .6)
    ink = P.finish()
    if st in ('manana', 'anil'):
        lines = ink; P2 = P.img.copy(); tofade(P, '#FFFFFF', 60, 170, 150); out = P.finish()
    elif st == 'mercado': tofade(P, '#FFC22E', 30, 120); out = P.finish()
    else: out = ink
    save(out, f"{OUT}{st}-{'open' if opened else 'street'}.webp")
    if st == 'manana' and not opened:
        P.img[:] = 1; save(P.finish(tooth=0), f'{OUT}{st}-ink.webp', 80)
    return [dict(id=NAV[i], x=(h['x'] + 205) / W, y=(base - 300) / H, w=150 / W, h=300 / H, px=(h['x'] + 330) / W, py=(base - 222) / H, open=h['door']['open']) for i, h in enumerate(hs)]

def levels(st):
    W, H = 2400, 900; P, S = new(st, W, H, 71); base = 850; pal = S['walls']; idx = {'anil': [2, 0, 4, 1, 3]}.get(st, [0, 4, 1, 2, 3]); hs = []
    if st == 'atardecer': P.img[:] = hexc('#F9D9BE'); 
    if st == 'mercado': P.img[:] = hexc('#FFF1DC')
    for i in range(5):
        h = 330 + i * 105; wl, wl2, bd, dc = pal[idx[i]]
        win = [] if i == 0 else [dict(x=315, y=h - 268, w=62, h=92)] if i == 1 else [dict(x=110, y=h * .13, w=70, h=120, lit=st == 'atardecer'), dict(x=290, y=h * .13, w=70, h=120, bal=i > 2, lit=st == 'atardecer')]
        if i == 4: win += [dict(x=110, y=h * .13 + 190, w=70, h=110, lit=st == 'atardecer'), dict(x=290, y=h * .13 + 190, w=70, h=110, lit=st == 'atardecer')]
        hs.append(dict(x=i * 480 + 40, w=400, h=h, wall=wl, wall2=wl2, band=bd, bh=84, win=win, door=dict(x=200 if i != 1 else 150, w=118, h=228, c=dc), dap=[(0, 0, 400, h * .5)]))
        if st == 'atardecer': b, m = P.mask([rect(i * 480 + 40, base - h - 14, 400, h + 14)]); P.lift(b, m, 1.)
    for i, h in enumerate(hs):
        re(P, i); house(P, S, h, base, False); re(P, 20 + i); x = h['x']; top = base - h['h']
        P.leaves(x + (70 if i % 2 else 330 if i < 4 else 272), top + 4, 60 + i * 14, 36 + i * 8, 170 + i * 110, S['green'], S['bloom3'] if i % 2 == 0 and st != 'anil' else S['bloom'], size=S['dab'] * .9, ratio=.5)
        if i: pot(P, S, x + 345 if i != 1 else x + 60, base + 4, 42 + i * 3, .8 + i * .1)
    P.wash(rect(-30, base, W + 60, 24), S['stone'], .9); P.line([(-10, base + 1), (W + 10, base)], 2.2, keep=True)
    out = P.finish(); xx = np.arange(W, dtype=F)[None, :]; yy = np.arange(H, dtype=F)[:, None]; n = (P.md - .5) * 46
    a = sstep(0, 34, np.minimum(xx, W - xx) - 4 + n * .5) * np.where(yy > base - 6, sstep(0, 12, H - 8 - yy + n * .5), 1)
    save(out * a[..., None] + hexc('#F9D9BE' if st == 'atardecer' else '#FFFFFF') * (1 - a[..., None]), f'{OUT}{st}-levels.webp')

def stories(st, opened=True, more=False):
    """three houses for the blog; `more` paints the other three"""
    W, H = 2400, 980; P, S = new(st, W, H, 181 if more else 81); base = 940; pick = {'manana': [2, 0, 1], 'anil': [1, 0, 3], 'atardecer': [2, 3, 0], 'mercado': [2, 1, 4]}[st]
    if more: pick = {'manana': [1, 2, 0], 'atardecer': [3, 0, 2]}[st]
    P.img[:] = hexc({'anil': '#EDF1FA', 'atardecer': '#2B2154', 'mercado': '#2038B4'}.get(st, '#FFFFFF'))
    for q in [rect(i * 800 + 6, -20, 788, base + 20) for i in range(3)] + [rect(-40, base - 5, W + 80, 90)]: b, m = P.mask([q]); P.lift(b, m, 1.)
    P.wash(rect(-40, base - 5, W + 80, 90), S['stone'], .95, streak='x'); P.line([(-10, base + 1), (W + 10, base)], 2.2)
    for i, k in enumerate(('tower', 'flags', 'case') if more else ('smoke', 'rug', 'agave')):
        wl, wl2, bd, dc = S['walls'][pick[i]]; x = i * 800; re(P, i)
        H_ = dict(x=x + 6, w=788, h=1100, wall=wl, wall2=wl2, band=bd, bh=170, win=[], door=dict(x=394, w=330, h=640, c=dc, open=opened, **{'in': k}), dap=[(0, 150, 788, 520)])
        house(P, S, H_, base); re(P, 10 + i); c = S['bloom3'] if i != 1 or st == 'anil' else S['bloom']
        P.leaves(x + (80 if i != 1 else 720), 60, 210, 130, 1300, S['green'], c, size=S['dab'] * 1.35, ratio=.5)
        pot(P, S, x + (690 if i != 1 else 110), base + 12, 92, 1.05)
        if st == 'atardecer' and opened: P.glow(x + 400, base - 300, 330, '#FFB04A', .42)
    save(P.finish(), f"{OUT}{st}-stories{'2' if more else ''}{'' if opened else '-closed'}.webp")
def closed(st): stories(st, False)


def closing(st):
    W, H = 1500, 1250; P, S = new(st, W, H, 91); base = 1170; wl, wl2, bd, dc = S['walls'][{'manana': 4, 'anil': 3, 'atardecer': 1, 'mercado': 0}[st]]
    re(P, 1); house(P, S, dict(x=-40, w=W + 80, h=1400, wall=wl, wall2=wl2, band=bd, bh=210, win=[], door=dict(x=790, w=470, h=880, c=dc, open=True), dap=[(0, 200, W + 80, 760)]), base)
    P.wash(rect(-30, base - 7, W + 60, 120), S['stone'], .9, streak='x')
    re(P, 2); P.leaves(180, 210, 330, 260, 2900, S['green'], S['bloom3'], size=S['dab'] * 1.7, ratio=.52)
    re(P, 3); P.leaves(1370, 130, 230, 190, 1600, S['green'], S['bloom'] if st != 'anil' else S['bloom3'], size=S['dab'] * 1.6, ratio=.45)
    re(P, 4); pot(P, S, 270, base + 46, 150, 1., tree=True); re(P, 5); pot(P, S, 1270, base + 44, 130, 1.1)
    if st == 'atardecer': P.glow(750, base - 430, 520, '#FFB04A', .45)
    save(P.finish(), f'{OUT}{st}-door.webp')

def prices(st):
    W, H = 2400, 1000; P, S = new(st, W, H, 101); g = st == 'mercado'
    P.img[:] = hexc({'atardecer': '#F9D9BE', 'mercado': '#FFC22E'}.get(st, '#FFFFFF'))
    cols = {'manana': [('#F6C9DD', '#EED3E8'), ('#C9E2DD', '#DDEBE2'), ('#F9DC8E', '#FBE9B4')], 'anil': [('#D3DDF2', '#E4EAF7'), ('#A9BCE4', '#C2D0EC'), ('#33509F', '#4461B0')], 'atardecer': [('#743C74', '#864A7C'), ('#4E4088', '#5F4C90'), ('#3E3472', '#54468A')], 'mercado': [('#AE2C15', '#B93319'), ('#0A6049', '#0C6E53'), ('#2038B4', '#2541C8')]}[st]
    for i, (c, c2) in enumerate(cols):
        re(P, i); cx = 400 + i * 800; P.wash(arch(cx, 950, 690, 900, 40), S['trim'], .55 if not g else 1., edge=.9); hole = arch(cx, 950, 612, 860, 40)
        if not g: b, m = P.mask([hole]); P.lift(b, m, 1.)
        P.wash(hole, c, 1.1, col2=c2, vary=.7, edge=.7); P.line(hole, 2.4); P.line(arch(cx, 950, 690, 900, 40), 2.4)
        q = rect(cx - 380, 950, 760, 22); P.wash(q, S['stone'], .8, streak='x'); P.line(q, 2, close=True)
        fl = S['bloom3'] if st == 'anil' or i != 1 else S['bloom']
        P.leaves(cx + (-300 if i % 2 == 0 else 300), 130, 120, 92, 620, S['green'], fl, size=S['dab'], ratio=.5)
    save(P.finish(), f'{OUT}{st}-prices.webp')

def tiles(st):
    n, T = 4, 300; P, S = new('anil', n * T, T, 111); P.wob = 2; P.img[:] = hexc('#F7F9FE')
    for i in range(n):
        re(P, i); x = i * T; P.wash(rect(x, 0, T, T), '#E3EAF8', .55, edge=.5, vary=.9)
        for cx, cy, sx, sy in ((x, 0, 1, 1), (x + T, 0, -1, 1), (x, T, 1, -1), (x + T, T, -1, -1)):
            an = [math.pi / 2 * k / 10 for k in range(11)]; ring = lambda r0, r1: [(cx + sx * r1 * math.cos(a), cy + sy * r1 * math.sin(a)) for a in an] + [(cx + sx * r0 * math.cos(a), cy + sy * r0 * math.sin(a)) for a in reversed(an)]
            P.wash(ring(0, 26), '#3A57A8', 1.); P.wash(ring(40, 50), '#3A57A8', .95)
            for a in (.22, .785, 1.35):
                r0, r1 = 54, 82 if a != .785 else 96; c, s_ = math.cos(a), math.sin(a); w = 9
                P.wash([(cx + sx * (r0 * c), cy + sy * (r0 * s_)), (cx + sx * ((r0 + r1) / 2 * c - w * s_), cy + sy * ((r0 + r1) / 2 * s_ + w * c)), (cx + sx * r1 * c, cy + sy * r1 * s_), (cx + sx * ((r0 + r1) / 2 * c + w * s_), cy + sy * ((r0 + r1) / 2 * s_ - w * c))], '#33509F', 1.)
    save(P.finish(), f'{OUT}anil-tiles.webp', 88)

def washes(st):
    W, H = 1500, 200; P, S = new(st, W, H, 121); r = P.r
    for i, (c, c2) in enumerate([('#F6BFD8', '#EFC9E6'), ('#BFE0DA', '#D6EBE1'), ('#F9D478', '#FBE5A4')]):
        x = i * 500; up = [(x + 14 + k * 47, 20 + 7 * math.sin(k * .55 + i) + r.uniform(-3, 3)) for k in range(11)]; dn = [(x + 14 + k * 47, 178 + 6 * math.sin(k * .5 + 2 * i) + r.uniform(-3, 3)) for k in range(11)]
        P.wash(up + [(x + 492, 100)] + dn[::-1] + [(x + 6, 96)], c, 1.1, col2=c2, vary=.8, edge=.8)
    save(P.finish(), f'{OUT}{st}-washes.webp', 88)

if __name__ == '__main__':
    st, what = sys.argv[1], sys.argv[2]; t = time.time()
    if what == 'street': json.dump(street(st, False), open(f'{OUT}{st}.json', 'w'))
    elif what == 'open': street(st, True)
    else: globals()[what](st)
    print(st, what, round(time.time() - t, 1), 's')
