{
  const EMAIL = 'info@alpenunikat.de'; // TODO: echte Adresse eintragen

  /* Mobile Navigation */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
  }

  /* Einblenden beim Scrollen */
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    revealObserver.observe(el);
  });

  /* Produktfilter */
  const filters = document.querySelector('.filters');
  if (filters) {
    const items = [...document.querySelectorAll('.product[data-cat]')];
    const count = document.getElementById('product-count');
    filters.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-filter]');
      if (!btn) return;
      const f = btn.dataset.filter;
      filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      let shown = 0;
      items.forEach((it) => {
        const match = f === 'alle' || it.dataset.cat === f;
        it.hidden = !match;
        if (match) { shown++; it.classList.add('is-visible'); }
      });
      if (count) count.textContent = shown === 1 ? '1 Produkt' : shown + ' Produkte';
    });
  }

  /* Kontaktformular → vorbereitete E-Mail */
  const form = document.getElementById('contact-form');
  if (form) {
    const status = document.getElementById('form-status');
    const product = new URLSearchParams(location.search).get('produkt');
    if (product) form.elements.subject.value = product;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const invalid = [...form.elements].find((el) => el.willValidate && !el.checkValidity());
      if (invalid) {
        status.textContent = 'Bitte Name, gültige E-Mail und eine kurze Beschreibung angeben.';
        invalid.focus();
        return;
      }
      const d = new FormData(form);
      const subject = `Anfrage: ${d.get('subject') || 'Eigenes Projekt'}`;
      const body = `${d.get('message')}\n\n—\n${d.get('name')}\n${d.get('email')}`;
      const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Ihr E-Mail-Programm öffnet sich. Falls nicht, schreiben Sie an ';
      const a = document.createElement('a');
      a.href = href; a.textContent = EMAIL;
      status.append(a, '.');
      window.location.href = href;
    });
  }


  /* ==========================================================
     3D-Szenen: Scroll-Fortschritt → transform / opacity
     ========================================================== */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);

  const initWorld = (el) => {
    const stage = el.querySelector('.world__stage');
    const logo = el.querySelector('.world__logo');
    const raster = logo.querySelector('.world__logo-img');
    const laser = logo.querySelector('.world__laser');
    const beam = laser.querySelector('.lz-beam-s');
    const spark = laser.querySelector('.lz-spark-s');
    const introText = [...el.querySelectorAll('.world__intro > :not(.world__logo)')];
    const floor = el.querySelector('.world__floor');
    const glow = el.querySelector('.world__glow');
    const hud = el.querySelector('.world__hud');
    const bar = el.querySelector('.world__bar');
    const flash = el.querySelector('.world__flash');
    const things = [...el.querySelectorAll('[data-z]')].map((n) => ({
      n, z: +n.dataset.z, x: +(n.dataset.x || 0), y: +(n.dataset.y || 0), final: n.hasAttribute('data-final'),
    }));
    const D = 700;
    const T = Math.max(...things.map((t) => t.z)) * D;

    // Im Ruhezustand zeigt das Original-Logo (Pixelbild, 1:1). Beim Zoomen blendet
    // die Vektorfassung ein, damit es auch bei 25-facher Vergrößerung scharf bleibt.
    const vec = new Image();
    vec.className = 'world__logo-vec';
    vec.alt = '';
    vec.decoding = 'async';
    vec.width = vec.height = 2508;
    vec.src = logo.dataset.vector;
    raster.after(vec);

    // Die GPU skaliert die Logo-Ebenen beim Scrollen (flüssig). Nur in größeren
    // Stufen und sobald das Scrollen ruht, werden sie neu und damit scharf gerastert.
    let rasterScale = 1, scale = 1, idle = 0;
    const reraster = () => {
      rasterScale = scale;
      logo.classList.add('is-reraster');
      requestAnimationFrame(() => logo.classList.remove('is-reraster'));
    };
    const settle = () => { if (Math.abs(scale / rasterScale - 1) > 0.04) reraster(); };

    const set = (n, prop, v) => { if (n.style[prop] !== v) n.style[prop] = v; };

    return (p) => {
      const a = clamp(p / 0.24);              // Zoom durch das Logo
      const b = clamp((p - 0.18) / 0.82);     // Flug durch die Produktwelt
      const W = stage.clientWidth, H = stage.clientHeight;
      const inn = clamp((a - 0.55) / 0.45);

      scale = 1 + 24 * a ** 3;
      const fade = clamp(1 - (a - 0.7) / 0.3);
      const v = clamp((scale - 1.02) / 0.45);
      logo.style.transform = `scale(${scale})`;
      set(raster, 'opacity', String(v >= 1 ? 0 : fade));
      set(vec, 'opacity', String(fade * v));
      set(vec, 'visibility', v > 0 ? 'visible' : 'hidden');
      set(laser, 'opacity', String(fade));
      if (scale / rasterScale > 1.7 || rasterScale / scale > 1.7) reraster();
      clearTimeout(idle);
      idle = setTimeout(settle, 160);

      beam.style.transform = `scaleX(${1 + a * 1.8})`;
      spark.style.transform = `scale(${1 + a * 1.4}) rotate(${a * 135}deg)`;
      introText.forEach((n) => { n.style.opacity = clamp(1 - a * 4); });
      floor.style.opacity = glow.style.opacity = inn;
      flash.style.opacity = clamp(1 - Math.abs(a - 0.86) / 0.2) * 0.95;

      const dist = b * T;
      floor.style.transform = `rotateX(84deg) translateY(${(dist * 0.6) % 96 - 96}px)`;
      hud.style.opacity = clamp(b * 8) * clamp((0.97 - b) * 12);
      bar.style.transform = `scaleX(${b})`;
      for (const t of things) {
        const eff = -t.z * D + dist;
        let o = t.final
          ? clamp((eff + 1.1 * D) / (0.7 * D))
          : clamp((eff + 2.5 * D) / (0.8 * D)) * clamp(1 - (eff - 150) / 400);
        o *= inn;
        if (o < 0.02 && t.hidden) continue;   // unsichtbare Elemente nicht anfassen
        t.hidden = o < 0.02;
        const x = t.x * Math.min(W * 0.24, 360);
        const y = t.y * Math.min(H * 0.16, 110);
        t.n.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${eff}px)`;
        t.n.style.opacity = o;
        t.n.style.visibility = t.hidden ? 'hidden' : 'visible';
        t.n.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      }
    };
  };

  const initTools = (el) => {
    const prism = el.querySelector('.prism');
    const texts = [...el.querySelectorAll('.tools__text > li')];
    const steps = [...el.querySelectorAll('.tools__steps > li')];
    let current = -1;
    return (p) => {
      const n = texts.length;
      const raw = p * n;
      const k = Math.min(Math.floor(raw), n - 1);
      const s = k < n - 1 ? smooth(clamp((raw - k - 0.45) / 0.55)) : 0;
      const pos = k + s;
      const apo = prism.offsetWidth * 0.2887;
      const sway = Math.sin(p * Math.PI * n * 2) * 3;
      prism.style.transform = `translateZ(${-apo}px) rotateX(-8deg) rotateY(${-pos * 120 + sway}deg)`;
      const idx = Math.round(pos);
      if (idx !== current) {
        current = idx;
        texts.forEach((t, i) => t.classList.toggle('is-active', i === idx));
        steps.forEach((t, i) => t.classList.toggle('is-active', i === idx));
      }
    };
  };

  const sceneEls = [...document.querySelectorAll('[data-scene]')];
  if (sceneEls.length && document.documentElement.classList.contains('scene-3d')) {
    const header = document.querySelector('.site-header');
    const makers = { world: initWorld, tools: initTools };
    const scenes = sceneEls.map((el) => ({ el, update: makers[el.dataset.scene](el) }));
    const active = new Set();
    const sceneObserver = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const sc = scenes.find((s) => s.el === e.target);
        if (e.isIntersecting) active.add(sc); else active.delete(sc);
      }
      request();
    });
    let ticking = false;
    const frame = () => {
      ticking = false;
      const h = header ? header.offsetHeight : 0;
      for (const sc of active) {
        const r = sc.el.getBoundingClientRect();
        const total = sc.el.offsetHeight - (innerHeight - h);
        sc.update(clamp((h - r.top) / total));
      }
    };
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    scenes.forEach((sc) => { sc.update(0); sceneObserver.observe(sc.el); });
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
}
