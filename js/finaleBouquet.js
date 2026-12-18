/**
 * Point-Line Tulip Bouquet for Malika's Final Surprise Page.
 *
 * Foundation from Anas1505/flower-point-lines (index.html & index.js):
 * - Parametric 3D petalSurface() with midrib curvature integration, cupping, keel & ruffles
 * - Surface normal lighting (LIGHT) for thousands of batched point-cloud points (PTS)
 * - Soft pastel pink, creamy white, and baby-blue gradients with glowing edges
 * - Fine longitudinal filaments, horizontal point-lines, gossamer connections (CONN) & edge cilia (HAIR)
 * - 8-step hand-tied bouquet choreography:
 *   1. Individual points appear -> 2. Connecting lines construct converging stems ->
 *   3. Leaves grow from stems -> 4. Petals form progressively ->
 *   5. Flowers bloom one after another -> 6. Bouquet comes together ->
 *   7. Delicate ribbon forms around stems -> 8. Brief serene beat, then gentle unified sway
 */

const TAU = Math.PI * 2;
const LIGHT = norm3([-0.36, 0.52, 0.77]);

function hash01(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, a = 0, b = 1) {
  return v < a ? a : v > b ? b : v;
}

function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

// Soft pastel pink, creamy white, and baby-blue tulip palettes
const PALETTES = [
  {
    name: "pastel-pink",
    heart: "#cf759a",
    mid: "#f5b8d0",
    upper: "#ffdfec",
    rim: "#fff7fb",
    vein: "#e390b3",
    pointLight: [255, 242, 249],
    pointMid: [244, 178, 206],
    hair: "rgba(255, 244, 250,",
    glow: "#ffd9e8",
    petalRgba: "rgba(248, 198, 220, 0.62)"
  },
  {
    name: "white",
    heart: "#dfd3c3",
    mid: "#f7f2ea",
    upper: "#fffdf9",
    rim: "#ffffff",
    vein: "#d9ccb9",
    pointLight: [255, 253, 248],
    pointMid: [242, 234, 222],
    hair: "rgba(255, 252, 246,",
    glow: "#fff6df",
    petalRgba: "rgba(255, 251, 244, 0.64)"
  },
  {
    name: "baby-blue",
    heart: "#7aa5d4",
    mid: "#b7d7f5",
    upper: "#def0ff",
    rim: "#f6fbff",
    vein: "#8db7e3",
    pointLight: [238, 248, 255],
    pointMid: [176, 212, 245],
    hair: "rgba(240, 250, 255,",
    glow: "#d8edff",
    petalRgba: "rgba(196, 226, 250, 0.60)"
  }
];

function getQuality() {
  const mobile = window.matchMedia("(max-width: 720px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    mobile,
    reduced,
    rows: mobile ? 18 : 24,
    longi: mobile ? 12 : 16,
    horizLines: mobile ? 94 : 164,
    surfPts: mobile ? 360 : 620,
    hairs: mobile ? 64 : 112,
    connLines: mobile ? 22 : 34,
    leafLongi: mobile ? 10 : 14,
    leafCross: mobile ? 18 : 26,
    stemStrands: mobile ? 8 : 12
  };
}

function createPetalSurface(o) {
  const N = 48;
  const R = new Float32Array(N + 1);
  const Z = new Float32Array(N + 1);
  const PH = new Float32Array(N + 1);

  let r = (o.r0 ?? 0.04) * o.L;
  let z = 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const ph = o.phi0 + o.a1 * u + o.a2 * u * u * u;
    R[i] = r;
    Z[i] = z;
    PH[i] = ph;
    r += Math.sin(ph) * (o.L / N);
    z += Math.cos(ph) * (o.L / N);
  }

  const ca = Math.cos(o.az);
  const sa = Math.sin(o.az);
  const ctilt = Math.cos(o.tilt ?? 0.34);
  const stilt = Math.sin(o.tilt ?? 0.34);
  const wp1 = o.wp1 ?? 0.62;
  const wp2 = o.wp2 ?? 0.56;

  function width(u) {
    return o.W * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0.0001, 0.9999), wp1)), wp2);
  }

  function local3D(u, v) {
    const uc = clamp(u, 0, 1);
    const f = uc * N;
    const i = Math.min(N - 1, f | 0);
    const t = f - i;
    const rr = R[i] + (R[i + 1] - R[i]) * t;
    const zz = Z[i] + (Z[i + 1] - Z[i]) * t;
    const ph = PH[i] + (PH[i + 1] - PH[i]) * t;

    const w = width(uc);
    const nr = -Math.cos(ph);
    const nz = Math.sin(ph);
    const tw = o.tw * uc;
    const ct = Math.cos(tw);
    const st = Math.sin(tw);

    const ruffle =
      o.ruf * Math.sin(uc * o.fr + o.ph + v * 1.3) * v * v * smooth(0.18, 0.65, uc) +
      o.ruf * 0.4 * Math.sin(uc * o.fr * 2.1 + o.ph * 2 - v * 2.0) * Math.abs(v) * v * v * uc;

    const off = w * (-o.k * v * v + ruffle - (o.keel ?? 0.06) * Math.exp(-(v * v) / 0.025));
    const sv = v * w;
    const sideAmt = sv * ct - off * st;
    const nAmt = sv * st + off * ct;
    const rad = rr + nr * nAmt;
    const zloc = zz + nz * nAmt;
    const tang = sideAmt + o.bend * uc * uc * o.L;

    const lx = ca * rad - sa * tang;
    const ly = sa * rad + ca * tang;
    return [lx, ly, zloc];
  }

  function project(u, v, out) {
    const p = local3D(u, v);
    const yUp = p[2] * ctilt + p[1] * stilt;
    const depth = p[1] * ctilt - p[2] * stilt;
    out[0] = o.cx + p[0];
    out[1] = o.cy - yUp;
    out[2] = depth;
    return out;
  }

  function normalAt(u, v) {
    const e = 0.012;
    const p = local3D(u, v);
    const pu = local3D(Math.min(1, u + e), v);
    const pv = local3D(u, Math.min(1, v + e));
    const n = norm3(
      cross3(
        [pu[0] - p[0], pu[1] - p[1], pu[2] - p[2]],
        [pv[0] - p[0], pv[1] - p[1], pv[2] - p[2]]
      )
    );
    const ny = n[1] * ctilt - n[2] * stilt;
    const nz = n[2] * ctilt + n[1] * stilt;
    return nz < 0 ? [-n[0], -ny, -nz] : [n[0], ny, nz];
  }

  return { project, normalAt, width };
}

const _pt = [0, 0, 0];
const _pt2 = [0, 0, 0];
const _bx = [new Float32Array(700), new Float32Array(700), new Float32Array(700), new Float32Array(700)];
const _by = [new Float32Array(700), new Float32Array(700), new Float32Array(700), new Float32Array(700)];
const _br = [new Float32Array(700), new Float32Array(700), new Float32Array(700), new Float32Array(700)];
const _bc = [0, 0, 0, 0];

function tracePetalContour(ctx, surf, uMax, rows) {
  ctx.beginPath();
  for (let i = 0; i <= rows; i++) {
    surf.project((i / rows) * uMax, -1, _pt);
    if (i === 0) ctx.moveTo(_pt[0], _pt[1]);
    else ctx.lineTo(_pt[0], _pt[1]);
  }
  for (let j = 1; j <= 8; j++) {
    surf.project(uMax, -1 + (j / 8) * 2, _pt);
    ctx.lineTo(_pt[0], _pt[1]);
  }
  for (let i = rows - 1; i >= 0; i--) {
    surf.project((i / rows) * uMax, 1, _pt);
    ctx.lineTo(_pt[0], _pt[1]);
  }
  ctx.closePath();
}

function drawTulipPetal(ctx, o, q, pal, detail, time, isBakedPass) {
  const surf = createPetalSurface(o);
  const rows = isBakedPass ? q.rows + 6 : q.rows;
  const cols = isBakedPass ? q.longi + 4 : q.longi;
  const uMax = Math.max(0.06, o.uMax ?? 1);

  const outlineP = smooth(0.0, 0.24, detail);
  const longiP = smooth(0.14, 0.56, detail);
  const horizP = smooth(0.30, 0.76, detail);
  const bodyP = smooth(0.40, 0.84, detail);
  const ptsP = smooth(0.46, 0.92, detail);
  const hairP = smooth(0.68, 1.0, detail);

  surf.project(0, 0, _pt);
  const bx = _pt[0];
  const by = _pt[1];
  surf.project(uMax, 0, _pt2);
  const tx = _pt2[0];
  const ty = _pt2[1];

  ctx.save();
  tracePetalContour(ctx, surf, uMax, rows);

  if (bodyP > 0.01) {
    const g = ctx.createLinearGradient(bx, by, tx, ty);
    g.addColorStop(0, pal.heart);
    g.addColorStop(0.36, pal.mid);
    g.addColorStop(0.76, pal.upper);
    g.addColorStop(1, pal.rim);

    ctx.globalAlpha = (o.isBack ? 0.40 : 0.54) * bodyP;
    ctx.fillStyle = g;
    ctx.fill();
  }

  ctx.clip();

  if (bodyP > 0.01) {
    const shadeR = Math.max(12, o.W * 1.45);
    const shade = ctx.createRadialGradient(
      mix(bx, tx, 0.45) - o.W * 0.2,
      mix(by, ty, 0.45),
      2,
      mix(bx, tx, 0.5),
      mix(by, ty, 0.5),
      shadeR
    );
    shade.addColorStop(0, o.isInner ? "rgba(255, 255, 255, 0.22)" : "rgba(255, 255, 255, 0.18)");
    shade.addColorStop(0.6, "rgba(120, 90, 140, 0.05)");
    shade.addColorStop(1, "rgba(65, 45, 90, 0.16)");
    ctx.globalAlpha = bodyP;
    ctx.fillStyle = shade;
    ctx.fillRect(
      Math.min(bx, tx) - o.W * 2.2,
      Math.min(by, ty) - o.L * 0.4,
      o.W * 4.4,
      o.L * 1.6
    );
  }

  if (longiP > 0.01) {
    ctx.lineCap = "round";
    const uDraw = uMax * clamp(longiP * 1.15, 0.08, 1);
    for (let c = 0; c <= cols; c++) {
      const v = (c / cols) * 2 - 1;
      const edge = Math.abs(v);
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        surf.project((r / rows) * uDraw, v, _pt);
        if (r === 0) ctx.moveTo(_pt[0], _pt[1]);
        else ctx.lineTo(_pt[0], _pt[1]);
      }
      ctx.strokeStyle = edge > 0.72 ? pal.rim : edge < 0.14 ? pal.vein : pal.upper;
      ctx.globalAlpha = mix(0.56, 0.24, edge) * longiP;
      ctx.lineWidth = (edge < 0.08 ? 1.05 : 0.5) * o.scale;
      ctx.stroke();
    }
  }

  if (horizP > 0.01) {
    const nHoriz = isBakedPass ? q.horizLines : Math.floor(q.horizLines * 0.6);
    const drawCount = Math.floor(nHoriz * horizP);
    ctx.lineCap = "round";
    ctx.strokeStyle = pal.rim;
    for (let i = 0; i < drawCount; i++) {
      const r1 = hash01(o.petalSeed + i * 3.17);
      const r2 = hash01(o.petalSeed + i * 7.13);
      const u = (0.04 + (i / nHoriz) * 0.93) * uMax;
      const vc = (r1 * 2 - 1) * 0.88;
      const span = 0.12 + r2 * 0.34;
      surf.project(u, clamp(vc - span * 0.5, -0.98, 0.98), _pt);
      surf.project(u, clamp(vc + span * 0.5, -0.98, 0.98), _pt2);
      ctx.beginPath();
      ctx.moveTo(_pt[0], _pt[1]);
      ctx.lineTo(_pt2[0], _pt2[1]);
      ctx.globalAlpha = (0.14 + r2 * 0.30) * horizP;
      ctx.lineWidth = (0.35 + r1 * 0.45) * o.scale;
      ctx.stroke();
    }

    const nConn = Math.floor(q.connLines * horizP);
    ctx.strokeStyle = pal.upper;
    ctx.globalAlpha = 0.22 * horizP;
    ctx.lineWidth = 0.34 * o.scale;
    ctx.beginPath();
    for (let i = 0; i < nConn; i++) {
      const u1 = (0.1 + hash01(o.petalSeed + i * 5.3) * 0.8) * uMax;
      const v1 = (hash01(o.petalSeed + i * 2.9) * 2 - 1) * 0.85;
      const u2 = clamp(u1 + 0.08 * uMax, 0, uMax);
      const v2 = clamp(v1 + (hash01(o.petalSeed + i * 9.1) - 0.5) * 0.45, -0.96, 0.96);
      surf.project(u1, v1, _pt);
      surf.project(u2, v2, _pt2);
      ctx.moveTo(_pt[0], _pt[1]);
      ctx.lineTo(_pt2[0], _pt2[1]);
    }
    ctx.stroke();
  }

  if (ptsP > 0.01) {
    const maxPts = isBakedPass ? q.surfPts : Math.floor(q.surfPts * 0.34);
    const count = Math.min(680, Math.floor(maxPts * ptsP));
    _bc[0] = _bc[1] = _bc[2] = _bc[3] = 0;

    for (let i = 0; i < count; i++) {
      const u = Math.pow(hash01(o.petalSeed + i * 1.93), 0.85) * uMax;
      const v = hash01(o.petalSeed + i * 4.71) * 2 - 1;
      surf.project(u, v, _pt);
      const n = surf.normalAt(u, v);
      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const rimBoost = Math.max(smooth(0.72, 1.0, u), smooth(0.76, 1.0, Math.abs(v)));
      const tCol = clamp(diff * 0.72 + rimBoost * 0.58, 0, 1);
      const bIdx = Math.min(3, (tCol * 4) | 0);
      const idx = _bc[bIdx];
      _bx[bIdx][idx] = _pt[0];
      _by[bIdx][idx] = _pt[1];
      _br[bIdx][idx] = (0.52 + hash01(o.petalSeed + i * 8.3) * 0.85) * o.scale;
      _bc[bIdx] = idx + 1;
    }

    const pL = pal.pointLight;
    const pM = pal.pointMid;
    for (let b = 0; b < 4; b++) {
      const len = _bc[b];
      if (len === 0) continue;
      const t = (b + 0.5) / 4;
      const cr = Math.round(mix(pM[0], pL[0], t));
      const cg = Math.round(mix(pM[1], pL[1], t));
      const cb = Math.round(mix(pM[2], pL[2], t));
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.globalAlpha = (0.28 + 0.56 * t) * ptsP;
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const px = _bx[b][i];
        const py = _by[b][i];
        const r = _br[b][i];
        ctx.moveTo(px + r, py);
        ctx.arc(px, py, r, 0, TAU);
      }
      ctx.fill();
    }
  }

  ctx.restore();

  if (outlineP > 0.01) {
    ctx.save();
    tracePetalContour(ctx, surf, uMax, rows);
    ctx.strokeStyle = pal.rim;
    ctx.globalAlpha = (0.42 + 0.36 * bodyP) * outlineP;
    ctx.lineWidth = (0.85 + 0.45 * bodyP) * o.scale;
    ctx.stroke();

    if (bodyP < 0.72) {
      const dotFade = (1 - bodyP) * outlineP;
      ctx.fillStyle = pal.rim;
      ctx.globalAlpha = 0.78 * dotFade;
      ctx.beginPath();
      const dotR = 1.15 * o.scale;
      for (let r = 0; r <= rows; r += 2) {
        const u = (r / rows) * uMax;
        surf.project(u, -1, _pt);
        ctx.moveTo(_pt[0] + dotR, _pt[1]);
        ctx.arc(_pt[0], _pt[1], dotR, 0, TAU);
        surf.project(u, 1, _pt);
        ctx.moveTo(_pt[0] + dotR, _pt[1]);
        ctx.arc(_pt[0], _pt[1], dotR, 0, TAU);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  if (hairP > 0.01 && !isBakedPass) {
    drawPetalHairs(ctx, surf, o, q.hairs, pal, uMax, hairP, time);
  }
}

function drawPetalHairs(ctx, surf, o, baseHairs, pal, uMax, hairP, time) {
  const nHairs = Math.floor(baseHairs * hairP);
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < nHairs; i++) {
    const r1 = hash01(o.petalSeed + i * 6.13);
    const r2 = hash01(o.petalSeed + i * 9.41);
    const u = (0.16 + 0.83 * Math.pow(r1, 0.78)) * uMax;
    const side = i % 2 === 0 ? -1 : 1;
    surf.project(u, side * 0.99, _pt);
    surf.project(Math.min(1, u + 0.055), side * 1.12, _pt2);
    const drift = Math.sin(time * 0.0014 + i * 0.9 + o.petalSeed) * 1.1 * o.scale;
    const lenMul = 0.45 + r2 * 0.55;
    ctx.strokeStyle = `${pal.hair}${0.16 + r2 * 0.36})`;
    ctx.lineWidth = (0.30 + r1 * 0.34) * o.scale;
    ctx.beginPath();
    ctx.moveTo(_pt[0], _pt[1]);
    ctx.lineTo(_pt[0] + (_pt2[0] - _pt[0]) * lenMul + drift, _pt[1] + (_pt2[1] - _pt[1]) * lenMul - 0.9 * o.scale);
    ctx.stroke();
  }
  ctx.restore();
}

function buildHeadPetals(cx, cy, scale, bloom, openAmt, tilt, swayPhase, seed) {
  const L = 84 * scale;
  const petals = [];
  for (let layer = 0; layer < 2; layer++) {
    const isInner = layer === 1;
    for (let i = 0; i < 3; i++) {
      const az = (i * TAU) / 3 + (isInner ? TAU / 6 : 0) + swayPhase * 0.08 + (seed % 7) * 0.05;
      const openPhi = isInner ? mix(0.18, 0.49, openAmt) : mix(0.24, 0.67, openAmt);
      petals.push({
        L: L * (isInner ? 1.02 : 0.96),
        W: L * (isInner ? 0.37 : 0.42),
        az,
        tilt,
        phi0: openPhi,
        a1: mix(-0.14, isInner ? -0.34 : -0.44, openAmt),
        a2: mix(-0.10, -0.17, openAmt),
        tw: mix(-0.12, 0.12, hash01(seed + i + layer * 5)),
        bend: mix(-0.05, 0.05, hash01(seed + i * 3 + layer)),
        k: isInner ? 0.36 : 0.31,
        ruf: 0.045 + (i % 2) * 0.02,
        fr: 11 + i * 3,
        ph: seed * 0.3 + i * 1.6,
        keel: 0.06,
        r0: 0.04,
        wp1: 0.62,
        wp2: 0.56,
        uMax: bloom,
        cx,
        cy,
        scale,
        petalSeed: seed * 37 + layer * 301 + i * 97,
        isInner,
        isBack: Math.sin(az) < 0,
        zSort: Math.sin(az)
      });
    }
  }
  petals.sort((a, b) => a.zSort - b.zSort);
  return petals;
}

function drawInnerStamens(ctx, cx, cy, scale, openAmt, detail, pal, time) {
  const show = smooth(0.45, 0.95, openAmt) * smooth(0.55, 1.0, detail);
  if (show <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = show * 0.85;
  const glow = ctx.createRadialGradient(cx, cy - 12 * scale, 1, cx, cy - 12 * scale, 22 * scale);
  glow.addColorStop(0, "rgba(255, 245, 185, 0.85)");
  glow.addColorStop(0.5, pal.glow);
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy - 12 * scale, 22 * scale, 0, TAU);
  ctx.fill();

  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6 + 0.3;
    const swayX = Math.sin(time * 0.0015 + i) * 1.2 * scale;
    const tx = cx + Math.cos(a) * 8 * scale + swayX;
    const ty = cy - (20 + Math.sin(a) * 3) * scale;
    ctx.strokeStyle = "#f4e398";
    ctx.lineWidth = 1.1 * scale;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 2 * scale);
    ctx.quadraticCurveTo(cx + Math.cos(a) * 4 * scale, cy - 12 * scale, tx, ty);
    ctx.stroke();

    ctx.fillStyle = "#e8a838";
    ctx.beginPath();
    ctx.ellipse(tx, ty, 2.1 * scale, 1.1 * scale, a, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function bakeTulipHead(flower, q) {
  const pad = Math.ceil(118 * flower.scale);
  const w = pad * 2;
  const h = pad * 2;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const off = document.createElement("canvas");
  off.width = Math.round(w * dpr);
  off.height = Math.round(h * dpr);
  const octx = off.getContext("2d");
  octx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = pad;
  const cy = pad * 1.28;
  const pal = PALETTES[flower.palette];
  const petals = buildHeadPetals(cx, cy, flower.scale, 1, 1, flower.tilt, flower.sway, flower.seed);

  const aura = octx.createRadialGradient(cx, cy - 36 * flower.scale, 4, cx, cy - 36 * flower.scale, 78 * flower.scale);
  aura.addColorStop(0, pal.glow);
  aura.addColorStop(1, "rgba(255,255,255,0)");
  octx.save();
  octx.globalAlpha = 0.26;
  octx.fillStyle = aura;
  octx.beginPath();
  octx.arc(cx, cy - 36 * flower.scale, 78 * flower.scale, 0, TAU);
  octx.fill();
  octx.restore();

  for (let i = 0; i < petals.length; i++) {
    if (petals[i].zSort < 0) drawTulipPetal(octx, petals[i], q, pal, 1, 0, true);
  }
  drawInnerStamens(octx, cx, cy, flower.scale, 1, 1, pal, 0);
  const rimPetals = [];
  for (let i = 0; i < petals.length; i++) {
    if (petals[i].zSort >= 0) {
      drawTulipPetal(octx, petals[i], q, pal, 1, 0, true);
      rimPetals.push({
        surf: createPetalSurface({ ...petals[i], cx: 0, cy: 0 }),
        o: petals[i]
      });
    }
  }

  return { canvas: off, w, h, anchorX: cx, anchorY: cy, rimPetals };
}

function drawBouquetLeaf(ctx, x, y, dir, scale, progress, seed, q, angleBias) {
  if (progress <= 0.01) return;
  const len = (132 + (seed % 5) * 10) * scale * progress;
  const o = {
    L: len,
    W: 26 * scale * (0.45 + 0.55 * progress),
    az: (dir > 0 ? 0.14 : Math.PI - 0.14) + angleBias,
    tilt: 0.12,
    phi0: mix(0.24, 0.56, progress),
    a1: 0.44 * progress,
    a2: 0.20 * progress,
    tw: dir * 0.22,
    bend: dir * 0.06,
    k: 0.36,
    ruf: 0.03,
    fr: 7,
    ph: seed,
    keel: 0.08,
    r0: 0.02,
    wp1: 0.66,
    wp2: 0.72,
    cx: x,
    cy: y,
    scale
  };
  const surf = createPetalSurface(o);
  const rows = 16;
  const cols = q.leafLongi;
  const fillFade = smooth(0.18, 0.55, progress);

  if (fillFade > 0.01) {
    ctx.save();
    tracePetalContour(ctx, surf, 1, rows);
    surf.project(0, 0, _pt);
    surf.project(1, 0, _pt2);
    const g = ctx.createLinearGradient(_pt[0], _pt[1], _pt2[0], _pt2[1]);
    g.addColorStop(0, "#4b6f47");
    g.addColorStop(0.45, "#74986a");
    g.addColorStop(0.85, "#a3c094");
    g.addColorStop(1, "#cfe3c4");
    ctx.globalAlpha = 0.64 * fillFade;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();

    ctx.lineCap = "round";
    for (let c = 0; c <= cols; c++) {
      const v = (c / cols) * 2 - 1;
      const isMid = Math.abs(v) < 0.08;
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        surf.project(r / rows, v, _pt);
        if (r === 0) ctx.moveTo(_pt[0], _pt[1]);
        else ctx.lineTo(_pt[0], _pt[1]);
      }
      ctx.strokeStyle = isMid ? "#dff0d6" : "#8fae82";
      ctx.globalAlpha = (isMid ? 0.62 : 0.38) * fillFade;
      ctx.lineWidth = (isMid ? 1.15 : 0.45) * scale;
      ctx.stroke();
    }

    for (let i = 0; i < q.leafCross; i++) {
      const u = 0.08 + (i / q.leafCross) * 0.86;
      const vc = (hash01(seed + i * 3.1) * 2 - 1) * 0.8;
      surf.project(u, clamp(vc - 0.25, -0.95, 0.95), _pt);
      surf.project(u, clamp(vc + 0.25, -0.95, 0.95), _pt2);
      ctx.beginPath();
      ctx.moveTo(_pt[0], _pt[1]);
      ctx.lineTo(_pt2[0], _pt2[1]);
      ctx.strokeStyle = "#e3f2dc";
      ctx.globalAlpha = 0.22 * fillFade;
      ctx.lineWidth = 0.38 * scale;
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  tracePetalContour(ctx, surf, 1, rows);
  ctx.strokeStyle = "rgba(218, 238, 208, 0.56)";
  ctx.lineWidth = 0.72 * scale;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw curved gathered bouquet stem from bottom flare -> tie point -> fanned tulip head.
 */
function drawConvergingStem(ctx, f, tieX, tieY, growth, swayShift, q, spineOut) {
  const ptP = smooth(0.0, 0.16, growth);
  const lineP = smooth(0.08, 0.26, growth);
  const stemP = smooth(0.14, 0.44, growth);

  const botX = f.botX + swayShift * 0.12;
  const botY = f.botY;
  const headX = f.x + swayShift;
  const headY = f.headY;
  const ctrlX = mix(tieX, headX, 0.44) + f.fan * 12 * f.scale;
  const ctrlY = mix(tieY, headY, 0.52);

  // Sample 24 points along stem (lower 0..0.28 passes through tie point; upper 0.28..1 curves to head)
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const drawT = t * stemP;
    if (drawT <= 0.28) {
      const k = drawT / 0.28;
      spineOut[i * 2] = mix(botX, tieX, k);
      spineOut[i * 2 + 1] = mix(botY, tieY, k);
    } else {
      const k = (drawT - 0.28) / 0.72;
      const m = 1 - k;
      spineOut[i * 2] = m * m * tieX + 2 * m * k * ctrlX + k * k * headX;
      spineOut[i * 2 + 1] = m * m * tieY + 2 * m * k * ctrlY + k * k * headY;
    }
  }

  // Stage 1 & 2: Individual construction points & connecting lines along the full future stem
  if (growth < 0.36) {
    const fade = 1 - smooth(0.22, 0.36, growth);
    const maxPt = Math.floor(ptP * 14);
    ctx.save();
    if (lineP > 0.02 && maxPt >= 1) {
      ctx.beginPath();
      const maxLink = Math.floor(Math.min(14, lineP * 14));
      for (let i = 0; i <= maxLink; i++) {
        const gt = i / 14;
        let px;
        let py;
        if (gt <= 0.28) {
          const k = gt / 0.28;
          px = mix(botX, tieX, k);
          py = mix(botY, tieY, k);
        } else {
          const k = (gt - 0.28) / 0.72;
          const m = 1 - k;
          px = m * m * tieX + 2 * m * k * ctrlX + k * k * headX;
          py = m * m * tieY + 2 * m * k * ctrlY + k * k * headY;
        }
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "rgba(255, 250, 248, 0.68)";
      ctx.globalAlpha = fade * lineP;
      ctx.lineWidth = 0.85 * f.scale;
      ctx.stroke();
    }

    for (let i = 0; i <= maxPt; i++) {
      const gt = i / 14;
      let px;
      let py;
      if (gt <= 0.28) {
        const k = gt / 0.28;
        px = mix(botX, tieX, k);
        py = mix(botY, tieY, k);
      } else {
        const k = (gt - 0.28) / 0.72;
        const m = 1 - k;
        px = m * m * tieX + 2 * m * k * ctrlX + k * k * headX;
        py = m * m * tieY + 2 * m * k * ctrlY + k * k * headY;
      }
      ctx.fillStyle = i === 14 ? f.palGlow : "rgba(255, 252, 248, 0.9)";
      ctx.globalAlpha = fade * (0.45 + 0.55 * ptP);
      ctx.beginPath();
      ctx.arc(px, py, (i % 3 === 0 ? 1.6 : 1.05) * f.scale, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  if (stemP <= 0.01) return;

  ctx.save();
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(spineOut[0], spineOut[1]);
  for (let i = 1; i <= n; i++) {
    ctx.lineTo(spineOut[i * 2], spineOut[i * 2 + 1]);
  }
  const sg = ctx.createLinearGradient(tieX, botY, headX, headY);
  sg.addColorStop(0, "#476843");
  sg.addColorStop(0.55, "#6f9366");
  sg.addColorStop(1, "#9bc090");
  ctx.strokeStyle = sg;
  ctx.globalAlpha = 0.76;
  ctx.lineWidth = 4.6 * f.scale;
  ctx.stroke();

  const strands = q.stemStrands;
  for (let s = 0; s < strands; s++) {
    const u = s / (strands - 1) - 0.5;
    const off = u * 5.2 * f.scale;
    const isLight = u < -0.15;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const px = spineOut[i * 2] + off + Math.sin(i * 0.45 + s) * 0.3 * f.scale;
      const py = spineOut[i * 2 + 1];
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = isLight ? "#cde4c2" : "#557750";
    ctx.globalAlpha = isLight ? 0.55 : 0.38;
    ctx.lineWidth = 0.52 * f.scale;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Step 7: Delicate pastel-pink & champagne ribbon tied progressively around gathered stems.
 */
function drawBouquetRibbon(ctx, tieX, tieY, sc, progress, swayShift) {
  if (progress <= 0.01) return;
  const lineP = smooth(0.0, 0.48, progress);
  const fillP = smooth(0.32, 0.85, progress);
  const cx = tieX + swayShift * 0.25;
  const cy = tieY;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  // Flowing ribbon tails below knot
  const tailFade = smooth(0.42, 1.0, progress);
  if (tailFade > 0.01) {
    ctx.save();
    ctx.globalAlpha = tailFade;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 3, 5);
      ctx.bezierCurveTo(dir * 14, 24, dir * 24, 42, dir * 32, 58);
      ctx.lineTo(dir * 23, 54);
      ctx.bezierCurveTo(dir * 16, 39, dir * 9, 24, dir * 1, 7);
      ctx.closePath();

      if (fillP > 0.05) {
        const tg = ctx.createLinearGradient(0, 5, dir * 32, 58);
        tg.addColorStop(0, "#f4b9ce");
        tg.addColorStop(0.6, "#f8d4e2");
        tg.addColorStop(1, "#e79eb9");
        ctx.fillStyle = tg;
        ctx.globalAlpha = 0.88 * fillP * tailFade;
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(255, 246, 250, 0.78)";
      ctx.lineWidth = 1.1;
      ctx.globalAlpha = 0.75 * lineP * tailFade;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Stem wrap collar band
  const bandW = 24 * clamp(lineP * 1.4, 0.1, 1);
  ctx.beginPath();
  ctx.roundRect(-bandW, -7, bandW * 2, 14, 7);
  if (fillP > 0.02) {
    const wg = ctx.createLinearGradient(-bandW, 0, bandW, 0);
    wg.addColorStop(0, "#df96b1");
    wg.addColorStop(0.35, "#fbe0ea");
    wg.addColorStop(0.68, "#f3b5cb");
    wg.addColorStop(1, "#d88ca8");
    ctx.fillStyle = wg;
    ctx.globalAlpha = 0.92 * fillP;
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255, 248, 252, 0.82)";
  ctx.lineWidth = 1.15;
  ctx.globalAlpha = 0.8 * lineP;
  ctx.stroke();

  // Left & right sculpted bow loops with point-line silk highlights
  const bowFade = smooth(0.24, 0.92, progress);
  if (bowFade > 0.01) {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(dir * 22, -22, dir * 42, -10, dir * 35, 6);
      ctx.bezierCurveTo(dir * 28, 17, dir * 10, 10, 0, 2);
      ctx.closePath();

      if (fillP > 0.02) {
        const bg = ctx.createLinearGradient(0, -14, dir * 36, 12);
        bg.addColorStop(0, "#ffe8f1");
        bg.addColorStop(0.5, "#f4b6cd");
        bg.addColorStop(1, "#de91ae");
        ctx.fillStyle = bg;
        ctx.globalAlpha = 0.90 * fillP * bowFade;
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(255, 248, 252, 0.88)";
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = 0.82 * bowFade;
      ctx.stroke();

      // Delicate internal silk fold filament
      ctx.strokeStyle = "rgba(255, 252, 254, 0.65)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(dir * 6, 1);
      ctx.quadraticCurveTo(dir * 20, -2, dir * 28, 2);
      ctx.stroke();
    }

    // Center satin knot
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.2, 6.8, 0, 0, TAU);
    if (fillP > 0.02) {
      const kg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 9);
      kg.addColorStop(0, "#fff2f7");
      kg.addColorStop(1, "#df94b0");
      ctx.fillStyle = kg;
      ctx.globalAlpha = 0.95 * fillP * bowFade;
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255, 248, 252, 0.9)";
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = 0.85 * bowFade;
    ctx.stroke();
  }

  ctx.restore();
}

function drawFloatingPetal(ctx, x, y, s, rot, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.72, -s * 0.45, s * 0.62, s * 0.68, 0, s);
  ctx.bezierCurveTo(-s * 0.62, s * 0.68, -s * 0.72, -s * 0.45, 0, -s);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
  ctx.lineWidth = 0.6;
  ctx.stroke();
  ctx.restore();
}

export function createFinaleBouquet(canvas, { onBloomComplete } = {}) {
  const ctx = canvas.getContext("2d", { alpha: true });
  let width = 0;
  let height = 0;
  let tulips = [];
  let leaves = [];
  let pollen = [];
  let floatingPetals = [];
  let constellation = [];
  let constellationLinks = [];
  let raf = 0;
  let running = false;
  let modalPaused = false;
  let startMs = 0;
  let pauseStartMs = 0;
  let pauseAccumMs = 0;
  let swayPausedAt = -1;
  let bloomDoneSent = false;
  let q = getQuality();
  let tieX = 0;
  let tieY = 0;
  let bouquetScale = 1;
  const spineScratch = new Float32Array(50);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width || window.innerWidth);
    height = Math.max(1, rect.height || window.innerHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    q = getQuality();

    tieX = width * 0.5;
    tieY = height * (q.mobile ? 0.84 : 0.83);
    bouquetScale = clamp(Math.min(width, height) / 760, 0.54, 1.04);

    for (const f of tulips) {
      f.baked = null;
      f.x = tieX + f.fan * (q.mobile ? 112 : 175) * bouquetScale;
      f.headY = height * (f.ny + (q.mobile ? 0.08 : 0.05));
      f.botX = tieX - f.fan * 26 * bouquetScale;
      f.botY = Math.min(height - 8, tieY + 78 * bouquetScale);
      f.scale = bouquetScale * f.scaleMul;
    }
    seedConstellation();
  }

  function seedConstellation() {
    const nPts = q.mobile ? 46 : 76;
    constellation = Array.from({ length: nPts }, (_, i) => ({
      x: width * (0.14 + hash01(i * 3.7 + 1) * 0.72),
      y: height * (0.36 + hash01(i * 7.3 + 2) * 0.54),
      r: 0.9 + hash01(i * 1.9) * 1.5,
      delay: hash01(i * 5.1) * 0.75,
      phase: i * 0.7
    }));
    constellationLinks = [];
    for (let i = 0; i < nPts; i++) {
      for (let j = i + 1; j < nPts; j++) {
        const d = Math.hypot(constellation[i].x - constellation[j].x, constellation[i].y - constellation[j].y);
        if (d > 24 && d < (q.mobile ? 76 : 110)) {
          constellationLinks.push([i, j, Math.max(constellation[i].delay, constellation[j].delay)]);
          if (constellationLinks.length >= (q.mobile ? 36 : 60)) break;
        }
      }
      if (constellationLinks.length >= (q.mobile ? 36 : 60)) break;
    }
  }

  function plantBouquet() {
    // 9-tulip hand-tied dome bouquet: pastel-pink (0), white (1), baby-blue (2)
    const specs = [
      { fan: -1.05, ny: 0.61, pal: 2, scaleMul: 0.84, delay: 1.55, seed: 1103 }, // baby-blue far left
      { fan: -0.70, ny: 0.55, pal: 0, scaleMul: 0.92, delay: 0.95, seed: 2207 }, // pastel-pink mid-left
      { fan: -0.40, ny: 0.59, pal: 1, scaleMul: 0.96, delay: 0.55, seed: 3313 }, // white front-left
      { fan: -0.22, ny: 0.50, pal: 2, scaleMul: 0.96, delay: 0.75, seed: 4409 }, // baby-blue upper-left
      { fan:  0.00, ny: 0.48, pal: 0, scaleMul: 1.06, delay: 0.25, seed: 5501 }, // center hero pink
      { fan:  0.24, ny: 0.51, pal: 1, scaleMul: 0.98, delay: 0.45, seed: 6619 }, // white upper-right
      { fan:  0.44, ny: 0.59, pal: 2, scaleMul: 0.95, delay: 1.15, seed: 7727 }, // baby-blue front-right
      { fan:  0.72, ny: 0.55, pal: 0, scaleMul: 0.92, delay: 1.35, seed: 8831 }, // pastel-pink mid-right
      { fan:  1.05, ny: 0.62, pal: 1, scaleMul: 0.84, delay: 1.75, seed: 9949 }  // white far right
    ];

    tulips = specs.map((s) => {
      const pal = PALETTES[s.pal];
      return {
        fan: s.fan,
        ny: s.ny,
        x: tieX + s.fan * (q.mobile ? 112 : 175) * bouquetScale,
        headY: height * (s.ny + (q.mobile ? 0.08 : 0.05)),
        botX: tieX - s.fan * 26 * bouquetScale,
        botY: Math.min(height - 8, tieY + 78 * bouquetScale),
        scaleMul: s.scaleMul,
        scale: bouquetScale * s.scaleMul,
        headRot: s.fan * 0.20,
        growth: q.reduced ? 1 : 0,
        delayMs: s.delay * 900,
        durationMs: 2650 + (s.seed % 4) * 140,
        sway: s.seed * 0.17,
        seed: s.seed,
        palette: s.pal,
        palGlow: pal.glow,
        tilt: mix(0.28, 0.42, hash01(s.seed + 53)),
        baked: null
      };
    });

    // 6 clasping bouquet leaves fanning from just above the ribbon tie
    leaves = [
      { dir: -1, ox: -8, oy: -28, bias: -0.26, seed: 12 },
      { dir:  1, ox:  8, oy: -28, bias:  0.26, seed: 24 },
      { dir: -1, ox: -14, oy: -52, bias: -0.10, seed: 36 },
      { dir:  1, ox:  14, oy: -52, bias:  0.10, seed: 48 },
      { dir: -1, ox: -6, oy: -12, bias: -0.40, seed: 60 },
      { dir:  1, ox:  6, oy: -12, bias:  0.40, seed: 72 }
    ];

    pollen = Array.from({ length: q.mobile ? 20 : 32 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: i % 4 === 0 ? 2.6 + Math.random() * 2.0 : 0.7 + Math.random() * 1.4,
      depth: i % 4 === 0 ? 0.35 : i % 3 === 0 ? 1.35 : 0.9,
      p: i,
      col: i % 2 === 0 ? "#fffaf4" : "#ffeaf2"
    }));

    floatingPetals = Array.from({ length: q.mobile ? 10 : 16 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.16 + Math.random() * 0.24,
      vy: 0.20 + Math.random() * 0.24,
      s: 4.5 + Math.random() * 4.5,
      rot: Math.random() * TAU,
      rotV: (Math.random() - 0.5) * 0.008,
      phase: Math.random() * TAU,
      alpha: 0.45 + Math.random() * 0.22,
      color: PALETTES[i % PALETTES.length].petalRgba
    }));

    bloomDoneSent = false;
    swayPausedAt = -1;
    pauseAccumMs = 0;
  }

  function drawConstellation(elapsed) {
    const fadeOut = 1 - smooth(2400, 4600, elapsed);
    const baseFade = Math.max(0.12, fadeOut);
    const openSec = elapsed / 1000;

    ctx.save();
    ctx.strokeStyle = "rgba(255, 248, 254, 0.45)";
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    for (let i = 0; i < constellationLinks.length; i++) {
      const [aIdx, bIdx, dSec] = constellationLinks[i];
      const lp = smooth(dSec + 0.1, dSec + 0.75, openSec);
      if (lp <= 0.02) continue;
      const a = constellation[aIdx];
      const b = constellation[bIdx];
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(mix(a.x, b.x, lp), mix(a.y, b.y, lp));
    }
    ctx.globalAlpha = 0.48 * baseFade;
    ctx.stroke();

    ctx.fillStyle = "#fffaf6";
    for (let i = 0; i < constellation.length; i++) {
      const p = constellation[i];
      const pp = smooth(p.delay, p.delay + 0.5, openSec);
      if (pp <= 0.02) continue;
      ctx.globalAlpha = (0.35 + 0.45 * Math.sin(openSec * 2 + p.phase)) * pp * baseFade;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function frame(time) {
    if (!running) return;
    if (!startMs) startMs = time;
    if (modalPaused) return;

    const elapsed = time - startMs - pauseAccumMs;
    ctx.clearRect(0, 0, width, height);

    // Subtle atmospheric radial aura behind the bouquet
    const aura = ctx.createRadialGradient(tieX, height * 0.60, 12, tieX, height * 0.60, Math.min(width, height) * 0.48);
    aura.addColorStop(0, "rgba(255, 240, 248, 0.28)");
    aura.addColorStop(0.55, "rgba(214, 234, 248, 0.12)");
    aura.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    // Brief 550ms serene breath right as bouquet finishes blooming before unified sway resumes
    let swayTime = time;
    if (swayPausedAt >= 0) {
      const sincePause = time - swayPausedAt;
      if (sincePause < 550) {
        swayTime = swayPausedAt;
      } else {
        swayTime = time - 550;
      }
    }

    // Gentle camera pullback (1.16 -> 1.00 over first 4.2s)
    const pullback = q.reduced ? 1.0 : mix(1.16, 1.0, easeOutCubic(elapsed / 4200));

    ctx.save();
    if (pullback !== 1.0) {
      ctx.translate(tieX, tieY * 0.92);
      ctx.scale(pullback, pullback);
      ctx.translate(-tieX, -tieY * 0.92);
    }

    if (!q.reduced) {
      drawConstellation(elapsed);
    }

    // Background bokeh pollen
    ctx.save();
    for (let i = 0; i < pollen.length; i++) {
      const p = pollen[i];
      const t = q.reduced ? 0 : swayTime;
      const px = p.x + Math.sin(t * 0.00038 + p.p) * 14;
      const py = (p.y - t * 0.008 * p.depth) % height;
      ctx.globalAlpha = p.depth < 0.5 ? 0.14 : 0.28 + 0.12 * Math.sin(t * 0.002 + p.p);
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.arc(px, py < 0 ? py + height : py, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    const unifiedSway = q.reduced ? 0 : Math.sin(swayTime * 0.00095) * 6.5 * bouquetScale;

    // Step 3: Bouquet leaves framing the stem bundle
    const leafProg = q.reduced ? 1 : smooth(1000, 2400, elapsed);
    if (leafProg > 0.01) {
      const leafSway = q.reduced ? 0 : Math.sin(swayTime * 0.00095) * 0.025;
      for (let i = 0; i < leaves.length; i++) {
        const lf = leaves[i];
        drawBouquetLeaf(
          ctx,
          tieX + lf.ox * bouquetScale + unifiedSway * 0.2,
          tieY + lf.oy * bouquetScale,
          lf.dir,
          bouquetScale,
          leafProg,
          lf.seed,
          q,
          lf.bias + leafSway
        );
      }
    }

    // Steps 1-6: Stems + progressive staggered tulip blooms
    let bakedThisFrame = false;
    let allBloomed = tulips.length > 0;

    for (let i = 0; i < tulips.length; i++) {
      const f = tulips[i];
      if (f.growth < 1) {
        if (q.reduced) {
          f.growth = 1;
        } else if (elapsed >= f.delayMs) {
          f.growth = clamp((elapsed - f.delayMs) / f.durationMs, 0, 1);
        }
      }
      if (f.growth < 1) allBloomed = false;
      if (f.growth <= 0.001) continue;

      const organic = q.reduced ? 0 : Math.sin(swayTime * 0.0012 + f.sway) * 2.8 * f.scale;
      const swayShift = (unifiedSway + organic) * smooth(0.35, 1.0, f.growth);

      drawConvergingStem(ctx, f, tieX, tieY, f.growth, swayShift, q, spineScratch);

      const bloomProgress = smooth(0.36, 0.92, f.growth);
      const openProgress = smooth(0.44, 1.0, f.growth);
      const detail = smooth(0.34, 0.98, f.growth);

      if (bloomProgress <= 0.01) continue;

      const hx = f.x + swayShift;
      const hy = f.headY;

      if (f.growth >= 1 && !f.baked && !bakedThisFrame) {
        f.baked = bakeTulipHead(f, q);
        bakedThisFrame = true;
      }

      if (f.baked) {
        const b = f.baked;
        const rot = f.headRot + swayShift * 0.004;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(rot);
        ctx.drawImage(b.canvas, -b.anchorX, -b.anchorY, b.w, b.h);

        const pal = PALETTES[f.palette];
        const liveHairCount = Math.floor(q.hairs * 0.42);
        for (let pIdx = 0; pIdx < b.rimPetals.length; pIdx++) {
          const rp = b.rimPetals[pIdx];
          drawPetalHairs(ctx, rp.surf, rp.o, liveHairCount, pal, 1, 1, q.reduced ? 0 : swayTime);
        }
        ctx.restore();
      } else {
        const pal = PALETTES[f.palette];
        const rot = f.headRot + swayShift * 0.004;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(rot);
        const petals = buildHeadPetals(0, 0, f.scale, bloomProgress, openProgress, f.tilt, f.sway, f.seed);
        for (let pIdx = 0; pIdx < petals.length; pIdx++) {
          if (petals[pIdx].zSort < 0) drawTulipPetal(ctx, petals[pIdx], q, pal, detail, swayTime, false);
        }
        drawInnerStamens(ctx, 0, 0, f.scale, openProgress, detail, pal, swayTime);
        for (let pIdx = 0; pIdx < petals.length; pIdx++) {
          if (petals[pIdx].zSort >= 0) drawTulipPetal(ctx, petals[pIdx], q, pal, detail, swayTime, false);
        }
        ctx.restore();
      }
    }

    // Step 7: Delicate ribbon forms progressively around gathered stems
    const ribbonProg = q.reduced ? 1 : smooth(3500, 4700, elapsed);
    drawBouquetRibbon(ctx, tieX, tieY, bouquetScale, ribbonProg, unifiedSway);

    // Step 8: Brief serene pause beat + fire post-bloom reveal callback once bouquet + ribbon finish
    if (!bloomDoneSent && allBloomed && (q.reduced || (ribbonProg >= 1 && elapsed >= 4750))) {
      bloomDoneSent = true;
      swayPausedAt = time;
      if (onBloomComplete) onBloomComplete();
    }

    // Floating individual petals
    if (!q.reduced) {
      for (let i = 0; i < floatingPetals.length; i++) {
        const fp = floatingPetals[i];
        fp.x += fp.vx + Math.sin(swayTime * 0.0008 + fp.phase) * 0.22;
        fp.y += fp.vy;
        fp.rot += fp.rotV;
        if (fp.y > height + 20) fp.y = -18;
        if (fp.x > width + 20) fp.x = -18;
        if (fp.x < -24) fp.x = width + 18;
        drawFloatingPetal(ctx, fp.x, fp.y, fp.s, fp.rot, fp.color, fp.alpha);
      }
    }

    ctx.restore();

    if (!q.reduced) {
      raf = requestAnimationFrame(frame);
    }
  }

  function start() {
    resize();
    plantBouquet();
    startMs = 0;
    modalPaused = false;
    running = true;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    modalPaused = false;
    cancelAnimationFrame(raf);
  }

  function setPaused(paused) {
    if (!running) return;
    if (paused && !modalPaused) {
      modalPaused = true;
      pauseStartMs = performance.now();
      cancelAnimationFrame(raf);
    } else if (!paused && modalPaused) {
      modalPaused = false;
      pauseAccumMs += performance.now() - pauseStartMs;
      raf = requestAnimationFrame(frame);
    }
  }

  function onResize() {
    if (!running && tulips.length === 0) return;
    resize();
    if (q.reduced && running) frame(0);
  }

  window.addEventListener("resize", onResize);

  return {
    start,
    stop,
    setPaused,
    destroy() {
      stop();
      window.removeEventListener("resize", onResize);
    }
  };
}
