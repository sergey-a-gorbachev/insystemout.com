/* InSystemOut UI: поведение компонентов без зависимостей. Подключать в конце страницы. */
(function () {
  'use strict';
  const on = (sel, type, fn) => document.addEventListener(type, (e) => { const el = e.target.closest && e.target.closest(sel); if (el) fn(el, e); });
  const emit = (el, name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
  const PLUS = 'M3 12h18M12 3v18', MINUS = 'M3 12h18', MENU = 'M3 6h18M3 12h18M3 18h12', CLOSE = 'M5 5l14 14M19 5L5 19';

  // Tab, SizePicker, Option: один выбранный в группе. Событие iso:change на кнопке.
  on('.iso-tab, .iso-size, .iso-option', 'click', (b) => {
    const group = b.closest('[role=group]') || b.parentElement;
    group.querySelectorAll('[aria-pressed]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    emit(b, 'iso:change', { index: [...group.querySelectorAll('[aria-pressed]')].indexOf(b) });
  });

  // Chip: можно выбрать несколько
  on('.iso-chip', 'click', (b) => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); emit(b, 'iso:change', {}); });

  // Accordion: тело лежит следом за заголовком внутри .iso-acc
  on('.iso-acc__btn', 'click', (b) => {
    const open = b.getAttribute('aria-expanded') !== 'true', body = b.closest('.iso-acc').querySelector('.iso-acc__body'), mark = b.querySelector('.iso-acc__mark path');
    b.setAttribute('aria-expanded', String(open));
    if (body) body.hidden = !open;
    if (mark) mark.setAttribute('d', open ? MINUS : PLUS);
  });

  // Меню на телефоне: nav.iso-menu лежит рядом с шапкой
  const menu = (b, open) => {
    const nav = b.closest('.iso-header').parentElement.querySelector('.iso-menu'), p = b.querySelector('path');
    b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (nav) nav.hidden = !open;
    if (p) p.setAttribute('d', open ? CLOSE : MENU);
  };
  on('.iso-burger', 'click', (b) => menu(b, b.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.iso-burger[aria-expanded=true]').forEach((b) => { menu(b, false); b.focus(); }); });

  // Gallery: стрелки, миниатюры, свайп, клавиши
  document.querySelectorAll('.iso-gallery').forEach((g) => {
    const track = g.querySelector('.iso-gallery__track'), thumbs = [...g.querySelectorAll('.iso-thumb')], nav = g.querySelectorAll('.iso-gallery__nav button'), out = g.querySelector('[aria-live]'), main = g.querySelector('.iso-gallery__main');
    const n = track.children.length; let i = 0, x = null, y = null;
    const go = (k) => { i = (k + n) % n; track.style.transform = 'translateX(' + -100 * i + '%)'; thumbs.forEach((t, m) => t.setAttribute('aria-pressed', String(m === i))); if (out) out.textContent = (i + 1) + ' / ' + n; };
    thumbs.forEach((t, m) => t.addEventListener('click', () => go(m)));
    if (nav.length === 2) { nav[0].addEventListener('click', () => go(i - 1)); nav[1].addEventListener('click', () => go(i + 1)); }
    main.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
    main.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    main.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x, v = e.changedTouches[0].clientY - y; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(v)) go(i + (d < 0 ? 1 : -1)); });
  });

  // Количество: событие iso:change с новым числом
  on('.iso-qty button', 'click', (b) => {
    const q = b.closest('.iso-qty'), out = q.querySelector('output'), [less, more] = q.querySelectorAll('button'), n = Math.max(1, Math.min(9, Number(out.textContent) + (b === more ? 1 : -1)));
    out.textContent = n; less.disabled = n < 2; more.disabled = n > 8; emit(q, 'iso:change', { value: n });
  });

  // Поле: ошибка уходит при первом вводе
  document.addEventListener('input', (e) => { const f = e.target.closest('.is-error'); if (!f) return; f.classList.remove('is-error'); e.target.removeAttribute('aria-invalid'); });

  // Окно: кнопка data-iso-open="#id" открывает .iso-shade, data-iso-close закрывает
  let from = null;
  const shut = () => { document.querySelectorAll('.iso-shade:not([hidden])').forEach((s) => { s.hidden = true; }); if (from) from.focus(); from = null; };
  on('[data-iso-open]', 'click', (b) => { const s = document.querySelector(b.dataset.isoOpen); if (!s) return; from = b; s.hidden = false; const f = s.querySelector('button, a, input, select, textarea'); if (f) f.focus(); });
  on('[data-iso-close]', 'click', shut);
  document.addEventListener('click', (e) => { if (e.target.classList && e.target.classList.contains('iso-shade')) shut(); });
  document.addEventListener('keydown', (e) => {
    const s = document.querySelector('.iso-shade:not([hidden])'); if (!s) return;
    if (e.key === 'Escape') return shut();
    if (e.key !== 'Tab') return;
    const f = [...s.querySelectorAll('button, a, input, select, textarea')], a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  // Фото в карточке каталога: левая половина показывает второе, правая третье
  document.querySelectorAll('.iso-product__shots').forEach((box) => {
    const img = [...box.querySelectorAll('img')], bar = [...box.querySelectorAll('.iso-product__bars span')]; let cur = 0, x = 0, touched = 0;
    if (img.length < 2) return;
    const show = (k) => { cur = k; img.forEach((m, j) => { m.style.opacity = j === k ? 1 : 0; }); bar.forEach((b, j) => b.classList.toggle('is-on', j === k)); };
    show(0);
    box.addEventListener('mousemove', (e) => { if (Date.now() - touched < 900) return; const r = box.getBoundingClientRect(); show(img.length < 3 ? 1 : e.clientX - r.left < r.width / 2 ? 1 : 2); });
    box.addEventListener('mouseleave', () => show(0));
    box.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; touched = Date.now(); }, { passive: true });
    box.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x; touched = Date.now(); if (Math.abs(d) > 28) { e.preventDefault(); show((cur + (d < 0 ? 1 : img.length - 1)) % img.length); } });
  });
})();
