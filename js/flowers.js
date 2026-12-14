/**
 * Point-line / filament tulips for Malika's garden & finale garden.
 *
 * Foundation from Anas1505/flower-point-lines (index.html & index.js):
 * - Parametric 3D petalSurface() with midrib curvature integration, cupping, keel & ruffles
 * - Surface normal lighting (LIGHT) for thousands of batched point-cloud points (PTS)
 * - Luminous translucent pastel gradients & internal radial shading
 * - Fine longitudinal filaments, curved veins, horizontal point-lines & gossamer connections (CONN)
 * - Fuzzy drifting edge cilia hairs (HAIR)
 * - 9-step progressive artistic construction:
 *   points appear -> connect into fine lines -> stem grows -> leaves grow ->
 *   petal outlines -> internal filaments -> colour & point-cloud detail ->
 *   tulip opens -> organic wind sway & petal rotation
 * - Interactive hover response, click-to-rebloom, multi-layer parallax & finale post-bloom reveal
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

// Four signature pastel tulip palettes:
// 0: Baby-pink, 1: Creamy white, 2: Pastel-blue, 3: Soft lavender
const PALETTES = [
  {
    name: "baby-pink",
    heart: "#cf759a",
    mid: "#f4b7cf",
    upper: "#ffdeeb",
    rim: "#fff6fa",
    vein: "#e390b3",
    pointLight: [255, 240, 248],
    pointMid: [244, 178, 206],
    hair: "rgba(255, 242, 248,",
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
    name: "pastel-blue",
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
  },
  {
    name: "soft-lavender",
    heart: "#9b82cc",
    mid: "#cbb8ec",
    upper: "#e7dcfa",
    rim: "#faf7ff",
    vein: "#af98dc",
    pointLight: [246, 238, 255],
    pointMid: [204, 184, 240],
    hair: "rgba(248, 242, 255,",
    glow: "#e6daff",
    petalRgba: "rgba(218, 200, 246, 0.62)"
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
    horizLines: mobile ? 96 : 168,
    surfPts: mobile ? 360 : 620, // ~2,160 to 3,720 points per bloomed tulip!
    hairs: mobile ? 68 : 116,
    connLines: mobile ? 22 : 36,
    leafLongi: mobile ? 10 : 14,
    leafCross: mobile ? 20 : 28,
    stemStrands: mobile ? 9 : 13,
    maxFlowers: mobile ? 12 : 18
  };
}

/**
 * 3D parametric petal surface adapted from Anas1505/flower-point-lines (index.html).
 */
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
    const px = p[0];
    const py = p[1];
    const pz = p[2];
    const yUp = pz * ctilt + py * stilt;
    const depth = py * ctilt - pz * stilt;
    out[0] = o.cx + px;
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
    const rx = n[0];
    return nz < 0 ? [-rx, -ny, -nz] : [rx, ny, nz];
  }

  return { project, normalAt, width };
}

const _pt = [0, 0, 0];
const _pt2 = [0, 0, 0];

// Pre-allocated buckets for batched high-density point cloud rendering (zero allocations per frame)
const _bx = [new Float32Array(700), new Float32Array(700), new Float32Array(700), new Float32Array(700)];
const _by = [new Float32Array(700), new Float32Array(700), new Float32Array(700), new Float32Array(700)];
const _br = [new Float32Array(700), new Float32Array(700), new Float32Array(700), new Float32Array(700)];
const _bc = [0, 0, 0, 0];

function tracePetalContour(ctx, surf, uMax, rows) {
  ctx.beginPath();
  for (let i = 0; i <= rows; i++) {
    const u = (i / rows) * uMax;
    surf.project(u, -1, _pt);
    if (i === 0) ctx.moveTo(_pt[0], _pt[1]);
    else ctx.lineTo(_pt[0], _pt[1]);
  }
  const tipSteps = 8;
  for (let j = 1; j <= tipSteps; j++) {
    const v = -1 + (j / tipSteps) * 2;
    surf.project(uMax, v, _pt);
    ctx.lineTo(_pt[0], _pt[1]);
  }
  for (let i = rows - 1; i >= 0; i--) {
    const u = (i / rows) * uMax;
    surf.project(u, 1, _pt);
    ctx.lineTo(_pt[0], _pt[1]);
  }
  ctx.closePath();
}

/**
 * Progressive point-line petal rendering:
 * outline -> internal longitudinal filaments -> horizontal point-lines & gossamer weave ->
 * translucent gradient body -> batched thousands of normal-lit PTS points -> glowing rim & cilia.
 */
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

  // 1. Translucent pastel gradient wash (kept luminous so points & filaments remain the visual hero)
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
    if (o.isInner) {
      shade.addColorStop(0, "rgba(255, 255, 255, 0.22)");
      shade.addColorStop(0.55, "rgba(180, 140, 175, 0.06)");
      shade.addColorStop(1, "rgba(70, 50, 95, 0.16)");
    } else {
      shade.addColorStop(0, "rgba(255, 255, 255, 0.18)");
      shade.addColorStop(0.6, "rgba(120, 90, 140, 0.04)");
      shade.addColorStop(1, "rgba(65, 45, 90, 0.15)");
    }
    ctx.globalAlpha = bodyP;
    ctx.fillStyle = shade;
    ctx.fillRect(
      Math.min(bx, tx) - o.W * 2.2,
      Math.min(by, ty) - o.L * 0.4,
      o.W * 4.4,
      o.L * 1.6
    );
  }

  // 2. Fine longitudinal veins & filaments (line-by-line upward)
  if (longiP > 0.01) {
    ctx.lineCap = "round";
    const uDraw = uMax * clamp(longiP * 1.15, 0.08, 1);
    for (let c = 0; c <= cols; c++) {
      const v = (c / cols) * 2 - 1;
      const edge = Math.abs(v);
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        const u = (r / rows) * uDraw;
        surf.project(u, v, _pt);
        if (r === 0) ctx.moveTo(_pt[0], _pt[1]);
        else ctx.lineTo(_pt[0], _pt[1]);
      }
      ctx.strokeStyle = edge > 0.72 ? pal.rim : edge < 0.14 ? pal.vein : pal.upper;
      ctx.globalAlpha = mix(0.56, 0.24, edge) * longiP;
      ctx.lineWidth = (edge < 0.08 ? 1.05 : 0.5) * o.scale;
      ctx.stroke();
    }
  }

  // 3. Fine horizontal point-lines & gossamer diagonal weave connections (CONN)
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
      const v0 = clamp(vc - span * 0.5, -0.98, 0.98);
      const v1 = clamp(vc + span * 0.5, -0.98, 0.98);
      surf.project(u, v0, _pt);
      surf.project(u, v1, _pt2);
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

  // 4. Batched thousands of normal-lit luminous surface points (PTS from index.html)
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

  // 5. Glowing petal edge & early construction points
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
    const dx = (_pt2[0] - _pt[0]) * lenMul + drift;
    const dy = (_pt2[1] - _pt[1]) * lenMul - 0.9 * o.scale;
    ctx.strokeStyle = `${pal.hair}${0.16 + r2 * 0.36})`;
    ctx.lineWidth = (0.30 + r1 * 0.34) * o.scale;
    ctx.beginPath();
    ctx.moveTo(_pt[0], _pt[1]);
    ctx.lineTo(_pt[0] + dx, _pt[1] + dy);
    ctx.stroke();
  }
  ctx.restore();
}

function buildHeadPetals(cx, cy, scale, bloom, openAmt, tilt, swayPhase, seed) {
  const L = 86 * scale;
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

function drawTulipLeaf(ctx, x, y, dir, scale, progress, seed, q, angleWobble = 0) {
  if (progress <= 0.01) return;
  const len = (118 + (seed % 5) * 8) * scale * progress;
  const o = {
    L: len,
    W: 25 * scale * (0.45 + 0.55 * progress),
    az: dir > 0 ? 0.14 : Math.PI - 0.14,
    tilt: 0.12,
    phi0: mix(0.28, 0.62, progress) + angleWobble,
    a1: 0.48 * progress,
    a2: 0.22 * progress,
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
    g.addColorStop(0, "#4f724a");
    g.addColorStop(0.45, "#74986a");
    g.addColorStop(0.85, "#a3c094");
    g.addColorStop(1, "#cfe3c4");
    ctx.globalAlpha = 0.62 * fillFade;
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

function drawStemAndGuides(ctx, flower, growth, time, q, spineOut) {
  const { x, headY, baseY, scale, sway, windFreq, seed, palGlow } = flower;
  const ptP = smooth(0.0, 0.14, growth);
  const lineP = smooth(0.07, 0.24, growth);
  const stemP = smooth(0.14, 0.44, growth);

  const swayAmp = smooth(0.3, 1.0, growth) * (1 + flower.hover * 0.32);
  const gust =
    Math.sin(time * windFreq + sway) * 7.2 +
    Math.sin(time * (windFreq * 1.65) + sway * 1.8) * 2.4;
  const move = gust * scale * swayAmp;

  // Stages 1 & 2: Individual points appear -> points connect into delicate filament lines
  if (growth < 0.36) {
    const fade = 1 - smooth(0.22, 0.36, growth);
    const maxPt = Math.floor(ptP * 14);
    ctx.save();
    if (lineP > 0.02 && maxPt >= 1) {
      ctx.beginPath();
      const maxLink = Math.min(14, lineP * 14);
      for (let i = 0; i <= Math.floor(maxLink); i++) {
        const t = i / 14;
        const px = x + Math.sin(t * 5 + sway) * 1.8 * scale;
        const py = mix(baseY, headY, t);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "rgba(255, 250, 248, 0.65)";
      ctx.globalAlpha = fade * lineP;
      ctx.lineWidth = 0.85 * scale;
      ctx.stroke();
    }

    for (let i = 0; i <= maxPt; i++) {
      const t = i / 14;
      const py = mix(baseY, headY, t);
      const px = x + Math.sin(t * 5 + sway) * 1.8 * scale;
      ctx.fillStyle = i === 14 ? palGlow : "rgba(255, 252, 248, 0.9)";
      ctx.globalAlpha = fade * (0.45 + 0.55 * ptP);
      ctx.beginPath();
      ctx.arc(px, py, (i % 3 === 0 ? 1.65 : 1.1) * scale, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  const n = 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    spineOut[i * 2] = x + move * t * t + Math.sin(t * 4.5 + sway) * 1.8 * scale * stemP;
    spineOut[i * 2 + 1] = mix(baseY, headY, t * stemP);
  }

  if (stemP <= 0.01) return move;

  ctx.save();
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(spineOut[0], spineOut[1]);
  for (let i = 1; i <= n; i++) {
    ctx.lineTo(spineOut[i * 2], spineOut[i * 2 + 1]);
  }
  const sg = ctx.createLinearGradient(x - 4 * scale, baseY, x + 4 * scale, headY);
  sg.addColorStop(0, "#4b6c46");
  sg.addColorStop(0.55, "#709467");
  sg.addColorStop(1, "#9cc091");
  ctx.strokeStyle = sg;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 5.0 * scale;
  ctx.stroke();

  const strands = q.stemStrands;
  for (let s = 0; s < strands; s++) {
    const u = s / (strands - 1) - 0.5;
    const off = u * 5.8 * scale;
    const isLight = u < -0.15;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const px = spineOut[i * 2] + off + Math.sin(i * 0.45 + s) * 0.35 * scale;
      const py = spineOut[i * 2 + 1];
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = isLight ? "#cde4c2" : "#557750";
    ctx.globalAlpha = isLight ? 0.55 : 0.38;
    ctx.lineWidth = 0.55 * scale;
    ctx.stroke();
  }

  for (let i = 1; i < n; i += 2) {
    const px = spineOut[i * 2];
    const py = spineOut[i * 2 + 1];
    ctx.beginPath();
    ctx.moveTo(px - 2.6 * scale, py);
    ctx.lineTo(px + 2.6 * scale, spineOut[(i + 1) * 2 + 1]);
    ctx.strokeStyle = "#e6f4de";
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 0.32 * scale;
    ctx.stroke();
  }
  ctx.restore();

  const leafP = smooth(0.22, 0.56, growth);
  if (leafP > 0.01) {
    const leafWobble = Math.sin(time * (windFreq * 0.88) + seed) * 0.032;
    drawTulipLeaf(ctx, spineOut[12], spineOut[13], -1, scale, leafP, seed + 3, q, leafWobble);
    drawTulipLeaf(ctx, spineOut[20], spineOut[21], 1, scale, leafP, seed + 11, q, -leafWobble);
  }

  return move;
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
  octx.globalAlpha = 0.24;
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

function drawDreamyGardenBackground(ctx, width, height, time, camX, camY) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#b8a8dc");
  sky.addColorStop(0.42, "#c3bde8");
  sky.addColorStop(0.75, "#aec2e4");
  sky.addColorStop(1, "#8faad6");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const mistX = width * 0.5 + camX * 0.28;
  const mistY = height * 0.44 + camY * 0.28;
  const mist = ctx.createRadialGradient(mistX, mistY, 20, mistX, mistY, Math.max(width, height) * 0.68);
  mist.addColorStop(0, "rgba(255, 240, 248, 0.28)");
  mist.addColorStop(0.55, "rgba(244, 212, 228, 0.14)");
  mist.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(116, 152, 126, 0.14)";
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.80 + camY * 0.2);
  ctx.quadraticCurveTo(width * 0.35 + camX * 0.2, height * 0.74, width * 0.65 + camX * 0.2, height * 0.79);
  ctx.quadraticCurveTo(width * 0.85, height * 0.82, width, height * 0.77 + camY * 0.2);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  const earth = ctx.createLinearGradient(0, height * 0.72, 0, height);
  earth.addColorStop(0, "rgba(116, 152, 118, 0)");
  earth.addColorStop(0.55, "rgba(104, 144, 112, 0.22)");
  earth.addColorStop(1, "rgba(82, 120, 96, 0.42)");
  ctx.fillStyle = earth;
  ctx.fillRect(0, height * 0.72, width, height * 0.28);

  ctx.save();
  ctx.lineWidth = 0.55;
  for (let i = 0; i < 40; i++) {
    const x = hash01(i + 10) * width + camX * 0.22;
    const y = hash01(i + 500) * height * 0.85 + camY * 0.22;
    const len = 18 + hash01(i + 900) * 58;
    const drift = Math.sin(time * 0.0007 + i) * 2.5;
    ctx.strokeStyle = `rgba(255, 250, 254, ${0.05 + hash01(i + 200) * 0.07})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + drift);
    ctx.stroke();
  }
  ctx.restore();
}

export function createGarden(canvas, { countEl, maxEl, preset = "garden", onBloomComplete } = {}) {
  const ctx = canvas.getContext("2d", { alpha: preset === "bouquet" });
  let width = 0;
  let height = 0;
  let flowers = [];
  let pollen = [];
  let floatingPetals = [];
  let constellation = [];
  let constellationLinks = [];
  let ripples = [];
  let raf = 0;
  let running = false;
  let startMs = 0;
  let bloomDoneSent = false;
  let q = getQuality();
  let nextPalette = 0;
  const spineScratch = new Float32Array(50);

  const pointer = { tx: 0, ty: 0, cx: 0, cy: 0, rawX: -9999, rawY: -9999 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width || window.innerWidth);
    height = Math.max(1, rect.height || window.innerHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    q = getQuality();
    const baseScale = clamp(Math.min(width, height) / 760, 0.56, 1.14);
    for (const f of flowers) {
      f.baked = null;
      f.x = f.nx * width;
      f.headY = f.ny * height;
      f.scale = baseScale * mix(0.90, 1.12, hash01(f.seed + 17)) * f.scaleMul;
      const idealBase = f.headY + (preset === "bouquet" ? 210 : 250) * f.scale;
      f.baseY = Math.min(height - 6, Math.max(idealBase, height * 0.88));
    }
    if (preset === "bouquet") seedConstellation();
  }

  function seedConstellation() {
    const nPts = q.mobile ? 48 : 80;
    constellation = Array.from({ length: nPts }, (_, i) => ({
      x: width * (0.08 + hash01(i * 3.7 + 1) * 0.84),
      y: height * (0.28 + hash01(i * 7.3 + 2) * 0.64),
      r: 0.9 + hash01(i * 1.9) * 1.5,
      delay: hash01(i * 5.1) * 0.9,
      phase: i * 0.7
    }));
    constellationLinks = [];
    for (let i = 0; i < nPts; i++) {
      for (let j = i + 1; j < nPts; j++) {
        const d = Math.hypot(constellation[i].x - constellation[j].x, constellation[i].y - constellation[j].y);
        if (d > 24 && d < (q.mobile ? 76 : 112)) {
          constellationLinks.push([i, j, Math.max(constellation[i].delay, constellation[j].delay)]);
          if (constellationLinks.length >= (q.mobile ? 38 : 64)) break;
        }
      }
      if (constellationLinks.length >= (q.mobile ? 38 : 64)) break;
    }
  }

  function makeFlower(x, headY, seed, paletteIdx, scaleMul = 1, delaySec = 0) {
    const baseScale = clamp(Math.min(width, height) / 760, 0.56, 1.14);
    const scale = baseScale * mix(0.90, 1.12, hash01(seed + 17)) * scaleMul;
    const idealBase = headY + (preset === "bouquet" ? 210 : 250) * scale;
    const pal = PALETTES[paletteIdx % PALETTES.length];
    return {
      x,
      headY,
      nx: x / Math.max(1, width),
      ny: headY / Math.max(1, height),
      scaleMul,
      baseY: Math.min(height - 6, Math.max(idealBase, height * 0.88)),
      scale,
      depth: mix(0.84, 1.16, hash01(seed + 29)),
      growth: q.reduced ? 1 : 0,
      delayMs: delaySec * 1000,
      sway: seed * 0.17,
      windFreq: mix(0.00085, 0.00125, hash01(seed + 71)),
      speed: preset === "bouquet" ? 0.78 + (seed % 4) * 0.05 : 0.56 + (seed % 5) * 0.055,
      seed,
      palette: paletteIdx % PALETTES.length,
      palGlow: pal.glow,
      tilt: mix(0.28, 0.44, hash01(seed + 53)),
      hover: 0,
      pulse: 0,
      baked: null
    };
  }

  function plantInitial() {
    if (preset === "bouquet") {
      // Full 9-tulip layered finale garden constructed organically across depths
      flowers = [
        makeFlower(width * 0.10, height * 0.73, 1103, 2, 0.82, 0.90), // pastel-blue left edge
        makeFlower(width * 0.20, height * 0.66, 3313, 3, 0.90, 0.65), // soft lavender
        makeFlower(width * 0.30, height * 0.72, 2207, 0, 0.94, 0.45), // baby-pink
        makeFlower(width * 0.40, height * 0.62, 5501, 1, 0.98, 0.35), // white
        makeFlower(width * 0.50, height * 0.59, 4409, 0, 1.08, 0.25), // center baby-pink hero
        makeFlower(width * 0.60, height * 0.63, 6619, 2, 0.98, 0.55), // pastel-blue
        makeFlower(width * 0.70, height * 0.71, 7727, 1, 0.94, 0.75), // creamy white
        makeFlower(width * 0.80, height * 0.66, 8831, 3, 0.90, 0.95), // soft lavender
        makeFlower(width * 0.90, height * 0.73, 9949, 0, 0.82, 1.15)  // baby-pink right edge
      ];
      seedConstellation();
      nextPalette = 0;
    } else {
      flowers = [
        makeFlower(width * 0.18, height * 0.58, 1103, 0, 0.96, 0.0),
        makeFlower(width * 0.40, height * 0.49, 4409, 1, 1.05, 0.32),
        makeFlower(width * 0.62, height * 0.51, 7721, 2, 1.02, 0.62),
        makeFlower(width * 0.83, height * 0.59, 9941, 3, 0.95, 0.92)
      ];
      nextPalette = 0;
    }

    pollen = Array.from({ length: q.mobile ? 20 : 34 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: i % 4 === 0 ? 2.6 + Math.random() * 2.2 : 0.7 + Math.random() * 1.4,
      depth: i % 4 === 0 ? 0.35 : i % 3 === 0 ? 1.35 : 0.9,
      p: i,
      col: i % 2 === 0 ? "#fffaf4" : "#ffeaf2"
    }));

    const petalCount = preset === "bouquet" ? (q.mobile ? 12 : 18) : (q.mobile ? 6 : 10);
    floatingPetals = Array.from({ length: petalCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.18 + Math.random() * 0.25,
      vy: 0.22 + Math.random() * 0.26,
      s: 4.5 + Math.random() * 4.5,
      rot: Math.random() * TAU,
      rotV: (Math.random() - 0.5) * 0.009,
      phase: Math.random() * TAU,
      burst: false,
      alpha: 0.48 + Math.random() * 0.22,
      color: PALETTES[i % PALETTES.length].petalRgba
    }));

    ripples = [];
    bloomDoneSent = false;
    updateCount();
  }

  function updateCount() {
    if (countEl) countEl.textContent = String(flowers.length);
    if (maxEl) maxEl.textContent = String(q.maxFlowers);
  }

  function hitTestFlower(x, y) {
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      if (f.growth < 0.72) continue;
      const d = Math.hypot(x - f.x, y - (f.headY - 22 * f.scale));
      if (d < 56 * f.scale && d < bestDist) {
        best = f;
        bestDist = d;
      }
    }
    return best;
  }

  function triggerFlowerRebloom(f) {
    f.pulse = 1;
    ripples.push({ x: f.x, y: f.headY - 18 * f.scale, age: 0, pal: f.palGlow });
    for (let k = 0; k < 2; k++) {
      if (floatingPetals.length < 24) {
        floatingPetals.push({
          x: f.x + (k === 0 ? -10 : 10),
          y: f.headY - 20 * f.scale,
          vx: (k === 0 ? -0.35 : 0.35) + (Math.random() - 0.5) * 0.2,
          vy: -0.35 - Math.random() * 0.2,
          s: 5.5 + Math.random() * 3,
          rot: Math.random() * TAU,
          rotV: (Math.random() - 0.5) * 0.025,
          phase: Math.random() * TAU,
          burst: true,
          alpha: 0.78,
          color: PALETTES[f.palette].petalRgba
        });
      }
    }
  }

  function addAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    const hit = hitTestFlower(px, py);
    if (hit) {
      triggerFlowerRebloom(hit);
      return true;
    }

    if (flowers.length >= q.maxFlowers) return false;
    const x = clamp(px, width * 0.07, width * 0.93);
    const y = clamp(py, height * 0.36, height * 0.74);
    const seed = (Date.now() + flowers.length * 131) >>> 0;
    const palIdx = nextPalette % PALETTES.length;
    nextPalette++;
    flowers.push(makeFlower(x, y, seed, palIdx, 1, 0));
    ripples.push({ x, y: Math.min(height - 20, y + 185), age: 0, pal: PALETTES[palIdx].glow });
    updateCount();
    return true;
  }

  function drawFinaleConstellation(elapsed, camX, camY) {
    const fadeOut = 1 - smooth(2400, 4800, elapsed);
    const baseFade = Math.max(0.14, fadeOut);
    const openSec = elapsed / 1000;

    ctx.save();
    ctx.strokeStyle = "rgba(255, 248, 254, 0.42)";
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    for (let i = 0; i < constellationLinks.length; i++) {
      const [aIdx, bIdx, dSec] = constellationLinks[i];
      const lp = smooth(dSec + 0.15, dSec + 0.85, openSec);
      if (lp <= 0.02) continue;
      const a = constellation[aIdx];
      const b = constellation[bIdx];
      ctx.moveTo(a.x + camX * 0.5, a.y + camY * 0.5);
      ctx.lineTo(mix(a.x, b.x, lp) + camX * 0.5, mix(a.y, b.y, lp) + camY * 0.5);
    }
    ctx.globalAlpha = 0.48 * baseFade;
    ctx.stroke();

    ctx.fillStyle = "#fffaf6";
    for (let i = 0; i < constellation.length; i++) {
      const p = constellation[i];
      const pp = smooth(p.delay, p.delay + 0.55, openSec);
      if (pp <= 0.02) continue;
      ctx.globalAlpha = (0.35 + 0.45 * Math.sin(openSec * 2 + p.phase)) * pp * baseFade;
      ctx.beginPath();
      ctx.arc(p.x + camX * 0.5, p.y + camY * 0.5, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function frame(time) {
    if (!running) return;
    if (!startMs) startMs = time;
    const elapsed = time - startMs;

    pointer.cx += (pointer.tx - pointer.cx) * 0.05;
    pointer.cy += (pointer.ty - pointer.cy) * 0.05;
    const camX = q.reduced ? 0 : Math.sin(time * 0.00028) * 9 - pointer.cx * 14;
    const camY = q.reduced ? 0 : Math.cos(time * 0.00022) * 5 - pointer.cy * 9;

    const pullback =
      preset === "bouquet" && !q.reduced
        ? mix(1.20, 1.0, easeOutCubic(elapsed / 4600))
        : 1.0;

    if (preset === "bouquet") {
      ctx.clearRect(0, 0, width, height);
    } else {
      drawDreamyGardenBackground(ctx, width, height, time, camX, camY);
    }

    ctx.save();
    if (pullback !== 1.0) {
      ctx.translate(width * 0.5, height * 0.72);
      ctx.scale(pullback, pullback);
      ctx.translate(-width * 0.5, -height * 0.72);
    }

    if (preset === "bouquet" && !q.reduced) {
      drawFinaleConstellation(elapsed, camX, camY);
    }

    // Multi-depth glowing pollen & bokeh
    ctx.save();
    for (let i = 0; i < pollen.length; i++) {
      const p = pollen[i];
      const t = q.reduced ? 0 : time;
      const px = p.x + Math.sin(t * 0.00038 + p.p) * 16 + camX * p.depth;
      const py = ((p.y - t * 0.009 * p.depth) % height) + camY * p.depth;
      const yy = py < 0 ? py + height : py;
      ctx.globalAlpha = p.depth < 0.5 ? 0.14 : 0.28 + 0.12 * Math.sin(t * 0.002 + p.p);
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.arc(px, yy, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.age += 0.024;
      if (rp.age >= 1) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = rp.pal;
      ctx.globalAlpha = (1 - rp.age) * 0.65;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(rp.x + camX, rp.y + camY, 12 + rp.age * 34, 4 + rp.age * 11, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    let bakedThisFrame = false;
    let allBloomed = flowers.length > 0;

    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      if (f.growth < 1) {
        if (q.reduced) {
          f.growth = 1;
        } else if (elapsed >= f.delayMs) {
          f.growth = Math.min(1, f.growth + 0.0078 * f.speed);
        }
      }
      if (f.growth < 1) allBloomed = false;
      if (f.growth <= 0.001) continue;

      const isHovered =
        !q.reduced &&
        pointer.rawX >= 0 &&
        Math.hypot(pointer.rawX - f.x, pointer.rawY - (f.headY - 20 * f.scale)) < 56 * f.scale;
      f.hover += ((isHovered ? 1 : 0) - f.hover) * 0.08;
      if (f.pulse > 0) f.pulse = Math.max(0, f.pulse - 0.022);

      const pxShift = camX * f.depth;
      const pyShift = camY * f.depth;

      ctx.save();
      ctx.translate(pxShift, pyShift);

      const move = drawStemAndGuides(ctx, f, f.growth, q.reduced ? 0 : time, q, spineScratch);
      const bloomProgress = smooth(0.34, 0.92, f.growth);
      const openProgress = smooth(0.44, 1.0, f.growth);
      const detail = smooth(0.32, 0.98, f.growth);

      if (bloomProgress > 0.01) {
        const hx = f.x + move;
        const hy = f.headY - f.hover * 3.5 * f.scale;

        if (f.growth >= 1 && !f.baked && !bakedThisFrame) {
          f.baked = bakeTulipHead(f, q);
          bakedThisFrame = true;
        }

        if (f.baked) {
          const b = f.baked;
          const breath = q.reduced
            ? 1
            : 1 +
              0.015 * Math.sin(time * 0.0014 + f.sway) +
              f.hover * 0.045 +
              Math.sin(f.pulse * Math.PI) * 0.08;
          const petalRot = move * 0.0048 + (q.reduced ? 0 : Math.sin(time * 0.0011 + f.sway) * 0.024);

          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(petalRot);
          ctx.scale(breath, breath);

          if (f.hover > 0.03 || f.pulse > 0.03) {
            const glowAmt = Math.max(f.hover * 0.35, Math.sin(f.pulse * Math.PI) * 0.55);
            const hGlow = ctx.createRadialGradient(0, -34 * f.scale, 6, 0, -34 * f.scale, 76 * f.scale);
            hGlow.addColorStop(0, f.palGlow);
            hGlow.addColorStop(1, "rgba(255,255,255,0)");
            ctx.save();
            ctx.globalAlpha = glowAmt;
            ctx.fillStyle = hGlow;
            ctx.beginPath();
            ctx.arc(0, -34 * f.scale, 76 * f.scale, 0, TAU);
            ctx.fill();
            ctx.restore();
          }

          ctx.drawImage(b.canvas, -b.anchorX, -b.anchorY, b.w, b.h);

          const pal = PALETTES[f.palette];
          const liveHairCount = Math.floor(q.hairs * 0.42);
          for (let pIdx = 0; pIdx < b.rimPetals.length; pIdx++) {
            const rp = b.rimPetals[pIdx];
            drawPetalHairs(ctx, rp.surf, rp.o, liveHairCount, pal, 1, 1, q.reduced ? 0 : time);
          }
          ctx.restore();
        } else {
          const pal = PALETTES[f.palette];
          const petals = buildHeadPetals(hx, hy, f.scale, bloomProgress, openProgress, f.tilt, f.sway, f.seed);
          for (let pIdx = 0; pIdx < petals.length; pIdx++) {
            if (petals[pIdx].zSort < 0) drawTulipPetal(ctx, petals[pIdx], q, pal, detail, time, false);
          }
          drawInnerStamens(ctx, hx, hy, f.scale, openProgress, detail, pal, time);
          for (let pIdx = 0; pIdx < petals.length; pIdx++) {
            if (petals[pIdx].zSort >= 0) drawTulipPetal(ctx, petals[pIdx], q, pal, detail, time, false);
          }
        }
      }

      ctx.restore();
    }

    // Fire post-bloom completion callback for the Final Surprise message reveal
    if (!bloomDoneSent && allBloomed && (q.reduced || elapsed >= 3800)) {
      bloomDoneSent = true;
      if (onBloomComplete) onBloomComplete();
    }

    if (!q.reduced) {
      for (let i = floatingPetals.length - 1; i >= 0; i--) {
        const fp = floatingPetals[i];
        fp.x += fp.vx + Math.sin(time * 0.0008 + fp.phase) * 0.22;
        fp.y += fp.vy;
        fp.rot += fp.rotV;
        if (fp.burst) {
          fp.vy += 0.012;
          fp.alpha -= 0.006;
          if (fp.alpha <= 0.02) {
            floatingPetals.splice(i, 1);
            continue;
          }
        } else {
          if (fp.y > height + 20) fp.y = -18;
          if (fp.x > width + 20) fp.x = -18;
          if (fp.x < -24) fp.x = width + 18;
        }
        drawFloatingPetal(ctx, fp.x + camX * 1.38, fp.y + camY * 1.38, fp.s, fp.rot, fp.color, fp.alpha);
      }
    }

    ctx.restore();

    if (!q.reduced) {
      raf = requestAnimationFrame(frame);
    }
  }

  function start() {
    resize();
    plantInitial();
    startMs = 0;
    running = true;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function pause() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function resume() {
    if (running) return;
    resize();
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function onResize() {
    if (!running && flowers.length === 0) return;
    resize();
    if (q.reduced && running) frame(0);
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.rawX = e.clientX - rect.left;
    pointer.rawY = e.clientY - rect.top;
    pointer.tx = clamp((pointer.rawX / Math.max(1, width)) * 2 - 1, -1, 1);
    pointer.ty = clamp((pointer.rawY / Math.max(1, height)) * 2 - 1, -1, 1);
    if (preset !== "bouquet") {
      canvas.style.cursor = hitTestFlower(pointer.rawX, pointer.rawY) ? "pointer" : "crosshair";
    }
  }

  function onPointerLeave() {
    pointer.rawX = -9999;
    pointer.rawY = -9999;
    pointer.tx = 0;
    pointer.ty = 0;
  }

  window.addEventListener("resize", onResize);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);

  if (preset !== "bouquet") {
    canvas.addEventListener("pointerdown", (e) => {
      if (!running) return;
      addAt(e.clientX, e.clientY);
    });
  }

  return {
    start,
    stop,
    pause,
    resume,
    addAt,
    max: () => q.maxFlowers,
    destroy() {
      stop();
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    }
  };
}
