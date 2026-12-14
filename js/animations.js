const TAU = Math.PI * 2;

export function createAtmosphere(canvas) {
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let dots = [];
  let petals = [];
  let showPetals = false;
  let raf = 0;
  let running = true;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seed() {
    const count = Math.min(72, Math.floor(width / 18));
    dots = Array.from({ length: count }, (_, i) => {
      // Three depth layers: 0 = far bokeh, 1 = mid dust, 2 = near sparkle
      const depth = i % 5 === 0 ? 0 : i % 3 === 0 ? 2 : 1;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        depth,
        r: depth === 0 ? 3.2 + Math.random() * 4.5 : depth === 1 ? 0.9 + Math.random() * 1.5 : 0.7 + Math.random() * 1.1,
        s: depth === 0 ? 0.08 + Math.random() * 0.12 : depth === 1 ? 0.16 + Math.random() * 0.24 : 0.26 + Math.random() * 0.34,
        a: depth === 0 ? 0.08 + Math.random() * 0.10 : 0.16 + Math.random() * 0.28,
        p: Math.random() * TAU,
        tint:
          i % 4 === 0
            ? "rgba(255,250,252,"
            : i % 4 === 1
            ? "rgba(212,232,247,"
            : i % 4 === 2
            ? "rgba(244,212,228,"
            : "rgba(248,236,196,"
      };
    });

    const petalCount = Math.min(22, Math.max(10, Math.floor(width / 70)));
    const petalColors = [
      "rgba(244, 198, 218, 0.54)",
      "rgba(255, 250, 248, 0.56)",
      "rgba(202, 226, 248, 0.50)",
      "rgba(216, 200, 244, 0.52)"
    ];
    petals = Array.from({ length: petalCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 6 + Math.random() * 7.5,
      speedY: 0.20 + Math.random() * 0.26,
      swayAmp: 18 + Math.random() * 24,
      swayFreq: 0.00052 + Math.random() * 0.00045,
      rot: Math.random() * TAU,
      rotSpeed: (Math.random() - 0.5) * 0.0011,
      phase: Math.random() * TAU,
      color: petalColors[i % petalColors.length]
    }));
  }

  function drawPetal(p, time) {
    const t = reduced ? 0 : time;
    const px = p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
    const py = ((p.y + t * p.speedY * 0.042) % (height + 44)) - 22;
    const ang = p.rot + t * p.rotSpeed;
    const s = p.size;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.72, -s * 0.45, s * 0.62, s * 0.65, 0, s);
    ctx.bezierCurveTo(-s * 0.62, s * 0.65, -s * 0.72, -s * 0.45, 0, -s);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
    ctx.lineWidth = 0.6;
    ctx.stroke();
    ctx.restore();
  }

  function draw(time) {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    const t = reduced ? 0 : time;

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const y = (d.y - t * d.s * 0.018) % height;
      const x = d.x + Math.sin(t * 0.00042 + d.p) * (d.depth === 0 ? 7 : 12);
      const yy = y < 0 ? y + height : y;

      if (d.depth === 0) {
        // Soft bokeh depth orb
        const g = ctx.createRadialGradient(x, yy, 0, x, yy, d.r * 2.2);
        g.addColorStop(0, `${d.tint}${d.a})`);
        g.addColorStop(1, `${d.tint}0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, yy, d.r * 2.2, 0, TAU);
        ctx.fill();
      } else {
        const twinkle = d.depth === 2 ? 0.72 + 0.28 * Math.sin(t * 0.0028 + d.p) : 1;
        ctx.beginPath();
        ctx.fillStyle = `${d.tint}${d.a * twinkle})`;
        ctx.arc(x, yy, d.r, 0, TAU);
        ctx.fill();
      }
    }

    if (showPetals) {
      for (let i = 0; i < petals.length; i++) {
        drawPetal(petals[i], time);
      }
    }

    if (!reduced) {
      raf = requestAnimationFrame(draw);
    }
  }

  resize();
  seed();
  window.addEventListener("resize", () => {
    resize();
    seed();
    if (reduced && running) draw(0);
  });
  raf = requestAnimationFrame(draw);

  return {
    setPetals(enabled) {
      showPetals = Boolean(enabled);
      if (reduced && running) draw(0);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    }
  };
}

export function showStage(nextId, currentId) {
  const next = document.getElementById(nextId);
  const current = document.getElementById(currentId);
  if (current) {
    current.classList.remove("is-active");
    current.setAttribute("aria-hidden", "true");
  }
  if (next) {
    next.classList.add("is-active");
    next.setAttribute("aria-hidden", "false");
  }
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
