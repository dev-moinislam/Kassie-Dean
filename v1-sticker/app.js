// Kassie Dean site: play-in-place videos, workout filter + search, 7-day plan tracker.
(() => {
  // --- Play a video in place (loads YouTube only when asked) ---
  document.querySelectorAll('.player').forEach((player) => {
    const btn = player.querySelector('.player__play');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const id = player.dataset.video;
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      frame.title = btn.getAttribute('aria-label').replace(/^Play /, '');
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      player.appendChild(frame);
      player.classList.add('is-playing');
      frame.focus();
    });
  });

  // --- Workout filter: length chips + search box ---
  const rows = [...document.querySelectorAll('.row')];
  const chips = [...document.querySelectorAll('.chip')];
  const search = document.getElementById('q');
  const empty = document.getElementById('empty');
  let range = 'all';

  const apply = () => {
    const words = (search.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    rows.forEach((row) => {
      const min = Number(row.dataset.min);
      const okRange = range === 'all' || (range === 'short' ? min < 10 : min >= 10);
      const hay = `${row.dataset.words} ${row.textContent}`.toLowerCase();
      const okText = words.every((w) => hay.includes(w));
      row.hidden = !(okRange && okText);
      if (!row.hidden) shown++;
    });
    empty.hidden = shown > 0;
  };

  chips.forEach((chip) => chip.addEventListener('click', () => {
    range = chip.dataset.range;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    apply();
  }));

  search.addEventListener('input', apply);
  search.form.addEventListener('submit', (e) => {
    e.preventDefault();
    apply();
    document.getElementById('workouts').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      search.focus();
    }
  });

  // --- 7-day plan: ticks saved in localStorage ---
  const KEY = 'kassie-plan-v1';
  const boxes = [...document.querySelectorAll('#days input')];
  const doneEl = document.getElementById('done-min');
  const allEl = document.getElementById('all-min');
  const bar = document.getElementById('bar');
  const total = boxes.reduce((s, b) => s + Number(b.dataset.min), 0);
  allEl.textContent = total;

  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch { saved = []; }
  boxes.forEach((b, i) => { b.checked = Boolean(saved[i]); });

  const update = () => {
    const done = boxes.reduce((s, b) => s + (b.checked ? Number(b.dataset.min) : 0), 0);
    doneEl.textContent = done;
    bar.style.transform = `scaleX(${total ? done / total : 0})`;
    try { localStorage.setItem(KEY, JSON.stringify(boxes.map((b) => b.checked))); } catch { /* private mode */ }
  };
  boxes.forEach((b) => b.addEventListener('change', update));
  document.getElementById('reset').addEventListener('click', () => {
    boxes.forEach((b) => { b.checked = false; });
    update();
  });
  update();
})();
