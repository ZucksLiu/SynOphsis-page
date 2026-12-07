(function () {
  'use strict';
  const C = window.CONTENT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const seen = (node, fn, opts = { threshold: 0.25 }) => {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting, e)), opts).observe(node);
  };

  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 }) : null;
  const watch = (n) => (io ? io.observe(n) : n.classList.add('in'));
  $$('.em').forEach(watch);
  const dots = new Map($$('.rail a').map((a) => [a.getAttribute('href').slice(1), a]));
  $$('section[id]').forEach((s) => seen(s, (on) => {
    if (on && dots.has(s.id)) { dots.forEach((a) => a.classList.remove('on')); dots.get(s.id).classList.add('on'); }
  }, { rootMargin: '-45% 0px -50% 0px' }));
  $$('[data-count]').forEach((n) => {
    const to = parseFloat(n.dataset.count), dec = +(n.dataset.dec || 0), pre = n.dataset.prefix || '', suf = n.dataset.suffix || '';
    const from = n.dataset.from ? parseFloat(n.dataset.from) : 0, fmt = (v) => pre + v.toFixed(dec) + suf;
    if (reduce) return;
    n.textContent = fmt(from);
    let done = false;
    seen(n, (on) => {
      if (!on || done) return; done = true;
      const t0 = performance.now();
      const f = (t) => { const p = Math.min((t - t0) / 1400, 1); n.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }, { threshold: 0.6 });
  });

  const LB = (() => {
    const root = $('#lightbox'), view = $('.lb-view', root), im = $('img', view), title = $('.lb-title', root), cap = $('.lb-cap', root);
    let list = [], k = 0, s = 1, x = 0, y = 0, fit = 1;
    const apply = () => { im.style.transform = `translate(${x}px, ${y}px) scale(${s})`; };
    const fitNow = () => { const vw = view.clientWidth, vh = view.clientHeight, iw = im.naturalWidth, ih = im.naturalHeight; fit = Math.min(vw / iw, vh / ih, 1); s = fit; x = (vw - iw * s) / 2; y = (vh - ih * s) / 2; apply(); };
    const show = () => { const f = list[k]; title.textContent = f.t; cap.textContent = f.d || ''; im.onload = fitNow; im.src = f.src; if (im.complete && im.naturalWidth) fitNow(); };
    const zoomAt = (f, cx, cy) => { const ns = Math.min(Math.max(s * f, fit * 0.8), 6); x = cx - (cx - x) * (ns / s); y = cy - (cy - y) * (ns / s); s = ns; apply(); };
    view.addEventListener('wheel', (e) => { e.preventDefault(); const b = view.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - b.left, e.clientY - b.top); }, { passive: false });
    let drag = null;
    view.addEventListener('pointerdown', (e) => { drag = { px: e.clientX, py: e.clientY, x, y }; view.setPointerCapture(e.pointerId); view.classList.add('drag'); });
    view.addEventListener('pointermove', (e) => { if (drag) { x = drag.x + e.clientX - drag.px; y = drag.y + e.clientY - drag.py; apply(); } });
    view.addEventListener('pointerup', () => { drag = null; view.classList.remove('drag'); });
    view.addEventListener('dblclick', (e) => { const b = view.getBoundingClientRect(); if (s > fit * 1.05) fitNow(); else zoomAt(2.5, e.clientX - b.left, e.clientY - b.top); });
    const close = () => { root.classList.remove('open'); document.body.style.overflow = ''; };
    const step = (d) => { if (list.length > 1) { k = (k + d + list.length) % list.length; show(); } };
    $('.lb-close', root).addEventListener('click', close);
    $('.lb-in', root).addEventListener('click', () => zoomAt(1.3, view.clientWidth / 2, view.clientHeight / 2));
    $('.lb-out', root).addEventListener('click', () => zoomAt(1 / 1.3, view.clientWidth / 2, view.clientHeight / 2));
    $('.lb-fit', root).addEventListener('click', fitNow);
    $('.lb-prev', root).addEventListener('click', () => step(-1));
    $('.lb-next', root).addEventListener('click', () => step(1));
    document.addEventListener('keydown', (e) => {
      if (!root.classList.contains('open')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
    });
    window.addEventListener('resize', () => { if (root.classList.contains('open')) fitNow(); });
    return { open(l, i = 0) { list = l; k = i; root.classList.add('open'); document.body.style.overflow = 'hidden'; show(); } };
  })();

  (async function opening() {
    const stage = $('#stage'); if (!stage) return;
    const eye = $('.eye', stage), again = $('.again', stage);
    const AR = 992 / 1586;
    let open = false, L = null;
    const wm = $('.wm', stage), WAR = 187 / 900;
    const closed = () => {
      const w = stage.clientWidth, vh = window.innerHeight || 800, wide = w >= 980;
      const ew0 = Math.min(w * (wide ? 0.32 : 0.72), wide ? 420 : 340, (vh * (wide ? 0.34 : 0.28)) / AR), h0 = ew0 * AR;
      const wm0 = Math.min(440, w * 0.74), wmY = 8 + h0 + 4;
      return { ew0, h0, wm0, eye: [(w - ew0) / 2, 8, 1], wm: [(w - wm0) / 2, wmY, 1], H: wmY + wm0 * WAR + 16 };
    };
    const placeClosed = () => {
      const c = closed(); [eye, wm, stage].forEach((n) => { n.style.transition = 'none'; });
      Object.assign(eye.style, { left: '0px', top: '0px', width: c.ew0 + 'px', transform: `translate(${c.eye[0]}px, ${c.eye[1]}px)` });
      Object.assign(wm.style, { left: '0px', top: '0px', width: c.wm0 + 'px', transform: `translate(${c.wm[0]}px, ${c.wm[1]}px)` });
      stage.style.setProperty('--sh', c.H + 'px');
      void stage.offsetHeight; [eye, wm, stage].forEach((n) => { n.style.transition = ''; });
    };
    placeClosed();
    window.addEventListener('resize', () => { if (!L) placeClosed(); });
    let W = {};
    try { W = await fetch('static/hero/wall.json').then((r) => r.json()); } catch (e) { return; }
    const H = 'static/hero/';
    const warm = [];
    const later = (u) => { const i = el('img'); i.alt = ''; i.decoding = 'async'; i.dataset.src = u; return i; };
    let rest = false;
    const loadRest = () => {
      if (rest) return; rest = true;
      const c = $('.color', eye); if (c.dataset.src) c.src = c.dataset.src;
      $$('img[data-src]', stage).forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
      setTimeout(() => warm.forEach((u) => { new Image().src = u; }), 600);
    };
    const short = (d) => d.replace('Heidelberg ', '').replace('Topcon ', '').replace('Zeiss ', '');
    const tiles = [];
    const mk = (kind, cells, label, title) => {
      const t = el('div', 'ht'); const inn = el('div', 'in'); t.append(inn); t.title = title || label;
      tiles.push({ node: t, inn, kind, cells, label }); stage.append(t); return tiles[tiles.length - 1];
    };
    function volGL(canvas) {
      const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: true });
      if (!gl) return null;
      const BOX = [1.0, 0.62, 1.0];
      const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = v; } return o; };
      const persp = (fy, asp, n, f) => { const t2 = 1 / Math.tan(fy / 2); return new Float32Array([t2 / asp, 0, 0, 0, 0, t2, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
      const look = (e, c, u) => {
        const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
        const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const z = nrm(sub(e, c)), x = nrm(cr(u, z)), y = cr(z, x);
        return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
      };
      const inv = (m) => {
        const o = new Float32Array(16), [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m;
        const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
        const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
        const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
        const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
        o[0] = (a11 * b11 - a12 * b10 + a13 * b09) * d; o[1] = (a02 * b10 - a01 * b11 - a03 * b09) * d; o[2] = (a31 * b05 - a32 * b04 + a33 * b03) * d; o[3] = (a22 * b04 - a21 * b05 - a23 * b03) * d;
        o[4] = (a12 * b08 - a10 * b11 - a13 * b07) * d; o[5] = (a00 * b11 - a02 * b08 + a03 * b07) * d; o[6] = (a32 * b02 - a30 * b05 - a33 * b01) * d; o[7] = (a20 * b05 - a22 * b02 + a23 * b01) * d;
        o[8] = (a10 * b10 - a11 * b08 + a13 * b06) * d; o[9] = (a01 * b08 - a00 * b10 - a03 * b06) * d; o[10] = (a30 * b04 - a31 * b02 + a33 * b00) * d; o[11] = (a21 * b02 - a20 * b04 - a23 * b00) * d;
        o[12] = (a11 * b07 - a10 * b09 - a12 * b06) * d; o[13] = (a00 * b09 - a01 * b07 + a02 * b06) * d; o[14] = (a31 * b01 - a30 * b03 - a32 * b00) * d; o[15] = (a20 * b03 - a21 * b01 + a22 * b00) * d;
        return o;
      };
      const proj = (m, p) => { const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [x / w, y / w]; };
      const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const prog = (vs, fs) => { const o = gl.createProgram(); gl.attachShader(o, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(o, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(o); if (!gl.getProgramParameter(o, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(o)); return o; };
      const VOL = prog(`#version 300 es
        in vec2 p; out vec2 ndc; void main() { ndc = p; gl_Position = vec4(p, 0., 1.); }`, `#version 300 es
        precision highp float; precision highp sampler3D;
        in vec2 ndc; out vec4 o;
        uniform sampler3D vol; uniform mat4 iv; uniform vec3 box; uniform float cut, lo, hi, dens; uniform int octa;
        vec3 cmap(float v) { return octa == 1 ? mix(vec3(.45, .04, .06), vec3(1., .9, .55), v) : mix(vec3(.30, .27, .26), vec3(1., .97, .92), v); }
        void main() {
          vec4 a = iv * vec4(ndc, -1., 1.), b = iv * vec4(ndc, 1., 1.);
          vec3 ro = a.xyz / a.w, rd = normalize(b.xyz / b.w - ro);
          vec3 t0 = (-box * .5 - ro) / rd, t1 = (box * .5 - ro) / rd, mn = min(t0, t1), mx = max(t0, t1);
          float tn = max(max(mn.x, mn.y), mn.z), tf = min(min(mx.x, mx.y), mx.z);
          if (tf <= max(tn, 0.)) { o = vec4(0.); return; }
          tn = max(tn, 0.);
          const int N = 180; float dt = (tf - tn) / float(N);
          float jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
          vec3 acc = vec3(0.); float al = 0., sp = 0.;
          for (int i = 0; i < N; i++) {
            vec3 q = ro + rd * (tn + (float(i) + jit) * dt);
            vec3 tc = vec3(q.x / box.x + .5, .5 - q.y / box.y, q.z / box.z + .5);
            float v = texture(vol, tc).r, s = tc.z - cut;
            if (i > 0 && s * sp <= 0.) {   // the cut: an opaque B-scan face
            vec3 c = cmap(v) * (.12 + 1.05 * smoothstep(lo * .75, hi, v));
            acc += (1. - al) * .94 * c; al += (1. - al) * .94;
            }
            sp = s;
            float aa = smoothstep(lo, hi, v); aa = aa * aa * dens * dt * 60.;
            if (s > 0.) aa *= .035;
            acc += (1. - al) * aa * cmap(v); al += (1. - al) * aa;
            if (al > .97) break;
          }
          o = vec4(acc, al);
        }`);
      const LIDP = prog(`#version 300 es
        in vec3 pos; in vec2 uv; uniform mat4 vp; out vec2 vuv; void main() { vuv = uv; gl_Position = vp * vec4(pos, 1.); }`, `#version 300 es
        precision highp float; in vec2 vuv; out vec4 o; uniform sampler2D en; uniform float cutv;
        void main() { vec4 c = texture(en, vuv); float a = smoothstep(.02, .07, max(c.r, max(c.g, c.b)));   /* the black outside a fundus photograph is left out */
          if (abs(vuv.y - cutv) < .007) { c = vec4(.13, .77, .37, 1.); a = 1.; } o = vec4(c.rgb * a, a); }`);
      const LINES = prog(`#version 300 es
        in vec3 pos; uniform mat4 vp; void main() { gl_Position = vp * vec4(pos, 1.); }`, `#version 300 es
        precision highp float; out vec4 o; uniform vec4 col; void main() { o = vec4(col.rgb * col.a, col.a); }`);
      const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const lidBuf = gl.createBuffer(), lineBuf = gl.createBuffer();
      const U = (pr, n) => gl.getUniformLocation(pr, n);
      function prepare(d) {
        if (d.tex) return;
        const m = d.meta, T = m.tile, n = m.n, c = document.createElement('canvas'); c.width = d.sheet.width; c.height = d.sheet.height;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(d.sheet, 0, 0);
        const px = x.getImageData(0, 0, c.width, c.height).data, vol = new Uint8Array(T * T * n);
        for (let k = 0; k < n; k++) {
          const ox = (k % m.cols) * T, oy = Math.floor(k / m.cols) * T;
          for (let r = 0; r < T; r++) { const row = ((oy + r) * c.width + ox) * 4, base = k * T * T + r * T; for (let q = 0; q < T; q++) vol[base + q] = px[row + q * 4]; }
        }
        const smp = []; for (let i = 0; i < vol.length; i += 97) smp.push(vol[i]); smp.sort((a, b) => a - b);
        d.lo = smp[Math.floor(smp.length * 0.62)] / 255; d.hi = Math.min(1, smp[Math.floor(smp.length * 0.997)] / 255 + 0.02);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        const vt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, vt);
        gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, T, T, n, 0, gl.RED, gl.UNSIGNED_BYTE, vol);
        [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((f) => gl.texParameteri(gl.TEXTURE_3D, f, gl.LINEAR));
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R].forEach((f) => gl.texParameteri(gl.TEXTURE_3D, f, gl.CLAMP_TO_EDGE));
        const et = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, et);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, d.en);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        d.tex = { vt, et };
      }
      function clear() {
        gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      }
      function view(v) {
        const d = v.d; if (!d || !d.tex) return null;
        const sc = canvas.width / canvas.clientWidth, [rx, ry, rw, rh] = v.rect.map((q) => q * sc);
        const vx = Math.round(rx), vy = Math.round(canvas.height - ry - rh), vw = Math.round(rw), vh = Math.round(rh);
        gl.enable(gl.SCISSOR_TEST); gl.scissor(vx, vy, vw, vh); gl.viewport(vx, vy, vw, vh);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const tgt = [0, v.ty, 0], eyeP = [v.R * Math.cos(v.pitch) * Math.sin(v.yaw), v.ty + v.R * Math.sin(v.pitch), v.R * Math.cos(v.pitch) * Math.cos(v.yaw)];
        const vp = mul(persp(0.5, vw / vh, 0.1, 20), look(eyeP, tgt, [0, 1, 0]));
        const m = d.meta, cut = v.cut, kb = Math.min(m.n_bscans - 1, Math.floor(cut * m.n_bscans - 1e-6)), LID = BOX[1] / 2 + v.lid;
        gl.useProgram(VOL);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, d.tex.vt); gl.uniform1i(U(VOL, 'vol'), 0);
        gl.uniformMatrix4fv(U(VOL, 'iv'), false, inv(vp)); gl.uniform3fv(U(VOL, 'box'), BOX); gl.uniform1f(U(VOL, 'cut'), cut);
        gl.uniform1f(U(VOL, 'lo'), d.lo); gl.uniform1f(U(VOL, 'hi'), d.hi);
        gl.uniform1f(U(VOL, 'dens'), m.volume === 'thick_octa' ? 0.9 : 0.75); gl.uniform1i(U(VOL, 'octa'), m.volume === 'thick_octa' ? 1 : 0);
        const lp = gl.getAttribLocation(VOL, 'p'); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(lp);
        const [bx, by, bz] = BOX.map((q) => q / 2), zc = -bz + cut * 2 * bz;
        const C8 = [[-bx, -by, -bz], [bx, -by, -bz], [bx, by, -bz], [-bx, by, -bz], [-bx, -by, bz], [bx, -by, bz], [bx, by, bz], [-bx, by, bz]];
        const E12 = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
        const seg = (list) => { const a = []; list.forEach(([p2, q]) => a.push(...p2, ...q)); return a; };
        const lines = (pts, col) => {
          gl.useProgram(LINES); gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.DYNAMIC_DRAW);
          const l2 = gl.getAttribLocation(LINES, 'pos'); gl.enableVertexAttribArray(l2); gl.vertexAttribPointer(l2, 3, gl.FLOAT, false, 0, 0);
          gl.uniformMatrix4fv(U(LINES, 'vp'), false, vp); gl.uniform4fv(U(LINES, 'col'), col);
          gl.drawArrays(gl.LINES, 0, pts.length / 3); gl.disableVertexAttribArray(l2);
        };
        lines(seg(E12.map(([a, b]) => [C8[a], C8[b]])), [0.37, 0.92, 0.83, 0.55]);
        const cr = [[-bx, -by, zc], [bx, -by, zc], [bx, by, zc], [-bx, by, zc]];
        lines(seg([[cr[0], cr[1]], [cr[1], cr[2]], [cr[2], cr[3]], [cr[3], cr[0]]]), [0.13, 0.77, 0.37, 0.95]);
        const lidC = [[-bx, LID, -bz], [bx, LID, -bz], [bx, LID, bz], [-bx, LID, bz]];
        lines(seg([[lidC[0], C8[3]], [lidC[1], C8[2]], [lidC[2], C8[6]], [lidC[3], C8[7]]]), [0.6, 0.85, 0.95, 0.35]);
        gl.useProgram(LIDP);
        gl.bindBuffer(gl.ARRAY_BUFFER, lidBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-bx, LID, -bz, 0, 0, bx, LID, -bz, 1, 0, bx, LID, bz, 1, 1, -bx, LID, -bz, 0, 0, bx, LID, bz, 1, 1, -bx, LID, bz, 0, 1]), gl.DYNAMIC_DRAW);
        const a1 = gl.getAttribLocation(LIDP, 'pos'), a2 = gl.getAttribLocation(LIDP, 'uv');
        gl.enableVertexAttribArray(a1); gl.vertexAttribPointer(a1, 3, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(a2); gl.vertexAttribPointer(a2, 2, gl.FLOAT, false, 20, 12);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, d.tex.et);
        gl.uniform1i(U(LIDP, 'en'), 1); gl.uniformMatrix4fv(U(LIDP, 'vp'), false, vp); gl.uniform1f(U(LIDP, 'cutv'), (kb + 0.5) / m.n_bscans);
        gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disableVertexAttribArray(a1); gl.disableVertexAttribArray(a2);
        lines(seg([[[-bx, LID, zc], [bx, LID, zc]]]), [0.13, 0.77, 0.37, 1]);
        const at = (q) => { const r = proj(vp, q); return [v.rect[0] + (r[0] * 0.5 + 0.5) * v.rect[2], v.rect[1] + (0.5 - r[1] * 0.5) * v.rect[3]]; };
        return { kb, at, C8, LID, bx, by, bz, zc };
      }
      return { gl, prepare, clear, view };
    }
    const loadImg = (u) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
    const cubeData = (base, key, d) => {
      if (!d.p) d.p = Promise.all([loadImg(`${base}/${key}/frames.webp`), loadImg(`${base}/${key}/enface.webp`)]).then(([sheet, en]) => { d.sheet = sheet; d.en = en; });
      return d.p;
    };
    window.SynCube = { volGL, cubeData };
    function makeCube(t) {
      t.node.classList.add('cubet');
      const root = el('div', 'cube-tile');
      root.innerHTML = `<div class="cv"><canvas></canvas><span class="cl l2d">2D en-face image</span><span class="cl l3d">3D volume</span>
        <span class="cl lcut"></span><span class="chint">drag to turn</span></div><div class="cpills"></div>`;
      t.inn.append(root);
      const cv = $('.cv', root), canvas = $('canvas', root), pills = $('.cpills', root);
      const l2d = $('.l2d', root), l3d = $('.l3d', root), lcut = $('.lcut', root);
      const S = { list: [], data: {}, k: 0, raf: 0, t0: 0, user: false, swap: 0, yaw: -0.62, drag: null, yawOff: 0 };
      const G = volGL(canvas);
      if (!G) cv.classList.add('nogl');
      function draw(now) {
        const d = S.data[S.list[S.k]]; if (!G || !d || !d.sheet) return;
        G.prepare(d); G.clear();
        const tt = (now - S.t0) / 1000, cw = canvas.clientWidth, ch = canvas.clientHeight;
        const yaw = S.drag ? S.yaw : -0.62 + S.yawOff + 0.32 * Math.sin(tt * 0.35); if (!S.drag) S.yaw = yaw;
        const ph = (tt / 6) % 1, cut = 1 - 0.85 * (0.5 - 0.5 * Math.cos(2 * Math.PI * ph));
        const r = G.view({ d, rect: [0, 0, cw, ch], yaw, pitch: 0.5, R: 3.9, ty: 0.2, cut, lid: 0.42 });
        if (!r) return;
        const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        const pl = r.at([0, r.LID, 0]), pv = [0, 1, 4, 5].map((i) => r.at(r.C8[i])), pc = r.at([r.bx, r.by, r.zc]);
        Object.assign(l2d.style, { left: cl(pl[0], 70, cw - 70) + 'px', top: cl(pl[1], 12, ch - 12) + 'px' });
        Object.assign(l3d.style, { left: cl(pv.reduce((a, q) => a + q[0], 0) / 4, 50, cw - 50) + 'px', top: cl(Math.max(...pv.map((q) => q[1])) + 12, 12, ch - 10) + 'px' });
        const right = pc[0] + 8 + lcut.offsetWidth < cw - 4; lcut.style.transform = right ? 'translate(0, -50%)' : 'translate(-100%, -50%)';
        Object.assign(lcut.style, { left: (right ? pc[0] + 8 : pc[0] - 8) + 'px', top: cl(pc[1], 10, ch - 10) + 'px' });
        lcut.textContent = `B-scan ${r.kb + 1} / ${d.meta.n_bscans}`;
      }
      function loop(now) { draw(now); S.raf = requestAnimationFrame(loop); }
      function select(k) {
        S.k = k; $$('button', pills).forEach((b, i) => b.classList.toggle('on', i === k));
        cubeData('static/hero/cube', S.list[k], S.data[S.list[k]]).then(() => { if (S.k === k && !S.raf) draw(performance.now()); });
      }
      cv.addEventListener('pointerdown', (e) => { S.drag = { x: e.clientX, yaw: S.yaw }; cv.setPointerCapture(e.pointerId); S.user = true; });
      cv.addEventListener('pointermove', (e) => { if (S.drag) S.yaw = S.drag.yaw + (e.clientX - S.drag.x) * 0.008; });
      const up = () => { if (!S.drag) return; const tt = (performance.now() - S.t0) / 1000; S.yawOff = S.yaw + 0.62 - 0.32 * Math.sin(tt * 0.35); S.drag = null; };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      const ready = fetch('static/hero/cube/index.json').then((r) => r.json()).then((ix) => {
        ix.forEach((m) => { S.list.push(m.key); S.data[m.key] = { meta: m }; });
        ix.forEach((m, i) => { const b = el('button', null, m.label); b.type = 'button'; b.addEventListener('click', () => { S.user = true; select(i); }); pills.append(b); });
      });
      return {
        resize(w, h) {
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5), ch = Math.max(60, h - 34);
          canvas.style.width = w + 'px'; canvas.style.height = ch + 'px'; canvas.width = Math.round(w * dpr); canvas.height = Math.round(ch * dpr);
          if (S.raf === 0) ready.then(() => draw(performance.now()));
        },
        start() {
          ready.then(() => {
            select(S.k); S.list.forEach((k) => cubeData('static/hero/cube', k, S.data[k]));
            if (!S.t0) S.t0 = performance.now();
            if (!S.raf && G) S.raf = requestAnimationFrame(loop);
            if (!S.swap && !reduce) S.swap = setInterval(() => { if (!S.user) select((S.k + 1) % S.list.length); }, 12000);
          });
        },
        stop() { cancelAnimationFrame(S.raf); S.raf = 0; clearInterval(S.swap); S.swap = 0; },
      };
    }
    function makeCubeGrid(t) {
      t.node.classList.add('cubet');
      const root = el('div', 'cgrid'); const canvas = el('canvas'); root.append(canvas); t.inn.append(root);
      const S = { list: [], data: {}, raf: 0, t0: 0, labs: [] };
      const G = volGL(canvas);
      if (!G) root.classList.add('nogl');
      const cells = () => {
        const cw = canvas.clientWidth, ch = canvas.clientHeight, n = S.list.length, cols = 3, rows = Math.ceil(n / cols), gx = 6, gy = 6, LAB = 16;
        const w = (cw - (cols - 1) * gx) / cols, h = (ch - (rows - 1) * gy) / rows;
        return S.list.map((_, i) => [(i % cols) * (w + gx), Math.floor(i / cols) * (h + gy), w, h - LAB]);
      };
      function draw(now) {
        if (!G) return;
        G.clear();
        const tt = (now - S.t0) / 1000, R = cells();
        S.list.forEach((k, i) => {
          const d = S.data[k]; if (!d.sheet) return; G.prepare(d);
          const ph = ((tt + i * 0.9) / 7) % 1, cut = 1 - 0.8 * (0.5 - 0.5 * Math.cos(2 * Math.PI * ph));
          G.view({ d, rect: R[i], yaw: -0.65 + 0.28 * Math.sin(tt * 0.35 + i * 0.6), pitch: 0.55, R: 3.05, ty: 0.14, cut, lid: 0.28 });
          Object.assign(S.labs[i].style, { left: R[i][0] + R[i][2] / 2 + 'px', top: R[i][1] + R[i][3] + 1 + 'px' });
        });
      }
      function loop(now) { draw(now); S.raf = requestAnimationFrame(loop); }
      const ready = fetch('static/hero/cubes_dev/index.json').then((r) => r.json()).then((ix) => {
        ix.forEach((m) => { S.list.push(m.key); S.data[m.key] = { meta: m }; const l = el('span', 'glab2', m.label); root.append(l); S.labs.push(l); });
      });
      return {
        resize(w, h) {
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
          if (S.raf === 0) ready.then(() => draw(performance.now()));
        },
        start() {
          ready.then(() => {
            Promise.all(S.list.map((k) => cubeData('static/hero/cubes_dev', k, S.data[k]))).then(() => { if (!S.raf) draw(performance.now()); });
            if (!S.t0) S.t0 = performance.now();
            if (!S.raf && G) S.raf = requestAnimationFrame(loop);
          });
        },
        stop() { cancelAnimationFrame(S.raf); S.raf = 0; },
      };
    }
    const pairTile = (kind, p, label, title) => {
      const t = mk(kind, 2, label, title); t.node.classList.add('big');
      const en = el('div'); en.style.cssText = 'position:relative;height:100%;aspect-ratio:1;flex:none';
      const eim = later(H + p.enface); eim.style.height = '100%';
      const mark = el('span', 'mk'); en.append(eim, mark);
      const bim = later(H + p.frames[0]);
      const fi = el('span', 'fi', p.frame_labels[0]);
      t.inn.append(en, bim, fi, el('span', 'lab', label));
      t.frames = p.frames.map((f) => H + f); t.im = bim; t.k = 0; t.mark = mark; t.fi = fi; t.fl = p.frame_labels; t.n = p.n;
      p.frames.slice(1).forEach((f) => warm.push(H + f));
      return t;
    };
    const cube = makeCube(mk('pair', 1, '', 'A volume and its en-face image, generated together by SynOphsis-XL'));
    const T3 = { healthy: 'Healthy', erm: 'ERM', cystoid: 'Cystoid', amd: 'AMD' };
    (W.text3d || []).forEach((p) => {
      const t = mk('t3d', 1, T3[p.arm], `“${p.prompt}”: the same seed for all four prompts`);
      t.node.classList.add('t3d');
      const im = later(H + p.frames[0]); t.inn.append(im, el('span', 'lab', `<b>“${T3[p.arm] || p.arm}”</b><i>3D volume</i>`));
      t.frames = p.frames.map((f) => H + f); t.im = im; t.k = 0; p.frames.slice(1).forEach((f) => warm.push(H + f));
    });
    const grid = makeCubeGrid(mk('vol', 1, '', 'Volumes of six acquisition settings, three vendors, generated with their en-face images'));
    let PI = []; try { PI = await fetch('static/pilot/index.json').then((r) => r.json()); } catch (e) { PI = []; }
    const p4 = PI.find((x) => x.task === 'T4');
    if (p4) {
      const g = mk('p2d', 1, 'Aurora', 'Given: a handheld Aurora photograph (acquired, AI-READI)'); g.node.classList.add('given', 'pbig');
      g.inn.append(later('static/pilot/' + p4.given.src), el('span', 'lab', '<b>Aurora</b><i>given</i>'));
      const SN = { maestro2: 'Maestro2', eidon_cfp: 'Eidon', cirrus_ir: 'Cirrus IR', spectralis_ir: 'Spectralis' };
      p4.targets.forEach((x) => { const q = mk('p2d', 1, SN[x.type], `${x.name}, generated from the Aurora photograph`); q.inn.append(later('static/pilot/' + x.gen), el('span', 'lab', `<b>${SN[x.type] || x.name}</b><i>generated</i>`)); });
    }
    const seen2d = new Set();
    W.twod.filter((x) => x.fig === 'A.10').forEach((x) => {
      if (seen2d.has(x.label)) return; seen2d.add(x.label);
      const nm = { 'External eye': 'External', 'Orbital MRI': 'MRI' }[x.label] || x.label;
      const t = mk('2d', 1, nm, `${x.label}, unconditional`);
      t.inn.append(later(H + x.src), el('span', 'lab', `<b>${nm}</b>`));
    });
    const tl = ['<b>CFP</b><i>DR</i>', '<b>OCT</b><i>macular</i>', '<b>FFA</b><i>CNV</i>'];
    [0, 1, 8, 9, 16, 17].forEach((k) => {
      const x = W.text[k]; if (!x) return; const r = Math.floor(k / 8);
      const t = mk('text', 1, tl[r], `Text-conditioned: “${x.prompt}”`);
      t.inn.append(later(H + x.src), el('span', 'lab', tl[r]));
    });
    (W.cond || []).forEach((row) => row.items.forEach((x) => {
      const t = mk('cond', 1, x.label, `${row.label}: ${x.label} ${x.given ? 'given' : 'generated'}`);
      if (x.given) t.node.classList.add('given');
      t.inn.append(later(H + x.src), el('span', 'lab', `<b>${x.label}</b><i>${x.given ? 'given' : 'generated'}</i>`));
    }));
    const groups = {
      pair: el('div', 'gl main', 'Joint 3D–2D generation<small>volume and en-face image, sampled together</small>'),
      vol: el('div', 'gl', '3D across devices<small>3 vendors &middot; 6&times;6 to 12&times;12 mm &middot; disc</small>'),
      p2d: el('div', 'gl', '2D → 2D generation<small>one photo &rarr; four devices</small>'),
      '2d': el('div', 'gl', 'Unconditional 2D<small>one per modality</small>'),
      text: el('div', 'gl', 'Text-conditioned generation<small>2D and 3D from a prompt</small>'),
      cond: el('div', 'gl', 'Conditional 3D–2D<small><span class="given-word">given</span> in red, the rest generated</small>'),
    };
    Object.values(groups).forEach((g) => stage.append(g));
    const arrow2d = el('div', 'p2arrow', '&rarr;'); stage.append(arrow2d);
    const NS = 'http://www.w3.org/2000/svg';
    const flow = document.createElementNS(NS, 'svg'); flow.setAttribute('class', 'flow'); flow.setAttribute('aria-hidden', 'true');
    const lines = Object.fromEntries(Object.keys(groups).map((k) => {
      const base = document.createElementNS(NS, 'path'); base.setAttribute('class', 'cn' + (k === 'pair' ? ' main' : ''));
      const dots = document.createElementNS(NS, 'path'); dots.setAttribute('class', 'cf' + (k === 'pair' ? ' main' : ''));
      flow.append(base, dots); return [k, [base, dots]];
    }));
    stage.prepend(flow);
    const panels = Object.fromEntries(Object.keys(groups).map((k) => { const p = el('div', 'gpanel' + (k === 'pair' ? '' : ' n')); stage.prepend(p); return [k, p]; }));

    function layout() {
      const w = stage.clientWidth, vh = window.innerHeight || 800, g = 6, wide = w >= 980;
      const c0 = closed(), ew0 = c0.ew0;
      const rail = $('.rail'), rr = rail && rail.getBoundingClientRect();
      const side = rr && rr.width ? Math.max(48, stage.getBoundingClientRect().right - rr.left + 12) : 48;
      const out = { closed: { eye: c0.eye, wm: c0.wm, H: c0.H }, ew0, wm0: c0.wm0, pos: tiles.map(() => null), g: {}, panels: {}, lines: {} };
      const of = (kind) => tiles.map((t, i) => [t, i]).filter(([t]) => t.kind === kind).map(([, i]) => i);
      const P = of('pair'), P3 = of('t3d'), V = of('vol'), D = of('2d'), X = of('text'), Q = of('cond'), N = of('p2d');
      const LS = 46, PAD = 10, GAP = LS + PAD + 12;
      const frame = (k, idx) => {
        const bx = idx.map((i) => out.pos[i]); if (!bx.length) return;
        const x0 = Math.min(...bx.map((b) => b[0])), y0 = Math.min(...bx.map((b) => b[1]));
        const x1 = Math.max(...bx.map((b) => b[0] + b[2])), y1 = Math.max(...bx.map((b) => b[1] + b[3]));
        out.g[k] = [x0, y0 - 8, x1 - x0]; out.panels[k] = [x0 - PAD, y0 - LS + 2, x1 - x0 + 2 * PAD, y1 - y0 + LS - 2 + PAD];
      };
      const AW = 18, size2d = (W2) => { const s2 = (W2 - AW - 3 * g) / 2.6; return { s1: 0.6 * s2, s2, h: 2 * s2 + g }; };
      const place2d = (x0, y0, W2) => {
        const { s1, s2, h } = size2d(W2), gx = x0 + s1 + AW + 2 * g;
        N.forEach((i, c) => { out.pos[i] = c === 0 ? [x0, y0 + (h - s1) / 2, s1, s1] : [gx + ((c - 1) % 2) * (s2 + g), y0 + Math.floor((c - 1) / 2) * (s2 + g), s2, s2]; });
        out.arrow2d = [x0 + s1 + g + AW / 2, y0 + h / 2];
        return h;
      };
      const placeText = (x0, y0, RW, T) => {
        X.forEach((i, c) => { out.pos[i] = [x0 + c * (T + g), y0, T, T]; });
        const w3 = (RW - 3 * g) / 4;
        P3.forEach((i, c) => { out.pos[i] = [x0 + c * (w3 + g), y0 + T + g, w3, T]; });
        return 2 * T + g;
      };
      let ew1, ex, ey, wmW, wmY, Hopen;
      if (wide) {
        const fit = (k) => {
          const RW = 400 * k, JW = RW, JH = RW * 0.58 + 34, T = (RW - 5 * g) / 6, LW = RW;
          const cellW = (RW - 2 * g) / 3, cellH = cellW * 0.66 + 16, DH = 2 * cellH + g;
          const ew = 300 * k, eh = ew * AR, ww = ew * 0.84, wh = ww * WAR, CG = 64 * k, y0 = 46;
          const eyTop = 14, wTop = eyTop + eh + 2, yc = wTop + wh + LS + 14, G2 = size2d(ew).h;
          const H = Math.max(y0 + JH + GAP + DH, y0 + 3 * (2 * T + g) + 2 * GAP, yc + G2 + PAD + 44) + PAD + 8;
          const width = ew + 2 * CG + 4 * PAD + RW + LW + 2 * side;
          return { RW, LW, JW, JH, T, DH, ew, eh, ww, wh, CG, y0, eyTop, wTop, yc, H, ok: width <= w && H + 200 <= vh };
        };
        let k = 1.15, F = fit(k);
        while (!F.ok && k > 0.6) { k -= 0.02; F = fit(k); }
        const { RW, LW, JW, JH, T, DH, CG, y0, yc } = F, cx = w / 2;
        ew1 = F.ew; ex = cx - ew1 / 2; ey = F.eyTop; wmW = F.ww; wmY = F.wTop;
        const rx = cx + ew1 / 2 + CG + PAD, lx = cx - ew1 / 2 - CG - PAD - LW;
        P.forEach((i) => { out.pos[i] = [rx, y0, JW, JH]; });
        V.forEach((i) => { out.pos[i] = [rx, y0 + JH + GAP, RW, DH]; });
        D.forEach((i, c) => { out.pos[i] = [lx + (c % 6) * (T + g), y0 + Math.floor(c / 6) * (T + g), T, T]; });
        const yt = y0 + 2 * T + g + GAP, th = placeText(lx, yt, LW, T);
        const yq = yt + th + GAP;
        Q.forEach((i, c) => { out.pos[i] = [lx + (c % 6) * (T + g), yq + Math.floor(c / 6) * (T + g), T, T]; });
        place2d(ex, yc, ew1);
        Hopen = F.H;
      } else {
        const cw = w - 32, x0 = 16, T = (cw - 5 * g) / 6;
        ew1 = Math.min(w * 0.6, 300); ex = (w - ew1) / 2; ey = 8; wmW = ew1 * 0.84; wmY = ey + ew1 * AR + 2;
        let y = wmY + wmW * WAR + LS + 10;
        const JH = cw * 0.62 + 34;
        P.forEach((i) => { out.pos[i] = [x0, y, cw, JH]; });
        y += JH + GAP;
        const cellW = (cw - 2 * g) / 3, DH = 2 * (cellW * 0.66 + 16) + g;
        V.forEach((i) => { out.pos[i] = [x0, y, cw, DH]; });
        y += DH + GAP;
        y += place2d(x0, y, cw) + GAP;
        y += placeText(x0, y, cw, T) + GAP;
        D.forEach((i, c) => { out.pos[i] = [x0 + (c % 6) * (T + g), y + Math.floor(c / 6) * (T + g), T, T]; });
        y += 2 * T + g + GAP;
        Q.forEach((i, c) => { out.pos[i] = [x0 + (c % 6) * (T + g), y + Math.floor(c / 6) * (T + g), T, T]; });
        Hopen = y + 2 * T + g + 16;
      }
      frame('pair', P); frame('vol', V); frame('2d', D); frame('text', X.concat(P3)); frame('cond', Q); frame('p2d', N);
      const eh1 = ew1 * AR;
      if (wide) {
        const q = out.panels, mid = (r) => r[1] + r[3] / 2;
        const L0 = [ex + ew1 * 0.05, ey + eh1 * 0.52], R0 = [ex + ew1 * 0.95, ey + eh1 * 0.52];
        out.lines['2d'] = [L0, [q['2d'][0] + q['2d'][2], mid(q['2d'])]];
        out.lines.text = [L0, [q.text[0] + q.text[2], mid(q.text)]];
        if (q.cond) out.lines.cond = [L0, [q.cond[0] + q.cond[2], mid(q.cond)]];
        out.lines.pair = [R0, [q.pair[0], mid(q.pair)]];
        out.lines.vol = [R0, [q.vol[0], mid(q.vol)]];
        if (q.p2d) out.again = [q.p2d[0] + q.p2d[2] / 2, q.p2d[1] + q.p2d[3] + 10];
      }
      out.opened = { eye: [ex, ey, ew1 / ew0], wm: [(w - wmW) / 2, wmY, wmW / c0.wm0], H: Hopen };
      out.source = [w / 2, wmY + (wmW * WAR) / 2];
      return out;
    }
    const curve = ([a, b]) => { const dx = (b[0] - a[0]) * 0.55; return `M${a[0]},${a[1]} C${a[0] + dx},${a[1]} ${b[0] - dx},${b[1]} ${b[0]},${b[1]}`; };
    function apply(animate) {
      L = layout();
      const st = open ? L.opened : L.closed;
      eye.style.width = L.ew0 + 'px';
      eye.style.transform = `translate(${st.eye[0]}px, ${st.eye[1]}px) scale(${st.eye[2]})`;
      wm.style.width = L.wm0 + 'px';
      wm.style.transform = `translate(${st.wm[0]}px, ${st.wm[1]}px) scale(${st.wm[2]})`;
      stage.style.setProperty('--sh', st.H + 'px');
      tiles.forEach((t, i) => {
        const [x, y, w, h] = L.pos[i];
        t.node.style.width = w + 'px'; t.node.style.height = h + 'px'; t.node.classList.toggle('tiny', w < 56);
        t.node.style.setProperty('--d', animate ? (open ? (1.1 + i * 0.035) : 0) + 's' : '0s');
        const [cx, cy] = open ? [x, y] : [L.source[0] - w / 2, L.source[1] - h / 2];
        t.node.style.transform = `translate(${cx}px, ${cy}px) scale(${open ? 1 : 0.1})`;
      });
      { const q = L.pos[tiles.findIndex((t) => t.kind === 'pair')]; if (q) cube.resize(q[2], q[3]); }
      { const q = L.pos[tiles.findIndex((t) => t.kind === 'vol')]; if (q) grid.resize(q[2], q[3]); }
      if (L.arrow2d) Object.assign(arrow2d.style, { left: L.arrow2d[0] + 'px', top: L.arrow2d[1] + 'px' });
      Object.entries(groups).forEach(([k, g]) => { const p = L.g[k]; if (!p) return; g.style.width = p[2] + 'px'; g.style.transform = `translate(${p[0]}px, ${p[1]}px) translateY(-100%)`; });
      if (L.again) Object.assign(again.style, { left: L.again[0] + 'px', top: L.again[1] + 'px', right: 'auto', bottom: 'auto', transform: 'translateX(-50%)' });
      else again.removeAttribute('style');
      Object.entries(panels).forEach(([k, el2]) => { const q = L.panels[k]; if (!q) return; Object.assign(el2.style, { width: q[2] + 'px', height: q[3] + 'px', transform: `translate(${q[0]}px, ${q[1]}px)` }); });
      flow.style.display = Object.keys(L.lines).length ? '' : 'none';
      flow.setAttribute('width', stage.clientWidth); flow.setAttribute('height', Math.max(L.opened.H, L.closed.H));
      Object.entries(lines).forEach(([k, [base, dots]]) => {
        if (!animate) base.style.transition = 'none';
        const seg = L.lines[k]; if (!seg) { base.removeAttribute('d'); dots.removeAttribute('d'); return; }
        const d = curve(seg); base.setAttribute('d', d); dots.setAttribute('d', d);
        const len = base.getTotalLength(); base.style.setProperty('--len', len); base.style.setProperty('--cd', ({ pair: 0.75, vol: 0.85, '2d': 0.8, text: 0.9, cond: 1.0 }[k] || 0.8) + 's');
      });
      if (!animate) { void flow.getBoundingClientRect(); Object.values(lines).forEach(([base]) => { base.style.transition = ''; }); }
    }
    let timer = null;
    const tick = () => tiles.forEach((t) => {
      if (!t.frames) return; t.k = (t.k + 1) % t.frames.length; t.im.src = t.frames[t.k];
      if (t.mark) { const f = parseInt(t.fl[t.k].slice(1), 10); t.mark.style.top = `calc(${((f - 0.5) / t.n) * 100}% - 1px)`; t.fi.textContent = t.fl[t.k]; }
    });
    let inView = true;
    seen(stage, (on) => { inView = on; if (!open) return; if (on) { cube.start(); grid.start(); } else { cube.stop(); grid.stop(); } }, { threshold: 0 });
    const setOpen = (v) => {
      open = v; apply(true); stage.classList.toggle('open', v);
      if (v && inView) { cube.start(); grid.start(); } else { cube.stop(); grid.stop(); }
      if (v && !timer && !reduce) timer = setInterval(tick, 750);
      if (!v && timer) { clearInterval(timer); timer = null; }
    };
    tiles.forEach((t) => { if (t.mark) { const f = parseInt(t.fl[0].slice(1), 10); t.mark.style.top = `calc(${((f - 0.5) / t.n) * 100}% - 1px)`; } });
    const grey = $('.grey', eye), colour = $('.color', eye);
    let auto = false;
    const autoOpen = () => { if (auto) return; auto = true; setTimeout(() => { if (!open) setOpen(true); }, reduce ? 0 : 450); };
    const start = () => {
      loadRest();
      (colour.decode ? colour.decode() : Promise.resolve()).then(autoOpen, autoOpen);
      setTimeout(autoOpen, 2500);
    };
    if (grey.complete) setTimeout(start, 250); else grey.addEventListener('load', () => setTimeout(start, 250), { once: true });
    again.addEventListener('click', () => { setOpen(false); setTimeout(() => setOpen(true), reduce ? 0 : 1300); });
    window.addEventListener('resize', () => apply(false));
    apply(false);
    requestAnimationFrame(() => stage.classList.add('ready'));
  })();

  (function method() {
    const fig = $('#mfig'); if (!fig) return;
    const cards = $$('.novel .nv');
    const src = 'static/paper/fig1_synophsis_ab.png';
    const im = el('img'); im.loading = 'lazy'; im.alt = 'Figure 1 (a, b) of the paper: the setting and the model'; seen(fig, (on) => { if (on && !im.src) im.src = 'static/paper/thumb/fig1_synophsis_ab_wide.webp'; }, { rootMargin: '200px 0px' });
    const boxes = Array.from({ length: Math.max(...C.method.map((m) => m.box.length)) }, () => el('div', 'box')), tip = el('div', 'tip');
    fig.append(im, ...boxes, tip);
    const pins = C.method.map((m, i) => {
      const p = el('button', 'pin', String(i + 1)); p.type = 'button'; p.style.left = m.pin[0] * 100 + '%'; p.style.top = m.pin[1] * 100 + '%';
      p.setAttribute('aria-label', m.t); fig.append(p); return p;
    });
    let timer = null, pinned = false, cur = -1;
    const set = (i) => {
      cur = i; pins.forEach((p, k) => p.classList.toggle('on', k === i)); cards.forEach((c, k) => c.classList.toggle('on', k === i));
      if (i < 0) { boxes.forEach((b) => b.classList.remove('on')); tip.classList.remove('on'); return; }
      const m = C.method[i];
      boxes.forEach((b, k) => {
        const r = m.box[k]; if (!r) { b.classList.remove('on'); return; }
        const [x, y, w, h] = r;
        Object.assign(b.style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%' });
        b.classList.toggle('sm', w < 0.05); b.classList.add('on');
      });
      tip.innerHTML = `<b>${i + 1} &middot; ${m.t}</b>`;
      const left = Math.min(Math.max(m.pin[0], 0.1), 0.78), below = m.pin[1] < 0.6;
      Object.assign(tip.style, { left: `calc(${left * 100}% - 40px)`, top: below ? `calc(${m.pin[1] * 100}% + 20px)` : 'auto', bottom: below ? 'auto' : `calc(${(1 - m.pin[1]) * 100}% + 20px)` });
      tip.classList.add('on');
    };
    const stop = () => { if (timer) clearInterval(timer); timer = null; };
    pins.forEach((p, i) => {
      p.addEventListener('mouseenter', () => { pinned = true; stop(); set(i); });
      p.addEventListener('focus', () => { pinned = true; stop(); set(i); });
      p.addEventListener('click', (e) => { e.stopPropagation(); pinned = true; stop(); set(i); });
    });
    cards.forEach((c, i) => {
      $('h4', c).prepend(el('span', 'nb', String(i + 1))); c.tabIndex = 0;
      const go = () => { pinned = true; stop(); set(i); };
      c.addEventListener('mouseenter', go); c.addEventListener('focus', go);
      c.addEventListener('click', () => {
        go(); const r = fig.getBoundingClientRect();
        if (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) < 0.6 * r.height) fig.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      });
    });
    if (cards.length) $('.novel').addEventListener('mouseleave', () => { if (pinned) set(-1); });
    fig.addEventListener('mouseleave', () => { if (pinned) set(-1); });
    fig.addEventListener('click', () => LB.open([{ src, t: 'Figure 1 (a, b)', d: 'One eye, observed through many modalities (a), and SynOphsis (b): a frozen VAE, shape-specific patch embedders and one stack of SiT blocks over a joint sequence.' }]));
    if (!reduce) seen(fig, (on) => {
      if (on && !pinned && !timer) { let k = cur; set(k = (k + 1) % pins.length); timer = setInterval(() => set(k = (k + 1) % pins.length), 2600); }
      if (!on) stop();
    }, { threshold: 0.4 });
  })();

  let explorer = null;
  (function tasks() {
    const root = $('#taskbox'); if (!root) return;
    const pills = $('.pills', root), seq = $('.seq', root), out = $('.task-out', root), go = $('.task-go', root), status = $('.task-status', root);
    const text = el('div', 'tok meta', 'text'), dev = el('div', 'tok meta given', 'device');
    const vol = Array.from({ length: 20 }, () => el('div', 'tok vol')), en = el('div', 'tok en');
    const group = (cls, label, toks) => { const g = el('div', 'gcol ' + cls); const l = el('div', 'glab', label); const r = el('div', 'grp'); r.append(...toks); g.append(l, r); return g; };
    const gM = group('m', 'metadata', [text, dev]), gV = group('v', '3D volume &middot; 20 latent slices, 3 B-scans each', vol), gE = group('e', '2D en-face', [en]);
    const t2 = Array.from({ length: 5 }, () => el('div', 'tok en')), gT2 = group('e t2', '2D images &middot; one given, four to generate', t2);
    gT2.style.display = 'none';
    seq.append(gM, gV, gE, gT2);
    const cell = (cls) => { const f = el('figure', cls); const w = el('div', 'cw'); const c = el('canvas'); c.width = c.height = 256; const nz = el('div', 'nz'); w.append(c, nz); const fc = el('figcaption'); f.append(w, fc); return { f, c, nz, fc }; };
    const E = cell('o-en'); const S = Array.from({ length: 5 }, () => cell('o-vol'));
    const oe = el('div', 'ogrp e'); oe.append(el('div', 'glab', '2D en-face'), E.f);
    const ov = el('div', 'ogrp v'); const ovr = el('div', 'orow'); ovr.append(...S.map((x) => x.f)); ov.append(el('div', 'glab', '3D volume &middot; 5 of its B-scans'), ovr);
    const O2 = Array.from({ length: 5 }, () => cell('o-en')); const o2 = el('div', 'ogrp e'); const o2r = el('div', 'orow'); o2r.append(...O2.map((x) => x.f));
    o2.append(el('div', 'glab', '2D images &middot; given photograph and four devices'), o2r); o2.style.display = 'none';
    out.append(oe, ov, o2);
    let PIL = null; const pilot = () => PIL || (PIL = fetch('static/pilot/index.json').then((r) => r.json()));
    const loadI = (u) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
    const mode = (is2d) => { gV.style.display = gE.style.display = oe.style.display = ov.style.display = is2d ? 'none' : ''; gT2.style.display = o2.style.display = is2d ? '' : 'none'; };
    let cur = 0, timer = null, pinned = false, token = 0, phase = [];
    const GIVEN_MS = 900, DENOISE_MS = 3200, AUTO = 8200;
    const clearPhase = () => { phase.forEach((h) => clearTimeout(h)); phase = []; };
    async function select(k, auto) {
      cur = k; const t = C.tasks[k], tok = ++token; clearPhase();
      $$('.pill', pills).forEach((b, i) => { b.classList.toggle('on', i === k); const bar = $('.bar', b); bar.classList.remove('run'); void bar.offsetWidth; if (i === k && auto) bar.classList.add('run'); });
      mode(!!t.twod);
      if (t.twod) return select2d(t, tok);
      const gs = new Set(t.given === 'all' ? vol.map((_, i) => i) : t.given);
      text.classList.toggle('given', t.text); text.textContent = t.text ? (t.tl || 'text') : 'text';
      const toks = vol.map((v, i) => [v, gs.has(i)]).concat([[en, t.en]]);
      toks.forEach(([v, g], i) => { v.classList.add('noanim'); v.classList.remove('clean'); v.classList.toggle('given', g); v.classList.toggle('gen', !g); v.style.setProperty('--td', (i * 0.05) + 's'); });
      [E, ...S].forEach((x) => { x.nz.classList.add('noanim'); x.nz.classList.remove('clean'); });
      void seq.offsetWidth;
      toks.forEach(([v]) => v.classList.remove('noanim')); [E, ...S].forEach((x) => x.nz.classList.remove('noanim'));
      status.innerHTML = `<b>1</b> given (<span class="given-word">red</span>): ${t.g}`;
      const strip0 = t.strip || [5, 18, 31, 44, 57];
      E.nz.classList.toggle('off', !!t.en);
      S.forEach((x, q) => x.nz.classList.toggle('off', gs.has(Math.floor(strip0[q] / 3))));
      go.onclick = () => { pinned = true; stop(); if (explorer) explorer.open(...t.ex); };
      let s; try { s = await window.loadSample('static/explorer', t.sample); } catch (e) { return; }
      if (tok !== token) return;
      const m = s.meta, ids = t.strip || [5, 18, 31, 44, 57];
      const paint = () => {
      E.c.getContext('2d').drawImage(s.enface, 0, 0, 256, 256);
      E.c.classList.toggle('given', !!m.enface_given); E.nz.classList.toggle('off', !!m.enface_given);
      E.fc.textContent = m.enface_given ? 'given' : 'generated'; E.fc.classList.toggle('given', !!m.enface_given);
      ids.forEach((i, q) => {
        const g = m.givenSet.has(i), c = S[q];
        const [im, sx, sy, ts] = window.tileOf(s, i); c.c.getContext('2d').drawImage(im, sx, sy, ts, ts, 0, 0, 256, 256);
        c.c.classList.toggle('given', g); c.nz.classList.toggle('off', g); c.fc.textContent = `#${i + 1} ${g ? 'given' : 'generated'}`; c.fc.classList.toggle('given', g);
      });
      };
      paint();
      if (!s.full) window.onUpgrade('static/explorer', t.sample, () => { if (tok === token) paint(); });
      if (reduce) { toks.forEach(([v]) => v.classList.add('clean')); [E, ...S].forEach((x) => x.nz.classList.add('clean')); status.innerHTML = `<b>3</b> generated`; return; }
      phase.push(setTimeout(() => {
        toks.forEach(([v, g]) => { if (!g) v.classList.add('clean'); }); [E, ...S].forEach((x) => x.nz.classList.add('clean'));
        const t0 = performance.now();
        const f = (now) => { if (tok !== token) return; const p = Math.min((now - t0) / DENOISE_MS, 1);
          status.innerHTML = `<b>2</b> denoising the rest &middot; step ${Math.round(p * 100)} / 100`; if (p < 1) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      }, GIVEN_MS));
      phase.push(setTimeout(() => { if (tok === token) status.innerHTML = '<b>3</b> generated: one model, one pass'; }, GIVEN_MS + DENOISE_MS + 150));
    }
    async function select2d(t, tok) {
      text.classList.remove('given'); text.textContent = 'text';
      const toks = t2.map((v, i) => [v, i === 0]);
      toks.forEach(([v, g], i) => { v.classList.add('noanim'); v.classList.remove('clean'); v.classList.toggle('given', g); v.classList.toggle('gen', !g); v.style.setProperty('--td', (i * 0.12) + 's'); });
      O2.forEach((x, i) => { x.nz.classList.add('noanim'); x.nz.classList.remove('clean'); x.nz.classList.toggle('off', i === 0); });
      void seq.offsetWidth; toks.forEach(([v]) => v.classList.remove('noanim')); O2.forEach((x) => x.nz.classList.remove('noanim'));
      status.innerHTML = `<b>1</b> given (<span class="given-word">red</span>): ${t.g}`;
      go.onclick = () => { pinned = true; stop(); if (explorer) explorer.open(...t.ex); };
      const ix = await pilot(); const p = ix.find((x) => x.id === t.pilot); if (!p || tok !== token) return;
      const ims = await Promise.all([loadI('static/pilot/' + p.given.src), ...p.targets.map((x) => loadI('static/pilot/' + x.gen))]);
      if (tok !== token) return;
      const names = [p.given.name, ...p.targets.map((x) => x.name)];
      ims.forEach((im, i) => { const c = O2[i]; c.c.getContext('2d').drawImage(im, 0, 0, 256, 256); c.c.classList.toggle('given', i === 0);
        c.fc.textContent = i === 0 ? `${names[i]}, given` : `${names[i]}, generated`; c.fc.classList.toggle('given', i === 0); });
      if (reduce) { toks.forEach(([v]) => v.classList.add('clean')); O2.forEach((x) => x.nz.classList.add('clean')); status.innerHTML = '<b>3</b> generated'; return; }
      phase.push(setTimeout(() => {
        toks.forEach(([v, g]) => { if (!g) v.classList.add('clean'); }); O2.forEach((x) => x.nz.classList.add('clean'));
        const t0 = performance.now();
        const f = (now) => { if (tok !== token) return; const q = Math.min((now - t0) / DENOISE_MS, 1);
          status.innerHTML = `<b>2</b> denoising the four targets &middot; step ${Math.round(q * 100)} / 100`; if (q < 1) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      }, GIVEN_MS));
      phase.push(setTimeout(() => { if (tok === token) status.innerHTML = '<b>3</b> generated: four devices, one pass'; }, GIVEN_MS + DENOISE_MS + 150));
    }
    const stop = () => { if (timer) clearInterval(timer); timer = null; $$('.pill .bar', pills).forEach((x) => x.classList.remove('run')); };
    C.tasks.forEach((t, k) => {
      const b = el('button', 'pill', `${t.t}<i class="bar" style="--auto:${AUTO}ms"></i>`); b.type = 'button';
      b.addEventListener('click', () => { pinned = true; stop(); select(k, false); }); pills.append(b);
    });
    let started = false;
    seen(root, (on) => { if (on && !started) { started = true; select(0, false); C.tasks.forEach((t) => { if (t.sample) window.loadSample('static/explorer', t.sample); }); } }, { rootMargin: '200px 0px' });
    if (!reduce) seen(root, (on) => {
      if (on && !pinned && !timer) { select(cur, true); timer = setInterval(() => select((cur + 1) % C.tasks.length, true), AUTO); }
      if (!on) stop();
    }, { threshold: 0.35 });
  })();

  (function explore() {
    const root = $('#explorer'); if (!root) return;
    const X = C.explorer, bar = $('.bar-ctl', root), prompt = $('.prompt', root);
    const eyeName = (l) => (l === 'R' ? 'right eye' : 'left eye');
    const thinTag = (m) => m.volume === 'thin' && m.group !== 'device' && m.device_id !== 'heidelberg_spectralis_9x9';
    const viewer = new window.Viewer($('.ex-view', root), 'static/explorer', {
      describe: (m) => [m.model || 'SynOphsis-B', { thin: 'Thin OCT', thick_oct: 'Thick OCT', thick_octa: 'Thick OCTA' }[m.volume] || '', m.device.replace('Heidelberg ', '').replace('Topcon ', '').replace('Zeiss ', ''), thinTag(m) ? null : m.fov.replace(' x ', '×'), m.region, eyeName(m.laterality)].filter(Boolean).join(' · ') + (!m.source_pool && m.group === 'task' ? ' · generated for this page' : ''),
    });
    let S = [], tab = 'device';
    const st = { device: { volume: 'thin', device_id: 'heidelberg_spectralis_9x9', id: null }, text: { volume: 'thin', cls: 'cystoid_macular_degeneration' }, task: { volume: 'thin', task: 'mid', seed: 100 } };
    const find = (f) => S.find((s) => Object.entries(f).every(([k, v]) => s[k] === v));
    const uniq = (a) => Array.from(new Set(a));
    const select = (label, items, value, pick) => {
      const f = el('div', 'field'); const id = 'f' + Math.random().toString(36).slice(2, 8);
      f.append(Object.assign(el('label', null, label), { htmlFor: id }));
      const s = el('select'); s.id = id;
      items.forEach(([v, t]) => { const o = el('option', null, t); o.value = String(v); if (v === value) o.selected = true; s.append(o); });
      s.addEventListener('change', () => { const it = items.find(([v]) => String(v) === s.value); pick(it[0]); });
      f.append(s); bar.append(f); return s;
    };
    const hold = (label, altId, altLabel) => {
      const b = el('button', 'hold', label); b.type = 'button'; if (!altId) { b.disabled = true; bar.append(b); return; }
      const on = (e) => { e.preventDefault(); b.classList.add('held'); viewer.setAlt(altId, altLabel); };
      const off = () => { b.classList.remove('held'); viewer.setAlt(null); };
      b.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, off));
      b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') on(e); });
      b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') off(); });
      bar.append(b);
    };
    const typeIn = (text) => {
      clearTimeout(prompt._t); prompt.innerHTML = ''; if (!text) return;
      const sp = el('span'); prompt.append(sp, el('span', 'caret'));
      if (reduce) { sp.textContent = text; return; }
      let i = 0; const f = () => { sp.textContent = text.slice(0, ++i); if (i < text.length) prompt._t = setTimeout(f, 16); }; f();
    };
    const devName = (x) => `${x.device.replace('Heidelberg ', '').replace('Topcon ', '').replace('Zeiss ', '')} ${x.fov.replace(' x ', '×')} ${x.region}`;
    const box2d = $('.ex-2d', root), vroot = $('.ex-view', root);
    let PIX = null; const pix = () => PIX || (PIX = fetch('static/pilot/index.json').then((r) => r.json()));
    const st2 = { region: 'macula', id: 'T4_3' };
    async function render2d() {
      const ix = await pix(); const pool = ix.filter((x) => x.region === st2.region);
      if (!pool.some((x) => x.id === st2.id)) st2.id = (pool.find((x) => x.kind === 'one-to-four') || pool[0]).id;
      select('Region', [['macula', 'Macula'], ['optic disc', 'Optic disc']], st2.region, (v) => { st2.region = v; render(); });
      const label = (x) => x.kind === 'one-to-four' ? `${x.given.name} → four devices` : `${x.given.name} → ${x.targets[0].name}`;
      select('Direction', pool.map((x) => [x.id, label(x)]), st2.id, (v) => { st2.id = v; render(); });
      const p = pool.find((x) => x.id === st2.id);
      typeIn('the given photograph is acquired (AI-READI); the others are generated in one pass');
      const many = p.targets.length > 1;
      box2d.innerHTML = `<div class="p2-row${many ? ' many' : ''}"><figure class="p2-given"><img src="static/pilot/${p.given.src}" alt=""><figcaption><b>${p.given.name}</b> · given (acquired)</figcaption></figure>
        <div class="p2-arrow">→</div><div class="p2-out">${p.targets.map((x) => `<figure><img data-gen="static/pilot/${x.gen}" data-real="static/pilot/${x.real}" src="static/pilot/${x.gen}" alt=""><figcaption><b>${x.name}</b> · <span>generated</span></figcaption></figure>`).join('')}</div></div>`;
      const b = el('button', 'hold', 'hold: acquired target'); b.type = 'button';
      const flip = (real) => { b.classList.toggle('held', real); $$('.p2-out figure', box2d).forEach((f) => { const i = $('img', f); i.src = real ? i.dataset.real : i.dataset.gen; $('span', f).textContent = real ? 'acquired' : 'generated'; f.classList.toggle('real', real); }); };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); flip(true); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => flip(false)));
      bar.append(b);
    }
    function render(keep) {
      bar.innerHTML = '';
      $$('.ex-mode .pill', root).forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
      box2d.style.display = tab === 'pilot' ? '' : 'none'; vroot.style.display = tab === 'pilot' ? 'none' : '';
      if (tab === 'pilot') { render2d(); return; }
      if (tab === 'device') {
        const s = st.device, pool = S.filter((x) => x.group === 'device');
        select('Protocol', Object.entries(X.protocols), s.volume, (v) => { s.volume = v; if (!find({ group: 'device', volume: v, device_id: s.device_id })) s.device_id = pool.find((x) => x.volume === v).device_id; render(); });
        const devs = uniq(pool.filter((x) => x.volume === s.volume).map((x) => x.device_id));
        select('Device, FOV, region', devs.map((d) => [d, devName(find({ group: 'device', device_id: d, volume: s.volume }))]), s.device_id, (v) => { s.device_id = v; render(); });
        s.id = pool.find((x) => x.volume === s.volume && x.device_id === s.device_id).id;
        typeIn('');
        viewer.load(s.id, { keep });
        prefetch(pool.map((x) => x.id));
      } else if (tab === 'text') {
        const s = st.text, pool = S.filter((x) => x.group === 'text'), picks = pool.filter((x) => x.pick !== false);
        const protos = [['thin', 'Thin OCT, Spectralis'], ['thick_oct', 'Thick OCT, Triton 6×6']].filter(([v]) => picks.some((x) => x.volume === v));
        if (protos.length > 1) select('Protocol', protos, s.volume, (v) => { s.volume = v; s.cls = 'healthy'; render(); });
        const shown = picks.filter((x) => x.volume === s.volume), classes = uniq(shown.map((x) => x.prompt_class));
        if (!classes.includes(s.cls)) s.cls = classes[0];
        select('Prompt', classes.map((c) => [c, X.class_names[c] || c]), s.cls, (v) => { s.cls = v; render(true); });
        const cur = shown.find((x) => x.prompt_class === s.cls);
        const h = s.cls !== 'healthy' && s.cls !== 'unspecified' ? find({ group: 'text', volume: s.volume, prompt_class: 'healthy', seed: cur.seed }) : null;
        hold('hold: healthy', h && h.id, 'healthy');
        typeIn(cur.prompt ? `“${cur.prompt}”` : '(no text)');
        viewer.load(cur.id, { keep: true });
        prefetch(shown.map((x) => x.id).concat(pool.filter((x) => x.pick === false && x.volume === s.volume).map((x) => x.id)));
      } else {
        const s = st.task, pool = S.filter((x) => x.group === 'task');
        const srcs = [['thin', 'Thin OCT, Spectralis'], ['thick_oct', 'Thick OCT, Triton 6×6']].filter(([v]) => pool.some((x) => x.volume === v));
        if (srcs.length > 1) select('Source', srcs, s.volume, (v) => { s.volume = v; if (!find({ group: 'task', volume: v, task: s.task })) s.task = 'mid'; s.seed = 100; render(); });
        const tasks = uniq(pool.filter((x) => x.volume === s.volume).map((x) => x.task));
        select('Given', tasks.map((t) => [t, X.task_names[t]]), s.task, (v) => { s.task = v; render(); });
        const cur = find({ group: 'task', volume: s.volume, task: s.task });
        hold('hold: source', cur.source, 'source');
        typeIn('given inputs come from a generated source volume');
        const g = cur.given_bscans || [];
        viewer.load(cur.id, { keep, first: g.length && g.length < cur.n_bscans ? g[Math.floor(g.length / 2)] : undefined });
        prefetch(pool.filter((x) => x.volume === s.volume).map((x) => x.id).concat(cur.source ? [cur.source] : []));
      }
    }
    let pq = [];
    function prefetch(ids) {
      const run = pq.length === 0; pq = ids.concat(S.map((x) => x.id).filter((x) => !ids.includes(x)));
      if (!run) return;
      setTimeout(async function next() { const id = pq.shift(); if (!id) return; try { await window.loadSample('static/explorer', id, { full: false }); } catch (e) {   } next(); }, 500);
    }
    $$('.ex-mode .pill', root).forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; if (S.length) render(); else load(); }));
    explorer = {
      open(t, volume, key) {
        tab = t;
        if (t === 'device') Object.assign(st.device, { volume, device_id: key, id: null });
        if (t === 'text') Object.assign(st.text, { volume, cls: key });
        if (t === 'task') Object.assign(st.task, { volume, task: key, seed: 100 });
        if (t === 'pilot') Object.assign(st2, { region: volume, id: key });
        if (S.length) render(); else load();
        root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      },
    };
    let asked = false;
    function load() {
      if (asked) return; asked = true;
      fetch('static/explorer/index.json').then((r) => r.json()).then((ix) => {
        S = ix.samples.map((x) => Object.assign({ n_bscans: { thin: 60, thick_oct: 240, thick_octa: 240 }[x.volume] }, x)); render();
      }).catch(() => { bar.textContent = 'Samples not generated yet.'; });
    }
    seen(root, (on) => { if (on) load(); }, { rootMargin: '200px 0px' });
  })();

  (function results() {
    const r1 = $('#chart-cond'), r2 = $('#chart-util'); if (!r1 || !r2) return;
    const COLS = { ldm: '#e76e33', b: '#2fa897', xl: '#3b74c6', real: '#8a8a85' };
    const tip = el('div', 'ctip'); document.body.append(tip);
    const showTip = (html, x, y) => { tip.innerHTML = html; tip.style.left = Math.min(x + 14, window.innerWidth - 230) + 'px'; tip.style.top = (y + 14) + 'px'; tip.classList.add('on'); };
    const hideTip = () => tip.classList.remove('on');
    let D = null;
    const ready = fetch('static/results.json').then((r) => r.json()).then((d) => { D = d; });

    const TASKS = [['Mid', 'Middle slice', 'Ctrl'], ['Span', '3 spread slices', 'Ctrl'], ['First', 'First slice', 'Ctrl'], ['Last', 'Last slice', 'Ctrl'], ['2D', 'En-face only', 'Cross']];
    const MAXV = 28, TICKS = [0, 5, 10, 15, 20, 25];
    const bars = $('.bars', r1);
    let proto = 'thin', grown = false;
    function drawBars() {
      const P = D.cond_psnr;
      if (!bars.firstChild) {
        const grid = el('div', 'bgrid');
        TICKS.forEach((t) => { const l = el('div', 'tick', `<span>${t}</span>`); l.style.bottom = (t / MAXV) * 100 + '%'; grid.append(l); });
        grid.append(Object.assign(el('div', 'yname'), { textContent: 'PSNR (dB)' }));
        bars.append(grid);
        const row = el('div', 'bgroups');
        TASKS.forEach(([k, name]) => {
          const g = el('div', 'bg'); g.dataset.k = k;
          const plot = el('div', 'bplot'); const badge = el('div', 'badge2');
          ['ldm', 'b', 'xl'].forEach((m) => { const b = el('div', 'bar ' + m); b.style.background = COLS[m]; b.dataset.m = m; plot.append(b); });
          plot.prepend(badge);
          g.append(plot, el('div', 'blab', name));
          row.append(g);
        });
        bars.append(row);
        void bars.offsetHeight;
        $$('.bar', bars).forEach((b) => {
          b.addEventListener('mousemove', (e) => {
            const k = b.closest('.bg').dataset.k, t = TASKS.find((x) => x[0] === k), v = val(b.dataset.m, k), ldm = val('ldm', k);
            const name = { ldm: `3D LDM ${t[2]}`, b: 'SynOphsis-B', xl: 'SynOphsis-XL' }[b.dataset.m];
            showTip(`<b>${name}</b><br>${t[1]}, ${proto === 'thin' ? 'thin' : 'thick'} OCT<br>PSNR ${v.toFixed(2)} dB` + (b.dataset.m !== 'ldm' ? `<br>${(v - ldm >= 0 ? '+' : '') + (v - ldm).toFixed(2)} dB over 3D LDM` : ''), e.clientX, e.clientY);
          });
          b.addEventListener('mouseleave', hideTip);
        });
      }
      $$('.bg', bars).forEach((g, gi) => {
        const k = g.dataset.k;
        $$('.bar', g).forEach((b, bi) => {
          const v = val(b.dataset.m, k);
          b.style.transitionDelay = (grown ? 0 : gi * 0.12 + bi * 0.05) + 's';
          b.style.height = (grown || !reduce ? (v / MAXV) * 100 : (v / MAXV) * 100) + '%';
        });
        const d = val('b', k) - val('ldm', k);
        $('.badge2', g).textContent = (d >= 0 ? '+' : '') + d.toFixed(1);
        $('.badge2', g).style.bottom = `calc(${(Math.max(val('ldm', k), val('b', k), val('xl', k)) / MAXV) * 100}% + 6px)`;
      });
      if (!grown) setTimeout(() => bars.classList.add('done'), reduce ? 0 : 1300);
      grown = true;
      table($('.tbl', r1), ['Task', '3D LDM', 'SynOphsis-B', 'SynOphsis-XL'], TASKS.map(([k, name, base]) => [`${name}${base === 'Cross' ? ' (3D LDM Cross)' : ''}`, val('ldm', k).toFixed(2), val('b', k).toFixed(2), val('xl', k).toFixed(2)]));
    }
    const val = (m, k) => {
      const P = D.cond_psnr, t = TASKS.find((x) => x[0] === k);
      const model = { ldm: `3D LDM ${t[2]}`, b: 'SynOphsis-B', xl: 'SynOphsis-XL' }[m];
      return P[model][proto][k];
    };
    $$('[data-p]', r1).forEach((b) => b.addEventListener('click', () => { proto = b.dataset.p; $$('[data-p]', r1).forEach((x) => x.classList.toggle('on', x === b)); drawBars(); }));

    const lines = $('.lines', r2);
    let test = 'internal', enc = 'retfound_mae_oct';
    const SER = [['real', 'Acquired only'], ['ldm', '+ 3D LDM'], ['syn', '+ SynOphsis-XL']];
    function drawLines(animate) {
      const U = D.utility, C2 = U.curves[`${enc}/${test}`], X = U.x;
      const w = Math.max(300, lines.clientWidth), narrow = w < 600, h = narrow ? 280 : 320, L = narrow ? 34 : 46, R = narrow ? 64 : 118, T = 12, B = 44;
      const SHORT = { real: 'Acq.', ldm: 'LDM', syn: 'XL' };
      const px = (i) => L + (i / (X.length - 1)) * (w - L - R), py = (v) => T + (1 - (v - 0.5) / 0.5) * (h - T - B);
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', w); svg.setAttribute('height', h); svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'Line chart of macro AUROC against acquired volumes per class');
      const add = (tag, attrs, parent = svg) => { const n = document.createElementNS(ns, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); parent.append(n); return n; };
      [0.5, 0.6, 0.7, 0.8, 0.9, 1.0].forEach((v) => { add('line', { x1: L, x2: w - R, y1: py(v), y2: py(v), class: 'gl2' }); add('text', { x: L - 8, y: py(v) + 4, class: 'ax', 'text-anchor': 'end' }).textContent = v.toFixed(1); });
      X.forEach((n, i) => { if (!narrow || [0, 5, 25, 100, 328].includes(n)) add('text', { x: px(i), y: h - B + 18, class: 'ax', 'text-anchor': 'middle' }).textContent = n; });
      add('text', { x: (L + w - R) / 2, y: h - 6, class: 'ax', 'text-anchor': 'middle' }).textContent = narrow ? 'Acquired volumes per class' : 'Acquired volumes per class (0: generated volumes alone)';
      add('line', { x1: (px(0) + px(1)) / 2, x2: (px(0) + px(1)) / 2, y1: T, y2: h - B, class: 'gl2 sep' });
      const clipId = 'clip' + Math.random().toString(36).slice(2, 7);
      const cp = add('clipPath', { id: clipId }, add('defs', {})); const cr = add('rect', { x: 0, y: 0, width: animate && !reduce ? 0 : w, height: h }, cp);
      const g = add('g', { 'clip-path': `url(#${clipId})` });
      const ends = [];
      SER.forEach(([k]) => {
        const pts = C2[k].map((v, i) => (v == null ? null : [px(i), py(v)])).filter(Boolean);
        add('path', { d: 'M' + pts.map((p) => p.join(',')).join('L'), class: 'ln ' + k, stroke: COLS[k === 'syn' ? 'xl' : k] }, g);
        pts.forEach(([x, y]) => add('circle', { cx: x, cy: y, r: 4, fill: k === 'real' ? '#fff' : COLS[k === 'syn' ? 'xl' : k], stroke: k === 'real' ? COLS.real : '#fff', 'stroke-width': 2 }, g));
        ends.push([k, pts[pts.length - 1][1], C2[k][C2[k].length - 1]]);
      });
      ends.sort((a, b) => a[1] - b[1]);
      for (let i = 1; i < ends.length; i++) if (ends[i][1] - ends[i - 1][1] < 15) ends[i][1] = ends[i - 1][1] + 15;
      ends.forEach(([k, y, v]) => { const t = add('text', { x: w - R + 10, y: y + 4, class: 'endlab' }); t.textContent = `${narrow ? SHORT[k] : SER.find((s) => s[0] === k)[1]} ${v.toFixed(2)}`; });
      const i5 = X.indexOf(5), a5 = C2.real[i5], s5 = C2.syn[i5];
      add('line', { x1: px(i5) - 14, x2: px(i5) - 14, y1: py(a5), y2: py(s5), class: 'gap' });
      add('text', { x: px(i5) - 20, y: (py(a5) + py(s5)) / 2 + 4, class: 'gaplab', 'text-anchor': 'end' }).textContent = '+' + (s5 - a5).toFixed(2);
      const cross = add('line', { x1: 0, x2: 0, y1: T, y2: h - B, class: 'cross' });
      const hit = add('rect', { x: L, y: T, width: w - L - R, height: h - T - B, fill: 'transparent' });
      hit.addEventListener('mousemove', (e) => {
        const bx = svg.getBoundingClientRect().left, i = Math.max(0, Math.min(X.length - 1, Math.round(((e.clientX - bx - L) / (w - L - R)) * (X.length - 1))));
        cross.setAttribute('x1', px(i)); cross.setAttribute('x2', px(i)); cross.classList.add('on');
        showTip(`<b>${X[i]} acquired volumes per class</b>` + SER.map(([k, n]) => C2[k][i] == null ? '' : `<br><i style="background:${COLS[k === 'syn' ? 'xl' : k]}"></i>${n}: ${C2[k][i].toFixed(3)}`).join(''), e.clientX, e.clientY);
      });
      hit.addEventListener('mouseleave', () => { cross.classList.remove('on'); hideTip(); });
      lines.innerHTML = ''; lines.append(svg);
      if (animate && !reduce) { const t0 = performance.now(); const f = (t) => { const p = Math.min((t - t0) / 1400, 1); cr.setAttribute('width', w * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
      table($('.tbl', r2), ['Acquired per class', 'Acquired only', '+ 3D LDM', '+ SynOphsis-XL'], X.map((n, i) => [String(n), C2.real[i] == null ? '/' : C2.real[i].toFixed(3), C2.ldm[i].toFixed(3), C2.syn[i].toFixed(3)]));
    }
    const pick = (attr, set) => $$(`[data-${attr}]`, r2).forEach((b) => b.addEventListener('click', () => { set(b.dataset[attr]); $$(`[data-${attr}]`, r2).forEach((x) => x.classList.toggle('on', x === b)); drawLines(true); }));
    pick('t', (v) => { test = v; }); pick('e', (v) => { enc = v; });
    function table(box, head, rows) {
      box.innerHTML = `<table><thead><tr>${head.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
    let b1 = false, b2 = false;
    seen(r1, (on) => { if (on && !b1) { b1 = true; ready.then(() => { grown = false; drawBars(); }); } }, { threshold: 0.3 });
    seen(r2, (on) => { if (on && !b2) { b2 = true; ready.then(() => drawLines(true)); } }, { threshold: 0.3 });
    window.addEventListener('resize', () => { if (b2 && D) drawLines(false); });
  })();

  (function gallery() {
    const root = $('#figures'); if (!root) return;
    const tabs = $('.gal-tabs', root), G = C.gallery;
    const stage = $('.gstage', root), main = $('.gmain', stage), cap = $('.gcap', root), strip = $('.gstrip', root);
    const thumb = (u) => 'static/paper/thumb/' + u.replace(/\.(jpg|png)$/, '.webp');
    let tab = 'all', list = [], k = 0, flip = false, built = false;
    function show(i) {
      k = (i + list.length) % list.length; const f = list[k]; flip = false;
      main.innerHTML = '';
      const im = el('img'); im.alt = f.t; im.decoding = 'async'; im.src = thumb(f.src); main.append(im);
      cap.innerHTML = `<b>${f.t}</b>${f.real ? '<span class="real" title="shows acquired images, as in the paper">acquired</span>' : ''}<span class="gcount">${k + 1} / ${list.length}</span><br>${f.d}`;
      if (f.alt) {
        const lab = el('label', 'sw'); const cb = el('input'); cb.type = 'checkbox'; lab.append(cb, document.createTextNode(' ' + f.toggle));
        cb.addEventListener('change', () => { flip = cb.checked; im.src = thumb(flip ? f.alt : f.src); }); cap.append(lab);
      }
      $$('.gth', strip).forEach((b, j) => b.classList.toggle('on', j === k));
      const on = $$('.gth', strip)[k]; if (on) strip.scrollTo({ left: on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
    function render() {
      $$('.pill', tabs).forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
      list = G.figs.filter((f) => tab === 'all' || f.tab === tab);
      strip.innerHTML = '';
      list.forEach((f, j) => {
        const b = el('button', 'gth'); b.type = 'button'; b.title = f.t;
        const im = el('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = ''; im.src = thumb(f.src); b.append(im);
        b.addEventListener('click', () => show(j)); strip.append(b);
      });
      show(0);
    }
    $('.gprev', stage).addEventListener('click', () => show(k - 1));
    $('.gnext', stage).addEventListener('click', () => show(k + 1));
    main.addEventListener('click', () => LB.open(list.map((f, j) => ({ src: 'static/paper/' + (j === k && flip ? f.alt : f.src), t: f.t, d: f.d })), k));
    root.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(k + 1); if (e.key === 'ArrowLeft') show(k - 1); });
    G.tabs.forEach(([key, label]) => { const b = el('button', 'pill', label); b.type = 'button'; b.dataset.tab = key; b.addEventListener('click', () => { tab = key; render(); }); tabs.append(b); });
    seen(root, (on) => { if (on && !built) { built = true; render(); } }, { rootMargin: '200px 0px' });
  })();

  (function tint() {
    const t = $('#tint'); if (!t) return;
    const P = [[238, 122, 52], [215, 166, 4], [56, 166, 113], [41, 168, 167], [49, 129, 198], [91, 99, 188]];
    const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));
    const at = (x) => { x = Math.max(0, Math.min(P.length - 1, x)); const i = Math.min(P.length - 2, Math.floor(x)); return mix(P[i], P[i + 1], x - i); };
    let raf = 0;
    const draw = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const a = at(p * 3), b = at(1.5 + p * 3), c = at(3 + p * 2), y1 = 10 + p * 60, y2 = 85 - p * 55;
      t.style.background = `radial-gradient(48vw 62vh at -6% ${y1}%, rgba(${a},.13), rgba(${a},0) 72%),` +
        `radial-gradient(48vw 62vh at 106% ${y2}%, rgba(${b},.12), rgba(${b},0) 72%),` +
        `radial-gradient(70vw 40vh at 50% 108%, rgba(${c},.07), rgba(${c},0) 70%)`;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); draw();
  })();

  (function headEye() {
    const h = $('.head'); if (!h) return;
    let raf = 0, ev = null;
    h.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return; ev = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0; const r = h.getBoundingClientRect(), w = Math.min(700, innerWidth * 0.92);
        h.style.setProperty('--mx', (ev.clientX - (r.left + r.width / 2 - w / 2)) + 'px');
        h.style.setProperty('--my', (ev.clientY - (r.top - 14)) + 'px'); h.classList.add('lit');
      });
    });
    h.addEventListener('pointerleave', () => h.classList.remove('lit'));
  })();

  (function glaucoma() {
    const f = $('#chart-glaucoma .glc-fig'); if (!f) return;
    f.addEventListener('click', () => LB.open([{ src: 'static/paper/app_utility_glaucoma.png', t: 'A glaucoma prompt thins the inner retina',
      d: 'Change in the thickness of the three innermost retinal layers from healthy, in healthy standard deviations, for acquired volumes and for one seed under two prompts (100 seeds per generator); 95% bootstrap intervals. (c) The central B-scan of the seed with the median SynOphsis-XL GCL change.' }]));
  })();

  $$('[data-link]').forEach((a) => {
    const u = (window.LINKS || {})[a.dataset.link];
    if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; }
    else { a.classList.add('soon'); a.setAttribute('aria-disabled', 'true'); a.append(el('span', 'soon-tag', 'soon')); }
  });

  (function usage() {
    const term = $('#term'); if (!term) return;
    const code = $('#api-text'), run = $('.term-run', term), out = $('.term-out', term), bar = $('.pbar i', term);
    const cE = $('.out-en', term), cB = $('.out-b', term), lab = $('.out-bl', term);
    const src = code.textContent;
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const toks = []; const re = /(#[^\n]*)|("[^"\n]*")|(\b\d+(?:\.\d+)?\b)|(\b(?:from|import|None)\b)|(\b(?:Client|handle_file|predict|view_api)\b)|([\s\S])/g;
    let m; while ((m = re.exec(src))) {
      const c = m[1] ? 'tc' : m[2] ? 'ts' : m[3] ? 'tn' : m[4] ? 'tk' : m[5] ? 'tf' : '';
      if (!c && toks.length && !toks[toks.length - 1].c) toks[toks.length - 1].t += m[0]; else toks.push({ c, t: m[0] });
    }
    const html = (n) => { let left = n, h = ''; for (const k of toks) { if (left <= 0) break; const piece = k.t.slice(0, left); left -= piece.length; h += k.c ? `<span class="${k.c}">${esc(piece)}</span>` : esc(piece); } return h; };
    const total = src.length;
    code.innerHTML = html(total);
    let D = null, timers = [], raf = 0, played = false;
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const loadImg = (u) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
    const data = () => D || (D = Promise.all([fetch('static/usage/meta.json').then((r) => r.json()), loadImg('static/usage/enface.webp'), loadImg('static/usage/bscans.webp')]));
    function sweep(meta, en, sh) {
      const gE = cE.getContext('2d'), gB = cB.getContext('2d'), T = meta.tile, n = meta.n;
      const t0 = performance.now();
      const f = (t) => {
        const k = Math.floor(((t - t0) / 160) % (2 * n - 2)), i = k < n ? k : 2 * n - 2 - k;
        gE.drawImage(en, 0, 0, 256, 256);
        const y = ((i * meta.step + 0.5 * meta.step) / meta.n_bscans) * 256;
        gE.strokeStyle = '#22c55e'; gE.lineWidth = 2; gE.beginPath(); gE.moveTo(0, y); gE.lineTo(256, y); gE.stroke();
        gB.drawImage(sh, (i % meta.cols) * T, Math.floor(i / meta.cols) * T, T, T, 0, 0, 256, 256);
        lab.textContent = `B-scan ${i * meta.step + 1} of ${meta.n_bscans}`;
        if (!reduce) raf = requestAnimationFrame(f);
      };
      raf = requestAnimationFrame(f);
    }
    function reset() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); run.hidden = true; out.hidden = true; term.classList.remove('done'); bar.style.width = '0%'; }
    function play() {
      reset(); played = true;
      const d = data();
      if (reduce) { code.innerHTML = html(total); d.then(([meta, en, sh]) => { out.hidden = false; term.classList.add('done'); sweep(meta, en, sh); }); return; }
      let n = 0; code.innerHTML = '';
      const typeStep = () => { n = Math.min(total, n + 7); code.innerHTML = html(n) + '<span class="caret"></span>'; if (n < total) later(typeStep, 16); else later(runStep, 350); };
      const runStep = () => {
        code.innerHTML = html(total); run.hidden = false;
        const t0 = performance.now(), dur = 1600;
        const grow = () => { const p = Math.min(1, (performance.now() - t0) / dur); bar.style.width = (p * 100).toFixed(1) + '%'; if (p < 1) later(grow, 30); };
        grow();
        Promise.all([d, new Promise((r) => later(r, dur + 80))]).then(([[meta, en, sh]]) => { run.hidden = true; out.hidden = false; term.classList.add('done'); sweep(meta, en, sh); });
      };
      typeStep();
    }
    seen(term, (on) => { if (on && !played) { data(); play(); } }, { threshold: 0.35 });
    $('.replay', term.parentNode).addEventListener('click', play);
  })();

  const copyApi = $('#copy-api');
  if (copyApi) copyApi.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#api-text').textContent); copyApi.textContent = 'Copied'; } catch (e) { copyApi.textContent = 'Select and copy'; }
    setTimeout(() => { copyApi.textContent = 'Copy'; }, 1600);
  });
  const copy = $('#copy-bib');
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#bib-text').textContent); copy.textContent = 'Copied'; } catch (e) { copy.textContent = 'Select and copy'; }
    setTimeout(() => { copy.textContent = 'Copy'; }, 1600);
  });
})();

(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    history.replaceState(null, '', a.getAttribute('href'));
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    const t0 = performance.now();
    let lastY = -1, still = 0;
    const settle = () => {
      const y = window.scrollY;
      still = Math.abs(y - lastY) < 1 ? still + 1 : 0; lastY = y;
      if (still > 6 && Math.abs(el.getBoundingClientRect().top) > 4) { el.scrollIntoView({ behavior: 'auto' }); still = 0; }
      if (performance.now() - t0 < 3000) requestAnimationFrame(settle);
    };
    requestAnimationFrame(settle);
  });
})();
