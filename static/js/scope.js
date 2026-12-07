(function () {
  const R = 'static/scope/real/', P = 'static/pilot/', CUBE = R + 'cube';
  const one = (src, cap) => ({ imgs: [src], cap });
  const PANELS = {
    mod: { sections: [{ items: [
      one(R + 'mod_oct.webp', 'OCT'), one(R + 'mod_ir.webp', 'IR / SLO'), one(R + 'mod_cfp.webp', 'CFP'),
      one(R + 'mod_octa.webp', 'OCTA'), one(R + 'mod_ffa.webp', 'FFA'), one(R + 'mod_faf.webp', 'FAF'),
      one(R + 'mod_icga.webp', 'ICGA'), one(R + 'mod_as_oct.webp', 'AS-OCT'), one(R + 'mod_external_eye.webp', 'External eye'),
      one(R + 'mod_mri.webp', 'Orbital MRI'), one(R + 'mod_octa_enface.webp', 'OCTA en-face'),
    ] }] },
    vol: {
      cubes: [{ key: 'thin', cap: 'Thin OCT + IR' }, { key: 'thick', cap: 'Thick OCT + CFP' }, { key: 'octa', cap: 'Thick OCTA' }],
      fallback: [one(CUBE + '/thin/enface.webp', 'Thin OCT + IR'), one(CUBE + '/thick/enface.webp', 'Thick OCT + CFP'),
        one(CUBE + '/octa/enface.webp', 'Thick OCTA')],
    },
    dev: { sections: [
      { title: 'OCT volumes', items: [
        one(R + 'dev_spectralis.webp', 'Heidelberg Spectralis'), one(R + 'dev_triton.webp', 'Topcon Triton'),
        one(R + 'dev_maestro2.webp', 'Topcon Maestro2'), one(R + 'dev_cirrus.webp', 'Zeiss Cirrus'),
      ] },
      { title: '2D photographs', items: [
        one(P + 'T4_3/given.webp', 'Optomed Aurora'), one(P + 'T4_3/real_maestro2.webp', 'Maestro2 colour'),
        one(P + 'T1_triton__maestro2_3/given.webp', 'Triton colour'), one(P + 'T4_3/real_eidon_cfp.webp', 'iCare Eidon colour'),
        one(P + 'T1_eidon_ir__eidon_cfp_2/given.webp', 'iCare Eidon infrared'), one(P + 'T4_3/real_cirrus_ir.webp', 'Cirrus infrared'),
        one(P + 'T4_3/real_spectralis_ir.webp', 'Spectralis infrared'),
      ] },
    ] },
    fov: { sections: [{ items: [
      one(R + 'fov_macula_6.webp', '6×6 mm, macula'), one(R + 'fov_thin_9.webp', '≈9 mm, macula (thin)'),
      one(R + 'fov_macula_12.webp', '12×12 mm, macula'), one(R + 'fov_thin_12.webp', '12×12 mm (thin)'),
      one(R + 'fov_disc_6.webp', '6×6 mm, optic disc'),
    ] }] },
  };

  const strip = document.querySelector('.nums.scope');
  const panel = document.getElementById('scope-panel');
  if (!strip || !panel) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };

  function grid(items) {
    const g = el('div', 'sp-grid');
    items.forEach((it) => {
      const f = el('figure', 'sp-item'), row = el('div', 'sp-imgs');
      it.imgs.forEach((src) => { const im = el('img'); im.src = src; im.alt = it.cap; im.decoding = 'async'; row.appendChild(im); });
      f.append(row, el('figcaption', null, it.cap)); g.appendChild(f);
    });
    return g;
  }

  const cubeLib = new Promise((res) => { const t = () => (window.SynCube ? res(window.SynCube) : setTimeout(t, 50)); t(); });

  function cubes(p, box) {
    const wrap = el('div', 'sp-cubes'), canvas = el('canvas'), caps = el('div', 'sp-ccaps');
    p.cubes.forEach((c) => caps.appendChild(el('span', null, c.cap)));
    wrap.append(canvas, caps); box.appendChild(wrap);
    const data = {}; let raf = 0, t0 = 0, G = null, want = false;
    const ready = cubeLib.then((C) => {
      G = C.volGL(canvas);
      if (!G) { wrap.replaceWith(grid(p.fallback)); return; }
      return fetch(CUBE + '/index.json').then((r) => r.json()).then((ix) => {
        const meta = Object.fromEntries(ix.map((m) => [m.key, m]));
        return Promise.all(p.cubes.map((c) => { data[c.key] = { meta: meta[c.key] }; return C.cubeData(CUBE, c.key, data[c.key]).then(() => G.prepare(data[c.key])); }));
      });
    });
    function size() {
      const w = wrap.clientWidth || panel.clientWidth, cw = Math.min(260, w / p.cubes.length), h = Math.round(cw * 0.95), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const tw = cw * p.cubes.length;
      canvas.style.width = tw + 'px'; canvas.style.height = h + 'px'; canvas.width = Math.round(tw * dpr); canvas.height = Math.round(h * dpr);
      caps.style.width = tw + 'px';
    }
    function draw(now) {
      if (!G) return;
      G.clear();
      const tt = (now - t0) / 1000, n = p.cubes.length, cw = canvas.clientWidth / n, ch = canvas.clientHeight;
      let drew = 0;
      p.cubes.forEach((c, i) => {
        const d = data[c.key]; if (!d || !d.tex) return; drew++;
        const ph = ((tt + i * 0.9) / 7) % 1, cut = 1 - 0.8 * (0.5 - 0.5 * Math.cos(2 * Math.PI * ph));
        G.view({ d, rect: [i * cw, 0, cw, ch], yaw: -0.65 + 0.28 * Math.sin(tt * 0.35 + i * 0.6), pitch: 0.55, R: 3.05, ty: 0.14, cut, lid: 0.28 });
      });
      if (drew && !performance.getEntriesByName('scope-vol-first-draw').length) performance.mark('scope-vol-first-draw');
    }
    const loop = (now) => { draw(now); raf = want ? requestAnimationFrame(loop) : 0; };
    return {
      start() {
        want = true; size(); if (!t0) t0 = performance.now();
        if (reduce) { ready.then(() => draw(t0 + 3000)); return; }
        if (!raf) raf = requestAnimationFrame(loop);
      },
      stop() { want = false; cancelAnimationFrame(raf); raf = 0; },
      resize() { size(); if (!raf) ready.then(() => draw(performance.now())); },
    };
  }

  const built = {};
  function build(key) {
    if (built[key]) return built[key];
    const p = PANELS[key], box = el('div', 'sp-box'); let anim = null;
    if (p.cubes) anim = cubes(p, box);
    (p.sections || []).forEach((s) => { if (s.title) box.appendChild(el('p', 'sp-title', s.title)); box.appendChild(grid(s.items)); });
    return (built[key] = { box, anim });
  }
  const warm = () => Object.keys(PANELS).forEach(build);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); warm(); } }, { rootMargin: '600px 0px' });
    io.observe(strip);
  } else warm();

  let open = null;
  const stopAll = () => Object.values(built).forEach((b) => b.anim && b.anim.stop());
  strip.querySelectorAll('button.n').forEach((b) => {
    b.addEventListener('click', () => {
      const key = b.dataset.scope;
      strip.querySelectorAll('button.n').forEach((x) => x.setAttribute('aria-expanded', 'false'));
      stopAll();
      if (open === key) { panel.hidden = true; open = null; return; }
      const bk = build(key);
      panel.replaceChildren(bk.box);
      panel.hidden = false; open = key;
      b.setAttribute('aria-expanded', 'true');
      if (bk.anim) bk.anim.start();
    });
  });
  window.addEventListener('resize', () => { if (open && built[open].anim) built[open].anim.resize(); });
})();
