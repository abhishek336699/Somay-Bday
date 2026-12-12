/* ──────────────────────────────────────────────────────────────────────────────
   "Play song": a DJ dance floor. Subwoofers, moving-head beams, a disco ball,
   lasers and an LED floor, all pulsing to "Somya ka Jashn". The family dances
   as cartoon bodies with their own sticker faces; lyrics run along the bottom.
   Two songs play back to back ("Somya ka Jashn", then "Queen of Tribe" five
   seconds later), boosted 50% louder than normal. Everything is timed from
   the playing <audio> clock, so it stays in sync.
   ────────────────────────────────────────────────────────────────────────────── */
window.BirthdayDance = (function () {
  const gsap = window.gsap;
  const $ = s => document.querySelector(s);
  const TAU = Math.PI * 2, D = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);

  // BEAT / PHASE follow whichever song is playing (see TRACKS below)
  let BEAT = 60 / 93.75, PHASE = 0.56;
  // loudness of the song, one value per second (measured from the mp3)
  const LOUD = [5, 8, 4, 6, 7, 8, 7, 7, 6, 6, 9, 9, 8, 9, 9, 8, 9, 8, 10, 8, 9, 15, 15, 15, 13, 16, 15, 13, 14, 12, 14, 14, 19, 18, 15, 20, 16, 20, 13, 14, 17, 26, 26, 23, 26, 25, 24, 24, 25, 24, 23, 26, 23, 26, 24, 27, 27, 25, 24, 21, 23, 18, 14, 17, 15, 17, 15, 16, 15, 14, 16, 15, 19, 19, 17, 18, 20, 16, 20, 18, 17, 17, 14, 16, 14, 14, 12, 12, 14, 17, 14, 18, 27, 28, 25, 28, 26, 26, 25, 25, 24, 25, 26, 25, 26, 23, 26, 25, 26, 25, 25, 26, 17, 10, 10, 9, 9, 10, 10, 9, 4, 1, 0, 0];
  // the second song, measured the same way (90 BPM, first beat at 0.38 s)
  const LOUD2 = [7, 6, 7, 6, 6, 6, 9, 10, 10, 9, 14, 19, 18, 17, 15, 20, 19, 21, 20, 20, 21, 19, 21, 19, 18, 19, 21, 21, 20, 21, 19, 18, 21, 24, 23, 20, 25, 19, 25, 23, 25, 24, 23, 23, 23, 23, 23, 22, 21, 25, 23, 24, 17, 18, 19, 18, 18, 17, 22, 20, 18, 21, 19, 23, 20, 22, 21, 17, 22, 22, 21, 22, 21, 21, 22, 24, 24, 23, 22, 26, 24, 26, 23, 24, 27, 21, 25, 23, 25, 25, 23, 24, 24, 25, 26, 19, 23, 23, 22, 19, 21, 21, 20, 18, 22, 22, 23, 24, 21, 20, 20, 21, 20, 23, 21, 25, 17, 9, 7, 7, 5, 6, 6, 4, 6, 6, 1, 0, 0, 0];
  const TRACKS = [
    { src: 'Saumya_Ka_Jashn.mp3', name: 'Somya ka Jashn', bpm: 93.75, phase: .56, len: 124, loud: LOUD },
    { src: 'Queen_of_Tribe.mp3', name: 'Queen of Tribe', bpm: 90, phase: .377, len: 129.9, loud: LOUD2 },
  ];
  const GAP = 5;            // seconds of breather between the songs
  const VOLUME_BOOST = 1.5; // the dance floor plays 50% louder than normal
  let tr = 0;               // which song is playing
  const energyAt = t => { const A = TRACKS[tr].loud, i = clamp(Math.floor(t), 0, A.length - 1), j = clamp(i + 1, 0, A.length - 1), f = t - Math.floor(t); return clamp(lerp(A[i], A[j], f) / 27, 0, 1); };

  /* ─────────── the cast: outfits matched to each sticker ─────────── */
  // chin / cx: where the chin and face centre sit in the sticker image (fractions)
  const CAST = {
    somya: { g: 'f', dress: 'lehenga', main: '#1d1622', trim: '#f3c95f', top: '#1d1622', duppata: '#ff6fae', skin: '#c98d63', chin: .64, cx: .49, star: true },
    // salwar kameez: gold kameez, maroon salwar, the patchwork dupatta from her sticker
    mumma: { g: 'f', dress: 'salwar', main: '#c99b3e', trim: '#8e1f3c', top: '#c99b3e', pants: '#a3243e', duppata: '#f0683a', patches: ['#7a3fb0', '#e2457f', '#f3c95f', '#c8325a'], skin: '#c48660', chin: .62, cx: .5 },
    papa: { g: 'm', main: '#efe3c8', jacket: '#7d7f88', pants: '#f4efe4', skin: '#9c6a48', chin: .62, cx: .48 },
    bhaiya: { g: 'm', main: '#f2f2f2', jacket: '#2b2b30', pants: '#f2f2f2', stole: '#d64545', skin: '#c48660', chin: .62, cx: .5 },
    sejal: { g: 'f', dress: 'lehenga', main: '#4d4d5c', trim: '#d9dbe6', top: '#3a3a46', duppata: '#b9a2e6', skin: '#d39b74', chin: .64, cx: .5 },
    mamaji: { g: 'm', main: '#93b4d6', jacket: null, pants: '#f4efe4', skin: '#c08458', chin: .64, cx: .46 },
    mamiji: { g: 'f', dress: 'saree', main: '#e8c98c', trim: '#9c1c2a', top: '#b8323f', duppata: '#d23c4f', skin: '#c98d63', chin: .55, cx: .52 },
    babu: { g: 'm', main: '#36615a', jacket: null, pants: '#f4efe4', skin: '#c48660', chin: .7, cx: .5, pattern: true },
    bubu: { g: 'k', main: '#3d6e9e', pants: '#2a2a33', skin: '#c98d63', chin: .67, cx: .45 },
    bademama: { g: 'm', main: '#7f93ad', jacket: null, pants: '#f4efe4', skin: '#b57a52', chin: .64, cx: .5 },
    badimami: { g: 'f', dress: 'saree', main: '#f3e3d6', trim: '#d9a13a', top: '#f4ece4', duppata: '#f2a7c3', skin: '#c98d63', chin: .6, cx: .5 },
    mausa: { g: 'm', main: '#f1e7e4', jacket: null, pants: '#3b3f4a', skin: '#a8724c', chin: .62, cx: .5, pattern: true },
    // salwar kameez: cream kameez and salwar, the pink-peach dupatta from her sticker
    mausi: { g: 'f', dress: 'salwar', main: '#f2e3c6', trim: '#d9898f', top: '#f2e3c6', pants: '#efbcc2', duppata: '#ee98a6', patches: ['#f6c08a', '#f7b3bd'], skin: '#c48a62', chin: .61, cx: .56 },
    nani: { g: 'f', dress: 'saree', main: '#d9d4dc', trim: '#b98aa6', top: '#cfc8d6', duppata: '#ebe5ee', skin: '#c08a66', chin: .61, cx: .45 },
    shibu: { g: 'f', dress: 'lehenga', main: '#2f8f9a', trim: '#e9d9a8', top: '#45a3ad', duppata: '#f5c76a', skin: '#d39b74', chin: .62, cx: .45 },
    noddy: { g: 'm', main: '#2b2b31', jacket: '#4b4652', pants: '#3a4a66', skin: '#b97b55', chin: .65, cx: .48 },
  };
  // floor positions: [x (0..1), row (0 front / 1 middle / 2 back)]
  const SLOTS = {
    // front row: Shibu, Sejal, Mumma, Somya, Bubu, Mamiji, Noddy
    shibu: [.17, 0], sejal: [.28, 0], mumma: [.39, 0], somya: [.5, 0], bubu: [.61, 0], mamiji: [.72, 0], noddy: [.83, 0],
    // middle row, in the gaps: Mamaji, Papa, Naniji, Babu, Bhaiya, Mausaji
    mamaji: [.225, 1], papa: [.335, 1], nani: [.445, 1], babu: [.555, 1], bhaiya: [.665, 1], mausa: [.775, 1],
    // back row, on risers: Bade Mamaji, Badi Mamiji, Mausiji
    bademama: [.39, 2], badimami: [.5, 2], mausi: [.61, 2],
  };
  const ROW_SCALE = [1, .86, .74];
  // the first eight come in as the song names them; the rest follow right after
  const ENTER_ORDER = ['mumma', 'papa', 'bhaiya', 'mamaji', 'mamiji', 'bubu', 'babu', 'sejal', 'nani', 'bademama', 'badimami', 'mausi', 'mausa', 'shibu', 'noddy'];

  let root, cv, g, audio, audios = [], ui = {};
  let active = false, built = false, onDone = null, raf = 0, last = 0, phase = 'idle', finaleAt = 0;
  let W = 0, H = 0, DPR = 1, L = {};
  const dancers = [];
  const parts = [];
  let bg = null;

  /* ─────────── layout ─────────── */
  function layout() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    const lyH = ui.lyrics ? ui.lyrics.offsetHeight + 18 : 120;
    const narrow = W < 760;
    L = {
      narrow, lyH,
      floorY: H * (narrow ? .44 : .56),
      frontY: H - lyH - H * .015,
      backY: H - lyH - H * (narrow ? .1 : .11),
      back2Y: H - lyH - H * (narrow ? .195 : .205),
      F: Math.min(H * (narrow ? .27 : .33), W * (narrow ? .3 : .15)),
      boothW: Math.min(W * (narrow ? .6 : .34), 560),
      boothH: H * (narrow ? .12 : .15),
      spkW: Math.min(W * (narrow ? .13 : .1), 170),
      trussY: H * .055,
    };
    L.spkH = L.spkW * 2.4;
    paintBackdrop();
  }

  /* static backdrop (wall, LED wall frame, neon sign), repainted on resize */
  function paintBackdrop() {
    bg = document.createElement('canvas');
    bg.width = cv.width; bg.height = cv.height;
    const b = bg.getContext('2d');
    b.scale(DPR, DPR);
    const gr = b.createLinearGradient(0, 0, 0, L.floorY);
    gr.addColorStop(0, '#07040f'); gr.addColorStop(.6, '#160a2a'); gr.addColorStop(1, '#2a0f3e');
    b.fillStyle = gr; b.fillRect(0, 0, W, L.floorY + 2);
    // acoustic wall panels
    b.globalAlpha = .18;
    for (let x = 0; x < W; x += 46) { b.fillStyle = (x / 46) % 2 ? '#3b1d5c' : '#2a1446'; b.fillRect(x, L.trussY + 30, 44, L.floorY - L.trussY - 30); }
    b.globalAlpha = 1;
    // floor base
    const fg = b.createLinearGradient(0, L.floorY, 0, H);
    fg.addColorStop(0, '#12071f'); fg.addColorStop(1, '#05020a');
    b.fillStyle = fg; b.fillRect(0, L.floorY, W, H - L.floorY);
  }

  /* ─────────── drawing helpers ─────────── */
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const hsl = (h, s, l, a = 1) => `hsla(${h % 360},${s}%,${l}%,${a})`;

  /* LED video wall behind the DJ */
  function drawLedWall(t, beat, en) {
    const w = Math.min(W * .62, 900), h = (L.floorY - L.trussY) * .62;
    const x0 = W / 2 - w / 2, y0 = L.trussY + 40;
    g.fillStyle = '#05030a'; rr(x0 - 8, y0 - 8, w + 16, h + 16, 10); g.fill();
    const cols = 32, rows = Math.max(8, Math.round(cols * h / w)), cw = w / cols, ch = h / rows;
    const pat = Math.floor(beat / 8) % 3;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const u = i / cols - .5, v = j / rows - .5;
      let k;
      if (pat === 0) k = .5 + .5 * Math.sin(Math.hypot(u, v * .6) * 18 - beat * TAU * .5);
      else if (pat === 1) k = .5 + .5 * Math.sin(u * 12 + beat * TAU * .25) * Math.cos(v * 9 - beat * 1.7);
      else k = (Math.floor(beat * 2) + i + j) % 4 === 0 ? 1 : .15;
      const hue = 300 + u * 120 + beat * 12;
      g.fillStyle = hsl(hue, 90, 22 + 40 * k * (.4 + .6 * en), .9);
      g.fillRect(x0 + i * cw + 1, y0 + j * ch + 1, cw - 2, ch - 2);
    }
    // neon title across the wall
    g.save();
    g.font = `400 ${Math.round(Math.min(h * .26, w * .11))}px Pacifico, cursive`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const flick = .85 + .15 * Math.sin(t * 31) * Math.sin(t * 7);
    g.shadowColor = '#ff4fa3'; g.shadowBlur = 24 * flick;
    g.fillStyle = `rgba(255,240,250,${flick})`;
    g.fillText('Somya ka Jashn', W / 2, y0 + h * .36);
    g.shadowBlur = 0;
    g.restore();
  }

  /* "DJ ♪ SOMYA" glows on the LED wall, between the title and the decks, where the
     dancers on the back riser can't cover it */
  function drawDjSign(t, beat, en) {
    const w = Math.min(W * .62, 900), h = (L.floorY - L.trussY) * .62, y0 = L.trussY + 40;
    const titleF = Math.min(h * .26, w * .11);
    const top = y0 + h * .36 + titleF * .62;
    const deckR = Math.min(L.boothH * .32, L.boothW * .12);
    const bottom = L.floorY - L.boothH - deckR * .95 - 14;
    const fs = Math.max(12, Math.min((bottom - top) * .62, w * .075));
    const cy = (top + bottom) / 2;
    const pulse = Math.max(0, Math.cos((beat % 1) * TAU)) ** 3;
    g.save();
    g.font = `700 ${Math.round(fs)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tw = g.measureText('DJ ♪ SOMYA').width, pw = tw + fs * 1.1, ph = fs * 1.45;
    g.fillStyle = 'rgba(8,4,16,.72)'; rr(W / 2 - pw / 2, cy - ph / 2, pw, ph, ph * .3); g.fill();
    g.strokeStyle = hsl(beat * 25 + 300, 100, 60 + 20 * pulse); g.lineWidth = 2.5;
    rr(W / 2 - pw / 2, cy - ph / 2, pw, ph, ph * .3); g.stroke();
    g.shadowColor = '#5ff0ff'; g.shadowBlur = 12 + 14 * pulse; g.fillStyle = '#d9fbff';
    g.fillText('DJ ♪ SOMYA', W / 2, cy + fs * .04);
    g.restore();
  }

  function drawTruss(t, beat, en) {
    const y = L.trussY;
    g.fillStyle = '#1b1b22'; g.fillRect(0, y - 9, W, 18);
    g.strokeStyle = '#3a3a48'; g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x < W; x += 22) { g.moveTo(x, y - 9); g.lineTo(x + 11, y + 9); g.lineTo(x + 22, y - 9); }
    g.stroke();
  }

  /* moving-head beams (additive) */
  const HEADS = 7;
  function drawBeams(t, beat, en, back) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < HEADS; i++) {
      const x = W * (i + .5) / HEADS, y = L.trussY + 12;
      const mode = Math.floor(beat / 16) % 3;
      let ang;
      if (mode === 0) ang = Math.sin(beat * Math.PI / 4 + i * .9) * .55;
      else if (mode === 1) ang = (i % 2 ? 1 : -1) * Math.sin(beat * Math.PI / 2) * .5;
      else ang = Math.sin(beat * Math.PI / 8) * .7 * ((i - 3) / 3);
      const hue = (beat * 20 + i * 50) % 360;
      const len = H * 1.1, spread = .09 + .05 * en;
      const a = (back ? .1 : .16) * (.35 + .65 * en) * (.6 + .4 * Math.max(0, Math.cos((beat % 1) * TAU)));
      const ex1 = x + Math.sin(ang - spread) * len, ey1 = y + Math.cos(ang - spread) * len;
      const ex2 = x + Math.sin(ang + spread) * len, ey2 = y + Math.cos(ang + spread) * len;
      const gr = g.createLinearGradient(x, y, x + Math.sin(ang) * len, y + Math.cos(ang) * len);
      gr.addColorStop(0, hsl(hue, 100, 70, a * 2.2)); gr.addColorStop(.6, hsl(hue, 100, 60, a)); gr.addColorStop(1, hsl(hue, 100, 60, 0));
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(x, y); g.lineTo(ex1, ey1); g.lineTo(ex2, ey2); g.closePath(); g.fill();
      if (!back) {
        // fixture head
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#26262e'; rr(x - 14, y - 10, 28, 22, 6); g.fill();
        g.fillStyle = hsl(hue, 100, 80); g.beginPath(); g.arc(x + Math.sin(ang) * 6, y + 6, 6, 0, TAU); g.fill();
        g.globalCompositeOperation = 'lighter';
      }
    }
    g.restore();
  }

  /* lasers fan out from the booth during the loud parts */
  function drawLasers(t, beat, en) {
    if (en < .78) return;
    const k = clamp((en - .78) / .15, 0, 1);
    g.save(); g.globalCompositeOperation = 'lighter';
    const ox = W / 2, oy = L.floorY - L.boothH * .9;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i - (n - 1) / 2) * .17 + Math.sin(beat * Math.PI / 2) * .35;
      const col = i % 2 ? `rgba(80,255,160,${.5 * k})` : `rgba(255,80,200,${.5 * k})`;
      g.strokeStyle = col; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(ang) * W, oy + Math.sin(ang) * W); g.stroke();
    }
    g.restore();
  }

  /* disco ball + the light spots it throws */
  function drawDisco(t, beat, en) {
    const x = W / 2, y = L.trussY + 48, r = Math.min(34, W * .035);
    g.strokeStyle = '#888'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, L.trussY); g.lineTo(x, y - r); g.stroke();
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    g.fillStyle = '#8b8ba0'; g.fillRect(x - r, y - r, r * 2, r * 2);
    const s = r / 4.5;
    for (let j = -5; j <= 5; j++) for (let i = -6; i <= 6; i++) {
      const px = x + i * s + ((t * 18) % s), py = y + j * s;
      const k = .5 + .5 * Math.sin(i * 1.7 + j * 2.3 + t * 6);
      g.fillStyle = `hsl(${(i * 30 + j * 20 + t * 60) % 360},30%,${45 + k * 50}%)`;
      g.fillRect(px - s / 2 + .5, py - s / 2 + .5, s - 1, s - 1);
    }
    g.restore();
    // spots on the wall
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4 + t * .5, d = (i * 37) % 100 / 100;
      const sx = W / 2 + Math.cos(a) * W * (.15 + .4 * d), sy = L.floorY * (.25 + .6 * ((i * 53) % 100) / 100) + Math.sin(a * 1.3) * 20;
      g.fillStyle = `rgba(255,255,255,${.06 + .1 * en})`;
      g.beginPath(); g.arc(sx, sy, 3 + d * 3, 0, TAU); g.fill();
    }
    g.restore();
  }

  /* the DJ booth with spinning decks */
  function drawBooth(t, beat, en) {
    const w = L.boothW, h = L.boothH, x = W / 2 - w / 2, y = L.floorY - h;
    // table top + gear
    g.fillStyle = '#121218'; rr(x - 6, y - 10, w + 12, 14, 4); g.fill();
    const deckR = Math.min(h * .32, w * .12);
    [x + w * .2, x + w * .8].forEach((cx, k) => {
      g.fillStyle = '#2a2a33'; rr(cx - deckR * 1.3, y - deckR * .95 - 8, deckR * 2.6, deckR * .9, 5); g.fill();
      g.save(); g.translate(cx, y - deckR * .5 - 8); g.scale(1, .35); g.rotate(t * 3.5 * (k ? -1 : 1));
      g.fillStyle = '#0b0b0f'; g.beginPath(); g.arc(0, 0, deckR, 0, TAU); g.fill();
      g.strokeStyle = '#2f2f3a'; g.lineWidth = 2; for (let rr2 = deckR * .4; rr2 < deckR; rr2 += deckR * .15) { g.beginPath(); g.arc(0, 0, rr2, 0, TAU); g.stroke(); }
      g.fillStyle = k ? '#ff6fae' : '#ffd36e'; g.beginPath(); g.arc(0, 0, deckR * .28, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.fillRect(deckR * .5, -2, deckR * .4, 4);
      g.restore();
    });
    // mixer with blinking pads
    const mx = W / 2 - w * .14, mw = w * .28;
    g.fillStyle = '#23232c'; rr(mx, y - deckR * .95 - 8, mw, deckR * .9, 5); g.fill();
    for (let i = 0; i < 8; i++) {
      const on = (Math.floor(beat * 2) + i) % 3 === 0;
      g.fillStyle = on ? hsl(i * 45 + beat * 30, 100, 65) : '#3a3a46';
      g.fillRect(mx + 8 + (i % 4) * (mw - 16) / 4, y - deckR * .85 + Math.floor(i / 4) * deckR * .32, (mw - 16) / 4 - 4, deckR * .22);
    }
    // booth front: LED face + "DJ"
    const fg2 = g.createLinearGradient(x, y, x, y + h);
    fg2.addColorStop(0, '#24123a'); fg2.addColorStop(1, '#10071c');
    g.fillStyle = fg2; rr(x, y, w, h, 8); g.fill();
    const pulse = Math.max(0, Math.cos((beat % 1) * TAU)) ** 3;
    g.strokeStyle = hsl(beat * 25 + 300, 100, 60 + 20 * pulse); g.lineWidth = 3;
    rr(x + 6, y + 6, w - 12, h - 12, 6); g.stroke();
    // the booth front is an equaliser now (the DJ sign moved up onto the LED wall)
    const bars = 18, bw = (w - 28) / bars;
    for (let i = 0; i < bars; i++) {
      const lv = clamp(.25 + .75 * en * (.55 + .45 * Math.sin(i * 1.7 + beat * TAU * .5)) * (.6 + .4 * pulse), .08, 1);
      const bh = (h - 24) * lv;
      g.fillStyle = hsl(190 + i * 8 + beat * 10, 100, 55, .85);
      g.fillRect(x + 14 + i * bw + 2, y + h - 12 - bh, bw - 4, bh);
    }
  }

  /* subwoofer stacks, cones pumping on the kick */
  function drawSpeaker(cx, base, t, beat, en) {
    const w = L.spkW, h = L.spkH;
    const kick = Math.max(0, Math.cos((beat % 1) * TAU)) ** 6 * (.4 + .6 * en);
    const x = cx - w / 2;
    // two cabinets
    const cab = (y, hh, cones) => {
      const gr = g.createLinearGradient(x, y, x + w, y);
      gr.addColorStop(0, '#16161c'); gr.addColorStop(.5, '#24242c'); gr.addColorStop(1, '#121216');
      g.fillStyle = gr; rr(x, y, w, hh, 6); g.fill();
      g.strokeStyle = '#3a3a46'; g.lineWidth = 1.5; rr(x + 3, y + 3, w - 6, hh - 6, 5); g.stroke();
      cones.forEach(([fy, fr]) => {
        const cy = y + hh * fy, r = w * fr * (1 + kick * .07);
        const rg = g.createRadialGradient(cx, cy, r * .1, cx, cy, r);
        rg.addColorStop(0, '#5a5a66'); rg.addColorStop(.25, '#1a1a20'); rg.addColorStop(.85, '#2c2c36'); rg.addColorStop(1, '#0a0a0e');
        g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
        g.strokeStyle = `rgba(255,111,174,${.25 + .6 * kick})`; g.lineWidth = 2.2;
        g.beginPath(); g.arc(cx, cy, r + 3, 0, TAU); g.stroke();
        g.fillStyle = '#6b6b78'; g.beginPath(); g.arc(cx, cy, r * .18, 0, TAU); g.fill();
      });
    };
    cab(base - h * .55, h * .55, [[.5, .4]]);
    cab(base - h * .98, h * .41, [[.5, .36]]);
    cab(base - h * 1.32, h * .32, [[.3, .12], [.68, .18]]);
    // air puffs on strong kicks
    if (kick > .5) {
      g.save(); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgba(255,255,255,${(kick - .5) * .5})`; g.lineWidth = 2;
      for (let k = 1; k <= 2; k++) { g.beginPath(); g.arc(cx, base - h * .275, w * (.45 + k * .12 * kick), -.6, .6); g.stroke(); g.beginPath(); g.arc(cx, base - h * .275, w * (.45 + k * .12 * kick), Math.PI - .6, Math.PI + .6); g.stroke(); }
      g.restore();
    }
  }

  /* line-array speakers hanging from the truss on both sides of the LED wall */
  function drawLineArray(cx, t, beat, en, side) {
    const kick = Math.max(0, Math.cos((beat % 1) * TAU)) ** 6 * (.4 + .6 * en);
    const ledW = Math.min(W * .62, 900), room = W / 2 - ledW / 2;
    const w = Math.min(L.spkW * .9, room * .5), h = w * .3, n = 5;
    let y = L.trussY + 10;
    // rigging chains
    g.strokeStyle = '#4a4a58'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(cx - w * .35, L.trussY); g.lineTo(cx - w * .35, y); g.moveTo(cx + w * .35, L.trussY); g.lineTo(cx + w * .35, y); g.stroke();
    for (let i = 0; i < n; i++) {
      // the column curves into a "J", each box tilted a little more towards the floor
      const tilt = side * i * i * .012;
      g.save(); g.translate(cx, y + h / 2); g.rotate(tilt);
      const gr = g.createLinearGradient(0, -h / 2, 0, h / 2);
      gr.addColorStop(0, '#26262f'); gr.addColorStop(1, '#121217');
      g.fillStyle = gr; rr(-w / 2, -h / 2, w, h, 3); g.fill();
      // grille
      g.fillStyle = '#0b0b0f'; rr(-w / 2 + 4, -h / 2 + 3, w - 8, h - 6, 2); g.fill();
      g.strokeStyle = 'rgba(90,90,110,.55)'; g.lineWidth = 1;
      g.beginPath(); for (let k = 1; k < 9; k++) { const gx = -w / 2 + 4 + (w - 8) * k / 9; g.moveTo(gx, -h / 2 + 4); g.lineTo(gx, h / 2 - 4); } g.stroke();
      // status LED, blinking on the beat
      g.fillStyle = kick > .4 ? '#5ff0ff' : '#1f4b55';
      g.beginPath(); g.arc(w / 2 - 8, h / 2 - 6, 2, 0, TAU); g.fill();
      g.restore();
      y += h * 1.02;
    }
  }

  /* double subwoofers on the floor either side of the DJ booth */
  function drawBoothSubs(t, beat, en) {
    const kick = Math.max(0, Math.cos((beat % 1) * TAU)) ** 6 * (.4 + .6 * en);
    const h = Math.min(L.boothH * 1.05, L.spkW * 1.05), w = h * 1.05;
    [-1, 1].forEach(sd => {
      for (let k = 0; k < 2; k++) {
        const cx = W / 2 + sd * (L.boothW / 2 + 10 + w * (k + .5) + k * 6), base = L.floorY + 4;
        const x = cx - w / 2, y = base - h;
        const gr = g.createLinearGradient(x, y, x + w, y);
        gr.addColorStop(0, '#15151b'); gr.addColorStop(.5, '#25252e'); gr.addColorStop(1, '#111115');
        g.fillStyle = gr; rr(x, y, w, h, 5); g.fill();
        g.strokeStyle = '#3a3a46'; g.lineWidth = 1.5; rr(x + 3, y + 3, w - 6, h - 6, 4); g.stroke();
        const cy = y + h * .5, r = w * .36 * (1 + kick * .09);
        const rg = g.createRadialGradient(cx, cy, r * .1, cx, cy, r);
        rg.addColorStop(0, '#5a5a66'); rg.addColorStop(.25, '#1a1a20'); rg.addColorStop(.85, '#2c2c36'); rg.addColorStop(1, '#0a0a0e');
        g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
        g.strokeStyle = `rgba(95,240,255,${.2 + .6 * kick})`; g.lineWidth = 2;
        g.beginPath(); g.arc(cx, cy, r + 3, 0, TAU); g.stroke();
        g.fillStyle = '#6b6b78'; g.beginPath(); g.arc(cx, cy, r * .2, 0, TAU); g.fill();
      }
    });
  }

  /* LED dance floor in perspective */
  function drawFloor(t, beat, en) {
    const y0 = L.floorY, y1 = H, rows = 7, cols = 12;
    const vx = W / 2, vy = y0 - H * .5;
    const X = (u, y) => vx + (u - .5) * W * 1.6 * ((y - vy) / (y1 - vy));
    for (let j = 0; j < rows; j++) {
      const ya = y0 + (y1 - y0) * Math.pow(j / rows, 1.3), yb = y0 + (y1 - y0) * Math.pow((j + 1) / rows, 1.3);
      for (let i = 0; i < cols; i++) {
        const on = ((i + j + Math.floor(beat)) % 3 === 0) || ((i * 7 + j * 3 + Math.floor(beat / 2)) % 5 === 0);
        const hue = (i * 25 + j * 40 + beat * 15) % 360;
        g.fillStyle = on ? hsl(hue, 90, 30 + 25 * en, .55) : 'rgba(30,14,50,.55)';
        g.beginPath();
        g.moveTo(X(i / cols, ya) + 1, ya + 1); g.lineTo(X((i + 1) / cols, ya) - 1, ya + 1);
        g.lineTo(X((i + 1) / cols, yb) - 1, yb - 1); g.lineTo(X(i / cols, yb) + 1, yb - 1); g.closePath(); g.fill();
      }
    }
  }

  /* low haze over the floor */
  function drawHaze(t) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const x = ((t * (14 + i * 5) + i * 260) % (W + 600)) - 300, y = L.floorY + (H - L.floorY) * (.2 + .12 * (i % 3));
      const rg = g.createRadialGradient(x, y, 0, x, y, 280);
      rg.addColorStop(0, 'rgba(200,170,255,.07)'); rg.addColorStop(1, 'rgba(200,170,255,0)');
      g.fillStyle = rg; g.fillRect(x - 300, y - 300, 600, 600);
    }
    g.restore();
  }

  /* ─────────── dancers ─────────── */
  function poseZero() {
    return { bx: 0, by: 0, tilt: 0, head: 0, flip: 1, sL: 12, eL: 8, sR: 12, eR: 8, lL: 4, kL: 0, lR: 4, kR: 0, liftL: 0, liftR: 0, flare: 0 };
  }
  const pulse = (p, sharp = 3) => Math.pow(Math.max(0, Math.cos(p * TAU)), sharp); // 1 on the beat
  // each move returns a pose for beat position b (float, beats) and amplitude a (0..1)
  const MOVES = {
    // hands clap above the head on every beat, hips sway
    clapUp(b, a) {
      const p = pulse(b % 1, 4), s = Math.sin(b * Math.PI);
      return { bx: s * .03 * a, by: -Math.abs(s) * .025 * a, tilt: s * .07 * a, head: s * .1, sL: 152 + 8 * (1 - p), eL: 18 + 30 * p, sR: 152 + 8 * (1 - p), eR: 18 + 30 * p, lL: 8, lR: 8, kL: 6 * Math.abs(s), kR: 6 * Math.abs(s) };
    },
    // bhangra: arms up in a V, shoulders bounce, knees lift in turn
    bhangra(b, a) {
      const p = b % 1, side = Math.floor(b) % 2, up = Math.sin(p * Math.PI);
      const bounce = Math.abs(Math.sin(b * Math.PI * 2)) * .02;
      return { by: -up * .05 * a - bounce, tilt: (side ? .06 : -.06) * a, head: (side ? .12 : -.12), sL: 145 + 12 * up, eL: -12, sR: 145 + 12 * (1 - up), eR: -12, liftL: side ? up * a : 0, liftR: side ? 0 : up * a, lL: side ? 4 : 10, lR: side ? 10 : 4 };
    },
    // the waist shake: hands on hips, hips go side to side twice a beat
    waist(b, a) {
      const s = Math.sin(b * TAU);
      return { bx: s * .045 * a, by: -Math.abs(Math.sin(b * Math.PI)) * .015, tilt: -s * .08 * a, head: -s * .08, sL: 42, eL: -118, sR: 42, eR: -118, lL: 9 + s * 4, lR: 9 - s * 4, kL: 8, kR: 8, flare: s * .5 };
    },
    // screw the bulb + pat the dog, swapping hands every two beats
    bulb(b, a) {
      const side = Math.floor(b / 2) % 2, w = Math.sin(b * TAU * 2) * 18, s = Math.sin(b * Math.PI);
      const up = { s: 168, e: 10 + w }, dn = { s: 38 + Math.abs(Math.sin(b * TAU)) * 14, e: -40 };
      const L1 = side ? up : dn, R1 = side ? dn : up;
      return { bx: s * .02, by: -Math.abs(Math.sin(b * TAU)) * .02 * a, tilt: (side ? -.05 : .05), head: side ? -.1 : .1, sL: L1.s, eL: L1.e, sR: R1.s, eR: R1.e, lL: 10, lR: 10, kL: 10, kR: 10 };
    },
    // thumka: a hip pop on each beat, one hand on the hip, the other twirling up high
    thumka(b, a) {
      const side = Math.floor(b) % 2 ? 1 : -1, p = pulse(b % 1, 2), tw = Math.sin(b * TAU * 2) * 22;
      return { bx: side * p * .05 * a, by: -p * .01, tilt: -side * p * .1 * a, head: side * .12, sL: side > 0 ? 40 : 140, eL: side > 0 ? -118 : 30 + tw, sR: side > 0 ? 140 : 40, eR: side > 0 ? 30 + tw : -118, lL: 6 + (side < 0 ? p * 6 : 0), lR: 6 + (side > 0 ? p * 6 : 0), kL: side < 0 ? 10 * p : 0, kR: side > 0 ? 10 * p : 0, flare: side * p * .8 };
    },
    // garba: side steps with claps at shoulder height, left then right
    garba(b, a) {
      const s = Math.sin(b * Math.PI), side = s > 0 ? 1 : -1, p = pulse(b % 1, 4);
      // both hands meet on one side
      const near = 92 + 10 * p, cross = -62 - 10 * p;
      return { bx: s * .06 * a, by: -Math.abs(Math.cos(b * Math.PI)) * .02, tilt: s * .1, head: s * .15, sL: side < 0 ? near : cross, eL: side < 0 ? -26 : 30, sR: side > 0 ? near : cross, eR: side > 0 ? -26 : 30, lL: 6 + (side < 0 ? 10 : 2), lR: 6 + (side > 0 ? 10 : 2), kL: 8, kR: 8, flare: s * .6 };
    },
    // twirl: clap overhead and spin around every two beats
    twirl(b, a) {
      const sp = (b % 2) / 2;
      return { flip: Math.cos(sp * TAU), by: -Math.sin(sp * Math.PI) * .02, sL: 160, eL: 28, sR: 160, eR: 28, lL: 6, lR: 6, flare: 1.2 * Math.sin(sp * Math.PI) };
    },
    // lotus hands: arms out wide, wrists circling, a slow sway
    lotus(b, a) {
      const s = Math.sin(b * Math.PI / 2), c = Math.sin(b * TAU) * 24;
      return { bx: s * .03, tilt: s * .1, head: s * .18, sL: 98 + c * .4, eL: 30 + c, sR: 98 - c * .4, eR: 30 - c, lL: 10, lR: 10, kL: 12, kR: 12, flare: s * .4 };
    },
    // a kid's happy jump with waving hands
    jump(b, a) {
      const p = b % 1, j = Math.sin(p * Math.PI), w = Math.sin(b * TAU * 2) * 20;
      return { by: -j * .1 * a, sL: 150 + w, eL: 20, sR: 150 - w, eR: 20, lL: 8 + j * 10, lR: 8 + j * 10, kL: j * 20, kR: j * 20 };
    },
    // walking in, bouncy
    walk(b, a) {
      const s = Math.sin(b * TAU / 2);
      return { by: -Math.abs(Math.cos(b * Math.PI)) * .025, sL: 14 + s * 22, eL: 14, sR: 14 - s * 22, eR: 14, lL: 4 + s * 14, lR: 4 - s * 14, kL: Math.max(0, s) * 18, kR: Math.max(0, -s) * 18, head: s * .05 };
    },
    // walking in "in dancing mood": hands up, shoulders shimmy
    walkDance(b, a) {
      const s = Math.sin(b * TAU / 2), w = Math.sin(b * TAU * 2) * 14;
      return { by: -Math.abs(Math.cos(b * Math.PI)) * .03, tilt: s * .06, sL: 140 + w, eL: 20, sR: 140 - w, eR: 20, lL: 4 + s * 14, lR: 4 - s * 14, kL: Math.max(0, s) * 18, kR: Math.max(0, -s) * 18, head: s * .12 };
    },
    // Somya waving to everyone
    wave(b, a) {
      return { sL: 20, eL: 10, sR: 150, eR: 20 + Math.sin(b * TAU * 2) * 28, head: .12, lL: 6, lR: 6, tilt: -.04 };
    },
    // the big finish
    finish(b, a) {
      return { sL: 150, eL: -6, sR: 150, eR: -6, by: -Math.abs(Math.sin(b * Math.PI)) * .03, lL: 12, lR: 12, head: 0 };
    },
    idle(b) { const s = Math.sin(b * Math.PI); return { by: -Math.abs(s) * .01, sL: 14, eL: 10, sR: 14, eR: 10, lL: 5, lR: 5, head: s * .05 }; },

    /* ── the choreography: six named moves the whole family does together, on the beat ── */
    // Bhangra shoulder bounce: wide, knees bent, hands up at chest height, shoulders pumping alternately
    shrug(b, a) {
      const h = b * 2, p = pulse(h % 1, 2), side = Math.floor(h) % 2 ? 1 : -1, pump = p * 16 * a;
      const knee = Math.abs(Math.cos(b * Math.PI));
      return { by: .022 - p * .028 * a, tilt: side * p * .05, head: side * .05 - p * .03,
        sL: 36 + (side < 0 ? pump : 0), eL: 114, sR: 36 + (side > 0 ? pump : 0), eR: 114,
        lL: 17, lR: 17, kL: 12 + knee * 10, kR: 12 + knee * 10 };
    },
    // Lightbulb twist: arms up with elbows at 90°, wrists twisting, hopping on one knee (switches every two beats)
    lightbulb(b, a) {
      const w = Math.sin(b * TAU * 2) * 22, side = Math.floor(b / 2) % 2, hop = Math.abs(Math.sin(b * Math.PI));
      return { by: -hop * .05 * a, tilt: side ? -.04 : .04, head: side ? -.08 : .08,
        sL: 122, eL: 58 + w, sR: 122, eR: 58 - w,
        liftL: side ? hop * a : 0, liftR: side ? 0 : hop * a, lL: side ? 4 : 10, lR: side ? 10 : 4, kL: 6, kR: 6 };
    },
    // Harvest clap (taali): deep knee bounce, arms swing wide, sharp clap at the chest on every beat
    taali(b, a) {
      const k = pulse(b % 1, 5), dip = Math.abs(Math.cos(b * Math.PI));
      return { by: .03 * (1 - dip) - .02 * k, head: -.07 * k, tilt: Math.sin(b * Math.PI) * .03,
        sL: lerp(104, 28, k), eL: lerp(-4, -102, k), sR: lerp(104, 28, k), eR: lerp(-4, -102, k),
        lL: 17, lR: 17, kL: 8 + 14 * (1 - dip), kR: 8 + 14 * (1 - dip) };
    },
    // Thumka: the hip pops out on the beat (side switches every two beats); one hand on the waist, the other by the face
    thumkaBeat(b, a) {
      const side = Math.floor(b / 2) % 2 ? 1 : -1, p = pulse(b % 1, 3), tw = Math.sin(b * TAU) * 12;
      return { bx: side * p * .05 * a, by: -p * .012, tilt: -side * p * .12 * a, head: side * (.1 + p * .05),
        sL: side < 0 ? 42 : 128, eL: side < 0 ? -118 : 52 + tw, sR: side > 0 ? 42 : 128, eR: side > 0 ? -118 : 52 + tw,
        lL: 6 + (side < 0 ? p * 6 : 0), lR: 6 + (side > 0 ? p * 6 : 0), kL: side > 0 ? 12 : 2, kR: side < 0 ? 12 : 2, flare: side * p * .8 };
    },
    // Chakkar: a full turn on the toes every two beats; arms out at shoulder height, then overhead with flaring wrists
    chakkar(b, a) {
      const sp = (b % 2) / 2, turn = sp < .5 ? 2 * sp * sp : 1 - 2 * (1 - sp) * (1 - sp), over = Math.floor(b / 2) % 2, w = Math.sin(b * TAU * 2) * 12;
      return { flip: Math.cos(turn * TAU), by: -.03 - Math.sin(sp * Math.PI) * .015, head: .05,
        sL: over ? 162 : 92, eL: over ? 24 + w : 6 + w, sR: over ? 162 : 92, eR: over ? 24 - w : 6 - w,
        lL: 4, lR: 4, kL: 2, kR: 2, flare: 1.3 * Math.sin(sp * Math.PI) };
    },
    // Bollywood point (desi dab): step-touch side to side; every fourth beat strike a pose pointing up and out
    bollyPoint(b, a) {
      const s = Math.sin(b * Math.PI), q = b % 4, step = Math.floor(b) % 2;
      const k = q < 3 ? 0 : q < 3.18 ? ease((q - 3) / .18) : q < 3.82 ? 1 : ease((4 - q) / .18);
      const base = { bx: s * .05 * a, by: -Math.abs(Math.cos(b * Math.PI)) * .015, tilt: s * .05, head: s * .08,
        sL: 32 + 12 * s, eL: 72, sR: 32 - 12 * s, eR: 72,
        lL: 6 + (step ? 10 : 2), lR: 6 + (step ? 2 : 10), kL: step ? 2 : 14, kR: step ? 14 : 2 };
      const hit = { bx: 0, by: -.01, tilt: -.09, head: -.16, sL: 52, eL: -112, sR: 142, eR: -4, lL: 12, lR: 12, kL: 4, kR: 4 };
      const o = {};
      for (const key in base) o[key] = lerp(base[key], hit[key], k);
      return o;
    },

    /* ── the second song ("Queen of Tribe", English): six western party moves, family-friendly ── */
    // Step-touch & clap: step side to side, a clap at the chest on every other beat
    stepClap(b, a) {
      const s = Math.sin(b * Math.PI), step = Math.floor(b) % 2, k = step ? pulse(b % 1, 5) : 0;
      return { bx: s * .05 * a, by: -Math.abs(Math.cos(b * Math.PI)) * .018, tilt: s * .04, head: s * .1,
        sL: lerp(78, 30, k), eL: lerp(-2, -100, k), sR: lerp(78, 30, k), eR: lerp(-2, -100, k),
        lL: 6 + (step ? 10 : 2), lR: 6 + (step ? 2 : 10), kL: step ? 2 : 12, kR: step ? 12 : 2 };
    },
    // Raise the roof: palms push up to the ceiling on every beat, knees bouncing
    raiseRoof(b, a) {
      const p = pulse(b % 1, 3), sw = Math.sin(b * Math.PI);
      return { bx: sw * .02, by: .015 - p * .03 * a, tilt: sw * .04, head: -.04 * p + sw * .06,
        sL: lerp(96, 134, p), eL: lerp(72, 34, p), sR: lerp(96, 134, p), eR: lerp(72, 34, p),
        lL: 12, lR: 12, kL: 6 + 14 * (1 - p), kR: 6 + 14 * (1 - p) };
    },
    // The twist: knees bent, hips twisting every half beat, sinking low over four beats and coming back up
    twist(b, a) {
      const tw = Math.sin(b * TAU), depth = .5 - .5 * Math.cos(b * Math.PI / 4);
      return { bx: tw * .035 * a, by: .045 * depth, tilt: -tw * .07, head: tw * .1,
        sL: 52 + 20 * tw, eL: 64, sR: 52 - 20 * tw, eR: 64,
        lL: 12 + tw * 4, lR: 12 - tw * 4, kL: 14 + 26 * depth, kR: 14 + 26 * depth, flare: tw * .6 };
    },
    // Disco point: one hand on the hip, the other points up high, then down across the body; hands swap after four beats
    discoPoint(b, a) {
      const side = Math.floor(b / 4) % 2 ? 1 : -1, ph = b % 2;
      const up = ph < 1 ? ease(clamp(ph / .2, 0, 1)) : 1 - ease(clamp((ph - 1) / .2, 0, 1));
      const pt = { s: lerp(24, 150, up), e: lerp(-58, -6, up) }, hip = { s: 42, e: -118 };
      const Lh = side < 0 ? pt : hip, Rh = side < 0 ? hip : pt;
      return { bx: side * (.5 - up) * .04 * a, by: -up * .012, tilt: side * (up - .5) * .1, head: side * (up - .5) * .22,
        sL: Lh.s, eL: Lh.e, sR: Rh.s, eR: Rh.e,
        lL: 8 + (side > 0 ? 6 * up : 0), lR: 8 + (side < 0 ? 6 * up : 0), kL: side < 0 ? 10 * up : 3, kR: side > 0 ? 10 * up : 3 };
    },
    // Arm wave: arms out wide, a wave rippling from the left hand, through the shoulders, to the right hand
    armWave(b, a) {
      const w = o => Math.sin(b * Math.PI - o);
      return { bx: w(.9) * .02, by: -Math.abs(w(.9)) * .012, tilt: w(.9) * .06, head: w(.9) * .12,
        sL: 92 + w(.4) * 14, eL: w(0) * 38, sR: 92 + w(1.4) * 14, eR: w(1.8) * 38,
        lL: 10, lR: 10, kL: 6 + 6 * Math.abs(w(.9)), kR: 6 + 6 * Math.abs(w(.9)) };
    },
    // Grapevine: side, cross, side, tap-and-clap overhead: four beats to the right, four back to the left, arms swinging along
    grapevine(b, a) {
      const q = b % 8, dir = q < 4 ? 1 : -1, n = Math.floor(q % 4), f = q % 1;
      const travel = dir > 0 ? lerp(-.06, .06, Math.min(1, q / 3)) : lerp(.06, -.06, Math.min(1, (q - 4) / 3));
      const tap = n === 3, k = tap ? pulse(f, 4) : 0, sw = Math.sin(q * Math.PI) * 26;
      const wide = n !== 1;
      // arms swing low and wide while stepping, sweep up for a clap above the head on the tap
      const lead = { s: 70 + sw * .5, e: -6 }, trail = { s: 34 - sw * .3, e: -30 };
      const mid = { s: 52, e: -18 };
      const Ls = n === 3 ? mid : dir > 0 ? trail : lead, Rs = n === 3 ? mid : dir > 0 ? lead : trail;
      // arms rise at the end of the third step, are up for the tap, come down as the next step starts
      const up = n === 2 ? ease(clamp((f - .55) / .45, 0, 1)) : n === 3 ? 1 - ease(clamp((f - .55) / .45, 0, 1)) : 0;
      return { bx: travel * a, by: -Math.abs(Math.sin(b * Math.PI)) * .015, tilt: dir * .04, head: dir * .1,
        sL: lerp(Ls.s, 152 + 8 * k, up), eL: lerp(Ls.e, 12 + 18 * k, up), sR: lerp(Rs.s, 152 + 8 * k, up), eR: lerp(Rs.e, 12 + 18 * k, up),
        lL: wide ? 12 : -2, lR: wide ? 12 : -2, kL: tap && dir < 0 ? 0 : 6, kR: tap && dir > 0 ? 0 : 6,
        liftL: tap && dir > 0 ? .35 * Math.sin(f * Math.PI) : 0, liftR: tap && dir < 0 ? .35 * Math.sin(f * Math.PI) : 0 };
    },
  };
  // the routine: everyone does the same move at the same time, eight beats (two bars) each, in this order
  const CHOREO = ['shrug', 'lightbulb', 'taali', 'thumkaBeat', 'chakkar', 'bollyPoint'];
  // the second song gets its own routine
  const CHOREO2 = ['stepClap', 'raiseRoof', 'twist', 'discoPoint', 'armWave', 'grapevine'];
  const routineAt = (list, b) => list[((Math.floor(b / 8) % list.length) + list.length) % list.length];
  const choreoAt = b => routineAt(CHOREO, b);
  const SETS = {
    m: ['bhangra', 'clapUp', 'waist', 'bulb'],
    f: ['thumka', 'garba', 'twirl', 'lotus', 'clapUp'],
    k: ['jump', 'clapUp', 'bhangra', 'twirl'],
  };
  function mixPose(A, B, k) {
    const o = {};
    for (const key in A) o[key] = lerp(A[key], B[key] === undefined ? A[key] : B[key], k);
    return o;
  }
  function full(p) { return Object.assign(poseZero(), p); }

  // no randomness: the whole floor follows the routine together, in time with the song
  function choose(d, b) { return routineAt(tr === 1 ? CHOREO2 : CHOREO, b); }

  /* ─────────── the saree, draped the Nivi way ───────────
     front pleats tucked at the navel, a straight wrap to the ankles with a broad border,
     the pallu rising from the right hip across the chest over the left shoulder, and
     hanging long down the back. (x > 0 is the wearer's left as we look at her.) */
  function sareePath(pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
  function drawSareeLower(c, F, P, d, hipY, hw) {
    const waistY = hipY - F * .03, hemY = -F * .02;
    const sway = (-P.bx * F * .6 + P.flare * F * .05) * .3;
    const top = hw * 1.12, bot = F * (.118 + Math.abs(P.flare) * .02);
    // the wrap: a slim column to the ankles
    g.fillStyle = c.main;
    g.beginPath();
    g.moveTo(-top, waistY);
    g.quadraticCurveTo(-top * 1.25 + sway * .3, (waistY + hemY) * .5, -bot + sway, hemY);
    g.lineTo(bot + sway, hemY);
    g.quadraticCurveTo(top * 1.25 + sway * .3, (waistY + hemY) * .5, top, waistY);
    g.closePath(); g.fill();
    // soft fold shading down the sides
    g.fillStyle = 'rgba(0,0,0,.09)';
    sareePath([[top * .55, waistY], [top, waistY], [bot + sway, hemY], [bot * .55 + sway, hemY]]); g.fill();
    // the outer layer's edge: from the waist on her left, sweeping down across to the hem on her right
    g.strokeStyle = c.trim; g.lineWidth = F * .012;
    g.beginPath(); g.moveTo(top * .9, waistY + F * .01); g.quadraticCurveTo(top * .2 + sway * .3, (waistY + hemY) * .5, -bot * .55 + sway, hemY - F * .02); g.stroke();
    // front pleats: a fan of folds from the navel to the feet
    const n = 7, pTop = waistY + F * .012, x0 = -hw * .05, tw = hw * .5, bw = bot * 1.05;
    for (let i = 0; i < n; i++) {
      const fan = Math.sin(d.t * 4 + i) * F * .004 * Math.abs(P.flare);
      const a0 = x0 - tw / 2 + tw * i / n, a1 = x0 - tw / 2 + tw * (i + 1) / n;
      const b0 = x0 - bw / 2 + bw * i / n + sway + fan, b1 = x0 - bw / 2 + bw * (i + 1) / n + sway + fan;
      g.fillStyle = i % 2 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.1)';
      sareePath([[a0, pTop], [a1, pTop], [b1, hemY], [b0, hemY]]); g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = Math.max(1, F * .004);
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(x0 - tw / 2 + tw * i / n, pTop); g.lineTo(x0 - bw / 2 + bw * i / n + sway, hemY - F * .005); g.stroke(); }
    // the broad border along the hem, zig-zagging over the pleat edges
    g.fillStyle = c.trim;
    sareePath([[-bot + sway, hemY - F * .03], [bot + sway, hemY - F * .03], [bot + sway, hemY], [-bot + sway, hemY]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 9; i++) { const x = lerp(-bot, bot, (i + .5) / 9) + sway; g.beginPath(); g.arc(x, hemY - F * .015, F * .005, 0, TAU); g.fill(); }
    g.fillStyle = c.trim;
    for (let i = 0; i < n; i++) { const xa = x0 - bw / 2 + bw * i / n + sway, xb = xa + bw / n; sareePath([[xa, hemY - F * .03], [xb, hemY - F * .03], [(xa + xb) / 2, hemY - F * .05]]); g.fill(); }
  }
  function drawPalluFront(c, F, P, hipY, shY, sw, hw) {
    const waistY = hipY - F * .03;
    // a band rising from her right hip, across the chest, over the left shoulder
    const lo1 = [-hw * 1.18, waistY + F * .015], lo2 = [sw * 1.02, shY + F * .05];
    const up1 = [sw * .5, shY - F * .03], up2 = [-hw * 1.18, waistY - F * .085];
    g.fillStyle = c.main;
    g.beginPath(); g.moveTo(lo1[0], lo1[1]);
    g.quadraticCurveTo(hw * .3, hipY - F * .06, lo2[0], lo2[1]);
    g.lineTo(sw * .98, shY - F * .025); g.lineTo(up1[0], up1[1]);
    g.quadraticCurveTo(-hw * .25, shY + F * .08, up2[0], up2[1]);
    g.closePath(); g.fill();
    // little folds along the drape
    g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = Math.max(1, F * .004);
    for (let i = 1; i <= 3; i++) {
      const k = i / 4;
      g.beginPath(); g.moveTo(lerp(lo1[0], up2[0], k), lerp(lo1[1], up2[1], k)); g.quadraticCurveTo(lerp(hw * .3, -hw * .25, k), lerp(hipY - F * .06, shY + F * .08, k), lerp(lo2[0], up1[0], k), lerp(lo2[1], up1[1], k)); g.stroke();
    }
    // the border runs along the top edge of the pallu, plus a fine line below
    g.strokeStyle = c.trim; g.lineWidth = F * .018;
    g.beginPath(); g.moveTo(up1[0], up1[1]); g.quadraticCurveTo(-hw * .25, shY + F * .08, up2[0], up2[1]); g.stroke();
    g.lineWidth = F * .006;
    g.beginPath(); g.moveTo(lo1[0], lo1[1]); g.quadraticCurveTo(hw * .3, hipY - F * .06, lo2[0], lo2[1]); g.stroke();
    // a brooch where it's pinned at the shoulder
    g.fillStyle = '#f3c95f'; g.beginPath(); g.arc(sw * .78, shY + F * .005, F * .012, 0, TAU); g.fill();
  }
  function drawPalluBack(c, F, P, d, hipY, shY, sw) {
    // the long end hangs behind her left shoulder and swings as she moves
    const fl = Math.sin(d.t * 3 + d.seed) * F * .025 - P.bx * F * .5 + P.flare * F * .05;
    const x0 = sw * .55, x1 = sw * 1.05, y0 = shY - F * .02;
    const yb = hipY + F * .26, xb0 = sw * .75 + fl * 1.4, xb1 = sw * 1.6 + fl * 1.8;
    g.fillStyle = c.main;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0 + F * .01);
    g.quadraticCurveTo(sw * 1.5 + fl, hipY - F * .05, xb1, yb);
    g.lineTo(xb0, yb + F * .01);
    g.quadraticCurveTo(sw * .7 + fl * .6, hipY - F * .05, x0, y0);
    g.closePath(); g.fill();
    // its richly worked end panel and tassels
    const k0 = .7;
    const ax = lerp(sw * 1.5 + fl, xb1, k0), ay = lerp(hipY - F * .05, yb, k0), bx = lerp(sw * .7 + fl * .6, xb0, k0), by = lerp(hipY - F * .05, yb + F * .01, k0);
    g.fillStyle = c.duppata || c.trim;
    sareePath([[bx, by], [ax, ay], [xb1, yb], [xb0, yb + F * .01]]); g.fill();
    g.strokeStyle = c.trim; g.lineWidth = F * .012;
    g.beginPath(); g.moveTo(bx, by); g.lineTo(ax, ay); g.stroke();
    g.beginPath(); g.moveTo(xb0, yb + F * .01); g.lineTo(xb1, yb); g.stroke();
    g.lineWidth = Math.max(1, F * .004);
    for (let i = 0; i <= 5; i++) { const x = lerp(xb0, xb1, i / 5), y = lerp(yb + F * .01, yb, i / 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + fl * .2, y + F * .025); g.stroke(); }
  }

  /* salwar kameez dupatta: draped over both shoulders, ends hanging down the back */
  function drawDupattaBack(c, F, P, d, hipY, shY, sw) {
    [-1, 1].forEach(sd => {
      const fl = Math.sin(d.t * 3 + d.seed + sd) * F * .02 - P.bx * F * .45;
      const x0 = sd * sw * .9, endY = hipY + F * .24;
      g.fillStyle = c.duppata;
      g.beginPath();
      g.moveTo(x0 - sd * F * .02, shY - F * .03);
      g.quadraticCurveTo(sd * sw * 1.35 + fl * .5, hipY - F * .1, sd * sw * 1.2 + fl, endY);
      g.lineTo(sd * sw * 1.2 + sd * F * .07 + fl, endY + F * .01);
      g.quadraticCurveTo(sd * sw * 1.6 + fl * .5, hipY - F * .1, x0 + sd * F * .04, shY);
      g.closePath(); g.fill();
      // border at the end + tassels
      g.strokeStyle = c.patches[0]; g.lineWidth = F * .014;
      g.beginPath(); g.moveTo(sd * sw * 1.2 + fl, endY - F * .02); g.lineTo(sd * sw * 1.2 + sd * F * .07 + fl, endY - F * .01); g.stroke();
      g.strokeStyle = c.trim; g.lineWidth = Math.max(1, F * .005);
      for (let k = 0; k < 4; k++) { const tx = sd * sw * 1.2 + fl + sd * F * (.01 + k * .018); g.beginPath(); g.moveTo(tx, endY + F * .004); g.lineTo(tx, endY + F * .03); g.stroke(); }
    });
  }
  function drawDupattaFront(c, F, P, d, shY, sw) {
    const sag = F * (.19 + .01 * Math.sin(d.t * 3 + d.seed)), band = F * .065;
    g.fillStyle = c.duppata;
    g.beginPath();
    g.moveTo(-sw * 1.02, shY - F * .015);
    g.quadraticCurveTo(0, shY + sag * 1.5, sw * 1.02, shY - F * .015);
    g.lineTo(sw * .62, shY - F * .04);
    g.quadraticCurveTo(0, shY + (sag - band) * 1.5, -sw * .62, shY - F * .04);
    g.closePath(); g.fill();
    // patchwork / watercolour patches along the drape
    const n = 7;
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, x = lerp(-sw * .82, sw * .82, u);
      const y = shY - F * .03 + (1 - (2 * u - 1) ** 2) * (sag - band * .5) * .75 + band * .35;
      g.fillStyle = c.patches[i % c.patches.length]; g.globalAlpha = .85;
      g.beginPath(); g.moveTo(x, y - band * .3); g.lineTo(x + band * .32, y); g.lineTo(x, y + band * .3); g.lineTo(x - band * .32, y); g.closePath(); g.fill();
    }
    g.globalAlpha = 1;
    // border along the lower edge
    g.strokeStyle = c.trim; g.lineWidth = F * .009;
    g.beginPath(); g.moveTo(-sw * 1.02, shY - F * .015); g.quadraticCurveTo(0, shY + sag * 1.5, sw * 1.02, shY - F * .015); g.stroke();
  }

  function drawDancer(d, pose, F) {
    const c = d.c;
    const P = pose;
    g.save();
    g.translate(d.x + P.bx * F, d.y);
    // floor shadow + glow
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.beginPath(); g.ellipse(0, 0, F * .22, F * .05, 0, 0, TAU); g.fill();
    if (c.star) {
      const rg = g.createRadialGradient(0, -F * .5, 0, 0, -F * .5, F * .8);
      rg.addColorStop(0, 'rgba(255,211,110,.28)'); rg.addColorStop(1, 'rgba(255,211,110,0)');
      g.fillStyle = rg; g.fillRect(-F, -F * 1.4, F * 2, F * 1.6);
    }
    g.scale(P.flip, 1);
    const hipY = -F * .42 + P.by * F, shY = hipY - F * .27;
    const sw = F * (c.g === 'f' ? .105 : .12), hw = F * .075;
    const arm = F * .052, leg = F * .065;
    const ua = F * .15, fa = F * .14, th = F * .215, sh = F * .2;
    const flip = P.flip;

    // a saree's pallu hangs down the back from the left shoulder (behind everything else)
    if (c.g === 'f' && c.dress === 'saree') drawPalluBack(c, F, P, d, hipY, shY, sw);
    const salwar = c.g === 'f' && c.dress === 'salwar';
    if (salwar) drawDupattaBack(c, F, P, d, hipY, shY, sw);

    // ── legs ──
    const legCol = c.g === 'f' && !salwar ? c.skin : c.pants;
    const drawLeg = (side, la, ka, lift) => {
      const hx = side * hw * .6;
      const a1 = (la * D) * side;
      const thL = th * (1 - .55 * lift);
      const kx = hx + Math.sin(a1) * thL, ky = hipY + Math.cos(a1) * thL;
      const a2 = a1 - side * (ka * D) + side * lift * .5;
      const fx = kx + Math.sin(a2) * sh * (1 - .1 * lift), fy = Math.min(-F * .01, ky + Math.cos(a2) * sh) - lift * F * .02;
      g.strokeStyle = legCol; g.lineCap = 'round';
      if (salwar) {
        // loose salwar, gathered into a cuff at the ankle
        const cx2 = lerp(kx, fx, .84), cy2 = lerp(ky, fy, .84);
        g.lineJoin = 'round';
        g.lineWidth = leg * 1.75; g.beginPath(); g.moveTo(hx, hipY); g.lineTo(kx, ky); g.stroke();
        g.lineWidth = leg * 1.5; g.beginPath(); g.moveTo(kx, ky); g.lineTo(cx2, cy2); g.stroke();
        g.strokeStyle = c.trim; g.lineWidth = leg * .95; g.beginPath(); g.moveTo(cx2, cy2); g.lineTo(fx, fy); g.stroke();
      } else {
        g.lineWidth = leg;
        g.beginPath(); g.moveTo(hx, hipY); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
      }
      // jutti / sandals
      g.fillStyle = c.g === 'f' ? '#e9b949' : '#8a5a2c';
      g.beginPath(); g.ellipse(fx + side * F * .025, fy + F * .012, F * .05, F * .022, 0, 0, TAU); g.fill();
      return { fx, fy };
    };
    if (c.g !== 'f' || c.dress === 'none' || salwar) {
      drawLeg(-1, P.lL, P.kL, P.liftL); drawLeg(1, P.lR, P.kR, P.liftR);
    } else {
      // feet peeking under the skirt
      drawLeg(-1, P.lL * .5, P.kL * .5, P.liftL * .3); drawLeg(1, P.lR * .5, P.kR * .5, P.liftR * .3);
    }

    // ── upper body tilts around the hips ──
    g.save();
    g.translate(0, hipY); g.rotate(P.tilt); g.translate(0, -hipY);

    const saree = c.g === 'f' && c.dress === 'saree';
    if (saree) drawSareeLower(c, F, P, d, hipY, hw);
    else if (salwar) { /* the kameez is drawn with the torso below */ }
    // lehenga: a full flared skirt hanging from the waist, swinging with the hips
    else if (c.g === 'f') {
      const waistY = hipY - F * .02, hemY = -F * .03;
      const fl = P.flare;
      const lw = c.dress === 'saree' ? F * .16 : F * .25;
      const sway = -P.bx * F * .6 + fl * F * .04;
      g.fillStyle = c.main;
      g.beginPath();
      g.moveTo(-hw * 1.15, waistY);
      g.quadraticCurveTo(-lw * .7 + sway * .4, (waistY + hemY) / 2, -lw * (1 + Math.abs(fl) * .12) + sway, hemY);
      // wavy hem
      const n = 8;
      for (let i = 1; i <= n; i++) {
        const xx = lerp(-lw * (1 + Math.abs(fl) * .12), lw * (1 + Math.abs(fl) * .12), i / n) + sway;
        const yy = hemY + (i % 2 ? F * .012 : 0);
        g.lineTo(xx, yy);
      }
      g.quadraticCurveTo(lw * .7 + sway * .4, (waistY + hemY) / 2, hw * 1.15, waistY);
      g.closePath(); g.fill();
      // embroidery border + pleats
      g.strokeStyle = c.trim; g.lineWidth = F * .022;
      g.beginPath(); g.moveTo(-lw + sway, hemY - F * .02); g.lineTo(lw + sway, hemY - F * .02); g.stroke();
      g.lineWidth = Math.max(1, F * .006); g.globalAlpha = .5;
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * hw * .3, waistY + F * .01); g.lineTo(i * lw * .28 + sway, hemY - F * .03); g.stroke(); }
      g.globalAlpha = 1;
      if (c.dress === 'lehenga') {
        // little gold buti dots
        g.fillStyle = c.trim;
        for (let i = 0; i < 14; i++) { const u = ((i * 37) % 100) / 100 - .5, v = ((i * 61) % 100) / 100; g.beginPath(); g.arc(u * lw * 1.5 * (.4 + v) + sway * v, lerp(waistY, hemY, v * .85 + .05), F * .007, 0, TAU); g.fill(); }
      }
    }

    // torso
    if (salwar) {
      // kameez: fitted to the waist, then flaring to the knee, slit at the sides
      const sway = -P.bx * F * .3 + P.flare * F * .03, kHem = hipY + F * .2, wY = hipY - F * .06;
      g.fillStyle = c.main;
      g.beginPath();
      g.moveTo(-sw, shY + F * .01);
      g.quadraticCurveTo(-sw * 1.05, shY - F * .025, -sw * .4, shY - F * .03);
      g.lineTo(sw * .4, shY - F * .03);
      g.quadraticCurveTo(sw * 1.05, shY - F * .025, sw, shY + F * .01);
      g.lineTo(hw * 1.08, wY);
      g.quadraticCurveTo(hw * 1.3, hipY + F * .05, hw * 1.6 + sway, kHem);
      g.lineTo(-hw * 1.6 + sway, kHem);
      g.quadraticCurveTo(-hw * 1.3, hipY + F * .05, -hw * 1.08, wY);
      g.closePath(); g.fill();
      // side slits
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = Math.max(1, F * .007);
      [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * hw * 1.22, hipY + F * .02); g.lineTo(sd * hw * 1.5 + sway, kHem); g.stroke(); });
      // hem border, neckline embroidery, little buti
      g.strokeStyle = c.trim; g.lineWidth = F * .018;
      g.beginPath(); g.moveTo(-hw * 1.6 + sway, kHem - F * .012); g.lineTo(hw * 1.6 + sway, kHem - F * .012); g.stroke();
      g.lineWidth = F * .01;
      g.beginPath(); g.moveTo(-F * .045, shY - F * .03); g.lineTo(0, shY + F * .05); g.lineTo(F * .045, shY - F * .03); g.stroke();
      g.fillStyle = c.trim;
      for (let i = 0; i < 10; i++) { const u = ((i * 37) % 100) / 100 - .5, v = ((i * 61) % 100) / 100; g.beginPath(); g.arc(u * hw * 2 * (1 + v * .4) + sway * v, lerp(shY + F * .12, kHem - F * .04, v), F * .006, 0, TAU); g.fill(); }
    }
    const topCol = c.g === 'f' ? c.top : c.main;
    const hemY2 = c.g === 'f' ? hipY - F * .01 : hipY + F * .13;
    const hemW = c.g === 'f' ? hw * 1.1 : hw + F * .055;
    if (!salwar) { // (the kameez above is the whole top)
      g.fillStyle = topCol;
      g.beginPath();
      g.moveTo(-sw, shY + F * .01);
      g.quadraticCurveTo(-sw * 1.05, shY - F * .025, -sw * .4, shY - F * .03);
      g.lineTo(sw * .4, shY - F * .03);
      g.quadraticCurveTo(sw * 1.05, shY - F * .025, sw, shY + F * .01);
      g.lineTo(hemW + (c.g === 'f' ? 0 : P.bx * -F * .1), hemY2);
      g.lineTo(-hemW + (c.g === 'f' ? 0 : P.bx * -F * .1), hemY2);
      g.closePath(); g.fill();
    }
    if (c.g === 'f') {
      // waist sliver (a saree blouse is short, so more midriff shows) + necklace
      if (saree) { g.fillStyle = c.skin; g.fillRect(-hw * 1.08, shY + F * .14, hw * 2.16, hipY - F * .03 - (shY + F * .14)); }
      else if (!salwar) { g.fillStyle = c.skin; g.fillRect(-hw * 1.05, hipY - F * .075, hw * 2.1, F * .035); }
      g.strokeStyle = '#f3c95f'; g.lineWidth = F * .008;
      g.beginPath(); g.arc(0, shY - F * .03, F * .05, .3, Math.PI - .3); g.stroke();
    } else {
      // kurta placket, buttons, hem border
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = F * .006;
      g.beginPath(); g.moveTo(0, shY - F * .03); g.lineTo(0, shY + F * .1); g.stroke();
      g.fillStyle = '#f3c95f';
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, shY + F * (.0 + i * .035), F * .008, 0, TAU); g.fill(); }
      if (c.pattern) {
        g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = F * .006;
        for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-sw * .5 + i * sw * .25, shY + F * .14, F * .03, 0, Math.PI); g.stroke(); }
      }
      g.strokeStyle = 'rgba(243,201,95,.8)'; g.lineWidth = F * .012;
      g.beginPath(); g.moveTo(-hemW + P.bx * -F * .1, hemY2 - F * .015); g.lineTo(hemW + P.bx * -F * .1, hemY2 - F * .015); g.stroke();
      if (c.jacket) {
        g.fillStyle = c.jacket;
        [-1, 1].forEach(s => {
          g.beginPath();
          g.moveTo(s * sw * .95, shY + F * .01); g.lineTo(s * sw * .35, shY - F * .03);
          g.lineTo(s * F * .012, shY + F * .1); g.lineTo(s * F * .012, hipY - F * .01);
          g.lineTo(s * (hw + F * .03), hipY - F * .01); g.closePath(); g.fill();
        });
      }
      if (c.stole) {
        g.fillStyle = c.stole;
        g.beginPath(); g.moveTo(-sw * .7, shY - F * .03); g.lineTo(-sw * .35, shY - F * .03); g.lineTo(-sw * .3, hipY + F * .02); g.lineTo(-sw * .62, hipY + F * .04); g.closePath(); g.fill();
        g.fillStyle = '#fff'; g.fillRect(-sw * .62, hipY - F * .02, sw * .3, F * .015);
      }
      if (c.g === 'k') {
        // hoodie pocket + strings
        g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = F * .007;
        g.beginPath(); g.moveTo(-hw * .8, hipY - F * .02); g.lineTo(hw * .8, hipY - F * .02); g.stroke();
        g.strokeStyle = '#eee'; g.beginPath(); g.moveTo(-F * .02, shY - F * .02); g.lineTo(-F * .025, shY + F * .06); g.moveTo(F * .02, shY - F * .02); g.lineTo(F * .025, shY + F * .06); g.stroke();
      }
    }

    if (saree) drawPalluFront(c, F, P, hipY, shY, sw, hw);
    else if (salwar) drawDupattaFront(c, F, P, d, shY, sw);
    // lehenga dupatta: across one shoulder and flowing behind
    else if (c.g === 'f') {
      const fl = Math.sin(d.t * 3 + d.seed) * F * .03 - P.bx * F * .5;
      g.fillStyle = c.duppata; g.globalAlpha = .82;
      g.beginPath();
      g.moveTo(-sw * .9, shY - F * .02);
      g.lineTo(-sw * .45, shY - F * .035);
      g.quadraticCurveTo(hw * .2, hipY - F * .12, hw * 1.2, hipY - F * .02);
      g.lineTo(hw * .9, hipY + F * .02);
      g.quadraticCurveTo(-hw * .2, hipY - F * .08, -sw * .95, shY + F * .05);
      g.closePath(); g.fill();
      // trailing end
      g.beginPath();
      g.moveTo(-sw * .95, shY);
      g.quadraticCurveTo(-sw * 1.5 + fl, hipY - F * .05, -sw * 1.25 + fl * 1.6, hipY + F * (c.dress === 'saree' ? .16 : .1));
      g.lineTo(-sw * 1.0 + fl * 1.5, hipY + F * (c.dress === 'saree' ? .17 : .11));
      g.quadraticCurveTo(-sw * 1.1 + fl * .6, hipY - F * .06, -sw * .75, shY + F * .02);
      g.closePath(); g.fill();
      g.globalAlpha = 1;
      g.strokeStyle = c.trim; g.lineWidth = F * .008;
      g.beginPath(); g.moveTo(-sw * .45, shY - F * .035); g.quadraticCurveTo(hw * .2, hipY - F * .12, hw * 1.2, hipY - F * .02); g.stroke();
    }

    // neck (behind the head sticker)
    g.fillStyle = c.skin;
    g.fillRect(-F * .03, shY - F * .08, F * .06, F * .07);

    // arms
    const sleeve = c.g === 'f' ? c.top : c.main;
    const drawArm = (side, sa, ea) => {
      const sx = side * sw * .92, sy = shY + F * .005;
      const a1 = sa * D, a2 = (sa + ea) * D;
      const ex = sx + side * Math.sin(a1) * ua, ey = sy + Math.cos(a1) * ua;
      const hx = ex + side * Math.sin(a2) * fa, hy = ey + Math.cos(a2) * fa;
      g.lineCap = 'round';
      if (saree) {
        // short blouse sleeve, bare arm below it
        g.strokeStyle = c.skin; g.lineWidth = arm * .9;
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
        g.strokeStyle = sleeve; g.lineWidth = arm * 1.05;
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(lerp(sx, ex, .45), lerp(sy, ey, .45)); g.stroke();
      } else {
        g.strokeStyle = sleeve; g.lineWidth = arm;
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
      }
      g.strokeStyle = c.g === 'f' ? c.skin : sleeve; g.lineWidth = arm * .85;
      g.beginPath(); g.moveTo(ex, ey); g.lineTo(hx, hy); g.stroke();
      if (salwar) { // three-quarter kameez sleeve with an embroidered cuff
        const qx = lerp(ex, hx, .5), qy = lerp(ey, hy, .5);
        g.strokeStyle = sleeve; g.lineWidth = arm * .95;
        g.beginPath(); g.moveTo(ex, ey); g.lineTo(qx, qy); g.stroke();
        g.strokeStyle = c.trim; g.lineWidth = arm;
        g.beginPath(); g.moveTo(lerp(ex, hx, .44), lerp(ey, hy, .44)); g.lineTo(qx, qy); g.stroke();
      }
      if (c.g === 'f') { // bangles
        g.strokeStyle = '#f3c95f'; g.lineWidth = arm * .9;
        const bx = lerp(ex, hx, .78), by2 = lerp(ey, hy, .78);
        g.beginPath(); g.moveTo(bx, by2); g.lineTo(lerp(ex, hx, .86), lerp(ey, hy, .86)); g.stroke();
      }
      g.fillStyle = c.skin;
      g.beginPath(); g.arc(hx, hy, arm * .62, 0, TAU); g.fill();
    };
    drawArm(-1, P.sL, P.eL);
    drawArm(1, P.sR, P.eR);

    // head: the sticker face, bobbing on the neck
    const img = d.img;
    if (img && img.complete) {
      const clipH = img.naturalHeight * (c.chin + .07);
      const headH = F * .44;
      const s = headH / clipH;
      const iw = img.naturalWidth * s;
      g.save();
      g.translate(0, shY - F * .03);
      g.rotate(P.head * .6);
      g.scale(flip < 0 ? -1 : 1, 1); // keep the face readable while spinning
      g.beginPath(); g.rect(-iw, -headH - F * .02, iw * 2, headH + F * .02); g.clip();
      g.drawImage(img, -c.cx * iw, -c.chin * img.naturalHeight * s - F * .005, iw, img.naturalHeight * s);
      g.restore();
      if (c.star) {
        // a little tiara for the birthday girl
        g.save(); g.translate(0, shY - F * .03); g.rotate(P.head * .6);
        const ty = -headH * .98, tw = F * .14;
        g.fillStyle = '#ffd36e'; g.strokeStyle = '#b8860b'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(-tw / 2, ty + F * .03);
        g.lineTo(-tw / 2, ty); g.lineTo(-tw / 4, ty + F * .015); g.lineTo(0, ty - F * .02); g.lineTo(tw / 4, ty + F * .015); g.lineTo(tw / 2, ty); g.lineTo(tw / 2, ty + F * .03); g.closePath();
        g.fill(); g.stroke();
        g.fillStyle = '#ff6fae'; g.beginPath(); g.arc(0, ty + F * .005, F * .01, 0, TAU); g.fill();
        g.restore();
      }
    }
    g.restore(); // tilt
    g.restore();
  }

  /* speech bubble on the canvas */
  function bubble(x, y, text, F) {
    g.save();
    g.font = `700 ${Math.round(Math.max(14, F * .09))}px Fredoka, sans-serif`;
    const w = g.measureText(text).width + 28, h = Math.max(30, F * .16);
    g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 12;
    rr(x - w / 2, y - h, w, h, h / 2); g.fill();
    g.shadowBlur = 0;
    g.beginPath(); g.moveTo(x - 8, y - 2); g.lineTo(x, y + 12); g.lineTo(x + 8, y - 2); g.fill();
    g.fillStyle = '#5a2470'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, x, y - h / 2 + 1);
    g.restore();
  }

  /* confetti + hearts */
  function burst(n, x, y) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 260 + Math.random() * 420;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * 12, life: 2.2 + Math.random(), c: `hsl(${Math.random() * 360},90%,65%)`, s: 4 + Math.random() * 5 });
    }
  }
  function drawParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += 520 * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= dt;
      if (p.life <= 0 || p.y > H + 20) { parts.splice(i, 1); continue; }
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = clamp(p.life, 0, 1);
      g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore();
    }
  }

  /* ─────────── lyrics ─────────── */
  const LY = () => window.SONG_LYRICS || [];
  let curLine = -2;
  function updateLyrics(t) {
    const lines = LY();
    let idx = -1;
    for (let i = 0; i < lines.length; i++) if (t >= lines[i].t - .15) idx = i;
    if (idx >= 0 && t > lines[idx].e + 1.2 && (idx + 1 >= lines.length || t < lines[idx + 1].t - .15)) idx = idx; // keep showing until the next line
    if (idx !== curLine) {
      curLine = idx;
      const ln = lines[idx];
      const nx = lines[idx + 1];
      if (ln) {
        ui.sec.textContent = ln.sec || '';
        ui.sec.style.visibility = ln.sec ? 'visible' : 'hidden';
        ui.line.innerHTML = ln.words.map(w => `<span>${w.w}</span>`).join(' ');
        gsap.fromTo(ui.line, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .35, ease: 'back.out(2)' });
      } else {
        ui.line.innerHTML = '<span class="on">♪ ♫ ♪</span>';
        ui.sec.style.visibility = 'hidden';
      }
      ui.next.textContent = nx ? nx.text : '';
    }
    const ln = lines[curLine];
    if (ln) {
      const spans = ui.line.children;
      for (let i = 0; i < spans.length; i++) {
        const on = t >= ln.words[i].t;
        if (on !== spans[i].classList.contains('on')) spans[i].classList.toggle('on', on);
      }
    }
  }

  /* ─────────── main loop ─────────── */
  let somyaSays = null, clock = 0, userPaused = false, wall = 0, ctl = null, gapT = 0;
  function frame(now) {
    if (!active) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    // the song is the clock; if the browser blocks the audio, keep time ourselves
    wall += dt;
    if (audio && !audio.paused) clock = audio.currentTime;
    else if (phase === 'play' && !userPaused) { clock += dt; if (clock > TRACKS[tr].len) songEnded(); }
    else if (phase === 'gap' && !userPaused) { gapT += dt; showGap(); if (gapT >= GAP) startTrack(tr + 1); }
    else if (phase === 'end') clock += dt;
    ctl && ctl.set(phase === 'gap' ? !userPaused : !!audio && !audio.paused);
    const t = clock;
    // while paused (or between songs) the music stands still, but the room keeps gently breathing
    const rest = userPaused || phase === 'gap';
    const b = rest ? wall / BEAT : (t - PHASE) / BEAT;
    const en = userPaused ? .12 : phase === 'gap' ? .25 : energyAt(t);
    const F = L.F;

    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.drawImage(bg, 0, 0, W, H);
    drawLedWall(t, b, en);
    drawBeams(t, b, en, true);
    drawDisco(t, b, en);
    drawFloor(t, b, en);
    drawBooth(t, b, en);
    drawBoothSubs(t, b, en);
    drawDjSign(t, b, en);
    drawLasers(t, b, en);
    drawSpeaker(L.spkW * .62, L.frontY - F * .1, t, b, en);
    drawSpeaker(W - L.spkW * .62, L.frontY - F * .1, t, b, en);
    {
      const ledW = Math.min(W * .62, 900), room = W / 2 - ledW / 2;
      const la = Math.min(L.spkW * .9, room * .5) / 2 + 14;
      drawLineArray(W / 2 - ledW / 2 - la, t, b, en, 1);
      drawLineArray(W / 2 + ledW / 2 + la, t, b, en, -1);
    }
    drawTruss(t, b, en);
    drawHaze(now / 1000);

    // dancers: back row first
    const order = dancers.slice().sort((a, c) => a.y - c.y);
    for (const d of order) {
      d.t = now / 1000;
      const sc = ROW_SCALE[d.row];
      const Fd = F * sc;
      // where should they be right now?
      const tx = W * d.slot, ty = [L.frontY, L.backY, L.back2Y][d.row];
      let move = 'idle', amp = .7 + .3 * en;
      if (d.state === 'off') continue;
      if (d.state === 'enter') {
        const k = clamp((t - d.t0) / d.dur, 0, 1), e = ease(k);
        d.x = lerp(d.sx, tx, e); d.y = ty;
        move = d.id === 'somya' ? 'walk' : 'walkDance';
        if (k >= 1) d.state = d.id === 'somya' ? 'wave' : 'dance';
      } else {
        d.x = tx; d.y = ty;
        if (d.state === 'wave') move = 'wave';
        else if (phase === 'end') move = 'finish';
        else if (rest) move = 'idle';
        else move = choose(d, b, t, en);
      }
      // blend between moves over half a beat
      if (move !== d.move) { d.prev = d.move; d.move = move; d.blend = 0; }
      d.blend = Math.min(1, d.blend + dt / (BEAT * .5));
      const P1 = full(MOVES[d.move](b + d.offset, amp));
      const pose = d.blend < 1 && d.prev ? mixPose(full(MOVES[d.prev](b + d.offset, amp)), P1, ease(d.blend)) : P1;
      // dancers walking in face the way they walk
      if (d.state === 'enter' && d.id !== 'somya') pose.head += Math.sin(b * Math.PI) * .1;
      drawDancer(d, pose, Fd);
    }
    // front beams over everyone
    drawBeams(t, b, en, false);
    drawParts(dt);
    // strobe flash on the big drops
    const drop = tr === 0 && phase === 'play' && DROPS.find(x => t >= x && t < x + .25);
    if (drop) { g.fillStyle = `rgba(255,255,255,${.5 * (1 - (t - drop) / .25)})`; g.fillRect(0, 0, W, H); }
    if (somyaSays && t < somyaSays.until) {
      const s = dancers.find(x => x.id === 'somya');
      bubble(s.x, s.y - F * 1.16, somyaSays.text, F);
    }
    if (tr === 0 && phase === 'play') { updateLyrics(t); cues(t); }
  }

  /* ─────────── the playlist: song 1, five quiet seconds, song 2 ─────────── */
  function title(sec, line, next) {
    ui.sec.textContent = sec; ui.sec.style.visibility = sec ? 'visible' : 'hidden';
    ui.line.innerHTML = line; ui.next.textContent = next || '';
    gsap.fromTo(ui.line, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .35, ease: 'back.out(2)' });
  }
  let gapShown = -1;
  function showGap() {
    const n = Math.max(1, Math.ceil(GAP - gapT));
    if (n === gapShown) return;
    gapShown = n;
    title('up next', `<span class="on">♪ ${TRACKS[tr + 1].name} ♪</span>`, `starts in ${n}…`);
  }
  function songEnded() {
    if (phase !== 'play') return;
    if (tr + 1 >= TRACKS.length) { end(false); return; }
    phase = 'gap'; gapT = 0; gapShown = -1;
    somyaSays = { text: 'One more song! 🎶', until: Infinity };
    showGap();
  }
  function startTrack(i) {
    audio && audio.pause();
    tr = i; audio = audios[i];
    BEAT = 60 / TRACKS[i].bpm; PHASE = TRACKS[i].phase;
    phase = 'play'; clock = 0; somyaSays = null;
    ctl && ctl.label && ctl.label(TRACKS[i].name);
    // by the second song everyone is on the floor, whatever happened before
    if (i > 0) dancers.forEach(d => { if (d.state !== 'dance') d.state = 'dance'; });
    audio.currentTime = 0;
    applyMute();
    const p = audio.play(); p && p.catch(() => {});
    if (i > 0) {
      title('now playing', `<span class="on">♪ ${TRACKS[i].name} ♪</span>`, '');
      burst(90, W * .3, L.floorY); burst(90, W * .7, L.floorY);
    }
  }

  /* timed events: entrances, bubbles, bursts */
  const CUE = () => window.SONG_CUES || { somya: 6.1, somyaWalk: 4.6, letsdance: 10.9, enter: {}, drops: [39.92, 91.02], outro: 113.4 };
  let DROPS = CUE().drops;
  let fired = {};
  function once(key, cond, fn) { if (!fired[key] && cond) { fired[key] = true; fn(); } }
  function cues(t) {
    const C = CUE();
    // Somya walks in first ("hamari Somya ki entry fast hai")
    once('somya', t >= C.somya, () => {
      const s = dancers.find(x => x.id === 'somya');
      s.state = 'enter'; s.t0 = t; s.dur = C.somyaWalk; s.sx = -W * .12;
    });
    once('letsdance', t >= C.letsdance, () => { somyaSays = { text: "Let's dance! 💃", until: C.letsdance + 4.2 }; });
    // then everyone dances in as their name is sung
    ENTER_ORDER.forEach((id, i) => once('in-' + id, t >= ((C.enter || {})[id] || C.letsdance + 2 + i * .5), () => {
      const d = dancers.find(x => x.id === id);
      d.state = 'enter'; d.t0 = t; d.dur = 2.8; d.sx = d.slot < .5 ? -W * .12 : W * 1.12;
      const s = dancers.find(x => x.id === 'somya');
      if (s.state === 'wave' && id === 'sejal') s.state = 'dance';
    }));
    once('somyaDance', t >= C.letsdance + 4.2, () => { const s = dancers.find(x => x.id === 'somya'); if (s.state === 'wave') s.state = 'dance'; });
    DROPS.forEach((x, i) => once('drop' + i, t >= x, () => { burst(70, W * .3, L.floorY); burst(70, W * .7, L.floorY); }));
    once('cake', t >= C.outro, () => burst(90, W / 2, L.floorY * .9));
  }

  /* ─────────── the figure rig, shared with the cake scene ─────────── */
  function geom(c, F, P) {
    const hipY = -F * .42 + P.by * F, shY = hipY - F * .27;
    return { hipY, shY, sw: F * (c.g === 'f' ? .105 : .12), ua: F * .15, fa: F * .14 };
  }
  // world point -> body frame (undo position, flip and tilt)
  function toBody(d, F, P, wx, wy, hipY) {
    const lx = (wx - d.x - P.bx * F) / (Math.abs(P.flip) < .05 ? .05 : P.flip), ly = wy - d.y;
    const c = Math.cos(-P.tilt), s = Math.sin(-P.tilt), y = ly - hipY;
    return [lx * c - y * s, lx * s + y * c + hipY];
  }
  function toWorld(d, F, P, x, y, hipY) {
    const c = Math.cos(P.tilt), s = Math.sin(P.tilt), yy = y - hipY;
    return [d.x + P.bx * F + (x * c - yy * s) * P.flip, d.y + x * s + yy * c + hipY];
  }
  // two-bone IK: angles (sa, ea) that put the hand on a world point
  function armReach(d, F, P, side, wx, wy) {
    const G = geom(d.c, F, P);
    const [tx, ty] = toBody(d, F, P, wx, wy, G.hipY);
    const sx = side * G.sw * .92, sy = G.shY + F * .005;
    const dx = tx - sx, dy = ty - sy;
    const dist = clamp(Math.hypot(dx, dy), 1e-3, (G.ua + G.fa) * .999);
    const base = Math.atan2(side * dx, dy);
    const al = Math.acos(clamp((G.ua * G.ua + dist * dist - G.fa * G.fa) / (2 * G.ua * dist), -1, 1));
    const a1 = base + al;
    const ex = sx + side * Math.sin(a1) * G.ua, ey = sy + Math.cos(a1) * G.ua;
    const a2 = Math.atan2(side * (tx - ex), ty - ey);
    return { s: a1 / D, e: (a2 - a1) / D };
  }
  // where a hand is in the world, and which way the forearm points
  function handAt(d, F, P, side) {
    const G = geom(d.c, F, P);
    const sa = side < 0 ? P.sL : P.sR, ea = side < 0 ? P.eL : P.eR;
    const sx = side * G.sw * .92, sy = G.shY + F * .005;
    const a1 = sa * D, a2 = (sa + ea) * D;
    const ex = sx + side * Math.sin(a1) * G.ua, ey = sy + Math.cos(a1) * G.ua;
    const hx = ex + side * Math.sin(a2) * G.fa, hy = ey + Math.cos(a2) * G.fa;
    const [wx, wy] = toWorld(d, F, P, hx, hy, G.hipY), [qx, qy] = toWorld(d, F, P, ex, ey, G.hipY);
    return { x: wx, y: wy, ang: Math.atan2(wy - qy, wx - qx) };
  }
  function drawFigure(ctx, d, pose, F) { const old = g; g = ctx; drawDancer(d, pose, F); g = old; }
  function makeFigure(id) {
    const p = (window.PEOPLE || []).find(x => x.id === id);
    const img = new Image();
    if (p) img.src = p.src;
    return { id, c: CAST[id], img, x: 0, y: 0, t: 0, seed: Object.keys(CAST).indexOf(id) };
  }
  const rig = { CAST, MOVES, CHOREO, choreoAt, full, mixPose, poseZero, drawFigure, armReach, handAt, makeFigure };

  /* ─────────── DOM + lifecycle ─────────── */
  function build() {
    if (built) return;
    root = document.createElement('div');
    root.className = 'dance-ui';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `
      <canvas class="dz-canvas"></canvas>
      <div class="dz-lyrics"><span class="dz-sec"></span><p class="dz-line"></p><p class="dz-next"></p></div>
      <button class="dz-skip" type="button">skip <span aria-hidden="true">›</span></button>
      <div class="dz-end">
        <p class="dz-end-kicker">✦ what a party ✦</p>
        <h2 class="dz-end-title">Somya ka Jashn!</h2>
        <button class="dz-back" type="button">back to the party 🎂</button>
      </div>`;
    const fl = $('.flash');
    fl ? fl.parentNode.insertBefore(root, fl) : document.body.appendChild(root);
    cv = root.querySelector('.dz-canvas');
    g = cv.getContext('2d');
    ctl = window.SongControls({ onToggle: togglePlay, onRestart: restart });
    root.appendChild(ctl.el);
    ui = { lyrics: root.querySelector('.dz-lyrics'), sec: root.querySelector('.dz-sec'), line: root.querySelector('.dz-line'), next: root.querySelector('.dz-next'), end: root.querySelector('.dz-end') };
    root.querySelector('.dz-skip').addEventListener('click', () => end(true));
    root.querySelector('.dz-back').addEventListener('click', finish);
    addEventListener('resize', () => { if (active) layout(); });
    // mute along with the site's sound button
    const snd = $('.sound');
    snd && snd.addEventListener('click', () => setTimeout(applyMute, 0));

    const people = window.PEOPLE || [];
    Object.keys(CAST).forEach((id, i) => {
      const p = people.find(x => x.id === id);
      const img = new Image();
      if (p) img.src = p.src;
      const [slot, row] = SLOTS[id];
      dancers.push({ id, c: CAST[id], img, slot, row, x: 0, y: 0, state: 'off', move: 'idle', prev: null, blend: 1, seed: i, offset: (i % 3) * .0 });
    });
    built = true;
  }
  function preload() {
    if (audios.length) return;
    audios = TRACKS.map(T => {
      const a = new Audio(T.src);
      a.preload = 'auto';
      a.addEventListener('ended', () => { if (a === audio) songEnded(); });
      return a;
    });
    audio = audios[0];
  }
  /* +50% volume: an <audio> element tops out at 1.0, so the songs go through a
     gain stage, with a limiter after it so the louder peaks don't crackle */
  let actx = null, boost = null, wired = false;
  function louder() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!actx && AC && location.protocol !== 'file:') {
      try {
        actx = new AC();
        boost = actx.createGain(); boost.gain.value = VOLUME_BOOST;
        const lim = actx.createDynamicsCompressor();
        lim.threshold.value = -3; lim.knee.value = 4; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .25;
        boost.connect(lim); lim.connect(actx.destination);
      } catch (e) { actx = null; }
    }
    if (!actx) return;
    // only reroute the songs once the browser lets the audio graph run;
    // until then they keep playing at normal volume rather than going silent
    const wire = () => {
      if (wired || actx.state !== 'running') return;
      try { audios.forEach(a => actx.createMediaElementSource(a).connect(boost)); wired = true; applyMute(); } catch (e) { /* keep normal volume */ }
    };
    if (actx.state === 'running') wire();
    else actx.resume().then(wire).catch(() => {});
  }
  function applyMute() {
    const m = !!(window.BirthdayMusic && window.BirthdayMusic.muted);
    audios.forEach(a => { a.muted = m; });
    if (boost) boost.gain.value = m ? 0 : VOLUME_BOOST;
  }

  /* fresh start: song from 0, stage empty, Somya walks in again */
  function resetShow() {
    fired = {}; parts.length = 0; somyaSays = null; curLine = -2; userPaused = false; gapT = 0;
    dancers.forEach(d => { d.state = 'off'; d.move = 'idle'; d.prev = null; d.blend = 1; });
    ui.end.classList.remove('is-on');
    gsap.set(ui.end, { autoAlpha: 0 });
    audios.forEach(a => { a.pause(); });
    louder();
    startTrack(0);
  }
  function restart() {
    if (!active) return;
    resetShow();
    window.BirthdayMusic && window.BirthdayMusic.setMood && window.BirthdayMusic.setMood('silent');
  }
  function togglePlay() {
    if (!active) return;
    if (phase === 'end') { restart(); return; }
    if (phase === 'gap') { userPaused = !userPaused; return; }
    if (audio.paused) {
      louder();
      userPaused = false;
      const p = audio.play(); p && p.catch(() => {});
    } else {
      audio.pause();
      userPaused = true;
    }
  }
  function play(done) {
    build(); preload();
    onDone = done;
    // start the song right away, inside the click (browsers need that for sound)
    resetShow();
    window.BirthdayMusic && window.BirthdayMusic.setMood && window.BirthdayMusic.setMood('silent');
    window.Audience && window.Audience.hide();
    const flash = $('.flash');
    gsap.timeline()
      .to(flash, { autoAlpha: 1, duration: .4, ease: 'power2.in' })
      .add(() => {
        active = true;
        document.body.classList.add('in-dance');
        root.setAttribute('aria-hidden', 'false');
        layout();
        last = performance.now();
        raf = requestAnimationFrame(frame);
      })
      .to(flash, { autoAlpha: 0, duration: .8, ease: 'power2.out', delay: .1 });
  }
  function end(skipped) {
    if (!active || phase === 'end') return;
    phase = 'end';
    if (skipped) {
      audios.forEach(a => a.pause());
      dancers.forEach(d => { if (d.state === 'off' || d.state === 'enter' || d.state === 'wave') { d.state = 'dance'; } });
    }
    somyaSays = null;
    burst(120, W / 2, L.floorY * .8);
    ui.end.classList.add('is-on');
    gsap.fromTo(ui.end, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .8, ease: 'back.out(1.6)' });
    window.BirthdayMusic && window.BirthdayMusic.shimmer && window.BirthdayMusic.shimmer();
  }
  function finish() {
    if (!active) return;
    const flash = $('.flash');
    gsap.timeline()
      .to(flash, { autoAlpha: 1, duration: .45, ease: 'power2.in' })
      .add(() => {
        audios.forEach(a => a.pause());
        active = false;
        cancelAnimationFrame(raf);
        document.body.classList.remove('in-dance');
        root.setAttribute('aria-hidden', 'true');
        phase = 'idle';
        window.BirthdayMusic && window.BirthdayMusic.setMood && window.BirthdayMusic.setMood(null);
        const cb = onDone; onDone = null;
        cb && cb();
      })
      .to(flash, { autoAlpha: 0, duration: .8, ease: 'power2.out', delay: .1 });
  }

  return {
    play, preload, rig,
    seek(t, track) { if (track !== undefined && track !== tr) startTrack(track); if (audio) audio.currentTime = t; clock = t; },
    get track() { return tr; },
    get boosted() { return wired && !!boost && boost.gain.value; },
    skip() { if (!active) return; if (phase === 'end') finish(); else end(true); },
    get active() { return active; },
    get songPlaying() { return !!audio && !audio.paused; },
  };
})();
