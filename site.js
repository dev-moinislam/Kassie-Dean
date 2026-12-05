// Kassie Dean site: video players, filters, plan trackers, forms.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Play a YouTube video in place; nothing loads from YouTube until asked ---
  document.querySelectorAll('.player[data-video]').forEach((player) => {
    const btn = player.querySelector('.player__play');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${player.dataset.video}?autoplay=1&rel=0`;
      frame.title = player.dataset.title || 'Workout video';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      player.appendChild(frame);
      player.classList.add('is-playing');
      frame.focus();
    });
  });

  // --- Filters: chip groups + optional search over [data-item] cards ---
  document.querySelectorAll('[data-filters]').forEach((root) => {
    const list = document.getElementById(root.dataset.filters);
    if (!list) return;
    const items = [...list.querySelectorAll('[data-item]')];
    const empty = document.getElementById(`${root.dataset.filters}-empty`);
    const search = root.querySelector('input[type="search"]');
    const state = {};

    const matches = (item) => {
      for (const [group, value] of Object.entries(state)) {
        if (value === 'all') continue;
        if (group === 'length') {
          const min = Number(item.dataset.min);
          if (value === 'short' && !(min < 10)) return false;
          if (value === 'long' && !(min >= 10)) return false;
        } else if (!(item.dataset[group] || '').split(' ').includes(value)) return false;
      }
      const words = (search?.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
      const hay = `${item.dataset.words || ''} ${item.textContent}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    };
    const apply = () => {
      let shown = 0;
      items.forEach((it) => { it.hidden = !matches(it); if (!it.hidden) shown++; });
      if (empty) empty.hidden = shown > 0;
    };

    root.querySelectorAll('[data-group]').forEach((group) => {
      const chips = [...group.querySelectorAll('.chip')];
      state[group.dataset.group] = 'all';
      chips.forEach((chip) => chip.addEventListener('click', () => {
        state[group.dataset.group] = chip.dataset.value;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        apply();
      }));
    });
    search?.addEventListener('input', apply);
    root.querySelector('form')?.addEventListener('submit', (e) => { e.preventDefault(); apply(); });
  });

  // --- Plan trackers: ticks saved in this browser ---
  document.querySelectorAll('[data-plan]').forEach((plan) => {
    const key = `kassie-plan-${plan.dataset.plan}`;
    const boxes = [...plan.querySelectorAll('input[type="checkbox"]')];
    const done = plan.querySelector('[data-done]');
    const total = plan.querySelector('[data-total]');
    const bar = plan.querySelector('.bar__fill');
    const sum = boxes.reduce((s, b) => s + Number(b.dataset.min || 0), 0);
    if (total) total.textContent = sum;
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(key)) || []; } catch { saved = []; }
    boxes.forEach((b, i) => { b.checked = Boolean(saved[i]); });
    const update = () => {
      const d = boxes.reduce((s, b) => s + (b.checked ? Number(b.dataset.min || 0) : 0), 0);
      if (done) done.textContent = d;
      if (bar) bar.style.transform = `scaleX(${sum ? d / sum : 0})`;
      try { localStorage.setItem(key, JSON.stringify(boxes.map((b) => b.checked))); } catch { /* storage off */ }
    };
    boxes.forEach((b) => b.addEventListener('change', update));
    plan.querySelector('[data-reset]')?.addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); update(); });
    update();
  });

  // --- Forms: post to the endpoint set in build.mjs (FORM_ENDPOINT) ---
  const endpoint = document.documentElement.dataset.formEndpoint || '';
  document.querySelectorAll('form[data-form]').forEach((form) => {
    const status = form.querySelector('.form__status');
    const say = (msg, ok) => { if (!status) return; status.textContent = msg; status.classList.toggle('is-ok', ok); status.classList.toggle('is-error', !ok); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (!endpoint) {
        say('Sign-up is not connected yet. Follow on YouTube for now.', false);
        return;
      }
      const btn = form.querySelector('button[type="submit"]');
      btn?.setAttribute('aria-disabled', 'true');
      try {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        say(form.dataset.success || 'Thank you, it’s on its way.', true);
      } catch {
        say('That didn’t send. Please try again, or message me on Instagram.', false);
      } finally {
        btn?.removeAttribute('aria-disabled');
      }
    });
  });

  // --- Close the mobile menu after picking a link ---
  document.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => a.closest('details')?.removeAttribute('open')));

  // --- Smooth in-page jumps (respecting reduced motion) ---
  if (!reduce) document.documentElement.style.scrollBehavior = 'smooth';
})();
