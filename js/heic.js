/* Opens iPhone HEIC photos. Safari can do this alone; in Chrome and Edge the file is unpacked here and the computer's own video decoder reads it. */
(function () {
  SW.readHeic = async function (file) {
    if (!('VideoDecoder' in window)) throw Error('no decoder');
    const buf = await file.arrayBuffer(), d = new DataView(buf), u8 = new Uint8Array(buf);
    const str = p => String.fromCharCode(u8[p], u8[p + 1], u8[p + 2], u8[p + 3]);
    const num = (p, n) => { let v = 0; for (let i = 0; i < n; i++) v = v * 256 + u8[p + i]; return v; };
    const boxes = (p, end) => { const o = []; while (p + 8 <= end) { let n = d.getUint32(p), h = 8; if (n === 1) { n = num(p + 8, 8); h = 16; } if (n === 0) n = end - p; if (n < h || p + n > end) break; o.push({ t: str(p + 4), p: p + h, e: p + n }); p += n; } return o; };
    const pick = (l, t) => l.find(b => b.t === t);
    const metaBox = pick(boxes(0, buf.byteLength), 'meta'); if (!metaBox) throw Error('not a HEIC photo');
    const meta = boxes(metaBox.p + 4, metaBox.e);
    const pitm = pick(meta, 'pitm'), main = num(pitm.p + 4, u8[pitm.p] ? 4 : 2);

    const kinds = {}; { const b = pick(meta, 'iinf'), v = u8[b.p]; for (const i of boxes(b.p + (v ? 8 : 6), b.e)) { const w = u8[i.p] >= 3 ? 4 : 2; kinds[num(i.p + 4, w)] = str(i.p + 4 + w + 2); } }
    const parts = {}; { const b = pick(meta, 'iref'); if (b) { const w = u8[b.p] ? 4 : 2; for (const r of boxes(b.p + 4, b.e)) if (r.t === 'dimg') { const n = num(r.p + w, 2); parts[num(r.p, w)] = Array.from({ length: n }, (_, i) => num(r.p + w + 2 + i * w, w)); } } }
    const iprp = boxes(pick(meta, 'iprp').p, pick(meta, 'iprp').e), props = boxes(pick(iprp, 'ipco').p, pick(iprp, 'ipco').e), has = {};
    for (const b of iprp.filter(x => x.t === 'ipma')) { const v = u8[b.p], wide = u8[b.p + 3] & 1; let p = b.p + 8, n = d.getUint32(b.p + 4); while (n--) { const id = num(p, v ? 4 : 2); p += v ? 4 : 2; const k = u8[p++]; has[id] = []; for (let i = 0; i < k; i++) { const x = wide ? num(p, 2) & 0x7fff : u8[p] & 0x7f; p += wide ? 2 : 1; if (x) has[id].push(props[x - 1]); } } }
    const where = {}; { const b = pick(meta, 'iloc'), v = u8[b.p], so = u8[b.p + 4] >> 4, sl = u8[b.p + 4] & 15, sb = u8[b.p + 5] >> 4, si = v ? u8[b.p + 5] & 15 : 0, w = v === 2 ? 4 : 2; let p = b.p + 6, n = num(p, w); p += w;
      while (n--) { const id = num(p, w); p += w; let how = 0; if (v) { how = u8[p + 1] & 15; p += 2; } p += 2; const base = num(p, sb); p += sb; let k = num(p, 2); p += 2; const l = []; while (k--) { p += si; l.push([base + num(p, so), num(p + so, sl)]); p += so + sl; } where[id] = { how, l }; } }
    const idat = pick(meta, 'idat');
    const data = id => { const w = where[id], off = w.how === 1 ? idat.p : 0, l = w.l.map(([o, n]) => u8.subarray(off + o, off + o + n)), out = new Uint8Array(l.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of l) { out.set(x, p); p += x.length; } return out; };
    const prop = (id, t) => pick(has[id] || [], t), dim = id => { const b = prop(id, 'ispe'); return [d.getUint32(b.p + 4), d.getUint32(b.p + 8)]; };

    let tiles = [main], cols = 1, [W, H] = dim(main);
    if (kinds[main] === 'grid') { const g = data(main), big = g[1] & 1, rd = p => big ? ((g[p] << 24) | (g[p + 1] << 16) | (g[p + 2] << 8) | g[p + 3]) >>> 0 : (g[p] << 8) | g[p + 1]; cols = g[3] + 1; W = rd(4); H = rd(big ? 8 : 6); tiles = parts[main]; }
    const [tw, th] = dim(tiles[0]), hv = prop(tiles[0], 'hvcC'); if (!hv) throw Error('unknown photo type');
    const conf = u8.slice(hv.p, hv.e), compat = num(hv.p + 2, 4); let rev = 0; for (let i = 0; i < 32; i++) if (compat / 2 ** i & 1) rev += 2 ** (31 - i);
    let cons = [...conf.subarray(6, 12)]; while (cons.length && !cons[cons.length - 1]) cons.pop();
    const codec = `hvc1.${['', 'A', 'B', 'C'][conf[1] >> 6]}${conf[1] & 31}.${rev.toString(16)}.${conf[1] & 32 ? 'H' : 'L'}${conf[12]}${cons.map(x => '.' + x.toString(16)).join('')}`;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let bad, got = 0;
    const dec = new VideoDecoder({ output: f => { const i = f.timestamp; x.drawImage(f, (i % cols) * tw, Math.floor(i / cols) * th, tw, th); f.close(); got++; }, error: e => { bad = e; } });
    const set = { codec, description: conf, codedWidth: tw, codedHeight: th }; if (!(await VideoDecoder.isConfigSupported(set)).supported) throw Error('photo type not supported here');
    dec.configure(set); tiles.forEach((id, i) => dec.decode(new EncodedVideoChunk({ type: 'key', timestamp: i, data: data(id) }))); await dec.flush(); dec.close();
    if (bad || got < tiles.length) throw bad || Error('photo incomplete');

    // turn and mirror the way the phone was held
    let out = c; for (const p of has[main] || []) {
      if (p.t !== 'irot' && p.t !== 'imir') continue; const n = document.createElement('canvas'), v = u8[p.p] & 3, side = p.t === 'irot' && v % 2; n.width = side ? out.height : out.width; n.height = side ? out.width : out.height; const q = n.getContext('2d');
      q.translate(n.width / 2, n.height / 2); if (p.t === 'irot') q.rotate(-v * Math.PI / 2); else q.scale(v & 1 ? -1 : 1, v & 1 ? 1 : -1); q.drawImage(out, -out.width / 2, -out.height / 2); out = n;
    }
    return out;
  };
})();
