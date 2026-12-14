/**
 * Interactive Companion Corner for Malika:
 * 1. Animated Little Cat: soft neutral cloud-cream fur, expressive blinking eyes,
 *    natural whiskers, rounded paws, moving tail, occasional head tilts & playful tap bounce.
 * 2. Shinchan-inspired Corner: 100% original procedural chibi cartoon character & comic props
 *    with cheerful eyebrow wiggles, bouncy groove & interactive surprise confetti/quips.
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

function fillEllipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function drawFurTufts(ctx, cx, cy, rx, ry, seed, lightCol, midCol) {
  const rand = mulberry32(seed);
  const count = Math.round((rx + ry) * 1.25);
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + (rand() - 0.5) * 0.08;
    const x = cx + Math.cos(a) * rx * 0.96;
    const y = cy + Math.sin(a) * ry * 0.96;
    const tangent = a + (rand() > 0.5 ? 0.48 : -0.48);
    const len = 1.6 + rand() * 1.8;
    ctx.strokeStyle = rand() > 0.4 ? lightCol : midCol;
    ctx.lineWidth = 0.75 + rand() * 0.45;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(tangent) * len, y + Math.sin(tangent) * len);
    ctx.stroke();
  }
}

function drawHeart(ctx, x, y, s, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(-7, -2, -10, -10, -4.5, -12);
  ctx.bezierCurveTo(-1.5, -13, 0, -10, 0, -8);
  ctx.bezierCurveTo(0, -10, 1.5, -13, 4.5, -12);
  ctx.bezierCurveTo(10, -10, 7, -2, 0, 4);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// 1. HER LITTLE CAT (soft neutral fur, blinking, tail sway, head tilt, tap hop)
// ============================================================================
function drawCat(ctx, w, h, time, appear, tapBoost, hearts) {
  ctx.clearRect(0, 0, w, h);
  const e = easeOutCubic(appear);
  if (e <= 0.01) return;

  const sc = clamp(Math.min(w, h) / 290, 0.72, 1.15);
  const cx = w * 0.5;
  const baseY = h * 0.80;
  const hop = Math.sin(tapBoost * Math.PI) * 14 * sc;
  const breathe = Math.sin(time * 0.0022) * 1.6 * sc;

  ctx.save();
  ctx.globalAlpha = e;
  ctx.translate(0, (1 - e) * 18);

  // Soft floor shadow (shrinks subtly during playful hop)
  fillEllipse(ctx, cx, baseY + 12 * sc, (62 - hop * 0.6) * sc, 11 * sc, "rgba(74, 56, 94, 0.14)");

  // Soft pastel aura behind cat
  const aura = ctx.createRadialGradient(cx, baseY - 56 * sc, 8, cx, baseY - 56 * sc, 108 * sc);
  aura.addColorStop(0, "rgba(255, 240, 246, 0.45)");
  aura.addColorStop(1, "rgba(255, 240, 246, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  ctx.translate(0, -hop);

  // Animated curved tail swaying smoothly
  const tailWag = Math.sin(time * 0.0028) * 14 * sc + Math.sin(tapBoost * Math.PI * 3) * 12 * sc;
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#e6dad0";
  ctx.lineWidth = 14 * sc;
  ctx.beginPath();
  ctx.moveTo(cx + 30 * sc, baseY - 10 * sc);
  ctx.bezierCurveTo(
    cx + 68 * sc,
    baseY - 14 * sc,
    cx + 74 * sc + tailWag * 0.5,
    baseY - 54 * sc,
    cx + 58 * sc + tailWag,
    baseY - 72 * sc
  );
  ctx.stroke();

  ctx.strokeStyle = "#fffcf9";
  ctx.lineWidth = 9.5 * sc;
  ctx.stroke();
  ctx.restore();

  // Plump seated body with neutral cloud-cream fur
  const bodyY = baseY - 28 * sc + breathe * 0.5;
  const bodyG = ctx.createRadialGradient(cx - 12 * sc, bodyY - 18 * sc, 6, cx, bodyY, 52 * sc);
  bodyG.addColorStop(0, "#ffffff");
  bodyG.addColorStop(0.55, "#f6ede6");
  bodyG.addColorStop(1, "#ddd0c5");
  fillEllipse(ctx, cx, bodyY, 44 * sc, 39 * sc, bodyG);
  drawFurTufts(ctx, cx, bodyY, 44 * sc, 39 * sc, 211, "#fffcf8", "#e8dcd2");

  // Soft chest fluff
  fillEllipse(ctx, cx, bodyY - 8 * sc, 22 * sc, 19 * sc, "rgba(255, 253, 250, 0.92)");

  // Rounded front paws (one lifts playfully on tap)
  const pawLift = Math.sin(tapBoost * Math.PI * 2) * 7 * sc;
  for (const dir of [-1, 1]) {
    const px = cx + dir * 16 * sc;
    const py = baseY - 2 * sc - (dir === 1 ? Math.max(0, pawLift) : 0);
    const pawG = ctx.createRadialGradient(px - 2 * sc, py - 3 * sc, 2, px, py, 14 * sc);
    pawG.addColorStop(0, "#ffffff");
    pawG.addColorStop(1, "#e2d5ca");
    fillEllipse(ctx, px, py, 12.5 * sc, 10 * sc, pawG);
    ctx.strokeStyle = "rgba(176, 156, 144, 0.45)";
    ctx.lineWidth = 1 * sc;
    ctx.beginPath();
    ctx.moveTo(px - 3 * sc, py + 4 * sc);
    ctx.lineTo(px - 3 * sc, py + 8.5 * sc);
    ctx.moveTo(px + 3 * sc, py + 4 * sc);
    ctx.lineTo(px + 3 * sc, py + 8.5 * sc);
    ctx.stroke();
  }

  // Head with occasional gentle head tilt
  const tiltWave = Math.sin(time * 0.0011) * 0.085 * (0.5 + 0.5 * Math.sin(time * 0.00045));
  const headTilt = tiltWave + Math.sin(tapBoost * Math.PI) * 0.12;
  const headX = cx;
  const headY = bodyY - 46 * sc + breathe;

  ctx.save();
  ctx.translate(headX, headY + 18 * sc);
  ctx.rotate(headTilt);
  ctx.translate(-headX, -(headY + 18 * sc));

  // Soft rounded ears with pastel pink inner ears
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(headX + dir * 24 * sc, headY - 22 * sc);
    ctx.rotate(dir * 0.24);
    ctx.beginPath();
    ctx.moveTo(-14 * sc, 10 * sc);
    ctx.quadraticCurveTo(-8 * sc, -18 * sc, 0, -22 * sc);
    ctx.quadraticCurveTo(8 * sc, -18 * sc, 14 * sc, 10 * sc);
    ctx.closePath();
    const earG = ctx.createLinearGradient(0, -20 * sc, 0, 10 * sc);
    earG.addColorStop(0, "#efe4da");
    earG.addColorStop(1, "#fffdfb");
    ctx.fillStyle = earG;
    ctx.fill();

    // Inner pink ear
    ctx.beginPath();
    ctx.moveTo(-7 * sc, 5 * sc);
    ctx.quadraticCurveTo(-4 * sc, -10 * sc, 0, -13 * sc);
    ctx.quadraticCurveTo(4 * sc, -10 * sc, 7 * sc, 5 * sc);
    ctx.closePath();
    ctx.fillStyle = "#f7cad9";
    ctx.fill();
    ctx.restore();
  }

  // Head dome
  const headG = ctx.createRadialGradient(headX - 12 * sc, headY - 14 * sc, 6, headX, headY, 44 * sc);
  headG.addColorStop(0, "#ffffff");
  headG.addColorStop(0.58, "#f7efe8");
  headG.addColorStop(1, "#dfd2c7");
  fillEllipse(ctx, headX, headY, 41 * sc, 34 * sc, headG);
  drawFurTufts(ctx, headX, headY, 41 * sc, 34 * sc, 317, "#fffcf8", "#e8dcd2");

  // Rosy cheeks
  fillEllipse(ctx, headX - 22 * sc, headY + 6 * sc, 7.2 * sc, 4.4 * sc, "rgba(244, 174, 198, 0.36)");
  fillEllipse(ctx, headX + 22 * sc, headY + 6 * sc, 7.2 * sc, 4.4 * sc, "rgba(244, 174, 198, 0.36)");

  // Natural blinking cycle
  const blink = (Math.floor(time / 2400) % 5 === 0 && time % 2400 < 150) || tapBoost > 0.72;
  if (!blink) {
    for (const dir of [-1, 1]) {
      const ex = headX + dir * 15 * sc;
      const ey = headY - 3 * sc;
      // Soft amber-sage iris
      fillEllipse(ctx, ex, ey, 6.2 * sc, 6.8 * sc, "#8b6d5c");
      const irisG = ctx.createRadialGradient(ex, ey + 1.5 * sc, 1, ex, ey, 6.2 * sc);
      irisG.addColorStop(0, "#cfa678");
      irisG.addColorStop(0.65, "#7e5e4d");
      irisG.addColorStop(1, "#45332b");
      fillEllipse(ctx, ex, ey, 5.8 * sc, 6.4 * sc, irisG);
      // Expressive dark pupil + luminous catchlights
      fillEllipse(ctx, ex, ey, 3.2 * sc, 4.2 * sc, "#281d1a");
      fillEllipse(ctx, ex - 1.8 * sc, ey - 2.2 * sc, 1.9 * sc, 1.9 * sc, "#ffffff");
      fillEllipse(ctx, ex + 1.6 * sc, ey + 2.0 * sc, 0.9 * sc, 0.9 * sc, "rgba(255,255,255,0.75)");
    }
  } else {
    ctx.strokeStyle = "#5c4842";
    ctx.lineWidth = 2.0 * sc;
    ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      const ex = headX + dir * 15 * sc;
      ctx.beginPath();
      ctx.moveTo(ex - 6 * sc, headY - 2 * sc);
      ctx.quadraticCurveTo(ex, headY - 6 * sc, ex + 6 * sc, headY - 2 * sc);
      ctx.stroke();
    }
  }

  // Cute pink nose & :3 kitty mouth
  ctx.fillStyle = "#e89ab2";
  ctx.beginPath();
  ctx.moveTo(headX - 3.6 * sc, headY + 4 * sc);
  ctx.quadraticCurveTo(headX, headY + 2.5 * sc, headX + 3.6 * sc, headY + 4 * sc);
  ctx.quadraticCurveTo(headX, headY + 8.5 * sc, headX - 3.6 * sc, headY + 4 * sc);
  ctx.fill();

  ctx.strokeStyle = "#6c564e";
  ctx.lineWidth = 1.4 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(headX, headY + 7.5 * sc);
  ctx.quadraticCurveTo(headX - 4 * sc, headY + 12 * sc, headX - 7.5 * sc, headY + 10 * sc);
  ctx.moveTo(headX, headY + 7.5 * sc);
  ctx.quadraticCurveTo(headX + 4 * sc, headY + 12 * sc, headX + 7.5 * sc, headY + 10 * sc);
  ctx.stroke();

  // Delicate curved natural whiskers
  ctx.strokeStyle = "rgba(130, 114, 108, 0.55)";
  ctx.lineWidth = 1.05 * sc;
  for (const dir of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(headX + dir * 21 * sc, headY + (5 + i * 3.5) * sc);
      ctx.quadraticCurveTo(
        headX + dir * 38 * sc,
        headY + (3 + i * 5.2) * sc,
        headX + dir * 50 * sc,
        headY + (6 + i * 7.5) * sc
      );
      ctx.stroke();
    }
  }

  ctx.restore();

  // Floating playful tap hearts
  for (let i = hearts.length - 1; i >= 0; i--) {
    const ht = hearts[i];
    ht.age += 0.018;
    if (ht.age >= 1) {
      hearts.splice(i, 1);
      continue;
    }
    drawHeart(
      ctx,
      cx + ht.ox * sc + Math.sin(ht.age * 6) * 5 * sc,
      headY - 26 * sc - ht.age * 42 * sc,
      0.75 * sc,
      ht.col,
      1 - ht.age
    );
  }

  ctx.restore();
}

// ============================================================================
// 2. SHINCHAN-INSPIRED CORNER (100% original procedural cartoon character)
// ============================================================================
function drawStar(ctx, x, y, r, rot, color, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * TAU) / 10 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCartoonMascot(ctx, w, h, time, appear, danceBoost, bursts) {
  ctx.clearRect(0, 0, w, h);
  const e = easeOutCubic(appear);
  if (e <= 0.01) return;

  const sc = clamp(Math.min(w, h) / 290, 0.72, 1.15);
  const cx = w * 0.5;
  const baseY = h * 0.81;

  // Cheerful energetic groove + extra cheeky hip-shimmy on surprise
  const groove = Math.sin(time * 0.0042) * 3.5 * sc;
  const shimmy = Math.sin(danceBoost * Math.PI * 5) * 9 * sc * danceBoost;
  const bounce = Math.abs(Math.sin(time * 0.0042)) * 4 * sc + Math.sin(danceBoost * Math.PI) * 14 * sc;

  ctx.save();
  ctx.globalAlpha = e;
  ctx.translate(0, (1 - e) * 18);

  // Soft floor shadow
  fillEllipse(ctx, cx, baseY + 12 * sc, 54 * sc, 10 * sc, "rgba(74, 56, 94, 0.14)");

  // Playful floating comic stars around character
  drawStar(ctx, cx - 64 * sc, baseY - 122 * sc + Math.sin(time * 0.002) * 4, 8 * sc, time * 0.001, "#f7d46c", 0.85);
  drawStar(ctx, cx + 66 * sc, baseY - 110 * sc + Math.cos(time * 0.0024) * 4, 6.5 * sc, -time * 0.0012, "#f4a6c2", 0.85);
  drawStar(ctx, cx + 56 * sc, baseY - 38 * sc + Math.sin(time * 0.003) * 3, 5.5 * sc, time * 0.0015, "#a9d0f5", 0.8);

  ctx.translate(shimmy, -bounce);

  // Shoes & legs
  for (const dir of [-1, 1]) {
    const lx = cx + dir * 14 * sc;
    // Legs
    ctx.strokeStyle = "#f9d6bd";
    ctx.lineWidth = 9 * sc;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lx, baseY - 28 * sc);
    ctx.lineTo(lx + dir * 2 * sc, baseY - 6 * sc);
    ctx.stroke();
    // White socks & cheerful pastel-yellow sneakers
    fillEllipse(ctx, lx + dir * 4 * sc, baseY + 2 * sc, 12 * sc, 6.5 * sc, "#ffffff");
    fillEllipse(ctx, lx + dir * 5 * sc, baseY + 3 * sc, 11 * sc, 5.5 * sc, "#f6d776");
    ctx.strokeStyle = "#5c4348";
    ctx.lineWidth = 1.6 * sc;
    ctx.stroke();
  }

  // Sunny pastel-yellow shorts
  ctx.fillStyle = "#f7dc7e";
  ctx.strokeStyle = "#5c4348";
  ctx.lineWidth = 2.0 * sc;
  ctx.beginPath();
  ctx.roundRect(cx - 26 * sc, baseY - 48 * sc, 52 * sc, 24 * sc, 9 * sc);
  ctx.fill();
  ctx.stroke();
  // Center seam
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 34 * sc);
  ctx.lineTo(cx, baseY - 24 * sc);
  ctx.stroke();

  // Coral-red playful t-shirt torso
  ctx.fillStyle = "#f16f76";
  ctx.beginPath();
  ctx.moveTo(cx - 24 * sc, baseY - 44 * sc);
  ctx.quadraticCurveTo(cx - 28 * sc, baseY - 76 * sc, cx - 18 * sc, baseY - 88 * sc);
  ctx.lineTo(cx + 18 * sc, baseY - 88 * sc);
  ctx.quadraticCurveTo(cx + 28 * sc, baseY - 76 * sc, cx + 24 * sc, baseY - 44 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Left arm holding a cute star-patterned biscuit snack box!
  ctx.save();
  ctx.translate(cx - 26 * sc, baseY - 74 * sc);
  ctx.rotate(-0.32 + Math.sin(time * 0.004) * 0.12);
  ctx.strokeStyle = "#f9d6bd";
  ctx.lineWidth = 8.5 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-14 * sc, 14 * sc);
  ctx.stroke();
  // Biscuit box prop (green hexagonal/rounded snack box with star)
  ctx.translate(-18 * sc, 12 * sc);
  ctx.rotate(-0.2);
  ctx.fillStyle = "#8bc88e";
  ctx.strokeStyle = "#4b7250";
  ctx.lineWidth = 1.6 * sc;
  ctx.beginPath();
  ctx.roundRect(-10 * sc, -12 * sc, 20 * sc, 22 * sc, 4 * sc);
  ctx.fill();
  ctx.stroke();
  drawStar(ctx, 0, -1 * sc, 5.5 * sc, 0, "#fff5b8", 1);
  ctx.restore();

  // Right arm waving cheerfully
  const waveAng = 0.4 + Math.sin(time * 0.0065) * 0.35 + Math.sin(danceBoost * Math.PI * 4) * 0.55 * danceBoost;
  ctx.save();
  ctx.translate(cx + 25 * sc, baseY - 76 * sc);
  ctx.rotate(waveAng);
  ctx.strokeStyle = "#f9d6bd";
  ctx.lineWidth = 8.5 * sc;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(18 * sc, -14 * sc);
  ctx.stroke();
  fillEllipse(ctx, 20 * sc, -16 * sc, 5.5 * sc, 5.5 * sc, "#f9d6bd");
  ctx.restore();

  // Original goofy chibi cartoon head (plump cheeks, soft dark hair, expressive thick brows)
  const headX = cx + groove * 0.35;
  const headY = baseY - 114 * sc;
  ctx.save();
  ctx.translate(headX, headY + 20 * sc);
  ctx.rotate(Math.sin(time * 0.003) * 0.05 + Math.sin(danceBoost * Math.PI * 3) * 0.14 * danceBoost);
  ctx.translate(-headX, -(headY + 20 * sc));

  // Ears
  fillEllipse(ctx, headX - 31 * sc, headY + 4 * sc, 7.5 * sc, 9.5 * sc, "#f9d6bd");
  fillEllipse(ctx, headX + 31 * sc, headY + 4 * sc, 7.5 * sc, 9.5 * sc, "#f9d6bd");

  // Chubby round-cheek silhouette
  ctx.fillStyle = "#fce0cb";
  ctx.strokeStyle = "#5c4348";
  ctx.lineWidth = 2.0 * sc;
  ctx.beginPath();
  ctx.moveTo(headX - 30 * sc, headY - 8 * sc);
  ctx.bezierCurveTo(headX - 34 * sc, headY - 34 * sc, headX + 34 * sc, headY - 34 * sc, headX + 30 * sc, headY - 8 * sc);
  ctx.bezierCurveTo(headX + 38 * sc, headY + 12 * sc, headX + 24 * sc, headY + 28 * sc, headX, headY + 26 * sc);
  ctx.bezierCurveTo(headX - 24 * sc, headY + 28 * sc, headX - 38 * sc, headY + 12 * sc, headX - 30 * sc, headY - 8 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Short fluffy dark-espresso hair cap
  ctx.fillStyle = "#3f3238";
  ctx.beginPath();
  ctx.arc(headX, headY - 12 * sc, 29 * sc, Math.PI * 0.96, Math.PI * 2.04);
  ctx.quadraticCurveTo(headX + 12 * sc, headY - 14 * sc, headX, headY - 17 * sc);
  ctx.quadraticCurveTo(headX - 12 * sc, headY - 14 * sc, headX - 29 * sc, headY - 11 * sc);
  ctx.fill();

  // Rosy chubby cheeks
  fillEllipse(ctx, headX - 20 * sc, headY + 10 * sc, 7.5 * sc, 5 * sc, "rgba(246, 134, 152, 0.42)");
  fillEllipse(ctx, headX + 20 * sc, headY + 10 * sc, 7.5 * sc, 5 * sc, "rgba(246, 134, 152, 0.42)");

  // Animated expressive thick brows (signature comedic wiggle!)
  const browLift = Math.sin(time * 0.008) * 2.4 * sc + Math.sin(danceBoost * Math.PI * 6) * 4 * sc;
  ctx.strokeStyle = "#36282e";
  ctx.lineWidth = 5.4 * sc;
  ctx.lineCap = "round";
  for (const dir of [-1, 1]) {
    const bx = headX + dir * 12 * sc;
    const by = headY - 12 * sc + (dir === 1 ? browLift : -browLift * 0.5);
    ctx.beginPath();
    ctx.moveTo(bx - 7 * sc, by + 2 * sc);
    ctx.quadraticCurveTo(bx, by - 4 * sc, bx + 7 * sc, by + 2 * sc);
    ctx.stroke();
  }

  // Cheerful cartoon eyes
  const blink = Math.floor(time / 2700) % 5 === 0 && time % 2700 < 120;
  for (const dir of [-1, 1]) {
    const ex = headX + dir * 12 * sc;
    const ey = headY - 1 * sc;
    if (!blink) {
      fillEllipse(ctx, ex, ey, 6.2 * sc, 6.8 * sc, "#ffffff");
      ctx.strokeStyle = "#48363c";
      ctx.lineWidth = 1.6 * sc;
      ctx.stroke();
      fillEllipse(ctx, ex + dir * 1 * sc, ey, 3.2 * sc, 3.6 * sc, "#2e2428");
      fillEllipse(ctx, ex - 1 * sc, ey - 1.5 * sc, 1.2 * sc, 1.2 * sc, "#ffffff");
    } else {
      ctx.strokeStyle = "#48363c";
      ctx.lineWidth = 2.0 * sc;
      ctx.beginPath();
      ctx.arc(ex, ey, 5 * sc, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }

  // Mischievous happy grin
  ctx.fillStyle = "#e67382";
  ctx.strokeStyle = "#5c4348";
  ctx.lineWidth = 1.6 * sc;
  ctx.beginPath();
  ctx.ellipse(headX + 2 * sc, headY + 15 * sc, 7.5 * sc, 5.2 * sc, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Interactive burst stars
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.age += 0.02;
    if (b.age >= 1) {
      bursts.splice(i, 1);
      continue;
    }
    const bx = cx + Math.cos(b.ang) * b.dist * b.age * sc;
    const by = headY - Math.sin(b.ang) * b.dist * b.age * sc - b.age * 20 * sc;
    drawStar(ctx, bx, by, 7 * sc * (1 - b.age * 0.4), b.age * 4, b.col, 1 - b.age);
  }

  ctx.restore();
}

// ============================================================================
// CONTROLLER
// ============================================================================
export function createCompanions({ catCanvas, shinchanCanvas, shinchanTriggerBtn, onMessage }) {
  let raf = 0;
  let running = false;
  let start = 0;
  let catBoost = 0;
  let shinchanBoost = 0;
  let quipIdx = 0;
  const hearts = [];
  const bursts = [];

  const CAT_LINES = [
    "Purr... soft paws and slow blinks for Malika.",
    "Careful — this little cat is already demanding extra chin scratches.",
    "Warm cuddles and zero alarm clocks for Gaybengali today!"
  ];
  const SHINCHAN_QUIPS = [
    "Emergency snack check: Momos, Biryani, Pink Pasta, and zero burnt pizza!",
    "Wiggle-dance unlocked! Happy Birthday, Gaybengali!",
    "Official biscuit stash: reserved exclusively for Malika!"
  ];

  function sizeOf(canvas, fallbackW, fallbackH) {
    const cw = canvas.clientWidth || fallbackW;
    const ch = canvas.clientHeight || fallbackH;
    return [Math.max(160, Math.round(cw)), Math.max(180, Math.round(ch))];
  }

  function frame(time) {
    if (!running) return;
    if (!start) start = time;
    const t = time - start;

    if (catBoost > 0) catBoost = Math.max(0, catBoost - 0.018);
    if (shinchanBoost > 0) shinchanBoost = Math.max(0, shinchanBoost - 0.016);

    const [cw, ch] = sizeOf(catCanvas, 320, 340);
    const [sw, sh] = sizeOf(shinchanCanvas, 320, 340);

    drawCat(fitCanvas(catCanvas, cw, ch), cw, ch, time, t / 800, catBoost, hearts);
    drawCartoonMascot(fitCanvas(shinchanCanvas, sw, sh), sw, sh, time, (t - 150) / 800, shinchanBoost, bursts);

    raf = requestAnimationFrame(frame);
  }

  function triggerCat() {
    catBoost = 1;
    const cols = ["#f4a4c0", "#f7d478", "#a9d0f5"];
    for (let i = 0; i < 4; i++) {
      hearts.push({ ox: (i - 1.5) * 16, age: i * 0.08, col: cols[i % cols.length] });
    }
    onMessage(CAT_LINES[quipIdx % CAT_LINES.length]);
    quipIdx++;
  }

  function triggerShinchan() {
    shinchanBoost = 1;
    const cols = ["#f7d66d", "#f4a6c2", "#9fd0f7", "#c6aef2"];
    for (let i = 0; i < 8; i++) {
      bursts.push({
        ang: (i / 8) * Math.PI + 0.1,
        dist: 65 + (i % 3) * 18,
        age: 0,
        col: cols[i % cols.length]
      });
    }
    onMessage(SHINCHAN_QUIPS[quipIdx % SHINCHAN_QUIPS.length]);
    quipIdx++;
  }

  const catBtn = catCanvas.closest("button") || catCanvas;
  const shinchanBtn = shinchanCanvas.closest("button") || shinchanCanvas;

  catBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    triggerCat();
  });

  shinchanBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    triggerShinchan();
  });

  if (shinchanTriggerBtn) {
    shinchanTriggerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerShinchan();
    });
  }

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
