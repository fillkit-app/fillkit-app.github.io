// Liquid glass interactions (shared by the pages and the extensions' own pages; identical copies).
// Light follows the pointer (--mx/--my), cards tilt slightly (--rx/--ry), clicks leave a glass ripple.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const LIGHT = '.btn, .tile, .step, .ticket, .app, .faq details, .form-row, .groups li, .panel, .group, .chip, .icon-btn, .cat, .card, .buy';
  const TILT = '.tile, .ticket, .app, .step, .buy';
  let raf = 0, last = null;
  document.addEventListener('pointermove', (e) => {
    last = e;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const el = last.target.closest?.(LIGHT);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (last.clientX - r.left) / r.width, y = (last.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (el.matches(TILT)) { el.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg'); }
    });
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const el = e.target.closest?.(TILT);
    if (el && !el.contains(e.relatedTarget)) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); }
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
})();
