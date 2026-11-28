// ASCII field behind the hero: noise on the left resolving into named lanes (data-names) on the right.
(() => {
  const host = document.querySelector('.field');
  const canvas = host && host.querySelector('canvas');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const v = (n) => css.getPropertyValue(n).trim();
  const tints = ['--color-glyph-1', '--color-glyph-2', '--color-glyph-3', '--color-glyph-4', '--color-accent-deep'].map(v);
  const font = v('--font-outlier');
  const CW = 8, CH = 16, RAMP = ' .:-=+*#%@';
  const NAMES = (host.dataset.names || '').split(/\s+/).filter(Boolean);
  let cols = 0, rows = 0, dpr = 1, t = 0, running = false, raf = 0, last = 0;

  const size = () => {
    const r = host.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    cols = Math.ceil(r.width / CW); rows = Math.ceil(r.height / CH);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `12px ${font}`; ctx.textBaseline = 'top';
  };

  const noise = (x, y, k) =>
    Math.sin(x * 0.11 + k) * Math.cos(y * 0.23 - k * 0.7) + Math.sin((x + y) * 0.05 + k * 0.4) * 0.6;

  const draw = () => {
    ctx.clearRect(0, 0, cols * CW, rows * CH);
    const lane = Math.floor(cols * 0.62);
    for (let y = 0; y < rows; y++) {
      const named = NAMES.length > 0 && y % 4 === 2 && y > 1 && y < rows - 2;
      for (let x = 0; x < cols; x++) {
        if (named && x >= lane) continue;
        const fade = 1 - x / cols;
        const n = (noise(x, y, t) + 1.6) / 3.2 * fade * 1.15;
        if (n < 0.18) continue;
        const i = Math.min(RAMP.length - 1, Math.floor(n * RAMP.length));
        ctx.fillStyle = tints[Math.min(4, Math.floor(n * 4.4))];
        ctx.fillText(RAMP[i], x * CW, y * CH);
      }
      if (named) {
        const name = NAMES[(y / 4 | 0) % NAMES.length];
        ctx.fillStyle = tints[2];
        ctx.fillText('─'.repeat(3) + ' ', lane * CW, y * CH);
        ctx.fillStyle = tints[4];
        ctx.fillText(name, (lane + 4) * CW, y * CH);
      }
    }
  };

  const loop = (now) => {
    if (!running) return;
    if (now - last > 33) { t += 0.02; draw(); last = now; }
    raf = requestAnimationFrame(loop);
  };

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  size(); draw(); host.classList.add('is-live');
  new ResizeObserver(() => { size(); draw(); }).observe(host);
  new IntersectionObserver(([e]) => {
    running = e.isIntersecting && !still.matches;
    cancelAnimationFrame(raf);
    if (running) raf = requestAnimationFrame(loop);
  }).observe(host);
})();
