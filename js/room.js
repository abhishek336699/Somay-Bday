/* ──────────────────────────────────────────────────────────────────────────────
   The birthday room (shown after "open")
   A real 3D room: pastel striped wall, wooden floor, an organic balloon garland
   arch, foil-balloon letters "HAPPY BIRTHDAY SOMYA", a rose-gold fringe curtain,
   curling ribbons, fairy lights and a dressed party table. Guests (stickers from
   the "invite people" folder) fly in and dance between the table and the wall.
   The right-hand menu unlocks one step at a time.
   ────────────────────────────────────────────────────────────────────────────── */
window.BirthdayRoom = (function () {
  const THREE = window.THREE;
  const gsap = window.gsap;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const $ = s => document.querySelector(s);

  const TABLE = { w: 7.6, d: 1.6, h: 1.05, z: 2.8 };
  const TABLE_MIN = 7.6, TABLE_MAX = 12.4; // the table (and the wall behind it) grows on wide screens
  const FOV = 36;
  const FONT = 'Fredoka, ui-rounded, system-ui, sans-serif';

  let renderer, scene, camera;
  let built = false, introDone = false;
  const view = {
    contentW: TABLE.w + 1.6, effAspect: 1.5, lettersTop: 6, archTop: 7, archHalf: 5.4,
    target: new THREE.Vector3(0, 3, 1.6), camPos: new THREE.Vector3(0, 3, 14),
    dolly: 0, grow: 0,
  };
  const ptr = { x: 0, y: 0 };
  const dummy = new THREE.Object3D();

  /* ───────────── helpers ───────────── */
  function makeCanvas(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    return c;
  }
  function tex(canvas, repeat) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    return t;
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  const loadImage = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

  /* ───────────── lights ───────────── */
  function buildLights() {
    const Env = window.THREE_ADDONS && window.THREE_ADDONS.RoomEnvironment;
    if (Env) {
      const pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new Env(), 0.04).texture;
      scene.environmentIntensity = 0.55;
    }
    scene.add(new THREE.HemisphereLight(0xfff2f6, 0xd9a892, .85));

    const key = new THREE.DirectionalLight(0xfff1e2, 1.8);
    key.position.set(-4.5, 10, 12);
    key.target.position.set(0, 2.6, 0.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 9, bottom: -5, near: 2, far: 40 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    scene.add(key, key.target);

    const warm = new THREE.PointLight(0xffa8d0, 14, 16, 2);
    warm.position.set(3.5, 5.5, 5);
    scene.add(warm);
  }

  /* ───────────── wall, floor ───────────── */
  function buildRoom() {
    const wallC = makeCanvas(256, 256, (g, w, h) => {
      g.fillStyle = '#fbe1e7'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f7d5de'; g.fillRect(0, 0, w / 2, h);
      g.fillStyle = 'rgba(255,255,255,.7)';
      [[w * .75, h * .25], [w * .75, h * .75]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); });
    });
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(48, 24),
      new THREE.MeshStandardMaterial({ map: tex(wallC, [36, 18]), roughness: .95 })
    );
    wall.position.set(0, 12, 0);
    wall.receiveShadow = true;
    scene.add(wall);

    const floorC = makeCanvas(512, 512, (g, w, h) => {
      const rows = 8, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        let x = -rand(0, 220);
        while (x < w) {
          const len = rand(170, 320), tone = rand(-16, 16);
          g.fillStyle = `rgb(${206 + tone},${156 + tone},${114 + tone})`;
          g.fillRect(x, r * rh, len, rh);
          g.strokeStyle = 'rgba(90,50,20,.09)';
          g.lineWidth = 1.2;
          for (let k = 0; k < 6; k++) {
            const y = r * rh + rand(4, rh - 4);
            g.beginPath();
            g.moveTo(x, y);
            g.bezierCurveTo(x + len * .3, y + rand(-3, 3), x + len * .6, y + rand(-3, 3), x + len, y + rand(-2, 2));
            g.stroke();
          }
          g.fillStyle = 'rgba(70,35,12,.35)';
          g.fillRect(x, r * rh, 2, rh);
          x += len;
        }
        g.fillStyle = 'rgba(70,35,12,.4)';
        g.fillRect(0, r * rh, w, 2);
      }
    });
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(48, 34),
      new THREE.MeshStandardMaterial({ map: tex(floorC, [8, 6]), roughness: .55 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 17);
    floor.receiveShadow = true;
    scene.add(floor);

    const base = new THREE.Mesh(new THREE.BoxGeometry(48, .34, .08), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .6 }));
    base.position.set(0, .17, .04);
    base.receiveShadow = true;
    scene.add(base);
  }

  /* ───────────── balloon garland arch ───────────── */
  const garland = { items: [], meshes: [], curve: null };
  function buildGarland() {
    const glossy = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .26, clearcoat: 1, clearcoatRoughness: .1 });
    const chrome = c => new THREE.MeshStandardMaterial({ color: c, metalness: .85, roughness: .16, emissive: c, emissiveIntensity: .18 });
    const mats = [glossy('#ffb3cf'), glossy('#ffffff'), glossy('#f38ab4'), chrome('#f4cf7e'), chrome('#f6c0ae'), glossy('#dcc7ff')];
    const weights = [3, 2.2, 2, 1.3, 1.3, 1.1];
    const total = weights.reduce((a, b) => a + b, 0);
    const N = 280;
    const counts = mats.map(() => 0);
    for (let i = 0; i < N; i++) {
      let r = Math.random() * total, m = 0;
      while ((r -= weights[m]) > 0) m++;
      const big = Math.random() < .62;
      garland.items.push({
        u: Math.random(), n: rand(-.55, .55) * (big ? 1 : 1.25), z: rand(.35, 1.15),
        r: big ? rand(.27, .46) : rand(.13, .23), m, idx: counts[m]++, ph: rand(0, 6.28), tilt: rand(-.3, .3),
        base: new THREE.Vector3(),
      });
    }
    const geo = new THREE.SphereGeometry(1, 28, 20);
    garland.meshes = mats.map((mat, i) => {
      const im = new THREE.InstancedMesh(geo, mat, Math.max(1, counts[i]));
      im.castShadow = true;
      im.receiveShadow = true;
      scene.add(im);
      return im;
    });
  }
  function archCurve(A, H, z = 0.7) {
    const pts = [[-A, -.2], [-A - .12, H * .38], [-A + .05, H * .72], [-A * .8, H * .93], [-A * .42, H], [0, H * 1.015],
      [A * .42, H], [A * .8, H * .93], [A - .05, H * .72], [A + .12, H * .38], [A, -.2]];
    return new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, z)));
  }
  function layoutGarland() {
    garland.curve = archCurve(view.archHalf, view.archTop);
    const p = new THREE.Vector3(), tg = new THREE.Vector3();
    for (const it of garland.items) {
      garland.curve.getPointAt(it.u, p);
      garland.curve.getTangentAt(it.u, tg);
      it.base.set(p.x - tg.y * it.n, p.y + tg.x * it.n, it.z);
    }
  }
  function updateGarland(t) {
    for (const it of garland.items) {
      const delay = (1 - Math.abs(it.u - .5) * 2) * .55;
      const g = clamp((view.grow - delay) / .45, 0, 1);
      const s = g === 0 ? 0.0001 : it.r * (1 + 0.35 * Math.sin(g * Math.PI)) * Math.min(1, g * 1.4);
      dummy.position.set(it.base.x, it.base.y + Math.sin(t * .7 + it.ph) * .025, it.base.z);
      dummy.rotation.set(0, 0, it.tilt + Math.sin(t * .5 + it.ph) * .04);
      dummy.scale.set(s, s * 1.1, s);
      dummy.updateMatrix();
      garland.meshes[it.m].setMatrixAt(it.idx, dummy.matrix);
    }
    garland.meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; });
  }

  /* ───────────── fairy lights along the arch ───────────── */
  const fairy = { bulbs: [], glows: [], line: null };
  function buildFairy() {
    const glowTex = tex(makeCanvas(64, 64, (g, w) => {
      const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(.3, 'rgba(255,220,150,.45)'); r.addColorStop(1, 'rgba(255,220,150,0)');
      g.fillStyle = r; g.fillRect(0, 0, w, w);
    }));
    const bulbGeo = new THREE.SphereGeometry(.045, 10, 8);
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff1c4', toneMapped: false });
    for (let i = 0; i < 52; i++) {
      const b = new THREE.Mesh(bulbGeo, bulbMat);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      s.scale.set(.5, .5, 1);
      scene.add(b, s);
      fairy.bulbs.push(b);
      fairy.glows.push({ s, ph: rand(0, 6.28) });
    }
    fairy.line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#b08a4a' }));
    scene.add(fairy.line);
  }
  function layoutFairy() {
    const c = archCurve(view.archHalf - .62, view.archTop - .62, 1.25);
    const pts = [];
    fairy.bulbs.forEach((b, i) => {
      const u = .04 + (i / (fairy.bulbs.length - 1)) * .92;
      const p = c.getPointAt(u);
      p.y -= Math.abs(Math.sin(u * Math.PI * 9)) * .16; // little swags between bulbs
      b.position.copy(p);
      fairy.glows[i].s.position.copy(p);
    });
    for (let i = 0; i <= 200; i++) {
      const u = .04 + (i / 200) * .92;
      const p = c.getPointAt(u);
      p.y -= Math.abs(Math.sin(u * Math.PI * 9)) * .16;
      pts.push(p);
    }
    fairy.line.geometry.dispose();
    fairy.line.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  }

  /* ───────────── fringe curtain ───────────── */
  const fringe = { meshes: [], items: [], H: 3.9 };
  function buildFringe() {
    const H = fringe.H, N = 150;
    const geo = new THREE.PlaneGeometry(.07, H, 1, 6);
    geo.translate(0, -H / 2, 0);
    const mats = [
      new THREE.MeshStandardMaterial({ color: '#ffd3c6', metalness: .75, roughness: .14, emissive: '#f7b9a8', emissiveIntensity: .28, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: '#ffe1a0', metalness: .75, roughness: .14, emissive: '#f3cf86', emissiveIntensity: .28, side: THREE.DoubleSide }),
    ];
    const counts = [0, 0];
    for (let i = 0; i < N; i++) {
      const m = i % 3 === 0 ? 1 : 0;
      fringe.items.push({ f: i / (N - 1) - .5, m, idx: counts[m]++, ph: rand(0, 6.28), z: .14 + rand(0, .05), len: rand(.94, 1) });
    }
    fringe.meshes = mats.map((mat, i) => {
      const im = new THREE.InstancedMesh(geo, mat, counts[i]);
      im.receiveShadow = true;
      scene.add(im);
      return im;
    });
    // a little rod on top
    fringe.rod = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 10), new THREE.MeshStandardMaterial({ color: '#e6c27a', metalness: 1, roughness: .25 }));
    fringe.rod.rotation.z = Math.PI / 2;
    scene.add(fringe.rod);
  }
  function updateFringe(t) {
    const W = Math.min(view.archHalf * 2 - 1.8, Math.max(9.4, TABLE.w + 1.8));
    fringe.rod.scale.y = W + .3;
    fringe.rod.position.set(0, fringe.H + .02, .16);
    for (const it of fringe.items) {
      dummy.position.set(it.f * W, fringe.H, it.z);
      dummy.rotation.set(0, Math.sin(t * 1.4 + it.ph) * .8, Math.sin(t * .8 + it.f * 6) * .012);
      dummy.scale.set(1, it.len * view.grow, 1);
      dummy.updateMatrix();
      fringe.meshes[it.m].setMatrixAt(it.idx, dummy.matrix);
    }
    fringe.meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; });
  }

  /* ───────────── curling ribbons hanging from the arch ───────────── */
  const ribbons = [];
  function ribbonGeometry(L, turns, R, w) {
    const segs = 140, pos = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const s = i / segs, a = s * turns * Math.PI * 2, r = R * (0.6 + s * 0.6);
      const x = Math.cos(a) * r, z = Math.sin(a) * r, y = -s * L;
      pos.push(x, y + w / 2, z, x, y - w / 2, z);
      if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  function buildRibbons() {
    const cols = ['#f3cf86', '#ff8fbf', '#ffffff', '#e8aa98', '#c9a8ff'];
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(
        ribbonGeometry(rand(1.1, 2), rand(5, 8), .07, .05),
        new THREE.MeshStandardMaterial({ color: cols[i % cols.length], metalness: .65, roughness: .28, side: THREE.DoubleSide })
      );
      mesh.castShadow = true;
      scene.add(mesh);
      const side = i % 2 ? 1 : 0;
      const k = Math.floor(i / 2) / 6;
      ribbons.push({ mesh, u: side ? .74 + k * .2 : .06 + k * .2, ph: rand(0, 6.28) });
    }
  }
  function updateRibbons(t) {
    if (!garland.curve) return;
    const p = new THREE.Vector3();
    for (const r of ribbons) {
      garland.curve.getPointAt(r.u, p);
      r.mesh.position.set(p.x, p.y - .3, 1.15);
      r.mesh.rotation.set(0, t * .35 + r.ph, Math.sin(t * 1.1 + r.ph) * .06);
      r.mesh.scale.setScalar(clamp((view.grow - .5) * 2, 0.0001, 1));
    }
  }

  /* ───────────── foil balloon letters ───────────── */
  const letters = [];
  const PAL = {
    gold: { edge: '#b8892e', stops: ['#fff7d6', '#f3c95f', '#c8922f', '#ffe7a6'] },
    pink: { edge: '#c23a78', stops: ['#ffe3f0', '#ff8cc0', '#de4c8c', '#ffc4de'] },
  };
  function letterTexture(ch, pal) {
    const fs = 250, H = 330;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = `700 ${fs}px ${FONT}`;
    const tw = probe.measureText(ch).width;
    const W = Math.ceil(tw + 70);
    const c = makeCanvas(W, H, g => {
      g.font = `700 ${fs}px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      const cx = W / 2, by = 268;
      g.lineJoin = 'round';
      g.lineWidth = 34; g.strokeStyle = pal.edge; g.strokeText(ch, cx, by);
      const grad = g.createLinearGradient(0, 40, 0, 300);
      pal.stops.forEach((s, i) => grad.addColorStop(i / (pal.stops.length - 1), s));
      g.lineWidth = 22; g.strokeStyle = grad; g.strokeText(ch, cx, by);
      g.fillStyle = grad; g.fillText(ch, cx, by);
      g.save();
      g.globalCompositeOperation = 'source-atop';
      const sh = g.createRadialGradient(cx - tw * .22, 92, 4, cx - tw * .22, 92, 120);
      sh.addColorStop(0, 'rgba(255,255,255,.85)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sh; g.fillRect(0, 0, W, H);
      const band = g.createLinearGradient(0, 0, W, H);
      band.addColorStop(.48, 'rgba(255,255,255,0)'); band.addColorStop(.56, 'rgba(255,255,255,.35)'); band.addColorStop(.64, 'rgba(255,255,255,0)');
      g.fillStyle = band; g.fillRect(0, 0, W, H);
      g.restore();
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.5)'; g.strokeText(ch, cx, by);
    });
    return { map: tex(c), aspect: W / H };
  }
  function buildLetters() {
    const words = [['HAPPY', 'gold'], ['BIRTHDAY', 'gold'], ['SOMYA', 'pink']];
    const cache = {};
    words.forEach(([word, pal], wi) => {
      [...word].forEach((ch, ci) => {
        const key = ch + pal;
        if (!cache[key]) cache[key] = letterTexture(ch, PAL[pal]);
        const { map, aspect } = cache[key];
        const mat = new THREE.MeshStandardMaterial({
          map, alphaTest: .5, metalness: .35, roughness: .3, side: THREE.DoubleSide,
          emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .32,
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(aspect, 1), mat);
        mesh.castShadow = true;
        scene.add(mesh);
        letters.push({ mesh, word: wi, ch, aspect, ph: rand(0, 6.28), drop: 1, home: new THREE.Vector3(), size: 1 });
      });
    });
  }
  function layoutLetters() {
    const narrow = view.effAspect < 1.05;
    const lines = narrow ? [[0], [1], [2]] : [[0, 1], [2]];
    const maxW = view.contentW * .92;
    const gap = -.04, space = .42;
    const lineUnits = line => {
      let u = 0;
      line.forEach((wi, k) => {
        const ls = letters.filter(l => l.word === wi);
        u += ls.reduce((a, l) => a + l.aspect, 0) + gap * (ls.length - 1) + (k ? space : 0);
      });
      return u;
    };
    const LH = Math.min(1.05, maxW / Math.max(...lines.map(lineUnits)));
    const nameScale = Math.min(1.18, maxW / (lineUnits([2]) * LH));
    let y = 3.05;
    for (let li = lines.length - 1; li >= 0; li--) {
      const line = lines[li];
      const isName = line.includes(2);
      const h = LH * (isName ? nameScale : 1);
      const width = lineUnits(line) * h;
      let x = -width / 2;
      y += h / 2;
      line.forEach((wi, k) => {
        if (k) x += space * h;
        letters.filter(l => l.word === wi).forEach((l, i, arr) => {
          l.size = h;
          l.home.set(x + l.aspect * h / 2, y, .5 + (i % 2) * .05);
          x += l.aspect * h + (i < arr.length - 1 ? gap * h : 0);
        });
      });
      y += h / 2 + LH * .1;
    }
    view.lettersTop = y;
  }
  function updateLetters(t) {
    letters.forEach((l, i) => {
      const drop = l.drop;
      l.mesh.position.set(l.home.x, l.home.y + drop * 6 + Math.sin(t * 1.2 + l.ph) * .04, l.home.z);
      l.mesh.rotation.set(0, Math.sin(t * .9 + i * .55) * .2, Math.sin(t * .7 + l.ph) * .04);
      l.mesh.scale.set(l.size, l.size, 1);
    });
  }

  /* ───────────── table ───────────── */
  function pleated(width, height, depth = .022, period = .16) {
    const geo = new THREE.PlaneGeometry(width, height, Math.round(width * 50), 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) * Math.PI * 2) / period) * depth);
    geo.computeVertexNormals();
    return geo;
  }
  function bow(mat) {
    const g = new THREE.Group();
    const loop = new THREE.SphereGeometry(1, 16, 12);
    [-1, 1].forEach(s => {
      const m = new THREE.Mesh(loop, mat);
      m.scale.set(.17, .1, .05);
      m.position.set(s * .15, .02, 0);
      m.rotation.z = s * .35;
      g.add(m);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(.06, .32, .015), mat);
      tail.position.set(s * .07, -.17, 0);
      tail.rotation.z = s * .3;
      g.add(tail);
    });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), mat);
    g.add(knot);
    g.traverse(o => { o.castShadow = true; });
    return g;
  }
  function giftBox(w, h, d, color, ribbon) {
    const g = new THREE.Group();
    const boxMat = new THREE.MeshStandardMaterial({ color, roughness: .55 });
    const ribMat = new THREE.MeshStandardMaterial({ color: ribbon, metalness: .6, roughness: .3 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
    box.position.y = h / 2;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(w * 1.06, h * .18, d * 1.06), boxMat);
    lid.position.y = h + h * .05;
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w * .16, h * 1.2, d * 1.08), ribMat);
    r1.position.y = h * .6;
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.08, h * 1.2, d * .16), ribMat);
    r2.position.y = h * .6;
    const b = bow(ribMat);
    b.scale.setScalar(w * 1.6);
    b.position.y = h * 1.22;
    b.rotation.x = -.5;
    g.add(box, lid, r1, r2, b);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  }
  let tableGroup = null;
  function buildTable() {
    if (tableGroup) {
      scene.remove(tableGroup);
      tableGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    const g = tableGroup = new THREE.Group();
    const cloth = new THREE.MeshStandardMaterial({ color: '#fffaf6', roughness: .85 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(TABLE.w + .14, .08, TABLE.d + .14), cloth);
    top.position.set(0, TABLE.h - .04, TABLE.z);
    top.castShadow = top.receiveShadow = true;
    g.add(top);

    const skirtMat = new THREE.MeshStandardMaterial({ color: '#f6a8c7', roughness: .8, side: THREE.DoubleSide });
    const sh = TABLE.h - .02;
    const front = new THREE.Mesh(pleated(TABLE.w + .14, sh), skirtMat);
    front.position.set(0, sh / 2, TABLE.z + TABLE.d / 2 + .08);
    const left = new THREE.Mesh(pleated(TABLE.d + .14, sh), skirtMat);
    left.rotation.y = -Math.PI / 2;
    left.position.set(-TABLE.w / 2 - .08, sh / 2, TABLE.z);
    const right = left.clone();
    right.rotation.y = Math.PI / 2;
    right.position.x = TABLE.w / 2 + .08;
    [front, left, right].forEach(m => { m.castShadow = m.receiveShadow = true; g.add(m); });

    const goldMat = new THREE.MeshStandardMaterial({ color: '#e9c271', metalness: 1, roughness: .25 });
    const trim = new THREE.Mesh(new THREE.BoxGeometry(TABLE.w + .2, .07, .03), goldMat);
    trim.position.set(0, TABLE.h - .07, TABLE.z + TABLE.d / 2 + .11);
    g.add(trim);

    // satin ribbon swags along the front, with bows
    const satin = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .35, sheen: 1, sheenColor: new THREE.Color('#ffc2dc'), sheenRoughness: .4 });
    const fz = TABLE.z + TABLE.d / 2 + .14;
    const xs = [-TABLE.w / 2 + .1, -TABLE.w / 4, 0, TABLE.w / 4, TABLE.w / 2 - .1];
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1];
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(a, TABLE.h - .1, fz), new THREE.Vector3((a + b) / 2, TABLE.h - .5, fz + .04), new THREE.Vector3(b, TABLE.h - .1, fz),
      ]);
      const swag = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .035, 8), satin);
      swag.castShadow = true;
      g.add(swag);
    }
    xs.forEach(x => {
      const b = bow(satin);
      b.position.set(x, TABLE.h - .1, fz + .03);
      g.add(b);
    });

    // gifts on the right end (the centre stays free for the cake later)
    const g1 = giftBox(.55, .45, .5, '#c9a8ff', '#f3cf86');
    g1.position.set(TABLE.w / 2 - .55, TABLE.h, TABLE.z + .25);
    g1.rotation.y = .3;
    const g2 = giftBox(.38, .32, .38, '#ff9cc6', '#ffffff');
    g2.position.set(TABLE.w / 2 - 1.15, TABLE.h, TABLE.z + .45);
    g2.rotation.y = -.4;
    g.add(g1, g2);

    // confetti scattered on the cloth
    const conf = new THREE.InstancedMesh(new THREE.CircleGeometry(.035, 10), new THREE.MeshStandardMaterial({ roughness: .4, metalness: .3 }), 160);
    const cols = ['#ff6fae', '#ffd36e', '#b48cff', '#6fe3b8', '#ffffff', '#ff8a6b'].map(c => new THREE.Color(c));
    for (let i = 0; i < 160; i++) {
      dummy.position.set(rand(-TABLE.w / 2 + .1, TABLE.w / 2 - .1), TABLE.h + .002, TABLE.z + rand(-TABLE.d / 2 + .1, TABLE.d / 2 - .05));
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.setScalar(rand(.6, 1.3));
      dummy.updateMatrix();
      conf.setMatrixAt(i, dummy.matrix);
      conf.setColorAt(i, pick(cols));
    }
    conf.receiveShadow = true;
    g.add(conf);

    scene.add(g);
  }

  /* ───────────── people ───────────── */
  const people = [];
  let somya = null;
  const ORDER = ['nani', 'mumma', 'papa', 'bubu', 'sejal', 'mamaji', 'mamiji', 'bademama', 'badimami', 'mausi', 'mausa', 'shibu', 'noddy', 'babu', 'bhaiya'];
  const MANY = (window.PEOPLE || []).length > 11; // a big family stands in three rows

  function tagTexture(text, opts = {}) {
    const fs = 46;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = `600 ${fs}px ${FONT}`;
    const w = Math.ceil(probe.measureText(text).width + fs * 1.4), h = Math.round(fs * 1.7);
    const c = makeCanvas(w + 12, h + 12, g => {
      g.shadowColor = 'rgba(40,10,50,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 2;
      if (opts.bg2) {
        const gr = g.createLinearGradient(0, 0, w, 0);
        gr.addColorStop(0, opts.bg); gr.addColorStop(1, opts.bg2);
        g.fillStyle = gr;
      } else g.fillStyle = opts.bg || '#ffffff';
      roundRect(g, 6, 4, w, h, h / 2); g.fill();
      g.shadowColor = 'transparent';
      g.font = `600 ${fs}px ${FONT}`;
      g.fillStyle = opts.color || '#5a2470';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, 6 + w / 2, 4 + h / 2 + 2);
    });
    return { map: tex(c), aspect: c.width / c.height };
  }
  function crownTexture() {
    return tex(makeCanvas(256, 170, g => {
      const gr = g.createLinearGradient(0, 20, 0, 160);
      gr.addColorStop(0, '#fff3b8'); gr.addColorStop(.5, '#f2c14e'); gr.addColorStop(1, '#c58a1c');
      g.fillStyle = gr; g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(24, 150); g.lineTo(14, 52); g.lineTo(72, 100); g.lineTo(128, 22); g.lineTo(184, 100); g.lineTo(242, 52); g.lineTo(232, 150);
      g.closePath(); g.stroke(); g.fill();
      [[14, 52], [128, 22], [242, 52]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(x, y, 9, 0, 7); g.fillStyle = '#ff6fae'; g.fill(); });
      [[70, 128, '#8fd8ff'], [128, 124, '#ff6fae'], [186, 128, '#b48cff']].forEach(([x, y, c]) => { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fillStyle = c; g.fill(); });
    }));
  }

  async function buildPeople() {
    const list = window.PEOPLE || [];
    for (const p of list) {
      const img = await loadImage(p.src);
      const map = new THREE.Texture(img);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      map.needsUpdate = true;
      const isSomya = p.id === 'somya';
      const H = isSomya ? 1.62 : MANY ? 1.13 : 1.38; // a big family: 10% smaller, with room between
      const aspect = img.width / img.height;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(aspect * H, H),
        new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: .08, toneMapped: false })
      );
      mesh.castShadow = true;
      const group = new THREE.Group();
      const inner = new THREE.Group();
      inner.add(mesh);
      group.add(inner);

      const tag = tagTexture(isSomya ? 'Somya · birthday girl' : p.name, isSomya ? { bg: '#ff6fae', bg2: '#ffb347', color: '#ffffff' } : {});
      const tagSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tag.map, transparent: true, toneMapped: false, depthWrite: false }));
      const th = isSomya ? .24 : .2;
      tagSprite.scale.set(th * tag.aspect, th, 1);
      tagSprite.position.set(0, H / 2 + (isSomya ? .42 : .16), .05);
      tagSprite.renderOrder = 5;
      inner.add(tagSprite);

      if (isSomya) {
        const crown = new THREE.Mesh(new THREE.PlaneGeometry(.56, .37), new THREE.MeshBasicMaterial({ map: crownTexture(), transparent: true, alphaTest: .1, toneMapped: false }));
        crown.position.set(-.04, H / 2 - .02, .03);
        crown.rotation.z = .14;
        crown.castShadow = true;
        inner.add(crown);
      }

      const person = {
        id: p.id, name: p.name, group, inner, mesh, H, isSomya,
        slot: new THREE.Vector3(), state: isSomya ? 'here' : 'waiting',
        p: 0, dance: isSomya ? .6 : 0, ph: 0, hop: 0, squash: 0,
        from: new THREE.Vector3(), ctrl: new THREE.Vector3(), spin: 0,
      };
      group.visible = isSomya;
      mesh.userData.person = person;
      scene.add(group);
      people.push(person);
      if (isSomya) somya = person;
    }
    layoutPeople();
  }
  function guests() {
    return ORDER.map(id => people.find(p => p.id === id)).filter(Boolean)
      .concat(people.filter(p => !p.isSomya && !ORDER.includes(p.id)));
  }
  function layoutPeople() {
    const backEdge = TABLE.z - TABLE.d / 2;
    if (somya) somya.slot.set(-TABLE.w / 2 + .85, TABLE.h + somya.H / 2 - .26, backEdge - .3);
    const gs = guests();
    const x0 = -TABLE.w / 2 + 2.05, x1 = TABLE.w / 2 - .5;
    const rows = MANY ? 3 : 2;
    gs.forEach((p, i) => {
      const x = gs.length > 1 ? x0 + (i / (gs.length - 1)) * (x1 - x0) : 0;
      const r = rows - 1 - (i % rows); // 0 = front … rows-1 = back
      const k = r / (rows - 1);
      p.slot.set(x, TABLE.h + p.H / 2 - .24 + k * (MANY ? .78 : .38), backEdge - .42 - k * .58); // back rows stand higher, like bleachers
      p.ph = x * .9;
    });
    if (somya) somya.ph = somya.slot.x * .9;
  }
  const bez = (a, b, c, t, out) => out.set(
    (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
    (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
    (1 - t) * (1 - t) * a.z + 2 * (1 - t) * t * b.z + t * t * c.z
  );
  function updatePeople(t) {
    for (const p of people) {
      if (!p.group.visible) continue;
      if (p.state === 'coming') {
        bez(p.from, p.ctrl, p.slot, p.p, p.group.position);
        p.inner.rotation.set(0, 0, (1 - p.p) * p.spin);
        p.group.scale.setScalar(.55 + .45 * p.p);
        continue;
      }
      const d = p.dance;
      const beat = t * 3.1 + p.ph;
      const bob = Math.abs(Math.sin(beat)) * .12 * d + p.hop;
      p.group.position.set(p.slot.x + Math.sin(beat * .5) * .05 * d, p.slot.y + bob, p.slot.z);
      p.group.scale.setScalar(1);
      p.inner.rotation.set(0, Math.sin(t * 1.55 + p.ph) * .2 * d, Math.sin(beat) * .075 * d);
      const sq = p.squash;
      p.inner.scale.set(1 + sq * .14, 1 - sq * .14, 1);
    }
  }

  /* ───────────── speech bubbles + sparkle puffs ───────────── */
  const PHRASES = ['yay!', 'haha!', 'woohoo!', '🎉', 'happy bday!', 'hehe', '♥', 'party time!', '😄', 'Somya!'];
  const bubbleCache = {};
  function bubbleTexture(text) {
    if (bubbleCache[text]) return bubbleCache[text];
    const fs = 54;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = `600 ${fs}px ${FONT}`;
    const w = Math.ceil(probe.measureText(text).width + fs * 1.2), h = Math.round(fs * 1.75);
    const c = makeCanvas(w + 20, h + 40, g => {
      g.shadowColor = 'rgba(40,10,50,.28)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
      g.fillStyle = '#fff';
      roundRect(g, 10, 6, w, h, h / 2.2); g.fill();
      g.beginPath(); g.moveTo(10 + w * .3, 6 + h - 2); g.lineTo(10 + w * .22, 6 + h + 26); g.lineTo(10 + w * .45, 6 + h - 2); g.fill();
      g.shadowColor = 'transparent';
      g.font = `600 ${fs}px ${FONT}`;
      g.fillStyle = '#e2457f'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, 10 + w / 2, 6 + h / 2 + 2);
    });
    return (bubbleCache[text] = { map: tex(c), aspect: c.width / c.height });
  }
  const floaters = [];
  function bubble(person, text = pick(PHRASES)) {
    const b = bubbleTexture(text);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: b.map, transparent: true, depthWrite: false, toneMapped: false }));
    const h = .34;
    s.renderOrder = 10;
    const pos = person.group.position.clone().add(new THREE.Vector3(rand(.25, .45) * (Math.random() < .5 ? -1 : 1), person.H / 2 + .5, .25));
    s.position.copy(pos);
    scene.add(s);
    floaters.push({ s, life: 0, max: 1.9, w: h * b.aspect, h, vy: .25 });
  }
  let starTex = null;
  function puff(pos) {
    if (!starTex) {
      starTex = tex(makeCanvas(64, 64, g => {
        g.fillStyle = '#fff';
        g.beginPath();
        g.moveTo(32, 2); g.quadraticCurveTo(36, 28, 62, 32); g.quadraticCurveTo(36, 36, 32, 62); g.quadraticCurveTo(28, 36, 2, 32); g.quadraticCurveTo(28, 28, 32, 2);
        g.fill();
      }));
    }
    const cols = ['#ffd36e', '#ff8fbf', '#ffffff', '#c9a8ff'];
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, color: pick(cols), transparent: true, depthWrite: false, toneMapped: false }));
      s.position.copy(pos);
      s.renderOrder = 9;
      scene.add(s);
      const a = (i / 12) * Math.PI * 2;
      floaters.push({ s, life: 0, max: .9, w: .16, h: .16, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6 + .6, star: true });
    }
  }
  function updateFloaters(dt) {
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life += dt;
      const k = f.life / f.max;
      if (k >= 1) { scene.remove(f.s); f.s.material.dispose(); floaters.splice(i, 1); continue; }
      if (f.star) {
        f.s.position.x += f.vx * dt; f.s.position.y += f.vy * dt;
        f.vx *= .94; f.vy = f.vy * .94 - dt;
        const sc = f.w * (1 - k);
        f.s.scale.set(sc, sc, 1);
        f.s.material.opacity = 1 - k;
      } else {
        f.s.position.y += f.vy * dt;
        const pop = Math.min(1, f.life * 6);
        const sc = pop < 1 ? pop * 1.15 : 1;
        f.s.scale.set(f.w * sc, f.h * sc, 1);
        f.s.material.opacity = k > .75 ? (1 - k) / .25 : 1;
      }
    }
  }

  /* ───────────── invite: guests fly in ───────────── */
  let bubbleTimer = 0, partyOn = false;
  function invite(onDone) {
    const gs = guests();
    const gap = gs.length > 10 ? .42 : .6; // seconds between arrivals
    const dirs = ['left', 'right', 'top'];
    gs.forEach((p, i) => {
      const dir = dirs[i % 3];
      const s = p.slot;
      if (dir === 'left') p.from.set(-14, s.y + rand(1, 3), s.z + 2.5);
      else if (dir === 'right') p.from.set(14, s.y + rand(1, 3), s.z + 2.5);
      else p.from.set(s.x + rand(-2.5, 2.5), 12, s.z + 2);
      p.ctrl.set((p.from.x + s.x) / 2, Math.max(p.from.y, s.y) + 2.4, s.z + 3);
      p.spin = (dir === 'left' ? -1 : 1) * Math.PI * 2;
      p.p = 0;
      gsap.to(p, {
        p: 1, duration: 1.8, delay: .25 + i * gap, ease: 'power2.inOut',
        onStart: () => { p.state = 'coming'; p.group.visible = true; },
        onComplete: () => land(p),
      });
    });
    const total = .25 + (gs.length - 1) * gap + 1.8 + .9;
    setTimeout(() => {
      partyOn = true;
      // a happy little wave through the whole group
      people.forEach((p, i) => setTimeout(() => { hop(p); if (i % 2 === 0) bubble(p); }, i * 120));
      onDone && onDone();
    }, total * 1000);
  }
  function land(p) {
    p.state = 'here';
    p.inner.rotation.set(0, 0, 0);
    gsap.fromTo(p, { squash: 1 }, { squash: 0, duration: .9, ease: 'elastic.out(1, .35)' });
    gsap.to(p, { dance: 1, duration: 1.2, delay: .3 });
    puff(p.group.position.clone().add(new THREE.Vector3(0, p.H * .2, .3)));
    bubble(p, pick(['yay!', 'hello!', 'woohoo!', '🎉', 'hi Somya!']));
    window.BirthdayMusic && window.BirthdayMusic.pling();
  }
  function hop(p) {
    gsap.fromTo(p, { hop: 0 }, { hop: .45, duration: .22, ease: 'power2.out', yoyo: true, repeat: 1 });
  }

  /* ───────────── camera / layout ───────────── */
  function measureMenu() {
    const narrow = innerWidth < 760;
    const menu = $('.party-menu');
    if (!menu) return { mw: 0, mh: 0 };
    const r = menu.getBoundingClientRect();
    return narrow ? { mw: 0, mh: Math.max(0, innerHeight - r.top + 6) } : { mw: Math.max(0, innerWidth - r.left + 8), mh: 0 };
  }
  function layout() {
    if (!built) return;
    const W = innerWidth, H = innerHeight;
    const { mw, mh } = measureMenu();
    const effW = Math.max(200, W - mw), effH = Math.max(200, H - mh);
    view.effAspect = effW / effH;

    // how wide can the party be? fit the height first, then use the spare width for a longer table
    {
      const tanH0 = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      const topY = view.lettersTop + 1.55, distH0 = ((topY - .25) / 2) / tanH0 * 1.04;
      const fitW = 2 * tanH0 * view.effAspect * distH0 - .5;
      const want = clamp(Math.round((fitW * .94 - 1.6) * 10) / 10, TABLE_MIN, TABLE_MAX);
      if (Math.abs(want - TABLE.w) > .15) {
        TABLE.w = want;
        view.contentW = TABLE.w + 1.6;
        buildTable();
        layoutPeople();
      }
    }

    layoutLetters();
    view.archTop = view.lettersTop + 1.0;

    const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const needW = view.contentW + .5, top = view.archTop + .55, bottom = .25, focusZ = 1.8;
    const distW = (needW / 2) / (tanH * view.effAspect);
    const distH = ((top - bottom) / 2) / tanH;
    const dist = Math.max(distW, distH) * 1.04;
    const ty = (top + bottom) / 2;
    view.target.set(0, ty, focusZ);
    view.camPos.set(0, ty + dist * .1, focusZ + dist);

    // arch hugs the visible wall
    const wallHalfW = tanH * view.effAspect * (dist + focusZ - .7);
    view.archHalf = clamp(wallHalfW * .93, view.contentW / 2 + .35, Math.max(7.4, view.contentW / 2 + 1.2));

    // full frame with the menu area added, so the room centres in the free space
    const fullW = W + mw, fullH = H + mh;
    camera.aspect = fullW / fullH;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tanH * fullH / effH));
    camera.setViewOffset(fullW, fullH, mw, mh, W, H);
    camera.updateProjectionMatrix();

    layoutGarland();
    layoutFairy();
  }

  /* ───────────── menu ───────────── */
  const steps = ['ready', 'locked', 'locked', 'locked', 'locked'];
  let toastTimer = 0;
  function toast(msg) {
    const el = $('.toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2600);
  }
  function renderMenu() {
    document.querySelectorAll('.menu-item').forEach((btn, i) => {
      btn.dataset.state = steps[i];
      btn.setAttribute('aria-disabled', String(steps[i] !== 'ready'));
    });
  }
  function bindMenu() {
    document.querySelectorAll('.menu-item').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        const st = steps[i];
        if (st === 'done') return;
        if (st === 'busy') return;
        if (st === 'locked') {
          gsap.fromTo(btn, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)', clearProps: 'transform' });
          toast('One step at a time ✨ finish the one above first');
          return;
        }
        if (i === 0) {
          steps[0] = 'busy';
          renderMenu();
          invite(() => {
            steps[0] = 'done';
            steps[1] = 'ready';
            window.Audience && window.Audience.markGathered();
            renderMenu();
            toast('Everyone is here! 🎉');
          });
        } else if (i === 1 && window.BirthdayJourney) {
          steps[1] = 'busy';
          renderMenu();
          window.BirthdayJourney.play(() => {
            steps[1] = 'done';
            steps[2] = 'ready';
            renderMenu();
            toast('What a journey! ✨ Happy birthday, Somya');
          });
        } else if (i === 2 && window.BirthdayDance) {
          steps[2] = 'busy';
          renderMenu();
          window.BirthdayDance.play(() => {
            steps[2] = 'done';
            steps[3] = 'ready';
            renderMenu();
            toast('What a dance! 💃 Next: the cake 🎂');
          });
        } else if (i === 3 && window.BirthdayCake) {
          steps[3] = 'busy';
          renderMenu();
          window.BirthdayCake.play(() => {
            steps[3] = 'done';
            steps[4] = 'ready';
            renderMenu();
            toast('Yummy! 🍰 Last one: the quiz');
          });
        } else if (i === 4 && window.BirthdayQuiz) {
          steps[4] = 'busy';
          renderMenu();
          window.BirthdayQuiz.play(() => {
            steps[4] = 'done';
            renderMenu();
            toast('Happy Birthday Somya! 🎉 Sab ki taraf se dher saara pyaar ♥');
          });
        } else {
          toast('This surprise is still being wrapped 🎁 coming soon');
        }
      });
    });
    renderMenu();
  }

  /* ───────────── clicks in the room ───────────── */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function onPointerDown(e) {
    if (!active) return;
    if (window.BirthdayJourney && window.BirthdayJourney.active) return;
    if (window.BirthdayDance && window.BirthdayDance.active) return;
    if (window.BirthdayCake && window.BirthdayCake.active) return;
    if (window.BirthdayQuiz && window.BirthdayQuiz.active) return;
    if (e.target !== renderer.domElement) return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const meshes = people.filter(p => p.group.visible && p.state === 'here').map(p => p.mesh);
    const hit = raycaster.intersectObjects(meshes, false)[0];
    if (hit) {
      const p = hit.object.userData.person;
      hop(p);
      bubble(p);
      window.BirthdayMusic && window.BirthdayMusic.pling();
    }
  }

  /* ───────────── public API ───────────── */
  let active = false;
  function init(r) {
    renderer = r;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#f7d7df');
    camera = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, .1, 120);
    window.BirthdayJourney && window.BirthdayJourney.init(r);
  }
  async function build() {
    if (built) return;
    try {
      await Promise.all([document.fonts.load(`700 100px Fredoka`), document.fonts.load(`600 40px Fredoka`)]);
    } catch (_) { /* fallback fonts are fine */ }
    buildLights();
    buildRoom();
    buildGarland();
    buildFairy();
    buildFringe();
    buildRibbons();
    buildLetters();
    buildTable();
    await buildPeople();
    built = true;
    bindMenu();
    addEventListener('pointerdown', onPointerDown);
    layout();
  }
  function enter() {
    active = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.body.classList.add('in-room');
    $('.room-ui').setAttribute('aria-hidden', 'false');
    requestAnimationFrame(layout);
    if (!introDone) {
      introDone = true;
      view.grow = 0;
      view.dolly = 1;
      letters.forEach(l => { l.drop = 1; });
      gsap.to(view, { dolly: 0, duration: 2.4, ease: 'power3.out' });
      gsap.to(view, { grow: 1, duration: 2.2, ease: 'power2.out', delay: .2 });
      gsap.to(letters, { drop: 0, duration: 1.4, ease: 'bounce.out', stagger: .07, delay: .5 });
      if (somya) { gsap.fromTo(somya, { squash: 1 }, { squash: 0, duration: 1.2, delay: 1.2, ease: 'elastic.out(1, .35)' }); setTimeout(() => bubble(somya, 'welcome! ♥'), 1900); }
      gsap.fromTo('.party-menu', { x: 60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .9, delay: 1, ease: 'back.out(1.6)', clearProps: 'transform,opacity,visibility' });
      gsap.fromTo('.menu-item', { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .6, stagger: .1, delay: 1.25, ease: 'power3.out', clearProps: 'transform,opacity,visibility' });
    } else {
      view.dolly = .5;
      gsap.to(view, { dolly: 0, duration: 1.4, ease: 'power3.out' });
    }
  }
  function exit() {
    active = false;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    document.body.classList.remove('in-room');
    $('.room-ui').setAttribute('aria-hidden', 'true');
  }
  function update(dt, t, pointer) {
    if (!built) return;
    if (window.BirthdayJourney && window.BirthdayJourney.active) { window.BirthdayJourney.update(dt, t); return; }
    if (window.BirthdayDance && window.BirthdayDance.active) return;
    if (window.BirthdayCake && window.BirthdayCake.active) return;
    if (window.BirthdayQuiz && window.BirthdayQuiz.active) return;
    ptr.x += (pointer.x - ptr.x) * Math.min(1, dt * 3);
    ptr.y += (pointer.y - ptr.y) * Math.min(1, dt * 3);
    camera.position.set(
      view.camPos.x + ptr.x * .45,
      view.camPos.y + ptr.y * .25 + view.dolly * 1.6,
      view.camPos.z + view.dolly * 7
    );
    camera.lookAt(view.target);

    updateGarland(t);
    updateFringe(t);
    updateRibbons(t);
    updateLetters(t);
    updatePeople(t);
    updateFloaters(dt);
    fairy.glows.forEach((g, i) => {
      const tw = .55 + .45 * Math.sin(t * 2.2 + g.ph);
      g.s.material.opacity = tw * view.grow;
      fairy.bulbs[i].visible = view.grow > .3;
    });

    if (partyOn) {
      bubbleTimer -= dt;
      if (bubbleTimer <= 0) {
        bubbleTimer = rand(.9, 1.6);
        const here = people.filter(p => p.state === 'here' && p.group.visible);
        if (here.length) bubble(pick(here));
      }
    }
  }
  function render() {
    if (window.BirthdayJourney && window.BirthdayJourney.active) { window.BirthdayJourney.render(); return; }
    if (window.BirthdayDance && window.BirthdayDance.active) return;
    if (window.BirthdayCake && window.BirthdayCake.active) return;
    if (window.BirthdayQuiz && window.BirthdayQuiz.active) return;
    renderer.render(scene, camera);
  }

  return {
    init, build, enter, exit, update, render,
    resize() { layout(); window.BirthdayJourney && window.BirthdayJourney.resize(); },
    get built() { return built; },
  };
})();
