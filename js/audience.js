/* ──────────────────────────────────────────────────────────────────────────────
   The party audience: once everyone is gathered, their face stickers sit along
   the bottom of every party screen (journey, and the steps after it), bobbing,
   watching and reacting, so it feels like the whole family is in the room.
   ────────────────────────────────────────────────────────────────────────────── */
window.Audience = (function () {
  const gsap = window.gsap;
  const ORDER = ['nani', 'mausi', 'mausa', 'mumma', 'papa', 'bhaiya', 'sejal', 'somya', 'shibu', 'noddy', 'mamaji', 'mamiji', 'bademama', 'badimami', 'babu', 'bubu'];
  const IDLE = ['wow!', 'aww', 'haha', '♥', '👏', 'yay!', 'so cute!', '😍', 'hehe', 'nice!'];
  let root = null, faces = [], shown = false, gathered = false, timer = 0, h = 0, top = 0;

  function build() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'audience';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '<div class="aud-row"></div><div class="aud-ledge"><i></i></div>';
    const row = root.querySelector('.aud-row');
    const people = window.PEOPLE || [];
    ORDER.forEach((id, i) => {
      const p = people.find(x => x.id === id);
      if (!p) return;
      const el = document.createElement('div');
      el.className = 'aud-face' + (id === 'somya' ? ' is-somya' : '');
      el.style.setProperty('--d', `${-(i * .53) % 2.4}s`);
      el.innerHTML = `<div class="aud-hop"><div class="aud-bob">${id === 'somya' ? '<span class="aud-crown">👑</span>' : ''}<img src="${p.src}" alt="" draggable="false"><span class="aud-name">${p.name}</span></div></div>`;
      el.addEventListener('click', () => { hop(el); bubble(el); window.BirthdayMusic && window.BirthdayMusic.pling(); });
      row.appendChild(el);
      faces.push(el);
    });
    document.body.appendChild(root);
    addEventListener('resize', size);
    size();
  }

  function size() {
    if (!root) return;
    const W = innerWidth, H = innerHeight;
    h = Math.round(Math.max(64, Math.min(130, H * .15, W * .2)));
    // a big family stands in two staggered rows, every other face a step higher
    const two = faces.length > 10;
    const faceH = Math.round(Math.min(h * (two ? 1.35 : 1.6), (W / Math.max(1, faces.length)) * (two ? 3.2 : 2)));
    const lift = two ? Math.round(faceH * .28) : 0;
    root.classList.toggle('is-two', two);
    root.classList.toggle('is-tight', W / Math.max(1, faces.length) < 70);
    root.style.setProperty('--aud-face', faceH + 'px');
    root.style.setProperty('--aud-lift', lift + 'px');
    root.style.setProperty('--aud-s', h + 'px');
    // how much of the screen the row really covers (heads peek above the strip)
    top = Math.max(h, Math.round(faceH * .9) + lift);
    document.documentElement.style.setProperty('--aud-h', (shown ? top : 0) + 'px');
  }

  function hop(el, delay = 0) {
    gsap.fromTo(el.querySelector('.aud-hop'), { y: 0 }, { y: -Math.min(26, h * .25), duration: .22, yoyo: true, repeat: 1, ease: 'power2.out', delay });
  }
  function bubble(el, text) {
    const b = document.createElement('span');
    b.className = 'aud-bubble';
    b.textContent = text || IDLE[Math.floor(Math.random() * IDLE.length)];
    el.appendChild(b);
    gsap.fromTo(b, { xPercent: -50, y: 6, scale: .5, autoAlpha: 0 }, {
      keyframes: [{ y: -10, scale: 1, autoAlpha: 1, duration: .35, ease: 'back.out(3)' }, { y: -26, duration: 1.3, ease: 'none' }, { autoAlpha: 0, y: -34, duration: .35 }],
      onComplete: () => b.remove(),
    });
  }
  function idle() {
    clearTimeout(timer);
    if (!shown) return;
    const el = faces[Math.floor(Math.random() * faces.length)];
    if (el) { bubble(el); if (Math.random() < .4) hop(el); }
    timer = setTimeout(idle, 2200 + Math.random() * 2600);
  }

  return {
    /** call once the Gather step is finished */
    markGathered() { gathered = true; build(); },
    get gathered() { return gathered; },
    show() {
      if (!gathered) return;
      build();
      shown = true;
      root.classList.add('is-on');
      size();
      gsap.fromTo(faces.map(f => f.querySelector('.aud-hop')), { y: h * 1.6 }, { y: 0, duration: .9, ease: 'back.out(1.4)', stagger: { each: .06, from: 'center' } });
      gsap.fromTo(root.querySelector('.aud-ledge'), { y: h }, { y: 0, duration: .6, ease: 'power3.out' });
      timer = setTimeout(idle, 2500);
    },
    hide() {
      if (!root || !shown) return;
      shown = false;
      clearTimeout(timer);
      root.classList.remove('is-on');
      size();
    },
    /** everyone reacts at once, e.g. cheer(['yay!', '🎉']) */
    cheer(words) {
      if (!shown) return;
      faces.forEach((el, i) => {
        hop(el, i * .05 + Math.random() * .1);
        if (Math.random() < .55) setTimeout(() => bubble(el, words && words[Math.floor(Math.random() * words.length)]), 120 + Math.random() * 500);
      });
    },
    /** the audience strip's height in px (0 when hidden) */
    height() { return shown ? top : 0; },
  };
})();
