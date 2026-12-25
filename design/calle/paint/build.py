"""Builds the four concept pages and the overview."""
import html
DOM = 'spanishteacher.mx'
DOORS = ['lessons', 'levels', 'stories', 'prices', 'book']
GF = 'https://fonts.googleapis.com/css2?'
FONTS = {'manana': 'family=Bricolage+Grotesque:opsz,wght@12..96,400..800', 'anil': 'family=Unna:ital,wght@0,400;0,700;1,400&family=Alegreya+Sans:wght@400;500;700;800', 'atardecer': 'family=Gabarito:wght@400..900', 'mercado': 'family=Londrina+Solid:wght@400;900&family=Archivo:wght@400..800'}

def m(leaf, light, w=14, P=45):
    """the m of .mx: two doorways, the second one ajar"""
    a, b, c = w / 2, w / 2 + P, w / 2 + 2 * P; r = P / 2; t = r + w / 2; n = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')
    return (f'<svg class="m" viewBox="0 0 {n(2 * P + w)} 64" style="--mw:{(2 * P + w) / 64:.3f}" aria-hidden="true"><path d="M{n(b)} 64V{n(t)}a{n(r)} {n(r)} 0 0 1 {n(P)} 0V64Z" fill="{light}"/><path d="M{n(b)} 64V{n(t)}l{n(w / 2 + (P - w) * .42)} 3V57Z" fill="{leaf}"/>'
            f'<path d="M{n(a)} 64V{n(t)}a{n(r)} {n(r)} 0 0 1 {n(P)} 0V64M{n(b)} 64V{n(t)}a{n(r)} {n(r)} 0 0 1 {n(P)} 0V64" fill="none" stroke="currentColor" stroke-width="{w}"/></svg>')
def logo(s, href='#top', path=''): return f'<a class="logo" href="{href}" aria-label="{DOM}, home">spanishteacher.{m(s["leaf"], s["light"], s.get("mw", 15))}x<span class="path" aria-hidden="true">{path}</span></a>'

def plate(st=''): return f'<span class="plate" style="{st}" aria-hidden="true"><small>Calle</small>{DOM}</span>'
def tiles():
    o = []; chars = list(DOM[:7]) + [None] * 3 + list(DOM[7:]); n = 0
    for i, c in enumerate(chars):
        o.append(f'<span class="x" style="--v:{i % 4};--n:{n}"></span>' if c is None else f'<span{" class=lit1" if i == 18 else ""} style="--v:{(n * 3) % 4};--n:{n}">{c}</span>'); n += c is not None
    return f'<div class="tilebox"><div class="tiles" role="img" aria-label="{DOM}">{"".join(o)}</div></div>'
def moon(st=''): return f'<span class="neon" style="{st}" role="img" aria-label="{DOM}"><span aria-hidden="true">spanishteacher<i class="moon"></i>mx</span></span>'
def papel(uid='p'):
    cols = ['#E8367C', '#2541C8', '#D93A1E', '#0F7F5F', '#FFF6E6']; out = ''; k = 0
    for word in ('spanish', 'teacher.mx'):
        fl = ''
        for j, c in enumerate(word):
            s = (k + .5) / 17; g = (j + .5) / len(word); i = f'{uid}{k}'
            holes = ''.join(f'<circle cx="{x}" cy="9" r="2.600"/>' for x in range(8, 80, 8)) + ''.join(f'<path d="M{x} 88l5 6-5 6-5-6z"/>' for x in (12, 26, 40, 54, 68)) + ''.join(f'<path d="M{a} {b}q{q} 6 0 12q-{q} -6 0 -12"/>' for a, b, q in ((9, 24, 7), (71, 24, 7), (9, 66, 7), (71, 66, 7)))
            y = 73 if c not in '.' else 73
            fl += f'<svg class="flag" viewBox="0 0 80 112" style="--s:{4 * s * (1 - s):.3f};--g:{4 * g * (1 - g):.3f};--d:{(k * 7 % 5) / 5:.1f}" aria-hidden="true"><defs><mask id="{i}"><path fill="#fff" d="M2 0H78V101a6.330 6.330 0 0 1-12.660 0a6.330 6.330 0 0 1-12.660 0a6.330 6.330 0 0 1-12.660 0a6.330 6.330 0 0 1-12.660 0a6.330 6.330 0 0 1-12.660 0A6.330 6.330 0 0 1 2 101Z"/><g fill="#000">{holes}<text x="40" y="{y}" text-anchor="middle" font-family="Londrina Solid" font-weight="900" font-size="68">{c}</text></g></mask></defs><g><rect width="80" height="112" fill="{cols[k % 5]}" mask="url(#{i})"/></g></svg>'; k += 1
        out += f'<div class="str" style="--c:{len(word)}">{fl}</div>'
    return f'<div class="papel" role="img" aria-label="{DOM}">{out}</div>'

def stage(id, fx, extra='', img=''):
    d = ''.join(f'<a class="door" href="#{p}" style="--i:{i}" aria-label="{p.capitalize()}">{"" if fx == "lights" else "<span class=leaf></span>"}<span class="mat" aria-hidden="true">/{p}</span></a>' for i, p in enumerate(DOORS))
    ink = f'<img class="ink" src="img/{id}-ink.webp" alt="" hidden>' if fx == 'ink' else ''
    lit = ''.join(f'<div class="lit" style="background:url(img/{id}-open.webp) 0 0/100% 100%;clip-path:inset(0 {80 - 20 * i}% 0 {20 * i}%)"></div>' for i in range(5)) if fx == 'lights' else ''
    col = {'brush': 'img/manana-street.webp', 'lights': f'img/{id}-open.webp'}.get(fx, '')
    return f'<div class="walk"><div class="stage" data-fx="{fx}" data-color="{col}"><img class="street" src="img/{id}-street.webp" width="2400" height="1200" alt="A painted Oaxacan street with five houses. Each door leads to a part of the site.">{ink}{lit}{extra}{d}</div></div>'

LEVELS = [('A1', 'Beginner', 'Say hello, introduce yourself, order a coffee.'), ('A2', 'Elementary', 'Talk about yesterday, today and your plans.'), ('B1', 'Intermediate', 'Give opinions, tell stories, travel with ease.'), ('B2', 'Upper intermediate', 'Argue a point and keep up with fast talk.'), ('C1', 'Advanced', 'Handle nuance, humor and hard subjects.')]
STORIES = [
 ('/oaxaca/20-de-noviembre', 'You want one portion of grilled meat. What do you say?', [('¿Me da una, por favor?', None), ('¿Soy una, por favor?', 'That means “Am I one, please?” They’ll still feed you.')], 'Lunch in the smoke hall', 'At the 20 de Noviembre market you choose your meat raw, by weight, and it goes on the coals in front of you. Bring an appetite and a shirt you don’t mind smelling of smoke.'),
 ('/oaxaca/teotitlan-del-valle', 'You’ve fallen for a rug. How do you ask the price?', [('¿Cuánto cuesta?', None), ('¿Cuántos años tiene?', 'You just asked the weaver’s age. Try the other one.')], 'The red that comes from an insect', 'In Teotitlán del Valle, weavers still dye wool with cochineal, a tiny insect that lives on cactus. A squeeze of lime turns the red to orange.'),
 ('/oaxaca/santiago-matatlan', 'Someone hands you a mezcal. What do you say?', [('¡Salud!', None), ('¡Saludos!', 'That’s “regards”, as at the end of an email. Close.')], 'Kiss it, don’t shoot it', 'In Santiago Matatlán, mezcal is sipped slowly. Locals call the small sips “besitos”, little kisses, and nobody hurries you to finish.')]
KEYS = [('One key', '$500', '1 lesson, 60 minutes', 'Book one'), ('Five keys', '$2,000', '5 lessons, $400 each', 'Book five'), ('Ten keys', '$3,500', '10 lessons, $350 each', 'Book ten')]
SOON = 'The real booking calendar opens here once we build the site.'

def body(s):
    lv = ''.join(f'<li style="--k:{i}"><div></div><b>{a}</b><strong>{b}</strong><p>{c}</p></li>' for i, (a, b, c) in enumerate(LEVELS))
    st = ''
    for i, (addr, q, opts, h, p) in enumerate(STORIES):
        o = [f'<button type="button" lang="es" {"data-ok" if x is None else "data-hint=" + chr(34) + html.escape(x) + chr(34)}>{t}</button>' for t, x in opts]; o = o if i != 1 else o[::-1]
        st += f'<article class="place" style="--k:{i}"><div class="house"></div><div class="talk"><p class="addr">{DOM}{addr}</p><div class="ask"><h3>{q}</h3><div class="opts">{"".join(o)}</div><p class="hint" role="status"></p></div><div class="story" hidden><h3 tabindex="-1">{h}</h3><p>{p}</p></div></div></article>'
    ks = ''.join(f'<div class="key" style="--k:{i}"><h3>{a}</h3><div class="amt">{b}</div><p>MXN<br>{c}</p><button class="btn" type="button" data-soon="{SOON}">{d}</button></div>' for i, (a, b, c, d) in enumerate(KEYS))
    return f'''<section id="lessons"><div class="wrap"><h2>{s["h_lessons"]}</h2><div class="steps">
<div><h3>Knock</h3><p>Your first lesson starts with a light conversation, so Mónica knows where you are and where you want to go.</p></div>
<div><h3>Step in</h3><p>You speak from minute one. Real dialogue, everyday life, and grammar when you need it.</p></div>
<div><h3>Stay a while</h3><p>Each class is built around how you learn, and you always leave knowing what to practice next.</p></div></div>
<p class="fmt">One-to-one, 60 minutes, live on Google Meet.</p></div></section>
<section id="levels" class="climb"><div class="wrap"><h2>{s["h_levels"]}</h2><p class="lead">Every floor you climb gives you a wider view. Mónica finds your door in the first lesson.</p></div>
<div class="wrap2"><img src="img/{s["id"]}-levels.webp" width="2400" height="900" loading="lazy" alt="Five houses, each one taller than the last"><ol>{lv}</ol></div></section>
<section id="stories"><div class="wrap"><h2>{s["h_stories"]}</h2><p class="lead">This is the future blog. Every door is a place worth the trip, and it opens when you say the right thing in Spanish.</p><div class="row">{st}</div></div></section>
<section id="prices"><div class="wrap"><h2>{s["h_prices"]}</h2><div class="keys">{ks}</div><p class="note">Nothing is charged online. Mónica confirms on WhatsApp, and you pay by transfer or in person.</p></div></section>
<section id="book" class="end"><div class="cols"><div class="pic" role="img" aria-label="An open door with a table set for two"></div><div class="say"><h2 lang="es">{s["h_book"]}</h2><p class="lead">{s["p_book"]}</p><button class="btn" type="button" data-soon="{SOON}">Choose a time</button><div class="contact"><a href="mailto:monica@spanishteacher.mx">monica@spanishteacher.mx</a><a href="tel:+529511451717">+52 951 145 1717</a></div></div></div></section>'''

S = {
 'manana': dict(id='manana', n='Mañana', leaf='#A3247F', light='#FFD978', h_lessons='From the sidewalk to the table', h_levels='Start at any door', h_stories='Knock, and Oaxaca opens', h_prices='Pick up your keys', h_book='¡Pásale!', p_book='That’s “come on in”. There’s a chair for you and a teacher who starts where you are.', swatch='linear-gradient(135deg,#F2B9D3 50%,#EC9431 50%)',
  css='''--bg:#fff;--ink:#2A2833;--accent:#A3247F;--on:#fff;--accent2:#A3247F;--display:"Bricolage Grotesque",sans-serif;--body:"Bricolage Grotesque",sans-serif;--dw:700;--track:-.035em;--rad:999px;--mat:#C9683C;--matink:#fff;--focus:#2F5FA0''',
  extra='''.mat{background:#A9481F;--mat:#A9481F}.top{padding-top:clamp(1.5rem,3.4vw,3rem)}.top h1{font-size:clamp(3.3rem,9.3vw,8.8rem);letter-spacing:-.04em}
.top .say2{display:flex;gap:1rem 3rem;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:1.4rem;position:relative;z-index:2}.top p{max-width:35rem;font-size:1.2rem}.acts{display:flex;gap:.4rem 1.5rem;flex-wrap:wrap;align-items:center}
.walk{margin-top:clamp(-5rem,-4.5vw,-1rem)}.stage{max-width:1800px}.stage .plate{position:absolute;z-index:2;left:28.6%;top:55%;transform:translate(-50%,-50%) rotate(-.6deg);font-size:clamp(.78rem,1.12vw,1.3rem)}
.steps h3{display:inline-block;padding:.42em .75em .5em;margin-left:-.45em;background:url(img/manana-washes.webp) calc(var(--w)*50%) 0/300% 100%}.steps>div:nth-child(1){--w:0}.steps>div:nth-child(2){--w:1}.steps>div:nth-child(3){--w:2}
#book{background:#FBF6E8}''',
  hero=lambda s: f'<div class="hero" id="top"><div class="wrap top"><h1>Spanish opens doors</h1><div class="say2"><p>Live one-to-one lessons with Mónica, a psychologist and Spanish teacher from Mexico. Pick a door and step in.</p><div class="acts"><a class="btn" href="#book">Book a lesson</a><a class="link" href="#levels">Find your level</a></div></div></div>{stage("manana", "ink", plate())}</div>'),
 'anil': dict(id='anil', n='Añil', mw=12, leaf='#D42C78', light='#FFC93C', h_lessons='From the sidewalk to the table', h_levels='Start at any door', h_stories='Knock, and Oaxaca opens', h_prices='Pick up your keys', h_book='Pásale', p_book='That’s “come on in”. The light is on, and there’s a chair for you.', swatch='linear-gradient(135deg,#2A459A 50%,#FFC93C 50%)',
  css='''--bg:#fff;--ink:#1B2A66;--accent:#2A459A;--on:#fff;--accent2:#C01F67;--display:Unna,serif;--body:"Alegreya Sans",sans-serif;--dw:400;--lw:700;--track:-.02em;--rad:3px;--mat:#1B2A66;--matink:#fff;--focus:#D42C78''',
  extra='''body{font-size:1.18rem;line-height:1.5}.logo{font-size:1.65rem}.top{display:grid;grid-template-columns:1.35fr 1fr;gap:1.5rem 4rem;align-items:end;padding-top:clamp(1.6rem,2.8vw,2.6rem)}.top h1{font-size:clamp(3.3rem,7.2vw,6.9rem);line-height:.92}.top p{font-size:1.3rem}.acts{display:flex;gap:.4rem 1.5rem;flex-wrap:wrap;align-items:center;margin-top:1.1rem}
.walk{margin-top:clamp(-4rem,-3.5vw,-1rem)}.stage{max-width:1800px;cursor:crosshair}.door{cursor:pointer}h1 em{font-style:italic;color:#C01F67}
#lessons{background:#1B2A66;color:#fff}.steps h3{border-top:1px solid #8D9CCB;padding-top:1rem}#stories{background:#EDF1FA;--sbg:#EDF1FA;--sfg:#1B2A66}.key:nth-child(3){--kfg:#fff;--kbtn:#FFC93C;--kon:#1B2A66}#book{background:#1B2A66;color:#fff;--accent:#FFC93C;--on:#1B2A66}
@media(max-width:900px){.top{grid-template-columns:1fr}}''',
  hero=lambda s: f'<div class="hero" id="top"><div class="wrap" style="padding-top:.4rem">{tiles()}</div><div class="wrap top"><h1>Spanish adds the <em>color</em></h1><div><p>Live one-to-one lessons with Mónica, a psychologist and Spanish teacher from Mexico. Brush over the street to see what you’ve been missing.</p><div class="acts"><a class="btn" href="#book">Book a lesson</a><a class="link" href="#levels">Find your level</a></div></div></div>{stage("anil", "brush")}</div>'),
 'atardecer': dict(id='atardecer', n='Atardecer', leaf='#C2356F', light='#FFB43C', h_lessons='From the sidewalk to the table', h_levels='Start at any door', h_stories='Knock, and Oaxaca opens', h_prices='Pick up your keys', h_book='Pásale, ya está la luz', p_book='“Come in, the light’s already on.” Pick an evening, or any other time that suits you.', swatch='linear-gradient(135deg,#6A3F86 50%,#FFB43C 50%)',
  css='''--bg:#2B2154;--ink:#FFEFE2;--accent:#FFB43C;--on:#2B1F45;--accent2:#FFB43C;--display:Gabarito,sans-serif;--body:Gabarito,sans-serif;--dw:700;--track:-.025em;--rad:14px;--mat:#2B1F45;--matink:#FFDFAE;--bar:#342A66''',
  extra='''body{font-size:1.12rem}.hero{background:linear-gradient(#342A66,#3B2F6E 30rem)}.top{position:relative;z-index:2;padding-top:clamp(1.2rem,2.6vw,2.4rem)}.neon{font-size:clamp(2.75rem,min(10.6vw,9.6rem),9.6rem);display:block}
.say2{display:flex;justify-content:space-between;align-items:center;gap:1.2rem 3rem;flex-wrap:wrap;margin-top:1.2rem}.top h1{font-size:clamp(1.9rem,3.2vw,2.9rem)}.top p{max-width:34rem;margin-top:.5rem}.acts{display:flex;gap:.4rem 1.2rem;flex-wrap:wrap;align-items:center}
.dim{background:none;border:0;min-height:3rem;padding:0 .4rem;font-weight:700;text-decoration:underline;text-underline-offset:.3em;text-decoration-thickness:2px}
.walk{margin-top:clamp(-8.5rem,-7.5vw,-3rem)}.stage{-webkit-mask-image:linear-gradient(transparent,#000 17%);mask-image:linear-gradient(transparent,#000 17%)}.lit{opacity:0;transition:opacity .9s;z-index:1}.lit.on{opacity:1}.hero .top{pointer-events:none}.hero .top a,.hero .top button{pointer-events:auto}
#levels,#prices{background:#F9D9BE;color:#2B1F45;--sfg:#2B1F45;--sbg:#F9D9BE}.key{--kfg:#FFF3E4}#stories{--sbg:#2B2154;--sfg:#FFEFE2}.steps h3{color:#FFC76B}#book{background:#3E2B63}.end h2{font-size:clamp(3rem,6.4vw,5.6rem)}''',
  hero=lambda s: f'<div class="hero" id="top"><div class="wrap top">{moon()}<div class="say2"><div><h1>The light’s on. Come in.</h1><p>Live one-to-one lessons with Mónica, a psychologist and Spanish teacher from Mexico.</p></div><div class="acts"><a class="btn" href="#book">Book a lesson</a><button class="dim" type="button" aria-pressed="true">Lights off</button></div></div></div>{stage("atardecer", "lights")}</div>'),
 'mercado': dict(id='mercado', n='Mercado', mw=17, leaf='#E8367C', light='#FFF1DC', h_lessons='From the sidewalk to the table', h_levels='Start at any door', h_stories='Knock, and Oaxaca opens', h_prices='Pick up your keys', h_book='¡Órale, vamos!', p_book='That’s “all right, let’s go”. There’s a chair for you and a teacher who starts where you are.', swatch='linear-gradient(135deg,#FFC22E 50%,#D93A1E 50%)',
  css='''--bg:#FFC22E;--ink:#171B48;--accent:#2038B4;--on:#fff;--accent2:#A3260F;--display:"Londrina Solid",sans-serif;--body:Archivo,sans-serif;--dw:900;--track:0;--rad:0px;--mat:#171B48;--matink:#FFC22E;--focus:#171B48''',
  extra='''h2{font-size:clamp(3rem,7.6vw,6.8rem);line-height:.92}.logo{font-size:1.75rem}.top{display:grid;grid-template-columns:auto 1fr;gap:1rem clamp(2rem,6vw,6rem);align-items:center;padding-top:clamp(3rem,4.4vw,4.5rem);position:relative;z-index:2}.top h1{font-size:clamp(6.2rem,17.5vw,16.5rem);line-height:.76;color:#A3260F}.top p{font-size:1.25rem;max-width:32rem;font-weight:500}.top p b{font-size:1.5em;font-family:var(--display);display:block;line-height:1.05;margin-bottom:.5rem}.acts{display:flex;gap:.4rem 1.5rem;flex-wrap:wrap;margin-top:1.2rem;align-items:center}
.walk{margin-top:clamp(-9rem,-8vw,-2rem)}.steps h3{font-size:clamp(2.4rem,4vw,3.7rem)}#lessons{background:#F58FB0}#levels{background:#FFF1DC}#stories{background:#2038B4;color:#FFF1DC;--sfg:#FFF1DC;--sbg:#2038B4}.key{--kfg:#fff;--kbtn:#FFC22E;--kon:#171B48}.key h3{font-size:clamp(1.8rem,2.8vw,2.6rem)}.key .amt{font-size:clamp(3.4rem,6.4vw,6rem)}.talk h3{font-size:clamp(1.8rem,2.6vw,2.5rem)}#book{background:#A3260F;color:#FFF1DC;--accent:#FFC22E;--on:#171B48}.climb b{font-size:clamp(2.6rem,4.4vw,4rem)}footer{background:#171B48;color:#FFF1DC}
@media(max-width:900px){.top{grid-template-columns:1fr}.walk{margin-top:-4rem}}''',
  hero=lambda s: f'<div class="hero" id="top"><div class="wrap" style="padding-top:.6rem">{papel()}</div><div class="wrap top"><h1 lang="es">¡Pásale!</h1><div><p><b>That’s “come on in”. See, you already know some.</b>Live one-to-one Spanish lessons with Mónica, a psychologist and Spanish teacher from Mexico.</p><div class="acts"><a class="btn" href="#book">Book a lesson</a><a class="link" href="#levels">Find your level</a></div></div></div>{stage("mercado", "doors")}</div>'),
}
ORDER = ['manana', 'anil', 'atardecer', 'mercado']
def switch(cur): return '<nav class="switch" aria-label="Concepts"><a href="index.html"' + (' aria-current="page"' if cur == 'index' else '') + '>All four</a>' + ''.join(f'<a href="{k}.html"{" aria-current=page" if k == cur else ""} aria-label="{S[k]["n"]}"><i style="background:{S[k]["swatch"]}"></i><b>{S[k]["n"]}</b></a>' for k in ORDER) + '</nav>'
def head(title, fonts, css): return f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><link rel="icon" href="data:,"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="{GF}{fonts}&display=swap"><link rel="stylesheet" href="calle.css?5"><style>{css}</style></head>'

for k in ORDER:
    s = S[k]; v = f':root{{{s["css"]};--open:url(img/{k}-open.webp);--closed:url(img/{k}-stories-closed.webp);--opened:url(img/{k}-stories.webp);--arches:url(img/{k}-prices.webp);--doorimg:url(img/{k}-door.webp);--lv:url(img/{k}-levels.webp)}}\n{s["extra"]}'
    nav = ''.join(f'<a href="#{p}">{p.capitalize()}</a>' for p in DOORS[:4])
    open(f'../{k}.html', 'w').write(head(f'{s["n"]} · {DOM}', FONTS[k], v) + f'<body><header class="bar"><div class="wrap">{logo(s)}<nav aria-label="Main">{nav}</nav><a class="btn" href="#book" aria-label="Book a lesson">Book<span class="lg">&nbsp;a lesson</span></a></div></header><main>{s["hero"](s)}{body(s)}</main><footer><div class="wrap">{logo(s)}<p>Mónica Ramírez, psychologist and Spanish teacher</p></div></footer>{switch(k)}<div class="toast" role="status"></div><script src="calle.js?4"></script></body></html>')

INFO = {
 'manana': ('Morning light. Closest to your picture: ink lines, loose washes and lots of white paper.', 'The street is drawn in ink first, then the color runs in.', 'A street plate', 'Calle spanishteacher.mx hangs on a house wall, like any street name in Mexico.', [('#F2B9D3', 'Rosa'), ('#A3247F', 'Bugambilia'), ('#C6DEDC', 'Agua'), ('#EC9431', 'Naranja'), ('#F6D77E', 'Sol'), ('#2A2833', 'Tinta')], '"Bricolage Grotesque",sans-serif', 700, 'Bricolage Grotesque', plate('font-size:clamp(1.3rem,2.4vw,2.1rem)')),
 'anil': ('One pigment, indigo, on white. The calmest and most elegant. Yellow and pink are saved for the one open house.', 'Your cursor is a brush that paints full color into the blue street.', 'Painted tiles', 'Seventeen characters, seventeen ceramic tiles. The m is lit, because that’s the door.', [('#1B2A66', 'Noche'), ('#2A459A', 'Añil'), ('#8299D2', 'Lavado'), ('#DDE5F5', 'Niebla'), ('#FFC93C', 'Luz'), ('#D42C78', 'Bugambilia')], 'Unna,serif', 400, 'Unna and Alegreya Sans', tiles()),
 'atardecer': ('The hour when the lamps come on. Warm, cinematic, and the strongest mood of the four.', 'The windows light up house by house. You can switch them off again.', 'The dot is the moon', 'The address rises over the rooftops, and the dot before mx glows.', [('#2B2154', 'Noche'), ('#6A3F86', 'Violeta'), ('#C2356F', 'Bugambilia'), ('#EE8A66', 'Durazno'), ('#FFB43C', 'Farol'), ('#F9D9BE', 'Arena')], 'Gabarito,sans-serif', 700, 'Gabarito', moon('font-size:clamp(2.1rem,4.6vw,4.2rem)')),
 'mercado': ('Thick, opaque gouache instead of watercolor. Flat, loud and graphic, like hand-painted market signs.', 'Paper flags sway over the street and every door swings open.', 'Papel picado', 'Each letter is cut out of a paper flag, strung across the street for a fiesta.', [('#FFC22E', 'Cempasúchil'), ('#D93A1E', 'Chile'), ('#2541C8', 'Azul'), ('#F58FB0', 'Rosa'), ('#0F7F5F', 'Nopal'), ('#171B48', 'Noche')], '"Londrina Solid",sans-serif', 900, 'Londrina Solid and Archivo', papel('q'))}
rows = ''
for k in ORDER:
    d, fx, t, td, pal, ff, fw, fn, art = INFO[k]; s = S[k]
    rows += f'''<article class="c c-{k}"><a class="shot" href="{k}.html" aria-label="Open {s["n"]}"><img src="img/{k}-street.webp" width="2400" height="1200" alt=""></a><div class="wrap g">
<div><h2 style="font-family:{ff};font-weight:{fw}"><a href="{k}.html">{s["n"]}</a></h2><p class="d">{d}</p><p><b>What moves:</b> {fx}</p><p><b>Type:</b> <span style="font-family:{ff};font-weight:{fw};font-size:1.15em">{fn}</span></p><a class="btn" href="{k}.html">Open {s["n"]}</a></div>
<div><div class="dom">{art}</div><p><b>{t}.</b> {td}</p><ul class="pal">{"".join(f'<li><i style="background:{c}"></i>{n}<br><span>{c}</span></li>' for c, n in pal)}</ul></div></div></article>'''
ix = dict(leaf='#A3247F', light='#FFD978')
css = ''':root{--bg:#fff;--ink:#23222B;--accent:#23222B;--on:#fff;--accent2:#A3247F;--display:"Bricolage Grotesque",sans-serif;--body:"Bricolage Grotesque",sans-serif;--dw:700;--track:-.035em;--rad:999px}
.intro{padding:clamp(2.5rem,5vw,4.5rem) 0 clamp(2.5rem,5vw,4rem)}.intro h1{font-size:clamp(2.6rem,6vw,5.2rem);max-width:15ch}.intro p{max-width:42rem;font-size:1.2rem;margin-top:1.3rem}.intro .logo{font-size:clamp(1.55rem,4.4vw,3.4rem);margin-top:2.6rem}
.c{border-top:0}.shot{display:block;overflow:hidden;height:min(43vw,38rem)}.shot img{width:100%;height:100%;object-fit:cover;object-position:50% 82%;transition:transform .9s cubic-bezier(.2,.7,.2,1)}.shot:hover img{transform:scale(1.025)}
.g{display:grid;grid-template-columns:1fr 1.25fr;gap:2.5rem clamp(2rem,6vw,6rem);padding-block:clamp(2rem,4vw,3.4rem) clamp(4.5rem,9vw,8rem)}.g h2{font-size:clamp(3rem,6.4vw,5.6rem);letter-spacing:-.02em}.g h2 a{text-decoration:none}.g p{margin-top:.8rem}.g .d{font-size:1.25rem;line-height:1.45;margin-top:1rem}.g .btn{margin-top:1.5rem}
.dom{min-height:8.5rem;display:flex;align-items:center}.dom>.tilebox,.dom>.papel{width:100%}.dom .papel{--sag:.9em;padding-bottom:1rem}
.pal{display:grid;grid-template-columns:repeat(6,1fr);gap:.6rem;margin-top:1.8rem;font-size:.92rem;font-weight:600;line-height:1.35}.pal i{display:block;box-shadow:inset 0 0 0 1px #8886;height:4rem;margin-bottom:.5rem;border-radius:4px}.pal span{font-weight:400;font-size:.88rem}
.c-atardecer{background:#2B2154;color:#FFEFE2;--accent:#FFB43C;--on:#2B1F45}.c-mercado{background:#FFC22E;color:#171B48;--accent:#2038B4}.c-anil{--accent:#2A459A;color:#1B2A66}.c-manana{--accent:#A3247F}.c-anil+.c-atardecer{margin-top:0}footer{padding-bottom:6rem}
@media(max-width:900px){.g{grid-template-columns:1fr}.shot{height:62vw}.pal{grid-template-columns:repeat(3,1fr)}.dom{min-height:0;padding-block:1rem}}'''
open('../index.html', 'w').write(head(f'Calle, four ways · {DOM}', '&'.join(FONTS.values()), css) + f'<body><main><div class="wrap intro"><h1>Calle, painted four ways</h1><p>The same street in four palettes and techniques. In every version your web address is a street address: each door has its own path, and the logo finishes itself as you walk.</p>{logo(ix, "manana.html")}</div>{rows}</main>{switch("index")}<script>(()=>{{const p=document.querySelector(".path"),w=["lessons","levels","stories","prices","book"];document.fonts.ready.then(()=>{{const c=document.createElement("canvas").getContext("2d");c.font="700 200px Bricolage Grotesque";document.querySelector(".logo").style.setProperty("--xh",(c.measureText("x").actualBoundingBoxAscent/200).toFixed(3))}});if(matchMedia("(prefers-reduced-motion: reduce)").matches){{p.textContent="book";return}}let i=0,n=0;setInterval(()=>{{const t=w[i%5];n++;p.textContent=t.slice(0,n);if(n>26){{n=0;i++}}}},85)}})()</script></body></html>')
print('built')
