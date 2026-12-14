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

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
}
