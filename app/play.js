export const names = ["melon", "orange", "cherry", "berry", "bomb"];
export function intersects(a, b, f) {
  const x = b.x - a.x,
    y = b.y - a.y,
    d = x * x + y * y;
  if (d < 9 || b.t - a.t > 450) return false;
  const k = Math.min(1, Math.max(0, ((f.x - a.x) * x + (f.y - a.y) * y) / d));
  return Math.hypot(a.x + k * x - f.x, a.y + k * y - f.y) < f.r;
}
export function round(canvas, sound, update, end) {
  const ctx = canvas.getContext("2d"),
    pictures = names.map((n) =>
      Object.assign(new Image(), { src: "/" + n + ".png" }),
    );
  let w,
    h,
    previous,
    trail = [],
    fruit = [],
    bits = [],
    points = 0,
    next = 0,
    left = 60,
    combo = 0,
    last = -2,
    flash = 0;
  function move(x, y, t) {
    const a = previous,
      b = { x, y, t };
    previous = b;
    trail.push(b);
    if (!a) return;
    for (const f of fruit) {
      if (f.hit || !intersects(a, b, f)) continue;
      f.hit = true;
      const bad = f.id === 4;
      combo = bad ? 0 : left > last - 0.62 ? Math.min(5, combo + 1) : 1;
      last = left;
      const delta = bad ? -20 : combo * 10;
      points = Math.max(0, points + delta);
      if (bad) flash = 0.3;
      sound(bad ? 100 : 460 + combo * 110);
      bits.push({
        ...f,
        label: bad ? "−20" : "+" + delta + (combo > 1 ? "  ×" + combo : ""),
        life: 0.72,
        vx: 0,
        vy: -140,
      });
      if (!bad)
        for (const side of [-1, 1])
          bits.push({ ...f, side, life: 0.55, vx: side * 180, vy: -145 });
      for (let i = 0; i < 22; i++)
        bits.push({
          ...f,
          color: ["#ff4667", "#ffac12", "#ed1860", "#ff3052", "#ff7133"][f.id],
          r: 2 + Math.random() * 7,
          life: 0.22 + Math.random() * 0.36,
          vx: Math.random() * 660 - 330,
          vy: Math.random() * 650 - 420,
        });
    }
  }
  function frame(dt, t, elapsed = dt) {
    w = innerWidth;
    h = innerHeight;
    const scale = Math.min(devicePixelRatio, 2);
    if (
      canvas.width !== Math.round(w * scale) ||
      canvas.height !== Math.round(h * scale)
    ) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    left = Math.max(0, left - elapsed);
    update(points, Math.ceil(left));
    if (!left) {
      end(points);
      return;
    }
    next -= dt;
    if (next <= 0) {
      const count =
        left > 58 ? 2 : Math.floor(Math.random() * 2) + 2 + (left < 25 ? 1 : 0);
      const r = Math.min(70, w * 0.093, h * 0.095);
      for (let i = 0; i < count; i++) {
        const x = w * (0.1 + (0.8 * (i + 0.25 + Math.random() * 0.5)) / count);
        fruit.push({
          x,
          y: h + r + i * 45,
          vx: (w * 0.5 - x) * 0.34,
          vy: -Math.sqrt(
            2 * h * 1.38 * (h * (0.54 + Math.random() * 0.28) + r + i * 45),
          ),
          id:
            i > 0 && left < 57 && Math.random() < 0.18
              ? 4
              : Math.floor(Math.random() * 4),
          r,
          angle: Math.random() - 0.5,
          spin: Math.random() * 2 - 1,
        });
      }
      next = 0.92 + left / 100;
    }
    flash = Math.max(0, flash - dt);
    if (flash) {
      ctx.fillStyle = "rgba(255,38,80," + flash + ")";
      ctx.fillRect(0, 0, w, h);
    }
    fruit = fruit.filter((f) => !f.hit && (f.vy < 0 || f.y < h + f.r * 2));
    bits = bits.filter((f) => (f.life -= dt) > 0);
    for (const f of [...fruit, ...bits]) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (!f.label) f.vy += dt * (f.life ? 800 : h * 1.38);
      f.angle += dt * (f.side ? f.side * 4 : f.spin);
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.globalAlpha = Math.min(1, (f.life || 1) * 4);
      if (f.label) {
        ctx.textAlign = "center";
        ctx.font = "30px Bungee";
        ctx.fillStyle = f.id === 4 ? "#ff5376" : "#cbff49";
        ctx.fillText(f.label, 0, 0);
      } else if (f.color) {
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(0, 0, f.r, 0, 7);
        ctx.fill();
      } else {
        ctx.rotate(f.angle);
        const r = f.r * 1.28;
        if (f.side) {
          ctx.beginPath();
          ctx.rect(0, -r, r * f.side, 2 * r);
          ctx.clip();
        }
        ctx.drawImage(pictures[f.id], -r, -r, r * 2, r * 2);
      }
      ctx.restore();
    }
    trail = trail.filter((p) => t - p.t < 180);
    ctx.save();
    ctx.shadowColor = "#59ffff";
    ctx.shadowBlur = 16;
    ctx.lineCap = "round";
    trail.forEach((p, i) => {
      const a = trail[i - 1] || p;
      ctx.strokeStyle = i === trail.length - 1 ? "white" : "#70fff8";
      ctx.lineWidth = 1 + (10 * i) / trail.length;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });
    ctx.restore();
  }
  return {
    move,
    frame,
    clear: () => {
      trail = [];
      previous = null;
    },
  };
}
