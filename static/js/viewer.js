(function () {
  'use strict';
  const PLAY = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9-5.5z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2h3v12H4zM9 2h3v12H9z"/></svg>';
  const cache = new Map();

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function img(src) {
    return new Promise((res, rej) => {
      const i = new Image(); i.onerror = () => rej(new Error('could not load ' + src));
      i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i));
      i.src = src;
    });
  }
  const wanted = new Map();
  function want(key, on) { wanted.set(key, Math.max(0, (wanted.get(key) || 0) + (on ? 1 : -1))); }
  function pump(key, e, s) {
    if (s.pumping || !(wanted.get(key) > 0)) return;
    const ch = s.meta.chunks, n = ch.files.length;
    let k = -1;
    for (let d = 0; d < n && k < 0; d++) for (const c of [s.focus + d, s.focus - d]) if (c >= 0 && c < n && !s.chunk[c]) { k = c; break; }
    if (k < 0) { s.full = true; return; }
    s.pumping = true;
    img(`${key}/${ch.files[k]}`).then((im) => { s.chunk[k] = im; e.listeners.forEach((f) => f(s)); })
      .catch(() => { s.chunk[k] = false; })
      .finally(() => { s.pumping = false; pump(key, e, s); });
  }
  function tileOf(s, ia) {
    const m = s.meta, c = m.cols, r = Math.floor(ia / c);
    if (m.chunks) {
      const k = Math.floor(r / m.chunks.rows), im = s.chunk[k];
      if (im) return [im, (ia % c) * 256, (r - k * m.chunks.rows) * 256, 256];
    }
    return [s.sheet, (ia % c) * s.t, r * s.t, s.t];
  }
  function loadSample(base, id, opts = {}) {
    const key = base + '/' + id;
    let e = cache.get(key);
    if (!e) {
      e = { listeners: new Set(), loadingFull: false };
      e.first = (async () => {
        const meta = await fetch(`${key}/meta.json`).then((r) => r.json());
        meta.givenSet = new Set(meta.given_bscans || []);
        const small = meta.preview ? img(`${key}/${meta.preview}`).catch(() => null) : Promise.resolve(null);
        const [enface, sm] = await Promise.all([img(`${key}/enface.webp`), small]);
        const s = { meta, enface, sheet: sm, t: sm ? meta.preview_tile : 256, full: !sm };
        if (meta.chunks) { s.chunk = meta.chunks.files.map(() => null); s.focus = Math.floor(Math.floor(meta.n_bscans / 2 / meta.cols) / meta.chunks.rows); }
        if (!sm) s.sheet = await img(`${key}/bscans.webp`);
        return s;
      })();
      cache.set(key, e);
    }
    if (opts.full !== false) {
      e.first.then((s) => {
        if (s.meta.chunks) { pump(key, e, s); return; }
        if (s.full || e.loadingFull) return;
        e.loadingFull = true;
        img(`${key}/bscans.webp`).then((full) => { s.sheet = full; s.t = 256; s.full = true; e.listeners.forEach((f) => f(s)); });
      });
    }
    return e.first;
  }
  function focusOn(base, id, ia) {
    const key = base + '/' + id, e = cache.get(key);
    if (!e) return;
    e.first.then((s) => { if (!s.meta.chunks) return; s.focus = Math.floor(Math.floor(ia / s.meta.cols) / s.meta.chunks.rows); pump(key, e, s); });
  }
  function onUpgrade(base, id, fn) {
    const e = cache.get(base + '/' + id); if (!e) return () => {};
    e.listeners.add(fn); return () => e.listeners.delete(fn);
  }

  class Viewer {
    constructor(root, base, opts = {}) {
      this.root = root; this.base = base; this.opts = opts;
      this.cur = null; this.alt = null; this.altLabel = ''; this.i = 0; this.timer = null; this.token = 0;
      this.build();
    }

    build() {
      const r = this.root;
      r.classList.add('vw');
      r.tabIndex = 0;
      const panels = el('div', 'vw-panels');
      const mk = (cls, cap) => {
        const fig = el('figure', 'vw-panel');
        const frame = el('div', 'vw-frame ' + cls);
        const c = el('canvas'); c.width = c.height = 512;
        const badge = el('span', 'badge');
        frame.append(c, badge);
        const fc = el('figcaption', null, cap);
        fig.append(frame, fc);
        panels.append(fig);
        return { frame, c, badge, fc };
      };
      this.E = mk('enface', 'En-face image');
      this.B = mk('bscan', '');
      const ctl = el('div', 'vw-controls');
      this.play = el('button', 'vw-play', PLAY);
      this.play.type = 'button'; this.play.setAttribute('aria-label', 'Play through the volume');
      this.slider = el('input'); this.slider.type = 'range'; this.slider.min = 0; this.slider.value = 0;
      this.slider.setAttribute('aria-label', 'B-scan index');
      ctl.append(this.play, this.slider);
      this.tl = el('canvas', 'vw-timeline'); this.tl.height = 36;
      this.info = el('p', 'vw-info');
      r.append(panels, ctl, this.tl, this.info);

      this.play.addEventListener('click', () => (this.timer ? this.stop() : this.start()));
      this.slider.addEventListener('input', () => { this.stop(); this.show(+this.slider.value); });
      this.B.c.addEventListener('wheel', (e) => { e.preventDefault(); this.stop(); this.show(this.i + (e.deltaY > 0 ? 1 : -1)); }, { passive: false });
      r.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); this.stop(); this.show(this.i + d); }
      });
      const drag = (canvas, fromEvent) => {
        let on = false;
        canvas.addEventListener('pointerdown', (e) => { on = true; canvas.setPointerCapture(e.pointerId); this.stop(); fromEvent(e); });
        canvas.addEventListener('pointermove', (e) => { if (on) fromEvent(e); });
        canvas.addEventListener('pointerup', () => { on = false; });
        canvas.addEventListener('pointercancel', () => { on = false; });
      };
      drag(this.E.c, (e) => { const b = this.E.c.getBoundingClientRect(); this.show(Math.floor(Math.min(Math.max((e.clientY - b.top) / b.height, 0), .9999) * this.n())); });
      drag(this.tl, (e) => { const b = this.tl.getBoundingClientRect(); this.show(Math.floor(Math.min(Math.max((e.clientX - b.left) / b.width, 0), .9999) * this.n())); });
      new ResizeObserver(() => this.drawTimeline()).observe(this.tl);
    }

    n() { return this.cur ? this.cur.meta.n_bscans : 1; }

    async load(id, opts = {}) {
      const tok = ++this.token;
      const frac = this.cur ? (this.i + .5) / this.n() : null;
      this.root.classList.add('loading');
      let s;
      try { s = await loadSample(this.base, id); } catch (err) { this.info.textContent = String(err); return; }
      if (tok !== this.token) return;
      this.root.classList.remove('loading');
      if (this.curKey) want(this.curKey, false);
      this.curKey = this.base + '/' + id; this.curId = id; want(this.curKey, true);
      this.cur = s;
      if (this.unsub) this.unsub();
      this.unsub = onUpgrade(this.base, id, () => { if (this.cur === s) this.show(this.i); });
      this.slider.max = s.meta.n_bscans - 1;
      let i;
      if (opts.index !== undefined) i = opts.index;
      else if (opts.keep && frac !== null) i = Math.floor(frac * s.meta.n_bscans);
      else i = opts.first !== undefined ? opts.first : Math.floor(s.meta.n_bscans / 2);
      this.E.frame.classList.toggle('given', !!s.meta.enface_given);
      this.E.badge.textContent = s.meta.enface_given ? 'GIVEN' : 'GENERATED';
      if (this.opts.describe) this.info.innerHTML = this.opts.describe(s.meta);
      this.show(i);
      if (opts.autoplay) this.start();
    }

    async setAlt(id, label) {
      if (this.altKey) { want(this.altKey, false); this.altKey = null; }
      if (!id) { this.alt = null; this.show(this.i); return; }
      this.altKey = this.base + '/' + id; this.altId = id; want(this.altKey, true);
      const s = await loadSample(this.base, id);
      onUpgrade(this.base, id, () => { if (this.alt === s) this.show(this.i); });
      this.alt = s; this.altLabel = label || 'compare';
      this.show(this.i);
    }

    show(i) {
      if (!this.cur) return;
      const n = this.n();
      i = Math.min(Math.max(i, 0), n - 1);
      this.i = i; this.slider.value = i;
      const s = this.alt || this.cur;
      const m = s.meta;
      const ia = Math.min(Math.floor((i + .5) / n * m.n_bscans), m.n_bscans - 1);
      const given = !this.alt && this.cur.meta.givenSet.has(i);
      const b = this.B.c.getContext('2d');
      const [im, sx, sy, tt] = tileOf(s, ia);
      b.drawImage(im, sx, sy, tt, tt, 0, 0, 512, 512);
      if (m.chunks) focusOn(this.base, this.alt ? this.altId : this.curId, ia);
      const e = this.E.c.getContext('2d');
      e.drawImage(s.enface, 0, 0, 512, 512);
      const gs = this.cur.meta.givenSet;
      if (!this.alt && gs.size && gs.size < n) {
        e.fillStyle = 'rgba(225, 29, 72, .55)';
        for (const g of gs) { const y = (g + .5) / n * 512; e.fillRect(0, y - 1, 512, 2); }
      }
      const y = (i + .5) / n * 512;
      e.strokeStyle = given ? '#e11d48' : '#22c55e'; e.lineWidth = 4;
      e.beginPath(); e.moveTo(0, y); e.lineTo(512, y); e.stroke();
      this.B.frame.classList.toggle('given', given);
      this.E.frame.classList.toggle('given', !this.alt && !!this.cur.meta.enface_given);
      if (this.alt) {
        this.B.badge.textContent = this.E.badge.textContent = this.altLabel.toUpperCase();
        this.B.badge.classList.add('alt'); this.E.badge.classList.add('alt');
      } else {
        this.B.badge.classList.remove('alt'); this.E.badge.classList.remove('alt');
        this.B.badge.textContent = given ? 'GIVEN' : 'GENERATED';
        this.E.badge.textContent = this.cur.meta.enface_given ? 'GIVEN' : 'GENERATED';
      }
      this.B.fc.textContent = `B-scan ${i + 1} of ${n}`;
      this.drawTimeline();
    }

    drawTimeline() {
      if (!this.cur) return;
      const cv = this.tl, w = Math.max(1, Math.round(cv.getBoundingClientRect().width * (window.devicePixelRatio || 1)));
      if (cv.width !== w) cv.width = w;
      const h = cv.height, n = this.n(), ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, h * .35, w, h * .3);
      ctx.fillStyle = '#e11d48';
      for (const g of this.cur.meta.givenSet) ctx.fillRect(g / n * w, h * .15, Math.max(w / n, 2), h * .7);
      const x = (this.i + .5) / n * w;
      ctx.fillStyle = '#0f172a'; ctx.fillRect(x - 2, 0, 4, h);
    }

    start() {
      this.play.innerHTML = PAUSE;
      const step = () => { this.show(this.i + 1 >= this.n() ? 0 : this.i + 1); this.timer = setTimeout(step, this.n() > 100 ? 35 : 90); };
      step();
    }
    stop() { if (this.timer) clearTimeout(this.timer); this.timer = null; this.play.innerHTML = PLAY; }
  }

  window.Viewer = Viewer;
  window.loadSample = loadSample;
  window.tileOf = tileOf;
  window.onUpgrade = onUpgrade;
})();
