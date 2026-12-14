/**
 * Detailed Canvas 2D renderings of Malika's favourite foods:
 * 1. Steamed Momos with natural pleated folds & glossy red chili chutney
 * 2. Fragrant Biryani with individual saffron/ivory basmati grains, whole spices & fresh herbs
 * 3. Creamy Pink Sauce Pasta with sculpted penne/fusilli shapes, basil & parmesan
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

function drawSteam(ctx, cx, baseY, sc, time, count = 3) {
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const phase = ((time * 0.00045 + i * 0.34) % 1);
    const alpha = Math.sin(phase * Math.PI) * 0.36;
    if (alpha <= 0.02) continue;
    const x = cx + (i - (count - 1) * 0.5) * 24 * sc;
    const rise = phase * 42 * sc;
    const sway = Math.sin(phase * TAU + i) * 7 * sc;
    ctx.strokeStyle = `rgba(255, 252, 254, ${alpha})`;
    ctx.lineWidth = (2.2 - phase * 0.8) * sc;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.bezierCurveTo(
      x - sway,
      baseY - rise * 0.38,
      x + sway,
      baseY - rise * 0.72,
      x + sway * 0.4,
      baseY - rise
    );
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// 1. STEAMED MOMOS WITH NATURAL PLEATED FOLDS & RED CHUTNEY
// ============================================================================
function drawSingleMomo(ctx, x, y, rx, ry, sc, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // Soft base shadow on steamer
  fillEllipse(ctx, 2 * sc, ry * 0.62, rx * 0.96, ry * 0.42, "rgba(72, 52, 68, 0.20)");

  // Plump steamed dumpling dome
  ctx.beginPath();
  ctx.moveTo(-rx, ry * 0.12);
  ctx.bezierCurveTo(-rx * 1.04, -ry * 0.72, -rx * 0.38, -ry * 1.12, 0, -ry * 1.05);
  ctx.bezierCurveTo(rx * 0.38, -ry * 1.12, rx * 1.04, -ry * 0.72, rx, ry * 0.12);
  ctx.bezierCurveTo(rx * 0.88, ry * 0.68, -rx * 0.88, ry * 0.68, -rx, ry * 0.12);
  ctx.closePath();

  const dough = ctx.createRadialGradient(-rx * 0.25, -ry * 0.45, rx * 0.1, 0, 0, rx * 1.15);
  dough.addColorStop(0, "#ffffff");
  dough.addColorStop(0.45, "#f9f1e8");
  dough.addColorStop(0.82, "#eadbcd");
  dough.addColorStop(1, "#d5c2b2");
  ctx.fillStyle = dough;
  ctx.fill();

  // Warm translucent filling tint showing softly through thin steamed dough
  ctx.save();
  ctx.clip();
  fillEllipse(ctx, 0, ry * 0.08, rx * 0.56, ry * 0.36, "rgba(224, 178, 152, 0.18)");

  // Natural curved pleated folds radiating from pinched top crown
  const crownX = 0;
  const crownY = -ry * 0.86;
  const nFolds = 11;
  ctx.lineCap = "round";
  for (let i = 0; i < nFolds; i++) {
    const t = i / (nFolds - 1) - 0.5;
    const endX = t * rx * 1.72;
    const endY = ry * (0.28 - Math.abs(t) * 0.22);
    const ctrlX = endX * 0.52 + t * rx * 0.22;
    const ctrlY = -ry * 0.34;

    // Soft shadow crease
    ctx.strokeStyle = "rgba(176, 152, 134, 0.55)";
    ctx.lineWidth = 1.35 * sc;
    ctx.beginPath();
    ctx.moveTo(crownX + t * 4 * sc, crownY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    ctx.stroke();

    // Soft highlight ridge beside crease
    ctx.strokeStyle = "rgba(255, 255, 255, 0.82)";
    ctx.lineWidth = 1.0 * sc;
    ctx.beginPath();
    ctx.moveTo(crownX + t * 4 * sc + 1.2 * sc, crownY);
    ctx.quadraticCurveTo(ctrlX + 1.5 * sc, ctrlY, endX + 1.5 * sc, endY);
    ctx.stroke();
  }
  ctx.restore();

  // Delicate twisted top pinch knot
  fillEllipse(ctx, 0, -ry * 0.88, rx * 0.18, ry * 0.14, "#f4eadf");
  ctx.strokeStyle = "rgba(182, 158, 140, 0.65)";
  ctx.lineWidth = 0.9 * sc;
  ctx.beginPath();
  ctx.arc(0, -ry * 0.88, rx * 0.12, 0.4, Math.PI * 1.65);
  ctx.stroke();

  ctx.restore();
}

function bakeMomosStatic(w, h) {
  const off = makeOffscreen(w, h);
  const ctx = off.ctx;
  const sc = clamp(Math.min(w, h) / 300, 0.72, 1.15);
  const cx = w * 0.5;
  const cy = h * 0.61;

  // Soft shadow beneath platter
  fillEllipse(ctx, cx, cy + 56 * sc, 108 * sc, 24 * sc, "rgba(72, 54, 92, 0.16)");

  // Round pastel-bamboo / porcelain steamer plate
  const rimG = ctx.createLinearGradient(cx - 104 * sc, cy, cx + 104 * sc, cy);
  rimG.addColorStop(0, "#d8c4ae");
  rimG.addColorStop(0.35, "#f5ebdf");
  rimG.addColorStop(0.7, "#e8d8c6");
  rimG.addColorStop(1, "#c5af99");
  fillEllipse(ctx, cx, cy + 16 * sc, 104 * sc, 54 * sc, rimG);
  fillEllipse(ctx, cx, cy + 8 * sc, 96 * sc, 48 * sc, "#efe3d6");
  fillEllipse(ctx, cx, cy + 6 * sc, 88 * sc, 43 * sc, "#f8f3ee");

  // Subtle steamer weave lines
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy + 6 * sc, 86 * sc, 42 * sc, 0, 0, TAU);
  ctx.clip();
  ctx.strokeStyle = "rgba(196, 174, 154, 0.25)";
  ctx.lineWidth = 1 * sc;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 90 * sc, cy + 6 * sc + i * 8 * sc);
    ctx.lineTo(cx + 90 * sc, cy + 6 * sc + i * 8 * sc);
    ctx.stroke();
  }
  ctx.restore();

  // 4 plump pleated momos clustered naturally (leaving front-right for chutney bowl)
  drawSingleMomo(ctx, cx - 38 * sc, cy - 12 * sc, 27 * sc, 22 * sc, sc, -0.06);
  drawSingleMomo(ctx, cx + 14 * sc, cy - 18 * sc, 28 * sc, 23 * sc, sc, 0.05);
  drawSingleMomo(ctx, cx - 44 * sc, cy + 16 * sc, 28 * sc, 22 * sc, sc, -0.04);
  drawSingleMomo(ctx, cx - 2 * sc, cy + 8 * sc, 29 * sc, 23 * sc, sc, 0.03);

  // Glossy Red Chili Chutney bowl nestled in front-right
  const bx = cx + 44 * sc;
  const by = cy + 24 * sc;
  fillEllipse(ctx, bx, by + 10 * sc, 31 * sc, 14 * sc, "rgba(72, 48, 62, 0.22)");
  fillEllipse(ctx, bx, by + 4 * sc, 30 * sc, 15 * sc, "#e8dde4");
  fillEllipse(ctx, bx, by, 30 * sc, 15 * sc, "#fffcfb");

  const chutneyG = ctx.createRadialGradient(bx - 6 * sc, by - 3 * sc, 2, bx, by, 26 * sc);
  chutneyG.addColorStop(0, "#f25546");
  chutneyG.addColorStop(0.55, "#cf2820");
  chutneyG.addColorStop(1, "#8c1410");
  fillEllipse(ctx, bx, by + 1 * sc, 24 * sc, 11.5 * sc, chutneyG);

  // Glossy chutney oil/sauce reflection & chili flecks
  fillEllipse(ctx, bx - 7 * sc, by - 2.5 * sc, 7 * sc, 2.8 * sc, "rgba(255, 220, 210, 0.45)");
  const rand = mulberry32(71);
  for (let i = 0; i < 16; i++) {
    const a = rand() * TAU;
    const r = Math.sqrt(rand()) * 0.78;
    ctx.fillStyle = rand() > 0.35 ? "#ffdf9e" : "#5a0b08";
    ctx.beginPath();
    ctx.arc(bx + Math.cos(a) * 20 * sc * r, by + 1 * sc + Math.sin(a) * 9 * sc * r, 0.9 * sc, 0, TAU);
    ctx.fill();
  }

  return { ...off, cx, cy, sc };
}

// ============================================================================
// 2. FRAGRANT BIRYANI WITH DETAILED RICE GRAINS, SPICES & HERBS
// ============================================================================
function drawStarAnise(ctx, x, y, sc, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.rotate((i * TAU) / 7);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3.2 * sc, -4 * sc, 0, -9.5 * sc);
    ctx.quadraticCurveTo(-3.2 * sc, -4 * sc, 0, 0);
    ctx.fillStyle = "#5c2c16";
    ctx.fill();
    ctx.fillStyle = "#8a4a28";
    ctx.beginPath();
    ctx.ellipse(0, -4.5 * sc, 1.0 * sc, 2.2 * sc, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  fillEllipse(ctx, 0, 0, 2.2 * sc, 2.2 * sc, "#3f1c0c");
  ctx.restore();
}

function drawMintLeaf(ctx, x, y, sc, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-6 * sc, -4 * sc, -5 * sc, -13 * sc, 0, -16 * sc);
  ctx.bezierCurveTo(5 * sc, -13 * sc, 6 * sc, -4 * sc, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, -16 * sc);
  g.addColorStop(0, "#3a7234");
  g.addColorStop(1, "#7cc068");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = "rgba(220, 248, 204, 0.55)";
  ctx.lineWidth = 0.8 * sc;
  ctx.beginPath();
  ctx.moveTo(0, -1 * sc);
  ctx.lineTo(0, -14 * sc);
  ctx.stroke();
  ctx.restore();
}

function bakeBiryaniStatic(w, h) {
  const off = makeOffscreen(w, h);
  const ctx = off.ctx;
  const sc = clamp(Math.min(w, h) / 300, 0.72, 1.15);
  const cx = w * 0.5;
  const cy = h * 0.62;

  // Soft shadow beneath bowl
  fillEllipse(ctx, cx, cy + 56 * sc, 94 * sc, 20 * sc, "rgba(72, 54, 92, 0.18)");

  // Handi / brass-rimmed porcelain bowl exterior
  ctx.beginPath();
  ctx.moveTo(cx - 94 * sc, cy - 8 * sc);
  ctx.bezierCurveTo(cx - 96 * sc, cy + 44 * sc, cx - 44 * sc, cy + 58 * sc, cx, cy + 58 * sc);
  ctx.bezierCurveTo(cx + 44 * sc, cy + 58 * sc, cx + 96 * sc, cy + 44 * sc, cx + 94 * sc, cy - 8 * sc);
  ctx.closePath();
  const bowlG = ctx.createLinearGradient(cx - 94 * sc, cy, cx + 94 * sc, cy);
  bowlG.addColorStop(0, "#cfc3d6");
  bowlG.addColorStop(0.32, "#fffcfa");
  bowlG.addColorStop(0.68, "#ede4f0");
  bowlG.addColorStop(1, "#b8abc0");
  ctx.fillStyle = bowlG;
  ctx.fill();

  // Champagne-gold rim
  fillEllipse(ctx, cx, cy - 8 * sc, 94 * sc, 36 * sc, "#e6cb9c");
  fillEllipse(ctx, cx, cy - 7 * sc, 88 * sc, 33 * sc, "#704222");

  // Mound of fragrant biryani rice clipped inside inner rim
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy - 7 * sc, 87 * sc, 32 * sc, 0, 0, Math.PI);
  ctx.quadraticCurveTo(cx, cy - 58 * sc, cx - 87 * sc, cy - 7 * sc);
  ctx.closePath();
  ctx.fillStyle = "#d99d4c";
  ctx.fill();
  ctx.clip();

  const baseG = ctx.createRadialGradient(cx - 16 * sc, cy - 26 * sc, 8, cx, cy - 12 * sc, 90 * sc);
  baseG.addColorStop(0, "#fff5db");
  baseG.addColorStop(0.55, "#f0bf68");
  baseG.addColorStop(1, "#a65c20");
  ctx.fillStyle = baseG;
  ctx.fillRect(cx - 95 * sc, cy - 60 * sc, 190 * sc, 100 * sc);

  // Hundreds of individual long-grain basmati rice grains
  const rand = mulberry32(808);
  const grainCols = ["#fffef8", "#fff6df", "#f7ce6b", "#e8a842", "#d07c2e"];
  for (let i = 0; i < 420; i++) {
    const t = Math.sqrt(rand());
    const ang = rand() * TAU;
    const gx = cx + Math.cos(ang) * 82 * sc * t;
    const domeLift = (1 - t * t) * 18 * sc;
    const gy = cy - 8 * sc + Math.sin(ang) * 28 * sc * t - domeLift;
    const rot = rand() * TAU;
    const col = grainCols[(rand() * grainCols.length) | 0];

    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(rot);
    fillEllipse(ctx, 0, 0, (4.0 + rand() * 2.2) * sc, (1.15 + rand() * 0.45) * sc, col);
    ctx.restore();
  }

  // Caramelized birista onion wisps
  ctx.strokeStyle = "#7a3614";
  ctx.lineWidth = 1.6 * sc;
  ctx.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const ox = cx + (rand() - 0.5) * 110 * sc;
    const oy = cy - 16 * sc + (rand() - 0.5) * 32 * sc;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.quadraticCurveTo(ox + 6 * sc, oy - 4 * sc, ox + 11 * sc, oy + 2 * sc);
    ctx.stroke();
  }
  ctx.restore();

  // Whole aromatic spices & herbs sitting atop the mound
  drawStarAnise(ctx, cx - 22 * sc, cy - 22 * sc, sc, 0.3);
  // Green cardamom pods
  for (const [kx, ky, kr] of [[24, -18, 0.5], [-42, -6, -0.4], [8, -28, 0.9]]) {
    ctx.save();
    ctx.translate(cx + kx * sc, cy + ky * sc);
    ctx.rotate(kr);
    fillEllipse(ctx, 0, 0, 4.8 * sc, 2.6 * sc, "#88aa58");
    ctx.strokeStyle = "#5c7a36";
    ctx.lineWidth = 0.7 * sc;
    ctx.beginPath();
    ctx.moveTo(-3 * sc, 0);
    ctx.lineTo(3 * sc, 0);
    ctx.stroke();
    ctx.restore();
  }
  // Fresh mint & coriander herb cluster
  drawMintLeaf(ctx, cx + 4 * sc, cy - 12 * sc, sc, -0.45);
  drawMintLeaf(ctx, cx + 6 * sc, cy - 12 * sc, sc * 0.9, 0.55);
  drawMintLeaf(ctx, cx - 28 * sc, cy - 2 * sc, sc * 0.78, -0.85);

  return { ...off, cx, cy, sc };
}

// ============================================================================
// 3. CREAMY PINK SAUCE PASTA WITH SCULPTED PENNE & FUSILLI
// ============================================================================
function drawPenne(ctx, x, y, sc, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Shadow underneath pasta piece
  fillEllipse(ctx, 1 * sc, 3 * sc, 13 * sc, 5.2 * sc, "rgba(164, 72, 84, 0.28)");

  // Angled penne cylinder coated in creamy pink sauce
  ctx.beginPath();
  ctx.moveTo(-12 * sc, -4.5 * sc);
  ctx.lineTo(9 * sc, -4.5 * sc);
  ctx.lineTo(13 * sc, 4.5 * sc);
  ctx.lineTo(-8 * sc, 4.5 * sc);
  ctx.closePath();

  const pg = ctx.createLinearGradient(0, -5 * sc, 0, 5 * sc);
  pg.addColorStop(0, "#ffd8dc");
  pg.addColorStop(0.4, "#f7a4ae");
  pg.addColorStop(0.85, "#e07684");
  pg.addColorStop(1, "#c45c6a");
  ctx.fillStyle = pg;
  ctx.fill();

  // Ridged pasta lines
  ctx.strokeStyle = "rgba(255, 240, 242, 0.45)";
  ctx.lineWidth = 0.7 * sc;
  for (let r = -2; r <= 2; r += 2) {
    ctx.beginPath();
    ctx.moveTo(-9 * sc, r * sc);
    ctx.lineTo(10 * sc, r * sc);
    ctx.stroke();
  }

  // Hollow diagonal opening
  ctx.save();
  ctx.translate(10.5 * sc, 0);
  ctx.rotate(-0.35);
  fillEllipse(ctx, 0, 0, 2.3 * sc, 4.6 * sc, "#b84f5d");
  fillEllipse(ctx, 0.3 * sc, 0, 1.2 * sc, 2.8 * sc, "#7a2a36");
  ctx.restore();

  // Glossy sauce specular highlight
  fillEllipse(ctx, -1 * sc, -2.4 * sc, 5.5 * sc, 1.3 * sc, "rgba(255, 250, 250, 0.55)");

  ctx.restore();
}

function drawFusilli(ctx, x, y, sc, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  for (let i = -2; i <= 2; i++) {
    const cx = i * 4.2 * sc;
    ctx.beginPath();
    ctx.ellipse(cx, 0, 2.8 * sc, 5.2 * sc, 0.42, 0, TAU);
    const fg = ctx.createLinearGradient(cx - 3 * sc, -4 * sc, cx + 3 * sc, 4 * sc);
    fg.addColorStop(0, "#ffe4e6");
    fg.addColorStop(0.5, "#f59ca7");
    fg.addColorStop(1, "#cb6270");
    ctx.fillStyle = fg;
    ctx.fill();
  }
  ctx.restore();
}

function bakePastaStatic(w, h) {
  const off = makeOffscreen(w, h);
  const ctx = off.ctx;
  const sc = clamp(Math.min(w, h) / 300, 0.72, 1.15);
  const cx = w * 0.5;
  const cy = h * 0.61;

  // Soft table shadow
  fillEllipse(ctx, cx, cy + 54 * sc, 98 * sc, 22 * sc, "rgba(72, 54, 92, 0.16)");

  // Wide porcelain pasta bowl
  const rimG = ctx.createLinearGradient(cx - 104 * sc, cy, cx + 104 * sc, cy);
  rimG.addColorStop(0, "#dcd2e4");
  rimG.addColorStop(0.35, "#ffffff");
  rimG.addColorStop(0.7, "#f4edf7");
  rimG.addColorStop(1, "#c8bdd3");
  fillEllipse(ctx, cx, cy + 12 * sc, 104 * sc, 48 * sc, rimG);
  fillEllipse(ctx, cx, cy + 2 * sc, 102 * sc, 46 * sc, "#fffcfb");
  fillEllipse(ctx, cx, cy + 2 * sc, 94 * sc, 41 * sc, "#f2e6ec");

  // Velvety creamy pink sauce base
  const sauceG = ctx.createRadialGradient(cx - 16 * sc, cy - 8 * sc, 10, cx, cy + 2 * sc, 84 * sc);
  sauceG.addColorStop(0, "#ffc7ce");
  sauceG.addColorStop(0.55, "#f18e9b");
  sauceG.addColorStop(1, "#cf6372");
  fillEllipse(ctx, cx, cy + 3 * sc, 82 * sc, 34 * sc, sauceG);

  // Cream swirl ribbons inside sauce
  ctx.save();
  ctx.strokeStyle = "rgba(255, 246, 244, 0.65)";
  ctx.lineWidth = 2.6 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 54 * sc, cy + 8 * sc);
  ctx.bezierCurveTo(cx - 22 * sc, cy - 18 * sc, cx + 22 * sc, cy + 22 * sc, cx + 56 * sc, cy - 2 * sc);
  ctx.stroke();
  ctx.restore();

  // Layered pasta pieces coated in blush pink sauce
  const pieces = [
    [-36, -6, -0.35, "penne"],
    [-6, -14, 0.25, "fusilli"],
    [28, -8, 0.45, "penne"],
    [-46, 12, 0.15, "fusilli"],
    [-14, 4, -0.18, "penne"],
    [16, 6, -0.42, "fusilli"],
    [42, 12, 0.12, "penne"],
    [-22, 20, 0.36, "penne"],
    [8, 22, -0.1, "penne"],
    [-4, -2, 0.55, "penne"],
    [22, -16, -0.25, "fusilli"]
  ];
  for (const [px, py, rot, type] of pieces) {
    if (type === "penne") drawPenne(ctx, cx + px * sc, cy + py * sc, sc, rot);
    else drawFusilli(ctx, cx + px * sc, cy + py * sc, sc, rot);
  }

  // Fresh basil leaves, parmesan snow & crushed chili flecks
  drawMintLeaf(ctx, cx - 2 * sc, cy - 8 * sc, sc * 1.05, -0.5);
  drawMintLeaf(ctx, cx + 2 * sc, cy - 8 * sc, sc * 0.95, 0.6);

  const rand = mulberry32(412);
  for (let i = 0; i < 28; i++) {
    const a = rand() * TAU;
    const r = Math.sqrt(rand()) * 0.68;
    const fx = cx + Math.cos(a) * 64 * sc * r;
    const fy = cy + 2 * sc + Math.sin(a) * 24 * sc * r;
    ctx.fillStyle = rand() > 0.25 ? "rgba(255, 250, 232, 0.85)" : "#a8241e";
    ctx.beginPath();
    ctx.arc(fx, fy, (0.8 + rand() * 1.0) * sc, 0, TAU);
    ctx.fill();
  }

  return { ...off, cx, cy, sc };
}

// ============================================================================
// CONTROLLER
// ============================================================================
export function createFoods({ momosCanvas, biryaniCanvas, pastaCanvas, onMessage }) {
  let raf = 0;
  let running = false;
  let start = 0;
  const hover = { momos: false, biryani: false, pasta: false };
  let momosCache = null;
  let biryaniCache = null;
  let pastaCache = null;

  function sizeOf(canvas, fallbackW, fallbackH) {
    const cw = canvas.clientWidth || fallbackW;
    const ch = canvas.clientHeight || fallbackH;
    return [Math.max(160, Math.round(cw)), Math.max(180, Math.round(ch))];
  }

  function ensureCaches(mw, mh, bw, bh, pw, ph) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!momosCache || momosCache.w !== mw || momosCache.h !== mh || momosCache.dpr !== dpr) {
      momosCache = bakeMomosStatic(mw, mh);
    }
    if (!biryaniCache || biryaniCache.w !== bw || biryaniCache.h !== bh || biryaniCache.dpr !== dpr) {
      biryaniCache = bakeBiryaniStatic(bw, bh);
    }
    if (!pastaCache || pastaCache.w !== pw || pastaCache.h !== ph || pastaCache.dpr !== dpr) {
      pastaCache = bakePastaStatic(pw, ph);
    }
  }

  function renderDish(canvas, cache, w, h, time, appear, isHovered, phase, glowCol) {
    const ctx = fitCanvas(canvas, w, h);
    ctx.clearRect(0, 0, w, h);
    const e = easeOutCubic(appear);
    if (e <= 0.01) return;

    const floatY = Math.sin(time * 0.0015 + phase) * 2.8 * e + (isHovered ? -5 : 0);
    ctx.save();
    ctx.globalAlpha = e;
    ctx.translate(0, (1 - e) * 18 + floatY);

    const aura = ctx.createRadialGradient(cache.cx, cache.cy, 6, cache.cx, cache.cy, Math.min(w, h) * 0.44);
    aura.addColorStop(0, glowCol);
    aura.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    ctx.drawImage(cache.canvas, 0, 0, w, h);
    drawSteam(ctx, cache.cx, cache.cy - 34 * cache.sc, cache.sc, time + phase * 1000, 3);
    ctx.restore();
  }

  function frame(time) {
    if (!running) return;
    if (!start) start = time;
    const t = time - start;

    const [mw, mh] = sizeOf(momosCanvas, 280, 360);
    const [bw, bh] = sizeOf(biryaniCanvas, 320, 400);
    const [pw, ph] = sizeOf(pastaCanvas, 280, 360);
    ensureCaches(mw, mh, bw, bh, pw, ph);

    renderDish(momosCanvas, momosCache, mw, mh, time, t / 850, hover.momos, 0.2, "rgba(255, 224, 214, 0.30)");
    renderDish(biryaniCanvas, biryaniCache, bw, bh, time, (t - 140) / 850, hover.biryani, 1.3, "rgba(255, 232, 184, 0.34)");
    renderDish(pastaCanvas, pastaCache, pw, ph, time, (t - 260) / 850, hover.pasta, 2.4, "rgba(255, 212, 222, 0.32)");

    raf = requestAnimationFrame(frame);
  }

  function wireDish(canvas, key, msg) {
    const btn = canvas.closest("button") || canvas;
    btn.addEventListener("pointerenter", () => {
      hover[key] = true;
    });
    btn.addEventListener("pointerleave", () => {
      hover[key] = false;
    });
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      onMessage(msg);
    });
  }

  wireDish(momosCanvas, "momos", "Hot steamed momos & spicy red chutney — zero burnt ovens involved.");
  wireDish(biryaniCanvas, "biryani", "Aromatic saffron biryani with whole spices.");
  wireDish(pastaCanvas, "pasta", "Creamy blush pink sauce pasta — comforting, rich, and made for sharing.");

  return {
    start() {
      start = 0;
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
