/**
 * Ambient snowfall: small soft dots drifting down continuously over the page.
 *
 * - One fixed, click-through canvas on top of everything (pointer-events: none).
 * - Density scales with screen size; paused while the tab is hidden.
 * - Disabled when the user prefers reduced motion.
 */
export function initSnow() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '50',
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let flakes = [];

  const makeFlake = (randomY) => {
    const depth = Math.random(); // 0 = far (small, slow), 1 = near
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -5,
      r: 0.6 + depth * 1.4,
      vy: 0.25 + depth * 0.7,
      drift: Math.random() * Math.PI * 2,
      sway: 0.2 + Math.random() * 0.4,
      alpha: 0.35 + depth * 0.5,
    };
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = Math.round(Math.min(160, (width * height) / 12000));
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  };

  let last = performance.now();
  let rafId = 0;

  const frame = (now) => {
    const dt = Math.min((now - last) / 16.67, 3); // normalise to ~60fps
    last = now;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';

    for (const f of flakes) {
      f.drift += 0.01 * dt;
      f.y += f.vy * dt;
      f.x += Math.sin(f.drift) * f.sway * dt;

      if (f.y > height + 5) Object.assign(f, makeFlake(false));
      if (f.x > width + 5) f.x = -5;
      else if (f.x < -5) f.x = width + 5;

      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    rafId = requestAnimationFrame(frame);
  };

  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(rafId);
    if (!document.hidden) {
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  });

  window.addEventListener('resize', resize);
  resize();
  rafId = requestAnimationFrame(frame);
}
