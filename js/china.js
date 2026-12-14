/**
 * Interactive Travel Postcard: "A Little Dream Trip to China"
 *
 * Layered dreamy pastel twilight scene featuring:
 * - Karst mountain ranges & misty valleys
 * - The Great Wall of China winding across the upper ridge with watchtowers
 * - Distant night-time city lights shimmering across the horizon bay
 * - Traditional Chinese garden pavilion with curved upturned eaves
 * - Graceful arched moon bridge & lotus pond reflections
 * - Swaying red silk lanterns & interactive floating sky lanterns on tap/click
 */

const TAU = Math.PI * 2;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

function fitCanvas(canvas, cssW, cssH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(cssW * dpr);
  const h = Math.round(cssH * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function makeOffscreen(w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
  const ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { canvas: c, ctx, w, h, dpr };
}

function drawCurvedRoof(ctx, cx, y, halfW, height, fill, rim) {
  ctx.beginPath();
  ctx.moveTo(cx - halfW * 1.15, y);
  ctx.quadraticCurveTo(cx - halfW * 0.45, y - height * 0.25, cx, y - height);
  ctx.quadraticCurveTo(cx + halfW * 0.45, y - height * 0.25, cx + halfW * 1.15, y);
  ctx.quadraticCurveTo(cx + halfW * 0.5, y + height * 0.14, cx, y + height * 0.08);
  ctx.quadraticCurveTo(cx - halfW * 0.5, y + height * 0.14, cx - halfW * 1.15, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.strokeStyle = rim;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - halfW * 1.15, y);
  ctx.quadraticCurveTo(cx - halfW * 0.45, y - height * 0.25, cx, y - height);
  ctx.quadraticCurveTo(cx + halfW * 0.45, y - height * 0.25, cx + halfW * 1.15, y);
  ctx.stroke();
}

function drawRedLantern(ctx, x, y, sc, swing, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(swing);
  ctx.globalAlpha = alpha;

  // Hanging cord
  ctx.strokeStyle = "rgba(255, 224, 178, 0.72)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -6 * sc);
  ctx.lineTo(0, 0);
  ctx.stroke();

  // Warm dreamy lantern halo
  const halo = ctx.createRadialGradient(0, 7 * sc, 1, 0, 7 * sc, 20 * sc);
  halo.addColorStop(0, "rgba(255, 198, 132, 0.78)");
  halo.addColorStop(0.55, "rgba(244, 108, 108, 0.30)");
  halo.addColorStop(1, "rgba(244, 108, 108, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 7 * sc, 20 * sc, 0, TAU);
  ctx.fill();

  // Silk lantern body
  const lg = ctx.createRadialGradient(-2 * sc, 5 * sc, 1, 0, 7 * sc, 9 * sc);
  lg.addColorStop(0, "#ffe4a8");
  lg.addColorStop(0.42, "#f05c5c");
  lg.addColorStop(1, "#a6242a");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.ellipse(0, 7 * sc, 6.2 * sc, 7.6 * sc, 0, 0, TAU);
  ctx.fill();

  // Gold caps & delicate silk tassel
  ctx.fillStyle = "#e8c474";
  ctx.fillRect(-3 * sc, -0.5 * sc, 6 * sc, 1.8 * sc);
  ctx.fillRect(-2.6 * sc, 13.8 * sc, 5.2 * sc, 1.8 * sc);

  ctx.strokeStyle = "#e85c62";
  ctx.lineWidth = 1.2 * sc;
  ctx.beginPath();
  ctx.moveTo(0, 15.6 * sc);
  ctx.lineTo(0, 21 * sc);
  ctx.stroke();

  ctx.restore();
}

function bakeChinaBackdrop(w, h) {
  const off = makeOffscreen(w, h);
  const ctx = off.ctx;
  const sc = clamp(Math.min(w, h) / 360, 0.7, 1.45);
  const horizonY = h * 0.62;

  // 1. Dreamy pastel twilight sky
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 20);
  sky.addColorStop(0, "#68629c");
  sky.addColorStop(0.38, "#9388c4");
  sky.addColorStop(0.74, "#c6a6d4");
  sky.addColorStop(1, "#f2c6d4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft glowing moon & misty moonbeam
  const moonX = w * 0.76;
  const moonY = h * 0.22;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 72 * sc);
  moonGlow.addColorStop(0, "rgba(255, 250, 236, 0.92)");
  moonGlow.addColorStop(0.28, "rgba(255, 238, 224, 0.34)");
  moonGlow.addColorStop(1, "rgba(255, 238, 224, 0)");
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 72 * sc, 0, TAU);
  ctx.fill();

  ctx.fillStyle = "#fffdf6";
  ctx.beginPath();
  ctx.arc(moonX, moonY, 15 * sc, 0, TAU);
  ctx.fill();

  // 2. Distant Karst / Misty Mountain Ranges
  function mountainLayer(peaks, baseCol, topCol, mistAlpha) {
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 20);
    for (let i = 0; i < peaks.length; i++) {
      const [px, py] = peaks[i];
      if (i === 0) ctx.lineTo(px * w, py * h);
      else {
        const [prevX, prevY] = peaks[i - 1];
        const cx = ((prevX + px) * 0.5) * w;
        ctx.quadraticCurveTo(prevX * w, prevY * h, cx, ((prevY + py) * 0.5) * h);
      }
    }
    const last = peaks[peaks.length - 1];
    ctx.lineTo(last[0] * w, last[1] * h);
    ctx.lineTo(w, horizonY + 20);
    ctx.closePath();
    const mg = ctx.createLinearGradient(0, h * 0.26, 0, horizonY + 20);
    mg.addColorStop(0, topCol);
    mg.addColorStop(1, baseCol);
    ctx.fillStyle = mg;
    ctx.fill();

    if (mistAlpha > 0) {
      const mist = ctx.createLinearGradient(0, horizonY - 50, 0, horizonY + 12);
      mist.addColorStop(0, "rgba(255, 236, 244, 0)");
      mist.addColorStop(1, `rgba(255, 236, 244, ${mistAlpha})`);
      ctx.fillStyle = mist;
      ctx.fillRect(0, horizonY - 50, w, 62);
    }
  }

  // Far misty karst peaks
  mountainLayer(
    [
      [0, 0.48], [0.10, 0.33], [0.22, 0.44], [0.34, 0.29], [0.46, 0.41],
      [0.58, 0.31], [0.70, 0.43], [0.84, 0.34], [0.95, 0.42], [1.0, 0.46]
    ],
    "rgba(182, 166, 214, 0.65)",
    "rgba(148, 138, 194, 0.72)",
    0.26
  );

  // Mid-ground mountain ridge carrying the Great Wall of China
  const wallPts = [
    [0.0, 0.52],
    [0.14, 0.44],
    [0.29, 0.49],
    [0.44, 0.39],
    [0.61, 0.46],
    [0.77, 0.42],
    [0.91, 0.48],
    [1.0, 0.45]
  ];
  mountainLayer(wallPts, "#7d75ab", "#9f94c9", 0.16);

  // 3. The Great Wall of China winding along the ridge + watchtowers
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  wallPts.forEach(([px, py], i) => {
    const x = px * w;
    const y = py * h + 2 * sc;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = "#dfd2de";
  ctx.lineWidth = 4.2 * sc;
  ctx.stroke();

  // Battlements & warm watchtowers
  const towers = [0.14, 0.44, 0.77];
  for (const txFrac of towers) {
    const idx = wallPts.findIndex((p) => Math.abs(p[0] - txFrac) < 0.02);
    const ty = (idx >= 0 ? wallPts[idx][1] : 0.44) * h;
    const tx = txFrac * w;
    ctx.fillStyle = "#c4b6cb";
    ctx.fillRect(tx - 6 * sc, ty - 9 * sc, 12 * sc, 11 * sc);
    drawCurvedRoof(ctx, tx, ty - 9 * sc, 7.5 * sc, 5 * sc, "#6a5a8c", "#f0d4dc");
    // Tiny glowing watchtower beacon
    ctx.fillStyle = "#ffe5a8";
    ctx.fillRect(tx - 2 * sc, ty - 6 * sc, 4 * sc, 3 * sc);
  }
  ctx.restore();

  // 4. Distant Night-Time City Skyline & Lights along the horizon bay
  const cityBaseY = horizonY;
  const rand = mulberry32(99);
  ctx.fillStyle = "rgba(86, 78, 126, 0.62)";
  const nBldgs = 26;
  for (let i = 0; i < nBldgs; i++) {
    const bx = w * 0.24 + (i / nBldgs) * (w * 0.52);
    const bw = (6 + rand() * 9) * sc;
    const bh = (10 + rand() * 28) * sc;
    ctx.fillRect(bx, cityBaseY - bh, bw, bh);
  }

  // 5. Tranquil Garden Lake & Water Reflections
  const waterG = ctx.createLinearGradient(0, horizonY, 0, h);
  waterG.addColorStop(0, "#cbb0d4");
  waterG.addColorStop(0.45, "#9ea4d4");
  waterG.addColorStop(1, "#727cb2");
  ctx.fillStyle = waterG;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  // Soft moon reflection shimmer on water
  const moonRefG = ctx.createLinearGradient(moonX, horizonY, moonX, h);
  moonRefG.addColorStop(0, "rgba(255, 244, 224, 0.34)");
  moonRefG.addColorStop(1, "rgba(255, 244, 224, 0)");
  ctx.fillStyle = moonRefG;
  ctx.beginPath();
  ctx.moveTo(moonX - 18 * sc, horizonY);
  ctx.lineTo(moonX + 18 * sc, horizonY);
  ctx.lineTo(moonX + 44 * sc, h);
  ctx.lineTo(moonX - 44 * sc, h);
  ctx.closePath();
  ctx.fill();

  // 6. Traditional Chinese Garden Pavilion (left shoreline)
  const pavX = w * 0.19;
  const pavY = horizonY + 8 * sc;
  // Stone garden terrace
  ctx.fillStyle = "#5f5a88";
  ctx.beginPath();
  ctx.ellipse(pavX, pavY + 12 * sc, 72 * sc, 16 * sc, 0, 0, TAU);
  ctx.fill();

  // Pavilion wooden pillars & warm glowing interior
  ctx.fillStyle = "#7a3b4c";
  ctx.fillRect(pavX - 30 * sc, pavY - 26 * sc, 60 * sc, 28 * sc);
  ctx.fillStyle = "rgba(255, 214, 152, 0.78)";
  ctx.fillRect(pavX - 18 * sc, pavY - 22 * sc, 36 * sc, 18 * sc);

  // Double-tiered traditional upturned eaves
  drawCurvedRoof(ctx, pavX, pavY - 26 * sc, 42 * sc, 16 * sc, "#514878", "#f4cad8");
  drawCurvedRoof(ctx, pavX, pavY - 40 * sc, 30 * sc, 14 * sc, "#473e6c", "#ffe0eb");

  // 7. Graceful Arched Moon Bridge (center-right)
  const brX = w * 0.62;
  const brY = horizonY + 18 * sc;
  const brSpan = 88 * sc;

  // Bridge stone arch & reflection
  ctx.strokeStyle = "#e8dce8";
  ctx.lineWidth = 7 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(brX - brSpan, brY + 6 * sc);
  ctx.quadraticCurveTo(brX, brY - 40 * sc, brX + brSpan, brY + 6 * sc);
  ctx.stroke();

  // Bridge railing curve
  ctx.strokeStyle = "#b98a9e";
  ctx.lineWidth = 2.2 * sc;
  ctx.beginPath();
  ctx.moveTo(brX - brSpan, brY - 2 * sc);
  ctx.quadraticCurveTo(brX, brY - 48 * sc, brX + brSpan, brY - 2 * sc);
  ctx.stroke();

  // Bridge arch reflection in water
  ctx.strokeStyle = "rgba(232, 220, 236, 0.25)";
  ctx.lineWidth = 5 * sc;
  ctx.beginPath();
  ctx.moveTo(brX - brSpan * 0.92, brY + 12 * sc);
  ctx.quadraticCurveTo(brX, brY + 48 * sc, brX + brSpan * 0.92, brY + 12 * sc);
  ctx.stroke();

  // 8. Garden Blossom Boughs & Lotus Lily Pads
  ctx.save();
  ctx.strokeStyle = "#5b486c";
  ctx.lineWidth = 3 * sc;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.34);
  ctx.quadraticCurveTo(w * 0.08, h * 0.36, w * 0.14, h * 0.42);
  ctx.stroke();
  for (const [bx, by, r] of [
    [0.03, 0.34, 8], [0.06, 0.36, 10], [0.09, 0.35, 7], [0.12, 0.39, 9], [0.14, 0.42, 7]
  ]) {
    ctx.fillStyle = "rgba(255, 214, 230, 0.85)";
    ctx.beginPath();
    ctx.arc(bx * w, by * h, r * sc, 0, TAU);
    ctx.fill();
  }

  // Soft lotus lily pads on foreground water
  for (const [lx, ly, lr] of [[0.28, 0.86, 18], [0.35, 0.90, 14], [0.78, 0.85, 16], [0.85, 0.89, 13]]) {
    ctx.fillStyle = "rgba(118, 162, 136, 0.65)";
    ctx.beginPath();
    ctx.ellipse(lx * w, ly * h, lr * sc, lr * 0.42 * sc, 0, 0.2, TAU - 0.2);
    ctx.fill();
  }
  ctx.restore();

  return { ...off, sc, horizonY, pavX, pavY, brX, brY, brSpan };
}

// ============================================================================
// CONTROLLER
// ============================================================================
export function createChinaPostcard({ canvas, onMessage }) {
  let raf = 0;
  let running = false;
  let cache = null;

  const skyLanterns = [];
  const cityLights = [];
  const blossoms = [];
  const ripples = [];

  function seedDynamic(w, h) {
    const rand = mulberry32(2026);
    skyLanterns.length = 0;
    for (let i = 0; i < 6; i++) {
      skyLanterns.push({
        x: w * (0.18 + rand() * 0.68),
        y: h * (0.14 + rand() * 0.38),
        speed: 0.16 + rand() * 0.18,
        scale: 0.55 + rand() * 0.45,
        phase: rand() * TAU
      });
    }

    cityLights.length = 0;
    for (let i = 0; i < 42; i++) {
      cityLights.push({
        x: w * (0.24 + rand() * 0.52),
        y: h * 0.62 - (3 + rand() * 24),
        phase: rand() * TAU,
        col: i % 3 === 0 ? "#ffe5a8" : i % 3 === 1 ? "#ffd0e0" : "#cde6ff"
      });
    }

    blossoms.length = 0;
    for (let i = 0; i < 14; i++) {
      blossoms.push({
        x: rand() * w,
        y: rand() * h * 0.85,
        r: 2.4 + rand() * 2.4,
        phase: rand() * TAU,
        speed: 0.25 + rand() * 0.25
      });
    }
  }

  function sizeOf() {
    const cw = canvas.clientWidth || 720;
    const ch = canvas.clientHeight || 420;
    return [Math.max(240, Math.round(cw)), Math.max(220, Math.round(ch))];
  }

  function frame(time) {
    if (!running) return;
    const [w, h] = sizeOf();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (!cache || cache.w !== w || cache.h !== h || cache.dpr !== dpr) {
      cache = bakeChinaBackdrop(w, h);
      seedDynamic(w, h);
    }

    const ctx = fitCanvas(canvas, w, h);
    const { sc, horizonY, pavX, pavY, brX, brY } = cache;

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(cache.canvas, 0, 0, w, h);

    // 1. Twinkling night-time city lights & water reflections
    for (let i = 0; i < cityLights.length; i++) {
      const cl = cityLights[i];
      const twinkle = 0.45 + 0.55 * Math.sin(time * 0.0025 + cl.phase);
      ctx.fillStyle = cl.col;
      ctx.globalAlpha = twinkle * 0.85;
      ctx.fillRect(cl.x, cl.y, 1.8 * sc, 1.8 * sc);
      // Soft water shimmer below horizon
      ctx.globalAlpha = twinkle * 0.24;
      ctx.fillRect(cl.x, horizonY + (horizonY - cl.y) * 0.7, 1.5 * sc, 2.5 * sc);
    }
    ctx.globalAlpha = 1;

    // 2. Gently swaying red lanterns on pavilion eaves & moon bridge
    const sway1 = Math.sin(time * 0.0018) * 0.08;
    const sway2 = Math.sin(time * 0.0018 + 1.1) * 0.08;
    drawRedLantern(ctx, pavX - 36 * sc, pavY - 24 * sc, sc * 0.85, sway1);
    drawRedLantern(ctx, pavX + 36 * sc, pavY - 24 * sc, sc * 0.85, sway2);
    drawRedLantern(ctx, brX - 46 * sc, brY - 24 * sc, sc * 0.72, sway2);
    drawRedLantern(ctx, brX + 46 * sc, brY - 24 * sc, sc * 0.72, sway1);

    // 3. Floating sky lanterns (ambient + user-released)
    for (let i = 0; i < skyLanterns.length; i++) {
      const sl = skyLanterns[i];
      sl.y -= sl.speed;
      if (sl.y < -30) {
        sl.y = horizonY - 12;
        sl.x = w * (0.16 + ((i * 0.19) % 0.7));
      }
      const lx = sl.x + Math.sin(time * 0.001 + sl.phase) * 10;
      drawRedLantern(ctx, lx, sl.y, sc * sl.scale * 0.75, Math.sin(time * 0.0014 + sl.phase) * 0.05, 0.88);
    }

    // 4. Drifting blossom petals
    ctx.save();
    for (let i = 0; i < blossoms.length; i++) {
      const b = blossoms[i];
      const bx = (b.x + time * 0.012 * b.speed) % w;
      const by = (b.y + Math.sin(time * 0.001 + b.phase) * 14 + time * 0.006 * b.speed) % h;
      ctx.fillStyle = "rgba(255, 224, 238, 0.65)";
      ctx.beginPath();
      ctx.ellipse(bx, by, b.r * sc, b.r * 0.55 * sc, time * 0.001 + b.phase, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // 5. Interactive water ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.age += 0.02;
      if (rp.age >= 1) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = "rgba(255, 238, 228, 0.75)";
      ctx.globalAlpha = 1 - rp.age;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, (8 + rp.age * 32) * sc, (3 + rp.age * 10) * sc, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    raf = requestAnimationFrame(frame);
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (!running) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (y > rect.height * 0.62) {
      ripples.push({ x, y, age: 0 });
    } else {
      skyLanterns.push({
        x,
        y,
        speed: 0.24,
        scale: 0.82,
        phase: Math.random() * TAU
      });
      if (skyLanterns.length > 14) skyLanterns.shift();
    }
    if (onMessage) {
      onMessage("A lantern floats into the night sky — carrying a wish for your dream trip.");
    }
  });

  return {
    start() {
      running = true;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    }
  };
}
