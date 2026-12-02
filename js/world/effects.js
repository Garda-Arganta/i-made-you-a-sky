// Screen effects: the click sparkle (DOM) and the meteor shower (one 2D canvas over the sky).

// ── Tunables ─────────────────────────────────────────────
const COUNT = 22;          // sparkle dots per click
const SPREAD = 90;         // px they fly out
const METEORS = 90;
const SHOWER_SECONDS = 5;   // the wish's shooting stars last this long, then the text and send button appear
// ─────────────────────────────────────────────────────────

export function sparkle(x, y) {
  for (let i = 0; i < COUNT; i++) {
    const s = document.createElement('i');
    const a = Math.random() * Math.PI * 2;
    const d = SPREAD * (0.4 + Math.random() * 0.6);
    s.className = 'spark';
    s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--s:${1 + Math.random() * 2.5}px`;
    s.addEventListener('animationend', () => s.remove());
    document.body.append(s);
  }
  const flash = document.createElement('i');  // a soft white flash where she clicked
  flash.className = 'spark-flash';
  flash.style.cssText = `left:${x}px;top:${y}px`;
  flash.addEventListener('animationend', () => flash.remove());
  document.body.append(flash);
}

export function createFx(canvas) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, meteors = [], drawn = false;

  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resize);
  resize();

  return {
    shower(t) {
      for (let i = 0; i < METEORS; i++) {
        meteors.push({
          start: t + Math.random() * SHOWER_SECONDS,
          x: W * (0.15 + Math.random() * 1.1), y: -H * Math.random() * 0.25,
          vx: -W * (0.35 + Math.random() * 0.3), vy: H * (0.45 + Math.random() * 0.3),
          len: 90 + Math.random() * 150, life: 0.8 + Math.random() * 0.7,
        });
      }
    },
    draw(t) {
      meteors = meteors.filter((m) => t - m.start < m.life);
      if (!meteors.length) {
        if (drawn) { ctx.clearRect(0, 0, W, H); drawn = false; }
        return;
      }
      ctx.clearRect(0, 0, W, H);
      drawn = true;
      ctx.lineCap = 'round';
      for (const m of meteors) {
        const age = t - m.start;
        if (age < 0) continue;
        const x = m.x + m.vx * age, y = m.y + m.vy * age;
        const v = Math.hypot(m.vx, m.vy), dx = m.vx / v, dy = m.vy / v;
        const a = Math.sin(Math.PI * Math.min(1, age / m.life));
        const g = ctx.createLinearGradient(x, y, x - dx * m.len, y - dy * m.len);
        g.addColorStop(0, `rgba(255,255,255,${a})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - dx * m.len, y - dy * m.len);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${a})`;  // a bright head with a soft glow
        ctx.shadowColor = 'rgba(255,255,255,0.9)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
  };
}
