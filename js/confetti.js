// A short burst of confetti on a full-screen canvas that removes itself when done.
const COLORS = ['#ffc83d', '#ff4f8b', '#2ed3a6', '#4da3ff', '#f4f2ff'];

export function confetti({ count = 140, colors = COLORS, duration = 3200, from = 'top' } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = innerWidth;
  const h = innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const bits = Array.from({ length: count }, () => {
    const burst = from === 'center';
    return {
      x: burst ? w / 2 : Math.random() * w,
      y: burst ? h * 0.45 : -20 - Math.random() * h * 0.4,
      vx: burst ? (Math.random() - 0.5) * 14 : (Math.random() - 0.5) * 3,
      vy: burst ? -6 - Math.random() * 10 : 2 + Math.random() * 3,
      size: 6 + Math.random() * 6,
      spin: Math.random() * Math.PI,
      vspin: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  });

  const start = performance.now();
  const frame = (now) => {
    const t = now - start;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = t > duration - 600 ? Math.max(0, (duration - t) / 600) : 1;
    for (const b of bits) {
      b.vy += 0.18;
      b.vx *= 0.99;
      b.x += b.vx;
      b.y += b.vy;
      b.spin += b.vspin;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.spin);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
      ctx.restore();
    }
    if (t < duration) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
