/* Draws the weeds for the "before" pictures: grass tufts, dandelions, plantain, clover and creeping weeds. */
(function () {
  const S = 320, TAU = 6.2832;
  let s = 5; const R = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const r = (a, b) => a + (b - a) * R(), hsl = (h, q, l) => `hsl(${h} ${q}% ${l}%)`;
  const X0 = S / 2, Y0 = S * .93;

  function blade(x, bx, by, ang, len, w, bend, h, q, l) { // one leaf of grass: tapered, lit from the upper left
    const dx = Math.sin(ang), dy = -Math.cos(ang), mx = bx + dx * len * .55, my = by + dy * len * .6, tx = bx + dx * len + bend, ty = by + dy * len + Math.abs(bend) * .45;
    const g = x.createLinearGradient(bx, by, tx, ty); g.addColorStop(0, hsl(h, q, l * .38)); g.addColorStop(.35, hsl(h, q, l * .85)); g.addColorStop(1, hsl(h - 8, q * .95, l * 1.25));
    x.fillStyle = g; x.beginPath(); x.moveTo(bx - w / 2, by); x.quadraticCurveTo(mx - w / 2, my, tx, ty); x.quadraticCurveTo(mx + w / 2, my, bx + w / 2, by); x.fill();
    x.strokeStyle = hsl(h - 6, q * .8, Math.min(78, l * 1.55)); x.globalAlpha = .45; x.lineWidth = Math.max(.6, w * .16); x.beginPath(); x.moveTo(bx - w * .2, by - len * .1); x.quadraticCurveTo(mx - w * .28, my, tx, ty); x.stroke(); x.globalAlpha = 1;
    return [tx, ty];
  }
  function tuft(x, n, len, wide, w, dry, seeds) {
    const b = []; for (let i = 0; i < n; i++) b.push([r(-1, 1), r(.35, 1)]); b.sort((p, q) => q[1] - p[1]); // tall ones behind
    for (const [side, k] of b) {
      const old = R() < dry, h = old ? r(42, 54) : r(74, 96), q = old ? r(28, 44) : r(38, 58), l = old ? r(46, 60) : r(26, 42), a = side * wide * r(.6, 1.1), L = len * k * r(.8, 1.05);
      const [tx, ty] = blade(x, X0 + side * S * .055 + r(-4, 4), Y0 + r(-7, 5), a, L, w * r(.7, 1.3), side * L * r(.05, .5), h, q, l);
      if (seeds && R() < seeds) for (let j = 0; j < 9; j++) { x.fillStyle = hsl(r(44, 62), 34, r(42, 60)); x.beginPath(); x.ellipse(tx - side * j * 1.6 + r(-2, 2), ty + j * 3, 1.3, 3.2, side, 0, TAU); x.fill(); }
    }
  }
  function leaf(x, bx, by, ang, len, w, flat, h, q, l, teeth) { // a broad leaf lying outward; flat squashes it into perspective
    x.save(); x.translate(bx, by); x.scale(1, flat); x.rotate(ang); const g = x.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, hsl(h, q, l * .55)); g.addColorStop(.6, hsl(h, q, l)); g.addColorStop(1, hsl(h - 5, q, l * 1.2)); x.fillStyle = g;
    x.beginPath(); x.moveTo(0, 0); const n = teeth || 14, side = (d) => { for (let i = 0; i <= n; i++) { const t = d > 0 ? i / n : 1 - i / n, v = Math.pow(Math.sin(Math.PI * Math.pow(t, teeth ? 1.5 : .85)), .8) * w / 2 * (teeth ? (i % 2 ? .45 : 1.05) : 1) + w * .05 * (1 - t); x.lineTo(v * d, -len * t); } }; side(1); side(-1); x.closePath(); x.fill();
    x.fillStyle = 'rgba(0,0,0,.13)'; x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 12; i++) { const t = i / 12; x.lineTo(Math.sin(Math.PI * t) * w * .4, -len * t); } x.closePath(); x.fill();
    x.strokeStyle = hsl(h - 10, q * .7, Math.min(75, l * 1.6)); x.lineWidth = Math.max(1, w * .055); x.globalAlpha = .7; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -len * .94); x.stroke(); x.globalAlpha = 1; x.restore();
  }
  function rosette(x, n, len, w, teeth, h, l) { const a = []; for (let i = 0; i < n; i++) a.push(i / n * TAU + r(-.2, .2)); a.sort((p, q) => Math.cos(q) - Math.cos(p)); for (const t of a) leaf(x, X0, Y0 - 26, t, len * r(.7, 1.1), w * r(.8, 1.15), .5 + .2 * Math.max(0, Math.cos(t)), h + r(-6, 6), r(36, 52), l * r(.8, 1.2), teeth); }
  function flower(x, dx, ht, seed) {
    const tx = X0 + dx, ty = Y0 - ht; x.strokeStyle = hsl(72, 34, 40); x.lineWidth = 3.6; x.beginPath(); x.moveTo(X0, Y0 - 26); x.quadraticCurveTo(X0 + dx * .2, ty + ht * .4, tx, ty); x.stroke();
    if (seed) { for (let i = 0; i < 90; i++) { const a = r(0, TAU), d = 20 * Math.sqrt(R()); x.strokeStyle = 'rgba(238,238,228,.42)'; x.lineWidth = .9; x.beginPath(); x.moveTo(tx, ty); x.lineTo(tx + Math.cos(a) * d, ty + Math.sin(a) * d); x.stroke(); } return; }
    for (let k = 3; k > 0; k--) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + k, d = 6 * k; x.strokeStyle = hsl(r(46, 52), 92, 40 + 6 * (4 - k)); x.lineWidth = 3; x.beginPath(); x.moveTo(tx, ty); x.lineTo(tx + Math.cos(a) * d, ty + Math.sin(a) * d * .68); x.stroke(); }
  }
  function clover(x, n, spread, h, blooms) {
    const a = []; for (let i = 0; i < n; i++) { const t = r(0, TAU), d = Math.sqrt(R()); a.push([X0 + Math.cos(t) * d * spread, Y0 - 34 - Math.sin(t) * d * spread * .36 - (1 - d) * 40, r(7, 12)]); } a.sort((p, q) => p[1] - q[1]);
    for (const [cx, cy, z] of a) {
      x.strokeStyle = hsl(h, 30, 22); x.lineWidth = 1.6; x.beginPath(); x.moveTo(X0 + (cx - X0) * .3, Y0 - 6); x.lineTo(cx, cy); x.stroke(); const l = r(24, 40), t0 = r(0, 2);
      for (let k = 0; k < 3; k++) { const t = t0 + k * TAU / 3, px = cx + Math.cos(t) * z * .75, py = cy + Math.sin(t) * z * .5; x.fillStyle = hsl(h + r(-6, 6), r(34, 48), l); x.beginPath(); x.ellipse(px, py, z * .72, z * .52, t * .5, 0, TAU); x.fill(); x.fillStyle = 'rgba(214,226,170,.22)'; x.beginPath(); x.ellipse(px - 1, py - 1, z * .34, z * .2, t * .5, 0, TAU); x.fill(); }
    }
    for (let i = 0; i < blooms; i++) { const cx = X0 + r(-.8, .8) * spread, cy = Y0 - r(60, 105); x.strokeStyle = hsl(h, 28, 34); x.lineWidth = 2; x.beginPath(); x.moveTo(X0 + (cx - X0) * .5, Y0 - 20); x.lineTo(cx, cy); x.stroke(); for (let k = 0; k < 40; k++) { const t = r(0, TAU), d = 8 * Math.sqrt(R()); x.fillStyle = hsl(r(20, 60), 18, r(74, 92)); x.fillRect(cx + Math.cos(t) * d, cy + Math.sin(t) * d, 2.4, 2.4); } }
  }
  function creeper(x, red) { // flat weed with thin stems
    for (let i = 0; i < 26; i++) {
      let t = r(0, TAU), px = X0, py = Y0 - 14; const n = Math.floor(r(9, 18)); for (let k = 0; k < n; k++) {
        const qx = px + Math.cos(t) * 8.5, qy = py + Math.sin(t) * 3.1 - .9; x.strokeStyle = hsl(red ? 12 : 60, 30, 32); x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); px = qx; py = Math.min(qy, Y0 + 10); t += r(-.3, .3);
        for (const d of [-1, 1]) { x.fillStyle = hsl(r(82, 104), r(28, 44), r(24, 40)); x.beginPath(); x.ellipse(px + d * 2.5, py + d * 2.6 - 1, 4.8, 2.9, t + d, 0, TAU); x.fill(); }
      }
    }
  }
  const KINDS = [
    x => tuft(x, 95, 250, .75, 6, .12, .04), x => { rosette(x, 8, 92, 34, 0, 88, 34); tuft(x, 26, 170, .6, 5, .2, 0); }, x => tuft(x, 80, 220, .95, 5.5, .5, .16),
    x => { rosette(x, 15, 135, 34, 22, 92, 33); flower(x, 14, 170); flower(x, -38, 120); }, x => { rosette(x, 11, 118, 56, 0, 96, 32); for (const d of [-16, 10, 30]) blade(x, X0, Y0 - 26, d / 160, r(120, 170), 7, d * .4, 62, 30, 34); },
    x => clover(x, 85, 118, 98, 5), x => creeper(x, true), x => clover(x, 60, 95, 92, 0), x => tuft(x, 60, 285, .5, 5, .22, .22),
    x => { rosette(x, 13, 120, 30, 20, 88, 31); flower(x, 20, 190, true); }, x => { creeper(x); tuft(x, 34, 150, .9, 5, .25, 0); }, x => tuft(x, 120, 170, 1.15, 5, .2, .02),
  ];
  let made;
  // Each plant comes in several sizes, small to large, so far ones stay smooth
  SW.plants = () => made || (made = KINDS.map(f => {
    const c = document.createElement('canvas'); c.width = c.height = S; f(c.getContext('2d')); const set = [c];
    while (set[0].width > 14) { const a = set[0], b = document.createElement('canvas'); b.width = b.height = a.width >> 1; const q = b.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, b.width, b.height); set.unshift(b); } return set;
  }));
})();
