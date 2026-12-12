/* ──────────────────────────────────────────────────────────────────────────────
   Gentle music box, synthesised live with the Web Audio API (no audio files).
   A soft "Happy Birthday" (public domain melody) in a slow waltz, a short
   dreamy interlude, then it loops. Browsers only allow sound after a tap/click,
   so it starts on the first interaction.
   ────────────────────────────────────────────────────────────────────────────── */
window.BirthdayMusic = (function () {
  const BEAT = 0.68;          // seconds per beat (slow, lullaby-ish waltz)
  const LOOP_BEATS = 36;      // 25 beats of melody + 11 of interlude
  const VOLUME = 0.55;

  let ctx, master, bus, partyBus, timer;
  let mood = null;
  const moods = {};
  let started = false, muted = false, nextLoopAt = 0;

  const midi = n => {
    const m = /^([A-G])(#|b)?(-?\d)$/.exec(n);
    const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 12 * (+m[3] + 1) + base;
  };
  const hz = n => 440 * Math.pow(2, (midi(n) - 69) / 12);
  const up = (n, o) => n.replace(/-?\d$/, d => String(+d + o));

  // Melody: [note, beats]
  const melody = [
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 1],
    ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
  ];

  // Chords: [startBeat, beats, root, chordTones]
  const C = ['E4', 'G4'], G7 = ['B3', 'F4'], F = ['A3', 'C4'], C7 = ['E4', 'Bb4'];
  const chords = [
    [1, 3, 'C3', C], [4, 3, 'G2', G7], [7, 3, 'G2', G7], [10, 3, 'C3', C],
    [13, 3, 'C3', C7], [16, 3, 'F2', F], [19, 2, 'C3', C], [21, 1, 'G2', G7], [22, 3, 'C3', C],
    // interlude
    [25, 3, 'C3', C], [28, 3, 'F2', F], [31, 3, 'G2', G7], [34, 2, 'C3', C],
  ];
  const interludeArps = [
    [25, ['C5', 'E5', 'G5']], [28, ['A4', 'C5', 'F5']], [31, ['B4', 'D5', 'G5']], [34, ['E5', 'C6']],
  ];

  /* ── voices ── */
  function bell(freq, t, vel = 0.25, dur = 2.4, dest = partyBus) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(dest);
    [[1, 1, 1], [2, .28, .55], [3, .07, .25], [4.17, .05, .18]].forEach(([mult, amp, life]) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      const pg = ctx.createGain();
      pg.gain.setValueAtTime(amp, t);
      pg.gain.exponentialRampToValueAtTime(0.0001, t + dur * life);
      o.connect(pg).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  function pad(notes, t, dur, dest = partyBus, level = 0.045, cutoff = 900) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = cutoff;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + 0.9);
    g.gain.setValueAtTime(level, t + Math.max(dur - 0.2, 0.9));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.4);
    lp.connect(g).connect(dest);
    notes.forEach(n => {
      [-6, 6].forEach(det => {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = hz(n);
        o.detune.value = det;
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 1.6);
      });
    });
  }

  function scheduleLoop(t0) {
    let beat = 0;
    melody.forEach(([n, len]) => {
      bell(hz(up(n, 1)), t0 + beat * BEAT, 0.22);
      beat += len;
    });
    chords.forEach(([start, len, root, tones]) => {
      const t = t0 + start * BEAT;
      bell(hz(root), t, 0.12, 2.6);
      for (let b = 1; b < len; b++) tones.forEach(n => bell(hz(n), t + b * BEAT, 0.045, 1.6));
      pad([root, ...tones].map(n => up(n, 1)), t, len * BEAT);
    });
    interludeArps.forEach(([start, notes]) => {
      notes.forEach((n, i) => bell(hz(n), t0 + (start + i) * BEAT, 0.16, 2.8));
      // a little sparkle on top
      bell(hz(up(notes[notes.length - 1], 1)), t0 + (start + notes.length - 0.5) * BEAT, 0.05, 2);
    });
  }

  function tick() {
    while (nextLoopAt < ctx.currentTime + 1.5) {
      scheduleLoop(nextLoopAt);
      nextLoopAt += LOOP_BEATS * BEAT;
    }
    const m = mood && moods[mood];
    if (m) while (m.next < ctx.currentTime + 1.5) { m.bar(m.next, m.i++); m.next += m.len; }
  }

  /* ── journey moods: their own little pieces, cross-faded with the party loop ── */
  function noiseBuffer() {
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
  function makeMoods() {
    const mk = (len, bar, extra) => { const g = ctx.createGain(); g.gain.value = 0.0001; g.connect(bus); return { gain: g, len, bar: (t, i) => bar(t, i, g), next: 0, i: 0, extra }; };
    // winter: slow A-minor pads, icy chimes and a soft wind
    const wB = 1.05;
    const wChords = [['A2', ['A3', 'C4', 'E4']], ['F2', ['F3', 'A3', 'E4']], ['C3', ['C4', 'E4', 'G4']], ['G2', ['G3', 'B3', 'D4']]];
    const wMel = [['E5', 'C5', 'A4'], ['A4', 'C5', 'E5'], ['G5', 'E5', 'C5'], ['D5', 'B4', 'G4']];
    moods.winter = mk(4 * wB, (t, i, g) => {
      const [root, tones] = wChords[i % 4];
      pad(tones, t, 4 * wB, g, 0.05, 700);
      bell(hz(root), t, 0.07, 4, g);
      wMel[i % 4].forEach((n, k) => bell(hz(n), t + (k * 1.3 + 0.4) * wB, 0.09, 3.4, g));
      if (i % 2) bell(hz('E7'), t + 3.4 * wB, 0.025, 1.6, g);
      bell(hz(up(wMel[i % 4][0], 1)), t + 2.9 * wB, 0.03, 2.2, g);
    });
    // a soft wind under the winter piece
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(); src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.8;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09; const lg = ctx.createGain(); lg.gain.value = 320;
    lfo.connect(lg).connect(bp.frequency);
    const wg = ctx.createGain(); wg.gain.value = 0.05;
    src.connect(bp).connect(wg).connect(moods.winter.gain);
    src.start(); lfo.start();

    // journey: warm C-major travelling arpeggios
    const jB = 0.42;
    const jChords = [['C3', ['C4', 'E4', 'G4', 'C5']], ['G2', ['B3', 'D4', 'G4', 'B4']], ['A2', ['A3', 'C4', 'E4', 'A4']], ['F2', ['A3', 'C4', 'F4', 'A4']]];
    const jMel = [['E5', 2], ['G5', 2], ['D5', 4], ['C5', 2], ['E5', 2], ['A4', 4], ['C5', 2], ['D5', 2], ['E5', 2], ['G5', 2], ['F5', 2], ['E5', 2], ['D5', 4]];
    let mi = 0, mt = 0;
    moods.journey = mk(8 * jB, (t, i, g) => {
      const [root, tones] = jChords[i % 4];
      pad(tones.slice(0, 3), t, 8 * jB, g, 0.035, 1100);
      bell(hz(root), t, 0.1, 3, g);
      for (let k = 0; k < 8; k++) bell(hz(tones[[0, 1, 2, 3, 2, 1, 2, 3][k]]), t + k * jB, k % 4 === 0 ? 0.075 : 0.05, 1.6, g);
      // melody walks along its own clock
      let b = 0;
      while (b < 8) {
        if (mt <= 0) { const [n, l] = jMel[mi % jMel.length]; bell(hz(n), t + b * jB, 0.13, 2.6, g); mt = l; mi++; }
        const step = Math.min(mt, 8 - b); b += step; mt -= step;
      }
    });
  }
  function setMood(name) {
    if (!started) return;
    if (!moods.winter) makeMoods();
    const now = ctx.currentTime;
    if (name === mood) return;
    Object.entries(moods).forEach(([k, m]) => {
      m.gain.gain.cancelScheduledValues(now);
      m.gain.gain.setTargetAtTime(k === name ? 1 : 0.0001, now, k === name ? 1.2 : 0.8);
    });
    if (name && moods[name]) { const m = moods[name]; m.next = now + 0.25; m.i = 0; }
    partyBus.gain.cancelScheduledValues(now);
    partyBus.gain.setTargetAtTime(name ? 0.0001 : 1, now, name ? 0.6 : 1.4);
    mood = name;
    tick();
  }

  /* ── cake-time sounds: claps, a sung melody, party poppers ── */
  let nBuf = null;
  const noiseB = () => nBuf || (nBuf = noiseBuffer());
  function clapAt(t, vel = .35) {
    for (let k = 0; k < 3; k++) {
      const s = ctx.createBufferSource(); s.buffer = noiseB();
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1000 + Math.random() * 700; f.Q.value = 1.1;
      const g = ctx.createGain(), tt = t + k * .008 + Math.random() * .004;
      g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(vel, tt + .002); g.gain.exponentialRampToValueAtTime(0.0001, tt + .08);
      s.connect(f).connect(g).connect(bus); s.start(tt, Math.random() * 1.5, .1);
    }
  }
  function voice(freq, t, dur, vel = .05) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = .8;
    const g = ctx.createGain();
    const lfo = ctx.createOscillator(); lfo.frequency.value = 5.3;
    const lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(freq * .007, t + .25); lfo.connect(lg);
    [-7, 0, 8].forEach(det => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = det;
      lg.connect(o.frequency); o.connect(f); o.start(t); o.stop(t + dur + .5);
    });
    lfo.start(t); lfo.stop(t + dur + .5);
    f.connect(g).connect(bus);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + .05);
    g.gain.setValueAtTime(vel, t + Math.max(.06, dur - .06)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .35);
  }

  function impulse(seconds = 3.2, decay = 2.6) {
    const rate = ctx.sampleRate, len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);

    bus = ctx.createBiquadFilter();
    bus.type = 'lowpass';
    bus.frequency.value = 4200;
    const dry = ctx.createGain(); dry.gain.value = 0.75;
    const wet = ctx.createGain(); wet.gain.value = 0.5;
    const verb = ctx.createConvolver(); verb.buffer = impulse();
    bus.connect(dry).connect(master);
    bus.connect(verb).connect(wet).connect(master);
    partyBus = ctx.createGain();
    partyBus.connect(bus);

    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else if (!muted) ctx.resume();
    });
    return true;
  }

  return {
    get playing() { return started && !muted; },
    get muted() { return muted; },
    start() {
      if (started) return;
      if (!build()) return;
      started = true;
      ctx.resume();
      nextLoopAt = ctx.currentTime + 0.35;
      tick();
      timer = setInterval(tick, 400);
      master.gain.setTargetAtTime(VOLUME, ctx.currentTime, 1.1);
    },
    toggle() {
      if (!started) { this.start(); return true; }
      muted = !muted;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(muted ? 0 : VOLUME, now, muted ? 0.15 : 0.6);
      if (!muted) ctx.resume();
      return !muted;
    },
    /* a single soft "pling" for sticker taps */
    pling() {
      if (!started || muted) return;
      const scale = ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'];
      bell(hz(scale[Math.floor(Math.random() * scale.length)]), ctx.currentTime + 0.01, 0.12, 1.6, bus);
    },
    /* switch the background piece: 'winter', 'journey', or null for the party loop */
    setMood,
    /* everyone sings: notes [[name, beats]], chords [[atBeat, [notes], beats]], a clap on every beat */
    sing(notes, beat, chords = [], lead = .12) {
      if (!started || muted) return;
      const t0 = ctx.currentTime + lead;
      let b = 0;
      notes.forEach(([n, l]) => {
        const f = hz(n), t = t0 + b * beat, d = l * beat * .94;
        voice(f, t, d, .045); voice(f / 2, t, d, .035);
        bell(f * 2, t, .05, 1.2, bus);
        b += l;
      });
      chords.forEach(([at, ns, l]) => pad(ns, t0 + at * beat, l * beat, bus, .05, 1100));
      for (let k = 1; k < Math.ceil(b); k++) { clapAt(t0 + k * beat, .3); clapAt(t0 + k * beat + .012, .22); }
    },
    /* a room full of applause */
    applause(dur = 2.6) {
      if (!started || muted) return;
      const t0 = ctx.currentTime;
      for (let i = 0; i < dur * 38; i++) { const k = i / (dur * 38); clapAt(t0 + Math.random() * dur, .08 + .25 * (1 - k) * Math.random()); }
    },
    /* party popper bang */
    pop() {
      if (!started || muted) return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(); s.buffer = noiseB();
      const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 700;
      const g = ctx.createGain(); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .25);
      s.connect(f).connect(g).connect(bus); s.start(t, Math.random(), .3);
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(45, t + .18);
      og.gain.setValueAtTime(.35, t); og.gain.exponentialRampToValueAtTime(0.0001, t + .2);
      o.connect(og).connect(bus); o.start(t); o.stop(t + .25);
    },
    /* lower the music while the voice-over speaks */
    duck(on) {
      if (!started || muted) return;
      master.gain.setTargetAtTime(on ? VOLUME * .3 : VOLUME, ctx.currentTime, on ? .25 : .8);
    },
    /* the wheel's peg clicking past the pointer */
    tick() {
      if (!started || muted) return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(); s.buffer = noiseB();
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 2;
      const g = ctx.createGain(); g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .035);
      s.connect(f).connect(g).connect(bus); s.start(t, Math.random(), .05);
    },
    /* a soft "fffff" */
    blow(dur = 1.1) {
      if (!started || muted) return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(); s.buffer = noiseB();
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = .6;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.12, t + .15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(bus); s.start(t, 0, dur + .1);
    },
    /* a soft airy swoosh for flights */
    whoosh(dur = 2.2) {
      if (!started || muted) return;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource(); src.buffer = noiseBuffer();
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(2200, t + dur * .55); bp.frequency.exponentialRampToValueAtTime(400, t + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + dur * .5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp).connect(g).connect(bus); src.start(t); src.stop(t + dur + .1);
    },
    /* a little two-note chime for pins and chapters */
    chime(notes = ['G5', 'C6']) {
      if (!started || muted) return;
      notes.forEach((n, i) => bell(hz(n), ctx.currentTime + 0.02 + i * 0.12, 0.12, 2.2, bus));
    },
    /* a rising shimmer for the "open" moment */
    shimmer() {
      if (!started || muted) return;
      ['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'].forEach((n, i) => bell(hz(n), ctx.currentTime + 0.02 + i * 0.07, 0.1, 2.2, bus));
    },
  };
})();
