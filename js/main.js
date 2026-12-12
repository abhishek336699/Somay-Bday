/* ──────────────────────────────────────────────────────────────────────────────
   Somya's birthday — 3D stage
   Three.js scene: twinkling star field, soft bokeh, Somya's portrait sticker
   (with a holographic sheen that follows the cursor), a sky full of floating
   stickers that scatter and swirl around the cursor, and confetti.
   ────────────────────────────────────────────────────────────────────────────── */
(function () {
  const THREE = window.THREE;
  const gsap = window.gsap;
  const $ = s => document.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────────── renderer / camera ───────────── */
  const canvas = $('#scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // textures are passed through untouched

  const scene = new THREE.Scene();
  const CAM_Z = 14;
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 120);
  camera.position.set(0, 0, CAM_Z);

  const visibleAt = z => {
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (CAM_Z - z);
    return { h, w: h * camera.aspect };
  };

  const texFrom = src => {
    const t = src instanceof HTMLCanvasElement ? new THREE.CanvasTexture(src) : new THREE.Texture(src);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.needsUpdate = true;
    return t;
  };
  const loadImage = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

  function radialTexture(stops, size = 128) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([o, col]) => grd.addColorStop(o, col));
    g.fillStyle = grd;
    g.fillRect(0, 0, size, size);
    return texFrom(c);
  }

  /* ───────────── pointer ───────────── */
  const pointer = {
    x: 0, y: 0,           // smoothed NDC
    tx: 0, ty: 0,         // target NDC
    lx: 0, ly: 0,         // last-frame NDC (for velocity)
    vx: 0, vy: 0,         // world velocity at z=0
    active: false,
  };
  const ray = { o: new THREE.Vector3(), d: new THREE.Vector3() };
  function onPointer(e) {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / innerHeight) * 2 - 1);
    pointer.active = true;
    sparkleTrail(e.clientX, e.clientY);
  }
  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('pointerdown', onPointer, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.active = false; });

  function mouseOnPlane(z, out) {
    const t = (z - ray.o.z) / ray.d.z;
    out.x = ray.o.x + ray.d.x * t;
    out.y = ray.o.y + ray.d.y * t;
    return out;
  }

  /* ───────────── background: stars ───────────── */
  const starCount = innerWidth < 700 ? 450 : 850;
  const starGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(starCount * 3), sSeed = new Float32Array(starCount), sSize = new Float32Array(starCount), sCol = new Float32Array(starCount * 3);
  const starPalette = [[1, 1, 1], [1, .93, .8], [1, .8, .9], [.9, .85, 1], [1, .86, .55]];
  for (let i = 0; i < starCount; i++) {
    sp[i * 3] = rand(-46, 46);
    sp[i * 3 + 1] = rand(-30, 30);
    sp[i * 3 + 2] = rand(-45, -10);
    sSeed[i] = Math.random();
    sSize[i] = Math.random() < .08 ? rand(2.2, 3.4) : rand(.7, 1.6);
    const c = Math.random() < .7 ? starPalette[0] : pick(starPalette);
    sCol.set(c, i * 3);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  starGeo.setAttribute('seed', new THREE.BufferAttribute(sSeed, 1));
  starGeo.setAttribute('size', new THREE.BufferAttribute(sSize, 1));
  starGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float seed; attribute float size; attribute vec3 color;
      uniform float uTime; uniform float uPR;
      varying float vA; varying vec3 vC;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = size * uPR * (90.0 / -mv.z) * 3.0;
        vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.6 + seed * 2.2) + seed * 40.0));
        vC = color;
      }`,
    fragmentShader: `
      varying float vA; varying vec3 vC;
      void main(){
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        float core = smoothstep(0.5, 0.0, d);
        float cross = max(smoothstep(0.08, 0.0, abs(p.x)) , smoothstep(0.08, 0.0, abs(p.y))) * smoothstep(0.5, 0.1, d) * 0.6;
        gl_FragColor = vec4(vC, (core * core + cross) * vA);
      }`,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ───────────── background: bokeh ───────────── */
  const bokehTex = radialTexture([[0, 'rgba(255,255,255,1)'], [.45, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]);
  const bokeh = [];
  const bokehColors = [0xff8ec4, 0xffd36e, 0xb48cff, 0xff7a8a, 0x8fd8ff];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({
      map: bokehTex, color: pick(bokehColors), transparent: true, opacity: rand(.08, .22),
      depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    const s = rand(2.5, 7);
    m.scale.set(s, s, 1);
    m.position.set(rand(-22, 22), rand(-12, 12), rand(-22, -12));
    m.userData = { p: rand(0, 6.28), sp: rand(.05, .18), base: m.position.clone() };
    scene.add(m);
    bokeh.push(m);
  }

  /* ───────────── portrait ───────────── */
  const portrait = new THREE.Group();
  const portraitTilt = new THREE.Group();
  portrait.add(portraitTilt);
  scene.add(portrait);
  let portraitMesh = null, portraitAspect = 1, portraitUniforms = null;
  const portraitState = { pop: 0, flip: 0, recede: 0, wiggle: 0 };

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture([[0, 'rgba(255,150,205,.9)'], [.35, 'rgba(255,120,190,.35)'], [1, 'rgba(255,120,190,0)']], 256),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .75,
  }));
  glow.position.z = -1.2;
  portrait.add(glow);

  async function buildPortrait() {
    const img = await loadImage(window.PORTRAITS.main);
    portraitAspect = img.width / img.height;

    // soft drop shadow, baked from the sticker's own silhouette
    const pad = 80, sw = img.width + pad * 2, sh = img.height + pad * 2;
    const sc = document.createElement('canvas');
    sc.width = sw; sc.height = sh;
    const sx = sc.getContext('2d');
    sx.shadowColor = 'rgba(10,2,25,.75)';
    sx.shadowBlur = 38;
    sx.shadowOffsetX = sw * 2;
    sx.drawImage(img, pad - sw * 2, pad);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: texFrom(sc), transparent: true, depthWrite: false, opacity: .9 })
    );
    shadow.userData.pad = pad;
    shadow.position.set(.12, -.32, -.35);
    portraitTilt.add(shadow);

    portraitUniforms = {
      map: { value: texFrom(img) },
      uMouse: { value: new THREE.Vector2() },
      uTime: { value: 0 },
    };
    portraitMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1, 24, 24),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: portraitUniforms,
        vertexShader: `
          uniform float uTime; uniform vec2 uMouse;
          varying vec2 vUv;
          void main(){
            vUv = uv;
            vec3 p = position;
            // a gentle paper-like curl
            p.z += sin(uv.y * 3.14159) * 0.025 + (uv.x - 0.5) * uMouse.x * 0.05;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `
          uniform sampler2D map; uniform vec2 uMouse; uniform float uTime;
          varying vec2 vUv;
          void main(){
            vec4 c = texture2D(map, vUv);
            if (c.a < 0.01) discard;
            float diag = (vUv.x + (1.0 - vUv.y)) * 0.5;
            float center = 0.5 + uMouse.x * 0.32 - uMouse.y * 0.18 + sin(uTime * 0.35) * 0.06;
            float band = smoothstep(0.16, 0.0, abs(diag - center));
            vec3 holo = 0.6 + 0.4 * cos(6.2831 * (diag * 1.6 + uTime * 0.04 + vec3(0.0, 0.33, 0.67)));
            c.rgb += band * 0.1 * holo;
            c.rgb += smoothstep(0.025, 0.0, abs(diag - center)) * 0.06;
            gl_FragColor = c;
          }`,
      })
    );
    portraitMesh.userData.isPortrait = true;
    portraitTilt.add(portraitMesh);
    layoutPortrait();
  }

  const layout = { pw: 4, ph: 5, py: 0 };
  function layoutPortrait() {
    const vis = visibleAt(0);
    const pxToWorld = vis.h / innerHeight;
    const title = $('.title'), open = $('.open-wrap');
    const titleBottom = title.offsetTop + title.offsetHeight;
    const btnTop = open.offsetTop;
    const gap = innerHeight * 0.035;
    const availPx = Math.max(btnTop - titleBottom - gap * 2, innerHeight * 0.3);
    const centerPx = (titleBottom + btnTop) / 2;

    let h = availPx * pxToWorld * 0.92;
    let w = h * portraitAspect;
    const maxW = vis.w * (innerWidth < 700 ? 0.8 : 0.5);
    if (w > maxW) { w = maxW; h = w / portraitAspect; }
    layout.pw = w; layout.ph = h;
    layout.py = -(centerPx - innerHeight / 2) * pxToWorld;

    if (portraitMesh) {
      portraitMesh.scale.set(w, h, 1);
      // the shadow canvas has `pad` px of room around the image, so grow it to match
      const shadow = portraitTilt.children[0];
      const { width: imgW, height: imgH } = portraitUniforms.map.value.image;
      const pad = shadow.userData.pad * 2;
      shadow.scale.set(w * (imgW + pad) / imgW, h * (imgH + pad) / imgH, 1);
    }
    glow.scale.set(Math.max(w, h) * 1.9, Math.max(w, h) * 1.9, 1);
  }

  /* ───────────── floating stickers ───────────── */
  const stickers = [];
  const planeGeo = new THREE.PlaneGeometry(1, 1);

  async function buildStickers() {
    const { catalogue, rasterize } = window.STICKERS;
    const small = innerWidth < 700;
    const canvases = await Promise.all(catalogue.map(c => rasterize(c.svg, small ? 360 : 512, c.label)));

    // expand to a flat list, then shuffle so kinds are mixed in depth
    const list = [];
    catalogue.forEach((c, i) => {
      const tex = texFrom(canvases[i]);
      const aspect = canvases[i].height / canvases[i].width;
      const n = small ? Math.max(1, Math.round(c.count * 0.7)) : c.count;
      for (let k = 0; k < n; k++) list.push({ def: c, tex, aspect });
    });
    list.sort(() => Math.random() - .5);

    list.forEach(({ def, tex, aspect }, i) => {
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: .02 });
      const mesh = new THREE.Mesh(planeGeo, mat);

      // depth layers: front ring, mid ring, far field
      const layer =
        def.kind === 'balloon' ? (Math.random() < .6 ? 'far' : 'mid') :
        def.kind === 'flower' ? (Math.random() < .65 ? 'far' : 'mid') :
        def.kind === 'makeup' || def.kind === 'logo' ? (Math.random() < .5 ? 'front' : 'mid') :
        (i % 3 === 0 ? 'front' : i % 3 === 1 ? 'mid' : 'far');
      let z, nx, ny;
      if (layer === 'front') { z = rand(1, 4.2); nx = (Math.random() < .5 ? -1 : 1) * rand(.5, .95); ny = rand(-.9, .9); }
      else if (layer === 'mid') { z = rand(-3, .8); nx = (Math.random() < .5 ? -1 : 1) * rand(.42, .98); ny = rand(-.95, .95); }
      else { z = rand(-10, -4); nx = rand(-1, 1); ny = rand(-1, 1); }

      const it = {
        mesh, def, layer, z, nx, ny, aspect,
        size: def.size * rand(.85, 1.15),
        rot: rand(-.3, .3),
        p: rand(0, Math.PI * 2),
        f1: rand(.25, .55), f2: rand(.2, .5),
        ax: rand(.15, .45), ay: rand(.2, .5),
        ox: 0, oy: 0, vx: 0, vy: 0,
        spin: 0, spinV: 0,
        rise: def.kind === 'balloon' ? rand(.25, .5) : 0,
        pop: 0,
      };
      mesh.userData.sticker = it;
      mesh.scale.setScalar(0.0001);
      scene.add(mesh);
      stickers.push(it);
    });
  }

  function stickerScale() {
    // keep stickers proportionate on narrow / short screens
    const vis = visibleAt(0);
    return clamp(Math.min(vis.w / 12.5, vis.h / 9.5), .7, 1.3);
  }

  const tmp = { x: 0, y: 0 };
  function updateStickers(t, dt) {
    const sScale = stickerScale();
    const K = 7, DAMP = 3.4, REPEL = 70, WIND = 1.5;
    for (const it of stickers) {
      const vis = visibleAt(it.z);

      if (it.rise) {
        it.ny += (it.rise * dt) / (vis.h / 2);
        if (it.ny > 1.3) {
          it.ny = -1.3;
          it.nx = it.layer === 'far' ? rand(-1, 1) : (Math.random() < .5 ? -1 : 1) * rand(.45, .98);
          it.ox = it.oy = it.vx = it.vy = 0;
        }
      }

      const hx = it.nx * vis.w * 0.5;
      const hy = it.ny * vis.h * 0.5;
      const fx = Math.sin(t * it.f1 + it.p) * it.ax;
      const fy = Math.cos(t * it.f2 + it.p * 1.3) * it.ay;
      const px = hx + fx + it.ox;
      const py = hy + fy + it.oy;

      // spring back home + cursor repulsion + cursor "wind"
      let ax = -K * it.ox - DAMP * it.vx;
      let ay = -K * it.oy - DAMP * it.vy;
      if (pointer.active) {
        mouseOnPlane(it.z, tmp);
        const dx = px - tmp.x, dy = py - tmp.y;
        const d = Math.hypot(dx, dy) || 1e-4;
        const R = 3.4 * (vis.h / 11);
        if (d < R) {
          const f = 1 - d / R;
          const s = REPEL * f * f;
          ax += (dx / d) * s + pointer.vx * WIND * f;
          ay += (dy / d) * s + pointer.vy * WIND * f;
          it.spinV += (dx * pointer.vy - dy * pointer.vx) * 0.04 * f;
        }
      }
      it.vx += ax * dt; it.vy += ay * dt;
      it.ox += it.vx * dt; it.oy += it.vy * dt;

      const spinA = -3 * it.spin - 1.6 * it.spinV;
      it.spinV += spinA * dt;
      it.spin += it.spinV * dt;

      const m = it.mesh;
      m.position.set(px, py, it.z);
      m.rotation.z = it.rot + Math.sin(t * it.f2 + it.p) * 0.14 + it.spin;
      m.rotation.y = clamp(it.vx * 0.09, -.7, .7) + Math.sin(t * .6 + it.p) * .28 + pointer.x * .25;
      m.rotation.x = clamp(-it.vy * 0.07, -.6, .6) + Math.cos(t * .5 + it.p) * .15 - pointer.y * .15;
      const s = it.size * sScale * it.pop * (1 + Math.sin(t * 1.3 + it.p) * 0.03);
      m.scale.set(s, s * it.aspect, 1);
    }
  }

  function burstStickers(power = 1) {
    for (const it of stickers) {
      const ang = Math.atan2(it.mesh.position.y + rand(-.5, .5), it.mesh.position.x + rand(-.5, .5));
      const p = rand(8, 15) * power;
      it.vx += Math.cos(ang) * p;
      it.vy += Math.sin(ang) * p;
      it.spinV += rand(-14, 14) * power;
    }
  }

  /* ───────────── confetti ───────────── */
  const CONF = innerWidth < 700 ? 160 : 280;
  const confetti = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(.12, .2),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false }),
    CONF
  );
  confetti.frustumCulled = false;
  const confColors = [0xff6fae, 0xffd36e, 0xb48cff, 0x6fe3b8, 0xff8a6b, 0x8fc8ff, 0xffffff];
  const cState = [];
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  for (let i = 0; i < CONF; i++) {
    confetti.setColorAt(i, col.setHex(pick(confColors)));
    cState.push({ alive: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, life: 0 });
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    confetti.setMatrixAt(i, dummy.matrix);
  }
  confetti.instanceColor.needsUpdate = true;
  scene.add(confetti);

  function confettiBurst(origin, spread = 1) {
    for (const c of cState) {
      c.alive = true;
      c.x = origin.x + rand(-.4, .4); c.y = origin.y; c.z = origin.z + rand(-.5, .5);
      const a = rand(-Math.PI * .38, Math.PI * .38) * spread;
      const v = rand(7, 15);
      c.vx = Math.sin(a) * v; c.vy = Math.cos(a) * v; c.vz = rand(-2, 2);
      c.rx = rand(0, 6); c.ry = rand(0, 6); c.rz = rand(0, 6);
      c.wx = rand(-9, 9); c.wy = rand(-9, 9); c.wz = rand(-6, 6);
      c.life = rand(3.2, 4.6);
      c.sc = rand(.7, 1.3);
    }
  }

  function updateConfetti(dt) {
    let any = false;
    for (let i = 0; i < CONF; i++) {
      const c = cState[i];
      if (!c.alive) continue;
      any = true;
      c.life -= dt;
      c.vy -= 9 * dt;
      c.vx *= 1 - 1.6 * dt; c.vy *= 1 - 1.1 * dt; c.vz *= 1 - 1.2 * dt;
      c.vy = Math.max(c.vy, -2.6);
      c.x += (c.vx + Math.sin(c.rz * 2) * .6) * dt; c.y += c.vy * dt; c.z += c.vz * dt;
      c.rx += c.wx * dt; c.ry += c.wy * dt; c.rz += c.wz * dt;
      if (c.life <= 0) c.alive = false;
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(c.rx, c.ry, c.rz);
      dummy.scale.setScalar(c.alive ? c.sc * Math.min(1, c.life * 1.5) : 0);
      dummy.updateMatrix();
      confetti.setMatrixAt(i, dummy.matrix);
    }
    if (any) confetti.instanceMatrix.needsUpdate = true;
  }

  /* ───────────── cursor sparkles (DOM) ───────────── */
  const sparkLayer = $('.sparkles');
  let lastSpark = 0;
  const sparkChars = ['✦', '✧', '•', '✦'];
  const sparkCols = ['#ffd36e', '#ff9ac6', '#ffffff', '#c9a8ff'];
  function sparkleTrail(x, y) {
    const now = performance.now();
    if (now - lastSpark < 38 || reduceMotion) return;
    lastSpark = now;
    if (sparkLayer.childElementCount > 40) return;
    const s = document.createElement('span');
    s.className = 'spark';
    s.textContent = pick(sparkChars);
    s.style.color = pick(sparkCols);
    s.style.fontSize = rand(8, 16) + 'px';
    s.style.setProperty('--x', x - 6 + 'px');
    s.style.setProperty('--y', y - 8 + 'px');
    s.style.setProperty('--dx', rand(-26, 26) + 'px');
    s.style.setProperty('--dy', rand(10, 40) + 'px');
    s.addEventListener('animationend', () => s.remove());
    sparkLayer.appendChild(s);
  }

  /* ───────────── clicking stickers / portrait ───────────── */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function hitTest(e) {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const targets = stickers.map(s => s.mesh);
    if (portraitMesh) targets.push(portraitMesh);
    const hits = raycaster.intersectObjects(targets, false);
    // ignore clicks on transparent corners of a plane
    for (const h of hits) {
      const tex = h.object.material.map || (h.object.userData.isPortrait && portraitUniforms.map.value);
      if (!tex || !h.uv || alphaAt(tex, h.uv) > .3) return h.object;
    }
    return null;
  }
  const alphaCache = new WeakMap();
  function alphaAt(tex, uv) {
    let entry = alphaCache.get(tex);
    if (!entry) {
      const src = tex.image, c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(src, 0, 0, 64, 64);
      entry = g.getImageData(0, 0, 64, 64).data;
      alphaCache.set(tex, entry);
    }
    const x = clamp(Math.floor(uv.x * 64), 0, 63), y = clamp(Math.floor((1 - uv.y) * 64), 0, 63);
    return entry[(y * 64 + x) * 4 + 3] / 255;
  }

  canvas.addEventListener('pointerdown', e => {
    if (mode !== 'home') return;
    const obj = hitTest(e);
    if (!obj) return;
    if (obj.userData.isPortrait) {
      portraitState.wiggle = 1;
      gsap.fromTo(portraitState, { flip: 0 }, { flip: Math.PI * 2, duration: 1.4, ease: 'power3.inOut' });
      confettiBurst({ x: 0, y: layout.py - layout.ph * .3, z: 2 }, 1.2);
      window.BirthdayMusic.shimmer();
    } else {
      const it = obj.userData.sticker;
      it.spinV += (Math.random() < .5 ? -1 : 1) * rand(18, 26);
      it.vy += rand(5, 9);
      gsap.fromTo(it, { pop: 1.35 }, { pop: 1, duration: .9, ease: 'elastic.out(1, .4)' });
      window.BirthdayMusic.pling();
    }
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    canvas.style.cursor = mode === 'home' && hitTest(e) ? 'pointer' : 'default';
  });

  /* ───────────── music controls ───────────── */
  const soundBtn = $('.sound'), hint = $('.sound-hint');
  function reflectSound() {
    const on = window.BirthdayMusic.playing;
    soundBtn.classList.toggle('is-playing', on);
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.setAttribute('aria-label', on ? 'Mute music' : 'Play music');
    if (on) hint.classList.add('is-hidden');
  }
  soundBtn.addEventListener('click', e => {
    e.stopPropagation();
    window.BirthdayMusic.toggle();
    reflectSound();
  });
  // first tap anywhere starts the music (browsers block autoplay)
  const firstTouch = e => {
    if (e.target.closest && e.target.closest('.sound')) return;
    window.BirthdayMusic.start();
    reflectSound();
    removeEventListener('pointerdown', firstTouch, true);
    removeEventListener('keydown', firstTouch, true);
  };
  addEventListener('pointerdown', firstTouch, true);
  addEventListener('keydown', firstTouch, true);

  /* ───────────── open → the birthday room ───────────── */
  const Room = window.BirthdayRoom;
  const openBtn = $('.open-btn'), flash = $('.flash');
  let mode = 'home', switching = false, roomBuild = null;
  Room.init(renderer);

  function flashTo(fn) {
    gsap.timeline()
      .to(flash, { autoAlpha: 1, duration: .45, ease: 'power2.in' })
      .add(fn)
      .to(flash, { autoAlpha: 0, duration: .8, ease: 'power2.out', delay: .12 });
  }

  async function enterRoom() {
    if (mode !== 'home' || switching) return;
    switching = true;
    window.BirthdayMusic.start();
    reflectSound();
    window.BirthdayMusic.shimmer();
    burstStickers(1);
    confettiBurst({ x: 0, y: -visibleAt(2).h / 2 - .5, z: 2 });
    gsap.to(portraitState, { recede: 1, duration: 1.1, ease: 'power3.inOut' });
    gsap.to('.title, .open-wrap', { opacity: 0, y: (i) => (i ? 20 : -20), duration: .5, ease: 'power2.in' });
    await Promise.all([roomBuild || (roomBuild = Room.build()), new Promise(r => setTimeout(r, 650))]);
    flashTo(() => {
      mode = 'room';
      Room.enter();
      switching = false;
    });
  }

  function exitRoom() {
    if (mode !== 'room' || switching) return;
    switching = true;
    flashTo(() => {
      Room.exit();
      mode = 'home';
      switching = false;
      gsap.to(portraitState, { recede: 0, duration: 1.1, ease: 'power3.out' });
      gsap.to('.title, .open-wrap', { opacity: 1, y: 0, duration: .7, ease: 'power3.out', delay: .2 });
      burstStickers(.5);
      openBtn.focus({ preventScroll: true });
    });
  }

  openBtn.addEventListener('click', enterRoom);
  $('.room-home').addEventListener('click', exitRoom);
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (window.BirthdayJourney && window.BirthdayJourney.active) { window.BirthdayJourney.skip(); return; }
    if (window.BirthdayDance && window.BirthdayDance.active) { window.BirthdayDance.skip(); return; }
    if (window.BirthdayCake && window.BirthdayCake.active) { window.BirthdayCake.skip(); return; }
    if (window.BirthdayQuiz && window.BirthdayQuiz.active) { window.BirthdayQuiz.skip(); return; }
    exitRoom();
  });

  /* ───────────── resize ───────────── */
  function onResize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
    starMat.uniforms.uPR.value = renderer.getPixelRatio();
    layoutPortrait();
    Room.resize();
  }
  addEventListener('resize', onResize);
  if (window.visualViewport) visualViewport.addEventListener('resize', onResize);

  /* ───────────── loop ───────────── */
  const clock = new THREE.Clock();
  let idleT = 0;
  function frame() {
    const dt = Math.min(clock.getDelta(), 1 / 30);
    const t = clock.elapsedTime;

    // idle drift so the scene breathes even without a mouse (e.g. on phones)
    idleT += dt;
    const idleX = Math.sin(idleT * .35) * .25, idleY = Math.cos(idleT * .28) * .15;
    const tx = pointer.active ? pointer.tx : idleX, ty = pointer.active ? pointer.ty : idleY;
    const k = 1 - Math.exp(-dt * 6);
    pointer.lx = pointer.x; pointer.ly = pointer.y;
    pointer.x += (tx - pointer.x) * k;
    pointer.y += (ty - pointer.y) * k;
    const v0 = visibleAt(0);
    pointer.vx = clamp(((pointer.x - pointer.lx) / dt) * v0.w * .5, -40, 40);
    pointer.vy = clamp(((pointer.y - pointer.ly) / dt) * v0.h * .5, -40, 40);

    if (mode === 'room') {
      Room.update(dt, t, pointer);
      Room.render();
      requestAnimationFrame(frame);
      return;
    }

    // camera parallax
    const par = reduceMotion ? .3 : 1;
    camera.position.x += (pointer.x * 1.3 * par - camera.position.x) * k * .5;
    camera.position.y += (pointer.y * .8 * par - camera.position.y) * k * .5;
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    // pointer ray (raw target, so repulsion feels immediate)
    ray.o.copy(camera.position);
    ray.d.set(pointer.tx, pointer.ty, .5).unproject(camera).sub(camera.position).normalize();

    // stars + bokeh
    starMat.uniforms.uTime.value = t;
    stars.rotation.z = t * .004;
    for (const b of bokeh) {
      const u = b.userData;
      b.position.x = u.base.x + Math.sin(t * u.sp + u.p) * 1.5;
      b.position.y = u.base.y + Math.cos(t * u.sp * .8 + u.p) * 1.2;
    }

    // portrait
    if (portraitMesh) {
      const ps = portraitState;
      ps.wiggle *= Math.exp(-dt * 2.2);
      portrait.position.set(0, layout.py + Math.sin(t * .9) * .08 + ps.recede * .6, -ps.recede * 7);
      const sc = ps.pop * (1 + Math.sin(t * 1.1) * .006);
      portrait.scale.set(sc, sc, 1);
      portraitTilt.rotation.y = pointer.x * .32 + ps.flip;
      portraitTilt.rotation.x = -pointer.y * .22;
      portraitTilt.rotation.z = Math.sin(t * .7) * .015 + Math.sin(t * 18) * .06 * ps.wiggle;
      portraitUniforms.uMouse.value.set(pointer.x, pointer.y);
      portraitUniforms.uTime.value = t;
      glow.material.opacity = (.55 + Math.sin(t * 1.4) * .12) * (1 - ps.recede * .5) * ps.pop;
    }

    updateStickers(t, dt);
    updateConfetti(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  /* ───────────── boot ───────────── */
  async function boot() {
    try { await document.fonts.ready; } catch (_) { /* fonts are optional */ }
    await Promise.all([buildPortrait(), buildStickers()]);
    layoutPortrait();
    requestAnimationFrame(frame);

    $('.loader').classList.add('is-done');
    setTimeout(() => { roomBuild = roomBuild || Room.build(); }, 2500);

    // intro choreography
    const tl = gsap.timeline({ delay: .25 });
    tl.from('.pill', { y: -40, opacity: 0, rotate: -12, duration: .9, ease: 'back.out(2)' })
      .from('.name .sticker-text', { y: 40, scale: .4, opacity: 0, stagger: .14, duration: 1.1, ease: 'elastic.out(1, .55)' }, '-=.55')
      .from('.date-tag', { y: 24, scale: .6, opacity: 0, rotate: -10, duration: .9, ease: 'back.out(2.2)' }, '-=.8')
      .to(portraitState, { pop: 1, duration: 1.4, ease: 'elastic.out(1, .6)' }, '-=1.0')
      .add(() => confettiBurst({ x: 0, y: -visibleAt(2).h / 2 - .5, z: 2 }, 1.3), '-=1.1')
      .to(stickers, { pop: 1, duration: 1.2, ease: 'elastic.out(1, .5)', stagger: { each: .03, from: 'random' } }, '-=1.2')
      .from('.open-wrap', { y: 40, opacity: 0, duration: .8, ease: 'back.out(2)' }, '-=1.1')
      .from('.sound, .sound-hint', { opacity: 0, scale: .6, duration: .6, ease: 'back.out(2)' }, '-=.8');
  }
  boot().catch(err => {
    console.error(err);
    $('.loader').classList.add('is-done');
  });
})();
