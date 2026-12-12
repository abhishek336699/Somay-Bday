/* A small play / pause / repeat pill for "Somya ka Jashn", used by the dance floor and the quiz. */
window.SongControls = function ({ onToggle, onRestart, label = 'Somya ka Jashn' }) {
  const el = document.createElement('div');
  el.className = 'song-ctl';
  el.innerHTML = `
    <span class="sc-disc" aria-hidden="true"><i></i></span>
    <span class="sc-name">♪ ${label}</span>
    <button type="button" class="sc-btn sc-play" aria-label="Play">
      <svg class="sc-i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
      <svg class="sc-i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>
    </button>
    <button type="button" class="sc-btn sc-rep" aria-label="Play again from the start">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M4 3.8v4.4h4.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>`;
  const play = el.querySelector('.sc-play');
  play.addEventListener('click', e => { e.stopPropagation(); onToggle(); });
  el.querySelector('.sc-rep').addEventListener('click', e => { e.stopPropagation(); onRestart(); });
  let state = null;
  return {
    el,
    set(playing) {
      if (state === playing) return;
      state = playing;
      el.classList.toggle('is-playing', playing);
      play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    },
    label(text) { el.querySelector('.sc-name').textContent = '♪ ' + text; },
  };
};
