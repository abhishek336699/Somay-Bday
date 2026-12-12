/* ──────────────────────────────────────────────────────────────────────────────
   "Cut the cake": the family (same cartoon bodies as the dance) gathers round a
   big three-tier cake. Three buttons drive it:
     0. Tilak & aarti      – the elders come to her one by one with a thali and a
                             lit diya: a roli tilak on her forehead, then aarti
     1. Light the candles  – Somya lights them one by one, the room dims
     2. Blow the candles   – a wish, a big blow, party poppers from all around,
                             confetti lands on her, everyone claps and sings
     3. Cut the cake       – she cuts it and hands a piece to each person
   ────────────────────────────────────────────────────────────────────────────── */
window.BirthdayCake = (function () {
  const gsap = window.gsap;
  const $ = s => document.querySelector(s);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const RIG = () => window.BirthdayDance.rig;
  const MUS = () => window.BirthdayMusic || {};
  const sfx = (name, ...a) => { const m = MUS(); m[name] && m[name](...a); };

  const BEAT = .62; // groove tempo for idle bopping

  // where everyone stands round the cake: x (0..1), depth (0 = beside the table … 1 = front), scale, what they say for their piece
  const SPOTS = {
    mumma: [.285, 0, .84, 'my baby ♥'],
    papa: [.715, 0, .84, 'thank you beta ♥'],
    sejal: [.16, .3, .92, 'yummm 😋'],
    bhaiya: [.84, .3, .92, 'love you sis ♥'],
    mamaji: [.065, .62, 1, 'khush raho ♥'],
    mamiji: [.935, .62, 1, 'God bless you ♥'],
    babu: [.23, 1, 1.03, 'happy birthday! 🎂'],
    bubu: [.77, 1, 1, 'more please! 😋'],
    // behind the table, either side of Somya
    bademama: [.3, -.45, .78, 'bahut badhai ho! 🎉'],
    badimami: [.355, -.45, .78, 'so sweet! 🍰'],
    shibu: [.415, -.45, .78, 'party time! 🥳'],
    noddy: [.585, -.45, .78, 'ek aur piece! 😋'],
    mausi: [.645, -.45, .78, 'meri pyaari Somya ♥'],
    mausa: [.7, -.45, .78, 'wah, mazaa aa gaya! 😋'],
    // beside Mumma
    nani: [.1, .12, .9, 'jeeti raho beti ♥'],
  };
  const SERVE = ['shibu', 'badimami', 'bademama', 'mumma', 'sejal', 'nani', 'mamaji', 'babu', 'bubu', 'mamiji', 'bhaiya', 'papa', 'mausa', 'mausi', 'noddy'];
  // on big screens everyone gathers either side of the cake, nobody behind or in front of it: [x, depth, scale]
  const WIDE = {
    // left: back, middle, front
    mumma: [.275, 0, .84], nani: [.195, 0, .84], badimami: [.115, 0, .84],
    sejal: [.235, .45, .92], bademama: [.15, .45, .92], mamaji: [.065, .45, .92],
    babu: [.2, 1, 1.02], shibu: [.1, 1, 1.02],
    // right: back, middle, front
    papa: [.725, 0, .84], mausa: [.805, 0, .84], mausi: [.885, 0, .84],
    bhaiya: [.765, .45, .92], noddy: [.85, .45, .92], mamiji: [.935, .45, .92],
    bubu: [.8, 1, 1.02],
  };
  const SERVE_WIDE = ['mumma', 'sejal', 'nani', 'badimami', 'bademama', 'mamaji', 'shibu', 'babu', 'bubu', 'noddy', 'mamiji', 'bhaiya', 'mausi', 'mausa', 'papa'];
  // tilak & aarti, in this order, each with a blessing
  const AARTI = [
    ['nani', 'jeeti raho beti ♥'], ['bademama', 'sada khush raho 🙏'], ['badimami', 'bahut aashirwad ♥'],
    ['mumma', 'meri pyaari beti ♥'], ['papa', 'God bless you beta ♥'], ['mamaji', 'khoob tarakki karo 🙏'],
    ['mamiji', 'sada muskurati raho ♥'], ['mausa', 'yashasvi bhava 🙏'], ['mausi', 'dher saara pyaar ♥'],
  ];
  const QUICK = SERVE.length > 9 ? .6 : 1; // a bigger family gets served a little faster
  const CANDLES = 5;
  const TILAK_AT = .51, TILAK_DX = .036; // between Somya's eyebrows on her sticker (chin 0 … top of head 1; a nudge right)

  // "Happy birthday to you" (traditional), sung together
  const SONG = [
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
    ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
  ];
  const SONG_BEAT = .6;
  const SONG_LINES = [
    { from: 0, words: [['Happy', 0], ['birthday', 2], ['to', 4], ['you', 5]] },
    { from: 6, words: [['Happy', 0], ['birthday', 2], ['to', 4], ['you', 5]] },
    { from: 12, words: [['Happy', 0], ['birthday', 2], ['dear', 4], ['Somya', 5]] },
    { from: 19, words: [['Happy', 0], ['birthday', 2], ['to', 4], ['you! ♥', 5]] },
  ];
  const CHORDS = [
    [1, ['C4', 'E4', 'G4'], 3], [4, ['B3', 'D4', 'G4'], 3], [7, ['B3', 'D4', 'G4'], 3], [10, ['C4', 'E4', 'G4'], 3],
    [13, ['C4', 'E4', 'G4'], 3], [16, ['C4', 'F4', 'A4'], 3], [19, ['C4', 'E4', 'G4'], 3], [22, ['B3', 'D4', 'G4'], 1], [23, ['C4', 'E4', 'G4'], 3],
  ];
  const NOTE_AT = (() => { let b = 0; return SONG.map(([, l]) => { const s = b; b += l; return s; }); })();
  const SONG_LEN = SONG.reduce((a, [, l]) => a + l, 0);

  let root, cv, g, bg, ui = {};
  let active = false, built = false, raf = 0, last = 0, T = 0, onDone = null;
  let W = 0, H = 0, DPR = 1, L = {};
  const people = [];
  let somya = null;
  const S = {}; // scene state (cake, lights, candles…)
  const parts = [], streamers = [], bubbles = [];
  let stuck = [], drapes = [];
  let steps = ['locked', 'locked', 'locked', 'locked'];
  let busy = false, songAt = -1, ended = false;

  /* ─────────── tiny scheduler on the scene clock (skip-safe) ─────────── */
  let tweens = [], waits = [];
  const SKIP = { skip: true };
  function tw(obj, to, dur, ez = ease) {
    return new Promise((res, rej) => { const from = {}; for (const k in to) from[k] = obj[k]; tweens.push({ obj, from, to, dur: Math.max(.001, dur), t: 0, ez, res, rej }); });
  }
  function wait(s) { return new Promise((res, rej) => waits.push({ at: T + s, res, rej })); }
  function runTimers(dt) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const w = tweens[i]; w.t += dt;
      const k = Math.min(1, w.t / w.dur), e = w.ez(k);
      for (const key in w.to) w.obj[key] = lerp(w.from[key], w.to[key], e);
      if (k >= 1) { tweens.splice(i, 1); w.res(); }
    }
    for (let i = waits.length - 1; i >= 0; i--) if (T >= waits[i].at) { const w = waits[i]; waits.splice(i, 1); w.res(); }
  }
  function cancelAll() {
    tweens.forEach(w => w.rej(SKIP)); waits.forEach(w => w.rej(SKIP));
    tweens = []; waits = [];
  }
  const run = fn => fn().catch(e => { if (e !== SKIP) console.error(e); });

  /* ─────────── layout ─────────── */
  function layout() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    const narrow = W < 760;
    const barH = ui.bar ? ui.bar.offsetHeight : 110;
    const F = narrow ? Math.min(H * .25, W * .37) : Math.min(H * .33, W * .2);
    const Ty = H * (narrow ? .6 : .66);
    const cakeW = narrow ? W * .56 : Math.min(W * .3, H * .46);
    const cakeH = cakeW * .44;
    L = {
      narrow, F, Ty, cakeW, cakeH, barH,
      cx: W / 2, cakeTop: Ty - cakeH,
      tableW: cakeW * 1.45,
      wallY: H * (narrow ? .5 : .58),
      backY: Ty + H * (narrow ? .07 : .06),
      frontY: narrow ? H - barH - 10 : H * .965,
    };
    L.tableDepth = Ty + H * .09;
    L.clothY = Ty + H * (narrow ? .11 : .13);
    L.somyaY = L.cakeTop + F * .4; // shoulders and arms above the cake
    L.tier = { w: cakeW, h: cakeH, bot: Ty, top: Ty - cakeH }; // one big round cake
    people.forEach(p => place(p));
    paintBackdrop();
  }
  function place(p) {
    if (p.id === 'somya') { p.home = { x: L.cx, y: L.somyaY }; p.F = L.F; }
    else {
      const [sx, depth, sc] = (L.narrow ? SPOTS : WIDE)[p.id];
      // the row behind the table stands a step further back on phones, where the cake is relatively bigger
      const back = depth < 0 && L.narrow;
      const dz = back ? depth * 1.6 : depth, x = back ? .5 + (sx - .5) * 1.35 : sx;
      p.home = { x: W * x, y: lerp(L.backY, L.frontY, dz) };
      p.F = L.F * sc;
    }
    if (!p.moving) { p.x = p.home.x; p.y = p.home.y; }
  }

  /* ─────────── backdrop: party room with bunting & balloons (static) ─────────── */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function paintBackdrop() { bg = paintRoom(W, H, DPR, L); }
  // the decorated party wall + floor; shared with the quiz (same room)
  function paintRoom(W, H, DPR, L) {
    const bg = document.createElement('canvas');
    bg.width = Math.round(W * DPR); bg.height = Math.round(H * DPR);
    const b = bg.getContext('2d');
    b.scale(DPR, DPR);
    // wall
    let gr = b.createLinearGradient(0, 0, 0, L.wallY);
    gr.addColorStop(0, '#2b0f35'); gr.addColorStop(1, '#5a2050');
    b.fillStyle = gr; b.fillRect(0, 0, W, L.wallY);
    // soft vertical stripes (wallpaper)
    b.globalAlpha = .07; b.fillStyle = '#ffd1e3';
    for (let x = 0; x < W; x += 56) b.fillRect(x, 0, 22, L.wallY);
    b.globalAlpha = 1;
    // wainscot
    b.fillStyle = '#3d1238'; b.fillRect(0, L.wallY - H * .07, W, H * .07);
    b.fillStyle = 'rgba(243,201,95,.55)'; b.fillRect(0, L.wallY - H * .07, W, 2);
    // floor
    gr = b.createLinearGradient(0, L.wallY, 0, H);
    gr.addColorStop(0, '#4a1d3a'); gr.addColorStop(1, '#22091c');
    b.fillStyle = gr; b.fillRect(0, L.wallY, W, H - L.wallY);
    b.strokeStyle = 'rgba(255,255,255,.04)'; b.lineWidth = 1;
    for (let i = -12; i <= 12; i++) { b.beginPath(); b.moveTo(W / 2 + i * W * .03, L.wallY); b.lineTo(W / 2 + i * W * .16, H); b.stroke(); }
    // warm spotlight on the table
    gr = b.createRadialGradient(L.cx, L.Ty - L.cakeH * .3, 0, L.cx, L.Ty - L.cakeH * .3, Math.max(W, H) * .55);
    gr.addColorStop(0, 'rgba(255,200,150,.28)'); gr.addColorStop(.5, 'rgba(255,170,150,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = gr; b.fillRect(0, 0, W, H);
    // paper fans on the wall
    const fan = (x, y, r, c1, c2) => {
      const n = 28;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
        b.fillStyle = i % 2 ? c1 : c2;
        b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r); b.lineTo(x + Math.cos(a1) * r * .93, y + Math.sin(a1) * r * .93); b.closePath(); b.fill();
      }
      b.fillStyle = '#f3c95f'; b.beginPath(); b.arc(x, y, r * .22, 0, TAU); b.fill();
      b.fillStyle = '#fff'; b.beginPath(); b.arc(x, y, r * .1, 0, TAU); b.fill();
    };
    const fr = Math.min(W * .05, H * .07);
    if (!L.narrow) {
      fan(W * .055, H * .37, fr, '#ff6fae', '#ff9cc8');
      fan(W * .945, H * .37, fr, '#b9a2e6', '#d6c8f5');
      fan(W * .36, H * .43, fr * .7, '#ffd36e', '#ffe7a8');
      fan(W * .64, H * .43, fr * .7, '#7ee0c3', '#b5f0de');
    } else {
      fan(W * .12, H * .41, fr * 1.2, '#ff6fae', '#ff9cc8');
      fan(W * .88, H * .41, fr * 1.2, '#b9a2e6', '#d6c8f5');
    }
    // swirly streamers hanging from the ceiling
    [.12, .3, .45, .55, .7, .88].forEach((u, i) => {
      const x = W * u, len = H * (.14 + (i % 3) * .03), c = ['#ff6fae', '#ffd36e', '#7ee0c3', '#b9a2e6'][i % 4];
      b.strokeStyle = c; b.lineWidth = 3; b.beginPath();
      for (let k = 0; k <= 40; k++) { const v = k / 40, xx = x + Math.sin(v * 18) * 7 * (1 - v * .4), yy = v * len; k ? b.lineTo(xx, yy) : b.moveTo(xx, yy); }
      b.stroke();
    });
    // foil balloon letters: HAPPY ... BIRTHDAY
    const foil = (word, cx, cy, size, tint) => {
      b.font = `700 ${size}px Fredoka, sans-serif`; b.textAlign = 'center'; b.textBaseline = 'middle';
      const gap = size * .08, ws = [...word].map(ch => b.measureText(ch).width);
      const total = ws.reduce((a, w) => a + w + gap, -gap);
      let x = cx - total / 2;
      b.strokeStyle = 'rgba(255,255,255,.35)'; b.lineWidth = 1; b.beginPath(); b.moveTo(cx - total / 2 - 10, cy - size * .62); b.lineTo(cx + total / 2 + 10, cy - size * .62); b.stroke();
      [...word].forEach((ch, i) => {
        const w = ws[i], lx = x + w / 2, rot = (i % 2 ? 1 : -1) * .06, ly = cy + (i % 2 ? size * .05 : 0);
        b.save(); b.translate(lx, ly); b.rotate(rot);
        const gg = b.createLinearGradient(0, -size * .5, 0, size * .5);
        const c = tint[i % tint.length];
        gg.addColorStop(0, c[0]); gg.addColorStop(.45, c[1]); gg.addColorStop(.55, c[2]); gg.addColorStop(1, c[1]);
        b.shadowColor = 'rgba(0,0,0,.35)'; b.shadowBlur = 8; b.shadowOffsetY = 3;
        b.fillStyle = gg; b.fillText(ch, 0, 0);
        b.shadowColor = 'transparent';
        b.strokeStyle = 'rgba(255,255,255,.55)'; b.lineWidth = Math.max(1, size * .025); b.strokeText(ch, 0, 0);
        b.restore();
        x += w + gap;
      });
    };
    const GOLD = [['#fff3c4', '#e9b949', '#c8922a'], ['#ffe0ef', '#ff8fbf', '#d85a94']];
    if (!L.narrow) {
      const fs = Math.min(W * .044, H * .075);
      foil('HAPPY', W * .25, H * .29, fs, GOLD);
      foil('BIRTHDAY', W * .745, H * .29, fs, GOLD);
    } else {
      foil('HAPPY BIRTHDAY', W * .5, H * .2, Math.min(W * .075, 30), GOLD);
    }
    // bunting across the top
    const flags = ['#ff6fae', '#ffd36e', '#7ee0c3', '#b9a2e6', '#ff9a6e'];
    for (let row = 0; row < 2; row++) {
      const y0 = H * (.05 + row * .07), sag = H * .05, n = Math.round(W / 46);
      b.strokeStyle = 'rgba(255,255,255,.35)'; b.lineWidth = 1.2; b.beginPath();
      for (let i = 0; i <= 40; i++) { const u = i / 40, x = u * W, y = y0 + Math.sin(u * Math.PI) * sag; i ? b.lineTo(x, y) : b.moveTo(x, y); }
      b.stroke();
      for (let i = 0; i < n; i++) {
        const u = (i + .5 + row * .5) / n, x = u * W, y = y0 + Math.sin(u * Math.PI) * sag;
        b.fillStyle = flags[(i + row * 2) % flags.length];
        b.beginPath(); b.moveTo(x - 13, y); b.lineTo(x + 13, y); b.lineTo(x, y + 26); b.closePath(); b.fill();
      }
    }
    // balloon bunches in the corners
    const bunch = (bx, by, s, dir) => {
      const cols = ['#ff6fae', '#ffd36e', '#ffffff', '#c792ea', '#ff8fb8'];
      for (let i = 0; i < 6; i++) {
        const x = bx + dir * (i % 3) * s * .8 + (i > 2 ? dir * s * .4 : 0), y = by + (i > 2 ? s * 1.1 : 0) + (i % 2) * s * .2;
        b.strokeStyle = 'rgba(255,255,255,.3)'; b.beginPath(); b.moveTo(x, y + s * .55); b.quadraticCurveTo(x + dir * 10, y + s * 1.6, bx + dir * s, by + s * 3); b.stroke();
        const rg = b.createRadialGradient(x - s * .2, y - s * .25, s * .05, x, y, s * .6);
        rg.addColorStop(0, '#fff'); rg.addColorStop(.25, cols[i % cols.length]); rg.addColorStop(1, cols[i % cols.length]);
        b.fillStyle = rg; b.beginPath(); b.ellipse(x, y, s * .46, s * .55, 0, 0, TAU); b.fill();
      }
    };
    const bs = Math.min(W * .05, 56);
    bunch(bs * .9, H * .17, bs, 1); bunch(W - bs * .9, H * .17, bs, -1);
    if (!L.narrow) { bunch(W * .4, H * .1, bs * .6, 1); bunch(W * .6, H * .1, bs * .6, -1); }
    return bg;
  }

  /* ─────────── the table & the cake ─────────── */
  function drawTable() {
    const { cx, Ty, tableW } = L, ry = tableW * .07, bot = L.clothY;
    // cloth front
    g.fillStyle = '#ffd1e3';
    g.beginPath(); g.moveTo(cx - tableW / 2, Ty);
    g.lineTo(cx - tableW / 2 - 6, bot);
    const n = 14;
    for (let i = 0; i < n; i++) { const x0 = cx - tableW / 2 - 6 + (tableW + 12) * i / n, x1 = cx - tableW / 2 - 6 + (tableW + 12) * (i + 1) / n; g.quadraticCurveTo((x0 + x1) / 2, bot + 12, x1, bot); }
    g.lineTo(cx + tableW / 2, Ty); g.closePath(); g.fill();
    // folds
    g.strokeStyle = 'rgba(194,71,126,.18)'; g.lineWidth = 2;
    for (let i = 1; i < 8; i++) { const x = cx - tableW / 2 + tableW * i / 8; g.beginPath(); g.moveTo(x, Ty + ry); g.lineTo(x + (i - 4) * 2, bot); g.stroke(); }
    // gold trim & bow-swags
    g.strokeStyle = '#e9b949'; g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i < 5; i++) { const x0 = cx - tableW / 2 + tableW * i / 5, x1 = x0 + tableW / 5; g.moveTo(x0, Ty + ry * .6); g.quadraticCurveTo((x0 + x1) / 2, Ty + ry * .6 + (bot - Ty) * .25, x1, Ty + ry * .6); }
    g.stroke();
    // top
    g.fillStyle = '#ffe6f0'; g.beginPath(); g.ellipse(cx, Ty, tableW / 2, ry, 0, 0, TAU); g.fill();
    g.strokeStyle = '#e9b949'; g.lineWidth = 2; g.stroke();
    // cake board
    g.fillStyle = '#f3c95f'; g.beginPath(); g.ellipse(cx, Ty, L.cakeW * .58, L.cakeW * .07, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff4d6'; g.beginPath(); g.ellipse(cx, Ty - 2, L.cakeW * .55, L.cakeW * .062, 0, 0, TAU); g.fill();
  }

  function drawCake(t) {
    const drop = S.cakeIn;
    if (drop <= 0) return;
    const off = (1 - drop) * -H * .7;
    g.save(); g.translate(0, off);
    const { cx } = L, tr = L.tier, w = tr.w, h = tr.h, x = cx - w / 2, y = tr.top, ry = w * .085;
    // side
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, '#f08cb6'); gr.addColorStop(.25, '#ffb3d1'); gr.addColorStop(.7, '#ffb3d1'); gr.addColorStop(1, '#f08cb6');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.ellipse(cx, y + h, w / 2, ry, 0, Math.PI, 0, true); g.lineTo(x + w, y); g.closePath(); g.fill();
    // a band of cream piping half way down
    g.strokeStyle = '#fff6fb'; g.lineWidth = Math.max(2, w * .01); g.setLineDash([2, w * .022]); g.lineCap = 'round';
    g.beginPath(); g.ellipse(cx, y + h * .97, w / 2 * .995, ry, 0, Math.PI * .02, Math.PI * .98); g.stroke();
    g.setLineDash([]);
    // the slice she cuts out
    if (S.cut > 0) drawGap(tr, ry);
    // white drips over the top edge
    g.fillStyle = '#fff6fb';
    g.beginPath(); g.moveTo(x, y);
    const n = Math.round(w / 16);
    for (let k = 0; k <= n; k++) {
      const u = k / n, px = x + u * w, base = y + Math.sin(u * Math.PI) * ry;
      g.lineTo(px, base + (k % 2 ? h * (.1 + .12 * ((k * 37) % 7) / 7) : h * .04));
    }
    g.lineTo(x + w, y); g.ellipse(cx, y, w / 2, ry, 0, 0, Math.PI, true); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(cx, y, w / 2, ry, 0, 0, TAU); g.fill();
    // sprinkles on top
    const cols = ['#ffd36e', '#7ee0c3', '#ff6fae', '#b9a2e6'];
    for (let k = 0; k < 40; k++) { const a = k * 2.399, r = Math.sqrt(((k * 37) % 100) / 100) * .9; g.fillStyle = cols[k % 4]; g.save(); g.translate(cx + Math.cos(a) * r * w / 2, y + Math.sin(a) * r * ry); g.rotate(k); g.fillRect(-3, -1, 6, 2.2); g.restore(); }
    // rosettes round the top edge, and pearls at the bottom
    g.fillStyle = '#ff8fbf';
    const rn = Math.round(w / 24);
    for (let k = 0; k <= rn; k++) { const a = Math.PI - (k / rn) * Math.PI; g.beginPath(); g.arc(cx + Math.cos(a) * w * .47, y + Math.sin(a) * ry * .9, w * .02, 0, TAU); g.fill(); }
    g.fillStyle = '#fff';
    const pn = Math.round(w / 11);
    for (let k = 0; k <= pn; k++) { const a = Math.PI - (k / pn) * Math.PI; g.beginPath(); g.arc(cx + Math.cos(a) * w / 2, y + h + Math.sin(a) * ry, Math.max(2, w * .012), 0, TAU); g.fill(); }
    // writing: Happy Birthday / Somya
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const write = (text, fs0, maxW, yy, col) => {
      let fs = fs0; g.font = `400 ${fs}px Pacifico, cursive`;
      const mw = g.measureText(text).width; if (mw > maxW) { fs *= maxW / mw; g.font = `400 ${fs}px Pacifico, cursive`; }
      g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(text, cx + 1.5, yy + 1.5);
      g.fillStyle = col; g.fillText(text, cx, yy);
      return g.measureText(text).width;
    };
    write('Happy Birthday', h * .26, w * .5, y + h * .5, '#8c2560');
    const sw2 = write('Somya', h * .32, w * .4, y + h * .86, '#d63f86');
    g.fillStyle = '#e8679f'; g.font = `400 ${h * .16}px sans-serif`;
    g.fillText('♥', cx - sw2 / 2 - h * .14, y + h * .88); g.fillText('♥', cx + sw2 / 2 + h * .14, y + h * .88);
    // strawberries on top
    [-.38, -.3, .3, .38].forEach((u, i) => {
      const sx = cx + u * w, sy = y + (i % 2 ? -ry * .2 : ry * .25);
      g.fillStyle = '#e8364f'; g.beginPath(); g.moveTo(sx - 7, sy - 6); g.quadraticCurveTo(sx, sy + 12, sx + 7, sy - 6); g.quadraticCurveTo(sx, sy - 11, sx - 7, sy - 6); g.fill();
      g.fillStyle = '#4caf50'; g.fillRect(sx - 4, sy - 10, 8, 3);
    });
    g.restore();
  }
  function drawGap(tr, ry) {
    // a slice missing from the right of the cake: shows sponge and cream inside
    const k = S.cut, x0 = L.cx + tr.w * .3, x1 = x0 + tr.w * .12 * k, y = tr.top, h = tr.h;
    g.save();
    g.beginPath(); g.rect(x0, y - ry, x1 - x0, h + ry * 2); g.clip();
    const layers = ['#7b3f22', '#fff3dc', '#8d4a2a', '#ffd1e3', '#7b3f22'];
    layers.forEach((c, i) => { g.fillStyle = c; g.fillRect(x0, y + ry * .2 + (h * .95) * i / layers.length, x1 - x0, h * .95 / layers.length + 1); });
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0, y, 3, h + ry);
    g.restore();
  }

  /* candles + flames (flames drawn after the dimming so they glow) */
  function candlePos(i) {
    const top = L.tier, u = (i - (CANDLES - 1) / 2) / CANDLES;
    const x = L.cx + u * top.w * .44, base = top.top + top.w * .02 * (1 - Math.abs(u) * 2);
    return { x, base, tip: base - L.F * .095 };
  }
  function drawCandles() {
    if (S.cakeIn < 1 || S.candles <= 0) return;
    g.save(); g.globalAlpha = S.candles;
    const cols = ['#ff6fae', '#7ee0c3', '#ffd36e', '#b9a2e6', '#ff9a6e'];
    for (let i = 0; i < CANDLES; i++) {
      const p = candlePos(i), w = Math.max(4, L.F * .022);
      g.fillStyle = '#fff'; g.fillRect(p.x - w / 2, p.tip, w, p.base - p.tip);
      g.save(); g.beginPath(); g.rect(p.x - w / 2, p.tip, w, p.base - p.tip); g.clip();
      g.strokeStyle = cols[i % cols.length]; g.lineWidth = w * .55;
      for (let y = p.tip - w; y < p.base + w; y += w * 1.4) { g.beginPath(); g.moveTo(p.x - w, y + w); g.lineTo(p.x + w, y - w); g.stroke(); }
      g.restore();
      g.strokeStyle = '#333'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x, p.tip); g.lineTo(p.x, p.tip - 4); g.stroke();
    }
    g.restore();
  }
  function flame(x, y, s, k, t, seed) {
    if (k <= .01) return;
    const fl = 1 + Math.sin(t * 23 + seed * 3) * .08 + Math.sin(t * 37 + seed) * .05;
    const h = s * 2.4 * fl * k, w = s * .9 * k, sway = Math.sin(t * 9 + seed) * s * .15 + S.wind * s * 1.4;
    g.save(); g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(x, y - h * .4, 0, x, y - h * .4, s * 5);
    halo.addColorStop(0, `rgba(255,190,90,${.38 * k})`); halo.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = halo; g.fillRect(x - s * 5, y - h * .4 - s * 5, s * 10, s * 10);
    const gr = g.createLinearGradient(x, y, x, y - h);
    gr.addColorStop(0, 'rgba(90,140,255,.9)'); gr.addColorStop(.2, 'rgba(255,200,80,.95)'); gr.addColorStop(.7, 'rgba(255,240,190,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(x, y + s * .3);
    g.bezierCurveTo(x - w, y, x - w * .6 + sway * .5, y - h * .6, x + sway, y - h);
    g.bezierCurveTo(x + w * .6 + sway * .5, y - h * .6, x + w, y, x, y + s * .3);
    g.fill(); g.restore();
  }
  function drawFlames(t) {
    for (let i = 0; i < CANDLES; i++) { const p = candlePos(i); flame(p.x, p.tip - 3, L.F * .022, S.lit[i], t, i); }
    // warm glow on Somya's face
    const lit = S.lit.reduce((a, b) => a + b, 0) / CANDLES;
    if (lit > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const y = L.cakeTop - L.F * .25, rg = g.createRadialGradient(L.cx, y, 0, L.cx, y, L.F * .9);
      rg.addColorStop(0, `rgba(255,170,90,${.22 * lit})`); rg.addColorStop(1, 'rgba(255,170,90,0)');
      g.fillStyle = rg; g.fillRect(L.cx - L.F, y - L.F, L.F * 2, L.F * 2);
      g.restore();
    }
  }

  /* fairy lights that twinkle along the wall */
  function drawFairy(t) {
    const y0 = L.wallY - H * .2;
    g.save();
    for (let i = 0; i < 34; i++) {
      const u = (i + .5) / 34, x = u * W, y = y0 + Math.sin(u * Math.PI * 3) * H * .03;
      const k = .5 + .5 * Math.sin(t * 2.4 + i * 1.7);
      const c = ['255,211,110', '255,111,174', '126,224,195'][i % 3];
      g.fillStyle = `rgba(${c},${.35 + .65 * k})`;
      g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill();
      g.fillStyle = `rgba(${c},${.12 * k})`; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill();
    }
    g.restore();
  }

  /* ─────────── people: poses ─────────── */
  const pulse = (p, sharp = 3) => Math.pow(Math.max(0, Math.cos(p * TAU)), sharp);
  const towards = p => (somya.x >= p.x ? 1 : -1);
  const ARM = (side, s, e) => side > 0 ? { sR: s, eR: e } : { sL: s, eL: e };
  const HOLD = { s: 35, e: -95 };
  // a neutral pose that knows which way someone is turned (so their arm reaches the right way)
  const facing = p => RIG().full({ flip: Math.abs(p.flipS) < .08 ? (p.flipS < 0 ? -.08 : .08) : p.flipS });
  const THALI = { s: 48, e: -112 }; // the thali carried up at chest height

  function groove(b, seed) {
    const s = Math.sin((b + seed * .37) * Math.PI);
    return { bx: s * .015, by: -Math.abs(s) * .012, tilt: s * .035, head: s * .08, sL: 16 + Math.abs(s) * 10, eL: 34, sR: 16 + Math.abs(Math.cos((b + seed * .37) * Math.PI)) * 10, eR: 34, lL: 6, lR: 6, kL: 6 * Math.abs(s), kR: 6 * Math.abs(Math.cos(b * Math.PI)) };
  }
  function poseFor(p, b) {
    const R = RIG(), Fp = p.F;
    const side = p.id === 'somya' ? 1 : towards(p);
    let P;
    switch (p.mode) {
      case 'wow': P = { sL: 160, eL: 20 + Math.sin(b * TAU) * 12, sR: 160, eR: 20 - Math.sin(b * TAU) * 12, by: -Math.abs(Math.sin(b * Math.PI)) * .03, head: Math.sin(b * Math.PI) * .1 }; break;
      case 'clap': {
        const sb = (T - songAt) / SONG_BEAT, k = pulse(sb % 1, 6), e = -78 - 30 * k;
        P = { sL: 32, eL: e, sR: 32, eR: e, by: -Math.abs(Math.sin(sb * Math.PI)) * .012, head: Math.sin(sb * Math.PI / 3 + p.seed) * .12, tilt: Math.sin(sb * Math.PI / 3 + p.seed) * .03, lL: 6, lR: 6 };
        break;
      }
      case 'popper': {
        const kick = clamp(1 - (T - (p.popAt || -9)) / .25, 0, 1);
        P = Object.assign({ head: side * .08, lL: 7, lR: 7 }, ARM(-side, 40, -118), ARM(side, 138 - kick * 20, -12 + kick * 10));
        break;
      }
      case 'take': {
        const h = p.reachTo || { x: p.x + side * Fp * .4, y: p.y - Fp * .6 };
        const base = R.full({});
        const a = R.armReach(p, Fp, base, side, h.x, h.y);
        P = Object.assign({ head: side * .1 }, ARM(side, a.s, a.e), ARM(-side, 18, 20));
        break;
      }
      case 'hold': {
        const gv = groove(b, p.seed);
        P = Object.assign(gv, ARM(side, HOLD.s, HOLD.e));
        break;
      }
      case 'cheer': {
        const w = Math.sin(b * TAU) * 14;
        P = { sL: 155 + w, eL: 10, sR: 155 - w, eR: 10, by: -Math.abs(Math.sin(b * Math.PI)) * .035, head: Math.sin(b * Math.PI) * .1, lL: 8, lR: 8 };
        if (p.plate) Object.assign(P, ARM(side, 150, -20));
        break;
      }
      // tilak & aarti are done with the right hand only (the thali waits in the left);
      // whoever stands on Somya's right turns to face her, so the right hand is the near one
      case 'tilak': {
        const a = R.armReach(p, Fp, facing(p), 1, p.reachTo.x, p.reachTo.y);
        P = Object.assign({ head: .08, lL: 6, lR: 6 }, ARM(1, a.s, a.e), ARM(-1, THALI.s, THALI.e));
        break;
      }
      // aarti: the thali goes round and round in front of her face (clockwise)
      case 'aarti': {
        const c = headPoint(somya, .42), ang = (T - p.aartiAt) * TAU / .95 - Math.PI / 2, r = somya.F * .17;
        const h = { x: c.x + Math.cos(ang) * r, y: c.y + Math.sin(ang) * r * .85 + somya.F * .02 };
        const a = R.armReach(p, Fp, facing(p), 1, h.x, h.y);
        P = Object.assign({ head: .08, lL: 6, lR: 6, by: .005 }, ARM(1, a.s, a.e), ARM(-1, 30, -112));
        break;
      }
      // a blessing: the hand raised over her head
      case 'bless': {
        const c = headPoint(somya, 1.08);
        const a = R.armReach(p, Fp, facing(p), 1, c.x, c.y);
        P = Object.assign({ head: .1, lL: 6, lR: 6 }, ARM(1, a.s, a.e), ARM(-1, THALI.s, THALI.e));
        break;
      }
      // hands folded (Somya receiving the aarti, everyone watching)
      case 'pranam': {
        const s = Math.sin(T * 1.3 + p.seed);
        P = { sL: 24, eL: -132, sR: 24, eR: -132, head: p === somya ? .05 * (p.lookSide || 0) : s * .05, by: .004, tilt: s * .01, lL: 5, lR: 5 };
        break;
      }
      // Somya
      case 'reach': {
        const base = R.full({ by: p.lean || 0 });
        const a = R.armReach(p, Fp, base, 1, p.target.x, p.target.y);
        P = { by: p.lean || 0, sR: a.s, eR: a.e, sL: 40, eL: -118, head: -.05 };
        break;
      }
      case 'wish': P = { sL: 24, eL: -132, sR: 24, eR: -132, head: Math.sin(T * 1.6) * .05, by: .005 }; break;
      case 'blow': P = { sL: 34, eL: -40, sR: 34, eR: -40, by: .07, head: 0, tilt: 0, kL: 18, kR: 18 }; break;
      case 'laugh': { const s = Math.sin(T * 14); P = { sL: 150, eL: 30, sR: 150, eR: 30, by: -Math.abs(s) * .015, head: s * .08, tilt: s * .02 }; break; }
      case 'sway': { const s = Math.sin(T * Math.PI / SONG_BEAT / 3); P = { sL: 26, eL: -128, sR: 26, eR: -128, head: s * .14, tilt: s * .04, bx: s * .01 }; break; }
      case 'tray': P = Object.assign(groove(b, 0), { sR: HOLD.s, eR: HOLD.e, sL: 28, eL: -104 }); break;
      case 'walk': {
        const m = R.MOVES.walk(T / .42, 1);
        P = p.id === 'somya' ? Object.assign(m, { sR: HOLD.s, eR: HOLD.e, sL: 28, eL: -104 }) : m;
        if (p.id !== 'somya' && p.plate) Object.assign(P, ARM(side, HOLD.s, HOLD.e));
        if (p.id !== 'somya' && p.thali) Object.assign(P, ARM(-1, THALI.s, THALI.e)); // thali in the left hand
        break;
      }
      case 'give': {
        const base = R.full({});
        const a = R.armReach(p, Fp, base, 1, p.target.x, p.target.y);
        P = { sR: a.s, eR: a.e, sL: 18, eL: 24, head: .06 };
        break;
      }
      default: P = groove(b, p.seed);
        if (p.plate) Object.assign(P, ARM(side, HOLD.s, HOLD.e));
    }
    return P;
  }
  function updatePose(p, b, dt) {
    const R = RIG();
    const P = R.full(poseFor(p, b));
    // turning: flip eases through 0 so they visibly turn round
    p.flipS += clamp(p.flip - p.flipS, -dt * 7, dt * 7);
    P.flip = Math.abs(p.flipS) < .08 ? (p.flipS < 0 ? -.08 : .08) : p.flipS;
    if (p.mode !== p.lastMode) { p.from = p.pose; p.lastMode = p.mode; p.blend = 0; }
    p.blend = Math.min(1, p.blend + dt / .28);
    p.pose = p.from && p.blend < 1 ? R.mixPose(p.from, P, ease(p.blend)) : P;
    p.pose.flip = P.flip;
  }

  /* a point on someone's face, k = 0 at the chin, 1 at the top of the head (follows the pose) */
  function headPoint(p, k, dx = 0) {
    const P = p.pose || RIG().full({}), F = p.F;
    const hipY = -F * .42 + P.by * F, shY = hipY - F * .27, a = P.head * .6, r = F * .44 * k, ox = dx * F;
    const x = r * Math.sin(a) + ox * Math.cos(a), y = shY - F * .03 - r * Math.cos(a) + ox * Math.sin(a) - hipY;
    const c = Math.cos(P.tilt), s = Math.sin(P.tilt);
    return { x: p.x + P.bx * F + (x * c - y * s) * (P.flip || 1), y: p.y + x * s + y * c + hipY };
  }
  /* the aarti thali: a brass plate with a lit diya, a bowl of roli, rice and marigold petals */
  function thaliAt(x, y, s, seed) {
    const gr = g.createLinearGradient(x - s, y, x + s, y);
    gr.addColorStop(0, '#b8860b'); gr.addColorStop(.45, '#f6d36b'); gr.addColorStop(1, '#b07a12');
    g.fillStyle = '#8a5d0c'; g.beginPath(); g.ellipse(x, y + s * .06, s, s * .32, 0, 0, TAU); g.fill();
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, s, s * .3, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,240,190,.8)'; g.lineWidth = Math.max(1, s * .05);
    g.beginPath(); g.ellipse(x, y, s * .8, s * .22, 0, 0, TAU); g.stroke();
    // marigold petals and rice
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, rr2 = s * (.45 + (i % 3) * .14); g.fillStyle = i % 2 ? '#ff9a1f' : '#ffc233'; g.beginPath(); g.arc(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * .26, s * .07, 0, TAU); g.fill(); }
    g.fillStyle = '#fffaf0';
    for (let i = 0; i < 7; i++) { const a = i * 1.9 + seed * 2; g.beginPath(); g.ellipse(x + s * .2 + Math.cos(a) * s * .14, y - s * .02 + Math.sin(a) * s * .05, s * .03, s * .018, a, 0, TAU); g.fill(); }
    // roli bowl
    g.fillStyle = '#c9a24a'; g.beginPath(); g.ellipse(x - s * .42, y - s * .02, s * .17, s * .08, 0, 0, TAU); g.fill();
    g.fillStyle = '#d81b2c'; g.beginPath(); g.ellipse(x - s * .42, y - s * .05, s * .13, s * .05, 0, 0, TAU); g.fill();
    // the diya (clay lamp), its flame drawn glowing on top
    const dx = x + s * .12, dy = y - s * .08;
    g.fillStyle = '#b5532a'; g.beginPath(); g.moveTo(dx - s * .26, dy - s * .06); g.quadraticCurveTo(dx, dy + s * .2, dx + s * .3, dy - s * .1); g.lineTo(dx + s * .36, dy - s * .16); g.quadraticCurveTo(dx, dy - s * .02, dx - s * .26, dy - s * .06); g.fill();
    g.fillStyle = '#e8873f'; g.beginPath(); g.ellipse(dx, dy - s * .06, s * .22, s * .05, 0, 0, TAU); g.fill();
    flame(dx + s * .3, dy - s * .18, Math.max(3, s * .2), 1, T, seed);
  }

  /* things people hold */
  function plateAt(x, y, s, slice = true) {
    g.fillStyle = '#fff'; g.strokeStyle = '#e0d2dc'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(x, y, s, s * .3, 0, 0, TAU); g.fill(); g.stroke();
    if (!slice) return;
    // a wedge of cake, layers showing
    const w = s * 1.1, h = s * .75, x0 = x - w * .5, y0 = y - s * .1;
    const lay = ['#7b3f22', '#fff3dc', '#8d4a2a', '#ffd1e3'];
    lay.forEach((c, i) => { g.fillStyle = c; g.beginPath(); const a = y0 - h * (i / lay.length), b2 = y0 - h * ((i + 1) / lay.length); g.moveTo(x0 + w * (i / lay.length) * .35, a); g.lineTo(x0 + w, a); g.lineTo(x0 + w, b2); g.lineTo(x0 + w * ((i + 1) / lay.length) * .35, b2); g.closePath(); g.fill(); });
    g.fillStyle = '#ff8fc0'; g.beginPath(); g.moveTo(x0 + w * .35, y0 - h); g.lineTo(x0 + w, y0 - h); g.lineTo(x0 + w, y0 - h - s * .14); g.lineTo(x0 + w * .3, y0 - h - s * .1); g.closePath(); g.fill();
    g.fillStyle = '#e8364f'; g.beginPath(); g.arc(x0 + w * .78, y0 - h - s * .2, s * .12, 0, TAU); g.fill();
  }
  function drawHeld(p) {
    const R = RIG(), P = p.pose, Fp = p.F;
    if (p.id === 'somya') {
      if (p.hold === 'match') {
        const h = R.handAt(p, Fp, P, 1), tgt = p.matchTo || { x: h.x + 10, y: h.y - 30 };
        const a = Math.atan2(tgt.y - h.y, tgt.x - h.x), len = Fp * .15;
        const ex = h.x + Math.cos(a) * len, ey = h.y + Math.sin(a) * len;
        g.strokeStyle = '#e9c48a'; g.lineWidth = Math.max(2, Fp * .012); g.lineCap = 'round';
        g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(ex, ey); g.stroke();
        g.fillStyle = '#b0302a'; g.beginPath(); g.arc(ex, ey, Fp * .012, 0, TAU); g.fill();
        p.matchTip = { x: ex, y: ey };
      } else if (p.hold === 'knife') {
        const h = R.handAt(p, Fp, P, 1), len = Fp * .16;
        g.fillStyle = '#c2477e'; rr(g, h.x - Fp * .015, h.y - Fp * .05, Fp * .03, Fp * .06, 3); g.fill();
        g.fillStyle = '#e8eef5'; g.beginPath(); g.moveTo(h.x - Fp * .016, h.y + Fp * .01); g.lineTo(h.x + Fp * .016, h.y + Fp * .01); g.lineTo(h.x + Fp * .006, h.y + len); g.lineTo(h.x - Fp * .016, h.y + len * .9); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; g.stroke();
      } else if (p.hold === 'tray' && S.tray > 0) {
        const h = R.handAt(p, Fp, P, 1), dir = P.flip < 0 ? -1 : 1, x = h.x - dir * Fp * .06, y = h.y;
        g.fillStyle = '#d9dbe6'; g.beginPath(); g.ellipse(x, y + 2, Fp * .19, Fp * .055, 0, 0, TAU); g.fill();
        g.fillStyle = '#f2f3f8'; g.beginPath(); g.ellipse(x, y, Fp * .18, Fp * .048, 0, 0, TAU); g.fill();
        for (let i = 0; i < S.tray; i++) {
          const col = i % 4, row = Math.floor(i / 4);
          plateAt(x + (col - 1.5) * Fp * .08, y - row * Fp * .045 - Fp * .01, Fp * .035);
        }
      }
      return;
    }
    const side = towards(p);
    if (p.mode === 'popper') {
      const h = R.handAt(p, Fp, P, side), a = h.ang, len = Fp * .13, w = Fp * .045;
      const ex = h.x + Math.cos(a) * len, ey = h.y + Math.sin(a) * len, nx = -Math.sin(a), ny = Math.cos(a);
      g.fillStyle = '#ffd36e';
      g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(ex + nx * w, ey + ny * w); g.lineTo(ex - nx * w, ey - ny * w); g.closePath(); g.fill();
      g.strokeStyle = '#ff6fae'; g.lineWidth = 2;
      for (let k = 1; k < 4; k++) { const u = k / 4, cx2 = h.x + Math.cos(a) * len * u, cy2 = h.y + Math.sin(a) * len * u; g.beginPath(); g.moveTo(cx2 + nx * w * u, cy2 + ny * w * u); g.lineTo(cx2 - nx * w * u, cy2 - ny * w * u); g.stroke(); }
      p.tip = { x: ex, y: ey, ang: a };
    }
    if (p.plate) {
      const h = R.handAt(p, Fp, P, side);
      plateAt(h.x, h.y + Fp * .01, Fp * .05);
    }
    if (p.thali) {
      const h = R.handAt(p, Fp, P, p.mode === 'aarti' ? 1 : -1); // right hand for aarti, left otherwise
      thaliAt(h.x, h.y + Fp * .005, Fp * .11, p.seed);
    }
  }

  function drawPerson(p) {
    const R = RIG();
    p.fig.x = p.x; p.fig.y = p.y; p.fig.t = T;
    R.drawFigure(g, p.fig, p.pose, p.F);
    if (p.id === 'somya') {
      // confetti and streamers that landed on her
      g.save();
      drapes.forEach(d => {
        g.strokeStyle = d.c; g.lineWidth = 2.4; g.beginPath();
        for (let i = 0; i <= 12; i++) { const u = i / 12, x = p.x + d.dx * p.F + Math.sin(u * 9 + d.ph) * p.F * .02, y = p.y + d.dy * p.F + u * d.len * p.F; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      });
      stuck.forEach(s => { g.save(); g.translate(p.x + s.dx * p.F, p.y + s.dy * p.F); g.rotate(s.r); g.fillStyle = s.c; g.fillRect(-s.s / 2, -s.s / 4, s.s, s.s / 2); g.restore(); });
      g.restore();
      if (S.tilak > 0) {
        // the roli tilak between the eyebrows, a few grains of rice (akshat) stuck on it
        const f = headPoint(p, TILAK_AT, TILAK_DX), F = p.F;
        g.save(); g.globalAlpha = S.tilak; g.translate(f.x, f.y); g.rotate((p.pose && p.pose.head * .6) || 0);
        g.fillStyle = '#d0142a'; g.beginPath(); g.ellipse(0, 0, F * .0075, F * .022, 0, 0, TAU); g.fill();
        g.fillStyle = '#fffaf0';
        for (let i = 0; i < Math.min(S.rice, 6); i++) { g.beginPath(); g.ellipse(((i * 7) % 5 - 2) * F * .004, -F * .01 + ((i * 3) % 4) * F * .006, F * .004, F * .0025, i, 0, TAU); g.fill(); }
        g.restore();
      }
      return; // her match / knife / tray is drawn after the cake, she holds it in front
    }
    drawHeld(p);
  }

  /* speech bubbles */
  function say(p, text, dur = 2.2) { bubbles.push({ p, text, until: T + dur, born: T }); }
  function drawBubbles() {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const bb = bubbles[i];
      if (T > bb.until) { bubbles.splice(i, 1); continue; }
      const p = bb.p, k = clamp((T - bb.born) / .2, 0, 1), out = clamp((bb.until - T) / .25, 0, 1);
      const x = p.x, y = p.y - p.F * 1.2 - 6;
      g.save(); g.globalAlpha = Math.min(k, out);
      g.translate(x, y); g.scale(.7 + .3 * ease(k), .7 + .3 * ease(k));
      g.font = `600 ${Math.round(clamp(p.F * .075, 12, 17))}px Fredoka, sans-serif`;
      const w = g.measureText(bb.text).width + 22, h = clamp(p.F * .12, 24, 32);
      g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10;
      rr(g, -w / 2, -h, w, h, h / 2); g.fill(); g.shadowBlur = 0;
      g.beginPath(); g.moveTo(-6, -2); g.lineTo(0, 8); g.lineTo(6, -2); g.fill();
      g.fillStyle = '#5a2470'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(bb.text, 0, -h / 2 + 1);
      g.restore();
    }
  }

  /* ─────────── particles ─────────── */
  const CONF = ['#ff6fae', '#ffd36e', '#7ee0c3', '#b9a2e6', '#ff9a6e', '#ffffff', '#5fd0ff'];
  function confettiShot(x, y, tx, ty, n) {
    for (let i = 0; i < n; i++) {
      const Tf = rnd(.55, .9), ax = tx + rnd(-.16, .16) * somya.F, ay = ty + rnd(-.1, .25) * somya.F;
      parts.push({ k: 'c', x, y, vx: (ax - x) / Tf + rnd(-40, 40), vy: (ay - y) / Tf - .5 * 700 * Tf + rnd(-60, 40), r: rnd(0, 6), vr: rnd(-12, 12), c: pick(CONF), s: rnd(5, 9), life: rnd(3, 4.5), stick: Math.random() < .55, drag: .995 });
    }
  }
  function rain(n) {
    for (let i = 0; i < n; i++) parts.push({ k: 'c', x: rnd(0, W), y: rnd(-H * .4, -10), vx: rnd(-30, 30), vy: rnd(40, 160), r: rnd(0, 6), vr: rnd(-8, 8), c: pick(CONF), s: rnd(5, 9), life: 6, stick: false, drag: .985, slow: true });
  }
  function sparkle(x, y, n, col = '255,230,160') {
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(40, 200); parts.push({ k: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rnd(.5, 1.1), c: col, s: rnd(1.5, 3.5) }); }
  }
  function smoke(x, y) { for (let i = 0; i < 6; i++) parts.push({ k: 'm', x: x + rnd(-2, 2), y, vx: rnd(-8, 8), vy: rnd(-40, -22), life: rnd(1.6, 2.4), s: rnd(3, 6), ph: rnd(0, 6) }); }
  function breath(x, y, tx, ty) { for (let i = 0; i < 3; i++) { const Tf = rnd(.25, .4); parts.push({ k: 'b', x: x + rnd(-3, 3), y: y + rnd(-3, 3), vx: (tx - x) / Tf + rnd(-30, 30), vy: (ty - y) / Tf + rnd(-30, 30), life: Tf * 1.3, s: rnd(2, 4) }); } }
  function heart(x, y) { parts.push({ k: 'h', x, y, vx: rnd(-15, 15), vy: rnd(-70, -40), life: rnd(1.4, 2.2), s: rnd(10, 16), ph: rnd(0, 6) }); }
  function updateParts(dt) {
    const sx = somya.x, sy = somya.y, F = somya.F;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0 || p.y > H + 30) { parts.splice(i, 1); continue; }
      if (p.k === 'c') {
        p.vy += (p.slow ? 90 : 700) * dt; if (p.slow) p.vy = Math.min(p.vy, 140);
        p.vx *= p.drag; p.x += p.vx * dt + (p.slow ? Math.sin(p.life * 3 + p.r) * 20 * dt : 0); p.y += p.vy * dt; p.r += p.vr * dt;
        // land on Somya's hair, face and shoulders
        if (false) {
          const dx = (p.x - sx) / F, dy = (p.y - sy) / F;
          if (Math.abs(dx) < .2 && dy > -1.15 && dy < -.42) {
            stuck.push({ dx, dy, r: p.r, c: p.c, s: p.s * .85 });
            parts.splice(i, 1); continue;
          }
          if (dy > -.3) p.stick = false;
        }
      } else if (p.k === 's') { p.vy += 120 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      else if (p.k === 'm') { p.x += (p.vx + Math.sin(p.life * 4 + p.ph) * 14) * dt; p.y += p.vy * dt; p.s += dt * 5; }
      else if (p.k === 'b') { p.x += p.vx * dt; p.y += p.vy * dt; }
      else if (p.k === 'h') { p.x += (p.vx + Math.sin(p.life * 5 + p.ph) * 18) * dt; p.y += p.vy * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      g.save(); g.globalAlpha = clamp(p.life, 0, 1);
      if (p.k === 'c') { g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      else if (p.k === 's') { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(${p.c},1)`; g.beginPath(); g.arc(p.x, p.y, p.s, 0, TAU); g.fill(); }
      else if (p.k === 'm') { g.globalAlpha = clamp(p.life / 2.4, 0, 1) * .35; g.fillStyle = '#cfc6d8'; g.beginPath(); g.arc(p.x, p.y, p.s, 0, TAU); g.fill(); }
      else if (p.k === 'b') { g.globalAlpha = .35; g.fillStyle = '#e8f6ff'; g.beginPath(); g.arc(p.x, p.y, p.s, 0, TAU); g.fill(); }
      else if (p.k === 'h') { g.font = `${p.s}px sans-serif`; g.textAlign = 'center'; g.fillStyle = '#ff6fae'; g.fillText('♥', p.x, p.y); }
      g.restore();
    }
  }
  /* streamers: curly ribbons that fly from each popper and drape over Somya */
  function shootStreamer(from) {
    const to = { dx: (from.x < somya.x ? -1 : 1) * rnd(.25, .5), dy: rnd(-1.55, -1.3) }; // over her head, never on her face
    streamers.push({ x0: from.x, y0: from.y, to, born: T, c: pick(CONF), ph: rnd(0, 6) });
  }
  function drawStreamers() {
    for (let i = streamers.length - 1; i >= 0; i--) {
      const s = streamers[i], age = T - s.born, prog = clamp(age / .6, 0, 1), fade = clamp(1 - (age - 2.2) / .8, 0, 1);
      if (fade <= 0) { streamers.splice(i, 1); continue; }
      const tx = somya.x + s.to.dx * somya.F, ty = somya.y + s.to.dy * somya.F;
      const mx = (s.x0 + tx) / 2, my = Math.min(s.y0, ty) - H * .18;
      g.save(); g.globalAlpha = fade; g.strokeStyle = s.c; g.lineWidth = 2.6; g.lineCap = 'round';
      g.beginPath();
      const n = 40;
      for (let k = 0; k <= n * prog; k++) {
        const u = k / n, a = 1 - u;
        let x = a * a * s.x0 + 2 * a * u * mx + u * u * tx, y = a * a * s.y0 + 2 * a * u * my + u * u * ty + age * age * 30 * u;
        x += Math.sin(u * 30 + s.ph) * 6; y += Math.cos(u * 30 + s.ph) * 4;
        k ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke(); g.restore();
    }
  }

  /* ─────────── main loop ─────────── */
  function frame(now) {
    if (!active) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    T += dt;
    runTimers(dt);
    const b = T / BEAT;

    // poses: Somya first (others reach for her hand)
    updatePose(somya, b, dt);
    people.forEach(p => { if (p !== somya) updatePose(p, b, dt); });

    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.drawImage(bg, 0, 0, W, H);
    drawFairy(T);

    // depth-sorted: people and the table with its cake
    const items = people.map(p => ({ y: p.atSomya ? L.tableDepth - .5 : p.y, draw: () => drawPerson(p) }));
    items.push({ y: L.tableDepth, draw: () => { drawTable(); drawCake(T); drawCandles(); } });
    items.sort((a, c) => a.y - c.y).forEach(it => it.draw());
    drawHeld(somya);

    drawStreamers();
    updateParts(dt);
    drawParts();
    // lights down for the candles
    if (S.dim > 0) { g.fillStyle = `rgba(10,3,22,${S.dim * .62})`; g.fillRect(0, 0, W, H); }
    drawFlames(T);
    if (somya.hold === 'match' && somya.matchTip && S.matchLit) flame(somya.matchTip.x, somya.matchTip.y, L.F * .018, 1, T, 9);
    if (S.flash > 0) { g.fillStyle = `rgba(255,255,255,${S.flash})`; g.fillRect(0, 0, W, H); }
    drawBubbles();
    if (songAt >= 0) karaoke();
  }

  /* ─────────── bar: caption, karaoke, the three buttons ─────────── */
  function caption(text) {
    ui.say.textContent = text;
    gsap.fromTo(ui.say, { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, ease: 'back.out(2)' });
  }
  let kLine = -1;
  function karaoke() {
    const sb = (T - songAt) / SONG_BEAT;
    if (sb > SONG_LEN + 1) return;
    let li = 0;
    SONG_LINES.forEach((l, i) => { if (sb >= l.from - .3) li = i; });
    if (li !== kLine) {
      kLine = li;
      ui.say.innerHTML = SONG_LINES[li].words.map(([w]) => `<span class="ck-w">${w}</span>`).join(' ');
      gsap.fromTo(ui.say, { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .3 });
    }
    const line = SONG_LINES[li];
    [...ui.say.children].forEach((sp, i) => sp.classList.toggle('on', sb >= NOTE_AT[line.from + line.words[i][1]] - .05));
  }
  function setSteps() {
    ui.btns.forEach((btn, i) => {
      const st = busy && steps[i] === 'ready' ? 'busy' : steps[i];
      btn.dataset.state = st;
      btn.disabled = st !== 'ready';
    });
  }

  /* ─────────── the story ─────────── */
  function mode(list, m) { list.forEach(p => { p.mode = m; }); }
  const family = () => people.filter(p => p !== somya);

  async function intro() {
    caption('Here comes the cake! 🎂');
    await wait(.6);
    sfx('whoosh', 1.2);
    await tw(S, { cakeIn: 1 }, 1.1, t => { const n = 7.5625, d1 = 2.75; if (t < 1 / d1) return n * t * t; if (t < 2 / d1) return n * (t -= 1.5 / d1) * t + .75; if (t < 2.5 / d1) return n * (t -= 2.25 / d1) * t + .9375; return n * (t -= 2.625 / d1) * t + .984375; });
    sparkle(L.cx, L.Ty - L.cakeH * .5, 50);
    sfx('chime', ['C6', 'E6', 'G6']);
    mode(family(), 'wow');
    ['wow! 😍', 'so pretty!', 'cake!! 🎂', 'yummy 😋'].forEach((t, i) => say(family()[(i * 3 + 1) % family().length], t, 2));
    say(somya, 'ohhh! 😍', 2);
    await wait(2);
    mode(family(), 'idle');
    steps = ['ready', 'locked', 'locked', 'locked']; setSteps();
    caption('First, tilak & aarti for Somya 🪔');
  }

  /* someone (not Somya) walks somewhere, going round the table instead of through it;
     crossing from one side of the cake to the other, they walk round the front of the table */
  async function stroll(p, x, y) {
    const tl = L.cx - L.tableW / 2 - p.F * .14, tr = L.cx + L.tableW / 2 + p.F * .14;
    const behind = yy => yy < L.tableDepth, inside = xx => xx > tl && xx < tr;
    const path = [];
    if ((p.x < L.cx) !== (x < L.cx)) {
      const e1 = p.x < L.cx ? tl : tr, e2 = x < L.cx ? tl : tr, fy = lerp(L.backY, L.frontY, .3);
      path.push([e1, p.y], [e1, fy], [e2, fy], [e2, y]);
    } else if (behind(p.y) !== behind(y) && (inside(p.x) || inside(x))) {
      const ex = (inside(x) ? x : p.x) < L.cx ? tl : tr;
      path.push([ex, p.y], [ex, y]);
    }
    path.push([x, y]);
    p.moving = true; p.mode = 'walk';
    for (const [px, py] of path) {
      const d = Math.hypot(px - p.x, py - p.y);
      if (d > 1) await tw(p, { x: px, y: py }, Math.max(.2, d / (p.F * 2.4)), t => t);
    }
    p.mode = 'idle';
  }
  async function tilakAarti() {
    busy = true; setSteps();
    caption('Tilak & aarti for Somya 🪔');
    const fam = family();
    mode(fam, 'pranam'); somya.mode = 'pranam';
    sfx('chime', ['C6', 'G6']);
    await wait(.6);
    let back = Promise.resolve();
    for (const [id, line] of AARTI) {
      const p = people.find(q => q.id === id);
      if (!p) continue;
      const name = ((window.PEOPLE || []).find(q => q.id === id) || {}).name || id;
      caption(`${name} — tilak & aarti 🪔`);
      // everyone stands on the same side of her (her right as we look, where Papa stands),
      // turned towards her, so the tilak and aarti are done with the right hand
      const dir = 1;
      p.thali = true;
      // stand on the riser behind the table so their shoulders line up with hers, above the cake
      await stroll(p, L.cx + dir * (somya.F * .3 + p.F * .17), L.somyaY + 1 - .69 * (somya.F - p.F));
      p.atSomya = true;
      somya.lookSide = dir;
      // face her so the right hand is towards her
      p.flip = dir > 0 ? -1 : 1;
      await wait(.2);
      // tilak on her forehead
      p.reachTo = headPoint(somya, TILAK_AT, TILAK_DX); p.mode = 'tilak';
      await wait(.55);
      S.rice++; tw(S, { tilak: 1 }, .2);
      sfx('pling'); sparkle(p.reachTo.x, p.reachTo.y, 6);
      await wait(.35);
      // aarti: two circles round her face, a bell on each
      p.aartiAt = T; p.mode = 'aarti';
      for (let k = 0; k < 2; k++) { sfx('chime', ['A5', 'E6']); await wait(.95); }
      // a blessing, then back to their place (the next one is already on the way)
      p.mode = 'bless';
      say(p, line, 1.9); heart(somya.x, somya.y - somya.F * 1.15);
      await wait(.7);
      p.atSomya = false; p.flip = 1;
      back = stroll(p, p.home.x, p.home.y).then(() => { p.thali = false; p.moving = false; p.mode = 'pranam'; });
      await wait(.25);
    }
    await back;
    somya.lookSide = 0;
    mode(fam, 'idle'); somya.mode = 'idle';
    say(somya, 'thank you everyone 🙏', 2);
    sfx('chime', ['C6', 'E6', 'G6']);
    busy = false; steps[0] = 'done'; steps[1] = 'ready'; setSteps();
    caption('Light the candles, Somya 🕯️');
  }

  async function lightCandles() {
    busy = true; setSteps();
    caption('Lights down… ✨');
    somya.hold = 'match'; somya.mode = 'reach';
    const tgt = { x: L.cx + L.F * .16, y: L.cakeTop - L.F * .32 };
    somya.target = tgt; somya.matchTo = { x: tgt.x + 20, y: tgt.y - 40 };
    tw(S, { dim: 1 }, 1.6);
    await wait(.6);
    sfx('whoosh', .5); S.matchLit = true;
    await wait(.5);
    for (let i = 0; i < CANDLES; i++) {
      const c = candlePos(i), wick = { x: c.x, y: c.tip - 4 };
      const dx = wick.x - L.cx, len = L.F * .15;
      // hold the match so its tip touches the wick
      const handTo = { x: wick.x + (dx > 0 ? len * .55 : len * .35), y: wick.y + len * .8 };
      await tw(tgt, handTo, .45);
      somya.matchTo = wick;
      tw(S.lit, { [i]: 1 }, .35);
      sparkle(wick.x, wick.y, 8);
      sfx('pling');
      await wait(.25);
    }
    S.matchLit = false;
    await tw(tgt, { x: L.cx + L.F * .2, y: L.cakeTop - L.F * .05 }, .4);
    somya.hold = null; somya.mode = 'idle';
    ['ooh ✨', 'aww ♥', 'so pretty 🕯️', 'wow'].forEach((t, i) => say(family()[(i * 2 + 1) % family().length], t, 2));
    busy = false; steps[1] = 'done'; steps[2] = 'ready'; setSteps();
    caption('Make a wish, Somya… then blow! 🌬️');
  }

  async function blowCandles() {
    busy = true; setSteps();
    caption('Close your eyes… make a wish ✨');
    somya.mode = 'wish';
    for (let i = 0; i < 6; i++) { heart(somya.x + rnd(-30, 30), somya.y - somya.F * .9); await wait(.32); }
    mode(family(), 'idle');
    say(somya, 'fffffff… 🌬️', 1.6);
    somya.mode = 'blow';
    sfx('blow', 1.2);
    const mouth = () => ({ x: somya.x, y: somya.y - somya.F * .78 });
    const order = [2, 1, 3, 0, 4];
    let gone = 0;
    for (let k = 0; k < 22; k++) {
      const m = mouth(), c = candlePos(order[Math.min(order.length - 1, Math.floor(k / 4))]);
      breath(m.x, m.y, c.x, c.tip);
      S.wind = Math.min(1, S.wind + .15);
      if (k % 4 === 3 && gone < CANDLES) { const i = order[gone++]; tw(S.lit, { [i]: 0 }, .18); const p = candlePos(i); smoke(p.x, p.tip - 4); }
      await wait(.05);
    }
    while (gone < CANDLES) { const i = order[gone++]; S.lit[i] = 0; const p = candlePos(i); smoke(p.x, p.tip - 4); }
    S.wind = 0;
    await wait(.5);
    // SURPRISE: lights up, party poppers from all around!
    somya.mode = 'idle';
    tw(S, { dim: 0, candles: 0 }, .35);
    S.flash = .55; tw(S, { flash: 0 }, .5);
    mode(family(), 'popper');
    caption('🎉 Surprise! 🎉');
    await wait(.35);
    const fam = family();
    for (let i = 0; i < fam.length; i++) {
      const p = fam[i];
      p.popAt = T;
      if (p.tip) {
        confettiShot(p.tip.x, p.tip.y, somya.x + (p.x < somya.x ? -1 : 1) * somya.F * .3, somya.y - somya.F * 1.45, 34);
        shootStreamer(p.tip);
        sparkle(p.tip.x, p.tip.y, 10);
      }
      sfx('pop');
      await wait(.11);
    }
    rain(140);
    somya.mode = 'laugh';
    say(somya, 'hahaha! 🥳', 2.4);
    await wait(.6);
    mode(fam, 'cheer');
    ['Happy birthday!! 🎉', 'surprise! 🥳', 'yayyy!', '🎉🎉🎉'].forEach((t, i) => say(fam[(i * 3) % fam.length], t, 2));
    await wait(1.8);
    await sing();
    busy = false; steps[2] = 'done'; steps[3] = 'ready'; setSteps();
    caption('Now cut the cake, Somya! 🔪');
  }

  async function sing() {
    const m = MUS();
    m.setMood && m.setMood('silent');
    await wait(.5);
    sfx('sing', SONG, SONG_BEAT, CHORDS, .12);
    songAt = T + .12; kLine = -1;
    mode(family(), 'clap');
    somya.mode = 'sway';
    const fam = family();
    let next = 0;
    while (T - songAt < SONG_LEN * SONG_BEAT + .3) {
      if (T > next) { const p = pick(fam); say(p, pick(['♪', '♫ ♪', '🎶', '♪ la la']), 1.2); heart(somya.x + rnd(-40, 40), somya.y - somya.F * 1.05); next = T + .7; }
      await wait(.1);
    }
    songAt = -1;
    sfx('applause', 3);
    mode(fam, 'cheer');
    say(somya, 'thank you!! ♥', 2.2);
    ['👏👏👏', 'woohoo!', 'love you Somya ♥'].forEach((t, i) => say(fam[(i * 3 + 2) % fam.length], t, 2));
    await wait(2.4);
    m.setMood && m.setMood(null);
    mode(fam, 'idle');
  }

  async function cutCake() {
    busy = true; setSteps();
    caption('Cutting the cake… 🔪');
    const top = L.tier, len = L.F * .16;
    somya.moving = true; somya.mode = 'walk';
    await tw(somya, { x: L.cx + top.w * .2 }, .6);
    somya.hold = 'knife'; somya.mode = 'reach';
    const tgt = { x: L.cx + top.w * .31, y: top.top - len - L.F * .06 };
    somya.target = tgt;
    await wait(.5);
    for (let k = 0; k < 2; k++) {
      tgt.x = L.cx + top.w * (.31 + k * .11);
      await tw(tgt, { y: top.top - len - L.F * .06 }, .2);
      await tw(tgt, { y: top.top + top.h * .3 - len }, .35);
      sparkle(tgt.x, top.top + top.h * .3, 8);
      sfx('chime', ['G5']);
      await tw(tgt, { y: top.top - len - L.F * .06 }, .25);
    }
    await tw(S, { cut: 1 }, .35);
    somya.hold = null; somya.mode = 'idle';
    sfx('applause', 2.2);
    mode(family(), 'wow');
    ['yayyy! 👏', 'woohoo! 🎂', 'cake time!', '👏👏'].forEach((t, i) => say(family()[(i * 2 + 1) % family().length], t, 1.8));
    await wait(1.4);
    // a tray of slices for everyone
    S.tray = SERVE.length; somya.hold = 'tray'; somya.mode = 'tray';
    sparkle(somya.x + somya.F * .06, somya.y - somya.F * .5, 24);
    sfx('chime', ['E6', 'G6', 'C7']);
    mode(family(), 'idle');
    caption('A piece of cake for everyone 🍰');
    await wait(.6);
    for (const id of (L.narrow ? SERVE : SERVE_WIDE)) await serve(people.find(p => p.id === id));
    // back behind the cake
    await walkTo(L.cx, L.somyaY);
    somya.flip = 1; somya.hold = null; somya.mode = 'idle';
    busy = false; steps[3] = 'done'; setSteps();
    await finale();
  }
  async function walkTo(x, y) {
    somya.moving = true;
    somya.flip = x < somya.x ? -1 : 1;
    somya.mode = 'walk';
    const d = Math.hypot(x - somya.x, y - somya.y);
    await tw(somya, { x, y }, Math.max(.3, d / (somya.F * 2.1 / QUICK)), t => t);
    somya.mode = 'tray';
  }
  async function serve(p) {
    const dir = somya.x >= p.x ? 1 : -1; // which side of them she stands
    const sx = p.x + dir * (p.F * .3 + somya.F * .26), sy = p.y + 2;
    // go round the table rather than through it
    const tl = L.cx - L.tableW / 2 - somya.F * .1, tr = L.cx + L.tableW / 2 + somya.F * .1;
    const behind = y => y < L.tableDepth;
    if (behind(somya.y) !== behind(sy) && somya.x > tl && somya.x < tr) await walkTo(somya.x < L.cx ? tl : tr, somya.y);
    if (behind(somya.y) !== behind(sy) && sx > tl && sx < tr) await walkTo(sx < L.cx ? tl : tr, sy);
    await walkTo(sx, sy);
    somya.flip = -dir; // face them
    await wait(.25 * QUICK);
    // offer the tray; they reach and take a plate
    const meet = { x: (somya.x + p.x) / 2, y: p.y - p.F * .55 };
    somya.target = meet; somya.mode = 'give';
    await wait(.35 * QUICK);
    p.reachTo = RIG().handAt(somya, somya.F, somya.pose, 1);
    p.mode = 'take';
    await wait(.45 * QUICK);
    S.tray = Math.max(0, S.tray - 1);
    p.plate = true; p.mode = 'idle';
    sfx('pling');
    say(p, SPOTS[p.id][3], 1.8);
    heart(p.x, p.y - p.F * 1.15);
    somya.mode = 'tray';
    await wait(.55 * QUICK);
  }
  async function finale() {
    caption('Happy birthday, Somya! 🎂');
    mode(people, 'cheer');
    say(somya, 'love you all! ♥', 2.6);
    rain(120);
    sfx('shimmer');
    await wait(1.6);
    showEnd();
  }
  function showEnd() {
    if (ended) return;
    ended = true;
    ui.end.classList.add('is-on');
    root.classList.add('is-ended');
    gsap.fromTo(ui.end, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'back.out(1.6)' });
  }

  /* skip straight to everyone holding cake */
  function skipToEnd() {
    if (ended) { finish(); return; }
    cancelAll();
    busy = false; songAt = -1;
    MUS().setMood && MUS().setMood(null);
    Object.assign(S, { cakeIn: 1, dim: 0, candles: 0, cut: 1, tray: 0, flash: 0, wind: 0, matchLit: false, tilak: 1, rice: Math.max(S.rice, 6) });
    S.lit = S.lit.map(() => 0);
    people.forEach(p => { p.moving = false; p.x = p.home.x; p.y = p.home.y; p.flip = 1; p.flipS = 1; p.plate = p !== somya; p.hold = null; p.thali = false; p.atSomya = false; });
    steps = ['done', 'done', 'done', 'done']; setSteps();
    finale().catch(() => {});
  }

  /* ─────────── DOM + lifecycle ─────────── */
  function build() {
    if (built) return;
    root = document.createElement('div');
    root.className = 'cake-ui';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `
      <canvas class="ck-canvas"></canvas>
      <div class="ck-bar">
        <p class="ck-say" aria-live="polite"></p>
        <div class="ck-btns">
          <button type="button" class="ck-btn" data-i="0"><span class="ck-ico">🪔</span><span class="ck-lbl">Tilak &amp; aarti</span></button>
          <button type="button" class="ck-btn" data-i="1"><span class="ck-ico">🕯️</span><span class="ck-lbl">Light the candles</span></button>
          <button type="button" class="ck-btn" data-i="2"><span class="ck-ico">🌬️</span><span class="ck-lbl">Blow the candles</span></button>
          <button type="button" class="ck-btn" data-i="3"><span class="ck-ico">🔪</span><span class="ck-lbl">Cut the cake</span></button>
        </div>
      </div>
      <button class="ck-skip" type="button">skip <span aria-hidden="true">›</span></button>
      <div class="ck-end">
        <p class="ck-end-kicker">✦ wish made · cake cut ✦</p>
        <h2 class="ck-end-title">The sweetest birthday!</h2>
        <button class="ck-back" type="button">back to the party 🎉</button>
      </div>`;
    const fl = $('.flash');
    fl ? fl.parentNode.insertBefore(root, fl) : document.body.appendChild(root);
    cv = root.querySelector('.ck-canvas');
    g = cv.getContext('2d');
    ui = { bar: root.querySelector('.ck-bar'), say: root.querySelector('.ck-say'), btns: [...root.querySelectorAll('.ck-btn')], end: root.querySelector('.ck-end') };
    const acts = [tilakAarti, lightCandles, blowCandles, cutCake];
    ui.btns.forEach((btn, i) => btn.addEventListener('click', () => { if (steps[i] !== 'ready' || busy) return; run(acts[i]); }));
    root.querySelector('.ck-skip').addEventListener('click', skipToEnd);
    root.querySelector('.ck-back').addEventListener('click', finish);
    addEventListener('resize', () => { if (active) layout(); });

    ['somya', ...Object.keys(SPOTS)].forEach((id, i) => {
      people.push({ id, fig: RIG().makeFigure(id), F: 100, x: 0, y: 0, seed: i, mode: 'idle', flip: 1, flipS: 1, blend: 1, pose: null, from: null, lastMode: null });
    });
    people.forEach(p => { Object.defineProperty(p, 'c', { get() { return p.fig.c; } }); });
    somya = people[0];
    built = true;
  }
  function reset() {
    cancelAll();
    Object.assign(S, { cakeIn: 0, dim: 0, candles: 1, cut: 0, tray: 0, flash: 0, wind: 0, matchLit: false, lit: new Array(CANDLES).fill(0), tilak: 0, rice: 0 });
    parts.length = 0; streamers.length = 0; bubbles.length = 0; stuck = []; drapes = [];
    people.forEach(p => { p.mode = 'idle'; p.plate = false; p.thali = false; p.atSomya = false; p.lookSide = 0; p.hold = null; p.flip = 1; p.flipS = 1; p.moving = false; p.pose = null; p.from = null; p.lastMode = null; });
    steps = ['locked', 'locked', 'locked', 'locked']; busy = false; songAt = -1; ended = false; T = 0;
    ui.end.classList.remove('is-on'); root.classList.remove('is-ended'); gsap.set(ui.end, { autoAlpha: 0 });
    ui.say.textContent = '';
    setSteps();
  }

  function play(done) {
    build();
    onDone = done;
    reset();
    window.Audience && window.Audience.hide();
    const flash = $('.flash');
    gsap.timeline()
      .to(flash, { autoAlpha: 1, duration: .4, ease: 'power2.in' })
      .add(() => {
        active = true;
        document.body.classList.add('in-cake');
        root.setAttribute('aria-hidden', 'false');
        layout();
        last = performance.now();
        raf = requestAnimationFrame(frame);
        run(intro);
      })
      .to(flash, { autoAlpha: 0, duration: .8, ease: 'power2.out', delay: .1 });
  }
  function finish() {
    if (!active) return;
    const flash = $('.flash');
    gsap.timeline()
      .to(flash, { autoAlpha: 1, duration: .45, ease: 'power2.in' })
      .add(() => {
        cancelAll();
        active = false;
        cancelAnimationFrame(raf);
        document.body.classList.remove('in-cake');
        root.setAttribute('aria-hidden', 'true');
        MUS().setMood && MUS().setMood(null);
        const cb = onDone; onDone = null;
        cb && cb();
      })
      .to(flash, { autoAlpha: 0, duration: .8, ease: 'power2.out', delay: .1 });
  }

  return {
    play, paintRoom,
    skip() { if (active) skipToEnd(); },
    get active() { return active; },
  };
})();
