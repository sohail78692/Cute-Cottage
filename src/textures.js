// ============================================================================
// Procedural textures (canvas -> CanvasTexture). No image assets.
// ============================================================================
let MAX_ANISO = 8;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  return c;
}

function canvasTex(canvas, { srgb = true, repeat = [1, 1], wrap = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = MAX_ANISO;
  return t;
}

// ---- plaster ---------------------------------------------------------------
function texPlaster() {
  const S = 256, rnd = mulberry32(101);
  const color = makeCanvas(S, S, (g) => {
    g.fillStyle = '#f1e4cd';
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * S, y = rnd() * S, r = 1 + rnd() * 8;
      const l = 190 + rnd() * 55 | 0;
      g.fillStyle = `rgba(${Math.min(255, l + 18)},${Math.min(255, l + 8)},${Math.max(0, l - 28)},${0.04 + rnd() * 0.06})`;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = `rgba(255,250,238,${0.03 + rnd() * 0.05})`;
      g.lineWidth = 1 + rnd() * 2.5;
      const y = rnd() * S, x = rnd() * S;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + 20 + rnd() * 40, y - 10 + rnd() * 20, x + 50 + rnd() * 60, y - 8 + rnd() * 16);
      g.stroke();
    }
  });
  const bump = makeCanvas(S, S, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
    const r = mulberry32(102);
    for (let i = 0; i < 6000; i++) {
      const v = 96 + r() * 64 | 0;
      g.fillStyle = `rgba(${v},${v},${v},0.4)`;
      g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2);
    }
  });
  return { color, bump };
}

// ---- roof shingles ---------------------------------------------------------
// Drawn "rotated": shingle rows are stacked along canvas X, shingle length runs
// along canvas Y, so rows line up with the roof slope on BoxGeometry top faces.
function texRoof() {
  const S = 512, N = 8, cell = S / N;
  const color = makeCanvas(S, S, (g) => {
    const r = mulberry32(201);
    g.fillStyle = '#5a2b1c'; g.fillRect(0, 0, S, S);
    for (let row = 0; row < N; row++) {
      const x0 = row * cell;
      const off = (row % 2) * (cell / 2);
      for (let c = -1; c <= N; c++) {
        const y0 = c * cell + off;
        const hue = 11 + r() * 7;
        const sat = 48 + r() * 14;
        const lig = 34 + r() * 15;
        // base
        g.fillStyle = `hsl(${hue},${sat}%,${lig}%)`;
        g.fillRect(x0 + 1, y0 + 1, cell - 2, cell - 2);
        // vertical (across slope) shading: lighter near ridge side, darker toward exposed edge
        const grad = g.createLinearGradient(x0, 0, x0 + cell, 0);
        grad.addColorStop(0, 'rgba(255,220,190,0.10)');
        grad.addColorStop(0.55, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(30,10,5,0.35)');
        g.fillStyle = grad;
        g.fillRect(x0 + 1, y0 + 1, cell - 2, cell - 2);
        // lips
        g.fillStyle = 'rgba(20,8,4,0.55)';
        g.fillRect(x0 + cell - 4, y0 + 1, 3, cell - 2);
        g.fillStyle = 'rgba(255,225,200,0.16)';
        g.fillRect(x0 + 2, y0 + 1, 2, cell - 2);
        // side gaps
        g.fillStyle = 'rgba(25,8,4,0.45)';
        g.fillRect(x0 + 1, y0 + 1, cell - 2, 2);
        // speckle / moss
        for (let k = 0; k < 10; k++) {
          const sx = x0 + 3 + r() * (cell - 8), sy = y0 + 4 + r() * (cell - 8);
          g.fillStyle = r() < 0.12 ? `rgba(90,110,60,${0.10 + r() * 0.12})` : `rgba(${r() < 0.5 ? 255 : 0},${r() < 0.5 ? 230 : 0},${r() < 0.5 ? 200 : 0},0.07)`;
          g.fillRect(sx, sy, 2 + r() * 4, 2 + r() * 4);
        }
      }
    }
  });
  const bump = makeCanvas(S, S, (g) => {
    const r = mulberry32(202);
    g.fillStyle = '#303030'; g.fillRect(0, 0, S, S);
    for (let row = 0; row < N; row++) {
      const x0 = row * cell;
      const off = (row % 2) * (cell / 2);
      for (let c = -1; c <= N; c++) {
        const y0 = c * cell + off;
        const grad = g.createLinearGradient(x0, 0, x0 + cell, 0);
        grad.addColorStop(0, '#c8c8c8');
        grad.addColorStop(0.75, '#8c8c8c');
        grad.addColorStop(1, '#3a3a3a');
        g.fillStyle = grad;
        g.fillRect(x0 + 2, y0 + 2, cell - 5, cell - 5);
        g.fillStyle = '#202020';
        g.fillRect(x0 + cell - 4, y0 + 1, 3, cell - 2);
        g.fillRect(x0 + 1, y0 + 1, cell - 2, 2);
      }
    }
    for (let i = 0; i < 3000; i++) {
      const v = 120 + r() * 100 | 0;
      g.fillStyle = `rgba(${v},${v},${v},0.15)`;
      g.fillRect(r() * S, r() * S, 2, 2);
    }
  });
  return { color, bump };
}

// ---- bricks ----------------------------------------------------------------
function texBrick() {
  const S = 512, rowH = 42, bw = 100, gap = 6;
  const color = makeCanvas(S, S, (g) => {
    const r = mulberry32(301);
    g.fillStyle = '#cfc4b5'; g.fillRect(0, 0, S, S);
    let row = 0;
    for (let y = 0; y < S; y += rowH, row++) {
      const off = (row % 2) ? bw / 2 : 0;
      for (let x = -bw; x < S + bw; x += bw) {
        const bx = x + off + gap / 2, by = y + gap / 2;
        const hue = 8 + r() * 9, sat = 40 + r() * 16, lig = 36 + r() * 14;
        g.fillStyle = `hsl(${hue},${sat}%,${lig}%)`;
        g.fillRect(bx, by, bw - gap, rowH - gap);
        const grad = g.createLinearGradient(bx, by, bx, by + rowH - gap);
        grad.addColorStop(0, 'rgba(255,230,210,0.14)');
        grad.addColorStop(1, 'rgba(0,0,0,0.22)');
        g.fillStyle = grad;
        g.fillRect(bx, by, bw - gap, rowH - gap);
        for (let k = 0; k < 8; k++) {
          g.fillStyle = r() < 0.5 ? `rgba(255,220,200,0.10)` : `rgba(40,15,10,0.14)`;
          g.fillRect(bx + 2 + r() * (bw - 12), by + 2 + r() * (rowH - 12), 2 + r() * 5, 2 + r() * 4);
        }
      }
    }
  });
  const bump = makeCanvas(S, S, (g) => {
    const r = mulberry32(302);
    g.fillStyle = '#3a3a3a'; g.fillRect(0, 0, S, S);
    let row = 0;
    for (let y = 0; y < S; y += rowH, row++) {
      const off = (row % 2) ? bw / 2 : 0;
      for (let x = -bw; x < S + bw; x += bw) {
        g.fillStyle = '#b8b8b8';
        g.fillRect(x + off + gap / 2, y + gap / 2, bw - gap, rowH - gap);
      }
    }
    for (let i = 0; i < 2600; i++) {
      const v = 130 + r() * 90 | 0;
      g.fillStyle = `rgba(${v},${v},${v},0.25)`;
      g.fillRect(r() * S, r() * S, 2, 2);
    }
  });
  return { color, bump };
}

// ---- wood ------------------------------------------------------------------
function texWood(baseHex = '#8a5a34', seed = 401) {
  const W = 256, H = 256, r = mulberry32(seed);
  const color = makeCanvas(W, H, (g) => {
    g.fillStyle = baseHex; g.fillRect(0, 0, W, H);
    // vertical grain lines
    for (let i = 0; i < 170; i++) {
      const x = r() * W;
      const dark = r() < 0.62;
      g.strokeStyle = dark ? `rgba(35,18,8,${0.05 + r() * 0.16})` : `rgba(255,225,185,${0.04 + r() * 0.10})`;
      g.lineWidth = 0.6 + r() * 2.2;
      g.beginPath();
      g.moveTo(x, 0);
      let cx = x;
      for (let y = 0; y <= H; y += 16) {
        cx += (r() - 0.5) * 5;
        g.lineTo(Math.max(0, Math.min(W, cx)), y);
      }
      g.stroke();
    }
    // knots
    for (let k = 0; k < 3; k++) {
      const kx = 30 + r() * (W - 60), ky = 30 + r() * (H - 60);
      for (let j = 6; j >= 1; j--) {
        g.strokeStyle = `rgba(45,24,10,${0.10 + (6 - j) * 0.035})`;
        g.lineWidth = 1.4;
        g.beginPath();
        g.ellipse(kx, ky, j * 3.2, j * 5.2, 0, 0, 7);
        g.stroke();
      }
    }
    // plank seams (subtle)
    g.fillStyle = 'rgba(30,15,6,0.22)';
    g.fillRect(0, 0, 2, H); g.fillRect(0, H / 2 - 1, W, 2);
  });
  return { color };
}

// ---- grass -----------------------------------------------------------------
function texGrass() {
  const S = 512;
  const color = makeCanvas(S, S, (g) => {
    const r = mulberry32(501);
    g.fillStyle = '#566d49'; g.fillRect(0, 0, S, S);
    // broad tonal patches
    for (let i = 0; i < 330; i++) {
      const x = r() * S, y = r() * S, rad = 18 + r() * 55;
      const light = r() < 0.5;
      g.fillStyle = light ? `rgba(151,163,112,${0.035 + r() * 0.07})` : `rgba(34,52,31,${0.05 + r() * 0.09})`;
      g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    // blades
    const greens = ['#71865a', '#526b45', '#89986b', '#4a6240', '#a1a879', '#60784b', '#849267'];
    for (let i = 0; i < 9000; i++) {
      const x = r() * S, y = r() * S;
      const len = 4 + r() * 7, ang = -Math.PI / 2 + (r() - 0.5) * 1.3;
      g.strokeStyle = greens[(r() * greens.length) | 0];
      g.globalAlpha = 0.35 + r() * 0.5;
      g.lineWidth = 0.8 + r() * 1.1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
  const bump = makeCanvas(S, S, (g) => {
    const r = mulberry32(502);
    g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 1800; i++) {
      const v = 105 + r() * 46 | 0;
      g.fillStyle = `rgba(${v},${v},${v},${0.07 + r() * 0.12})`;
      g.beginPath(); g.ellipse(r() * S, r() * S, 1 + r() * 3, 2 + r() * 7, r() * 3.14, 0, Math.PI * 2); g.fill();
    }
  });
  return { color, bump };
}

// ---- weathered masonry/fieldstone -----------------------------------------
function texRock() {
  const S = 256, r = mulberry32(821);
  const color = makeCanvas(S, S, (g) => {
    g.fillStyle = '#817e74'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 520; i++) {
      const x = r() * S, y = r() * S, rad = 2 + r() * 15;
      const c = r() < 0.5 ? [48, 51, 48] : [208, 201, 185];
      g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${0.025 + r() * 0.065})`;
      g.beginPath(); g.ellipse(x, y, rad * (0.7 + r() * 0.6), rad * (0.5 + r() * 0.9), r() * 3, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 4200; i++) {
      const v = r() < 0.5 ? 48 : 226;
      g.fillStyle = `rgba(${v},${v},${v - (v === 226 ? 8 : 0)},${0.05 + r() * 0.16})`;
      g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2);
    }
  });
  const bump = makeCanvas(S, S, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 4600; i++) {
      const v = 105 + r() * 52 | 0;
      g.fillStyle = `rgba(${v},${v},${v},0.2)`;
      g.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 3);
    }
  });
  return { color, bump };
}

// ---- rain and soil staining for plaster at the base of the walls -----------
function texWallWeather() {
  const S = 512, r = mulberry32(823);
  return makeCanvas(S, S, (g) => {
    g.clearRect(0, 0, S, S);
    const grad = g.createLinearGradient(0, 0, 0, S);
    grad.addColorStop(0, 'rgba(68,55,42,0)');
    grad.addColorStop(0.52, 'rgba(68,55,42,0.025)');
    grad.addColorStop(0.82, 'rgba(68,55,42,0.09)');
    grad.addColorStop(1, 'rgba(57,46,35,0.24)');
    g.fillStyle = grad; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 230; i++) {
      const x = r() * S, y = S * (0.72 + r() * 0.28), w = 2 + r() * 12, h = 2 + r() * 18;
      g.fillStyle = `rgba(60,48,35,${0.025 + r() * 0.075})`;
      g.beginPath(); g.ellipse(x, y, w, h, r() * 1.4, 0, Math.PI * 2); g.fill();
    }
  });
}

// ---- exposed island soil ---------------------------------------------------
// Layered sediment and fine mineral flecks keep the island edge from reading as
// a smooth brown cake. UVs run around the edge and from turf to bedrock.
function texSoil() {
  const S = 512;
  const color = makeCanvas(S, S, (g) => {
    const r = mulberry32(531);
    g.fillStyle = '#88765f'; g.fillRect(0, 0, S, S);
    // Broad irregular mineral mottling, with no ruler-straight sediment stripes.
    for (let i = 0; i < 420; i++) {
      const x = r() * S, y = r() * S, rx = 7 + r() * 42, ry = 4 + r() * 24;
      const tone = r() < 0.52 ? [65, 58, 46] : [190, 166, 124];
      g.fillStyle = `rgba(${tone[0]},${tone[1]},${tone[2]},${0.035 + r() * 0.085})`;
      g.beginPath(); g.ellipse(x, y, rx, ry, (r() - 0.5) * 0.8, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 4200; i++) {
      const x = r() * S, y = r() * S, size = 0.6 + r() * 2.7;
      const light = r() < 0.48;
      g.fillStyle = light ? `rgba(218,202,169,${0.08 + r() * 0.13})` : `rgba(39,34,28,${0.08 + r() * 0.15})`;
      g.fillRect(x, y, size, size * (0.65 + r() * 0.9));
    }
    // Broken, tilted seams and little exposed grains suggest compacted earth.
    for (let i = 0; i < 120; i++) {
      const x = r() * S, y = r() * S, len = 10 + r() * 48;
      g.strokeStyle = `rgba(225,210,180,${0.06 + r() * 0.10})`;
      g.lineWidth = 0.5 + r() * 1.2;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + len * 0.46, y - 5 + r() * 10, x + len, y - 3 + r() * 7);
      g.stroke();
    }
  });
  const bump = makeCanvas(S, S, (g) => {
    const r = mulberry32(532);
    g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 9000; i++) {
      const v = 82 + r() * 92 | 0;
      g.fillStyle = `rgba(${v},${v},${v},0.26)`;
      g.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 2);
    }
  });
  return { color, bump };
}

// ---- stone blocks (foundation / paving) ------------------------------------
function texStone() {
  const S = 512;
  const color = makeCanvas(S, S, (g) => {
    const r = mulberry32(601);
    g.fillStyle = '#7e786d'; g.fillRect(0, 0, S, S);
    const rows = 6, rh = S / rows;
    for (let row = 0; row < rows; row++) {
      let x = -r() * 60;
      const y = row * rh;
      while (x < S) {
        const bw = 70 + r() * 90;
        const gap = 5;
        const shade = 58 + r() * 18 | 0;
        const warm = 4 + r() * 5;
        g.fillStyle = `hsl(${32 + warm},${6 + r() * 7}%,${shade}%)`;
        g.fillRect(x + gap / 2, y + gap / 2, bw - gap, rh - gap);
        const grad = g.createLinearGradient(0, y, 0, y + rh);
        grad.addColorStop(0, 'rgba(255,255,250,0.16)');
        grad.addColorStop(1, 'rgba(0,0,0,0.22)');
        g.fillStyle = grad;
        g.fillRect(x + gap / 2, y + gap / 2, bw - gap, rh - gap);
        for (let k = 0; k < 12; k++) {
          const v = r() < 0.5 ? 255 : 30;
          g.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.08})`;
          g.fillRect(x + 4 + r() * (bw - 12), y + 4 + r() * (rh - 12), 2 + r() * 6, 2 + r() * 4);
        }
        x += bw;
      }
    }
  });
  return { color };
}

// ---- bark ------------------------------------------------------------------
function texBark() {
  const W = 128, H = 256;
  const color = makeCanvas(W, H, (g) => {
    const r = mulberry32(701);
    g.fillStyle = '#6a4a33'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const x = r() * W;
      const dark = r() < 0.6;
      g.strokeStyle = dark ? `rgba(30,18,10,${0.18 + r() * 0.3})` : `rgba(190,150,110,${0.08 + r() * 0.14})`;
      g.lineWidth = 1 + r() * 3.2;
      g.beginPath();
      g.moveTo(x, 0);
      let cx = x;
      for (let y = 0; y <= H; y += 12) {
        cx += (r() - 0.5) * 7;
        g.lineTo(Math.max(0, Math.min(W, cx)), y);
      }
      g.stroke();
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(20,12,6,0.22)' : 'rgba(200,170,130,0.10)';
      g.fillRect(r() * W, r() * H, 2 + r() * 4, 6 + r() * 18);
    }
  });
  return { color };
}

// ---- shutter slats ---------------------------------------------------------
function texShutter(base = '#4d7f8d', dark = '#2f5762', light = '#7fb0bb') {
  const W = 128, H = 256;
  const color = makeCanvas(W, H, (g) => {
    const r = mulberry32(801);
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    // stiles (frame)
    g.fillStyle = dark;
    g.fillRect(0, 0, 12, H); g.fillRect(W - 12, 0, 12, H);
    g.fillRect(0, 0, W, 12); g.fillRect(0, H - 12, W, 12);
    // slats
    for (let y = 16; y < H - 16; y += 16) {
      const grad = g.createLinearGradient(0, y, 0, y + 16);
      grad.addColorStop(0, light);
      grad.addColorStop(0.45, base);
      grad.addColorStop(0.8, dark);
      grad.addColorStop(1, '#1c3640');
      g.fillStyle = grad;
      g.fillRect(12, y, W - 24, 15);
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
      g.fillRect(12 + r() * (W - 24), 12 + r() * (H - 24), 2, 3 + r() * 6);
    }
  });
  return { color };
}

// ---- foliage mottling (multiplied with the leaf material colours) ----------
function texFoliage() {
  const S = 256, r = mulberry32(1201);
  return makeCanvas(S, S, (g) => {
    g.fillStyle = '#e2e8da'; g.fillRect(0, 0, S, S);
    // dark clumps underneath lighter leaf dabs -> reads as layered leaves
    for (let i = 0; i < 300; i++) {
      const x = r() * S, y = r() * S, rr = 9 + r() * 20;
      g.fillStyle = `rgba(26,50,24,${0.12 + r() * 0.16})`;
      g.beginPath(); g.ellipse(x, y, rr, rr * 0.62, r() * 3.14, 0, 7); g.fill();
    }
    for (let i = 0; i < 1800; i++) {
      const x = r() * S, y = r() * S, rr = 2.5 + r() * 6;
      const a = r() * Math.PI, light = r();
      g.fillStyle = light > 0.55
        ? `rgba(${228 + r() * 27 | 0},${238 + r() * 17 | 0},${205 + r() * 25 | 0},${0.16 + r() * 0.22})`
        : `rgba(${55 + r() * 40 | 0},${92 + r() * 45 | 0},${42 + r() * 25 | 0},${0.14 + r() * 0.2})`;
      g.beginPath(); g.ellipse(x, y, rr, rr * 0.5, a, 0, 7); g.fill();
    }
  });
}

// ---- moon disc (soft maria blotches on a pale disc) ------------------------
function texMoon() {
  const S = 128, r = mulberry32(1501);
  return makeCanvas(S, S, (g) => {
    const grad = g.createRadialGradient(S * 0.42, S * 0.4, 4, S * 0.5, S * 0.5, S * 0.5);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.7, '#e8eefb');
    grad.addColorStop(1, '#c9d5ee');
    g.fillStyle = grad; g.beginPath(); g.arc(S / 2, S / 2, S * 0.49, 0, 7); g.fill();
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI * 2, d = r() * S * 0.3;
      let x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d;
      let rr = S * (0.05 + r() * 0.1);
      g.fillStyle = `rgba(150,166,200,${0.16 + r() * 0.14})`;
      for (let k = 0; k < 4; k++) {
        x += (r() - 0.5) * rr; y += (r() - 0.5) * rr; rr *= 0.82;
        g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
      }
    }
  });
}

// ---- soft smoke sprite -----------------------------------------------------
function texSmoke() {
  const S = 128;
  return makeCanvas(S, S, (g) => {
    const grad = g.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.45, 'rgba(250,250,252,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, S, S);
  });
}

// ---- cumulus cloud sprite --------------------------------------------------
// Returns a 512x256 canvas packed for the cloud shader: RGB = grayscale
// top-lighting (bright crown -> shaded underside), A = soft cloud silhouette.
// `variant` picks a hand-composed lobe layout, `seed` varies the fine puffs.
function texCloud(seed, variant = 0) {
  const W = 512, H = 256;
  const LAYOUTS = [
    { // 0: classic fair-weather cumulus - tall dome, flat base
      base: 0.80,
      puffs: [
        [0.50, 0.52, 0.24], [0.39, 0.50, 0.17], [0.61, 0.50, 0.18],
        [0.46, 0.38, 0.15], [0.56, 0.40, 0.14], [0.36, 0.44, 0.12], [0.67, 0.45, 0.12],
        [0.28, 0.61, 0.15], [0.73, 0.61, 0.15], [0.20, 0.68, 0.10], [0.81, 0.68, 0.10],
        [0.36, 0.70, 0.16], [0.50, 0.71, 0.17], [0.65, 0.70, 0.16], [0.16, 0.72, 0.06], [0.85, 0.72, 0.06],
      ],
    },
    { // 1: long, low drifting cumulus with tapering flanks
      base: 0.80,
      puffs: [
        [0.14, 0.72, 0.07], [0.19, 0.68, 0.09], [0.25, 0.63, 0.115], [0.33, 0.58, 0.15],
        [0.44, 0.55, 0.18], [0.56, 0.55, 0.185], [0.67, 0.59, 0.15], [0.75, 0.64, 0.11],
        [0.81, 0.68, 0.09], [0.86, 0.72, 0.07],
        [0.42, 0.44, 0.13], [0.55, 0.45, 0.13], [0.65, 0.50, 0.10], [0.34, 0.50, 0.10],
        [0.36, 0.72, 0.13], [0.50, 0.73, 0.15], [0.64, 0.72, 0.13],
      ],
    },
    { // 2: compact puffy cloudlet
      base: 0.80,
      puffs: [
        [0.50, 0.56, 0.22], [0.39, 0.58, 0.15], [0.61, 0.58, 0.15], [0.45, 0.43, 0.13], [0.56, 0.44, 0.12],
        [0.31, 0.68, 0.10], [0.69, 0.68, 0.10], [0.50, 0.70, 0.16], [0.39, 0.70, 0.13], [0.61, 0.70, 0.13],
      ],
    },
    { // 3: big billowing tower / anvil-ish cumulus
      base: 0.80,
      puffs: [
        [0.46, 0.55, 0.21], [0.60, 0.56, 0.19], [0.33, 0.60, 0.15], [0.75, 0.66, 0.11], [0.24, 0.69, 0.10],
        [0.43, 0.40, 0.16], [0.55, 0.41, 0.14], [0.49, 0.30, 0.11], [0.38, 0.32, 0.09], [0.58, 0.33, 0.09],
        [0.30, 0.50, 0.11], [0.65, 0.47, 0.10],
        [0.36, 0.71, 0.15], [0.50, 0.72, 0.17], [0.64, 0.71, 0.15], [0.82, 0.73, 0.08],
      ],
    },
    { // 4: soft wispy streak (distant / horizon layer)
      base: 0.76, soft: true,
      // A low continuous core keeps the distant streak connected; small weighted
      // lobes only roughen its upper edge instead of reading as a row of beads.
      streak: { x: 0.50, y: 0.62, rx: 0.43, ry: 0.10, weight: 0.50 },
      puffs: [
        [0.19, 0.62, 0.075, 0.62], [0.27, 0.58, 0.085, 0.72], [0.36, 0.55, 0.09, 0.68],
        [0.46, 0.53, 0.10, 0.65], [0.57, 0.54, 0.10, 0.72], [0.67, 0.57, 0.09, 0.68],
        [0.76, 0.61, 0.08, 0.66], [0.83, 0.64, 0.065, 0.55],
        [0.34, 0.64, 0.075, 0.62], [0.52, 0.65, 0.085, 0.68], [0.68, 0.65, 0.07, 0.58],
      ],
    },
  ];
  const L = LAYOUTS[variant % LAYOUTS.length];
  const baseY = L.base * H;
  const soft = L.soft ? 0.085 : 0.05;
  const T = L.soft ? 0.26 : 0.32; // density threshold where cloud edge sits
  const topY = Math.min(...L.puffs.map(([, y, r]) => y * H - r * H * 0.74));
  const puffs = L.puffs.map(([x, y, r, w = 1]) => {
    const R = r * H; return { x: x * W, y: y * H, inv: 1 / (R * R), w };
  });

  // deterministic smooth value noise - breaks up edges and models the cottony volume
  function hash(ix, iy) {
    let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm(x, y, oct) {
    let s = 0, amp = 0.5, norm = 0;
    for (let o = 0; o < oct; o++) {
      s += amp * noise(x, y); norm += amp;
      x = x * 2.03 + 11.7; y = y * 2.03 - 5.3; amp *= 0.5;
    }
    return s / norm;
  }
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  return makeCanvas(W, H, (g) => {
    const img = g.createImageData(W, H), d = img.data;
    for (let py = 0; py < H; py++) {
      for (let px = 0; px < W; px++) {
        const i = (py * W + px) * 4;
        // metaball density of soft exponential puffs
        let field = 0;
        for (let k = 0; k < puffs.length; k++) {
          const p = puffs[k], dx = px - p.x, dy = py - p.y;
          const q = (dx * dx + dy * dy) * p.inv;
          if (q < 4.6) field += Math.exp(-2.05 * q) * p.w;
        }
        if (L.streak) {
          const s = L.streak;
          const dx = (px - s.x * W) / (s.rx * W);
          const dy = (py - s.y * H) / (s.ry * H);
          field += s.weight * Math.exp(-2.05 * (dx * dx + dy * dy));
        }
        if (field < 0.02) { d[i + 3] = 0; d[i] = 180; d[i + 1] = 180; d[i + 2] = 180; continue; }
        // billowy edge breakup
        let f = field + (fbm(px / 46, py / 46, 3) - 0.5) * 0.26 + (fbm(px / 15 + 9.2, py / 15, 2) - 0.5) * 0.10;
        // flat, slightly ragged base
        const ragged = (fbm(px / 26 + 4, py / 9, 2) - 0.5) * 14;
        f -= smooth(-4, 17, py - baseY + ragged) * 2.5;
        let a = smooth(T - soft, T + soft, f);
        if (L.soft) a = Math.min(1, a + smooth(T - 0.2, T + 0.2, f) * 0.34);
        if (a <= 0.003) { d[i + 3] = 0; d[i] = 180; d[i + 1] = 180; d[i + 2] = 180; continue; }
        // lighting: sky-lit crown -> shaded belly, cottony billows, luminous thin rim
        const v = Math.min(1, Math.max(0, (py - topY) / (baseY - topY)));
        let l = 1.0 - (L.soft ? 0.34 : 0.56) * smooth(-0.05, 1.02, v);
        const n1 = fbm(px / 62 + 13.1, py / 44 + 3.7, 3) - 0.5;
        const n2 = fbm(px / 21 + 2.3, py / 17 + 8.1, 3) - 0.5;
        const n3 = fbm(px / 9 + 5.5, py / 9 + 1.9, 2) - 0.5;
        l += n1 * 0.42 * (1.1 - 0.45 * v) + n2 * 0.20 + n3 * 0.07;
        l += (1 - a) * 0.16 * (1 - v);
        l -= smooth(0.74, 1.0, v) * 0.05;
        const lv = Math.round(Math.min(1, Math.max(0, l)) * 255);
        d[i] = lv; d[i + 1] = lv; d[i + 2] = lv; d[i + 3] = Math.round(a * 255);
      }
    }
    g.putImageData(img, 0, 0);
  });
}

// ---- flower leaf / window box soil? (solid colours are fine) ---------------
