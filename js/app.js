(function () {
  const $ = s => document.querySelector(s), { TYPES, COLOURS, BORDERS, SANDS, FINISHES, SEALERS, SAND, GRIP } = SW;
  const fresh = () => ({ surface: 'interlock', type: 'herringbone', colour: 'red', tone: 0, border: 'none', sand: 'slate', finish: 'semi', grip: false, photo: null });
  let st = fresh(), step = 'start', jobs = [], timer;
  const order = () => ['start', 'surface', 'steps', 'photo', 'type', 'colour', 'border', ...(st.surface === 'interlock' ? ['sand'] : []), 'finish', ...(gripOk() ? ['grip'] : []), 'result', 'summary'];
  const sealed = () => ['start', 'steps', 'finish', 'grip', 'result', 'summary'].includes(step); // earlier slides show the stone as it is today
  const gripOk = () => !!FINISHES[st.finish].grip;
  const look = (o = {}) => { const s = { ...st, ...o }; return { ...s, finish: o.finishObj || (sealed() ? FINISHES[s.finish] : SW.UNSEALED), grip: sealed() && s.grip && !!FINISHES[s.finish].grip }; };
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };

  /* ---------- drawing ---------- */
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  function size(c) { const r = c.getBoundingClientRect(), w = Math.round(r.width * DPR), h = Math.round(r.height * DPR); if (!w || !h) return false; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return true; }
  // Small pictures are drawn one at a time so the page never freezes.
  function later(c, l, v = 'close') { jobs.push([c, l, v]); if (!timer) timer = setTimeout(work, 0); }
  function work() { timer = 0; const j = jobs.shift(); if (!j) return; if (j[0].isConnected && size(j[0])) SW.draw(j[0], j[1], j[2], 1.5); if (jobs.length) timer = setTimeout(work, 0); }

  /* ---------- the big picture ---------- */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // which view is large on each step; the other sits in the corner and swaps when clicked
  const VIEWS = { surface: ['patio'], type: ['patio', 'macro'], colour: ['patio', 'macro'], border: ['patio'], sand: ['macro', 'patio'], finish: ['macro', 'patio'], grip: ['macro', 'patio'], result: ['patio', 'macro'], start: ['patio'], summary: ['wide'] };
  const COMPARE = ['finish', 'result'];
  const viewLook = v => step === 'start' ? look({ finish: 'high' }) : v === 'macro' ? look({ border: 'none' }) : look();
  const WORN = { finish: SW.UNSEALED, grip: false, worn: true }; // interlock: weeds, moss and grime; concrete: faded and stained
  let swap = false, split = 45;
  function stage() {
    const s = $('#stage'); s.textContent = ''; s.className = 'stage';
    if (step === 'start') { s.append(el('<canvas class="fill" id="view" role="img" aria-label="The same driveway, restored"></canvas>'), slider('Before', 'After')); paint(false); if (!shown) sweep(); return; }
    if (step === 'photo') { s.append(el(st.photo ? '<img class="fill whole" alt="Your photo">' : `<img class="fill" src="${SW.PHOTO.house}" alt="Example photo of a whole driveway">`), el(`<p class="chip">${st.photo ? 'Your photo' : '<b>Best photo:</b> stand back and get the whole area in, like this'}</p>`)); if (st.photo) s.querySelector('img').src = st.photo.url; return; }
    if (step === 'steps') {
      s.classList.add('strips'); jobsList().forEach(([t, , l, v, was], i) => {
        const d = el(`<figure><canvas></canvas>${was ? '<div class="was"><canvas></canvas></div><p class="chip">Before</p><p class="chip hot">After</p>' : ''}<figcaption><i>${i + 1}</i>${t}</figcaption></figure>`); s.append(d); later(d.firstChild, l, v); if (was) later(d.querySelector('.was canvas'), was, v);
      }); return;
    }
    if (step === 'summary') {
      const used = [...(st.surface === 'interlock' ? [SAND] : []), SEALERS[st.surface], ...(gripOk() && st.grip ? [GRIP] : [])]; s.classList.add('sheet');
      s.append(el('<div class="wide"><canvas class="fill" id="view" role="img" aria-label="Sample of the finished look"></canvas></div>'), el('<h2 class="use">What we use on your project</h2>'), el(`<div class="products" style="--n:${used.length}">${used.map(p => product(p)).join('')}</div>`)); s.firstChild.append(slider('Before', 'After')); paint(false); return;
    }
    if (step === 'result' && st.photo) { // their photo next to the finished sample
      s.classList.add('two'); s.append(el('<figure><img class="fill" alt="Your project today"><p class="chip">Before</p></figure>'), el('<figure><canvas class="fill" id="view" role="img" aria-label="Sample of the finished look"></canvas><p class="chip hot">After</p></figure>'));
      s.querySelector('img').src = st.photo.url;
    } else {
      s.append(el('<canvas class="fill" id="view" role="img" aria-label="Sample of your project"></canvas>'));
      if (COMPARE.includes(step)) s.append(step === 'result' ? slider('Before', 'After') : slider('Not sealed', ''));
      else s.append(el('<p class="chip" id="now"></p>'));
    }
    if (VIEWS[step][1]) { const b = el('<button type="button" class="inset" id="inset"><canvas></canvas><span></span></button>'); b.onclick = () => { swap = !swap; paint(true); }; s.append(b); }
    if (st.photo && ['type', 'colour', 'border'].includes(step)) { const f = el('<figure class="yours"><img alt="Your photo"><figcaption>Your photo</figcaption></figure>'); f.querySelector('img').src = st.photo.url; s.append(f); }
    paint(false);
  }
  // Drag to compare: the first picture on the left, the second on the right
  function slider(a, b) {
    const d = el(`<div class="split"><canvas class="fill" id="before" aria-hidden="true"></canvas><div class="line" aria-hidden="true"><span></span></div><p class="chip left">${a}</p><p class="chip hot right"${b ? '' : ' id="now"'}>${b}</p><input type="range" id="split" min="0" max="100" step="0.5" value="${split}" aria-label="Drag to compare before and after">${b && step !== 'result' ? '<p class="sample">Sample preview, not a real job</p>' : ''}</div>`), r = d.querySelector('input');
    const set = () => d.style.setProperty('--at', split + '%'); r.oninput = () => { shown = true; split = +r.value; set(); }; r.onpointerup = () => r.blur(); set(); return d;
  }
  let shown = false; // the first page opens on the worn driveway, then slides over once to show the difference
  function sweep() {
    shown = true; if (calm) return; const t0 = performance.now(), from = 96, to = split;
    const tick = t => { const d = $('.split'); if (!d || step !== 'start' || +$('#split').value !== to) return; const k = Math.min(1, Math.max(0, (t - t0 - 900) / 1700)), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; d.style.setProperty('--at', from + (to - from) * e + '%'); if (k < 1) requestAnimationFrame(tick); };
    $('.split').style.setProperty('--at', from + '%'); requestAnimationFrame(tick);
  }
  const label = () => ({ surface: () => st.surface === 'concrete' ? 'Concrete' : 'Interlock', type: () => TYPES[st.type].name, colour: () => COLOURS[st.colour].name, border: () => st.border === 'none' ? 'No border' : BORDERS[st.border].name + ' border', sand: () => SANDS[st.sand].name + ' sand', grip: () => st.grip ? 'With Seal Grip' : 'Without Seal Grip' }[step] || (() => FINISHES[st.finish].name))();
  function paint(fade, quick) { // draw the big picture, fading from the last one
    const c = $('#view'); if (!c) return; let [big, small] = VIEWS[step]; if (swap && small) [big, small] = [small, big];
    if (fade && !calm && c.width > 300) { document.querySelectorAll('.ghosted').forEach(g => g.remove()); const g = document.createElement('canvas'); g.width = c.width; g.height = c.height; g.className = 'fill ghosted'; g.getContext('2d').drawImage(c, 0, 0); c.after(g); g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease' }).onfinish = () => g.remove(); }
    if (!size(c)) return; const q = quick ? .5 : 1.2; SW.draw(c, viewLook(big), big, q);
    const b = $('#before'); if (b && size(b)) SW.draw(b, { ...viewLook(big), ...(step === 'finish' ? { finish: SW.UNSEALED, grip: false } : WORN) }, big, q);
    const n = $('#inset'); if (n) { const k = n.querySelector('canvas'); if (size(k)) SW.draw(k, viewLook(small), small, quick ? 1 : 1.5); n.querySelector('span').textContent = small === 'macro' ? 'Up close' : 'Whole driveway'; n.setAttribute('aria-label', small === 'macro' ? 'Show the close-up large' : 'Show the whole driveway large'); }
    const t = $('#now'); if (t) t.textContent = label();
  }

  /* ---------- building blocks ---------- */
  // Choices with a small picture of each. kind: 'grid' (picture tiles) or 'rows' (picture, name and a line of help)
  function cards(name, items, view, kind) {
    const g = el(`<fieldset class="cards ${kind}" style="--n:${items.length}"><legend class="sr">${name}</legend></fieldset>`);
    items.forEach(i => {
      const o = el(`<label class="card"><input type="radio" name="${name}" value="${i.key}" ${String(st[name] === true ? 1 : st[name] || '') === i.key ? 'checked' : ''}><canvas aria-hidden="true"></canvas><span class="cap"><b>${i.name}</b>${i.tip ? `<small>${i.tip}</small>` : ''}</span></label>`);
      g.append(o); later(o.querySelector('canvas'), i.look, view);
    });
    return g;
  }
  // The real product with its benefits
  const product = (p, n = 9) => `<section class="product"><img src="${p.img}" alt="${p.name}"><div><h3>${p.name}</h3><ul>${p.facts.slice(0, n).map(f => `<li>${f}</li>`).join('')}</ul></div></section>`;
  const plain = { border: 'none', tone: 0 };
  const jobsList = () => { const base = { ...look(plain), finish: SW.UNSEALED, grip: false }, inter = st.surface === 'interlock';
    return [['Deep clean', inter ? 'Out come the weeds, the moss and years of grime.' : 'Years of dirt, stains and tire marks come off first.', base, 'strip', { ...base, ...WORN }],
      ...(inter ? [['Re-sand', 'Fresh polymeric sand fills every joint and helps keep the weeds away.', base, 'macro']] : []),
      ['Seal', 'A sealer brings out the colour and protects it.', { ...base, finish: FINISHES.high }, 'macro']]; };
  // label, headline, line under it; b is where the choices go
  const PAGES = {
    start: () => ['Interlock and concrete restoration', 'See it finished before we start.', 'Weeds, stains, faded stone? Drag the line to see what it could be.'],
    surface: b => { b.append(cards('surface', [
        { key: 'interlock', name: 'Interlock', tip: 'Paving stones with sand in the joints', look: look({ type: 'herringbone', colour: 'red', ...plain }) },
        { key: 'concrete', name: 'Concrete', tip: 'Stamped or plain', look: look({ type: 'stampstone', colour: 'tan', ...plain }) }], 'close', 'tall')); return ['Your project', 'What are we restoring?']; },
    steps: b => { b.append(el(`<ol class="steps">${jobsList().map(([t, d], i) => `<li><i>${i + 1}</i><span><b>${t}</b>${d}</span></li>`).join('')}</ol>`)); return ['What we do', st.surface === 'interlock' ? 'Clean. <span class="nb">Re-sand.</span> Seal.' : 'Clean. Then seal.']; },
    photo: b => {
      const d = el(`<label class="drop"><input type="file" accept="image/*,.heic,.heif"><b>${st.photo ? 'Change photo' : 'Choose a photo'}</b><span>or drag it here. iPhone photos (HEIC), JPG and PNG all work. It stays on this computer.</span></label>`);
      d.querySelector('input').onchange = e => addPhoto(e.target.files[0]);
      d.ondragover = e => { e.preventDefault(); d.classList.add('over'); }; d.ondragleave = () => d.classList.remove('over');
      d.ondrop = e => { e.preventDefault(); d.classList.remove('over'); addPhoto(e.dataTransfer.files[0]); }; b.append(d);
      if (st.photo) { const r = el('<button type="button" class="link">Remove photo</button>'); r.onclick = () => { st.photo = null; build(); }; b.append(r); }
      return ['Optional', st.photo ? 'Here it is today.' : 'Got a photo of it today?', st.photo ? '' : `${st.surface === 'concrete' ? 'Stains' : 'Weeds'} and all. We will put it beside the finished look.`];
    },
    type: b => { const l = Object.entries(TYPES).filter(([, t]) => t.surface === st.surface); b.append(cards('type', l.map(([key, t]) => ({ key, name: t.name, look: { ...look({ type: key, ...plain }), colour: t.colours[0] } })), 'close', l.length > 4 ? 'grid' : 'tall')); return ['The pattern', 'Which one looks like yours?']; },
    colour: b => {
      b.append(cards('colour', TYPES[st.type].colours.map(key => ({ key, name: COLOURS[key].name, look: look({ colour: key, border: 'none', tone: 0 }) })), 'macro', 'rows slim'));
      const r = el(`<div class="tone"><span>Darker</span><input type="range" id="tone" aria-label="Shade, darker to lighter" min="-0.6" max="0.6" step="0.05" value="${st.tone}"><span>Lighter</span></div>`), i = r.querySelector('input');
      let f; i.oninput = () => { st.tone = +i.value; cancelAnimationFrame(f); f = requestAnimationFrame(() => paint(false, true)); }; i.onchange = () => paint(false);
      b.append(r); return ['The colour', 'Now match the shade.'];
    },
    border: b => { b.append(cards('border', Object.entries(BORDERS).map(([key, v]) => ({ key, name: v.name, look: look({ border: key }) })), 'edge', 'rows slim')); return ['The edge', 'Does it have a border?']; },
    sand: b => { b.append(cards('sand', Object.entries(SANDS).map(([key, s]) => ({ key, name: s.name, tip: s.tip, look: look({ sand: key, border: 'none' }) })), 'macro', 'rows'), el(product(SAND))); return ['Polymeric sand', 'Pick your sand.']; },
    finish: b => { b.append(cards('finish', Object.entries(FINISHES).filter(([, f]) => !f.only || f.only === st.surface).map(([key, f]) => ({ key, name: f.name, tip: f.tip, look: look({ finishObj: f, grip: false, border: 'none' }) })), 'macro', 'rows'), el(product(SEALERS[st.surface], st.surface === 'concrete' ? 3 : 4))); return ['Sealer', 'How much shine?']; },
    grip: b => { b.append(cards('grip', [{ key: '1', name: 'Add Seal Grip', tip: 'You can see and feel a light texture', look: look({ grip: true, border: 'none' }) }, { key: '', name: 'No thanks', tip: 'Shiny finishes can be slippery when wet', look: look({ grip: false, border: 'none' }) }], 'macro', 'rows'), el(product(GRIP))); return ['Optional add-on', 'Want extra grip?']; },
    result: b => { b.append(el(`<p class="note">${NOTE}</p>`)); return ['The result', st.photo ? 'From this. To this.' : 'Picture coming home to this.', st.photo ? '' : 'Same driveway. Drag the line.']; },
    summary: b => {
      b.append(el(`<dl class="picks">${choices().map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('')}</dl>`), el('<div class="acts"><button type="button" class="btn line" id="save">Save as picture</button><button type="button" class="btn line" id="print">Print</button></div>'));
      return ['Your project', 'Ready when you are.'];
    },
  };
  const NAMES = { surface: 'Surface', steps: 'What we do', photo: 'Photo', type: 'Pattern', colour: 'Colour', border: 'Border', sand: 'Sand', finish: 'Shine', grip: 'Seal Grip', result: 'Result', summary: 'Plan' };
  const DARK = ['start', 'result'];
  const NOTE = 'This is a sample preview, not a photo of your property. Real results vary with your stone, its age and the light. Shine shows most in direct sun.';
  const choices = () => [[st.surface === 'concrete' ? 'Concrete' : 'Stone', `${TYPES[st.type].name}, ${COLOURS[st.colour].name.toLowerCase()}`], ...(st.border !== 'none' ? [['Border', BORDERS[st.border].name]] : []), ...(st.surface === 'interlock' ? [['Sand', `Gator Maxx G2, ${SANDS[st.sand].name}`]] : []), ['Finish', FINISHES[st.finish].name], ...(gripOk() ? [['Seal Grip', st.grip ? 'Added' : 'Not added']] : [])];

  /* ---------- photo ---------- */
  // The browser opens it if it can; iPhone HEIC files get unpacked by heic.js
  async function openPhoto(file) {
    try { return await createImageBitmap(file); } catch { /* try the next way */ }
    const u = URL.createObjectURL(file); try { const i = new Image(); i.src = u; await i.decode(); return i; } catch { return await SW.readHeic(file); } finally { URL.revokeObjectURL(u); }
  }
  async function addPhoto(file) {
    if (!file) return; $('.err')?.remove(); const say = $('.drop b'), was = say?.textContent; if (say) say.textContent = 'Opening photo';
    try {
      const im = await openPhoto(file), k = Math.min(1, 2000 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      st.photo = { url: c.toDataURL('image/jpeg', .88), w: c.width, h: c.height, c }; render();
    } catch (e) { console.warn('Photo not opened:', e); if (say) say.textContent = was; $('.drop')?.after(el('<p class="err" role="alert">That photo could not be opened. Try a HEIC, JPG or PNG photo.</p>')); }
  }

  /* ---------- save as one picture ---------- */
  function save(ratio) {
    const W = 2000, pad = 60, two = !!st.photo, iw = two ? (W - pad * 2 - 40) / 2 : W - pad * 2, ih = Math.round(iw / ratio), top = 200, list = choices();
    const c = document.createElement('canvas'), cap = two ? 70 : 0; c.width = W; c.height = top + cap + ih + 60 + list.length * 58 + 90;
    const x = c.getContext('2d'), F = (w, s) => x.font = `${w} ${s}px Figtree, sans-serif`;
    x.fillStyle = '#f3f1ec'; x.fillRect(0, 0, W, c.height); x.fillStyle = '#131313'; x.fillRect(0, 0, W, 150);
    x.drawImage(logo, pad, 18, 114 * logo.naturalWidth / logo.naturalHeight, 114);
    x.fillStyle = '#fff'; x.font = '56px Anton'; x.textAlign = 'right'; x.fillText(two ? 'BEFORE AND AFTER' : 'YOUR FINISHED LOOK', W - pad, 97); x.textAlign = 'left';
    const put = (src, sx, title) => { x.fillStyle = '#2d2d2d'; F(800, 42); if (two) x.fillText(title, sx, top + 42); const w = src.width, h = src.height, k = Math.max(iw / w, ih / h), cw = iw / k, ch = ih / k; x.save(); x.beginPath(); x.rect(sx, top + cap, iw, ih); x.clip(); x.drawImage(src, (w - cw) / 2, (h - ch) / 2, cw, ch, sx, top + cap, iw, ih); x.restore(); };
    const a = document.createElement('canvas'); a.width = Math.round(iw * 1.2); a.height = Math.round(ih * 1.2); SW.draw(a, look(), 'patio', 1.4);
    if (two) put(st.photo.c, pad, 'Before'); put(a, two ? pad + iw + 40 : pad, 'After');
    let y = top + cap + ih + 90; list.forEach(([k, v]) => { x.fillStyle = '#5c5a57'; F(400, 34); x.fillText(k, pad, y); x.fillStyle = '#2d2d2d'; F(700, 34); x.fillText(v, pad + 260, y); y += 58; });
    x.fillStyle = '#5c5a57'; F(400, 26); x.fillText(NOTE, pad, y + 14);
    c.toBlob(bl => { const l = document.createElement('a'); l.href = URL.createObjectURL(bl); l.download = 'student-works-preview.jpg'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); }, 'image/jpeg', .92);
  }

  /* ---------- page flow ---------- */
  let moved = 0; // direction of the last slide change
  function build() {
    jobs = []; const b = $('#body'), o = order(), i = o.indexOf(step), S = $('#slide'); b.textContent = '';
    S.dataset.slide = step; S.classList.toggle('dark', DARK.includes(step));
    const [tag, headline, sub] = PAGES[step](b), h = $('#head');
    h.innerHTML = `<p class="eyebrow">${tag}</p><h1 tabindex="-1">${headline}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}`;
    $('#logo').src = `assets/logo-${DARK.includes(step) ? 'dark' : 'light'}.png`; $('#back').hidden = !i; bar(); next(); 
    const waiting = jobs; jobs = []; stage(); jobs.push(...waiting); if (jobs.length && !timer) timer = setTimeout(work, 0); // big picture first
    for (const x of [b, h]) { x.getAnimations().forEach(a => a.cancel()); if (moved && !calm) x.animate([{ opacity: 0, transform: `translateY(14px)` }, { opacity: 1, transform: 'none' }], { duration: 380, delay: x === b ? 60 : 0, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' }); }
    if (moved && !calm) $('#stage').animate([{ opacity: .25 }, { opacity: 1 }], { duration: 420, easing: 'ease' }); moved = 0;
  }
  function bar() { // progress; any part can be clicked to jump back to it
    const o = order(), i = o.indexOf(step), n = $('#bar'); $('#count').textContent = i ? `${i} of ${o.length - 1}` : ''; n.hidden = !i; n.textContent = '';
    o.slice(1).forEach((k, x) => { const d = el(`<button type="button" class="${x < i ? 'on' : ''}" title="${NAMES[k]}" aria-label="${NAMES[k]}"${k === step ? ' aria-current="step"' : ''}></button>`); d.onclick = () => { moved = 1; go(k); }; n.append(d); });
  }
  const next = () => { $('#next').textContent = step === 'start' ? 'Start' : step === 'photo' && !st.photo ? 'Skip' : step === 'summary' ? 'New project' : 'Next'; };
  const render = build;
  function go(s) { if (!s) return; step = s; swap = false; split = s === 'finish' ? 28 : s === 'summary' ? 55 : 45; build(); window.scrollTo(0, 0); $('#head h1').focus({ preventScroll: true }); }
  const move = n => { if (n > 0 && step === 'summary') { st = fresh(); return go('start'); } const o = order(); moved = n; go(o[o.indexOf(step) + n]); };

  $('#body').addEventListener('change', e => {
    const { name, value, type } = e.target; if (type !== 'radio' || !(name in st)) return; st[name] = name === 'grip' ? !!value : value;
    if (name === 'surface') { st.type = value === 'concrete' ? 'stampslate' : 'herringbone'; st.colour = TYPES[st.type].colours[0]; st.tone = 0; st.border = 'none'; if (FINISHES[st.finish].only && FINISHES[st.finish].only !== value) st.finish = 'semi'; }
    if (name === 'type' && !TYPES[value].colours.includes(st.colour)) st.colour = TYPES[value].colours[0];
    if (name === 'finish' && !gripOk()) st.grip = false;
    bar(); paint(true);
  });
  $('#body').addEventListener('click', e => { if (e.target.id === 'print') window.print(); if (e.target.id === 'save') save(st.photo ? Math.min(1.7, Math.max(.8, st.photo.w / st.photo.h)) : 2.1); });
  $('#next').onclick = () => move(1); $('#back').onclick = () => move(-1);
  document.addEventListener('keydown', e => { // arrow keys and presentation clickers
    const inField = e.target.matches('input');
    if (e.key === 'PageDown' || (e.key === 'ArrowRight' && !inField) || (e.key === 'Enter' && inField && e.target.type === 'radio')) { e.preventDefault(); if (step !== 'summary') move(1); }
    if (e.key === 'PageUp' || (e.key === 'ArrowLeft' && !inField)) { e.preventDefault(); move(-1); }
  });
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 120); });

  const logo = new Image(); logo.src = SW.PHOTO.logo;
  if (!SW.canRender) { $('#slide').innerHTML = '<div class="panel"><h1>This browser cannot show the preview.</h1><p class="lead">Open this page in an up-to-date Chrome, Edge or Safari.</p></div>'; return; }
  SW.load().then(render);
})();
