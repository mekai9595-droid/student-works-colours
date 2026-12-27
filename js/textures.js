/* Draws each stone pattern from scratch as repeating surface maps, so no one else's photos are used. */
(function () {
  const N = 1024, M = N - 1;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  function addPerlin(out, f, amp, seed, ridged) {
    const r = rng(seed), gx = new Float32Array(f * f), gy = new Float32Array(f * f);
    for (let i = 0; i < f * f; i++) { const a = r() * 6.2832; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
    for (let y = 0; y < N; y++) {
      const fy = y * f / N, y0 = Math.floor(fy), ty = fy - y0, v = fade(ty), r0 = y0 * f, r1 = ((y0 + 1) % f) * f;
      for (let x = 0; x < N; x++) {
        const fx = x * f / N, x0 = Math.floor(fx), tx = fx - x0, u = fade(tx), x1 = (x0 + 1) % f;
        const a = gx[r0 + x0] * tx + gy[r0 + x0] * ty, b = gx[r0 + x1] * (tx - 1) + gy[r0 + x1] * ty;
        const c = gx[r1 + x0] * tx + gy[r1 + x0] * (ty - 1), d = gx[r1 + x1] * (tx - 1) + gy[r1 + x1] * (ty - 1);
        const p = a + (b - a) * u, q = c + (d - c) * u; let n = (p + (q - p) * v) * 1.5;
        if (ridged) n = .5 - Math.abs(n) * 2;
        out[y * N + x] += n * amp;
      }
    }
  }
  const fbm = (f, oct, seed, ridged) => { const o = new Float32Array(N * N); let a = .5; for (let i = 0; i < oct; i++) { addPerlin(o, f, a, seed + i, ridged); f *= 2; a *= .5; } return o; };
  let bank;
  const noise = () => bank || (bank = { blotch: fbm(7, 5, 11), grain: fbm(64, 3, 31), cleft: fbm(5, 6, 51, true) });

  /* ---------- layouts: each returns tile size in feet plus stones ---------- */
  const rows = (T, h, widths, seed) => { // rows of rectangles, random widths
    const r = rng(seed), out = [], n = Math.round(T / h);
    for (let j = 0; j < n; j++) {
      const ws = []; let s = 0;
      while (s < T - 1e-6) { let w = widths[Math.floor(r() * widths.length)]; if (T - s - w < Math.min(...widths) * .9) w = T - s; ws.push(w); s += w; }
      let x = r() * T; for (const w of ws) { out.push({ x, y: j * h, w, h }); x += w; }
    }
    return out;
  };
  const bond = (T, w, h) => { const o = []; for (let j = 0; j < Math.round(T / h); j++) for (let i = 0; i < Math.round(T / w); i++) o.push({ x: i * w + (j % 2) * w / 2, y: j * h, w, h }); return o; };
  const herring = (T, u) => { const o = [], n = Math.round(T / u); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (((i - j) % 4) + 4) % 4; if (k === 0) o.push({ x: i * u, y: j * u, w: 2 * u, h: u }); if (k === 3) o.push({ x: i * u, y: j * u, w: u, h: 2 * u }); } return o; };
  function ashlar(G, m, sizes) { // random-size rectangles that still repeat cleanly
    let best, bestScore = 1e9;
    for (let s = 1; s < 260; s++) {
      const r = rng(s * 97), g = new Uint8Array(G * G), o = []; let score = 0;
      for (let j = 0; j < G; j++) for (let n = 0, i0 = Math.floor(r() * G); n < G; n++) {
        const i = (i0 + n) % G; if (g[j * G + i]) continue;
        const fits = (w, h) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (g[((j + b) % G) * G + (i + a) % G]) return false; return true; };
        const ok = sizes.filter(z => fits(z[0], z[1]));
        let z = ok.length ? ok[Math.floor(r() * ok.length)] : null;
        if (!z) { z = fits(2, 1) ? [2, 1] : fits(1, 2) ? [1, 2] : [1, 1]; score += z[0] * z[1] === 1 ? 6 : 2; }
        for (let b = 0; b < z[1]; b++) for (let a = 0; a < z[0]; a++) g[((j + b) % G) * G + (i + a) % G] = 1;
        o.push({ x: i * m, y: j * m, w: z[0] * m, h: z[1] * m });
      }
      if (score < bestScore) { bestScore = score; best = o; }
    }
    return best;
  }

  const BIG = [[2, 2], [3, 2], [2, 3], [3, 3], [4, 3], [4, 2]];
  // j: half joint width, bev: edge rounding width, dep: edge depth, rnd: corner radius, wob: edge roughness,
  // tex: grain height, cleft: slate-like ridges, tilt: how unevenly stones sit (all in feet)
  const SPEC = {
    herringbone: { T: 4, make: () => herring(4, 1 / 3), j: .011, bev: .02, dep: .012, rnd: .012, wob: .003, tex: .0016, cleft: 0, tilt: .012 },
    running:     { T: 4, make: () => bond(4, 2 / 3, 1 / 3), j: .011, bev: .02, dep: .012, rnd: .012, wob: .003, tex: .0016, cleft: 0, tilt: .012 },
    cobble:      { T: 4.5, make: () => rows(4.5, .5, [.4, .5, .5, .62, .75], 8), j: .02, bev: .06, dep: .028, rnd: .07, wob: .022, tex: .0026, cleft: .004, tilt: .02 },
    mixed:       { T: 6, make: () => ashlar(12, .5, [[1, 2], [2, 1], [2, 2], [2, 2], [3, 2], [2, 3]]), j: .014, bev: .03, dep: .014, rnd: .025, wob: .008, tex: .0022, cleft: .003, tilt: .012 },
    textured:    { T: 8, make: () => ashlar(16, .5, BIG), j: .02, bev: .03, dep: .018, rnd: .02, wob: .014, tex: .002, cleft: .03, tilt: .01, zoom: 1.35 },
    slab:        { T: 8, make: () => bond(8, 2, 4 / 3), j: .01, bev: .012, dep: .008, rnd: .008, wob: .001, tex: .0009, cleft: 0, tilt: .005, zoom: 1.45 },
    zigzag:      { T: 4.5, zig: { w: .75, h: .375, a: .042 }, j: .011, bev: .02, dep: .012, wob: .002, tex: .0016, cleft: 0, tilt: .012 },
    flagstone:   { T: 9, voro: 6, seed: 5, j: .042, bev: .035, dep: .02, wob: .03, tex: .002, cleft: .024, tilt: .01, zoom: 1.45 },
    stampslate:  { T: 8, make: () => ashlar(16, .5, BIG), j: .013, bev: .05, dep: .016, rnd: .03, wob: .016, tex: .0012, cleft: .024, tilt: .004, zoom: 1.35 },
    stampstone:  { T: 9, voro: 6, seed: 21, j: .016, bev: .07, dep: .018, wob: .03, tex: .0012, cleft: .02, tilt: .004, zoom: 1.45 },
    broom:       { T: 10, make: () => bond(10, 5, 5).map(r => ({ ...r, x: Math.floor(r.x / 5) * 5 })), j: .012, bev: .03, dep: .02, rnd: .01, wob: 0, tex: .001, cleft: 0, tilt: 0, broom: .0035, zoom: 1.3 },
  };
  SW.SPEC = SPEC;

  SW.makeMaps = function (key) {
    const S = SPEC[key], T = S.T, px = T / N, nz = noise();
    const H = new Float32Array(N * N), A = new Uint8Array(N * N * 4), B = new Uint8Array(N * N * 4);
    const r = rng(key.length * 131 + 7);
    const stones = [];
    const stone = i => stones[i] || (stones[i] = { a: r(), b: r(), ox: Math.floor(r() * N), oy: Math.floor(r() * N), sw: r() > .5, tx: (r() - .5) * 2 * S.tilt, ty: (r() - .5) * 2 * S.tilt });
    const lines = new Float32Array(N); if (S.broom) for (let i = 0; i < N; i++) lines[i] = r() - .5;

    function put(i, x, y, id, d, lx, ly) {
      const s = stone(id), q = s.sw ? ((x + s.ox) & M) * N + ((y + s.oy) & M) : ((y + s.oy) & M) * N + ((x + s.ox) & M);
      d += nz.blotch[(((y * 3) & M) * N) + ((x * 3) & M)] * S.wob * 2;
      const jm = 1 - sstep(S.j - px * .8, S.j + px * .8, d);
      const e = clamp((d - S.j) / S.bev, 0, 1), edge = Math.sqrt(1 - (1 - e) * (1 - e));
      let h = (edge - 1) * S.dep + nz.grain[q] * S.tex + nz.cleft[q] * S.cleft + (lx * s.tx + ly * s.ty);
      if (S.broom) { const w = y + nz.blotch[i] * 10, f = Math.floor(w); h += (lines[f & M] * (1 - w + f) + lines[(f + 1) & M] * (w - f)) * S.broom; }
      H[i] = h * (1 - jm) + (-S.dep * 1.15 + nz.grain[i] * .003) * jm;
      const k = i * 4;
      A[k + 2] = 255 * clamp(.55 + .45 * edge + nz.cleft[q] * (S.cleft ? .25 : 0), 0, 1) * (1 - jm) + 215 * jm;
      A[k + 3] = 255 * clamp((S.j - d) / (px * 4.4) + .5, 0, 1); // wide ramp, sharpened when drawn
      B[k] = 255 * s.a; B[k + 1] = 255 * s.b; B[k + 2] = 255 * clamp(.5 + nz.blotch[q] * 1.1, 0, 1);
      B[k + 3] = 255 * clamp(.5 + nz.grain[i] * .9 + (Math.random() - .5) * .3, 0, 1);
    }

    if (S.make) {
      S.make().forEach((R, id) => {
        const x0 = Math.round(R.x / px), x1 = Math.round((R.x + R.w) / px), y0 = Math.round(R.y / px), y1 = Math.round((R.y + R.h) / px);
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
          const lx = (x + .5) * px - R.x - R.w / 2, ly = (y + .5) * px - R.y - R.h / 2;
          const qx = Math.abs(lx) - R.w / 2 + S.rnd + S.j, qy = Math.abs(ly) - R.h / 2 + S.rnd + S.j;
          const d = S.j + S.rnd - (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0));
          put((y & M) * N + (x & M), x & M, y & M, id, d, lx, ly);
        }
      });
    } else if (S.zig) {
      const { w, h, a } = S.zig, tri = t => { t -= Math.floor(t); return t < .25 ? t * 4 : t < .75 ? 2 - t * 4 : t * 4 - 4; }, nx = Math.round(T / w), ny = Math.round(T / h);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const X = x * px, Y = y * px, v = Y + a * tri(X / (w / 2)); const j = Math.floor(v / h);
        const u = X + a * .7 * tri(Y / h) + (j & 1) * w / 2, i = Math.floor(u / w), lx = u - (i + .5) * w, ly = v - (j + .5) * h;
        put(y * N + x, x, y, ((j + ny) % ny) * nx + (i + nx) % nx, Math.min(w / 2 - Math.abs(lx), h / 2 - Math.abs(ly)) * .82, lx, ly);
      }
    } else {
      const g = S.voro, c = T / g, q = rng(S.seed), P = []; for (let i = 0; i < g * g; i++) P.push([.5 + (q() - .5) * .82, .5 + (q() - .5) * .82]);
      const near = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const X = x * px + nz.blotch[y * N + x] * .1, Y = y * px + nz.blotch[x * N + y] * .1, ci = Math.floor(X / c), cj = Math.floor(Y / c);
        let n = 0, b = 0, bd = 1e9;
        for (let j = cj - 2; j <= cj + 2; j++) for (let i = ci - 2; i <= ci + 2; i++) {
          const id = ((j + g) % g) * g + (i + g) % g, sx = (i + P[id][0]) * c - X, sy = (j + P[id][1]) * c - Y, dd = sx * sx + sy * sy;
          near[n] = near[n] || [0, 0, 0]; near[n][0] = sx; near[n][1] = sy; near[n][2] = id; if (dd < bd) { bd = dd; b = n; } n++;
        }
        const p = near[b]; let d = 1e9;
        for (let k = 0; k < n; k++) { if (k === b) continue; const o = near[k], ex = o[0] - p[0], ey = o[1] - p[1], L = Math.hypot(ex, ey); d = Math.min(d, ((o[0] + p[0]) * ex + (o[1] + p[1]) * ey) / (2 * L)); }
        put(y * N + x, x, y, p[2], d, -p[0], -p[1]);
      }
    }
    // slopes, lightly dithered so reflections stay smooth
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, sx = (H[y * N + ((x + 1) & M)] - H[y * N + ((x - 1) & M)]) / (2 * px), sy = (H[((y + 1) & M) * N + x] - H[((y - 1) & M) * N + x]) / (2 * px);
      A[i * 4] = clamp(127.5 + sx * 127.5 + Math.random() - .5, 0, 255); A[i * 4 + 1] = clamp(127.5 + sy * 127.5 + Math.random() - .5, 0, 255);
    }
    return { A, B, N, T, px };
  };
})();
