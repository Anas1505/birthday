/**
 * Premium Canvas 2D visual centrepieces for Malika's birthday table:
 * 1. Multi-layered fudge chocolate cake with glossy ganache, drips, curls & dynamic candle lighting
 * 2. Crystal dessert glass with distinct creamy Vanilla & golden Butterscotch ice cream scoops
 * 3. Plush baby-yellow teddy bear with fur-tuft silhouette, paw pads, embroidered eyes & pink satin bow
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

function mix(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(t, 0, 1);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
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

function fillEllipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function shadeEllipse(ctx, x, y, rx, ry, c0, c1, fx = -0.25, fy = -0.35) {
  const g = ctx.createRadialGradient(x + rx * fx, y + ry * fy, rx * 0.08, x, y, Math.max(rx, ry));
  g.addColorStop(0, c0);
  g.addColorStop(1, c1);
  fillEllipse(ctx, x, y, rx, ry, g);
}

// ============================================================================
// 1. PREMIUM FUDGE CHOCOLATE CAKE
// ============================================================================
function drawCakeStand(ctx, cx, plateY, baseY, rx) {
  ctx.save();
  // Soft table shadow
  fillEllipse(ctx, cx, baseY + 14, rx * 1.16, 12, "rgba(72, 54, 92, 0.18)");
  fillEllipse(ctx, cx, baseY + 12, rx * 0.72, 7, "rgba(72, 54, 92, 0.22)");

  // Pedestal foot
  const footGrad = ctx.createLinearGradient(cx - rx * 0.56, baseY, cx + rx * 0.56, baseY);
  footGrad.addColorStop(0, "#cbb9c4");
  footGrad.addColorStop(0.35, "#fff8f6");
  footGrad.addColorStop(0.7, "#eadce2");
  footGrad.addColorStop(1, "#b4a0ae");
  fillEllipse(ctx, cx, baseY, rx * 0.54, 11, footGrad);
  fillEllipse(ctx, cx, baseY - 3, rx * 0.44, 7, "#faf4f6");

  // Sculpted stem
  const stemGrad = ctx.createLinearGradient(cx - 18, plateY, cx + 18, baseY);
  stemGrad.addColorStop(0, "#cbb9c4");
  stemGrad.addColorStop(0.42, "#fff9f8");
  stemGrad.addColorStop(0.75, "#e6d8df");
  stemGrad.addColorStop(1, "#b4a0ae");
  ctx.fillStyle = stemGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 12, plateY + 12);
  ctx.quadraticCurveTo(cx - 8, mix(plateY, baseY, 0.52), cx - 20, baseY - 4);
  ctx.lineTo(cx + 20, baseY - 4);
  ctx.quadraticCurveTo(cx + 8, mix(plateY, baseY, 0.52), cx + 12, plateY + 12);
  ctx.closePath();
  ctx.fill();

  // Champagne-porcelain plate
  const rimGrad = ctx.createLinearGradient(cx - rx * 1.12, plateY, cx + rx * 1.12, plateY);
  rimGrad.addColorStop(0, "#c8b5c0");
  rimGrad.addColorStop(0.32, "#fcf6f8");
  rimGrad.addColorStop(0.62, "#f0e2e8");
  rimGrad.addColorStop(1, "#b7a2b0");
  fillEllipse(ctx, cx, plateY + 8, rx * 1.12, 18, rimGrad);
  fillEllipse(ctx, cx, plateY + 2, rx * 1.07, 15, "#f7eff2");
  fillEllipse(ctx, cx, plateY - 1, rx * 0.96, 12, "#fffcfb");

  // Delicate champagne beaded rim highlights
  ctx.fillStyle = "rgba(255, 252, 248, 0.72)";
  for (let i = 0; i < 24; i++) {
    const ang = mix(0.15, Math.PI - 0.15, i / 23);
    const bx = cx + Math.cos(ang) * rx * 1.06;
    const by = plateY + 4 + Math.sin(ang) * 14.5;
    ctx.beginPath();
    ctx.arc(bx, by, 1.8, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawChocolateCurl(ctx, x, y, s, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);

  // Soft shadow on ganache
  fillEllipse(ctx, 1.5, 3.5, 11, 4.5, "rgba(18, 6, 3, 0.35)");

  // Shaded underside spiral
  ctx.beginPath();
  ctx.moveTo(-12, 3);
  ctx.bezierCurveTo(-10, -8, 6, -10, 12, -1);
  ctx.bezierCurveTo(10, 6, -2, 8, -7, 2);
  ctx.closePath();
  const g = ctx.createLinearGradient(-10, -8, 12, 6);
  g.addColorStop(0, "#7c4328");
  g.addColorStop(0.45, "#462011");
  g.addColorStop(1, "#240e07");
  ctx.fillStyle = g;
  ctx.fill();

  // Inner chocolate ribbon curl
  ctx.strokeStyle = "rgba(224, 162, 116, 0.78)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.bezierCurveTo(-8, -7, 6, -8, 11, -1);
  ctx.stroke();

  ctx.strokeStyle = "rgba(154, 92, 58, 0.55)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-6, 2);
  ctx.bezierCurveTo(-2, -3, 5, -3, 8, 1);
  ctx.stroke();
  ctx.restore();
}

function bakeCakeStatic(w, h) {
  const off = makeOffscreen(w, h);
  const ctx = off.ctx;
  const cx = w * 0.5;
  const vs = clamp(h / 285, 0.72, 1.12);
  const plateY = h * 0.75;
  const baseY = h * 0.91;
  const rx = Math.min(w * 0.34, 126, h * 0.45);

  drawCakeStand(ctx, cx, plateY, baseY, rx);

  // Soft shadow cast by cake onto porcelain plate
  fillEllipse(ctx, cx, plateY - 1, rx * 0.95, 13 * vs, "rgba(42, 16, 10, 0.25)");

  const rand = mulberry32(4201);
  const sH = Math.round(25 * vs);
  const fH = Math.round(10 * vs);
  const lRy = 15 * vs;
  const fRy = 13 * vs;
  const layers = [
    { y: plateY - 4 * vs, rx: rx * 0.91, ry: lRy, h: sH, type: "sponge" },
    { y: plateY - (4 * vs + sH), rx: rx * 0.92, ry: fRy, h: fH, type: "fudge" },
    { y: plateY - (4 * vs + sH + fH), rx: rx * 0.90, ry: lRy, h: sH - 1, type: "sponge" },
    { y: plateY - (4 * vs + 2 * sH + fH - 1), rx: rx * 0.91, ry: fRy, h: fH, type: "fudge" },
    { y: plateY - (4 * vs + 2 * sH + 2 * fH - 1), rx: rx * 0.89, ry: lRy, h: sH - 1, type: "sponge" }
  ];

  for (const L of layers) {
    ctx.beginPath();
    ctx.moveTo(cx - L.rx, L.y);
    ctx.lineTo(cx - L.rx, L.y - L.h);
    ctx.ellipse(cx, L.y - L.h, L.rx, L.ry, 0, Math.PI, 0, true);
    ctx.lineTo(cx + L.rx, L.y);
    ctx.ellipse(cx, L.y, L.rx, L.ry, 0, 0, Math.PI, false);
    ctx.closePath();

    if (L.type === "fudge") {
      const fg = ctx.createLinearGradient(cx - L.rx, L.y, cx + L.rx, L.y);
      fg.addColorStop(0, "#1d0b06");
      fg.addColorStop(0.28, "#4b2214");
      fg.addColorStop(0.55, "#36160c");
      fg.addColorStop(1, "#180804");
      ctx.fillStyle = fg;
      ctx.fill();

      // Glossy sheen across the fudge seam
      ctx.strokeStyle = "rgba(185, 118, 82, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, L.y - L.h * 0.45, L.rx * 0.85, L.ry * 0.85, 0, 0.25, Math.PI - 0.25);
      ctx.stroke();
    } else {
      const sg = ctx.createLinearGradient(cx - L.rx, L.y, cx + L.rx, L.y);
      sg.addColorStop(0, "#3a1b10");
      sg.addColorStop(0.26, "#6b3b26");
      sg.addColorStop(0.46, "#7b462e");
      sg.addColorStop(0.74, "#562c1c");
      sg.addColorStop(1, "#2d130b");
      ctx.fillStyle = sg;
      ctx.fill();

      // Rich baked sponge crumb texture (static!)
      ctx.save();
      ctx.clip();
      // Ambient occlusion shadow band right under the layer above
      const ao = ctx.createLinearGradient(0, L.y - L.h, 0, L.y - L.h + 10 * vs);
      ao.addColorStop(0, "rgba(18, 6, 3, 0.42)");
      ao.addColorStop(1, "rgba(18, 6, 3, 0)");
      ctx.fillStyle = ao;
      ctx.fillRect(cx - L.rx - 2, L.y - L.h, L.rx * 2 + 4, 10 * vs);

      for (let i = 0; i < 120; i++) {
        const px = cx + (rand() * 2 - 1) * L.rx * 0.94;
        const py = L.y - L.h + rand() * (L.h + L.ry * 0.9);
        const isDark = rand() > 0.38;
        ctx.fillStyle = isDark ? "rgba(24, 9, 5, 0.34)" : "rgba(188, 124, 86, 0.22)";
        ctx.beginPath();
        ctx.ellipse(px, py, 0.6 + rand() * 1.4, 0.5 + rand() * 1.0, rand() * TAU, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Glossy dark chocolate ganache cap
  const topY = plateY - (4 * vs + 3 * sH + 2 * fH);
  const topRx = rx * 0.90;
  const topRy = 15.5 * vs;

  // Thick ganache lip
  ctx.beginPath();
  ctx.moveTo(cx - topRx, topY + 6);
  ctx.lineTo(cx - topRx, topY);
  ctx.ellipse(cx, topY, topRx, topRy, 0, Math.PI, 0, true);
  ctx.lineTo(cx + topRx, topY + 6);
  ctx.ellipse(cx, topY + 6, topRx, topRy, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = "#2b120a";
  ctx.fill();

  shadeEllipse(ctx, cx, topY, topRx, topRy, "#5e2f1b", "#1e0b06", -0.24, -0.35);

  // Mirror ganache specular highlight + soft window sheen
  const mirror = ctx.createRadialGradient(cx - topRx * 0.28, topY - 4, 2, cx - topRx * 0.15, topY - 1, topRx * 0.65);
  mirror.addColorStop(0, "rgba(255, 228, 204, 0.52)");
  mirror.addColorStop(0.35, "rgba(240, 175, 130, 0.18)");
  mirror.addColorStop(1, "rgba(40, 15, 8, 0)");
  fillEllipse(ctx, cx, topY, topRx * 0.94, topRy * 0.88, mirror);

  ctx.strokeStyle = "rgba(255, 232, 212, 0.36)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(cx, topY, topRx * 0.82, topRy * 0.72, 0, Math.PI * 1.12, Math.PI * 1.65);
  ctx.stroke();

  // Sculpted natural chocolate drips around the rim
  const dripSpecs = [
    { t: 0.08, len: 24, w: 6.0 },
    { t: 0.21, len: 42, w: 7.5 },
    { t: 0.34, len: 19, w: 5.5 },
    { t: 0.48, len: 52, w: 8.2 },
    { t: 0.61, len: 28, w: 6.5 },
    { t: 0.74, len: 46, w: 7.6 },
    { t: 0.86, len: 22, w: 5.8 },
    { t: 0.95, len: 31, w: 6.2 }
  ];
  for (const d of dripSpecs) {
    const ang = mix(Math.PI * 0.94, Math.PI * 0.06, d.t);
    const dx = cx + Math.cos(ang) * topRx * 0.965;
    const dy = topY + 4 + Math.sin(ang) * topRy * 0.92;
    const len = d.len;
    const hw = d.w * 0.5;

    ctx.beginPath();
    ctx.moveTo(dx - hw * 1.15, dy - 2);
    ctx.bezierCurveTo(dx - hw * 0.7, dy + len * 0.4, dx - hw * 0.85, dy + len * 0.82, dx, dy + len);
    ctx.bezierCurveTo(dx + hw * 0.85, dy + len * 0.82, dx + hw * 0.7, dy + len * 0.4, dx + hw * 1.15, dy - 2);
    ctx.closePath();

    const dg = ctx.createLinearGradient(dx - hw, dy, dx + hw, dy + len);
    dg.addColorStop(0, "#4c2313");
    dg.addColorStop(0.55, "#2b1109");
    dg.addColorStop(1, "#180804");
    ctx.fillStyle = dg;
    ctx.fill();

    // Glossy droplet sheen on drip tip
    fillEllipse(ctx, dx - hw * 0.22, dy + len * 0.82, hw * 0.28, len * 0.09, "rgba(255, 212, 180, 0.38)");
  }

  // Chocolate curls & delicate champagne gold-leaf flecks on top
  const curls = [
    [-0.52, -0.2, 0.95, -0.4],
    [-0.28, -0.45, 0.85, 0.5],
    [0.05, 0.35, 1.05, -0.2],
    [0.32, -0.35, 0.9, 0.7],
    [0.54, 0.12, 0.8, -0.6],
    [-0.12, 0.48, 0.78, 0.3],
    [0.18, 0.44, 0.82, -0.45]
  ];
  for (const [fx, fy, sc, rot] of curls) {
    drawChocolateCurl(ctx, cx + fx * topRx, topY + fy * topRy * 0.65 - 2, sc, rot);
  }

  // Champagne shimmer flecks
  ctx.fillStyle = "rgba(246, 224, 172, 0.78)";
  for (let i = 0; i < 14; i++) {
    const a = rand() * TAU;
    const r = Math.sqrt(rand()) * 0.72;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * topRx * r, topY + Math.sin(a) * topRy * r, 0.7 + rand() * 0.9, 0, TAU);
    ctx.fill();
  }

  // 5 Elegant birthday candles
  const candlePositions = [-40, -20, 0, 20, 40];
  const candleColors = [
    ["#f6d6e6", "#d89bb8"],
    ["#fffbf6", "#dfd1ca"],
    ["#d4e8f7", "#97bddf"],
    ["#dfd1f4", "#ab96d4"],
    ["#f6d6e6", "#d89bb8"]
  ];
  candlePositions.forEach((ox, i) => {
    const x = cx + ox * (rx / 118);
    const y = topY - 2 + (Math.abs(ox) < 10 ? 2 : 0);
    const cw = 5.2;
    const ch = Math.round(25 * vs);
    const wickH = Math.round(5 * vs);
    const [cLight, cDark] = candleColors[i];

    // Candle shadow on ganache
    fillEllipse(ctx, x, y + 1, 5, 2, "rgba(20, 6, 4, 0.45)");

    const cg = ctx.createLinearGradient(x - cw * 0.5, y, x + cw * 0.5, y);
    cg.addColorStop(0, cDark);
    cg.addColorStop(0.38, cLight);
    cg.addColorStop(1, cDark);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.roundRect(x - cw * 0.5, y - ch, cw, ch, 2);
    ctx.fill();

    // Soft spiral stripe & wax drop
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - cw * 0.35, y - ch * 0.75);
    ctx.lineTo(x + cw * 0.35, y - ch * 0.55);
    ctx.moveTo(x - cw * 0.35, y - ch * 0.42);
    ctx.lineTo(x + cw * 0.35, y - ch * 0.22);
    ctx.stroke();

    // Wick
    ctx.strokeStyle = "#3a2820";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y - ch);
    ctx.lineTo(x, y - ch - wickH);
    ctx.stroke();
  });

  return { ...off, cx, topY, topRx, topRy, rx, candlePositions, candleOffset: Math.round(25 * vs) + Math.round(5 * vs), vs };
}

function drawCandleFlame(ctx, x, y, time, idx, vs = 1, blowAge = -1) {
  const isBlowing = blowAge >= 0 && blowAge < 1;
  const flick =
    0.85 +
    0.11 * Math.sin(time * 0.011 + idx * 2.1) +
    0.06 * Math.sin(time * 0.023 + idx * 3.7);
  const gustTilt = isBlowing ? blowAge * (9 + idx * 1.2) : 0;
  const blowScale = isBlowing ? Math.max(0, 1 - blowAge) : 1;
  if (blowScale <= 0.02) return;

  const sway = Math.sin(time * 0.008 + idx * 1.7) * 1.4 + gustTilt;
  const h = 14.5 * vs * flick * blowScale;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = blowScale;

  const halo = ctx.createRadialGradient(x + sway * 0.4, y - h * 0.45, 1, x, y - h * 0.45, h * 1.75);
  halo.addColorStop(0, "rgba(255, 226, 152, 0.88)");
  halo.addColorStop(0.45, "rgba(255, 154, 72, 0.38)");
  halo.addColorStop(1, "rgba(255, 90, 40, 0)");
  fillEllipse(ctx, x + sway * 0.3, y - h * 0.42, 10 * flick * blowScale, h * 0.9, halo);

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 4.8 * flick * blowScale, y - h * 0.32, x - 3.2 * blowScale + sway * 0.5, y - h * 0.76, x + sway, y - h);
  ctx.bezierCurveTo(x + 3.2 * blowScale + sway * 0.5, y - h * 0.76, x + 4.8 * flick * blowScale, y - h * 0.32, x, y);
  const fg = ctx.createLinearGradient(x, y, x + sway, y - h);
  fg.addColorStop(0, "#fff8d6");
  fg.addColorStop(0.35, "#ffd46a");
  fg.addColorStop(0.75, "#ff8b38");
  fg.addColorStop(1, "rgba(255, 90, 30, 0.15)");
  ctx.fillStyle = fg;
  ctx.fill();
  ctx.restore();
}

function drawCake(ctx, w, h, time, appear, lit, blowAge, smokeAge, cache) {
  ctx.clearRect(0, 0, w, h);
  const e = easeOutCubic(appear);
  if (e <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = e;
  const floatY = Math.sin(time * 0.0014) * 2.5 * e;
  ctx.translate(0, (1 - e) * 22 + floatY);

  // Soft warm ambient glow when candles are lit or mid-blowout
  const { cx, topY, topRx, topRy, rx, candlePositions } = cache;
  const lightAmt = lit ? 1 : blowAge >= 0 && blowAge < 1 ? 1 - blowAge : 0;
  if (lightAmt > 0.01) {
    const pulse = (0.88 + 0.12 * Math.sin(time * 0.004)) * lightAmt;
    const glow = ctx.createRadialGradient(cx, topY - 26, 8, cx, topY - 12, w * 0.46);
    glow.addColorStop(0, `rgba(255, 224, 170, ${0.36 * pulse})`);
    glow.addColorStop(0.55, `rgba(255, 198, 150, ${0.14 * pulse})`);
    glow.addColorStop(1, "rgba(255, 210, 160, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.drawImage(cache.canvas, 0, 0, w, h);

  // Dynamic candlelight wash on ganache top
  if (lightAmt > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = lightAmt;
    const wash = ctx.createRadialGradient(
      cx + Math.sin(time * 0.005) * 3,
      topY - 4,
      4,
      cx,
      topY,
      topRx
    );
    wash.addColorStop(0, "rgba(255, 200, 120, 0.24)");
    wash.addColorStop(1, "rgba(255, 160, 90, 0)");
    fillEllipse(ctx, cx, topY, topRx * 0.92, topRy * 0.85, wash);
    ctx.restore();
  }

  // Flames, candle-blowing gust tilt, or curling smoke wisps
  const { candleOffset, vs } = cache;
  candlePositions.forEach((ox, i) => {
    const x = cx + ox * (rx / 118);
    const y = topY - 2 + (Math.abs(ox) < 10 ? 2 : 0) - candleOffset;
    if (lit) {
      drawCandleFlame(ctx, x, y, time, i, vs, -1);
    } else if (blowAge >= 0 && blowAge < 1) {
      drawCandleFlame(ctx, x, y, time, i, vs, blowAge);
    } else if (smokeAge >= 0 && smokeAge < 1) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 250, 248, ${(1 - smokeAge) * 0.48})`;
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y);
      const lift = smokeAge * 28;
      ctx.bezierCurveTo(
        x - 4 + Math.sin(smokeAge * 8 + i) * 4.5,
        y - lift * 0.4,
        x + 5 - Math.sin(smokeAge * 7 + i) * 4.5,
        y - lift * 0.75,
        x + 4 + Math.sin(i * 2 + smokeAge * 5) * 6,
        y - lift
      );
      ctx.stroke();
      ctx.restore();
    }
  });

  ctx.restore();
}

// ============================================================================
// 2. BUTTERSCOTCH & VANILLA ICE CREAM
// ============================================================================
function drawScoopShape(ctx, cx, cy, rx, ry, seed) {
  const rand = mulberry32(seed);
  ctx.beginPath();
  // Smooth dome top + natural fluted frozen skirt at bottom
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * TAU;
    const isBottom = Math.sin(ang) > 0.15;
    const ridge = isBottom ? 1 + 0.08 * Math.sin(ang * 9 + seed) : 1 + (rand() - 0.5) * 0.03;
    const px = cx + Math.cos(ang) * rx * ridge;
    const py = cy + Math.sin(ang) * ry * (isBottom ? 0.92 : 1.03) * ridge;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function bakeIceCreamStatic(w, h) {
  const off = makeOffscreen(w, h);
  const ctx = off.ctx;
  const cx = w * 0.5;
  const sc = clamp(Math.min(w, h) / 340, 0.75, 1.15);
  const bowlY = h * 0.67;
  const baseY = h * 0.89;

  // Soft table shadow
  fillEllipse(ctx, cx, baseY + 10, 62 * sc, 9 * sc, "rgba(72, 54, 92, 0.16)");

  // Crystal parfait glass foot & stem
  const footG = ctx.createLinearGradient(cx - 42 * sc, baseY, cx + 42 * sc, baseY);
  footG.addColorStop(0, "rgba(220, 232, 248, 0.45)");
  footG.addColorStop(0.5, "rgba(255, 255, 255, 0.82)");
  footG.addColorStop(1, "rgba(210, 224, 244, 0.42)");
  fillEllipse(ctx, cx, baseY, 42 * sc, 9 * sc, footG);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.fillStyle = "rgba(244, 248, 255, 0.52)";
  ctx.beginPath();
  ctx.moveTo(cx - 9 * sc, bowlY + 42 * sc);
  ctx.lineTo(cx + 9 * sc, bowlY + 42 * sc);
  ctx.lineTo(cx + 15 * sc, baseY - 2 * sc);
  ctx.lineTo(cx - 15 * sc, baseY - 2 * sc);
  ctx.closePath();
  ctx.fill();

  // Glass bowl back rim
  ctx.beginPath();
  ctx.ellipse(cx, bowlY - 6 * sc, 64 * sc, 15 * sc, 0, Math.PI, TAU);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Golden caramel pool inside glass bottom
  fillEllipse(ctx, cx, bowlY + 26 * sc, 36 * sc, 13 * sc, "rgba(196, 114, 30, 0.45)");

  // --- VANILLA SCOOP (left/lower) ---
  const vx = cx - 22 * sc;
  const vy = bowlY - 24 * sc;
  const vrx = 42 * sc;
  const vry = 36 * sc;

  drawScoopShape(ctx, vx, vy, vrx, vry, 11);
  const vg = ctx.createRadialGradient(vx - vrx * 0.28, vy - vry * 0.34, 4, vx, vy, vrx * 1.15);
  vg.addColorStop(0, "#ffffff");
  vg.addColorStop(0.42, "#fcf4e4");
  vg.addColorStop(0.82, "#ebd9bc");
  vg.addColorStop(1, "#d8c2a0");
  ctx.fillStyle = vg;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Creamy highlight sheen & sculpted frozen scoop ridge highlights
  fillEllipse(ctx, vx - vrx * 0.24, vy - vry * 0.36, vrx * 0.42, vry * 0.24, "rgba(255, 255, 255, 0.58)");
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.62)";
    ctx.lineWidth = 2.4 * sc;
    ctx.beginPath();
    ctx.arc(vx + i * 11 * sc, vy + 18 * sc, 10 * sc, Math.PI * 1.05, Math.PI * 1.9);
    ctx.stroke();
  }
  // Real vanilla bean flecks
  const vr = mulberry32(901);
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = `rgba(68, 42, 22, ${0.28 + vr() * 0.45})`;
    ctx.beginPath();
    ctx.ellipse(
      vx + (vr() - 0.5) * vrx * 1.5,
      vy + (vr() - 0.5) * vry * 1.4,
      0.65 * sc,
      1.35 * sc,
      vr() * TAU,
      0,
      TAU
    );
    ctx.fill();
  }
  ctx.restore();

  // --- BUTTERSCOTCH SCOOP (right/upper, overlapping gently) ---
  const bx = cx + 22 * sc;
  const by = bowlY - 40 * sc;
  const brx = 41 * sc;
  const bry = 35 * sc;

  // Soft cast shadow onto vanilla scoop
  fillEllipse(ctx, bx - 14 * sc, by + 16 * sc, 30 * sc, 20 * sc, "rgba(140, 82, 26, 0.18)");

  drawScoopShape(ctx, bx, by, brx, bry, 29);
  const bg = ctx.createRadialGradient(bx - brx * 0.28, by - bry * 0.34, 4, bx, by, brx * 1.15);
  bg.addColorStop(0, "#ffecb8");
  bg.addColorStop(0.38, "#f0b95e");
  bg.addColorStop(0.78, "#d4862c");
  bg.addColorStop(1, "#a85c14");
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Glossy pooled caramel crown & butterscotch swirls inside scoop
  fillEllipse(ctx, bx - brx * 0.12, by - bry * 0.42, brx * 0.48, bry * 0.24, "rgba(255, 232, 168, 0.42)");
  ctx.strokeStyle = "rgba(152, 72, 14, 0.62)";
  ctx.lineWidth = 3.2 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 28 * sc, by + 6 * sc);
  ctx.bezierCurveTo(bx - 8 * sc, by - 22 * sc, bx + 10 * sc, by + 18 * sc, bx + 32 * sc, by - 8 * sc);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 228, 160, 0.72)";
  ctx.lineWidth = 2.0 * sc;
  ctx.beginPath();
  ctx.moveTo(bx - 22 * sc, by + 14 * sc);
  ctx.bezierCurveTo(bx - 2 * sc, by - 12 * sc, bx + 14 * sc, by + 22 * sc, bx + 34 * sc, by + 2 * sc);
  ctx.stroke();

  // Crunchy butterscotch praline inclusions
  const pr = mulberry32(331);
  for (let i = 0; i < 24; i++) {
    const px = bx + (pr() - 0.5) * brx * 1.4;
    const py = by + (pr() - 0.5) * bry * 1.3;
    const isDark = pr() > 0.45;
    ctx.fillStyle = isDark ? "#7e3d0c" : "#f7cb72";
    ctx.beginPath();
    ctx.ellipse(px, py, (1.8 + pr() * 1.8) * sc, (1.2 + pr() * 1.4) * sc, pr() * TAU, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 245, 210, 0.55)";
    ctx.beginPath();
    ctx.arc(px - 0.6 * sc, py - 0.5 * sc, 0.6 * sc, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // Front crystal parfait glass bowl overlay
  ctx.beginPath();
  ctx.moveTo(cx - 64 * sc, bowlY - 6 * sc);
  ctx.bezierCurveTo(cx - 66 * sc, bowlY + 34 * sc, cx - 28 * sc, bowlY + 46 * sc, cx, bowlY + 46 * sc);
  ctx.bezierCurveTo(cx + 28 * sc, bowlY + 46 * sc, cx + 66 * sc, bowlY + 34 * sc, cx + 64 * sc, bowlY - 6 * sc);
  ctx.ellipse(cx, bowlY - 6 * sc, 64 * sc, 15 * sc, 0, 0, Math.PI);
  const glass = ctx.createLinearGradient(cx - 64 * sc, bowlY, cx + 64 * sc, bowlY + 46 * sc);
  glass.addColorStop(0, "rgba(255, 255, 255, 0.42)");
  glass.addColorStop(0.35, "rgba(220, 236, 250, 0.22)");
  glass.addColorStop(0.7, "rgba(255, 255, 255, 0.34)");
  glass.addColorStop(1, "rgba(210, 228, 248, 0.18)");
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Crisp glass highlight reflection arc + vertical crystal flutes
  ctx.strokeStyle = "rgba(255, 255, 255, 0.30)";
  ctx.lineWidth = 1.2 * sc;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 18 * sc, bowlY + 4 * sc);
    ctx.quadraticCurveTo(cx + i * 15 * sc, bowlY + 26 * sc, cx + i * 8 * sc, bowlY + 42 * sc);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 2.6 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 46 * sc, bowlY + 4 * sc);
  ctx.quadraticCurveTo(cx - 40 * sc, bowlY + 26 * sc, cx - 20 * sc, bowlY + 34 * sc);
  ctx.stroke();

  return { ...off, cx, bowlY, sc };
}

function drawIceCream(ctx, w, h, time, appear, hover, cache) {
  ctx.clearRect(0, 0, w, h);
  const e = easeOutCubic(appear);
  if (e <= 0.01) return;

  const { cx, bowlY, sc } = cache;
  const floatY = Math.sin(time * 0.0016 + 0.8) * 3.5 * e + (hover ? -5 : 0);

  ctx.save();
  ctx.globalAlpha = e;
  ctx.translate(0, (1 - e) * 20 + floatY);

  // Soft pastel aura behind glass
  const aura = ctx.createRadialGradient(cx, bowlY - 24 * sc, 6, cx, bowlY - 20 * sc, 96 * sc);
  aura.addColorStop(0, "rgba(255, 242, 210, 0.32)");
  aura.addColorStop(1, "rgba(255, 242, 210, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  ctx.drawImage(cache.canvas, 0, 0, w, h);

  // Animated slow glossy caramel drips hugging the scoop & glass rim
  const dripSlide = Math.sin(time * 0.0013) * 2.0 * sc;
  ctx.strokeStyle = "#b85d12";
  ctx.lineWidth = 2.6 * sc;
  ctx.lineCap = "round";
  ctx.globalAlpha = e * 0.85;
  ctx.beginPath();
  ctx.moveTo(cx + 34 * sc, bowlY - 46 * sc);
  ctx.bezierCurveTo(
    cx + 42 * sc,
    bowlY - 26 * sc,
    cx + 36 * sc,
    bowlY - 12 * sc + dripSlide,
    cx + 40 * sc,
    bowlY + 2 * sc + dripSlide
  );
  ctx.stroke();

  ctx.strokeStyle = "#e08e2e";
  ctx.lineWidth = 1.8 * sc;
  ctx.beginPath();
  ctx.moveTo(cx + 4 * sc, bowlY - 26 * sc);
  ctx.bezierCurveTo(
    cx + 2 * sc,
    bowlY - 14 * sc,
    cx + 6 * sc,
    bowlY - 4 * sc + dripSlide * 0.7,
    cx + 4 * sc,
    bowlY + 7 * sc + dripSlide * 0.7
  );
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// 3. BABY-YELLOW PLUSH TEDDY BEAR
// ============================================================================
function drawPlushPart(ctx, cx, cy, rx, ry, seed, baseLight, baseMid, baseDark) {
  const g = ctx.createRadialGradient(cx - rx * 0.28, cy - ry * 0.32, rx * 0.1, cx, cy, Math.max(rx, ry) * 1.1);
  g.addColorStop(0, baseLight);
  g.addColorStop(0.58, baseMid);
  g.addColorStop(1, baseDark);
  fillEllipse(ctx, cx, cy, rx, ry, g);

  const rand = mulberry32(seed);
  // Soft inner fur micro-tufts
  const innerN = Math.round((rx * ry) / 11);
  for (let i = 0; i < innerN; i++) {
    const a = rand() * TAU;
    const k = Math.sqrt(rand()) * 0.92;
    const x = cx + Math.cos(a) * rx * k;
    const y = cy + Math.sin(a) * ry * k;
    const dir = Math.atan2(y - cy, x - cx) + (rand() - 0.5) * 0.7;
    const len = 2.6 + rand() * 3.0;
    ctx.strokeStyle = rand() > 0.45 ? "rgba(255, 249, 214, 0.55)" : "rgba(222, 186, 86, 0.45)";
    ctx.lineWidth = 0.8 + rand() * 0.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(dir) * len, y + Math.sin(dir) * len);
    ctx.stroke();
  }

  // Soft velvety plush fringe around outer rim (downy & round-capped)
  const rimN = Math.round((rx + ry) * 1.6);
  ctx.lineCap = "round";
  for (let i = 0; i < rimN; i++) {
    const a = (i / rimN) * TAU + (rand() - 0.5) * 0.08;
    const x = cx + Math.cos(a) * rx * 0.96;
    const y = cy + Math.sin(a) * ry * 0.96;
    const puffR = (1.6 + rand() * 1.4);
    ctx.fillStyle = rand() > 0.4 ? "rgba(249, 229, 152, 0.72)" : "rgba(255, 242, 194, 0.72)";
    ctx.beginPath();
    ctx.arc(x, y, puffR, 0, TAU);
    ctx.fill();
  }
}

function drawPinkSatinBow(ctx, cx, cy, sc) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  // Ribbon collar band
  ctx.strokeStyle = "#eea8be";
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, -14, 24, 0.35, Math.PI - 0.35);
  ctx.stroke();

  // Flowing ribbon tails
  ctx.fillStyle = "#f2b2c6";
  ctx.beginPath();
  ctx.moveTo(-3, 8);
  ctx.quadraticCurveTo(-12, 22, -16, 30);
  ctx.lineTo(-8, 28);
  ctx.quadraticCurveTo(-5, 20, 0, 10);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(3, 8);
  ctx.quadraticCurveTo(12, 22, 16, 30);
  ctx.lineTo(8, 28);
  ctx.quadraticCurveTo(5, 20, 0, 10);
  ctx.fill();

  // Left & right satin bow loops
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(dir * 16, -8, dir * 26, 2, dir * 21, 13);
    ctx.bezierCurveTo(dir * 16, 20, dir * 6, 12, 0, 8);
    ctx.closePath();
    const bg = ctx.createLinearGradient(0, -4, dir * 22, 16);
    bg.addColorStop(0, "#ffdce7");
    bg.addColorStop(0.55, "#f3b0c6");
    bg.addColorStop(1, "#df8ea9");
    ctx.fillStyle = bg;
    ctx.fill();

    // Satin fold shadow
    ctx.strokeStyle = "rgba(182, 92, 122, 0.35)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(dir * 4, 7);
    ctx.quadraticCurveTo(dir * 13, 6, dir * 16, 8);
    ctx.stroke();
  }

  // Center satin knot
  shadeEllipse(ctx, 0, 7, 5.5, 4.8, "#ffe4ec", "#e293ad");
  ctx.restore();
}

function bakeTeddyBody(w, h) {
  const off = makeOffscreen(w, h);
  const ctx = off.ctx;
  const sc = clamp(Math.min(w, h) / 340, 0.75, 1.15);
  const cx = w * 0.5;
  const bodyY = h * 0.62;

  // Soft shadow underneath plush bear
  fillEllipse(ctx, cx, h * 0.87, 58 * sc, 10 * sc, "rgba(72, 54, 92, 0.14)");

  // Left arm (resting gently)
  ctx.save();
  ctx.translate(cx - 42 * sc, bodyY - 4 * sc);
  ctx.rotate(0.35);
  drawPlushPart(ctx, 0, 0, 16 * sc, 24 * sc, 101, "#fff0b6", "#f4dc84", "#ddb94e");
  ctx.restore();

  // Plump torso + soft cream tummy highlight
  drawPlushPart(ctx, cx, bodyY + 4 * sc, 45 * sc, 44 * sc, 202, "#fff0b8", "#f3db82", "#dbb648");
  fillEllipse(ctx, cx, bodyY + 6 * sc, 24 * sc, 24 * sc, "rgba(255, 248, 214, 0.52)");

  // Subtle stitched belly patch
  ctx.strokeStyle = "rgba(190, 150, 56, 0.28)";
  ctx.setLineDash([2.5, 3]);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(cx, bodyY - 12 * sc);
  ctx.lineTo(cx, bodyY + 26 * sc);
  ctx.stroke();
  ctx.setLineDash([]);

  // Sitting legs with cream plush paw pads
  for (const dir of [-1, 1]) {
    const lx = cx + dir * 28 * sc;
    const ly = bodyY + 34 * sc;
    drawPlushPart(ctx, lx, ly, 19 * sc, 16 * sc, 300 + dir * 13, "#fff1bc", "#f4dc84", "#dbb64a");
    fillEllipse(ctx, lx, ly + 1 * sc, 11 * sc, 9 * sc, "#fff6d8");
    // Tiny embroidered toe pads
    fillEllipse(ctx, lx - 4 * sc, ly - 5 * sc, 2.2 * sc, 2.4 * sc, "#f6d4dc");
    fillEllipse(ctx, lx, ly - 6.5 * sc, 2.3 * sc, 2.5 * sc, "#f6d4dc");
    fillEllipse(ctx, lx + 4 * sc, ly - 5 * sc, 2.2 * sc, 2.4 * sc, "#f6d4dc");
  }

  return { ...off, cx, bodyY, sc };
}

function drawTeddyHead(ctx, cx, headY, sc, blink, waveBoost, time) {
  ctx.save();
  const headTilt = Math.sin(time * 0.0014) * 0.045 + Math.sin(waveBoost * Math.PI * 2) * 0.09;
  ctx.translate(cx, headY + 18 * sc);
  ctx.rotate(headTilt);
  ctx.translate(-cx, -(headY + 18 * sc));

  // Rounded ears + soft cream inner-ear plush
  for (const dir of [-1, 1]) {
    const ex = cx + dir * 30 * sc;
    const ey = headY - 26 * sc;
    drawPlushPart(ctx, ex, ey, 14 * sc, 14 * sc, 410 + dir * 9, "#fff0b8", "#f3db82", "#dbb648");
    fillEllipse(ctx, ex + dir * 1 * sc, ey + 1.5 * sc, 7.2 * sc, 7.2 * sc, "#fff6d8");
  }

  // Rounded plush head
  drawPlushPart(ctx, cx, headY, 39 * sc, 35 * sc, 505, "#fff2be", "#f5df88", "#deb94d");

  // Rosy baby-pink cheeks
  fillEllipse(ctx, cx - 21 * sc, headY + 6 * sc, 7.5 * sc, 4.8 * sc, "rgba(244, 168, 192, 0.36)");
  fillEllipse(ctx, cx + 21 * sc, headY + 6 * sc, 7.5 * sc, 4.8 * sc, "rgba(244, 168, 192, 0.36)");

  // Soft cream muzzle
  shadeEllipse(ctx, cx, headY + 10 * sc, 15.5 * sc, 12 * sc, "#fffbee", "#f5e4b4");

  // Embroidered dark chocolate eyes + catchlights (or gentle blink)
  if (!blink) {
    for (const dir of [-1, 1]) {
      const ex = cx + dir * 13 * sc;
      const ey = headY - 3 * sc;
      fillEllipse(ctx, ex, ey, 3.6 * sc, 4.1 * sc, "#3b2822");
      fillEllipse(ctx, ex - 1.1 * sc, ey - 1.4 * sc, 1.3 * sc, 1.4 * sc, "#ffffff");
      fillEllipse(ctx, ex + 1.0 * sc, ey + 1.2 * sc, 0.6 * sc, 0.6 * sc, "rgba(255,255,255,0.65)");
    }
  } else {
    ctx.strokeStyle = "#48332c";
    ctx.lineWidth = 1.6 * sc;
    ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      const ex = cx + dir * 13 * sc;
      ctx.beginPath();
      ctx.moveTo(ex - 4 * sc, headY - 2 * sc);
      ctx.quadraticCurveTo(ex, headY + 1.5 * sc, ex + 4 * sc, headY - 2 * sc);
      ctx.stroke();
    }
  }

  // Soft stitched cocoa nose
  ctx.fillStyle = "#62382a";
  ctx.beginPath();
  ctx.moveTo(cx - 5 * sc, headY + 5 * sc);
  ctx.quadraticCurveTo(cx, headY + 2.5 * sc, cx + 5 * sc, headY + 5 * sc);
  ctx.quadraticCurveTo(cx + 3 * sc, headY + 10 * sc, cx, headY + 10.5 * sc);
  ctx.quadraticCurveTo(cx - 3 * sc, headY + 10 * sc, cx - 5 * sc, headY + 5 * sc);
  ctx.fill();
  fillEllipse(ctx, cx - 1.5 * sc, headY + 5.6 * sc, 1.5 * sc, 0.8 * sc, "rgba(255, 240, 232, 0.45)");

  // Sweet gentle smile
  ctx.strokeStyle = "#62382a";
  ctx.lineWidth = 1.3 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, headY + 10.5 * sc);
  ctx.lineTo(cx, headY + 13.5 * sc);
  ctx.moveTo(cx, headY + 13.5 * sc);
  ctx.quadraticCurveTo(cx - 4.5 * sc, headY + 16.5 * sc, cx - 8.5 * sc, headY + 14 * sc);
  ctx.moveTo(cx, headY + 13.5 * sc);
  ctx.quadraticCurveTo(cx + 4.5 * sc, headY + 16.5 * sc, cx + 8.5 * sc, headY + 14 * sc);
  ctx.stroke();

  ctx.restore();
}

function drawTeddy(ctx, w, h, time, appear, blink, waveBoost, bodyCache) {
  ctx.clearRect(0, 0, w, h);
  const e = easeOutBack(appear);
  if (e <= 0.01) return;

  const { cx, bodyY, sc } = bodyCache;
  const floatY = Math.sin(time * 0.0018 + 1.5) * 3.2 * clamp(appear, 0, 1);

  ctx.save();
  ctx.globalAlpha = clamp(appear, 0, 1);
  ctx.translate(0, (1 - clamp(appear, 0, 1)) * 18 + floatY);

  // Soft warm glow behind teddy
  const aura = ctx.createRadialGradient(cx, bodyY - 22 * sc, 8, cx, bodyY - 20 * sc, 94 * sc);
  aura.addColorStop(0, "rgba(255, 240, 185, 0.34)");
  aura.addColorStop(1, "rgba(255, 240, 185, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  // Body & legs
  ctx.drawImage(bodyCache.canvas, 0, 0, w, h);

  // Animated waving right arm
  const waveAngle = -0.45 + Math.sin(time * 0.0032) * 0.25 + Math.sin(waveBoost * Math.PI * 3) * 0.35 * waveBoost;
  ctx.save();
  ctx.translate(cx + 40 * sc, bodyY - 6 * sc);
  ctx.rotate(waveAngle);
  drawPlushPart(ctx, 4 * sc, 0, 15 * sc, 22 * sc, 608, "#fff0b6", "#f4dc84", "#ddb94e");
  fillEllipse(ctx, 5 * sc, -6 * sc, 6 * sc, 5 * sc, "#fff6d8");
  ctx.restore();

  // Soft ambient occlusion under chin/bow
  fillEllipse(ctx, cx, bodyY - 24 * sc, 24 * sc, 9 * sc, "rgba(182, 144, 48, 0.22)");

  // Pink satin bow around neck
  drawPinkSatinBow(ctx, cx, bodyY - 26 * sc, sc);

  // Head with gentle tilt, playful tap bob & natural blink
  drawTeddyHead(ctx, cx, bodyY - 58 * sc, sc, blink, waveBoost, time);

  // Joyful floating sparkle stars when tapped
  if (waveBoost > 0.05) {
    ctx.save();
    ctx.globalAlpha = waveBoost;
    ctx.fillStyle = "#fff6cf";
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + waveBoost * 2.5;
      const sx = cx + Math.cos(a) * 58 * sc;
      const sy = bodyY - 46 * sc + Math.sin(a) * 32 * sc - (1 - waveBoost) * 18 * sc;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.6 * sc, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// CONTROLLER
// ============================================================================
export function createTreats({ cakeCanvas, iceCanvas, teddyCanvas, onMessage }) {
  let raf = 0;
  let running = false;
  let start = 0;
  let lit = true;
  let blowStart = -1;
  let smokeStart = -1;
  let iceHover = false;
  let teddyBoost = 0;
  const appear = { cake: 0, ice: 0, teddy: 0 };

  let cakeCache = null;
  let iceCache = null;
  let teddyCache = null;

  function sizeOf(canvas, fallbackW, fallbackH) {
    // Use clientWidth/clientHeight (layout box, unaffected by CSS transform: scale)
    const cw = canvas.clientWidth || fallbackW;
    const ch = canvas.clientHeight || fallbackH;
    return [Math.max(160, Math.round(cw)), Math.max(180, Math.round(ch))];
  }

  function ensureCaches(cw, ch, iw, ih, tw, th) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!cakeCache || cakeCache.w !== cw || cakeCache.h !== ch || cakeCache.dpr !== dpr) {
      cakeCache = bakeCakeStatic(cw, ch);
    }
    if (!iceCache || iceCache.w !== iw || iceCache.h !== ih || iceCache.dpr !== dpr) {
      iceCache = bakeIceCreamStatic(iw, ih);
    }
    if (!teddyCache || teddyCache.w !== tw || teddyCache.h !== th || teddyCache.dpr !== dpr) {
      teddyCache = bakeTeddyBody(tw, th);
    }
  }

  function frame(time) {
    if (!running) return;
    if (!start) start = time;
    const t = time - start;
    appear.cake = clamp(t / 850, 0, 1);
    appear.ice = clamp((t - 150) / 850, 0, 1);
    appear.teddy = clamp((t - 280) / 850, 0, 1);

    const [cw, ch] = sizeOf(cakeCanvas, 360, 440);
    const [iw, ih] = sizeOf(iceCanvas, 280, 390);
    const [tw, th] = sizeOf(teddyCanvas, 280, 390);

    ensureCaches(cw, ch, iw, ih, tw, th);

    const cctx = fitCanvas(cakeCanvas, cw, ch);
    const ictx = fitCanvas(iceCanvas, iw, ih);
    const tctx = fitCanvas(teddyCanvas, tw, th);

    const blink = Math.floor(time / 2200) % 5 === 0 && time % 2200 < 140;
    const blowAge = !lit && blowStart >= 0 ? (time - blowStart) / 420 : -1;
    const smokeAge = !lit && blowAge >= 1 && smokeStart >= 0 ? (time - smokeStart) / 1400 : -1;
    if (teddyBoost > 0) teddyBoost = Math.max(0, teddyBoost - 0.018);

    drawCake(cctx, cw, ch, time, appear.cake, lit, blowAge, smokeAge, cakeCache);
    drawIceCream(ictx, iw, ih, time, appear.ice, iceHover, iceCache);
    drawTeddy(tctx, tw, th, time, appear.teddy, blink, teddyBoost, teddyCache);

    raf = requestAnimationFrame(frame);
  }

  const cakeBtn = cakeCanvas.closest("button") || cakeCanvas;
  const iceBtn = iceCanvas.closest("button") || iceCanvas;
  const teddyBtn = teddyCanvas.closest("button") || teddyCanvas;

  cakeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    lit = !lit;
    const now = performance.now();
    blowStart = lit ? -1 : now;
    smokeStart = lit ? -1 : now + 420;
    onMessage(
      lit
        ? "Make a wish, Malika — the candles are glowing again."
        : "At least this cake survived the kitchen. Unlike that legendary pizza."
    );
  });

  iceBtn.addEventListener("pointerenter", () => {
    iceHover = true;
  });
  iceBtn.addEventListener("pointerleave", () => {
    iceHover = false;
  });
  iceBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    onMessage("Creamy vanilla & golden butterscotch — sweet enough for 20 December.");
  });

  teddyBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    teddyBoost = 1;
    onMessage("A soft baby-yellow teddy bear, waving hello to Gaybengali.");
  });

  return {
    start() {
      start = 0;
      appear.cake = appear.ice = appear.teddy = 0;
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
