(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // doors in the "m" match the height of the letter x in whichever font is used
  document.fonts.ready.then(() => $$('.logo').forEach(l => {
    const c = document.createElement('canvas').getContext('2d'), s = getComputedStyle(l);
    c.font = `${s.fontWeight} 200px ${s.fontFamily}`; l.style.setProperty('--xh', (c.measureText('x').actualBoundingBoxAscent / 200).toFixed(3));
  }));
  // the logo finishes itself: spanishteacher.mx/levels
  const path = $('.bar .path'); let here = '', timer;
  const type = t => { if (!path || path.dataset.t === t) return; path.dataset.t = t; clearInterval(timer);
    if (calm) { path.textContent = t; return; } let i = 0; path.textContent = '';
    timer = setInterval(() => { path.textContent = t.slice(0, ++i); if (i >= t.length) clearInterval(timer); }, 38); };
  const secs = $$('main section[id]');
  const spot = () => { let id = ''; for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * .45) id = s.id; if (id !== here) { here = id; type(id); } };
  if (path) { addEventListener('scroll', spot, { passive: true }); spot(); }
  $$('.door').forEach(d => { const id = d.hash.slice(1); ['pointerenter', 'focus'].forEach(e => d.addEventListener(e, () => type(id))); ['pointerleave', 'blur'].forEach(e => d.addEventListener(e, () => type(here))); });
  const walk = $('.walk'); if (walk) walk.scrollLeft = (walk.scrollWidth - walk.clientWidth) * (+walk.dataset.at || .5);
  // stories: say the right thing and the door opens
  $$('.place').forEach(p => p.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ok !== undefined) { p.classList.add('in'); $('.ask', p).hidden = true; const s = $('.story', p); s.hidden = false; $('h3', s).focus({ preventScroll: true }); } else $('.hint', p).textContent = b.dataset.hint; }));
  const toast = $('.toast'); let tt; $$('[data-soon]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); toast.textContent = b.dataset.soon; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 3200); }));
  const stage = $('.stage'); if (!stage) return;
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // 1 · ink first, then the colour runs in
  if (stage.dataset.fx === 'ink' && !calm) (async () => {
    const col = $('.street', stage), ink = $('.ink', stage); ink.hidden = false; col.style.opacity = 0;
    let done = false, out; const end = () => { if (done) return; done = true; col.style.opacity = 1; if (out) out.remove(); ink.hidden = true; };
    setTimeout(end, 6500); document.addEventListener('visibilitychange', () => { if (document.hidden) end(); });   // never leave the street unpainted
    const c = await load(col.src); if (!c || done) return end();
    out = canvas(1600, 800); const mask = canvas(400, 200), o = out.getContext('2d'), m = mask.getContext('2d'); ink.after(out);
    const drops = Array.from({ length: 34 }, (_, i) => ({ x: (i % 12 + .5) * 34 + Math.random() * 20 - 10, y: 25 + Math.floor(i / 12) * 68 + Math.random() * 36, d: Math.random() * 1500, r: 46 + Math.random() * 26, a: Math.random() * 6, b: Math.random() * 6 }));
    const t0 = performance.now() + 450, T = 1700;
    (function step(t) { if (done) return; m.clearRect(0, 0, 400, 200); m.fillStyle = '#000'; let all = true;
      for (const q of drops) { const k = Math.min(1, Math.max(0, (t - t0 - q.d) / T)); if (k < 1) all = false; if (!k) continue; const R = q.r * (1 - (1 - k) ** 3); m.beginPath();
        for (let i = 0; i < 40; i++) { const an = i / 40 * 6.283, w = R * (1 + .13 * Math.sin(3 * an + q.a) + .08 * Math.sin(7 * an + q.b) + .05 * Math.sin(13 * an + q.a * 2)); m.lineTo(q.x + w * Math.cos(an), q.y + w * Math.sin(an)); } m.fill(); }
      o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, 1600, 800); o.drawImage(mask, 0, 0, 1600, 800); o.globalCompositeOperation = 'source-in'; o.drawImage(c, 0, 0, 1600, 800);
      if (all) { col.style.transition = 'opacity .5s'; col.style.opacity = 1; setTimeout(end, 550); } else requestAnimationFrame(step); })(performance.now());
  })();
  // 2 · a brush that carries colour through the blue street
  if (stage.dataset.fx === 'brush') (async () => {
    const c = await load(stage.dataset.color); if (!c) return; const W = 1200, H = 600, out = canvas(W, H), mask = canvas(600, 300), o = out.getContext('2d'), m = mask.getContext('2d'); $('.street', stage).after(out);
    const tips = [0, 1, 2, 3].map(n => { const s = canvas(160, 160), x = s.getContext('2d'); for (let i = 0; i < 16; i++) { const a = i * 2.4 + n, r = 8 + (i * 37 + n * 13) % 34, q = 20 + (i * 23 + n * 7) % 22, px = 80 + r * Math.cos(a), py = 80 + r * Math.sin(a), g = x.createRadialGradient(px, py, q * .55, px, py, q); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 160, 160); } return s; });
    let marks = [], last = null, mine = 0, on = true; const LIFE = 3600;
    const put = (x, y, t) => { if (last && Math.hypot(x - last.x, y - last.y) < 9) return; last = { x, y }; marks.push({ x, y, t, n: marks.length % 4, r: Math.random() * 6.28, s: .8 + Math.random() * .5 }); if (marks.length > 170) marks.shift(); };
    const draw = t => { m.clearRect(0, 0, 600, 300); marks = marks.filter(k => t - k.t < LIFE);
      for (const k of marks) { const a = (t - k.t) / LIFE; m.globalAlpha = Math.min(1, a * 14) * (1 - Math.max(0, (a - .5) / .5) ** 2); m.save(); m.translate(k.x, k.y); m.rotate(k.r); const s = 160 * k.s * (.7 + .3 * Math.min(1, a * 5)); m.drawImage(tips[k.n], -s / 2, -s / 2, s, s); m.restore(); }
      o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W, H); o.drawImage(mask, 0, 0, W, H); o.globalCompositeOperation = 'source-in'; o.drawImage(c, 0, 0, W, H); };
    if (calm) { for (let i = 0; i < 9; i++) marks.push({ x: 380 + i * 14, y: 90 + i * 20, t: -LIFE * .4, n: i % 4, r: i, s: 1.2 }); draw(0); return; }
    stage.addEventListener('pointermove', e => { const b = stage.getBoundingClientRect(); mine = performance.now(); put((e.clientX - b.left) / b.width * 600, (e.clientY - b.top) / b.height * 300, mine); });
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(tick); }).observe(stage);
    function tick(t) { if (!on) return; if (t - mine > 1400) { const q = t / 1000; put(300 + 225 * Math.sin(q * .42 - .5), 165 + 70 * Math.sin(q * 1.05), t); } draw(t); requestAnimationFrame(tick); } requestAnimationFrame(tick);
  })();
  // 3 · the lights come on, house by house
  if (stage.dataset.fx === 'lights') { const L = $$('.lit', stage), go = on => L.forEach((l, i) => setTimeout(() => l.classList.toggle('on', on), calm ? 0 : [1, 3, 0, 4, 2].indexOf(i) * 420));
    load(stage.dataset.color).then(() => setTimeout(() => go(true), calm ? 0 : 900));
    const b = $('.dim'); if (b) b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Lights off' : 'Lights on'; go(on); }); }
})();
