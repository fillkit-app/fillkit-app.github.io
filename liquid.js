// Liquid glass interactions (shared by the pages and the extensions' own pages; identical copies).
// Cards get a light layer (<i class="lq">) whose rim highlight and inner glow follow the pointer; the variables are set
// on that empty layer, never on the card, so moving the mouse doesn't restyle the card's content. Cards tilt with an
// inline transform (compositor only). Clicks leave a glass ripple. Sections out of view pause their loops.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const CARDS = '.tile, .step, .ticket, .app, .faq details, .cmp, .panel, .form-row, .groups li, .g-body, .form-card, .buy, .card';
  const LIGHT = '.btn, .chip, .icon-btn, .cat';
  const TILT = '.tile, .ticket, .app, .step, .buy';
  const fine = matchMedia('(pointer: fine)').matches; // no tilt on touch screens
  let raf = 0, last = null, tilted = null;

  const layer = (card) => card.querySelector(':scope > .lq') || card.appendChild(Object.assign(document.createElement('i'), { className: 'lq', ariaHidden: 'true' }));
  const untilt = (el) => { el.style.transform = ''; };

  document.addEventListener('pointermove', (e) => {
    last = e;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const t = last.target;
      const card = t.closest?.(CARDS);
      const el = card || t.closest?.(LIGHT);
      const tiltEl = fine ? t.closest?.(TILT) : null;
      if (tilted && tilted !== tiltEl) { untilt(tilted); tilted = null; }
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (last.clientX - r.left) / r.width, y = (last.clientY - r.top) / r.height;
      const target = card ? layer(card) : el;
      target.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      target.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (tiltEl) {
        const q = tiltEl === el ? r : tiltEl.getBoundingClientRect();
        const tx = (last.clientX - q.left) / q.width, ty = (last.clientY - q.top) / q.height;
        tilted = tiltEl;
        tiltEl.style.transform = `perspective(1000px) rotateX(${((0.5 - ty) * 5).toFixed(2)}deg) rotateY(${((tx - 0.5) * 6).toFixed(2)}deg) translate3d(0, -5px, 0)`;
      }
    });
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const el = e.target.closest?.(TILT);
    if (el && !el.contains(e.relatedTarget)) { untilt(el); if (tilted === el) tilted = null; }
  }, { passive: true });

  // glass ripple: a drop spreading from where you clicked
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest?.('.btn, .icon-btn, .chip, .seg button, .switch');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const d = document.createElement('span');
    d.className = 'lq-ripple';
    const size = Math.max(r.width, r.height) * 2.2;
    d.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.overflow = 'hidden';
    el.appendChild(d);
    setTimeout(() => d.remove(), 700);
  }, { passive: true });

  // looping animations only run where you can see them
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((x) => x.target.classList.toggle('lq-off', !x.isIntersecting)), { rootMargin: '120px 0px' });
    const watch = () => document.querySelectorAll('body > header, body > section, body > main > section, body > footer, .hero, section[id]').forEach((s) => io.observe(s));
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', watch) : watch();
  }
})();
