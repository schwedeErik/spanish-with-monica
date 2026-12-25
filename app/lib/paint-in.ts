/**
 * The street starts as an ink sketch (html.sketch, set before first paint) and the
 * colour runs in as growing drops. Returns a cleanup function.
 */
export function paintIn(stage: HTMLElement, colorSrc: string) {
  const root = document.documentElement;
  if (!root.classList.contains("sketch")) return () => {};

  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 800;
  canvas.className = "wash";
  canvas.setAttribute("aria-hidden", "true");
  const mask = document.createElement("canvas");
  mask.width = 400;
  mask.height = 200;
  const out = canvas.getContext("2d");
  const m = mask.getContext("2d");
  let frame = 0;
  let stopped = false;

  const finish = () => {
    if (stopped) return;
    stopped = true;
    root.classList.remove("sketch");
    canvas.remove();
  };
  // Whatever happens (slow network, background tab), the street always ends up painted.
  const timer = setTimeout(finish, 6500);
  const onHide = () => document.hidden && finish();
  document.addEventListener("visibilitychange", onHide);

  const image = new Image();
  image.onerror = finish;
  image.onload = () => {
    if (stopped || !out || !m) return finish();
    stage.append(canvas);
    const drops = Array.from({ length: 34 }, (_, i) => ({
      x: ((i % 12) + 0.5) * 34 + Math.random() * 20 - 10,
      y: 25 + Math.floor(i / 12) * 68 + Math.random() * 36,
      delay: Math.random() * 1500,
      r: 46 + Math.random() * 26,
      a: Math.random() * 6,
      b: Math.random() * 6,
    }));
    const start = performance.now() + 450;
    const step = (now: number) => {
      if (stopped) return;
      m.clearRect(0, 0, 400, 200);
      let done = true;
      for (const d of drops) {
        const k = Math.min(1, Math.max(0, (now - start - d.delay) / 1700));
        if (k < 1) done = false;
        if (k === 0) continue;
        const radius = d.r * (1 - (1 - k) ** 3);
        m.beginPath();
        for (let i = 0; i < 40; i += 1) {
          const t = (i / 40) * Math.PI * 2;
          const w = radius * (1 + 0.13 * Math.sin(3 * t + d.a) + 0.08 * Math.sin(7 * t + d.b) + 0.05 * Math.sin(13 * t + d.a * 2));
          m.lineTo(d.x + w * Math.cos(t), d.y + w * Math.sin(t));
        }
        m.fill();
      }
      out.globalCompositeOperation = "source-over";
      out.clearRect(0, 0, 1600, 800);
      out.drawImage(mask, 0, 0, 1600, 800);
      out.globalCompositeOperation = "source-in";
      out.drawImage(image, 0, 0, 1600, 800);
      if (done) finish();
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  image.src = colorSrc;

  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", onHide);
    stopped = true;
    canvas.remove();
  };
}
