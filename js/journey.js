/* ──────────────────────────────────────────────────────────────────────────────
   "My journey": a 3D globe that spins, then zooms from India → Bihar → Patna,
   follows Somya to Vellore, Bengaluru, UMass Amherst and Seattle, with a story
   card at every stop.

   ✏️  Dates live in DATES below; change them there and everything follows.
   ────────────────────────────────────────────────────────────────────────────── */
window.BirthdayJourney = (function () {
  const THREE = window.THREE;
  const gsap = window.gsap;
  const $ = s => document.querySelector(s);
  const D2R = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const Music = () => window.BirthdayMusic || { setMood() {}, whoosh() {}, chime() {}, pling() {} };

  /* ✏️ ─────────── dates (edit here) ─────────── */
  const DATES = {
    birth: { day: '12th December 1999', year: 1999 },
    childhood: { from: 1999, to: 2004 }, // play, Diwali, Holi, Raksha Bandhan
    school: { from: 2004, to: 2017 },   // school years on the clock
    college: { from: 2017, to: 2021 },  // B.Tech, Vellore
    job: { from: 2022, to: 2024 },      // first job, Bengaluru
    masters: { from: 2024, to: 2026 },  // Master's, UMass Amherst
    seattle: { from: 2026, to: 2026 },  // AWS, Seattle → today
  };

  const PLACES = {
    patna: { lat: 25.594, lon: 85.137 },
    vellore: { lat: 12.9165, lon: 79.1325 },
    bengaluru: { lat: 12.9716, lon: 77.5946 },
    boston: { lat: 42.3601, lon: -71.0589 },
    amherst: { lat: 42.3868, lon: -72.5301 },
    seattle: { lat: 47.6062, lon: -122.3321 },
  };

  /* ─────────── palette ─────────── */
  const C = {
    ocean: '#2b2660', ocean2: '#3a2f78', grid: 'rgba(255,255,255,.07)',
    land: '#f7c8da', land2: '#ffd9e6', border: 'rgba(255,255,255,.85)', coast: 'rgba(255,255,255,.95)',
    gold: '#ffd36e', goldDeep: '#e9a93a', pink: '#ff6fae', pinkDeep: '#e2457f',
  };

  let renderer, scene, camera, globe, atmo, stars, sun;
  let built = false, active = false;
  const cam = { lat: 12, lon: -30, alt: 3.2 };
  const view = { card: 0, end: 0 };

  /* ─────────── geo helpers ─────────── */
  function ll2v(lat, lon, r = 1, out = new THREE.Vector3()) {
    const phi = (lon + 180) * D2R, th = (90 - lat) * D2R;
    return out.set(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th));
  }
  function v2ll(v) {
    const n = v.clone().normalize();
    const lat = 90 - Math.acos(clamp(n.y, -1, 1)) / D2R;
    let lon = Math.atan2(n.z, -n.x) / D2R - 180;
    if (lon < -180) lon += 360;
    return { lat, lon };
  }

  // GEO data → [{name, rings:[{pts, bb}]}]
  let GEO = null;
  function prepGeo() {
    const src = window.GEO;
    const conv = list => list.map(([name, rings]) => ({
      name,
      rings: rings.map(pts => {
        let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
        for (let i = 0; i < pts.length; i += 2) {
          x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]);
          y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]);
        }
        return { pts, bb: [x0, x1, y0, y1] };
      }).flatMap(r => {
        // rings unwrapped past the date line get a twin shifted back by 360°
        if (r.bb[1] <= 180) return [r];
        const q = r.pts.slice();
        for (let i = 0; i < q.length; i += 2) q[i] -= 360;
        return [r, { pts: q, bb: [r.bb[0] - 360, r.bb[1] - 360, r.bb[2], r.bb[3]] }];
      }),
    }));
    GEO = { world: conv(src.world), us: conv(src.us), india: conv(src.india) };
  }
  const find = (list, name) => list.find(f => f.name === name);
  function bboxOf(feats, pad) {
    let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
    feats.forEach(f => f.rings.forEach(r => { x0 = Math.min(x0, r.bb[0]); x1 = Math.max(x1, r.bb[1]); y0 = Math.min(y0, r.bb[2]); y1 = Math.max(y1, r.bb[3]); }));
    return { lon0: x0 - pad, lon1: x1 + pad, lat0: y0 - pad, lat1: y1 + pad };
  }

  /* ─────────── map painting ─────────── */
  function tracer(g, b, W, H) {
    const sx = W / (b.lon1 - b.lon0), sy = H / (b.lat1 - b.lat0);
    return (feats, filter) => {
      g.beginPath();
      feats.forEach(f => {
        if (filter && !filter(f)) return;
        f.rings.forEach(r => {
          const bb = r.bb;
          if (bb[1] < b.lon0 || bb[0] > b.lon1 || bb[3] < b.lat0 || bb[2] > b.lat1) return;
          const p = r.pts;
          g.moveTo((p[0] - b.lon0) * sx, (b.lat1 - p[1]) * sy);
          for (let i = 2; i < p.length; i += 2) g.lineTo((p[i] - b.lon0) * sx, (b.lat1 - p[i + 1]) * sy);
          g.closePath();
        });
      });
    };
  }
  function paintBase(g, b, W, H, o) {
    const ppd = W / (b.lon1 - b.lon0);
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, C.ocean2); grd.addColorStop(.5, C.ocean); grd.addColorStop(1, C.ocean2);
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
    // graticule
    g.strokeStyle = C.grid; g.lineWidth = Math.max(1, ppd * .04);
    const step = o.grid || 10;
    g.beginPath();
    for (let lon = Math.ceil(b.lon0 / step) * step; lon <= b.lon1; lon += step) { const x = (lon - b.lon0) * ppd; g.moveTo(x, 0); g.lineTo(x, H); }
    for (let lat = Math.ceil(b.lat0 / step) * step; lat <= b.lat1; lat += step) { const y = (b.lat1 - lat) * (H / (b.lat1 - b.lat0)); g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
    const trace = tracer(g, b, W, H);
    // soft coastal glow
    g.save();
    g.shadowColor = 'rgba(255,170,210,.55)'; g.shadowBlur = Math.max(4, ppd * (o.glow || .5));
    trace(GEO.world); g.fillStyle = C.land; g.fill('evenodd');
    g.restore();
    trace(GEO.world); g.fillStyle = C.land; g.fill();
    if (o.india) { trace(GEO.india); g.fillStyle = C.land2; g.fill(); }
    if (o.us) { trace(GEO.us); g.fillStyle = C.land2; g.fill(); }
    g.lineJoin = 'round';
    g.lineWidth = o.lw || 1.2; g.strokeStyle = C.coast;
    trace(GEO.world); g.stroke();
    if (o.india) { g.lineWidth = o.slw || 1; g.strokeStyle = C.border; trace(GEO.india); g.stroke(); }
    if (o.us) { g.lineWidth = o.slw || 1; g.strokeStyle = C.border; trace(GEO.us); g.stroke(); }
  }
  function feather(g, W, H, f = .07) {
    g.globalCompositeOperation = 'destination-in';
    const gx = g.createLinearGradient(0, 0, W, 0);
    gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(f, '#000'); gx.addColorStop(1 - f, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gx; g.fillRect(0, 0, W, H);
    const gy = g.createLinearGradient(0, 0, 0, H);
    gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(f, '#000'); gy.addColorStop(1 - f, '#000'); gy.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gy; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
  }
  function canvasTex(c) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  function patchMesh(b, tex, r, order) {
    const segW = Math.max(16, Math.round((b.lon1 - b.lon0) * 2.5));
    const segH = Math.max(12, Math.round((b.lat1 - b.lat0) * 2.5));
    const geo = new THREE.SphereGeometry(r, segW, segH,
      (b.lon0 + 180) * D2R, (b.lon1 - b.lon0) * D2R, (90 - b.lat1) * D2R, (b.lat1 - b.lat0) * D2R);
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 1 });
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = order;
    scene.add(m);
    return m;
  }
  // a detailed map tile (shown when the camera is close)
  const details = [];
  function detail(b, W, opts, near) {
    const H = Math.round(W * (b.lat1 - b.lat0) / (b.lon1 - b.lon0));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    paintBase(g, b, W, H, opts);
    feather(g, W, H, .06);
    const m = patchMesh(b, canvasTex(c), 1.0006 + details.length * .0002, 2 + details.length);
    m.material.opacity = 0;
    details.push({ mesh: m, near });
    return m;
  }
  // a glowing highlight for a country/state (faded in by the story)
  const HL = {};
  function highlight(key, feats, fill, stroke, W = 1024) {
    const b = bboxOf(feats, .6);
    const H = Math.round(W * (b.lat1 - b.lat0) / (b.lon1 - b.lon0));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const trace = tracer(g, b, W, H);
    const ppd = W / (b.lon1 - b.lon0);
    g.lineJoin = 'round';
    const lw = Math.max(5, W / 150);
    g.save(); g.shadowColor = stroke; g.shadowBlur = lw * 1.6;
    trace(feats); g.lineWidth = lw; g.strokeStyle = stroke; g.stroke();
    g.restore();
    // keep only the outer edge: erase the inside (and every inner border), then tint it
    g.globalCompositeOperation = 'destination-out';
    trace(feats); g.fillStyle = '#000'; g.fill();
    g.globalCompositeOperation = 'source-over';
    trace(feats); g.fillStyle = fill; g.fill();
    const m = patchMesh(b, canvasTex(c), 1.0016 + Object.keys(HL).length * .0001, 20 + Object.keys(HL).length);
    m.material.opacity = 0;
    HL[key] = { mesh: m, v: 0 };
  }

  /* ─────────── build ─────────── */
  function buildScene() {
    scene = new THREE.Scene();
    const bg = document.createElement('canvas'); bg.width = 64; bg.height = 512;
    const bgg = bg.getContext('2d');
    const gr = bgg.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#0d0820'); gr.addColorStop(.55, '#23123d'); gr.addColorStop(1, '#3a1a4e');
    bgg.fillStyle = gr; bgg.fillRect(0, 0, 64, 512);
    const bgt = new THREE.CanvasTexture(bg); bgt.colorSpace = THREE.SRGBColorSpace;
    scene.background = bgt;

    camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, .01, 90);
    scene.add(camera);
    scene.add(new THREE.HemisphereLight('#ffffff', '#b9a2e6', 1.9));
    sun = new THREE.DirectionalLight('#fff4ea', 1.5);
    sun.position.set(-1.5, 1.6, 1);
    camera.add(sun);
    sun.target.position.set(0, 0, -1);
    camera.add(sun.target);

    // stars
    const N = 1400, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const v = new THREE.Vector3(), cc = new THREE.Color();
    for (let i = 0; i < N; i++) {
      v.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize().multiplyScalar(40 + Math.random() * 20);
      pos.set([v.x, v.y, v.z], i * 3);
      cc.set(['#ffffff', '#ffd9ec', '#fff1c4', '#d9d0ff'][i % 4]).multiplyScalar(.5 + Math.random() * .5);
      col.set([cc.r, cc.g, cc.b], i * 3);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }));
    scene.add(stars);

    // the globe
    const W = 4096, H = 2048;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    paintBase(c.getContext('2d'), { lon0: -180, lon1: 180, lat0: -90, lat1: 90 }, W, H, { grid: 15, lw: 1.4, glow: 1.1 });
    globe = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 110), new THREE.MeshLambertMaterial({ map: canvasTex(c) }));
    scene.add(globe);

    // atmosphere
    atmo = new THREE.Mesh(new THREE.SphereGeometry(1.09, 96, 64), new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color('#ff9fd0') }, uAlpha: { value: 1 } },
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uAlpha; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(clamp(1.0 + dot(vN, vV) * 1.15, 0., 1.), 2.6); gl_FragColor = vec4(uColor * f * .9, f * uAlpha * .75); }`,
      side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    scene.add(atmo);

    // detail tiles
    detail({ lon0: 64, lon1: 100, lat0: 4, lat1: 38 }, 2048, { india: true, lw: 1.3, slw: 1, glow: .3, grid: 5 }, [1.6, .5]);
    detail({ lon0: 77.5, lon1: 94, lat0: 20, lat1: 31.5 }, 2048, { india: true, lw: 4, slw: 3.2, glow: .2, grid: 1 }, [.5, .23]);
    detail({ lon0: 72, lon1: 84.5, lat0: 7.5, lat1: 17 }, 2048, { india: true, lw: 4, slw: 3.2, glow: .2, grid: 1 }, [.5, .23]);
    detail({ lon0: -128, lon1: -63, lat0: 22, lat1: 52 }, 2048, { us: true, lw: 1.3, slw: 1, glow: .3, grid: 5 }, [1.6, .5]);
    detail({ lon0: -77.5, lon1: -67, lat0: 39.5, lat1: 45.5 }, 2048, { us: true, lw: 4, slw: 3.2, glow: .2, grid: 1 }, [.5, .23]);
    detail({ lon0: -128, lon1: -114, lat0: 43.5, lat1: 51 }, 2048, { us: true, lw: 4, slw: 3.2, glow: .2, grid: 1 }, [.5, .23]);

    // highlights
    const goldFill = 'rgba(255, 196, 80, .62)', countryFill = 'rgba(255, 255, 255, .42)';
    const pinkFill = goldFill; C.pink = '#ffae2e';
    highlight('india', GEO.india, countryFill, '#ffffff', 1600);
    highlight('bihar', [find(GEO.india, 'Bihar')], pinkFill, C.pink);
    highlight('tn', [find(GEO.india, 'Tamil Nadu')], pinkFill, C.pink);
    highlight('ka', [find(GEO.india, 'Karnataka')], pinkFill, C.pink);
    const lower48 = GEO.us.filter(f => !['Alaska', 'Hawaii', 'Puerto Rico', 'Guam', 'United States Virgin Islands', 'American Samoa', 'Commonwealth of the Northern Mariana Islands'].includes(f.name));
    highlight('usa', lower48, countryFill, '#ffffff', 2048);
    highlight('ma', [find(GEO.us, 'Massachusetts')], pinkFill, C.pink);
    highlight('wa', [find(GEO.us, 'Washington')], pinkFill, C.pink);
  }

  /* ─────────── overlay: markers, arcs, plane ─────────── */
  let ui = {};
  const marks = [];
  function mark(lat, lon, html, cls) {
    const el = document.createElement('div');
    el.className = 'j-mark ' + (cls || '');
    el.innerHTML = html;
    ui.marks.appendChild(el);
    const m = { p: ll2v(lat, lon, 1.002), el, v: 0 };
    marks.push(m);
    return m;
  }
  function pin(place, name, cls = '') {
    const p = PLACES[place];
    return mark(p.lat, p.lon, `<span class="j-pin"><i></i><b></b></span><span class="j-pin-name">${name}</span>`, 'is-pin ' + cls);
  }
  function label(lat, lon, text, cls = '') { return mark(lat, lon, `<span class="j-label">${text}</span>`, 'is-label ' + cls); }

  const arcs = [];
  function arc(from, to) {
    const a = ll2v(from.lat, from.lon), b = ll2v(to.lat, to.lon);
    const ang = a.angleTo(b);
    const h = Math.min(.2, .012 + ang * .13);
    const pts = [];
    const N = 90;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const v = new THREE.Vector3().copy(a).lerp(b, t);
      if (ang > 1e-4) { v.copy(a).multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang)).addScaledVector(b, Math.sin(t * ang) / Math.sin(ang)); }
      v.normalize().multiplyScalar(1.002 + h * Math.sin(Math.PI * t));
      pts.push(v);
    }
    const ns = 'http://www.w3.org/2000/svg';
    const glow = document.createElementNS(ns, 'path'); glow.setAttribute('class', 'j-arc-glow');
    const line = document.createElementNS(ns, 'path'); line.setAttribute('class', 'j-arc');
    ui.arcs.appendChild(glow); ui.arcs.appendChild(line);
    const o = { pts, prog: 0, glow, line, plane: 0 };
    arcs.push(o);
    return o;
  }

  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  function hidden(p) {
    // does the line from the camera to p cross the globe first?
    const c = camera.position;
    tmp.copy(p).sub(c);
    const A = tmp.dot(tmp), B = 2 * c.dot(tmp), Cc = c.dot(c) - 1;
    const disc = B * B - 4 * A * Cc;
    if (disc <= 0) return false;
    const t1 = (-B - Math.sqrt(disc)) / (2 * A);
    return t1 > 0 && t1 < .999;
  }
  function toScreen(p, out) {
    tmp2.copy(p).project(camera);
    out.x = (tmp2.x + 1) / 2 * innerWidth;
    out.y = (1 - tmp2.y) / 2 * innerHeight;
    out.z = tmp2.z;
    return out;
  }
  const sp = { x: 0, y: 0, z: 0 };
  function updateOverlay() {
    for (const m of marks) {
      if (m.v <= .001) { if (m.el.style.opacity !== '0') m.el.style.opacity = '0'; continue; }
      toScreen(m.p, sp);
      const vis = sp.z < 1 && !hidden(m.p);
      m.el.style.transform = `translate(${sp.x.toFixed(1)}px, ${sp.y.toFixed(1)}px)`;
      m.el.style.opacity = vis ? m.v.toFixed(3) : '0';
    }
    let planeShown = false;
    for (const a of arcs) {
      const n = Math.floor(a.prog * (a.pts.length - 1));
      let d = '', pen = false, last = null, prev = null;
      for (let i = 0; i <= n; i++) {
        const p = a.pts[i];
        if (hidden(p)) { pen = false; continue; }
        toScreen(p, sp);
        d += (pen ? 'L' : 'M') + sp.x.toFixed(1) + ' ' + sp.y.toFixed(1);
        pen = true;
        prev = last; last = { x: sp.x, y: sp.y };
      }
      a.line.setAttribute('d', d);
      a.glow.setAttribute('d', d);
      if (a.plane > .01 && a.prog < .999 && last && prev && n > 0) {
        const ang = Math.atan2(last.y - prev.y, last.x - prev.x) / D2R;
        ui.plane.style.transform = `translate(${last.x.toFixed(1)}px, ${last.y.toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`;
        ui.plane.style.opacity = a.plane;
        planeShown = true;
      }
    }
    if (!planeShown) ui.plane.style.opacity = 0;
  }

  /* ─────────── weather fx (2D canvas) ─────────── */
  const fx = { mode: null, a: 0, parts: [], t: 0 };
  function setFx(mode) {
    if (mode === fx.mode) return;
    gsap.to(fx, {
      a: 0, duration: fx.mode ? .6 : 0, onComplete: () => {
        fx.mode = mode;
        fx.parts = [];
        if (!mode) return;
        const W = innerWidth, H = innerHeight;
        const n = { winter: 130, snow: 150, rain: 170, leaves: 26 }[mode] || 0;
        for (let i = 0; i < n; i++) fx.parts.push(particle(mode, W, H, true));
        gsap.to(fx, { a: 1, duration: 1.2 });
      },
    });
  }
  function particle(mode, W, H, anywhere) {
    const r = Math.random;
    if (mode === 'rain') return { x: r() * W * 1.2, y: anywhere ? r() * H : -20, vx: -90, vy: 620 + r() * 260, l: 10 + r() * 14 };
    if (mode === 'leaves') return { x: r() * W, y: anywhere ? r() * H : -20, vx: 20 + r() * 30, vy: 40 + r() * 50, rot: r() * 6, vr: (r() - .5) * 3, s: 5 + r() * 5, c: ['#ff8a3d', '#e8553d', '#ffc04a', '#d9672e'][Math.floor(r() * 4)], ph: r() * 6 };
    return { x: r() * W, y: anywhere ? r() * H : -10, vy: 18 + r() * 40, s: .8 + r() * 2.4, ph: r() * 6, a: .35 + r() * .6 };
  }
  function drawFx(dt) {
    const cv = ui.fx, g = ui.fxg;
    const W = innerWidth, H = innerHeight;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g.clearRect(0, 0, W, H);
    if (!fx.mode || fx.a <= 0) return;
    fx.t += dt;
    g.globalAlpha = fx.a;
    if (fx.mode === 'winter') {
      // drifting fog banks
      for (let i = 0; i < 5; i++) {
        const x = ((fx.t * (8 + i * 3) + i * 300) % (W + 600)) - 300, y = H * (.25 + i * .14);
        const rg = g.createRadialGradient(x, y, 0, x, y, 260 + i * 30);
        rg.addColorStop(0, 'rgba(235,235,255,.13)'); rg.addColorStop(1, 'rgba(235,235,255,0)');
        g.fillStyle = rg; g.fillRect(x - 320, y - 320, 640, 640);
      }
    }
    for (const p of fx.parts) {
      if (fx.mode === 'rain') {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y > H + 20) Object.assign(p, particle('rain', W, H));
        g.strokeStyle = 'rgba(210,225,255,.55)'; g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + p.vx * .025, p.y - p.l); g.stroke();
      } else if (fx.mode === 'leaves') {
        p.ph += dt * 2; p.x += (p.vx + Math.sin(p.ph) * 40) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.y > H + 20 || p.x > W + 30) Object.assign(p, particle('leaves', W, H), { x: Math.random() * W * .8 - 40 });
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c;
        g.beginPath(); g.ellipse(0, 0, p.s, p.s * .55, 0, 0, Math.PI * 2); g.fill(); g.restore();
      } else {
        p.ph += dt; p.y += p.vy * dt; p.x += Math.sin(p.ph * 1.3) * 12 * dt;
        if (p.y > H + 10) Object.assign(p, particle(fx.mode, W, H));
        g.fillStyle = `rgba(255,255,255,${p.a})`;
        g.beginPath(); g.arc(p.x, p.y, p.s, 0, Math.PI * 2); g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  /* ─────────── HUD ─────────── */
  function caption(kicker, title, sub) {
    const el = ui.caption;
    // only opacity on the box itself (its CSS scale/position must stay untouched)
    gsap.to(el, {
      autoAlpha: 0, duration: .35, onComplete: () => {
        el.querySelector('.j-kicker').textContent = kicker || '';
        el.querySelector('.j-title').textContent = title || '';
        el.querySelector('.j-sub').textContent = sub || '';
        if (!title) return;
        gsap.to(el, { autoAlpha: 1, duration: .5 });
        gsap.fromTo(el.children, { y: 14 }, { y: 0, duration: .7, ease: 'back.out(1.8)', stagger: .05 });
      },
    });
  }
  function weather(text) {
    const el = ui.weather;
    if (!text) { gsap.to(el, { autoAlpha: 0, duration: .4 }); return; }
    el.textContent = text;
    gsap.fromTo(el, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: .6, ease: 'back.out(2)' });
  }
  function stamp(text) {
    const el = ui.stamp;
    if (!text) { gsap.to(el, { autoAlpha: 0, duration: .4 }); return; }
    el.querySelector('.j-stamp-txt').textContent = text;
    gsap.fromTo(el, { autoAlpha: 0, scale: 2.4, rotation: -24 }, { autoAlpha: 1, scale: 1, rotation: -8, duration: .55, ease: 'back.out(1.4)' });
  }
  const YEAR0 = DATES.birth.year, YEAR1 = Math.max(DATES.seattle.to, 2026);
  const yearState = { y: YEAR0 };
  function setYear(y, dur = .8) {
    return tw(yearState, { y, duration: dur, ease: dur > 3 ? 'none' : 'power2.out', onUpdate: renderYear });
  }
  function renderYear() {
    const f = (yearState.y - YEAR0) / (YEAR1 - YEAR0);
    ui.tlFill.style.transform = `scaleX(${clamp(f, 0, 1)})`;
    ui.tlDot.style.left = `${clamp(f, 0, 1) * 100}%`;
    ui.tlYear.textContent = Math.floor(yearState.y + 1e-4);
  }

  /* ─────────── story card ─────────── */
  let sceneLoops = [], cardShown = false;
  const Aud = () => window.Audience || { show() {}, hide() {}, cheer() {}, height: () => 0 };
  function cardMode(big) {
    ui.card.classList.toggle('is-big', big);
    ui.root.classList.toggle('is-story', big);
  }
  function killScene() { sceneLoops.forEach(l => l.kill && l.kill()); sceneLoops = []; }
  /* a scene plays big in the centre, then shrinks to the corner and keeps playing there */
  async function story(key, title, react = {}) {
    const S = window.JourneyScenes[key](DATES);
    if (cardShown) {
      await tw([ui.scene, ui.cap], { autoAlpha: 0, duration: .3 });
      killScene();
    }
    ui.scene.innerHTML = S.svg;
    ui.cardTitle.textContent = title;
    ui.chips.innerHTML = (S.chips || []).map(c => `<span class="j-chip">${c}</span>`).join('');
    const chipEls = [...ui.chips.children];
    const api = {
      chip: i => {
        const el = chipEls[i % (chipEls.length || 1)];
        if (!el) return;
        chipEls.forEach(c => c.classList.remove('is-on'));
        el.classList.add('is-on');
        gsap.fromTo(el, { scale: .7 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
        if (react.chips && react.chips[i]) Aud().cheer(react.chips[i]);
      },
      fx: m => setFx(m === 'snow' ? 'snow' : m),
      vo: k => vo(k),
    };
    cardMode(true);
    if (!cardShown) {
      cardShown = true;
      gsap.set([ui.scene, ui.cap], { autoAlpha: 1 });
      await tw(ui.card, { autoAlpha: 1, duration: .9, ease: 'power2.out' });
    } else {
      tw([ui.scene, ui.cap], { autoAlpha: 1, duration: .45 });
      await wait(.85);
    }
    if (react.start) Aud().cheer(react.start);
    const run = S.play(ui.scene, api);
    sceneLoops = run.loops || [];
    live.add(run.tl);
    showPics(key, run.tl.duration());
    await new Promise(res => run.tl.eventCallback('onComplete', () => { live.delete(run.tl); res(); }));
    Aud().cheer(react.end || ['👏', 'yay!', 'wow!']);
    cardMode(false);
    await wait(.6);
  }
  async function hideCard() {
    if (!cardShown) return;
    cardShown = false;
    cardMode(false);
    await tw(ui.card, { autoAlpha: 0, duration: .5, ease: 'power2.in' });
    killScene();
    ui.scene.innerHTML = '';
  }

  /* ─────────── photo popups ───────────
     Real photos (assets/journey/) pop up as polaroids while each stage's scene plays:
     beside the story card on wide screens (alternating sides), over it on phones.
     The finale fans the last few out above the closing card. */
  const PICS = {
    birth: [['kid-1', 'tiny Somya ♥']],
    childhood: [['kid-2', 'little cutie'], ['kid-3', 'out & about'], ['kid-4', 'family time ♥'], ['kid-5', 'birthday cake! 🎂'], ['kid-6', 'that smile!']],
    school: [['school-1', 'award day 🏆'], ['school-2', 'Diwali rangoli 🪔'], ['school-3', 'fun times ♥']],
    college: [['college-1', 'college days 🌸']],
    masters: [['masters-1', 'UMass grad 🎓'], ['masters-2', "Master's done! 🎓"]],
    seattle: [['seattle-1', 'hello, AWS ☁️']],
    finale: [['seattle-2', 'Seattle lights ✨'], ['bday-1', 'birthday girl 🎂'], ['bday-2', 'cheers! 🥂']],
  };
  let picSide = 0;
  function preloadPics() {
    Object.values(PICS).flat().forEach(([src]) => { const i = new Image(); i.src = `assets/journey/${src}.jpg`; });
  }
  function polaroid(src, cap, cls = '') {
    const el = document.createElement('figure');
    el.className = `j-pic ${cls}`;
    el.innerHTML = `<img src="assets/journey/${src}.jpg" alt=""><figcaption>${cap}</figcaption>`;
    return el;
  }
  function clearPics() {
    gsap.killTweensOf(ui.photos.querySelectorAll('.j-pic'));
    ui.photos.innerHTML = '';
  }
  /* spread a stage's photos evenly over its scene (dur seconds) */
  async function showPics(key, dur) {
    const list = PICS[key] || [];
    if (!list.length) return;
    const tk = token, lead = .7;
    const each = Math.max(2.4, (dur - lead - .3) / list.length);
    await wait(lead);
    for (const [src, cap] of list) {
      if (tk !== token) return;
      const left = picSide++ % 2 === 1;
      // the slot holds the position; the polaroid inside it does the animating
      const slot = document.createElement('div');
      slot.className = `j-pic-slot ${left ? 'is-left' : 'is-right'}`;
      const el = polaroid(src, cap);
      slot.appendChild(el);
      ui.photos.appendChild(slot);
      const rot = (left ? -1 : 1) * (4 + Math.random() * 4);
      gsap.fromTo(el, { autoAlpha: 0, scale: .35, rotation: rot * 3, y: 50 },
        { autoAlpha: 1, scale: 1, rotation: rot, y: 0, duration: .75, ease: 'back.out(1.5)' });
      // on a phone the photo sits over the scene, so keep it brief and let the scene breathe
      const hold = innerWidth < 760 ? Math.min(each - .45, 4) : each - .45;
      await wait(hold);
      if (tk !== token) return;
      gsap.to(el, { autoAlpha: 0, x: left ? -70 : 70, y: 20, rotation: rot * 2.2, scale: .8, duration: .45, ease: 'power2.in', onComplete: () => slot.remove() });
      if (each - .45 > hold) await wait(each - .45 - hold);
    }
  }
  /* finale: the last photos fan out above the closing card and stay */
  function fanPics() {
    const list = PICS.finale;
    const fan = document.createElement('div');
    fan.className = 'j-pic-fan';
    const room = ui.end.offsetTop;
    fan.style.bottom = `calc(100% - ${room - 12}px)`;
    fan.style.setProperty('--fan-h', `${Math.max(90, Math.min(300, room - 96))}px`);
    ui.photos.appendChild(fan);
    list.forEach(([src, cap], i) => {
      const el = polaroid(src, cap);
      fan.appendChild(el);
      const rot = (i - (list.length - 1) / 2) * 9;
      gsap.fromTo(el, { autoAlpha: 0, scale: .3, rotation: rot * 3, y: 80 },
        { autoAlpha: 1, scale: 1, rotation: rot, y: i === 1 ? -14 : 0, duration: .8, delay: .9 + i * .28, ease: 'back.out(1.5)' });
    });
  }

  /* ─────────── promise helpers (all cancellable by "skip") ─────────── */
  const live = new Set();
  function tw(target, vars) {
    return new Promise(res => {
      const t = gsap.to(target, Object.assign({}, vars, { onComplete() { live.delete(t); vars.onComplete && vars.onComplete(); res(); } }));
      live.add(t);
    });
  }
  const wait = s => tw({}, { duration: s });
  function killAll() { live.forEach(t => t.kill()); live.clear(); }

  /* camera flight along a great circle, with an optional altitude bump */
  function fly(to, dur, bump = 0, ease = 'power2.inOut') {
    const a = ll2v(cam.lat, cam.lon), b = ll2v(to.lat, to.lon);
    const ang = a.angleTo(b);
    const alt0 = cam.alt, alt1 = to.alt;
    const p = { t: 0 };
    const v = new THREE.Vector3();
    return tw(p, {
      t: 1, duration: dur, ease,
      onUpdate() {
        const t = p.t;
        if (ang > 1e-5) v.copy(a).multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang)).addScaledVector(b, Math.sin(t * ang) / Math.sin(ang));
        else v.copy(b);
        const ll = v2ll(v);
        cam.lat = ll.lat; cam.lon = ll.lon;
        // altitude: log-space blend feels like a real zoom
        cam.alt = Math.exp(Math.log(alt0) + (Math.log(alt1) - Math.log(alt0)) * t) + bump * Math.sin(Math.PI * t);
      },
    });
  }
  function hl(key, v, dur = 1) { return tw(HL[key], { v, duration: dur, ease: 'power2.out' }); }
  function show(m, v = 1, dur = .6) { return tw(m, { v, duration: dur, ease: 'power2.out' }); }
  async function drop(m) {
    m.el.classList.remove('is-dropped');
    void m.el.offsetWidth;
    m.el.classList.add('is-dropped');
    Music().chime(['E6', 'A6']);
    Aud().cheer(['yay!', 'wow!', '📍', '🎉']);
    return show(m, 1, .3);
  }
  async function travel(fromKey, toKey, view1, dur, bump) {
    const A = arc(PLACES[fromKey], PLACES[toKey]);
    Music().whoosh(Math.min(dur, 3.2));
    Aud().cheer(['wheee ✈️', 'bye bye!', '✈️', 'all the best!']);
    tw(A, { plane: 1, duration: .3 });
    tw(A, { prog: 1, duration: dur * .92, ease: 'power1.inOut' });
    await fly(view1, dur, bump);
    tw(A, { plane: 0, duration: .3 });
    return A;
  }

  /* ─────────── Hindi voice-over ───────────
     One <audio> element (unlocked inside the click that starts the journey) plays
     the lines from assets/vo/ one after another, never overlapping. vo(key) queues a
     line; voDone() resolves when everything queued so far has been spoken, so each
     part of the story waits for its narration before moving on. */
  let voEl = null, voChain = Promise.resolve(), voTk = 0, duckT = 0;
  const VOLEN = k => ((window.VO || {})[k] || 0);
  function voUnlock() {
    if (!voEl) {
      voEl = new Audio();
      voEl.preload = 'auto';
      const snd = $('.sound');
      snd && snd.addEventListener('click', () => setTimeout(() => { if (voEl) voEl.muted = !!Music().muted; }, 0));
    }
    voEl.src = 'assets/vo/intro.m4a';
    voEl.muted = true;
    const p = voEl.play();
    p && p.then(() => { voEl.pause(); voEl.currentTime = 0; }).catch(() => {});
  }
  function voStop() {
    voTk++;
    voChain = Promise.resolve();
    if (voEl) { voEl.pause(); voEl.onended = null; }
    clearTimeout(duckT);
    Music().duck && Music().duck(false);
  }
  function speak(key, tk) {
    return new Promise(res => {
      const len = VOLEN(key);
      if (!len || tk !== voTk || !voEl) { res(); return; }
      let done = false;
      const end = () => { if (done) return; done = true; clearTimeout(guard); duckT = setTimeout(() => Music().duck && Music().duck(false), 500); res(); };
      // never hang the story if the browser won't play: fall back to the clip's length
      const guard = setTimeout(end, (len + 1.2) * 1000);
      clearTimeout(duckT);
      Music().duck && Music().duck(true);
      voEl.onended = end;
      voEl.src = `assets/vo/${key}.m4a`;
      voEl.muted = !!Music().muted;
      voEl.currentTime = 0;
      const p = voEl.play();
      p && p.catch(() => {});
    });
  }
  function vo(key, delay = 0) {
    const tk = voTk;
    voChain = voChain.then(() => delay && tk === voTk ? new Promise(r => setTimeout(r, delay * 1000)) : null).then(() => speak(key, tk));
    return voChain;
  }
  const voDone = () => voChain;

  /* ─────────── the story ─────────── */
  let token = 0, onDone = null;
  const M = {};
  async function script(tk) {
    const ok = () => tk === token;
    const mus = Music();
    Object.assign(cam, { lat: 14, lon: -40, alt: 4.6 });
    mus.setMood('winter');

    // 0 · the world, turning
    caption('✦ chapter one ✦', "Somya's journey", 'every great story starts with a tiny dot on a big world');
    vo('intro', .8);
    const spin = fly({ lat: 22, lon: 70, alt: 3.3 }, 6.2, 0, 'sine.inOut');
    await wait(3.4); if (!ok()) return;
    show(M.spark, 1, .8);
    mus.chime(['C6', 'G6']);
    await spin; if (!ok()) return;
    await voDone(); if (!ok()) return;

    // 1 · India → Bihar → Patna
    caption('', 'India', 'a big, bright, beautiful country');
    vo('india');
    hl('india', 1, 1.6);
    show(M.india, 1);
    await fly({ lat: 23.6, lon: 81, alt: 1.12 }, 2.8); if (!ok()) return;
    await wait(.9); if (!ok()) return;
    await voDone(); if (!ok()) return;
    show(M.india, 0, .4);
    hl('india', .3, 1.2);
    hl('bihar', 1, 1.4);
    show(M.bihar, 1);
    caption('India', 'Bihar', 'in the east, by the river Ganga');
    vo('bihar');
    await fly({ lat: 25.9, lon: 85.6, alt: .22 }, 2.4); if (!ok()) return;
    await wait(.6); if (!ok()) return;
    show(M.bihar, 0, .4);
    show(M.spark, 0, .4);
    await fly({ lat: 25.45, lon: 85.3, alt: .135 }, 2.1);
    hl('bihar', .5, 1.2); if (!ok()) return;
    await drop(M.patna);
    caption('Bihar · India', 'Patna', 'where it all began');
    vo('patna', .3);
    stamp(DATES.birth.day);
    weather('❄ 9°C · a foggy winter morning');
    setFx('winter');
    setYear(YEAR0, .1);
    gsap.to(ui.timeline, { autoAlpha: 1, duration: .6 });
    await wait(2.2); if (!ok()) return;
    await voDone(); if (!ok()) return;
    vo('birth', 1.5);
    await story('birth', 'A little star is born ✦', { start: ['aww ♥', 'so cute!', 'welcome baby!', '😍'], end: ['♥', 'aww', '👶'] }); if (!ok()) return;

    // 1½ · the first five years: play and festivals
    await voDone(); if (!ok()) return;
    stamp(null); weather(null); setFx(null);
    mus.setMood('journey');
    caption('Patna', 'Little Somya', 'five years of play, Diwali, Holi & Raksha Bandhan');
    const kid = story('childhood', 'The first five years ✦', {
      start: ['so cute!', 'aww ♥'],
      chips: [null, ['Happy Diwali! 🪔', '🎆', 'Shubh Deepawali!'], ['Holi hai! 🎨', '🌈', 'bura na mano!'], ['aww ♥', 'Rakhi! ♥', 'so sweet!']],
      end: ['👏', 'so sweet!', '♥'],
    });
    await wait(1.4); if (!ok()) return;
    setYear(DATES.childhood.to, window.JourneyScenes.childhoodTime());
    await kid; if (!ok()) return;
    await voDone(); if (!ok()) return;

    // 2 · school years
    caption('Patna', 'Growing up', `${DATES.school.to - DATES.school.from} years of school, homework & play`);
    setYear(DATES.school.from, 1.2);
    vo('school', 1);
    const schoolYears = story('school', 'School days ✏️', { start: ['go Somya!', '📚'], end: ['topper! 🏆', '👏', 'well done!'] });
    await wait(1.6); if (!ok()) return;
    setYear(DATES.school.to, (DATES.school.to - DATES.school.from) * Math.min(1.1, 12 / (DATES.school.to - DATES.school.from)));
    await schoolYears; if (!ok()) return;
    await voDone(); if (!ok()) return;

    // 3 · Vellore, Tamil Nadu
    caption('next stop', 'Off to college', 'Patna → Vellore');
    vo('to_college', .4);
    show(M.patna, .75, .3);
    const tVel = travel('patna', 'vellore', { lat: 13.6, lon: 79.4, alt: .3 }, 4.2, .55);
    await wait(2.4); if (!ok()) return;
    hl('tn', 1, 1.2); show(M.tn, 1);
    await tVel; if (!ok()) return;
    show(M.tn, 0, .4);
    await fly({ lat: 12.8, lon: 79.0, alt: .13 }, 1.8);
    hl('tn', .5, 1.2); if (!ok()) return;
    await drop(M.vellore);
    caption('Tamil Nadu · India', 'Vellore', 'four years of engineering');
    vo('vellore');
    stamp(`B.Tech · ${DATES.college.from} – ${DATES.college.to}`);
    setYear(DATES.college.from, 1);
    await wait(1.4); if (!ok()) return;
    await voDone(); if (!ok()) return;
    const col = story('college', 'Engineering college 🎓', { start: ['engineer! ⚙️', 'go go!'], end: ['🎓', 'congrats!', 'B.Tech done!'] });
    setYear(DATES.college.to, window.JourneyScenes.collegeTimes().all + 1.2);
    await col; if (!ok()) return;
    await voDone(); if (!ok()) return;
    stamp(null);

    // 4 · Bengaluru, Karnataka
    caption('next stop', 'First job!', 'Vellore → Bengaluru');
    vo('to_job', .3);
    hl('tn', 0, .8);
    show(M.vellore, .75, .3);
    const tBlr = travel('vellore', 'bengaluru', { lat: 13.3, lon: 77.9, alt: .2 }, 3, .12);
    await wait(1.2); if (!ok()) return;
    hl('ka', 1, 1.2); show(M.ka, 1);
    await tBlr; if (!ok()) return;
    show(M.ka, 0, .4);
    await fly({ lat: 12.8, lon: 77.6, alt: .13 }, 1.6);
    hl('ka', .5, 1.2); if (!ok()) return;
    await drop(M.bengaluru);
    caption('Karnataka · India', 'Bengaluru', 'the first job in the tech city');
    vo('bengaluru');
    stamp(`${DATES.job.from} – ${DATES.job.to}`);
    setYear(DATES.job.from, 1);
    await wait(1.4); if (!ok()) return;
    const jb = story('job', 'Hello, real world 💼', { start: ['first salary! 💸', 'party?'], end: ['👏', 'proud!'] });
    setYear(DATES.job.to, 8.5);
    await jb; if (!ok()) return;
    await voDone(); if (!ok()) return;
    stamp(null);

    // 5 · across the world to the USA
    hl('ka', 0, .8); hl('india', 0, 1.2); hl('bihar', 0, 1.2);
    show(M.bengaluru, .75, .3);
    caption('a big leap', 'Across the world ✈️', 'Bengaluru → USA');
    vo('to_usa', .5);
    const tUsa = travel('bengaluru', 'amherst', { lat: 39.5, lon: -92, alt: 1.05 }, 7.5, 2.1);
    await wait(5.2); if (!ok()) return;
    hl('usa', 1, 1.4); show(M.usa, 1);
    caption('a big leap', 'USA', 'a whole new world');
    vo('usa');
    await tUsa; if (!ok()) return;
    await wait(.6); if (!ok()) return;
    show(M.usa, 0, .4);
    hl('usa', .3, 1.2);
    hl('ma', 1, 1.4); show(M.ma, 1); show(M.boston, 1);
    caption('USA', 'Massachusetts', 'Boston, books and big dreams');
    vo('mass');
    await fly({ lat: 42.45, lon: -71.9, alt: .2 }, 2.6); if (!ok()) return;
    await wait(.6); if (!ok()) return;
    show(M.ma, 0, .4);
    await fly({ lat: 42.25, lon: -72.2, alt: .11 }, 2);
    hl('ma', .5, 1.2); if (!ok()) return;
    await drop(M.amherst);
    caption('Massachusetts · USA', 'UMass Amherst', "the Master's chapter");
    stamp(`Master's · ${DATES.masters.from} – ${DATES.masters.to}`);
    setYear(DATES.masters.from, 1);
    await wait(1.4); if (!ok()) return;
    await voDone(); if (!ok()) return;
    vo('amherst', 1);
    const ms = story('masters', "Master's degree 🍂❄️", { start: ['USA! 🇺🇸', 'wow!'], end: ['🎓', 'Master ji!', 'so proud ♥'] });
    setYear(DATES.masters.to, (DATES.masters.to - DATES.masters.from) * 4.2 + .5);
    await ms; if (!ok()) return;
    await voDone(); if (!ok()) return;
    stamp(null); setFx(null);

    // 6 · Seattle & AWS
    hl('ma', 0, .8); show(M.boston, 0, .4);
    show(M.amherst, .75, .3);
    caption('next stop', 'Hello, Seattle', 'Amherst → Seattle');
    vo('to_seattle', .4);
    const tSea = travel('amherst', 'seattle', { lat: 46.6, lon: -120.5, alt: .42 }, 5, .8);
    await wait(3.2); if (!ok()) return;
    hl('usa', 0, 1); hl('wa', 1, 1.2); show(M.wa, 1);
    await tSea; if (!ok()) return;
    show(M.wa, 0, .4);
    await fly({ lat: 47.45, lon: -122.1, alt: .12 }, 1.8);
    hl('wa', .5, 1.2); if (!ok()) return;
    await drop(M.seattle);
    caption('Washington · USA', 'Seattle', 'building the cloud at AWS ☁️');
    vo('seattle', .4);
    stamp(`AWS · ${DATES.seattle.from} → today`);
    weather('🌧 11°C · classic Seattle drizzle');
    setFx('rain');
    setYear(YEAR1, 1.2);
    await wait(1.6); if (!ok()) return;
    await story('seattle', 'AWS, Seattle ☁️', { start: ['AWS! ☁️', 'wow!'], end: ['so proud ♥', '👏'] }); if (!ok()) return;
    await voDone(); if (!ok()) return;

    // 7 · finale
    await finale(tk);
  }

  async function finale(tk) {
    const ok = () => tk === token;
    stamp(null); weather(null); setFx(null);
    Music().setMood(null);
    hideCard();
    clearPics();
    hl('wa', 0, .8);
    ['patna', 'vellore', 'bengaluru', 'amherst', 'seattle'].forEach(k => show(M[k], 1, .5));
    arcs.forEach(a => { a.prog = 1; a.plane = 0; });
    gsap.to(ui.timeline, { autoAlpha: 0, duration: .5 });
    caption('', '', '');
    await fly({ lat: 38, lon: -150, alt: 2.7 }, 3); if (!ok()) return;
    tw(cam, { lon: 75, lat: 26, duration: 9, ease: 'sine.inOut' });
    await wait(1.2); if (!ok()) return;
    ui.end.classList.add('is-on');
    tw(view, { end: 1, duration: 1.4, ease: 'power3.inOut' });
    gsap.fromTo(ui.end, { autoAlpha: 0, y: 30, scale: .92 }, { autoAlpha: 1, y: 0, scale: 1, duration: .9, ease: 'back.out(1.6)' });
    gsap.fromTo(ui.end.querySelectorAll('.j-end-stop'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, stagger: .18, delay: .4, duration: .5, ease: 'back.out(2)' });
    Music().shimmer && Music().shimmer();
    fanPics();
    Aud().cheer(['Happy birthday! 🎂', '🎉', 'love you Somya!', '♥', 'yay!']);
    vo('finale', .6);
  }

  /* ─────────── DOM ─────────── */
  function buildUI() {
    const root = $('.journey-ui');
    ui = {
      root,
      fx: root.querySelector('.j-fx'),
      arcs: root.querySelector('.j-arcs'),
      marks: root.querySelector('.j-marks'),
      plane: root.querySelector('.j-plane'),
      caption: root.querySelector('.j-caption'),
      weather: root.querySelector('.j-weather'),
      stamp: root.querySelector('.j-stamp'),
      card: root.querySelector('.j-card'),
      scene: root.querySelector('.j-scene'),
      cardTitle: root.querySelector('.j-card-title'),
      chips: root.querySelector('.j-chips'),
      cap: root.querySelector('.j-card figcaption'),
      timeline: root.querySelector('.j-timeline'),
      tlFill: root.querySelector('.j-tl-fill'),
      tlDot: root.querySelector('.j-tl-dot'),
      tlYear: root.querySelector('.j-tl-year'),
      end: root.querySelector('.j-end'),
      photos: root.querySelector('.j-photos'),
    };
    ui.fxg = ui.fx.getContext('2d');
    // timeline ticks
    const ticks = [[YEAR0, 'Patna'], [DATES.college.from, 'Vellore'], [DATES.job.from, 'Bengaluru'], [DATES.masters.from, 'Amherst'], [DATES.seattle.from, 'Seattle']];
    root.querySelector('.j-tl-ticks').innerHTML = ticks.map(([y, n]) =>
      `<span class="j-tick" style="left:${((y - YEAR0) / (YEAR1 - YEAR0)) * 100}%" title="${n} · ${y}"><i></i></span>`).join('');
    root.querySelector('.j-skip').addEventListener('click', skip);
    root.querySelector('.j-back').addEventListener('click', () => finish());
    gsap.set([ui.caption, ui.weather, ui.stamp, ui.card, ui.timeline, ui.end], { autoAlpha: 0 });

    // markers
    M.spark = mark(PLACES.patna.lat, PLACES.patna.lon, '<span class="j-spark"></span>', 'is-spark');
    M.india = label(23.5, 79, 'India 🇮🇳', 'big');
    M.bihar = label(26.2, 85.9, 'Bihar');
    M.tn = label(11.1, 78.4, 'Tamil Nadu');
    M.ka = label(14.6, 76.1, 'Karnataka');
    M.usa = label(39.5, -99, 'USA 🇺🇸', 'big');
    M.ma = label(42.55, -71.55, 'Massachusetts');
    M.wa = label(47.4, -120.4, 'Washington');
    M.boston = mark(PLACES.boston.lat, PLACES.boston.lon, '<span class="j-dot"></span><span class="j-pin-name small">Boston</span>', 'is-pin small');
    M.patna = pin('patna', 'Patna');
    M.vellore = pin('vellore', 'Vellore');
    M.bengaluru = pin('bengaluru', 'Bengaluru');
    M.amherst = pin('amherst', 'UMass Amherst');
    M.seattle = pin('seattle', 'Seattle');
  }

  /* ─────────── camera + layout ─────────── */
  const T = new THREE.Vector3(), N = new THREE.Vector3(), E = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  function placeCamera() {
    const W = innerWidth, H = innerHeight;
    const endH = ui.end ? ui.end.offsetHeight + 40 : 0;
    const cw = 0, ch = Aud().height() + endH * view.end;
    const effH = H - ch;
    const fullW = W + cw, fullH = H + ch;
    const tanH = Math.tan(34 / 2 * D2R);
    camera.aspect = fullW / fullH;
    camera.fov = 2 * Math.atan(tanH * fullH / effH) / D2R;
    camera.setViewOffset(fullW, fullH, cw, ch, W, H);
    // narrow screens: pull back so the globe still fits
    const effAspect = (W - cw) / effH;
    const altK = effAspect < 1 ? 1 / Math.max(.55, effAspect) : 1;

    ll2v(cam.lat, cam.lon, 1, T);
    E.crossVectors(Y, T).normalize();
    N.crossVectors(T, E).normalize();
    const alt = cam.alt * (cam.alt > 1 ? altK : 1 + (altK - 1) * .6);
    const close = smooth(1.4, .3, alt);
    const tilt = 24 * D2R * close;
    camera.position.copy(T).multiplyScalar(Math.cos(tilt)).addScaledVector(N, -Math.sin(tilt)).multiplyScalar(alt).add(T);
    camera.up.copy(N);
    camera.lookAt(tmp.copy(T).multiplyScalar(close));
    camera.near = clamp(alt * .2, .002, .3);
    camera.far = 90;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    // detail tiles fade in as we come close
    for (const d of details) d.mesh.material.opacity = smooth(d.near[0], d.near[1], alt);
    for (const k in HL) { const h = HL[k]; h.mesh.material.opacity = h.v; h.mesh.visible = h.v > .002; }
    atmo.material.uniforms.uAlpha.value = smooth(.25, .9, alt);
  }

  /* ─────────── public ─────────── */
  function init(r) { renderer = r; }
  function build() {
    if (built) return;
    prepGeo();
    buildScene();
    buildUI();
    built = true;
  }
  function reset() {
    killAll();
    gsap.killTweensOf([cam, view, yearState, fx, ui.caption, ui.card, ui.weather, ui.stamp, ui.end, ui.timeline]);
    killScene();
    clearPics();
    ui.scene.innerHTML = '';
    cardShown = false;
    cardMode(false);
    marks.forEach(m => { m.v = 0; m.el.style.opacity = '0'; });
    arcs.forEach(a => { a.line.remove(); a.glow.remove(); });
    arcs.length = 0;
    Object.values(HL).forEach(h => { h.v = 0; });
    view.card = 0; view.end = 0;
    fx.mode = null; fx.parts = []; fx.a = 0;
    gsap.set([ui.caption, ui.weather, ui.stamp, ui.card, ui.timeline, ui.end], { autoAlpha: 0 });
    ui.end.classList.remove('is-on');
  }
  function play(done) {
    build();
    onDone = done;
    reset();
    voStop();
    voUnlock();
    preloadPics();
    const tk = ++token;
    const flash = $('.flash');
    gsap.timeline()
      .to(flash, { autoAlpha: 1, duration: .45, ease: 'power2.in' })
      .add(() => {
        active = true;
        document.body.classList.add('in-journey');
        ui.root.setAttribute('aria-hidden', 'false');
        Aud().show();
        placeCamera();
        renderYear();
        script(tk).catch(err => console.error(err));
      })
      .to(flash, { autoAlpha: 0, duration: .9, ease: 'power2.out', delay: .1 });
  }
  function skip() {
    if (!active) return;
    if (ui.end.classList.contains('is-on')) { finish(); return; }
    token++;
    killAll();
    voStop();
    hideCard();
    // show the whole path at once
    const stops = ['patna', 'vellore', 'bengaluru', 'amherst', 'seattle'];
    if (arcs.length < 4) {
      arcs.forEach(a => { a.line.remove(); a.glow.remove(); }); arcs.length = 0;
      for (let i = 0; i < 4; i++) arc(PLACES[stops[i]], PLACES[stops[i + 1]]);
    }
    Object.keys(HL).forEach(k => gsap.to(HL[k], { v: 0, duration: .5 }));
    [M.spark, M.india, M.bihar, M.tn, M.ka, M.usa, M.ma, M.wa, M.boston].forEach(m => gsap.to(m, { v: 0, duration: .3 }));
    finale(token);
  }
  function finish() {
    if (!active) return;
    token++;
    const flash = $('.flash');
    gsap.timeline()
      .to(flash, { autoAlpha: 1, duration: .45, ease: 'power2.in' })
      .add(() => {
        voStop();
        reset();
        active = false;
        document.body.classList.remove('in-journey');
        ui.root.setAttribute('aria-hidden', 'true');
        Aud().hide();
        Music().setMood(null);
        const cb = onDone; onDone = null;
        cb && cb();
      })
      .to(flash, { autoAlpha: 0, duration: .8, ease: 'power2.out', delay: .1 });
  }
  function update(dt) {
    if (!active) return;
    placeCamera();
    stars.rotation.y += dt * .004;
    updateOverlay();
    drawFx(dt);
  }
  function render() { renderer.render(scene, camera); }

  return {
    init, play, skip, update, render,
    resize() { if (active) placeCamera(); },
    get active() { return active; },
    DATES,
  };
})();
