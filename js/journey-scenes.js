/* ──────────────────────────────────────────────────────────────────────────────
   "My journey" story scenes.
   Small animated SVG vignettes shown in the story card. Every person is a
   symbolic, faceless figure (no eyes, nose or mouth), as asked.
   Each scene returns { svg, chips, play(root, api) → gsap timeline }.
   ────────────────────────────────────────────────────────────────────────────── */
window.JourneyScenes = (function () {
  const gsap = window.gsap;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ── a faceless standing figure, feet at (0,0), about 115 units tall ── */
  function person(o = {}) {
    const {
      skin = '#d9a27a', hair = '#2a1a12', style = 'short', top = '#7a5af8', bottom = '#3b3355',
      shawl = '', cls = '', dress = '', bag = '', capColor = '#8b2d3b', scarf = '',
    } = o;
    const back = {
      long: `<path d="M-15 -97 Q-18 -116 0 -116 Q18 -116 15 -97 L17 -66 Q8 -70 6 -84 L-6 -84 Q-8 -70 -17 -66 Z" fill="${hair}"/>`,
      pony: `<path class="pony" d="M10 -106 Q27 -100 21 -80 Q16 -92 9 -99 Z" fill="${hair}"/>`,
      bun: `<circle cx="0" cy="-113" r="7.5" fill="${hair}"/>`,
    }[style] || '';
    const front = {
      short: `<path d="M-13.5 -96 Q-15 -113 0 -114 Q15 -113 13.5 -96 Q8 -106 0 -106 Q-8 -106 -13.5 -96 Z" fill="${hair}"/>`,
      long: `<path d="M-13.5 -95 Q-15 -113 0 -113.5 Q15 -113 13.5 -95 Q7 -106 -1 -104 Q-9 -104 -13.5 -95 Z" fill="${hair}"/>`,
      pony: `<path d="M-13.5 -96 Q-14 -113 0 -113.5 Q14 -113 13.5 -96 Q6 -106 0 -106 Q-7 -106 -13.5 -96 Z" fill="${hair}"/>`,
      bun: `<path d="M-13.5 -96 Q-14 -111 0 -111.5 Q14 -111 13.5 -96 Q6 -104 0 -104 Q-7 -104 -13.5 -96 Z" fill="${hair}"/>`,
      cap: `<path d="M-14.5 -94 Q-16 -117 0 -117 Q16 -117 14.5 -94 Z" fill="${capColor}"/><circle cx="0" cy="-118" r="4" fill="#fff"/>`,
      grey: `<path d="M-13.5 -97 Q-14 -110 0 -111 Q14 -110 13.5 -97 Q8 -104 0 -104 Q-8 -104 -13.5 -97 Z" fill="#cfcfd6"/>`,
    }[style] || '';
    const legs = dress
      ? `<path d="M-15 -46 L-20 -3 L20 -3 L15 -46 Z" fill="${dress}"/><rect class="leg-l" x="-9" y="-6" width="7" height="6" rx="3" fill="${skin}"/><rect class="leg-r" x="2" y="-6" width="7" height="6" rx="3" fill="${skin}"/>`
      : `<rect class="leg-l" x="-9" y="-44" width="8" height="44" rx="4" fill="${bottom}"/><rect class="leg-r" x="1" y="-44" width="8" height="44" rx="4" fill="${bottom}"/>`;
    return `<g class="fig ${cls}">
      <g class="fig-body">
        ${bag ? `<rect x="-25" y="-80" width="12" height="30" rx="5" fill="${bag}"/>` : ''}
        ${legs}
        <ellipse cx="-5" cy="-1" rx="7" ry="3.2" fill="#2b2233"/><ellipse cx="5" cy="-1" rx="7" ry="3.2" fill="#2b2233"/>
        <path class="arm-l" d="M-15 -76 Q-26 -62 -22 -47" stroke="${top}" stroke-width="7.5" stroke-linecap="round" fill="none"/>
        <path class="arm-r" d="M15 -76 Q26 -62 22 -47" stroke="${top}" stroke-width="7.5" stroke-linecap="round" fill="none"/>
        <circle class="hand-l" cx="-22" cy="-45" r="4" fill="${skin}"/><circle class="hand-r" cx="22" cy="-45" r="4" fill="${skin}"/>
        <path d="M-17 -42 Q-19 -80 0 -82 Q19 -80 17 -42 Z" fill="${dress || top}"/>
        ${shawl ? `<path d="M-20 -79 Q0 -66 20 -79 L22 -56 Q0 -63 -22 -56 Z" fill="${shawl}"/>` : ''}
        ${scarf ? `<path d="M-10 -84 Q0 -78 10 -84 L11 -79 Q0 -73 -11 -79 Z" fill="${scarf}"/><rect x="4" y="-80" width="6" height="18" rx="3" fill="${scarf}"/>` : ''}
        ${back}
        <rect x="-4" y="-88" width="8" height="8" fill="${skin}"/>
        <circle cx="0" cy="-98" r="13" fill="${skin}"/>
        ${front}
      </g>
    </g>`;
  }

  /* a lady in a saree (bun, pallu over the shoulder) */
  function lady(o = {}) {
    return person(Object.assign({ style: 'bun', hair: '#1f1410', skin: '#c98d63', top: '#b8325a', dress: '#d9446e', shawl: '#f3c95f' }, o));
  }
  /* how long a beat lasts: long enough for its Hindi voice-over line */
  const vd = k => ((window.VO || {})[k] || 0);
  const beat = (k, min) => Math.max(min, vd(k) + .7);

  /* little helpers used by several scenes */
  const capSvg = `<g class="cap"><path d="M-17 0 L0 -8 L17 0 L0 8 Z" fill="#2b2140"/><rect x="-8" y="1" width="16" height="7" rx="2" fill="#2b2140"/><path d="M15 0 Q19 6 17 12" stroke="#f3c95f" stroke-width="2" fill="none"/><circle cx="17" cy="13" r="2.4" fill="#f3c95f"/></g>`;
  const confettiSvg = n => Array.from({ length: n }, (_, i) =>
    `<rect class="conf" x="-3" y="-2" width="6" height="4" rx="1" fill="${['#ff6fae', '#ffd36e', '#b48cff', '#6fe3b8', '#8fc8ff'][i % 5]}" opacity="0"/>`).join('');
  function tossCap(tl, root, at, x, y) {
    tl.set(root.querySelector('.cap'), { opacity: 1 }, at)
      .to(root.querySelector('.cap'), { y: -120, rotation: 540, duration: .9, ease: 'power2.out', svgOrigin: `${x} ${y}` }, at)
      .to(root.querySelector('.cap'), { y: 0, rotation: 720, duration: .7, ease: 'bounce.out', svgOrigin: `${x} ${y}` }, at + .9);
    root.querySelectorAll('.conf').forEach((c, i) => {
      const a = (i / 18) * Math.PI * 2;
      tl.set(c, { attr: { x: x - 3, y: y - 2 }, opacity: 1 }, at + .5)
        .to(c, { attr: { x: x + Math.cos(a) * rand(40, 90), y: y + Math.sin(a) * rand(30, 70) - 20 }, rotation: rand(-200, 200), opacity: 0, duration: 1.3, ease: 'power2.out' }, at + .5);
    });
  }
  function counter(tl, el, from, to, at, dur, fmt = v => v) {
    const o = { v: from };
    tl.to(o, { v: to, duration: dur, ease: 'none', onUpdate: () => { el.textContent = fmt(Math.round(o.v)); } }, at);
  }

  /* ───────────────────────── 1 · Birth, Patna, winter 1999 ───────────────────────── */
  function birth() {
    const men = [
      person({ cls: 'm1', top: '#5b6b8c', shawl: '#8a6a4a', style: 'short', bottom: '#33304a' }),
      person({ cls: 'm2', top: '#6b4a3a', style: 'cap', capColor: '#7a2433', bottom: '#2f2a3d', shawl: '#c9b79c' }),
      person({ cls: 'm3', top: '#3f5d4f', shawl: '#d8c7a6', style: 'grey', bottom: '#3a3a48' }),
    ];
    const svg = `<svg viewBox="0 0 400 260" class="jsvg">
      <defs>
        <linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3450"/><stop offset="1" stop-color="#7a4a5e"/></linearGradient>
        <radialGradient id="glow"><stop offset="0" stop-color="#ffb04a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>
        <clipPath id="win"><rect x="26" y="24" width="84" height="70" rx="5"/></clipPath>
      </defs>
      <rect width="400" height="260" fill="url(#bw)"/>
      <rect y="214" width="400" height="46" fill="#4a2e3a"/>
      <ellipse cx="200" cy="232" rx="150" ry="18" fill="#8c3f56" opacity=".7"/>
      <g clip-path="url(#win)">
        <rect x="26" y="24" width="84" height="70" fill="#1d2552"/>
        <circle cx="88" cy="44" r="10" fill="#fff4d6"/><circle cx="93" cy="41" r="9" fill="#1d2552"/>
        ${Array.from({ length: 14 }, (_, i) => `<circle class="wsnow" cx="${30 + (i * 6.1) % 80}" cy="${28 + (i * 13) % 60}" r="${1 + (i % 3) * .6}" fill="#fff"/>`).join('')}
      </g>
      <rect x="26" y="24" width="84" height="70" rx="5" fill="none" stroke="#f3e6d0" stroke-width="5"/>
      <path d="M68 24 V94 M26 59 H110" stroke="#f3e6d0" stroke-width="3"/>
      <circle cx="148" cy="226" r="40" fill="url(#glow)" class="fireglow"/>
      <g transform="translate(148 232)">
        <path class="flame" d="M-10 -8 Q-12 -26 -2 -34 Q0 -22 6 -28 Q14 -18 10 -8 Z" fill="#ffb04a"/>
        <path class="flame2" d="M-5 -8 Q-6 -18 0 -24 Q4 -16 6 -8 Z" fill="#ffe08a"/>
        <path d="M-20 -8 L20 -8 L14 6 L-14 6 Z" fill="#3a2a2a"/>
        <circle cx="-8" cy="-9" r="4" fill="#ff6b3d"/><circle cx="2" cy="-10" r="4.5" fill="#ff8a3d"/><circle cx="11" cy="-9" r="3.5" fill="#ff5a3d"/>
      </g>
      <g transform="translate(166 216) scale(.86)"><g class="laugh">${lady({ dress: '#7a3fb0', top: '#7a3fb0', shawl: '#ffb347' })}</g></g>
      <g transform="translate(250 216) scale(.86)"><g class="laugh">${lady({ dress: '#2f8f6a', top: '#2f8f6a', shawl: '#ff8fbf', style: 'long' })}</g></g>
      <g transform="translate(56 226) scale(.92)"><g class="laugh">${lady({ dress: '#e0782f', top: '#c8325a', shawl: '#fff0c8', style: 'grey', skin: '#b97f58' })}</g></g>
      <g transform="translate(108 224)"><g class="laugh">${men[0]}</g></g>
      <g transform="translate(292 224)"><g class="laugh">${men[1]}</g></g>
      <g transform="translate(340 222) scale(.92)"><g class="laugh">${men[2]}<path d="M24 -46 L30 0" stroke="#7a5a3c" stroke-width="3.5" stroke-linecap="round"/></g></g>
      <g transform="translate(206 222)">
        <rect x="-32" y="-34" width="64" height="10" rx="3" fill="#8a5a3c"/>
        <rect x="-28" y="-24" width="6" height="24" fill="#6e4630"/><rect x="22" y="-24" width="6" height="24" fill="#6e4630"/>
        <g class="laugh mom">
          <path d="M-25 -38 Q-28 -8 -21 -1 L23 -1 Q30 -8 26 -38 Z" fill="#9c2a4a"/>
          <path d="M-21 -4 L23 -4" stroke="#f2c14e" stroke-width="4"/>
          <path d="M-15 -97 Q-18 -116 0 -116 Q18 -116 15 -97 L17 -66 Q8 -70 6 -84 L-6 -84 Q-8 -70 -17 -66 Z" fill="#1f1410"/>
          <path d="M-17 -38 Q-19 -76 0 -78 Q19 -76 17 -38 Z" fill="#b8325a"/>
          <path d="M-21 -74 Q0 -82 21 -74 L24 -48 Q0 -40 -24 -48 Z" fill="#efe3cc"/>
          <rect x="-4" y="-86" width="8" height="8" fill="#c98d63"/>
          <circle cx="0" cy="-96" r="13" fill="#c98d63"/>
          <path d="M-13.5 -94 Q-15 -112 0 -112.5 Q15 -112 13.5 -94 Q7 -104 -1 -102 Q-9 -102 -13.5 -94 Z" fill="#1f1410"/>
          <circle cx="0" cy="-112" r="7" fill="#1f1410"/>
          <g class="baby" transform="translate(2 -44)">
            <ellipse cx="0" cy="0" rx="22" ry="11.5" fill="#fff"/>
            <path d="M-22 0 Q0 15 22 0" fill="#ffd6e6"/>
            <circle cx="16" cy="-5" r="7.5" fill="#e7b48f"/>
            <path d="M9 -8 Q16 -19 24 -7 Z" fill="#ff8fbf"/>
          </g>
          <path d="M-15 -66 Q-30 -50 -10 -42" stroke="#efe3cc" stroke-width="8" fill="none" stroke-linecap="round"/>
          <path d="M15 -66 Q28 -52 16 -44" stroke="#efe3cc" stroke-width="8" fill="none" stroke-linecap="round"/>
        </g>
      </g>
      ${['ha ha!', 'hehe', 'ha ha ha', 'hee!', '♥', 'ha!'].map((t, i) => `<text class="haha" x="${[100, 292, 345, 210, 230, 120][i]}" y="${[100, 96, 100, 90, 120, 108][i]}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="${t === '♥' ? 18 : 15}" fill="${t === '♥' ? '#ff8fbf' : '#ffe7b0'}" opacity="0">${t}</text>`).join('')}
      <g class="sparkle-baby" opacity="0">${Array.from({ length: 6 }, (_, i) => `<path transform="translate(${208 + Math.cos(i) * 30} ${172 + Math.sin(i * 2) * 18}) scale(.5)" d="M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10Z" fill="#fff4b0"/>`).join('')}</g>
    </svg>`;
    function play(root) {
      const tl = gsap.timeline();
      const loops = [];
      const baby = root.querySelector('.baby');
      gsap.set(baby, { scale: 0, transformOrigin: '50% 50%' });
      tl.to(root.querySelector('.sparkle-baby'), { opacity: 1, duration: .4 }, .6)
        .to(baby, { scale: 1, duration: 1, ease: 'elastic.out(1, .5)' }, .7)
        .to(root.querySelector('.sparkle-baby'), { opacity: 0, duration: .8 }, 2);
      root.querySelectorAll('.laugh').forEach((g, i) => {
        loops.push(gsap.to(g, { y: -3, rotation: i % 2 ? 2.5 : -2.5, duration: .16, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.2 + i * .08, transformOrigin: '50% 100%' }));
      });
      root.querySelectorAll('.haha').forEach((t, i) => {
        loops.push(gsap.to(t, { keyframes: { y: [0, -26], opacity: [0, 1, 1, 0] }, duration: 1.3, repeat: -1, repeatDelay: .6 + i * .15, delay: 1.4 + i * .35 }));
      });
      loops.push(gsap.to(root.querySelectorAll('.flame, .flame2'), { scaleY: 1.25, scaleX: .9, duration: .25, yoyo: true, repeat: -1, transformOrigin: '50% 100%', ease: 'sine.inOut', stagger: .1 }));
      loops.push(gsap.to(root.querySelector('.fireglow'), { opacity: .6, duration: .4, yoyo: true, repeat: -1 }));
      root.querySelectorAll('.wsnow').forEach((s, i) => loops.push(gsap.to(s, { attr: { cy: '+=70' }, duration: rand(3, 5), repeat: -1, ease: 'none', delay: -i * .3 })));
      tl.to({}, { duration: 9.5 });
      return { tl, loops };
    }
    return { svg, play };
  }

  /* ───────────────────────── 1½ · Childhood: play, Diwali, Holi, Raksha Bandhan ───────────────────────── */
  function childhood(cfg) {
    const girl = o => person(Object.assign({ cls: 'girl-fig', style: 'pony', hair: '#2a1a12', top: '#ff7ab0', dress: '#ff7ab0', skin: '#c98d63' }, o || {}));
    const bro = o => person(Object.assign({ style: 'short', hair: '#22150f', top: '#4b8bd1', bottom: '#2f3a5a', skin: '#c08458' }, o || {}));
    const burst = (x, y, c) => `<g class="fw" transform="translate(${x} ${y})">${Array.from({ length: 12 }, (_, k) =>
      `<line x1="0" y1="-5" x2="0" y2="-22" stroke="${c}" stroke-width="2.4" stroke-linecap="round" transform="rotate(${k * 30})"/>`).join('')}<circle r="3" fill="#fff"/></g>`;
    const diya = x => `<g transform="translate(${x} 232)"><path d="M-11 -4 Q0 8 11 -4 Z" fill="#c8682f"/><path d="M-11 -4 H11" stroke="#f3c95f" stroke-width="2"/><ellipse class="dflame" cx="0" cy="-10" rx="3.2" ry="6" fill="#ffcf4a"/><ellipse cx="0" cy="-8" rx="1.4" ry="3" fill="#fff6c8"/></g>`;
    const gulal = ['#ff4fa3', '#2fd27a', '#ffd23f', '#4aa8ff', '#b35cff', '#ff8a3d'];
    const svg = `<svg viewBox="0 0 400 260" class="jsvg">
      <!-- 0 · playing in the park -->
      <g class="v v0">
        <rect width="400" height="260" fill="#bfe9ff"/>
        <circle cx="340" cy="46" r="20" fill="#ffd84d"/>
        <ellipse cx="90" cy="54" rx="34" ry="12" fill="#fff" opacity=".9"/><ellipse cx="230" cy="36" rx="26" ry="9" fill="#fff" opacity=".8"/>
        <path d="M0 190 Q120 168 230 186 T400 180 V260 H0 Z" fill="#8fd18a"/>
        <g transform="translate(52 196)"><rect x="-5" y="-70" width="10" height="70" fill="#7a5038"/><circle cx="0" cy="-86" r="30" fill="#4fb36b"/><circle cx="-20" cy="-70" r="20" fill="#5fc27a"/><circle cx="18" cy="-68" r="20" fill="#47a862"/></g>
        <path d="M150 214 L170 74 M250 214 L230 74 M162 74 H238" stroke="#d4573f" stroke-width="7" stroke-linecap="round" fill="none"/>
        <g class="swing">
          <path d="M186 76 V168 M214 76 V168" stroke="#7a5038" stroke-width="2.4"/>
          <rect x="178" y="166" width="44" height="7" rx="3" fill="#8a5a3c"/>
          <g transform="translate(200 168) scale(.5)">${girl()}</g>
        </g>
        <g transform="translate(118 222) scale(.52)"><g class="kidhop">${girl({ top: '#7ee0c3', dress: '#4fb8a0', style: 'long' })}</g></g>
        <g transform="translate(262 222) scale(.54)"><g class="kidhop">${bro({ top: '#ffb347', bottom: '#6b4a3a', skin: '#b97f58' })}</g></g>
        <g transform="translate(380 224) scale(.5)"><g class="kidhop">${girl({ top: '#b48cff', dress: '#8a6ae6', style: 'bun', skin: '#d39b74' })}</g></g>
        <g transform="translate(306 220) scale(.66)"><g class="bro-jump">${bro()}</g></g>
        <circle class="ball" cx="344" cy="212" r="9" fill="#ff5a6b" stroke="#fff" stroke-width="2"/>
        <g class="bfly" transform="translate(110 120)"><path d="M0 0 Q-9 -10 -12 0 Q-9 8 0 0 Q9 -10 12 0 Q9 8 0 0Z" fill="#ff8fbf"/></g>
        <g class="bfly b2" transform="translate(270 100)"><path d="M0 0 Q-9 -10 -12 0 Q-9 8 0 0 Q9 -10 12 0 Q9 8 0 0Z" fill="#ffd36e"/></g>
      </g>
      <!-- 1 · Diwali -->
      <g class="v v1" opacity="0">
        <rect width="400" height="260" fill="#1d1846"/>
        ${Array.from({ length: 20 }, (_, i) => `<circle cx="${(i * 53) % 400}" cy="${8 + (i * 31) % 90}" r="1.2" fill="#fff" opacity=".8"/>`).join('')}
        ${burst(300, 60, '#ffd36e')}${burst(90, 48, '#ff8fbf')}${burst(200, 34, '#8fd8ff')}
        <g transform="translate(16 110)">
          <rect x="0" y="30" width="120" height="96" fill="#5a3a6e"/><path d="M-8 34 L60 -4 L128 34 Z" fill="#7a3f5e"/>
          <rect x="48" y="78" width="24" height="48" fill="#ffcf7a"/>
          <rect x="14" y="52" width="22" height="20" fill="#ffcf7a"/><rect x="86" y="52" width="22" height="20" fill="#ffcf7a"/>
          ${Array.from({ length: 13 }, (_, i) => `<circle class="bulb" cx="${-4 + i * 10.5}" cy="${36 - Math.abs(6 - i) * 0}" r="2.6" fill="${['#ffd36e', '#ff6fae', '#8fd8ff', '#9cff8a'][i % 4]}"/>`).join('')}
        </g>
        <rect y="226" width="400" height="34" fill="#2c2350"/>
        <g transform="translate(222 238)">
          ${[34, 26, 18, 10].map((r, i) => `<ellipse rx="${r * 1.7}" ry="${r * .5}" fill="${['#ff4fa3', '#ffd23f', '#2fd27a', '#ffffff'][i]}"/>`).join('')}
          ${Array.from({ length: 8 }, (_, k) => `<ellipse cx="${Math.cos(k * Math.PI / 4) * 46}" cy="${Math.sin(k * Math.PI / 4) * 14}" rx="7" ry="3" fill="#ff8a3d"/>`).join('')}
        </g>
        <g transform="translate(162 228) scale(.7)"><g class="sway">${lady({ dress: '#e2457f', top: '#ffb347', shawl: '#ffd36e' })}</g></g>
        <g transform="translate(250 228) scale(.7)"><g class="sway">${lady({ dress: '#7a3fb0', top: '#7a3fb0', shawl: '#ff8fbf', style: 'long' })}</g></g>
        <g transform="translate(292 228) scale(.68)"><g class="sway">${lady({ dress: '#2f8f6a', top: '#c8325a', shawl: '#f3c95f', skin: '#b97f58' })}</g></g>
        ${[150, 176, 270, 296, 322].map(diya).join('')}
        <g transform="translate(330 222) scale(.6)">${girl({ top: '#ffb347', dress: '#e2457f' })}</g>
        <path d="M343 195 L356 168" stroke="#888" stroke-width="2"/>
        <g class="spark-pt" transform="translate(356 168)">${Array.from({ length: 10 }, () => `<circle class="spk" cx="0" cy="0" r="1.6" fill="#fff4b0"/>`).join('')}<circle r="3.4" fill="#fff"/></g>
      </g>
      <!-- 2 · Holi -->
      <g class="v v2" opacity="0">
        <rect width="400" height="260" fill="#fff1dc"/>
        <path d="M0 200 Q200 186 400 200 V260 H0 Z" fill="#f3d6b0"/>
        ${Array.from({ length: 9 }, (_, i) => `<circle class="puff" cx="${50 + (i * 47) % 320}" cy="${80 + (i * 37) % 90}" r="34" fill="${gulal[i % 6]}" opacity="0"/>`).join('')}
        <g transform="translate(130 228) scale(.62)"><g class="hop1">${girl({ top: '#ffffff', dress: '#ffffff' })}
          <circle cx="-6" cy="-60" r="5" fill="#ff4fa3"/><circle cx="8" cy="-70" r="4" fill="#2fd27a"/><circle cx="-2" cy="-30" r="5" fill="#ffd23f"/><circle cx="10" cy="-46" r="3.5" fill="#4aa8ff"/>
          <rect x="18" y="-56" width="26" height="8" rx="3" fill="#4aa8ff"/></g></g>
        <path class="squirt" d="M162 192 Q220 140 262 182" stroke="#ff4fa3" stroke-width="5" stroke-linecap="round" fill="none" stroke-dasharray="6 8"/>
        <g transform="translate(286 228) scale(.7)"><g class="hop2">${bro({ top: '#ffffff', bottom: '#e7e1d6' })}
          <circle cx="4" cy="-62" r="6" fill="#ffd23f"/><circle cx="-8" cy="-50" r="5" fill="#ff4fa3"/><circle cx="6" cy="-34" r="5" fill="#b35cff"/></g></g>
        <g transform="translate(52 230) scale(.64)"><g class="hop1">${lady({ dress: '#ffffff', top: '#ffffff', shawl: '#ff4fa3' })}<circle cx="-4" cy="-64" r="5" fill="#2fd27a"/><circle cx="6" cy="-40" r="5" fill="#ffd23f"/></g></g>
        <g transform="translate(354 230) scale(.64)"><g class="hop2">${lady({ dress: '#ffffff', top: '#ffffff', shawl: '#4aa8ff', style: 'long' })}<circle cx="2" cy="-58" r="5" fill="#ff4fa3"/><circle cx="-8" cy="-36" r="4" fill="#b35cff"/></g></g>
        <g class="thal" transform="translate(206 230)"><ellipse rx="26" ry="6" fill="#d9a441"/>${gulal.slice(0, 4).map((c, k) => `<circle cx="${-14 + k * 9.5}" cy="-4" r="5" fill="${c}"/>`).join('')}</g>
      </g>
      <!-- 3 · Raksha Bandhan -->
      <g class="v v3" opacity="0">
        <rect width="400" height="260" fill="#ffe4cc"/>
        <rect y="206" width="400" height="54" fill="#d9a77e"/>
        <path d="M0 18 Q100 40 200 18 T400 18" stroke="#3fa66a" stroke-width="3" fill="none"/>
        ${Array.from({ length: 16 }, (_, i) => `<circle cx="${12 + i * 25}" cy="${22 + Math.sin(i * .8) * 6}" r="7" fill="${i % 2 ? '#ff9f1c' : '#ffd23f'}"/>`).join('')}
        <rect x="300" y="64" width="70" height="70" rx="4" fill="#bfe3ff" stroke="#fff" stroke-width="5"/>
        <g transform="translate(330 226) scale(.74)"><g class="sway">${lady({ dress: '#c8325a', top: '#7a3fb0', shawl: '#ff8a3d' })}</g></g>
        <g transform="translate(244 224) scale(.78)">${bro({ top: '#ffd36e' })}</g>
        <path d="M227 165 Q214 176 204 182" stroke="#ffd36e" stroke-width="6" stroke-linecap="round" fill="none"/>
        <circle cx="203" cy="183" r="3.6" fill="#c08458"/>
        <g class="rakhi" transform="translate(209 180)"><path d="M-9 0 H9" stroke="#e2457f" stroke-width="2"/>${Array.from({ length: 8 }, (_, k) => `<ellipse cx="${Math.cos(k * Math.PI / 4) * 5}" cy="${Math.sin(k * Math.PI / 4) * 5}" rx="3.4" ry="2" fill="#ff4fa3" transform="rotate(${k * 45} ${Math.cos(k * Math.PI / 4) * 5} ${Math.sin(k * Math.PI / 4) * 5})"/>`).join('')}<circle r="3.2" fill="#ffd23f"/></g>
        <g transform="translate(172 224) scale(.6)">${girl({ top: '#ff6fae', dress: '#ff6fae' })}</g>
        <path d="M185 186 Q196 186 204 181" stroke="#ff6fae" stroke-width="4.5" stroke-linecap="round" fill="none"/>
        <g transform="translate(96 214)"><rect x="-30" y="-6" width="60" height="20" fill="#8a5a3c"/>
          <ellipse cx="0" cy="-8" rx="28" ry="6" fill="#e8b84a"/><circle cx="-12" cy="-12" r="4.5" fill="#ff9f1c"/><circle cx="-3" cy="-13" r="4.5" fill="#ff9f1c"/><circle cx="-8" cy="-17" r="4.5" fill="#ff9f1c"/>
          <path d="M8 -12 Q14 -2 20 -12 Z" fill="#c8682f"/><ellipse class="dflame" cx="14" cy="-17" rx="2.6" ry="5" fill="#ffcf4a"/><circle cx="2" cy="-10" r="2" fill="#e2457f"/></g>
        <g class="gift" transform="translate(150 204)" opacity="0"><rect x="-11" y="-18" width="22" height="18" fill="#7a5af8"/><rect x="-13" y="-22" width="26" height="6" fill="#9b7cff"/><rect x="-2" y="-22" width="4" height="22" fill="#ffd36e"/></g>
        <g class="hearts">${[0, 1, 2].map(k => `<path class="hrt" transform="translate(${190 + k * 16} 150)" d="M0 4 C-8 -4 -6 -10 0 -6 C6 -10 8 -4 0 4Z" fill="#ff6fae" opacity="0"/>`).join('')}</g>
      </g>
      <g transform="translate(276 12)">
        <rect width="112" height="44" rx="12" fill="#fff" opacity=".92"/>
        <text class="yr" x="56" y="24" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#5a2470">${cfg.childhood.from}</text>
        <text class="yrs" x="56" y="38" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="500" font-size="10" fill="#e2457f">play time ✦</text>
      </g>
    </svg>`;
    function play(root, api) {
      const tl = gsap.timeline();
      const loops = [];
      const q = s => root.querySelector(s), qa = s => root.querySelectorAll(s);
      // playing
      loops.push(gsap.fromTo(q('.swing'), { rotation: -22 }, { rotation: 22, svgOrigin: '200 76', duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
      loops.push(gsap.to(q('.ball'), { attr: { cy: 150 }, duration: .45, yoyo: true, repeat: -1, ease: 'power1.out' }));
      loops.push(gsap.to(q('.bro-jump'), { y: -14, duration: .45, yoyo: true, repeat: -1, ease: 'power1.out', delay: .2 }));
      qa('.bfly').forEach((b, i) => loops.push(gsap.to(b, { x: i ? -60 : 70, y: i ? 30 : -20, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' })));
      // Diwali
      qa('.fw').forEach((f, i) => loops.push(gsap.fromTo(f, { scale: .1, opacity: 1 }, { scale: 1.4, opacity: 0, duration: 1.3, repeat: -1, delay: i * .45, ease: 'power2.out', transformOrigin: '50% 50%' })));
      qa('.bulb').forEach((b, i) => loops.push(gsap.to(b, { opacity: .25, duration: .4, yoyo: true, repeat: -1, delay: (i % 3) * .2 })));
      loops.push(gsap.to(qa('.dflame'), { scaleY: 1.3, scaleX: .85, transformOrigin: '50% 100%', duration: .22, yoyo: true, repeat: -1, stagger: .07 }));
      qa('.spk').forEach(s => { const a = rand(0, Math.PI * 2), r = rand(8, 18); loops.push(gsap.fromTo(s, { attr: { cx: 0, cy: 0 }, opacity: 1 }, { attr: { cx: Math.cos(a) * r, cy: Math.sin(a) * r }, opacity: 0, duration: rand(.3, .6), repeat: -1, delay: rand(0, .5) })); });
      // Holi
      qa('.puff').forEach((p, i) => loops.push(gsap.fromTo(p, { scale: .2, opacity: .85 }, { scale: 1.6, opacity: 0, transformOrigin: '50% 50%', duration: 1.6, repeat: -1, delay: i * .22, ease: 'power2.out' })));
      loops.push(gsap.to(q('.squirt'), { strokeDashoffset: -28, duration: .4, repeat: -1, ease: 'none' }));
      loops.push(gsap.to(qa('.hop1'), { y: -12, duration: .32, yoyo: true, repeat: -1, ease: 'power1.out' }));
      loops.push(gsap.to(qa('.hop2'), { y: -10, duration: .36, yoyo: true, repeat: -1, ease: 'power1.out', delay: .15 }));
      qa('.kidhop').forEach((k, i) => loops.push(gsap.to(k, { y: -12, duration: .38 + i * .05, yoyo: true, repeat: -1, ease: 'power1.out', delay: i * .13 })));
      qa('.sway').forEach((k, i) => loops.push(gsap.to(k, { rotation: i % 2 ? 3 : -3, y: -2, duration: .7, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * .2, transformOrigin: '50% 100%' })));

      const VO_KEYS = ['kid_play', 'kid_diwali', 'kid_holi', 'kid_rakhi'];
      const DS = VO_KEYS.map(k => beat(k, 4.2)), T0 = DS.map((_, i) => DS.slice(0, i).reduce((a, b) => a + b, 0));
      const yr = q('.yr'), yrs = q('.yrs');
      const label = ['play time ✦', 'Diwali 🪔', 'Holi 🎨', 'Raksha Bandhan'];
      const years = [cfg.childhood.from, cfg.childhood.from + 2, cfg.childhood.from + 3, cfg.childhood.to];
      for (let i = 0; i < 4; i++) {
        const t0 = T0[i];
        if (i) tl.to(q('.v' + (i - 1)), { opacity: 0, duration: .5 }, t0 - .25).to(q('.v' + i), { opacity: 1, duration: .5 }, t0 - .25);
        tl.add(() => { api.chip(i); api.vo && api.vo(VO_KEYS[i]); yr.textContent = years[i]; yrs.textContent = label[i]; }, t0);
      }
      // the rakhi moment
      const t3 = T0[3];
      gsap.set(q('.rakhi'), { scale: 0, transformOrigin: '50% 50%' });
      tl.to(q('.rakhi'), { scale: 1.6, duration: .5, ease: 'back.out(3)' }, t3 + .8)
        .to(q('.rakhi'), { scale: 1, duration: .3 }, t3 + 1.3)
        .to(qa('.hrt'), { opacity: 1, y: -30, duration: 1.2, stagger: .2, ease: 'power1.out' }, t3 + 1.4)
        .to(qa('.hrt'), { opacity: 0, duration: .4, stagger: .2 }, t3 + 2.4)
        .to(q('.gift'), { opacity: 1, y: -6, duration: .5, ease: 'back.out(3)' }, t3 + 2.2)
        .add(() => { yrs.textContent = '5 years old ✦'; }, t3 + 3.2);
      tl.to({}, { duration: .9 }, Math.max(t3 + 3.4, t3 + DS[3] - .9));
      return { tl, loops };
    }
    return { svg, play, chips: ['playing', 'Diwali', 'Holi', 'Raksha Bandhan'] };
  }

  /* ───────────────────────── 2 · Growing up: 14 years of school ───────────────────────── */
  function school(cfg) {
    const girl = person({ cls: 'girl-fig', style: 'pony', hair: '#2a1a12', top: '#ff7ab0', dress: '#4b6fd1', skin: '#c98d63', bag: '#ffcf4a' });
    const svg = `<svg viewBox="0 0 400 260" class="jsvg">
      <rect class="sky" width="400" height="260" fill="#bfe3ff"/>
      <g class="stars" opacity="0">${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 47) % 400}" cy="${12 + (i * 29) % 110}" r="1.4" fill="#fff"/>`).join('')}</g>
      <g class="celestial"><circle cx="200" cy="60" r="18" fill="#ffd84d"/><g transform="translate(200 420)"><circle r="14" fill="#fff4d6"/><circle cx="5" cy="-3" r="12" fill="#1f2350" class="moonbite"/></g></g>
      <path d="M0 170 Q100 140 200 166 T400 160 V260 H0 Z" fill="#9fd39a"/>
      <g transform="translate(22 106)">
        <rect x="0" y="40" width="92" height="68" fill="#ffe1c4"/>
        <path d="M-8 44 L46 0 L100 44 Z" fill="#e8706f"/>
        <rect x="36" y="70" width="20" height="38" rx="2" fill="#8a5a3c"/>
        <rect class="hwin" x="10" y="56" width="18" height="16" fill="#bfe3ff" stroke="#fff" stroke-width="3"/>
        <rect class="hwin" x="64" y="56" width="18" height="16" fill="#bfe3ff" stroke="#fff" stroke-width="3"/>
      </g>
      <g transform="translate(262 92)">
        <rect x="0" y="34" width="120" height="88" fill="#ffd9a8"/>
        <rect x="-6" y="28" width="132" height="10" fill="#c96f4a"/>
        <rect x="18" y="8" width="84" height="22" rx="3" fill="#fff"/>
        <text x="60" y="24" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="13" fill="#c94a6a" letter-spacing="2">SCHOOL</text>
        <rect x="48" y="84" width="24" height="38" fill="#8a5a3c"/>
        ${[12, 90].map(x => `<rect x="${x}" y="52" width="18" height="18" fill="#bfe3ff" stroke="#fff" stroke-width="3"/>`).join('')}
        <rect x="128" y="-20" width="3" height="54" fill="#8a8a9a"/>
        <path class="flag" d="M131 -20 Q143 -24 155 -18 L155 -4 Q143 -10 131 -6 Z" fill="#ff9933"/>
      </g>
      <rect y="212" width="400" height="20" fill="#a6aac0"/>
      ${[20, 80, 140, 200, 260, 320, 380].map(x => `<rect x="${x}" y="220" width="26" height="4" rx="2" fill="#fff"/>`).join('')}
      <g transform="translate(118 226)"><g class="girl">${girl}</g></g>
      <g class="act" transform="translate(118 96)" opacity="0"><circle r="17" fill="#fff"/><text class="act-ico" y="6" text-anchor="middle" font-size="18">📚</text></g>
      <g transform="translate(46 44)">
        <circle r="30" fill="#fff" stroke="#5a2470" stroke-width="4"/>
        ${Array.from({ length: 12 }, (_, i) => `<rect x="-1.5" y="-26" width="3" height="${i % 3 ? 4 : 7}" fill="#5a2470" transform="rotate(${i * 30})"/>`).join('')}
        <rect class="hh" x="-2" y="-15" width="4" height="17" rx="2" fill="#5a2470"/>
        <rect class="mh" x="-1.5" y="-23" width="3" height="25" rx="1.5" fill="#ff6fae"/>
        <circle r="3.5" fill="#5a2470"/>
      </g>
      <g transform="translate(86 34)">
        <rect x="0" y="0" width="98" height="44" rx="12" fill="#fff" opacity=".92"/>
        <text class="yr" x="49" y="24" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#5a2470">${cfg.school.from}</text>
        <text class="yrs" x="49" y="38" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="500" font-size="10" fill="#e2457f">year 1 of ${cfg.school.to - cfg.school.from}</text>
      </g>
    </svg>`;
    function play(root, api) {
      const years = cfg.school.to - cfg.school.from;
      const tl = gsap.timeline();
      const loops = [];
      const girl = root.querySelector('.girl');
      const act = root.querySelector('.act'), ico = root.querySelector('.act-ico');
      const sky = root.querySelector('.sky'), stars = root.querySelector('.stars'), cel = root.querySelector('.celestial');
      const yr = root.querySelector('.yr'), yrs = root.querySelector('.yrs');
      const acts = ['📚', '🏸', '✏️', '🎨', '🧮', '⚽', '🎶', '📖'];
      gsap.set(girl, { scale: .6, transformOrigin: '50% 100%' });
      loops.push(gsap.to(root.querySelector('.flag'), { skewY: 6, duration: .4, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
      loops.push(gsap.to(root.querySelectorAll('.leg-l'), { rotation: 18, transformOrigin: '50% 0%', duration: .14, yoyo: true, repeat: -1 }));
      loops.push(gsap.to(root.querySelectorAll('.leg-r'), { rotation: -18, transformOrigin: '50% 0%', duration: .14, yoyo: true, repeat: -1 }));
      const Y = Math.min(1.1, 12 / years);
      for (let i = 0; i < years; i++) {
        const t0 = i * Y;
        tl.to(girl, { x: 178, duration: Y * .36, ease: 'sine.inOut' }, t0)
          .to(girl, { x: 0, duration: Y * .36, ease: 'sine.inOut' }, t0 + Y * .4)
          .to(girl, { scale: .6 + .4 * ((i + 1) / years), duration: Y, ease: 'none' }, t0)
          .to(cel, { rotation: (i + 1) * 360, svgOrigin: '200 240', duration: Y, ease: 'none' }, t0)
          .to(sky, { attr: { fill: '#2b2a5a' }, duration: Y * .25 }, t0 + Y * .35)
          .to(stars, { opacity: 1, duration: Y * .2 }, t0 + Y * .4)
          .to(sky, { attr: { fill: '#bfe3ff' }, duration: Y * .25 }, t0 + Y * .72)
          .to(stars, { opacity: 0, duration: Y * .2 }, t0 + Y * .72)
          .add(() => { ico.textContent = acts[i % acts.length]; }, t0 + Y * .76)
          .fromTo(act, { opacity: 0, scale: .4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .18, ease: 'back.out(3)' }, t0 + Y * .76)
          .to(act, { opacity: 0, duration: .12 }, t0 + Y * .97)
          .to(root.querySelector('.mh'), { rotation: (i + 1) * 360 * 6, svgOrigin: '46 44', duration: Y, ease: 'none' }, t0)
          .to(root.querySelector('.hh'), { rotation: (i + 1) * 360, svgOrigin: '46 44', duration: Y, ease: 'none' }, t0)
          .add(() => {
            yr.textContent = cfg.school.from + i + 1;
            yrs.textContent = i + 1 >= years ? `${years} years later ✦` : `year ${i + 2} of ${years}`;
            api.chip(i);
          }, t0 + Y);
      }
      tl.to({}, { duration: 1.2 });
      return { tl, loops };
    }
    return { svg, play, chips: ['school', 'homework', 'play', 'exams'] };
  }

  /* ───────────────────────── 3 · Engineering in Vellore ───────────────────────── */
  function palm(x, s = 1) {
    return `<g transform="translate(${x} 214) scale(${s})">
      <path d="M0 0 Q-6 -50 6 -96" stroke="#8a5a3c" stroke-width="7" fill="none" stroke-linecap="round"/>
      <g class="crown">${[-70, -30, 10, 50, 90].map(r => `<path class="leaf" d="M6 -96 Q${30} -${110} 52 -92 Q28 -100 6 -96 Z" fill="#3fa66a" transform="rotate(${r} 6 -96)"/>`)
      .join('')}</g>
    </g>`;
  }
  // how the college years are paced (also used by the map's year clock)
  function collegeTimes() {
    const code = beat('college_code', 3.4), ngo = beat('college_ngo', 6.5);
    return { code, back: code + ngo, all: code + ngo + 2.2 };
  }
  function college(cfg) {
    const T = collegeTimes();
    const girl = person({ cls: 'girl-fig', style: 'long', hair: '#2a1a12', top: '#ff7ab0', bottom: '#3b3355', skin: '#c98d63' });
    const friend1 = person({ style: 'short', top: '#5aa9e6', bottom: '#33304a', skin: '#b97f58' });
    const friend2 = person({ style: 'bun', top: '#ffb347', dress: '#7a5af8', skin: '#d39b74' });
    const svg = `<svg viewBox="0 0 400 260" class="jsvg">
      <defs><linearGradient id="csk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3b3"/><stop offset="1" stop-color="#ffc39a"/></linearGradient></defs>
      <g class="cv0">
      <rect width="400" height="260" fill="url(#csk)"/>
      <circle cx="334" cy="50" r="22" fill="#fff3c4"/>
      <rect y="200" width="400" height="60" fill="#9fd39a"/>
      <path d="M150 260 L180 204 L220 204 L250 260 Z" fill="#f0d3a6"/>
      <g transform="translate(92 86)">
        <rect x="0" y="40" width="216" height="80" fill="#fbecd6"/>
        <path d="M-8 42 L108 4 L224 42 Z" fill="#e0a67a"/>
        ${[14, 50, 86, 122, 158, 194].map(x => `<rect x="${x}" y="48" width="9" height="72" fill="#fff"/>`).join('')}
        <rect x="88" y="86" width="40" height="34" fill="#8a5a3c"/>
        <rect x="46" y="20" width="124" height="18" rx="4" fill="#fff"/>
        <text x="108" y="33" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="10" fill="#c94a6a" letter-spacing="1.5">ENGINEERING COLLEGE</text>
      </g>
      ${palm(40, 1)}${palm(362, .9)}
      <g transform="translate(150 230) scale(.78)"><g class="walk1">${friend1}</g></g>
      <g transform="translate(262 230) scale(.76)"><g class="walk2">${friend2}</g></g>
      <g transform="translate(205 232)">
        <g class="girl">${girl}
          <rect x="-15" y="-66" width="30" height="20" rx="2" fill="#dfe5ef" stroke="#8e98ab" stroke-width="1.5"/>
          <circle cx="0" cy="-56" r="2.5" fill="#ff8fbf"/>
        </g>
      </g>
      <g transform="translate(205 116)">${capSvg}</g>
      <g class="code" font-family="ui-monospace, Menlo, monospace" font-weight="700" fill="#5a2470">
        <text x="120" y="80" font-size="16">&lt;/&gt;</text><text x="270" y="74" font-size="16">{ }</text>
        <text x="150" y="58" font-size="13">01</text><text x="248" y="52" font-size="15">∑</text><text x="300" y="108" font-size="12">if()</text>
      </g>
      <g class="gear" transform="translate(88 64)"><circle r="11" fill="none" stroke="#7a5af8" stroke-width="5" stroke-dasharray="5 3.6"/><circle r="4" fill="#7a5af8"/></g>
      </g>
      <!-- teaching children at an NGO -->
      <g class="cv1" opacity="0">
        <rect width="400" height="260" fill="#fff4e0"/>
        <rect y="196" width="400" height="64" fill="#e9c99a"/>
        <rect x="0" y="0" width="400" height="12" fill="#f3c95f"/>
        <g transform="translate(18 68)">
          <rect width="104" height="24" rx="6" fill="#ff6fae"/>
          <text x="52" y="16.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="11.5" fill="#fff" letter-spacing="1">NGO CLASS ✦</text>
        </g>
        <g transform="translate(150 36)">
          <rect width="190" height="104" rx="6" fill="#2f5d4a" stroke="#8a5a3c" stroke-width="7"/>
          <g class="chalk" font-family="Fredoka, sans-serif" font-weight="600" fill="#fff">
            <text x="18" y="34" font-size="22">अ आ इ</text>
            <text x="112" y="34" font-size="20">A B C</text>
            <text x="18" y="74" font-size="20">1 + 2 = 3</text>
            <text x="126" y="76" font-size="24">★</text>
          </g>
        </g>
        <g transform="translate(112 214)"><g class="teach">${person({ cls: 'girl-fig', style: 'long', hair: '#2a1a12', top: '#ff7ab0', bottom: '#3b3355', skin: '#c98d63' })}
          <path d="M20 -74 L44 -104" stroke="#8a5a3c" stroke-width="3.4" stroke-linecap="round"/></g></g>
        <rect x="150" y="214" width="232" height="16" rx="4" fill="#c8682f" opacity=".55"/>
        ${[[176, '#4b8bd1', 'short'], [214, '#ffb347', 'pony'], [252, '#7ee0c3', 'bun'], [290, '#b48cff', 'short'], [328, '#ff8a5c', 'pony'], [362, '#5fd0b5', 'short']].map(([x, c, st], i) =>
          `<g transform="translate(${x} 228) scale(.5)"><g class="pupil${i % 2 ? ' hand' : ''}">${person({ style: st, top: c, dress: st === 'short' ? '' : c, bottom: '#4a4058', skin: ['#c08458', '#d39b74', '#b97f58'][i % 3] })}</g></g>`).join('')}
        <g class="book" transform="translate(64 196)"><rect x="-16" y="-12" width="15" height="20" rx="2" fill="#4aa8ff"/><rect x="1" y="-12" width="15" height="20" rx="2" fill="#ff8fbf"/></g>
      </g>
      <g transform="translate(14 14)">
        <rect width="110" height="44" rx="12" fill="#fff" opacity=".92"/>
        <text class="yr" x="55" y="24" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#5a2470">${cfg.college.from}</text>
        <text class="yrs" x="55" y="38" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="500" font-size="10" fill="#e2457f">B.Tech · year 1</text>
      </g>
      ${confettiSvg(18)}
    </svg>`;
    function play(root, api) {
      const tl = gsap.timeline();
      const loops = [];
      gsap.set(root.querySelector('.cap'), { opacity: 0 });
      root.querySelectorAll('.code text').forEach((t, i) => loops.push(gsap.to(t, { keyframes: { y: [8, -14], opacity: [0, 1, 1, 0] }, duration: 2.2, repeat: -1, delay: i * .45 })));
      loops.push(gsap.to(root.querySelector('.gear'), { rotation: 360, svgOrigin: '88 64', duration: 4, repeat: -1, ease: 'none' }));
      loops.push(gsap.to(root.querySelectorAll('.crown'), { rotation: 4, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 100%' }));
      loops.push(gsap.fromTo(root.querySelector('.walk1'), { x: -140 }, { x: 260, duration: 7, repeat: -1, ease: 'none' }));
      loops.push(gsap.fromTo(root.querySelector('.walk2'), { x: 200 }, { x: -320, duration: 8.5, repeat: -1, ease: 'none', delay: 1 }));
      loops.push(gsap.to(root.querySelector('.girl'), { y: -3, duration: .5, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
      root.querySelectorAll('.chalk text').forEach((t, i) => { gsap.set(t, { opacity: 0 }); tl.to(t, { opacity: 1, duration: .5 }, T.code + .8 + i * 1.1); });
      loops.push(gsap.to(root.querySelector('.teach'), { rotation: -3, duration: .8, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 100%' }));
      root.querySelectorAll('.pupil.hand').forEach((h, i) => loops.push(gsap.to(h, { y: -8, duration: .5, yoyo: true, repeat: -1, ease: 'power1.inOut', delay: i * .3 })));
      root.querySelectorAll('.pupil:not(.hand)').forEach((h, i) => loops.push(gsap.to(h, { rotation: 4, duration: .9, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * .25, transformOrigin: '50% 100%' })));
      const years = cfg.college.to - cfg.college.from;
      const yr = root.querySelector('.yr'), yrs = root.querySelector('.yrs');
      // chapters: classes & coding → teaching at the NGO → back on campus → B.Tech done
      tl.add(() => { api.chip(0); api.vo && api.vo('college_code'); }, 0);
      tl.to(root.querySelector('.cv0'), { opacity: 0, duration: .5 }, T.code - .25).to(root.querySelector('.cv1'), { opacity: 1, duration: .5 }, T.code - .25)
        .add(() => { api.chip(1); api.vo && api.vo('college_ngo'); }, T.code);
      tl.to(root.querySelector('.cv1'), { opacity: 0, duration: .5 }, T.back - .25).to(root.querySelector('.cv0'), { opacity: 1, duration: .5 }, T.back - .25)
        .add(() => { api.chip(2); }, T.back);
      for (let i = 0; i < years; i++) {
        tl.add(() => { yr.textContent = cfg.college.from + i + 1; yrs.textContent = i + 1 >= years ? 'B.Tech complete ✓' : `B.Tech · year ${i + 2}`; }, (i + 1) * T.all / years);
      }
      tl.add(() => { api.chip(3); api.vo && api.vo('college_done'); }, T.all + .3);
      tossCap(tl, root, T.all + .3, 205, 116);
      tl.to({}, { duration: Math.max(1.4, vd('college_done') - 1.2) });
      return { tl, loops };
    }
    return { svg, play, chips: ['classes & code', 'teaching at an NGO', 'campus life', 'B.Tech ✓'] };
  }

  /* ───────────────────────── 4 · First job in Bengaluru ───────────────────────── */
  function job(cfg) {
    const girl = person({ cls: 'girl-fig', style: 'long', hair: '#2a1a12', top: '#7a5af8', bottom: '#3b3355', skin: '#c98d63' });
    const svg = `<svg viewBox="0 0 400 260" class="jsvg">
      <defs><linearGradient id="jsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset="1" stop-color="#fbe3f0"/></linearGradient></defs>
      <rect class="sky" width="400" height="260" fill="url(#jsk)"/>
      ${[[0, 90, 40], [44, 60, 34], [82, 110, 46], [132, 76, 38], [174, 120, 52], [230, 84, 40], [274, 130, 48], [326, 70, 34], [364, 100, 40]].map(([x, h, w]) =>
        `<rect x="${x}" y="${204 - h}" width="${w}" height="${h}" fill="#c9bfe9"/>` +
        Array.from({ length: Math.floor(h / 18) }, (_, r) => `<rect class="win" x="${x + 6}" y="${204 - h + 8 + r * 18}" width="${w - 12}" height="6" rx="2" fill="#fff" opacity=".7"/>`).join('')).join('')}
      <rect x="40" y="40" width="120" height="74" rx="6" fill="#2b2140"/>
      ${Array.from({ length: 6 }, (_, i) => `<rect class="cl" x="50" y="${50 + i * 10}" width="${40 + (i * 37) % 60}" height="5" rx="2.5" fill="${['#ff8fbf', '#ffd36e', '#8fd8ff', '#b48cff'][i % 4]}"/>`).join('')}
      <g transform="translate(222 216)"><g class="girl">${girl}</g></g>
      <rect x="120" y="170" width="220" height="10" rx="3" fill="#a3785c"/>
      <rect x="128" y="180" width="204" height="40" fill="#8a6a55"/>
      <path d="M188 170 L196 146 L252 146 L244 170 Z" fill="#cfd6e3"/>
      <circle cx="222" cy="158" r="3" fill="#fff"/>
      <g transform="translate(296 154)">
        <rect x="-10" y="0" width="20" height="16" rx="3" fill="#fff"/><path d="M10 4 Q17 6 10 12" stroke="#fff" stroke-width="3" fill="none"/>
        <path class="steam" d="M-4 -4 Q-8 -12 -3 -18 Q2 -24 -2 -30" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>
        <path class="steam" d="M4 -4 Q0 -12 5 -18 Q10 -24 6 -30" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>
      </g>
      <rect y="226" width="400" height="34" fill="#7d7f96"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${i * 110}" y="241" width="40" height="3" fill="#fff" opacity=".7"/>`).join('')}
      <g class="car c1" transform="translate(0 236)"><rect x="0" y="0" width="40" height="14" rx="5" fill="#ff7a8a"/><rect x="8" y="-8" width="22" height="10" rx="4" fill="#ff7a8a"/><circle cx="9" cy="15" r="4" fill="#333"/><circle cx="31" cy="15" r="4" fill="#333"/></g>
      <g class="car c2" transform="translate(0 236)"><path d="M0 14 L0 2 Q2 -10 18 -10 L30 -10 L32 14 Z" fill="#ffd23f"/><path d="M0 2 Q2 -10 18 -10 L22 -10 L22 2 Z" fill="#2e9e5b"/><circle cx="6" cy="15" r="4" fill="#333"/><circle cx="26" cy="15" r="4" fill="#333"/></g>
      <g class="car c3" transform="translate(0 236)"><rect x="0" y="0" width="46" height="14" rx="5" fill="#8fc8ff"/><rect x="10" y="-8" width="24" height="10" rx="4" fill="#8fc8ff"/><circle cx="10" cy="15" r="4" fill="#333"/><circle cx="36" cy="15" r="4" fill="#333"/></g>
      <g transform="translate(276 14)">
        <rect width="110" height="44" rx="12" fill="#fff" opacity=".92"/>
        <text class="yr" x="55" y="24" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#5a2470">${cfg.job.from}</text>
        <text class="yrs" x="55" y="38" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="500" font-size="10" fill="#e2457f">first job ✦</text>
      </g>
    </svg>`;
    function play(root, api) {
      const tl = gsap.timeline();
      const loops = [];
      loops.push(gsap.to(root.querySelectorAll('.arm-l'), { rotation: -10, transformOrigin: '100% 0%', duration: .12, yoyo: true, repeat: -1 }));
      loops.push(gsap.to(root.querySelectorAll('.arm-r'), { rotation: 10, transformOrigin: '0% 0%', duration: .14, yoyo: true, repeat: -1 }));
      root.querySelectorAll('.cl').forEach((l, i) => loops.push(gsap.fromTo(l, { attr: { width: 4 } }, { attr: { width: 40 + (i * 37) % 60 }, duration: 1.2, repeat: -1, repeatDelay: .4, delay: i * .2 })));
      root.querySelectorAll('.steam').forEach((s, i) => loops.push(gsap.to(s, { keyframes: { y: [4, -8], opacity: [0, .9, 0] }, duration: 1.6, repeat: -1, delay: i * .5 })));
      [['.c1', 6, 0], ['.c2', 4.5, 1.5], ['.c3', 7.5, 3]].forEach(([s, d, dl]) => loops.push(gsap.fromTo(root.querySelector(s), { x: 430 }, { x: -60, duration: d, repeat: -1, delay: dl, ease: 'none' })));
      root.querySelectorAll('.win').forEach(w => loops.push(gsap.to(w, { opacity: rand(.2, .95), duration: rand(.8, 2), yoyo: true, repeat: -1, delay: rand(0, 2) })));
      const years = cfg.job.to - cfg.job.from;
      const yr = root.querySelector('.yr'), yrs = root.querySelector('.yrs');
      for (let i = 0; i < 4; i++) tl.add(() => api.chip(i), i * 2 + .6);
      for (let i = 0; i < years; i++) tl.add(() => { yr.textContent = cfg.job.from + i + 1; yrs.textContent = i + 1 >= years ? 'level up ✦' : 'shipping code'; }, (i + 1) * (8 / years));
      tl.to({}, { duration: 9.5 });
      return { tl, loops };
    }
    return { svg, play, chips: ['stand-ups', 'code', 'filter coffee', 'traffic'] };
  }

  /* ───────────────────────── 5 · Master's at UMass Amherst ───────────────────────── */
  function masters(cfg) {
    const girl = person({ cls: 'girl-fig', style: 'long', hair: '#2a1a12', top: '#5a2470', bottom: '#2f2a3d', skin: '#c98d63', scarf: '#ff8fbf' });
    const tree = (x, s) => `<g transform="translate(${x} 212) scale(${s})"><rect x="-5" y="-60" width="10" height="60" fill="#7a5038"/>
      <g class="canopy">${[[-22, -70, 22], [0, -88, 26], [22, -70, 22], [0, -66, 22]].map(([cx, cy, r], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${['#ff8a3d', '#ffb347', '#e8553d', '#ffc04a'][i]}"/>`).join('')}</g>
      <g class="snowcap" opacity="0"><path d="M-40 -84 Q0 -118 40 -84 Q20 -96 0 -96 Q-20 -96 -40 -84Z" fill="#fff"/></g></g>`;
    const svg = `<svg viewBox="0 0 400 260" class="jsvg">
      <rect class="sky" width="400" height="260" fill="#ffe0c2"/>
      <rect class="ground" y="208" width="400" height="52" fill="#a8c98a"/>
      <g transform="translate(110 70)">
        <rect x="0" y="50" width="180" height="90" fill="#b5523b"/>
        ${[16, 52, 108, 144].map(x => [62, 98].map(y => `<rect x="${x}" y="${y}" width="20" height="22" fill="#fff4e6" stroke="#fff" stroke-width="2"/>`).join('')).join('')}
        <rect x="70" y="10" width="40" height="80" fill="#c9644a"/>
        <path d="M66 12 L90 -16 L114 12 Z" fill="#fff"/>
        <circle cx="90" cy="34" r="11" fill="#fff"/><path d="M90 34 V27 M90 34 L95 36" stroke="#5a2470" stroke-width="2"/>
        <rect x="76" y="104" width="28" height="36" fill="#6e3a2a"/>
        <rect x="-4" y="46" width="188" height="6" fill="#fff"/>
        <path class="roofsnow" d="M-4 46 H184 V40 Q90 34 -4 40 Z" fill="#fff" opacity="0"/>
      </g>
      ${tree(54, 1)}${tree(346, .9)}
      <g class="leaves">${Array.from({ length: 12 }, (_, i) => `<ellipse class="lf" cx="${30 + (i * 31) % 340}" cy="${60 + (i * 17) % 60}" rx="4" ry="2.4" fill="${['#ff8a3d', '#e8553d', '#ffc04a'][i % 3]}"/>`).join('')}</g>
      <g class="snowground" opacity="0"><path d="M0 214 Q100 204 200 212 T400 208 V260 H0 Z" fill="#fff"/></g>
      <g transform="translate(200 236)"><g class="girl">${girl}
        <rect x="-26" y="-58" width="14" height="10" rx="1.5" fill="#8fc8ff"/><rect x="-27" y="-50" width="16" height="9" rx="1.5" fill="#ffd36e"/>
      </g></g>
      <g transform="translate(200 120)">${capSvg}</g>
      <g transform="translate(14 14)">
        <rect width="124" height="44" rx="12" fill="#fff" opacity=".92"/>
        <text class="yr" x="62" y="24" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#5a2470">${cfg.masters.from}</text>
        <text class="yrs" x="62" y="38" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="500" font-size="10" fill="#e2457f">master's · year 1</text>
      </g>
      ${confettiSvg(18)}
    </svg>`;
    function play(root, api) {
      const tl = gsap.timeline();
      const loops = [];
      gsap.set(root.querySelector('.cap'), { opacity: 0 });
      api.fx('leaves');
      root.querySelectorAll('.lf').forEach((l, i) => loops.push(gsap.fromTo(l, { y: -30, x: 0, rotation: 0 }, { y: 160, x: rand(-30, 30), rotation: rand(-360, 360), svgOrigin: `${l.getAttribute('cx')} ${l.getAttribute('cy')}`, duration: rand(3, 5), repeat: -1, delay: i * .3, ease: 'none' })));
      const walk = gsap.fromTo(root.querySelector('.girl'), { x: -150 }, { x: 150, duration: 9, repeat: -1, ease: 'none' });
      loops.push(walk);
      loops.push(gsap.to(root.querySelectorAll('.leg-l'), { rotation: 16, transformOrigin: '50% 0%', duration: .3, yoyo: true, repeat: -1 }));
      loops.push(gsap.to(root.querySelectorAll('.leg-r'), { rotation: -16, transformOrigin: '50% 0%', duration: .3, yoyo: true, repeat: -1 }));
      // autumn → winter
      tl.add(() => api.chip(0), .4)
        .add(() => api.chip(1), 2.6)
        .to(root.querySelector('.sky'), { attr: { fill: '#dfe6f2' }, duration: 1.4 }, 4.2)
        .to(root.querySelectorAll('.canopy'), { opacity: .25, duration: 1.4 }, 4.2)
        .to(root.querySelector('.leaves'), { opacity: 0, duration: 1 }, 4.2)
        .to(root.querySelectorAll('.snowcap, .snowground, .roofsnow'), { opacity: 1, duration: 1.4 }, 4.6)
        .to(root.querySelector('.ground'), { attr: { fill: '#e9eef6' }, duration: 1.4 }, 4.6)
        .add(() => { api.fx('snow'); api.chip(3); }, 4.4)
        .add(() => api.chip(2), 6.8);
      const years = cfg.masters.to - cfg.masters.from;
      const yr = root.querySelector('.yr'), yrs = root.querySelector('.yrs');
      for (let i = 0; i < years; i++) tl.add(() => { yr.textContent = cfg.masters.from + i + 1; yrs.textContent = i + 1 >= years ? "master's complete ✓" : `master's · year ${i + 2}`; }, (i + 1) * 4.2);
      tl.add(() => { walk.kill(); loops.push(gsap.to(root.querySelector('.girl'), { x: 0, duration: .6 })); }, years * 4.2 + .1);
      tossCap(tl, root, years * 4.2 + .8, 200, 120);
      tl.to({}, { duration: 1.4 });
      return { tl, loops };
    }
    return { svg, play, chips: ['classes', 'library', 'projects', 'snow days'] };
  }

  /* ───────────────────────── 6 · Seattle & AWS ───────────────────────── */
  function seattle(cfg) {
    const girl = person({ cls: 'girl-fig', style: 'long', hair: '#2a1a12', top: '#ff7ab0', bottom: '#2f2a3d', skin: '#c98d63', scarf: '#7a5af8' });
    const svg = `<svg viewBox="0 0 400 260" class="jsvg">
      <defs><linearGradient id="ssk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aebcd8"/><stop offset="1" stop-color="#e6ebf4"/></linearGradient></defs>
      <rect width="400" height="260" fill="url(#ssk)"/>
      <path d="M190 170 L268 86 L290 100 L318 78 L400 170 Z" fill="#c4cde3"/>
      <path d="M262 92 L268 86 L290 100 L318 78 L330 90 L312 90 L300 100 L284 98 L270 104 Z" fill="#fff"/>
      ${[[0, 60, 40], [44, 90, 36], [250, 70, 34], [350, 96, 50]].map(([x, h, w]) => `<rect x="${x}" y="${206 - h}" width="${w}" height="${h}" fill="#8f9bb8"/>`).join('')}
      <g transform="translate(300 206)">
        <path d="M-3 0 L-1.5 -108 L1.5 -108 L3 0 Z" fill="#4b5577"/>
        <path d="M-12 0 L-1 -70 L1 -70 L-6 0 Z" fill="#4b5577"/><path d="M12 0 L1 -70 L-1 -70 L6 0 Z" fill="#4b5577"/>
        <path d="M-24 -108 L24 -108 L16 -118 L-16 -118 Z" fill="#4b5577"/>
        <ellipse cx="0" cy="-108" rx="25" ry="4" fill="#ffb84d"/>
        <path d="M-10 -118 L10 -118 L6 -126 L-6 -126 Z" fill="#4b5577"/>
        <rect x="-1.2" y="-150" width="2.4" height="26" fill="#4b5577"/>
      </g>
      <g transform="translate(84 76)">
        <rect x="0" y="0" width="140" height="130" fill="#dfe3ee"/>
        ${[0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => `<rect class="win" x="${10 + c * 26}" y="${40 + r * 20}" width="18" height="12" fill="#ffeeb0" opacity=".85"/>`).join('')).join('')}
        <rect x="30" y="8" width="80" height="26" rx="6" fill="#232f3e"/>
        <text x="70" y="25" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-weight="700" font-size="15" fill="#fff">aws</text>
        <path d="M56 28 Q70 33 84 27" stroke="#ff9900" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </g>
      <rect y="206" width="400" height="54" fill="#7c86a3"/>
      ${[60, 160, 280].map((x, i) => `<ellipse class="puddle" cx="${x}" cy="${232 + i * 6}" rx="18" ry="3" fill="none" stroke="#dfe6f5" stroke-width="1.5" opacity="0"/>`).join('')}
      <g transform="translate(200 240)"><g class="girl">${girl}
        <path d="M22 -47 L24 -118" stroke="#5a2470" stroke-width="2.4"/>
        <path d="M-20 -116 Q24 -152 68 -116 Q57 -122 46 -116 Q35 -122 24 -116 Q13 -122 2 -116 Q-9 -122 -20 -116 Z" fill="#ff6fae"/>
        <rect x="-28" y="-54" width="10" height="13" rx="2" fill="#fff"/><rect x="-28" y="-54" width="10" height="4" fill="#1f6f4a"/>
      </g></g>
      <g transform="translate(276 14)">
        <rect width="110" height="44" rx="12" fill="#fff" opacity=".92"/>
        <text class="yr" x="55" y="24" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#5a2470">${cfg.seattle.from}</text>
        <text class="yrs" x="55" y="38" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="500" font-size="10" fill="#e2457f">AWS · Seattle</text>
      </g>
    </svg>`;
    function play(root, api) {
      const tl = gsap.timeline();
      const loops = [];
      loops.push(gsap.to(root.querySelector('.girl'), { y: -2.5, duration: .35, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
      loops.push(gsap.to(root.querySelectorAll('.leg-l'), { rotation: 12, transformOrigin: '50% 0%', duration: .35, yoyo: true, repeat: -1 }));
      loops.push(gsap.to(root.querySelectorAll('.leg-r'), { rotation: -12, transformOrigin: '50% 0%', duration: .35, yoyo: true, repeat: -1 }));
      root.querySelectorAll('.puddle').forEach((p, i) => loops.push(gsap.fromTo(p, { attr: { rx: 2 }, opacity: .9 }, { attr: { rx: 22 }, opacity: 0, duration: 1.2, repeat: -1, delay: i * .4 })));
      root.querySelectorAll('.win').forEach(w => loops.push(gsap.to(w, { opacity: rand(.3, 1), duration: rand(1, 2.4), yoyo: true, repeat: -1, delay: rand(0, 2) })));
      for (let i = 0; i < 4; i++) tl.add(() => api.chip(i), i * 2 + .5);
      tl.add(() => { root.querySelector('.yr').textContent = String(cfg.seattle.to); root.querySelector('.yrs').textContent = 'and still going ✦'; }, 6);
      tl.to({}, { duration: 9 });
      return { tl, loops };
    }
    return { svg, play, chips: ['AWS', 'the cloud', 'coffee', 'rainy days'] };
  }

  // the childhood beats, for the map's year clock
  const childhoodTime = () => ['kid_play', 'kid_diwali', 'kid_holi', 'kid_rakhi'].reduce((a, k) => a + beat(k, 4.2), 0);
  return { birth, childhood, school, college, job, masters, seattle, collegeTimes, childhoodTime };
})();
