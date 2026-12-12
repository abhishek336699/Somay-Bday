/* ──────────────────────────────────────────────────────────────────────────────
   "Let's play the quiz": a glittering spin-the-wheel in the same decorated room
   as the cake. Eight slices, one per family member, Somya in the middle. Somya
   presses the button, the wheel picks whose turn it is (each person once), a
   question in Hindi appears with a "share a memory" prompt, she taps "हो गया",
   their slice gets a tick, and she spins again.
   ────────────────────────────────────────────────────────────────────────────── */
window.BirthdayQuiz = (function () {
  const gsap = window.gsap;
  const $ = s => document.querySelector(s);
  const TAU = Math.PI * 2, D = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const RIG = () => window.BirthdayDance.rig;
  const MUS = () => window.BirthdayMusic || {};
  const sfx = (name, ...a) => { const m = MUS(); m[name] && m[name](...a); };
  const HI = "'Kohinoor Devanagari', 'Noto Sans Devanagari', 'Mangal', Fredoka, sans-serif";

  /* ── the turns: Hindi name, the question exactly as written in quiz.docx, slice colour ── */
  const TURNS = [
    { id: 'mumma', name: 'मम्मी', q: 'Beti  ke college kaa naam aur course ka naam bataiye?', col: '#ff6fae' },
    { id: 'papa', name: 'पापा', q: 'Beti ke college mein kis year se kis year tak padhayi ki hai ? Admission kaunse month aur kaun saal mein huya tha?', col: '#ffc94d' },
    { id: 'bhaiya', name: 'भैया', q: 'Sweety se pahli baar rakhi kab bandhwaye the aur kya gift diye the ?', col: '#5fd0b5' },
    { id: 'sejal', name: 'सेजल', q: 'Sweety didi ka favourite song kaun sa hai jis per wo sabse ache dance karti hai?', col: '#a98ce6' },
    { id: 'mamaji', name: 'मामाजी', q: 'Sweety patna mein kaun kaun school mein padhi hai sabka naam bataiye', col: '#ff8a5c' },
    { id: 'mamiji', name: 'मामीजी', q: 'Sweety ko aap pahli baar kab dekhi thi?', col: '#4fb8ff' },
    { id: 'babu', name: 'बाबू', q: 'Dida ke pass kitna credit card hai aur sabka kitna limit hai?', col: '#f78fb3' },
    { id: 'bubu', name: 'बुबू', q: 'Aaj tak sweety didi kitna baar birthday manayi hai ?', col: '#8fd14f' },
    // the newly invited relatives (placeholder questions until the real ones come in)
    { id: 'nani', name: 'नानीजी', q: 'Bachpan mein Sweety ki sabse badi shararat kaun si thi?', col: '#e7a35b' },
    { id: 'bademama', name: 'बड़े मामाजी', q: 'Sweety ka sabse favourite khana kya hai?', col: '#6f8fd8' },
    { id: 'badimami', name: 'बड़ी मामीजी', q: 'Sweety ka favourite rang kaun sa hai?', col: '#e0679a' },
    { id: 'mausa', name: 'मौसाजी', q: 'Sweety ne B.Tech kis college se kiya tha?', col: '#49b6a0' },
    { id: 'mausi', name: 'मौसीजी', q: 'Sweety abhi kis sheher mein rehti hai aur kahaan kaam karti hai?', col: '#c58be0' },
    { id: 'shibu', name: 'शिबू', q: 'Sweety didi ki sabse favourite movie kaun si hai?', col: '#3fb0c9' },
    { id: 'noddy', name: 'नॉडी', q: "Sweety didi ne Master's kis university se kiya?", col: '#f08a4b' },
  ];
  const MEMORY = 'अब सौम्या के साथ जुड़ी अपनी कोई प्यारी याद सबके साथ शेयर कीजिए 💭';
  const N = TURNS.length, SEG = 360 / N;

  // where the family stands, both sides of the wheel: [x, row (0 back / 1 front), scale]
  const SPOTS = {
    nani: [.045, 0, .78], mumma: [.12, 0, .78], papa: [.195, 0, .78], bademama: [.27, 0, .78],
    sejal: [.07, 1, .9], babu: [.15, 1, .9], shibu: [.23, 1, .9],
    badimami: [.73, 0, .78], mamaji: [.805, 0, .78], mamiji: [.88, 0, .78], mausi: [.955, 0, .78],
    noddy: [.69, 1, .9], bhaiya: [.77, 1, .9], bubu: [.85, 1, .9], mausa: [.93, 1, .9],
  };
  // a busier wheel gets smaller faces and names
  const FACE_R = N > 10 ? .115 : .17, FACE_AT = N > 10 ? .65 : .6, NAME_F = N > 10 ? .06 : .085;
  const SONG = 'Saumya_Ka_Jashn.mp3';

  let root, cv, g, bg, wheelCv, ui = {};
  let active = false, built = false, raf = 0, last = 0, T = 0, onDone = null;
  let W = 0, H = 0, DPR = 1, L = {};
  let angle = 0, vel = 0, spinning = false, spin = null, lastSeg = 0, kick = 0, party = 0;
  let done = new Set(), current = -1, ended = false, faces = {}, discs = {};
  const people = [], parts = [], bubbles = [];
  let glitter = [];
  let audio = null, ctl = null;

  /* ─────────── layout ─────────── */
  function layout() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    const narrow = W < 760;
    const R = narrow ? Math.min(W * .4, H * .2) : Math.min(H * .27, W * .17);
    L = {
      narrow, R,
      cx: W / 2, cy: narrow ? H * .36 : H * .47,
      F: narrow ? Math.min(H * .2, W * .26) : Math.min(H * .3, W * .17),
      wallY: H * (narrow ? .5 : .58),
      backY: H * (narrow ? .74 : .78),
      frontY: narrow ? H - (ui.bar ? ui.bar.offsetHeight : 90) - 12 : H * .975,
    };
    L.Ty = L.cy + R * .4; L.cakeH = 0; // spotlight centre for the shared room painter
    bg = window.BirthdayCake.paintRoom(W, H, DPR, L);
    people.forEach(p => {
      const [x, row, sc] = SPOTS[p.id];
      p.x = W * (L.narrow ? (x < .5 ? x * .9 : 1 - (1 - x) * .9) : x);
      p.y = row ? L.frontY : L.backY;
      p.F = L.F * sc;
    });
    glitter = Array.from({ length: 46 }, () => ({ a: rnd(0, TAU), r: Math.sqrt(Math.random()) * 1.25, ph: rnd(0, TAU), sp: rnd(1.5, 4), s: rnd(.5, 1) }));
    paintWheel();
  }

  /* ─────────── the wheel face (cached; repainted when a slice gets its tick) ─────────── */
  function faceOf(id) {
    if (faces[id]) return faces[id];
    const p = (window.PEOPLE || []).find(x => x.id === id);
    const img = new Image();
    if (p) img.src = p.src;
    img.onload = () => { if (active) paintWheel(); };
    return (faces[id] = img);
  }
  function drawFace(c, id, x, y, r) {
    const img = faceOf(id), cast = RIG().CAST[id];
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.closePath();
    c.fillStyle = '#fff'; c.fill();
    c.clip();
    if (img.complete && img.naturalWidth) {
      const iw = img.naturalWidth, ih = img.naturalHeight, side = ih * .62;
      const sx = cast.cx * iw - side / 2, sy = Math.max(0, (cast.chin - .42) * ih);
      c.drawImage(img, sx, sy, side, side, x - r, y - r, r * 2, r * 2);
    }
    c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, r * .12);
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  }
  function paintWheel() {
    const R = L.R, S = Math.ceil(R * 2.3);
    wheelCv = document.createElement('canvas');
    wheelCv.width = Math.round(S * DPR); wheelCv.height = Math.round(S * DPR);
    const c = wheelCv.getContext('2d');
    c.scale(DPR, DPR); c.translate(S / 2, S / 2);
    TURNS.forEach((tn, i) => {
      const a0 = (i * SEG - 90) * D, a1 = ((i + 1) * SEG - 90) * D, mid = (a0 + a1) / 2;
      const gr = c.createRadialGradient(0, 0, R * .2, 0, 0, R);
      gr.addColorStop(0, '#fff'); gr.addColorStop(.35, tn.col); gr.addColorStop(1, shade(tn.col, -18));
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath(); c.fill();
      // sparkly divider
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = Math.max(2, R * .012);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a0) * R, Math.sin(a0) * R); c.stroke();
      // name along the slice (faces are drawn upright every frame)
      c.save(); c.rotate(mid);
      c.translate(R * .88, 0); c.rotate(Math.PI / 2);
      c.font = `700 ${Math.round(R * NAME_F)}px ${HI}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = Math.max(2, R * .02); c.strokeStyle = 'rgba(80,20,60,.65)'; c.strokeText(tn.name, 0, 0);
      c.fillStyle = '#fff'; c.fillText(tn.name, 0, 0);
      c.restore();
      if (done.has(i)) {
        // already had their turn: dimmed (the tick is drawn with the face)
        c.fillStyle = 'rgba(40,20,50,.45)';
        c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath(); c.fill();
      }
    });
    // gold rim
    discs = {};
    TURNS.forEach(tn => {
      const r = R * FACE_R, S2 = Math.ceil(r * 2.4), d = document.createElement('canvas');
      d.width = Math.round(S2 * DPR); d.height = Math.round(S2 * DPR);
      const dc = d.getContext('2d'); dc.scale(DPR, DPR);
      drawFace(dc, tn.id, S2 / 2, S2 / 2, r);
      discs[tn.id] = { cv: d, S: S2 };
    });
    const rim = c.createLinearGradient(-R, -R, R, R);
    rim.addColorStop(0, '#fff3c4'); rim.addColorStop(.3, '#e9b949'); rim.addColorStop(.6, '#fff0b3'); rim.addColorStop(1, '#c8922a');
    c.strokeStyle = rim; c.lineWidth = R * .1;
    c.beginPath(); c.arc(0, 0, R + R * .04, 0, TAU); c.stroke();
  }
  function shade(hex, pct) {
    const n = parseInt(hex.slice(1), 16), f = 1 + pct / 100;
    const r = clamp(Math.round((n >> 16) * f), 0, 255), gg = clamp(Math.round(((n >> 8) & 255) * f), 0, 255), b = clamp(Math.round((n & 255) * f), 0, 255);
    return `rgb(${r},${gg},${b})`;
  }

  /* ─────────── per-frame wheel: stand, lights, glitter, hub, pointer ─────────── */
  function drawWheel(t) {
    const { cx, cy, R } = L;
    // stand
    g.fillStyle = '#c8922a';
    g.beginPath(); g.moveTo(cx - R * .08, cy); g.lineTo(cx + R * .08, cy); g.lineTo(cx + R * .14, cy + R * 1.45); g.lineTo(cx - R * .14, cy + R * 1.45); g.closePath(); g.fill();
    g.fillStyle = '#e9b949'; g.beginPath(); g.ellipse(cx, cy + R * 1.47, R * .5, R * .1, 0, 0, TAU); g.fill();
    // glow behind the wheel
    g.save(); g.globalCompositeOperation = 'lighter';
    const hal = g.createRadialGradient(cx, cy, R * .8, cx, cy, R * 1.6);
    hal.addColorStop(0, `rgba(255,190,230,${.25 + .2 * party})`); hal.addColorStop(1, 'rgba(255,190,230,0)');
    g.fillStyle = hal; g.fillRect(cx - R * 1.7, cy - R * 1.7, R * 3.4, R * 3.4);
    g.restore();
    // the wheel itself
    g.save(); g.translate(cx, cy); g.rotate(angle * D);
    const S = wheelCv.width / DPR;
    g.drawImage(wheelCv, -S / 2, -S / 2, S, S);
    // highlight the chosen slice
    if (current >= 0 && !spinning) {
      const a0 = (current * SEG - 90) * D, a1 = ((current + 1) * SEG - 90) * D;
      g.fillStyle = `rgba(255,255,255,${.18 + .14 * Math.sin(t * 8)})`;
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a0, a1); g.closePath(); g.fill();
    }
    g.restore();
    // faces, always upright
    TURNS.forEach((tn, i) => {
      const a = ((i + .5) * SEG - 90 + angle) * D, x = cx + Math.cos(a) * R * FACE_AT, y = cy + Math.sin(a) * R * FACE_AT;
      const dsc = discs[tn.id];
      if (dsc) { g.globalAlpha = done.has(i) ? .6 : 1; g.drawImage(dsc.cv, x - dsc.S / 2, y - dsc.S / 2, dsc.S, dsc.S); g.globalAlpha = 1; }
      if (done.has(i)) {
        const tx = x + R * FACE_R * .7, ty = y - R * FACE_R * .7;
        g.fillStyle = '#2bbf6a'; g.beginPath(); g.arc(tx, ty, R * .075, 0, TAU); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = R * .022; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(tx - R * .035, ty); g.lineTo(tx - R * .01, ty + R * .025); g.lineTo(tx + R * .035, ty - R * .03); g.stroke();
      }
    });
    // glitter twinkling over the wheel
    g.save(); g.globalCompositeOperation = 'lighter';
    glitter.forEach(s => {
      const k = Math.max(0, Math.sin(t * s.sp + s.ph)) ** 3 * (spinning ? 1 : .8);
      if (k < .05) return;
      const x = cx + Math.cos(s.a + angle * D * .3) * s.r * R, y = cy + Math.sin(s.a + angle * D * .3) * s.r * R;
      star(x, y, R * .045 * s.s * (.5 + k), `rgba(255,250,220,${k})`);
    });
    g.restore();
    // bulbs on the rim: chase, faster while spinning, flashing on a win
    const nb = 24, br = R * 1.04;
    for (let i = 0; i < nb; i++) {
      const a = (i / nb) * TAU + angle * D;
      const x = cx + Math.cos(a) * br, y = cy + Math.sin(a) * br;
      let on;
      if (party > 0) on = (i + Math.floor(t * 7)) % 2 === 0;
      else if (spinning) on = (i + Math.floor(t * (6 + Math.abs(vel) / 60))) % 3 === 0;
      else on = (i + Math.floor(t * 3)) % 4 === 0 || Math.sin(t * 2 + i * 1.3) > .85;
      const col = ['255,211,110', '255,111,174', '255,255,255'][i % 3];
      g.fillStyle = on ? `rgb(${col})` : 'rgba(120,80,60,.9)';
      g.beginPath(); g.arc(x, y, R * .028, 0, TAU); g.fill();
      if (on) {
        g.save(); g.globalCompositeOperation = 'lighter';
        const rg = g.createRadialGradient(x, y, 0, x, y, R * .11);
        rg.addColorStop(0, `rgba(${col},.75)`); rg.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = rg; g.fillRect(x - R * .11, y - R * .11, R * .22, R * .22);
        g.restore();
      }
    }
    // hub: Somya, upright, with a crown
    const hr = R * .25;
    const hg = g.createRadialGradient(cx, cy, hr * .8, cx, cy, hr * 1.25);
    hg.addColorStop(0, '#fff3c4'); hg.addColorStop(1, '#c8922a');
    g.fillStyle = hg; g.beginPath(); g.arc(cx, cy, hr * 1.22, 0, TAU); g.fill();
    drawFace(g, 'somya', cx, cy, hr);
    const cw = hr * .9, ct = cy - hr * 1.18;
    g.fillStyle = '#ffd36e'; g.strokeStyle = '#b8860b'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(cx - cw / 2, ct + hr * .22); g.lineTo(cx - cw / 2, ct - hr * .1); g.lineTo(cx - cw / 4, ct + hr * .08); g.lineTo(cx, ct - hr * .22); g.lineTo(cx + cw / 4, ct + hr * .08); g.lineTo(cx + cw / 2, ct - hr * .1); g.lineTo(cx + cw / 2, ct + hr * .22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ff6fae'; g.beginPath(); g.arc(cx, ct, hr * .06, 0, TAU); g.fill();
    // pointer at the top, flicks on every peg
    const px = cx, py = cy - R * 1.14, pk = kick * 18 * D;
    g.save(); g.translate(px, py); g.rotate(-pk);
    g.fillStyle = '#e8364f'; g.strokeStyle = '#fff'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-R * .09, -R * .05); g.lineTo(R * .09, -R * .05); g.lineTo(0, R * .16); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd36e'; g.beginPath(); g.arc(0, -R * .03, R * .05, 0, TAU); g.fill();
    g.restore();
  }
  function star(x, y, s, col) {
    g.fillStyle = col;
    g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? s * .28 : s; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    g.closePath(); g.fill();
  }

  /* fairy lights along the wall (same as the cake room) */
  function drawFairy(t) {
    const y0 = L.wallY - H * .2;
    for (let i = 0; i < 34; i++) {
      const u = (i + .5) / 34, x = u * W, y = y0 + Math.sin(u * Math.PI * 3) * H * .03;
      const k = .5 + .5 * Math.sin(t * 2.4 + i * 1.7);
      const c = ['255,211,110', '255,111,174', '126,224,195'][i % 3];
      g.fillStyle = `rgba(${c},${.35 + .65 * k})`; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill();
      g.fillStyle = `rgba(${c},${.12 * k})`; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill();
    }
  }

  /* ─────────── the family, dancing around ─────────── */
  function groove(b, seed) {
    const s = Math.sin((b + seed * .37) * Math.PI), c = Math.cos((b + seed * .37) * Math.PI);
    return { bx: s * .02, by: -Math.abs(s) * .015, tilt: s * .04, head: s * .1, sL: 20 + Math.abs(s) * 30, eL: 40, sR: 20 + Math.abs(c) * 30, eR: 40, lL: 6, lR: 6, kL: 8 * Math.abs(s), kR: 8 * Math.abs(c) };
  }
  function poseFor(p, b) {
    const R = RIG();
    if (p.mode === 'wow') { const w = Math.sin(T * 9) * 16; return R.full({ sL: 158 + w, eL: 12, sR: 158 - w, eR: 12, by: -Math.abs(Math.sin(T * 6)) * .05, head: Math.sin(T * 5) * .1 }); }
    if (p.mode === 'clap') { const k = Math.pow(Math.max(0, Math.cos(T * 7)), 6), e = -80 - 28 * k; return R.full({ sL: 32, eL: e, sR: 32, eR: e, by: -Math.abs(Math.sin(T * 3.5)) * .012, head: Math.sin(T * 2 + p.seed) * .1 }); }
    if (p.mode === 'cheer') { const w = Math.sin(b * TAU) * 14; return R.full({ sL: 155 + w, eL: 10, sR: 155 - w, eR: 10, by: -Math.abs(Math.sin(b * Math.PI)) * .035 }); }
    // everyone else: the dance-floor routine, all together and on the beat (gently)
    const mv = R.choreoAt ? R.choreoAt(b) : 'idle';
    const P = R.full((R.MOVES[mv] || R.MOVES.idle)(b, .55));
    const G = groove(b, 0);
    return R.mixPose(R.full(G), P, .6);
  }
  function drawPeople(dt) {
    // beats follow the song while it plays (same mp3 as Play song: 93.75 bpm), else a steady groove
    const R = RIG(), b = audio && !audio.paused ? (audio.currentTime - .56) / .64 : T / .64;
    people.slice().sort((a, c) => a.y - c.y).forEach(p => {
      const P = poseFor(p, b);
      if (p.lastMode !== p.mode) { p.from = p.pose; p.lastMode = p.mode; p.blend = 0; }
      p.blend = Math.min(1, p.blend + dt / .3);
      p.pose = p.from && p.blend < 1 ? R.mixPose(p.from, P, ease(p.blend)) : P;
      p.fig.x = p.x; p.fig.y = p.y; p.fig.t = T;
      if (p.spot > 0) {
        g.save(); g.globalCompositeOperation = 'lighter';
        const rg = g.createRadialGradient(p.x, p.y - p.F * .6, 0, p.x, p.y - p.F * .6, p.F);
        rg.addColorStop(0, `rgba(255,230,160,${.35 * p.spot})`); rg.addColorStop(1, 'rgba(255,230,160,0)');
        g.fillStyle = rg; g.fillRect(p.x - p.F, p.y - p.F * 1.6, p.F * 2, p.F * 2);
        g.restore();
      }
      R.drawFigure(g, p.fig, p.pose, p.F);
      if (p.ticked) {
        const x = p.x + p.F * .2, y = p.y - p.F * 1.12;
        g.fillStyle = '#2bbf6a'; g.beginPath(); g.arc(x, y, p.F * .055, 0, TAU); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = p.F * .016; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x - p.F * .025, y); g.lineTo(x - p.F * .005, y + p.F * .02); g.lineTo(x + p.F * .028, y - p.F * .022); g.stroke();
      }
    });
  }
  function say(p, text, dur = 2) { bubbles.push({ p, text, until: T + dur, born: T }); }
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function drawBubbles() {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const bb = bubbles[i];
      if (T > bb.until) { bubbles.splice(i, 1); continue; }
      const p = bb.p, k = clamp((T - bb.born) / .2, 0, 1), out = clamp((bb.until - T) / .25, 0, 1);
      g.save(); g.globalAlpha = Math.min(k, out);
      g.translate(p.x, p.y - p.F * 1.2 - 6);
      g.font = `600 ${Math.round(clamp(p.F * .08, 12, 17))}px ${HI}`;
      const w = g.measureText(bb.text).width + 22, h = clamp(p.F * .13, 24, 32);
      g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10;
      rr(-w / 2, -h, w, h, h / 2); g.fill(); g.shadowBlur = 0;
      g.beginPath(); g.moveTo(-6, -2); g.lineTo(0, 8); g.lineTo(6, -2); g.fill();
      g.fillStyle = '#5a2470'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(bb.text, 0, -h / 2 + 1);
      g.restore();
    }
  }

  /* ─────────── confetti ─────────── */
  const CONF = ['#ff6fae', '#ffd36e', '#7ee0c3', '#b9a2e6', '#ff9a6e', '#ffffff', '#5fd0ff'];
  function burst(x, y, n) {
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(150, 520); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, r: rnd(0, 6), vr: rnd(-10, 10), c: pick(CONF), s: rnd(5, 9), life: rnd(2.2, 3.4) }); }
  }
  function rain(n) { for (let i = 0; i < n; i++) parts.push({ x: rnd(0, W), y: rnd(-H * .5, -10), vx: rnd(-20, 20), vy: rnd(60, 150), r: rnd(0, 6), vr: rnd(-6, 6), c: pick(CONF), s: rnd(5, 9), life: 7, slow: true }); }
  function drawParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0 || p.y > H + 20) { parts.splice(i, 1); continue; }
      if (p.slow) { p.vy = Math.min(140, p.vy + 60 * dt); p.x += (p.vx + Math.sin(p.life * 3 + p.r) * 25) * dt; }
      else { p.vy += 600 * dt; p.vx *= .99; p.x += p.vx * dt; }
      p.y += p.vy * dt; p.r += p.vr * dt;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = clamp(p.life, 0, 1);
      g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore();
    }
  }

  /* ─────────── main loop ─────────── */
  function frame(now) {
    if (!active) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    T += dt;
    // spin physics: an eased tween from start to the chosen slice
    if (spin) {
      const k = clamp((T - spin.t0) / spin.dur, 0, 1), e = 1 - Math.pow(1 - k, 4);
      const prev = angle;
      angle = spin.from + (spin.to - spin.from) * e;
      vel = (angle - prev) / Math.max(dt, 1e-3);
      if (k >= 1) { const s = spin; spin = null; vel = 0; s.done(); }
    }
    // a click each time a peg passes the pointer
    const seg = Math.floor(angle / SEG);
    if (seg !== lastSeg) { lastSeg = seg; kick = 1; sfx('tick'); }
    kick = Math.max(0, kick - dt * 7);
    party = Math.max(0, party - dt * .45);
    if (audio) ctl.set(!audio.paused);

    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.drawImage(bg, 0, 0, W, H);
    drawFairy(T);
    drawWheel(T);
    drawPeople(dt);
    drawParts(dt);
    drawBubbles();
  }

  /* ─────────── turns ─────────── */
  function caption(text) {
    ui.say.textContent = text;
    gsap.fromTo(ui.say, { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, ease: 'back.out(2)' });
  }
  function personOf(i) { return people.find(p => p.id === TURNS[i].id); }
  function spinWheel() {
    if (spinning || ended || done.size >= N) return;
    const left = TURNS.map((_, i) => i).filter(i => !done.has(i));
    const target = pick(left);
    spinning = true; current = -1;
    ui.spin.disabled = true;
    people.forEach(p => { p.mode = 'clap'; p.spot = 0; });
    caption('घूम रहा है… 🎡✨');
    sfx('whoosh', 1.4);
    // land the middle of the target slice (with a little wobble) under the pointer
    const jitter = rnd(-SEG * .3, SEG * .3);
    const want = -((target + .5) * SEG + jitter);
    let to = angle + 360 * Math.round(rnd(5, 7));
    to += (((want - to) % 360) + 360) % 360;
    spin = { from: angle, to, t0: T, dur: rnd(4.6, 5.6), done: () => landed(target) };
  }
  function landed(i) {
    spinning = false; current = i; party = 1;
    const p = personOf(i), tn = TURNS[i];
    burst(L.cx, L.cy - L.R, 90);
    burst(p.x, p.y - p.F, 40);
    sfx('chime', ['C6', 'E6', 'G6', 'C7']);
    sfx('applause', 1.6);
    people.forEach(o => { o.mode = o === p ? 'wow' : 'clap'; });
    p.spot = 1;
    say(p, 'मेरी बारी! 🙋', 2.2);
    caption(`${tn.name} की बारी! 🎉`);
    gsap.delayedCall(1.3, () => openCard(i));
  }
  function openCard(i) {
    if (!active || ended) return;
    const tn = TURNS[i], src = ((window.PEOPLE || []).find(x => x.id === tn.id) || {}).src || '';
    ui.cImg.src = src;
    ui.cName.textContent = `${tn.name} की बारी!`;
    ui.cNum.textContent = `बारी ${done.size + 1} / ${N}`;
    ui.cQ.textContent = tn.q;
    ui.cMem.textContent = MEMORY;
    root.classList.add('is-card');
    // GSAP takes over the CSS centring, so it keeps the -50%/-50% itself
    gsap.fromTo(ui.card, { autoAlpha: 0, scale: .85, y: 20, xPercent: -50, yPercent: -50 }, { autoAlpha: 1, scale: 1, y: 0, xPercent: -50, yPercent: -50, duration: .55, ease: 'back.out(1.7)' });
    gsap.fromTo(ui.shade, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4 });
    setTimeout(() => ui.cDone.focus({ preventScroll: true }), 400);
  }
  function finishTurn() {
    if (current < 0 || !root.classList.contains('is-card')) return;
    const i = current, p = personOf(i);
    gsap.to(ui.card, { autoAlpha: 0, scale: .9, duration: .35 });
    gsap.to(ui.shade, { autoAlpha: 0, duration: .35, onComplete: () => root.classList.remove('is-card') });
    done.add(i); p.ticked = true; p.spot = 0;
    paintWheel(); renderChips();
    sfx('pling');
    say(p, pick(['♥ हैप्पी बर्थडे सौम्या!', 'लव यू सौम्या ♥', '🥰', '🎉']), 2);
    people.forEach(o => { o.mode = 'dance'; });
    current = -1;
    if (done.size >= N) { allDone(); return; }
    ui.spin.disabled = false;
    caption(`सौम्या, फिर से घुमाओ! 🎡  (${N - done.size} बाक़ी)`);
  }
  function allDone() {
    ui.spin.disabled = true;
    caption('सबकी बारी पूरी हुई! 🎉');
    people.forEach(o => { o.mode = 'cheer'; });
    party = 1; rain(160); burst(L.cx, L.cy, 120);
    sfx('applause', 3); sfx('shimmer');
    gsap.delayedCall(1.6, showEnd);
  }
  function showEnd() {
    if (ended || !active) return;
    ended = true;
    root.classList.add('is-ended');
    gsap.fromTo(ui.end, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'back.out(1.6)' });
  }
  function renderChips() {
    ui.chips.innerHTML = TURNS.map((tn, i) => `<span class="qz-chip${done.has(i) ? ' is-done' : ''}" title="${tn.name}"><img alt="" src="${((window.PEOPLE || []).find(x => x.id === tn.id) || {}).src || ''}"><b>${tn.name}</b></span>`).join('');
  }

  /* ─────────── the song (same mp3 as Play song) ─────────── */
  function songToggle() {
    if (!audio) { audio = new Audio(SONG); audio.addEventListener('ended', () => MUS().setMood && MUS().setMood(null)); }
    audio.muted = !!MUS().muted;
    if (audio.paused) { const p = audio.play(); p && p.catch(() => {}); MUS().setMood && MUS().setMood('silent'); }
    else { audio.pause(); MUS().setMood && MUS().setMood(null); }
  }
  function songRestart() {
    if (!audio) { songToggle(); return; }
    audio.currentTime = 0; audio.muted = !!MUS().muted;
    const p = audio.play(); p && p.catch(() => {});
    MUS().setMood && MUS().setMood('silent');
  }

  /* ─────────── DOM + lifecycle ─────────── */
  function build() {
    if (built) return;
    root = document.createElement('div');
    root.className = 'quiz-ui';
    root.setAttribute('aria-hidden', 'true');
    root.setAttribute('lang', 'hi');
    root.innerHTML = `
      <canvas class="qz-canvas"></canvas>
      <div class="qz-chips" aria-label="किसकी बारी हो चुकी है"></div>
      <div class="qz-bar">
        <p class="qz-say" aria-live="polite"></p>
        <button type="button" class="qz-spin">पहिया घुमाओ! 🎡</button>
      </div>
      <div class="qz-shade"></div>
      <div class="qz-card" role="dialog" aria-modal="true" aria-labelledby="qz-name">
        <p class="qz-num"></p>
        <div class="qz-who"><img class="qz-img" alt=""><h2 class="qz-name" id="qz-name"></h2></div>
        <p class="qz-label">सवाल</p>
        <p class="qz-q"></p>
        <p class="qz-verify">✔ सौम्या जवाब वेरिफ़ाई करेगी</p>
        <div class="qz-mem"><span class="qz-mem-ico" aria-hidden="true">💭</span><p class="qz-mem-txt"></p></div>
        <button type="button" class="qz-done">हो गया ✓</button>
      </div>
      <button class="qz-skip" type="button" lang="en">skip <span aria-hidden="true">›</span></button>
      <div class="qz-end">
        <p class="qz-end-kicker">✦ सबकी बारी पूरी ✦</p>
        <h2 class="qz-end-title">क्या शानदार पार्टी थी! 🎂</h2>
        <button class="qz-back" type="button">वापस पार्टी में 🎉</button>
      </div>`;
    const fl = $('.flash');
    fl ? fl.parentNode.insertBefore(root, fl) : document.body.appendChild(root);
    cv = root.querySelector('.qz-canvas');
    g = cv.getContext('2d');
    ui = {
      bar: root.querySelector('.qz-bar'), say: root.querySelector('.qz-say'), spin: root.querySelector('.qz-spin'),
      chips: root.querySelector('.qz-chips'), shade: root.querySelector('.qz-shade'), card: root.querySelector('.qz-card'),
      cImg: root.querySelector('.qz-img'), cName: root.querySelector('.qz-name'), cNum: root.querySelector('.qz-num'),
      cQ: root.querySelector('.qz-q'), cMem: root.querySelector('.qz-mem-txt'), cDone: root.querySelector('.qz-done'),
      end: root.querySelector('.qz-end'),
    };
    ui.spin.addEventListener('click', spinWheel);
    ui.cDone.addEventListener('click', finishTurn);
    root.querySelector('.qz-skip').addEventListener('click', skip);
    root.querySelector('.qz-back').addEventListener('click', finish);
    ctl = window.SongControls({ onToggle: songToggle, onRestart: songRestart });
    root.appendChild(ctl.el);
    addEventListener('resize', () => { if (active) layout(); });
    const snd = $('.sound');
    snd && snd.addEventListener('click', () => setTimeout(() => { if (audio) audio.muted = !!MUS().muted; }, 0));
    TURNS.forEach((tn, i) => people.push({ id: tn.id, fig: RIG().makeFigure(tn.id), seed: i, mode: 'dance', x: 0, y: 0, F: 100, spot: 0, pose: null, from: null, lastMode: null, blend: 1 }));
    built = true;
  }
  function reset() {
    done = new Set(); current = -1; ended = false; spinning = false; spin = null; party = 0; T = 0;
    angle = rnd(0, 360); lastSeg = Math.floor(angle / SEG);
    parts.length = 0; bubbles.length = 0;
    people.forEach(p => { p.mode = 'dance'; p.ticked = false; p.spot = 0; p.pose = null; p.from = null; p.lastMode = null; });
    root.classList.remove('is-card', 'is-ended');
    gsap.set([ui.card, ui.shade, ui.end], { autoAlpha: 0 });
    ui.spin.disabled = false;
    renderChips();
  }
  function play(cb) {
    build();
    onDone = cb;
    reset();
    window.Audience && window.Audience.hide();
    const flash = $('.flash');
    gsap.timeline()
      .to(flash, { autoAlpha: 1, duration: .4, ease: 'power2.in' })
      .add(() => {
        active = true;
        document.body.classList.add('in-quiz');
        root.setAttribute('aria-hidden', 'false');
        layout();
        caption('सौम्या, बटन दबाओ और पहिया घुमाओ! 🎡');
        last = performance.now();
        raf = requestAnimationFrame(frame);
      })
      .to(flash, { autoAlpha: 0, duration: .8, ease: 'power2.out', delay: .1 });
  }
  function skip() {
    if (!active) return;
    if (ended) { finish(); return; }
    spin = null; spinning = false; current = -1;
    TURNS.forEach((_, i) => done.add(i));
    people.forEach(p => { p.ticked = true; p.spot = 0; });
    root.classList.remove('is-card');
    gsap.set([ui.card, ui.shade], { autoAlpha: 0 });
    paintWheel(); renderChips();
    allDone();
  }
  function finish() {
    if (!active) return;
    const flash = $('.flash');
    gsap.timeline()
      .to(flash, { autoAlpha: 1, duration: .45, ease: 'power2.in' })
      .add(() => {
        if (audio) audio.pause();
        active = false;
        cancelAnimationFrame(raf);
        document.body.classList.remove('in-quiz');
        root.setAttribute('aria-hidden', 'true');
        MUS().setMood && MUS().setMood(null);
        const cb = onDone; onDone = null;
        cb && cb();
      })
      .to(flash, { autoAlpha: 0, duration: .8, ease: 'power2.out', delay: .1 });
  }

  return {
    play,
    skip() { if (!active) return; if (current >= 0 && root.classList.contains('is-card')) { finishTurn(); return; } skip(); },
    get active() { return active; },
  };
})();
