/* ──────────────────────────────────────────────────────────────────────────────
   Sticker art, drawn as SVG.
   Every sticker gets a die-cut white border and a soft drop shadow from one shared
   SVG filter, so the whole set reads as one sticker sheet.
   ────────────────────────────────────────────────────────────────────────────── */
(function () {
  function wrap(inner, defs = '', opts = {}) {
    const r = opts.r ?? 6;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 200 200">
      <defs>${defs}
        <filter id="st" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/>
          <feFlood flood-color="#ffffff"/><feComposite in2="d" operator="in" result="w"/>
          <feGaussianBlur in="d" stdDeviation="4" result="b"/><feOffset in="b" dy="5" result="bo"/>
          <feFlood flood-color="#1b0b2e" flood-opacity="0.4"/><feComposite in2="bo" operator="in" result="s"/>
          <feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <g transform="translate(15 15) scale(.85)">
        ${opts.pre || ''}
        <g filter="url(#st)">${inner}</g>
      </g>
    </svg>`;
  }

  /* ── Balloon ── */
  const balloon = (c1, c2, c3) => wrap(`
    <path d="M100 158 C 90 170 112 178 99 196" fill="none" stroke="${c3}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M100 14 C 140 14 162 46 160 82 C 158 120 128 144 104 148 L 110 160 L 90 160 L 96 148 C 72 144 42 120 40 82 C 38 46 60 14 100 14 Z" fill="url(#bg)"/>
    <ellipse cx="72" cy="56" rx="9" ry="21" transform="rotate(28 72 56)" fill="#fff" opacity=".6"/>
    <circle cx="66" cy="88" r="4.5" fill="#fff" opacity=".4"/>
    <path d="M128 112 C 136 104 142 92 143 80" fill="none" stroke="${c3}" stroke-width="3" stroke-linecap="round" opacity=".35"/>
  `, `<radialGradient id="bg" cx="36%" cy="30%" r="78%">
        <stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/>
      </radialGradient>`);

  /* ── Cute star ── */
  function starPoints(cx, cy, R, r) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? r : R;
      pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
    }
    return pts.join(' ');
  }
  const star = (c1, c2, face = true) => wrap(`
    <polygon points="${starPoints(100, 106, 80, 38)}" fill="url(#sg)" stroke="url(#sg)" stroke-width="16" stroke-linejoin="round"/>
    <polygon points="${starPoints(92, 96, 34, 16)}" fill="#fff" opacity=".22"/>
    ${face ? `
    <ellipse cx="86" cy="104" rx="5" ry="6.5" fill="#4a2410"/><ellipse cx="114" cy="104" rx="5" ry="6.5" fill="#4a2410"/>
    <circle cx="87.6" cy="101.6" r="1.8" fill="#fff"/><circle cx="115.6" cy="101.6" r="1.8" fill="#fff"/>
    <path d="M92 117 Q100 125 108 117" fill="none" stroke="#4a2410" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="74" cy="117" rx="7" ry="4.5" fill="#ff7aa8" opacity=".6"/><ellipse cx="126" cy="117" rx="7" ry="4.5" fill="#ff7aa8" opacity=".6"/>` : ''}
  `, `<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
      </linearGradient>`);

  /* ── Diet Coke can ── */
  const dietCoke = () => wrap(`
    <g transform="rotate(-14 100 100)">
      <rect x="60" y="26" width="80" height="150" rx="11" fill="url(#body)"/>
      <path d="M60 40 Q100 52 140 40 L140 46 Q100 58 60 46 Z" fill="#9097a0" opacity=".55"/>
      <path d="M60 160 Q100 172 140 160 L140 166 Q100 178 60 166 Z" fill="#8a9098" opacity=".55"/>
      <ellipse cx="100" cy="29" rx="40" ry="9" fill="url(#lid)"/>
      <ellipse cx="100" cy="29" rx="32" ry="6" fill="#b7bcc3"/>
      <rect x="92" y="24.5" width="16" height="6.5" rx="3.2" fill="#80868e"/>
      <path d="M60 138 C 84 128 108 150 140 132 L140 142 C 108 160 84 138 60 148 Z" fill="#e3202b"/>
      <g transform="translate(118 101) rotate(-90)">
        <text text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" font-size="40" fill="#e3202b">Coke</text>
      </g>
      <g transform="translate(83 101) rotate(-90)">
        <text text-anchor="middle" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="300" font-size="17" letter-spacing="2" fill="#e3202b">Diet</text>
      </g>
      <rect x="69" y="44" width="6" height="118" rx="3" fill="#fff" opacity=".75"/>
      <rect x="124" y="44" width="4" height="118" rx="2" fill="#fff" opacity=".35"/>
    </g>
  `, `<linearGradient id="body" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#7f8690"/><stop offset=".18" stop-color="#eef1f4"/>
        <stop offset=".45" stop-color="#c3c8ce"/><stop offset=".72" stop-color="#f4f6f8"/><stop offset="1" stop-color="#7a8089"/>
      </linearGradient>
      <linearGradient id="lid" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#9aa0a8"/><stop offset=".5" stop-color="#e6e9ec"/><stop offset="1" stop-color="#8d939b"/>
      </linearGradient>`);

  /* ── Birthday candle ── */
  const candle = (body, stripe) => wrap(`
    <g transform="rotate(8 100 100)">
      <path d="M100 6 C 114 26 116 40 100 54 C 84 40 86 26 100 6 Z" fill="url(#flame)"/>
      <path d="M100 26 C 106 34 106 42 100 50 C 94 42 94 34 100 26 Z" fill="#fff7cf"/>
      <rect x="98.2" y="50" width="3.6" height="12" rx="1.8" fill="#3a2a2a"/>
      <g clip-path="url(#cc)">
        <rect x="80" y="60" width="40" height="128" rx="9" fill="${body}"/>
        ${[70, 92, 114, 136, 158, 180].map(y => `<rect x="50" y="${y}" width="100" height="9" fill="${stripe}" transform="rotate(-32 100 ${y})"/>`).join('')}
        <rect x="86" y="60" width="6" height="128" fill="#fff" opacity=".35"/>
      </g>
      <path d="M80 70 Q80 60 90 60 L110 60 Q120 60 120 70 L120 80 Q116 90 112.5 80 Q109 70 105 84 Q101 96 97.5 82 Q94.5 72 91 82 Q87 92 84 82 Q80 76 80 82 Z" fill="#fff6fa"/>
    </g>
  `, `<linearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffd84d"/><stop offset=".6" stop-color="#ff9a2e"/><stop offset="1" stop-color="#ff5d3a"/>
      </linearGradient>
      <clipPath id="cc"><rect x="80" y="60" width="40" height="128" rx="9"/></clipPath>
      <radialGradient id="glow"><stop offset="0" stop-color="#ffd36e" stop-opacity=".75"/><stop offset="1" stop-color="#ffd36e" stop-opacity="0"/></radialGradient>`,
  { pre: `<circle cx="104" cy="36" r="46" fill="url(#glow)"/>` });

  /* ── AirPods in an open case ── */
  const airpods = () => wrap(`
    <g transform="rotate(-8 100 100)">
      <path d="M50 100 L50 66 Q50 34 100 34 Q150 34 150 66 L150 100 Z" fill="url(#case)"/>
      <path d="M60 98 L60 70 Q60 46 100 46 Q140 46 140 70 L140 98 Z" fill="#d8dce2"/>
      <g>
        <rect x="74" y="78" width="12" height="44" rx="6" fill="#fff" stroke="#c4c9d0" stroke-width="1.6"/>
        <ellipse cx="83" cy="76" rx="14" ry="13" fill="#fff" stroke="#c4c9d0" stroke-width="1.6"/>
        <ellipse cx="88" cy="73" rx="4.5" ry="3.2" fill="#2f333a"/>
        <rect x="114" y="78" width="12" height="44" rx="6" fill="#fff" stroke="#c4c9d0" stroke-width="1.6"/>
        <ellipse cx="117" cy="76" rx="14" ry="13" fill="#fff" stroke="#c4c9d0" stroke-width="1.6"/>
        <ellipse cx="112" cy="73" rx="4.5" ry="3.2" fill="#2f333a"/>
      </g>
      <path d="M48 100 H152 V142 Q152 178 116 178 H84 Q48 178 48 142 Z" fill="url(#case)"/>
      <line x1="48" y1="101" x2="152" y2="101" stroke="#bcc2c9" stroke-width="2.2"/>
      <circle cx="100" cy="130" r="3" fill="#43e08c"/>
      <path d="M58 112 Q58 160 86 168" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>
    </g>
  `, `<linearGradient id="case" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef0f3"/><stop offset="1" stop-color="#cfd4da"/>
      </linearGradient>`);

  /* shared Dyson-ish gradients */
  const dysonDefs = `
    <linearGradient id="fu" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8e0f4c"/><stop offset=".35" stop-color="#e0368a"/><stop offset=".7" stop-color="#c41f6e"/><stop offset="1" stop-color="#7d0c42"/>
    </linearGradient>
    <linearGradient id="ni" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e9ecef"/><stop offset=".5" stop-color="#a9afb6"/><stop offset="1" stop-color="#6f757d"/>
    </linearGradient>
    <linearGradient id="cu" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#b9715f"/><stop offset=".35" stop-color="#f6cdb9"/><stop offset=".7" stop-color="#e2a088"/><stop offset="1" stop-color="#a9604f"/>
    </linearGradient>
    <linearGradient id="pl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3f1d5c"/><stop offset=".4" stop-color="#7f4aa8"/><stop offset="1" stop-color="#3a1a55"/>
    </linearGradient>
    <pattern id="mesh" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="#5d636b"/></pattern>`;

  /* ── Supersonic-style hair dryer ── */
  const dysonDryer = () => wrap(`
    <g transform="rotate(-16 100 100)">
      <path d="M100 178 C 100 190 84 192 76 196" fill="none" stroke="#6f757d" stroke-width="4" stroke-linecap="round"/>
      <rect x="83" y="92" width="34" height="88" rx="15" fill="url(#fu)"/>
      <rect x="83" y="146" width="34" height="32" rx="8" fill="url(#ni)"/>
      <rect x="86" y="150" width="28" height="24" rx="5" fill="url(#mesh)"/>
      <rect x="95" y="104" width="10" height="20" rx="5" fill="#ff7fb8"/>
      <path fill-rule="evenodd" fill="url(#ni)" d="M152 62 A52 52 0 1 1 48 62 A52 52 0 1 1 152 62 Z M126 62 A26 26 0 1 0 74 62 A26 26 0 1 0 126 62 Z"/>
      <circle cx="100" cy="62" r="29" fill="none" stroke="url(#fu)" stroke-width="6"/>
      <path d="M62 40 A44 44 0 0 1 100 18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    </g>
  `, dysonDefs);

  /* ── Airwrap-style styler ── */
  const dysonWrap = () => wrap(`
    <g transform="rotate(16 100 100)">
      <rect x="85" y="8" width="30" height="88" rx="15" fill="url(#cu)"/>
      ${[24, 38, 52, 66, 80].map(y => `<path d="M87 ${y + 4} L113 ${y - 3}" stroke="#9c5747" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`).join('')}
      <ellipse cx="100" cy="12" rx="12" ry="4.5" fill="#fbe0d3"/>
      <rect x="82" y="94" width="36" height="12" rx="4" fill="url(#ni)"/>
      <rect x="84" y="104" width="32" height="76" rx="13" fill="url(#pl)"/>
      <rect x="84" y="148" width="32" height="32" rx="9" fill="url(#ni)"/>
      <rect x="87" y="152" width="26" height="24" rx="5" fill="url(#mesh)"/>
      <rect x="95" y="114" width="10" height="18" rx="5" fill="#f2b6a3"/>
      <rect x="90" y="14" width="5" height="78" rx="2.5" fill="#fff" opacity=".5"/>
    </g>
  `, dysonDefs);

  /* ── Heart ── */
  const heart = (c1, c2) => wrap(`
    <path d="M100 172 C 40 128 22 96 34 66 C 46 38 86 34 100 62 C 114 34 154 38 166 66 C 178 96 160 128 100 172 Z" fill="url(#hg)"/>
    <ellipse cx="62" cy="72" rx="10" ry="16" transform="rotate(35 62 72)" fill="#fff" opacity=".55"/>
  `, `<linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`);

  /* ── Gift box ── */
  const gift = (box, lid, ribbon) => wrap(`
    <g transform="rotate(-6 100 100)">
      <rect x="44" y="86" width="112" height="86" rx="9" fill="${box}"/>
      <rect x="44" y="86" width="112" height="14" fill="#000" opacity=".1"/>
      <rect x="38" y="66" width="124" height="28" rx="7" fill="${lid}"/>
      <rect x="91" y="66" width="18" height="106" fill="${ribbon}"/>
      <path d="M100 66 C 80 36 50 40 58 58 C 64 70 88 68 100 66 Z" fill="${ribbon}"/>
      <path d="M100 66 C 120 36 150 40 142 58 C 136 70 112 68 100 66 Z" fill="${ribbon}"/>
      <circle cx="100" cy="66" r="9" fill="${ribbon}"/><circle cx="97" cy="63" r="3" fill="#fff" opacity=".6"/>
      <rect x="52" y="104" width="6" height="58" rx="3" fill="#fff" opacity=".35"/>
    </g>
  `);

  /* ── Sparkle ── */
  const sparkle = (c1, c2) => wrap(`
    <path d="M100 18 C 106 76 124 94 182 100 C 124 106 106 124 100 182 C 94 124 76 106 18 100 C 76 94 94 76 100 18 Z" fill="url(#kg)"/>
  `, `<radialGradient id="kg"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`, { r: 5 });

  /* ── Lily (stargazer style) ── */
  const lily = (edge, mid, spot, withSpots = true) => {
    const C = [100, 90];
    const petal = (a, len, w, fill) => {
      const [x, y] = C;
      const spots = withSpots
        ? [0.28, 0.38, 0.48, 0.58].map((k, i) => `<circle cx="${x + (i % 2 ? 4 : -4)}" cy="${y - len * k}" r="1.9" fill="${spot}"/>`).join('')
        : '';
      return `<g transform="rotate(${a} ${x} ${y})">
        <path d="M${x} ${y} C ${x + w} ${y - len * .3} ${x + w * .85} ${y - len * .78} ${x} ${y - len} C ${x - w * .85} ${y - len * .78} ${x - w} ${y - len * .3} ${x} ${y} Z" fill="url(#${fill})"/>
        <path d="M${x} ${y - 8} L${x} ${y - len * .86}" stroke="${mid}" stroke-width="2" stroke-linecap="round" opacity=".55"/>
        ${spots}
      </g>`;
    };
    const stamens = [20, 75, 130, 200, 255, 310].map(a => `
      <g transform="rotate(${a} 100 90)">
        <path d="M100 90 Q 104 72 100 56" fill="none" stroke="#c9e08a" stroke-width="2"/>
        <ellipse cx="100" cy="55" rx="3.2" ry="6.5" fill="#b8501c"/>
      </g>`).join('');
    return wrap(`
      <path d="M104 118 C 108 150 116 170 126 196" fill="none" stroke="#4f8a3a" stroke-width="5" stroke-linecap="round"/>
      <path d="M112 156 C 130 140 156 140 170 150 C 150 160 130 164 112 156 Z" fill="#5fa046"/>
      ${[0, 120, 240].map(a => petal(a + 30, 72, 17, 'lb')).join('')}
      ${[60, 180, 300].map(a => petal(a + 30, 76, 22, 'lp')).join('')}
      ${stamens}
      <circle cx="100" cy="90" r="5" fill="#9fcf5a"/>
    `, `<linearGradient id="lp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${mid}"/><stop offset=".55" stop-color="${mid}" stop-opacity=".85"/><stop offset="1" stop-color="${edge}"/></linearGradient>
        <linearGradient id="lb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${edge}"/></linearGradient>`);
  };

  /* ── Sunflower ── */
  const sunflower = () => {
    const ring = (n, off, rx, ry, dist, fill) => Array.from({ length: n }, (_, i) =>
      `<ellipse cx="100" cy="${86 - dist}" rx="${rx}" ry="${ry}" transform="rotate(${off + (i * 360) / n} 100 86)" fill="${fill}"/>`).join('');
    let seeds = '';
    for (let i = 1; i < 90; i++) {
      const r = 2.85 * Math.sqrt(i), a = i * 2.39996;
      seeds += `<circle cx="${(100 + Math.cos(a) * r).toFixed(1)}" cy="${(86 + Math.sin(a) * r).toFixed(1)}" r="1.25" fill="#8b5a2b" opacity=".9"/>`;
    }
    return wrap(`
      <path d="M100 130 C 98 160 102 178 96 198" fill="none" stroke="#4f8a3a" stroke-width="6" stroke-linecap="round"/>
      <path d="M99 168 C 76 150 52 152 40 164 C 60 176 82 176 99 168 Z" fill="#5fa046"/>
      <path d="M99 168 C 80 162 62 162 46 164" fill="none" stroke="#3f7a2e" stroke-width="1.6"/>
      ${ring(18, 10, 9.5, 25, 43, 'url(#pb)')}
      ${ring(18, 0, 10, 27, 41, 'url(#pf)')}
      <circle cx="100" cy="86" r="30" fill="url(#sc)"/>
      ${seeds}
      <circle cx="100" cy="86" r="30" fill="none" stroke="#c9861a" stroke-width="2.5" opacity=".6"/>
    `, `<linearGradient id="pf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb000"/><stop offset="1" stop-color="#ffe14d"/></linearGradient>
        <linearGradient id="pb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e08a00"/><stop offset="1" stop-color="#ffc21a"/></linearGradient>
        <radialGradient id="sc" cx="45%" cy="40%"><stop offset="0" stop-color="#6b3a14"/><stop offset="1" stop-color="#2e1606"/></radialGradient>`);
  };

  /* ── Orchid stem: a tall bare stick that arches over into a row of blooms ── */
  const orchid = (petal, petalDeep, lip) => {
    const line = `stroke="${petalDeep}" stroke-width="1.3" stroke-opacity=".55"`;
    const flower = (cx, cy, s, rot = 0) => `
      <g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
        <ellipse cx="0" cy="-16" rx="7.5" ry="14" fill="url(#op)" ${line}/>
        <ellipse cx="0" cy="-16" rx="7.5" ry="14" fill="url(#op)" ${line} transform="rotate(130)"/>
        <ellipse cx="0" cy="-16" rx="7.5" ry="14" fill="url(#op)" ${line} transform="rotate(-130)"/>
        <ellipse cx="-13" cy="-3" rx="13" ry="12" fill="url(#op)" ${line} transform="rotate(-12)"/>
        <ellipse cx="13" cy="-3" rx="13" ry="12" fill="url(#op)" ${line} transform="rotate(12)"/>
        <path d="M-6 3 C -10 12 -4 18 0 20 C 4 18 10 12 6 3 Z" fill="${lip}"/>
        <path d="M-3.5 5 C -2 8.5 2 8.5 3.5 5" fill="none" stroke="#ffd54a" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="0" cy="-1" rx="3.2" ry="4.4" fill="#fff8e6"/>
      </g>`;
    return wrap(`
      <path d="M96 198 C 74 194 54 186 44 172 C 64 170 84 180 98 194 Z" fill="#4f8a3a"/>
      <path d="M98 198 C 118 186 140 182 158 186 C 142 196 120 200 98 198 Z" fill="#5fa046"/>
      <path d="M97 196 C 96 160 88 128 86 104 C 84 76 110 50 140 42 C 158 37 174 40 186 50" fill="none" stroke="#5c7a36" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M93 150 l-8 -5 M89 122 l7 -6" stroke="#5c7a36" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="188" cy="53" rx="4.5" ry="6.5" transform="rotate(40 188 53)" fill="#9cc56a"/>
      <ellipse cx="179" cy="44" rx="6" ry="8.5" transform="rotate(55 179 44)" fill="${petal}" ${line}/>
      ${flower(84, 96, .95, -8)}
      ${flower(116, 58, .92, 6)}
      ${flower(152, 46, .82, 20)}
    `, `<radialGradient id="op" cx="50%" cy="60%" r="70%"><stop offset="0" stop-color="${petalDeep}"/><stop offset=".5" stop-color="${petal}"/><stop offset="1" stop-color="${petal}"/></radialGradient>`, { r: 4 });
  };

  /* ───────────── Makeup ───────────── */
  const gold = `<linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8a6214"/><stop offset=".35" stop-color="#ffe9a8"/><stop offset=".65" stop-color="#d4a44a"/><stop offset="1" stop-color="#8a6214"/></linearGradient>`;
  const roseGold = `<linearGradient id="rgold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#9c5f52"/><stop offset=".35" stop-color="#f8d3c5"/><stop offset=".65" stop-color="#d99a87"/><stop offset="1" stop-color="#8f5548"/></linearGradient>`;
  const hGrad = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${a}"/><stop offset=".4" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;

  const lipstick = (bullet, caseA, caseB, metal = 'gold') => wrap(`
    <g transform="rotate(-20 100 100)">
      <rect x="70" y="108" width="60" height="78" rx="7" fill="url(#case)"/>
      <rect x="70" y="108" width="60" height="7" fill="#000" opacity=".18"/>
      <rect x="77" y="118" width="6" height="60" rx="3" fill="#fff" opacity=".28"/>
      <rect x="75" y="84" width="50" height="26" rx="3" fill="url(#${metal})"/>
      <rect x="80" y="68" width="40" height="18" rx="2" fill="url(#${metal})" opacity=".9"/>
      <path d="M83 70 L83 34 C 83 26 92 18 117 9 L117 70 Z" fill="url(#bul)"/>
      <path d="M88 66 L88 36 C 88 30 93 25 100 21" fill="none" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/>
    </g>
  `, gold + roseGold + hGrad('case', caseA, caseB, caseA) + hGrad('bul', bullet[0], bullet[1], bullet[2]));

  const browPencil = () => wrap(`
    <g transform="rotate(38 100 100)">
      <rect x="92" y="36" width="16" height="112" rx="2" fill="url(#pb)"/>
      <path d="M92 36 L100 9 L108 36 Q104 32 100 36 Q96 32 92 36 Z" fill="#f2cf9c"/>
      <path d="M97.4 18 L100 9 L102.6 18 Z" fill="#4a2c1c"/>
      <rect x="92" y="138" width="16" height="7" fill="url(#gold)"/>
      <rect x="94" y="145" width="12" height="9" fill="#2b2b2b"/>
      <rect x="98.6" y="154" width="2.8" height="8" fill="#888"/>
      <ellipse cx="100" cy="176" rx="8" ry="14" fill="#2a2a2a"/>
      ${[166, 171, 176, 181, 186].map(y => `<path d="M92 ${y} L108 ${y - 2}" stroke="#666" stroke-width="1.6"/>`).join('')}
      <rect x="95" y="42" width="3.5" height="92" rx="1.7" fill="#fff" opacity=".3"/>
      <text x="0" y="0" transform="translate(104 92) rotate(-90)" text-anchor="middle" font-family="Georgia, serif" font-size="9" letter-spacing="1.5" fill="#e8c46a">BROW</text>
    </g>
  `, gold + hGrad('pb', '#4e3426', '#8a6450', '#3e271b'));

  const kajal = () => wrap(`
    <g transform="rotate(-28 92 110)">
      <rect x="78" y="72" width="30" height="112" rx="8" fill="url(#blk)"/>
      <rect x="78" y="72" width="30" height="9" fill="url(#sil)"/>
      <path d="M82 72 L82 42 Q 82 30 93 26 Q 104 30 104 42 L104 72 Z" fill="#121212"/>
      <path d="M87 66 L87 42 Q 87 36 91 33" fill="none" stroke="#fff" stroke-width="2.4" opacity=".35" stroke-linecap="round"/>
      <rect x="83" y="86" width="5" height="90" rx="2.5" fill="#fff" opacity=".18"/>
      <text x="0" y="0" transform="translate(99 130) rotate(-90)" text-anchor="middle" font-family="Georgia, serif" font-size="13" letter-spacing="2.5" fill="#e8c46a">KAJAL</text>
    </g>
    <g transform="rotate(22 150 72)">
      <rect x="135" y="34" width="30" height="48" rx="8" fill="url(#blk)"/>
      <rect x="135" y="74" width="30" height="8" fill="url(#sil)"/>
      <rect x="140" y="40" width="5" height="30" rx="2.5" fill="#fff" opacity=".2"/>
    </g>
  `, hGrad('blk', '#050505', '#3a3a40', '#0a0a0a') + hGrad('sil', '#8d939b', '#f1f3f5', '#7a8089'));

  const mascara = () => wrap(`
    <g transform="rotate(-12 78 120)">
      <rect x="56" y="78" width="38" height="106" rx="11" fill="url(#mt)"/>
      <rect x="56" y="78" width="38" height="10" fill="url(#sil)"/>
      <rect x="62" y="94" width="6" height="80" rx="3" fill="#fff" opacity=".35"/>
      <text x="0" y="0" transform="translate(82 132) rotate(-90)" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="16" fill="#fff">lash</text>
    </g>
    <g transform="rotate(26 132 112)">
      <rect x="120" y="118" width="26" height="66" rx="9" fill="url(#mt)"/>
      <rect x="120" y="118" width="26" height="9" fill="url(#sil)"/>
      <rect x="131" y="62" width="4" height="58" fill="#9aa0a7"/>
      <rect x="124" y="16" width="18" height="50" rx="9" fill="#151515"/>
      ${[22, 29, 36, 43, 50, 57].map(y => `<path d="M121 ${y} L145 ${y + 2}" stroke="#151515" stroke-width="2.4" stroke-linecap="round"/>`).join('')}
    </g>
  `, hGrad('mt', '#c2185b', '#ff6fae', '#9c1049') + hGrad('sil', '#8d939b', '#f1f3f5', '#7a8089'));

  const nailPolish = (a, b, c) => wrap(`
    <rect x="86" y="16" width="28" height="66" rx="6" fill="url(#cap)"/>
    <rect x="91" y="22" width="5" height="52" rx="2.5" fill="#fff" opacity=".3"/>
    <rect x="83" y="78" width="34" height="14" rx="3" fill="#eef0f3" opacity=".85"/>
    <path d="M60 114 Q 60 94 82 90 L118 90 Q 140 94 140 114 L140 166 Q 140 186 118 186 L82 186 Q 60 186 60 166 Z" fill="url(#pol)"/>
    <path d="M70 112 Q 70 100 84 98" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    <rect x="70" y="118" width="6" height="52" rx="3" fill="#fff" opacity=".35"/>
  `, hGrad('cap', '#0b0b0d', '#3d3d45', '#0b0b0d') + hGrad('pol', a, b, c));

  const compact = () => wrap(`
    <ellipse cx="100" cy="70" rx="64" ry="52" fill="url(#rgold)"/>
    <ellipse cx="100" cy="70" rx="54" ry="43" fill="url(#mir)"/>
    <path d="M66 52 L96 32 M74 70 L118 40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>
    <rect x="86" y="116" width="28" height="10" rx="4" fill="url(#rgold)"/>
    <ellipse cx="100" cy="150" rx="66" ry="36" fill="url(#rgold)"/>
    <ellipse cx="100" cy="147" rx="54" ry="27" fill="url(#pw)"/>
    <ellipse cx="86" cy="141" rx="18" ry="7" fill="#fff" opacity=".35"/>
  `, roseGold + `<linearGradient id="mir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4fbff"/><stop offset=".5" stop-color="#c9dcea"/><stop offset="1" stop-color="#9fb6c9"/></linearGradient>
     <radialGradient id="pw" cx="45%" cy="40%"><stop offset="0" stop-color="#ffe3cf"/><stop offset="1" stop-color="#e8b08c"/></radialGradient>`);

  const perfume = () => wrap(`
    <rect x="78" y="22" width="44" height="40" rx="6" fill="url(#gold)"/>
    <rect x="88" y="60" width="24" height="18" fill="url(#gold)"/>
    <rect x="52" y="76" width="96" height="106" rx="18" fill="url(#gl)"/>
    <rect x="60" y="104" width="80" height="70" rx="12" fill="url(#liq)"/>
    <rect x="76" y="120" width="48" height="24" rx="4" fill="#fff" opacity=".9"/>
    <text x="100" y="137" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13" fill="#9c1049">Parfum</text>
    <rect x="62" y="84" width="8" height="88" rx="4" fill="#fff" opacity=".55"/>
  `, gold + `<linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#e9d6f2" stop-opacity=".95"/></linearGradient>
     <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2dc"/><stop offset="1" stop-color="#ff6fae"/></linearGradient>`);

  const brush = () => wrap(`
    <g transform="rotate(32 100 100)">
      <path d="M94 104 L106 104 L104 190 Q100 197 96 190 Z" fill="#1d1d22"/>
      <rect x="97" y="112" width="2.5" height="70" rx="1.2" fill="#fff" opacity=".3"/>
      <rect x="90" y="84" width="20" height="24" rx="2" fill="url(#rgold)"/>
      <path d="M90 87 C 66 70 72 18 100 10 C 128 18 134 70 110 87 Z" fill="url(#br)"/>
      <path d="M86 50 C 88 34 94 24 100 20" fill="none" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/>
    </g>
    <circle cx="150" cy="60" r="5" fill="#ff9ac6" opacity=".7"/><circle cx="160" cy="76" r="3.5" fill="#ff9ac6" opacity=".6"/><circle cx="142" cy="44" r="3" fill="#ff9ac6" opacity=".6"/>
  `, roseGold + `<linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fbf"/><stop offset=".55" stop-color="#ffd2c4"/><stop offset="1" stop-color="#f5e6d8"/></linearGradient>`);

  /* ───────────── Places, flags, work ───────────── */
  const aws = () => wrap(`
    <rect x="20" y="46" width="160" height="110" rx="26" fill="#232f3e"/>
    <text x="100" y="114" text-anchor="middle" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-weight="700" font-size="60" letter-spacing="-1.5" fill="#ffffff">aws</text>
    <path d="M50 128 Q 100 152 148 126" fill="none" stroke="#ff9900" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M136 119 L151 124 L145 139" fill="none" stroke="#ff9900" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
  `);

  const folds = `<linearGradient id="fold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".22" stop-color="#fff" stop-opacity=".22"/>
      <stop offset=".45" stop-color="#000" stop-opacity=".14"/><stop offset=".7" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>`;
  const flagPole = `<rect x="26" y="30" width="7" height="160" rx="3" fill="url(#gold)"/><circle cx="29.5" cy="28" r="7" fill="url(#gold)"/>`;
  const flagWave = `M33 44 C 70 34 100 56 176 44 L176 140 C 100 152 70 130 33 140 Z`;

  const usaFlag = () => {
    let stripes = '';
    for (let i = 0; i < 13; i++) stripes += `<rect x="30" y="${30 + i * 9}" width="150" height="9" fill="${i % 2 ? '#ffffff' : '#c8102e'}"/>`;
    let stars = '';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) stars += `<circle cx="${42 + c * 9.5 + (r % 2) * 4}" cy="${50 + r * 9}" r="1.9" fill="#fff"/>`;
    return wrap(`${flagPole}
      <g clip-path="url(#fc)">${stripes}<rect x="30" y="30" width="66" height="63" fill="#0a3161"/>${stars}<rect x="30" y="30" width="150" height="120" fill="url(#fold)"/></g>`,
      gold + folds + `<clipPath id="fc"><path d="${flagWave}"/></clipPath>`);
  };

  const indiaFlag = () => {
    let spokes = '';
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      spokes += `<line x1="104" y1="92" x2="${(104 + Math.cos(a) * 12).toFixed(1)}" y2="${(92 + Math.sin(a) * 12).toFixed(1)}" stroke="#06038d" stroke-width="1"/>`;
    }
    return wrap(`${flagPole}
      <g clip-path="url(#fc)">
        <rect x="30" y="30" width="150" height="45" fill="#ff9933"/>
        <rect x="30" y="75" width="150" height="34" fill="#ffffff"/>
        <rect x="30" y="109" width="150" height="45" fill="#138808"/>
        <circle cx="104" cy="92" r="13" fill="none" stroke="#06038d" stroke-width="2.2"/>${spokes}<circle cx="104" cy="92" r="2.4" fill="#06038d"/>
        <rect x="30" y="30" width="150" height="124" fill="url(#fold)"/>
      </g>`, gold + folds + `<clipPath id="fc"><path d="${flagWave}"/></clipPath>`);
  };

  const badge = (inner, defs) => wrap(`
    <g clip-path="url(#bc)">${inner}</g>
    <circle cx="100" cy="100" r="82" fill="none" stroke="#fff" stroke-width="5"/>
  `, defs + `<clipPath id="bc"><circle cx="100" cy="100" r="82"/></clipPath>`);

  const seattle = () => badge(`
    <rect x="0" y="0" width="200" height="200" fill="url(#sky)"/>
    <circle cx="62" cy="70" r="14" fill="#fff4d6" opacity=".9"/>
    <path d="M10 156 L66 104 L80 112 L100 88 L130 116 L190 156 Z" fill="#8f9fd0"/>
    <path d="M92 97 L100 88 L111 99 L105 97 L100 103 L96 99 Z" fill="#fff"/>
    <path d="M20 170 L20 150 L32 150 L32 140 L44 140 L44 156 L56 156 L56 132 L68 132 L68 160 L150 160 L150 138 L160 138 L160 150 L174 150 L174 170 Z" fill="#3d3366"/>
    <path d="M118 178 L121.5 104 L124.5 104 L128 178 Z" fill="#2a2148"/>
    <path d="M110 178 L121 120 L123 120 L114 178 Z" fill="#2a2148"/><path d="M136 178 L125 120 L127 120 L132 178 Z" fill="#2a2148"/>
    <path d="M102 96 L146 96 L138 86 L110 86 Z" fill="#2a2148"/>
    <ellipse cx="124" cy="96" rx="23" ry="4" fill="#ffb84d"/>
    <path d="M114 86 L134 86 L128 80 L120 80 Z" fill="#2a2148"/>
    <rect x="122.8" y="54" width="2.4" height="28" fill="#2a2148"/>
    <rect x="0" y="170" width="200" height="30" fill="#5a7bd0"/>
    <path d="M30 180 q8 -4 16 0 t16 0 M110 186 q8 -4 16 0 t16 0" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>
  `, `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b6cd9"/><stop offset=".55" stop-color="#ff9ec4"/><stop offset="1" stop-color="#ffd1a1"/></linearGradient>`);

  const patna = () => badge(`
    <rect x="0" y="0" width="200" height="200" fill="url(#sky)"/>
    <circle cx="150" cy="58" r="16" fill="#fff3c4"/>
    <path d="M40 152 C 40 96 70 62 100 60 C 130 62 160 96 160 152 Z" fill="url(#stone)"/>
    <rect x="93" y="52" width="14" height="10" rx="3" fill="#c49a5e"/>
    <path d="M52 132 C 80 120 122 110 152 100" fill="none" stroke="#b8925a" stroke-width="3"/>
    <path d="M44 148 C 80 138 124 128 158 122" fill="none" stroke="#b8925a" stroke-width="3"/>
    <path d="M66 98 C 90 88 118 80 138 76" fill="none" stroke="#b8925a" stroke-width="2.5"/>
    <path d="M91 152 L91 132 Q 100 122 109 132 L109 152 Z" fill="#6e4f2a"/>
    <path d="M62 84 C 68 74 76 68 84 66" fill="none" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/>
    <rect x="0" y="150" width="200" height="12" fill="#c9a46a"/>
    <rect x="0" y="162" width="200" height="40" fill="#6fa7d8"/>
    <path d="M30 174 q8 -4 16 0 t16 0 M112 182 q8 -4 16 0 t16 0" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/>
  `, `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf8a"/><stop offset="1" stop-color="#ff9a8a"/></linearGradient>
      <linearGradient id="stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9b47c"/><stop offset=".4" stop-color="#fbe9c4"/><stop offset="1" stop-color="#c89f63"/></linearGradient>`);

  /* ── Catalogue: what floats, how many, how big (world units), and its label ── */
  const catalogue = [
    { key: 'balloon-pink',  label: 'Balloon',          svg: balloon('#ffd1e6', '#ff7fb8', '#d63c84'), kind: 'balloon', count: 2, size: 1.6 },
    { key: 'balloon-gold',  label: 'Balloon',          svg: balloon('#fff1c2', '#ffc94d', '#e08a12'), kind: 'balloon', count: 2, size: 1.5 },
    { key: 'balloon-lilac', label: 'Balloon',          svg: balloon('#efe0ff', '#b48cff', '#7247d1'), kind: 'balloon', count: 1, size: 1.5 },
    { key: 'balloon-mint',  label: 'Balloon',          svg: balloon('#dbfff2', '#6fe3b8', '#1fa67b'), kind: 'balloon', count: 1, size: 1.4 },
    { key: 'star-gold',     label: 'Star',             svg: star('#fff0a8', '#ffb020'),             kind: 'star',    count: 2, size: 1.05 },
    { key: 'star-pink',     label: 'Star',             svg: star('#ffd6ea', '#ff6fae'),             kind: 'star',    count: 1, size: 0.95 },
    { key: 'diet-coke',     label: 'Diet Coke',        svg: dietCoke(),                             kind: 'can',     count: 2, size: 1.45 },
    { key: 'candle-pink',   label: 'Candle',           svg: candle('#ff8fc2', '#fff'),              kind: 'candle',  count: 1, size: 1.4 },
    { key: 'candle-blue',   label: 'Candle',           svg: candle('#8fc8ff', '#fffbe6'),           kind: 'candle',  count: 1, size: 1.4 },
    { key: 'airpods',       label: 'AirPods',          svg: airpods(),                              kind: 'airpods', count: 2, size: 1.3 },
    { key: 'dyson-dryer',   label: 'Dyson Supersonic', svg: dysonDryer(),                           kind: 'dyson',   count: 1, size: 1.5 },
    { key: 'dyson-wrap',    label: 'Dyson Airwrap',    svg: dysonWrap(),                            kind: 'dyson',   count: 1, size: 1.5 },
    { key: 'heart',         label: 'Love',             svg: heart('#ff9ac6', '#f0386f'),            kind: 'heart',   count: 2, size: 0.9 },
    { key: 'gift',          label: 'Gift',             svg: gift('#b48cff', '#c9a8ff', '#ffd36e'),  kind: 'gift',    count: 1, size: 1.15 },
    { key: 'sparkle-gold',  label: '',                 svg: sparkle('#ffe58a', '#ffb020'),          kind: 'sparkle', count: 3, size: 0.55 },
    { key: 'sparkle-pink',  label: '',                 svg: sparkle('#ffd1e8', '#ff7ab8'),          kind: 'sparkle', count: 2, size: 0.48 },
    // flowers
    { key: 'lily-pink',     label: 'Lily',             svg: lily('#fff3f8', '#ff5f9e', '#b3245e'),  kind: 'flower',  count: 2, size: 1.7 },
    { key: 'lily-white',    label: 'Lily',             svg: lily('#ffffff', '#f4e9b8', '#000', false), kind: 'flower', count: 1, size: 1.6 },
    { key: 'sunflower',     label: 'Sunflower',        svg: sunflower(),                            kind: 'flower',  count: 2, size: 1.65 },
    { key: 'orchid-white',  label: 'Orchid',           svg: orchid('#ffffff', '#f3cfe8', '#d81b74'), kind: 'flower', count: 1, size: 2.2 },
    { key: 'orchid-purple', label: 'Orchid',           svg: orchid('#e9a2ea', '#a53aa6', '#6e1a72'), kind: 'flower', count: 1, size: 2.2 },
    // makeup
    { key: 'lipstick-red',  label: 'Lipstick',         svg: lipstick(['#8e0c2a', '#e8264f', '#a3102f'], '#111114', '#3d3d45'), kind: 'makeup', count: 1, size: 1.4 },
    { key: 'lipstick-nude', label: 'Lipstick',         svg: lipstick(['#a8505a', '#e8909a', '#9a4650'], '#d99a87', '#f8d3c5', 'rgold'), kind: 'makeup', count: 1, size: 1.4 },
    { key: 'brow-pencil',   label: 'Eyebrow Pencil',   svg: browPencil(),                           kind: 'makeup',  count: 1, size: 1.45 },
    { key: 'kajal',         label: 'Kajal',            svg: kajal(),                                kind: 'makeup',  count: 1, size: 1.4 },
    { key: 'mascara',       label: 'Mascara',          svg: mascara(),                              kind: 'makeup',  count: 1, size: 1.4 },
    { key: 'nail-polish',   label: 'Nail Polish',      svg: nailPolish('#7a0f3a', '#ff4f8b', '#8e1240'), kind: 'makeup', count: 1, size: 1.25 },
    { key: 'compact',       label: 'Compact',          svg: compact(),                              kind: 'makeup',  count: 1, size: 1.3 },
    { key: 'perfume',       label: 'Perfume',          svg: perfume(),                              kind: 'makeup',  count: 1, size: 1.3 },
    { key: 'brush',         label: 'Blush Brush',      svg: brush(),                                kind: 'makeup',  count: 1, size: 1.35 },
    // work & places
    { key: 'aws',           label: 'AWS',              svg: aws(),                                  kind: 'logo',    count: 2, size: 1.35 },
    { key: 'usa',           label: 'USA',              svg: usaFlag(),                              kind: 'logo',    count: 1, size: 1.4 },
    { key: 'india',         label: 'India',            svg: indiaFlag(),                            kind: 'logo',    count: 1, size: 1.4 },
    { key: 'seattle',       label: 'Seattle',          svg: seattle(),                              kind: 'logo',    count: 1, size: 1.45 },
    { key: 'patna',         label: 'Patna',            svg: patna(),                                kind: 'logo',    count: 1, size: 1.45 },
  ];

  /* SVG string → canvas, with a small name tag under the art */
  const LABEL_H = 0.2; // extra canvas height (fraction of width) for the tag
  function rasterize(svg, size = 512, label = '') {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = label ? Math.round(size * (1 + LABEL_H)) : size;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0, size, size);
        if (label) {
          const fs = Math.round(size * 0.092);
          g.font = `600 ${fs}px Fredoka, ui-rounded, system-ui, sans-serif`;
          const tw = g.measureText(label).width;
          const ph = fs * 1.55, pw = Math.min(size * 0.98, tw + fs * 1.3);
          const px = (size - pw) / 2, py = size * 0.955;
          g.save();
          g.shadowColor = 'rgba(20,4,40,.35)';
          g.shadowBlur = size * 0.02;
          g.shadowOffsetY = size * 0.008;
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.roundRect ? g.roundRect(px, py, pw, ph, ph / 2) : g.rect(px, py, pw, ph);
          g.fill();
          g.restore();
          g.fillStyle = '#5a2470';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(label, size / 2, py + ph / 2 + fs * 0.04, pw - fs * 0.6);
        }
        resolve(c);
      };
      img.onerror = reject;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  window.STICKERS = { catalogue, rasterize };
})();
