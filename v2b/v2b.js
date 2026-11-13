// Доработанный вариант 2: шапка, смена пар на первом экране, появление при прокрутке, меню, поиск на главной, подсказки.
// На каждый кадр прокрутки скрипт ничего не двигает (правило сенсорных экранов): только наблюдатели и переключение классов.
(() => {
  'use strict';
  const doc = document.documentElement, body = document.body;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  if (!reduced.matches) doc.classList.add('motion');

  // шапка темнеет, когда страница прокручена; пары первого экрана не сменяются, пока экран закрыт следующими разделами
  const sentinel = (h, fn) => {
    const m = document.createElement('div');
    m.setAttribute('aria-hidden', 'true');
    m.style.cssText = `position:absolute;top:0;left:0;width:1px;height:${h};pointer-events:none`;
    body.prepend(m);
    new IntersectionObserver(([e]) => fn(e.isIntersecting)).observe(m);
  };
  const top = $('#site-top');
  sentinel('48px', on => top.classList.toggle('scrolled', !on));
  let heroShown = true;
  sentinel('90vh', on => { heroShown = on; });

  // первый экран: пары «ткань | мебель». Сами сменяются только на компьютере; на телефоне — по нажатию на номер.
  const slides = $$('.slide'), dots = $$('.pager button');
  let cur = 0, timer = 0;
  const go = i => {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('on', k === cur));
    dots.forEach((d, k) => d.setAttribute('aria-pressed', String(k === cur)));
  };
  const auto = () => {
    clearInterval(timer);
    if (reduced.matches || coarse.matches) return;
    timer = setInterval(() => { if (!document.hidden && heroShown && !$('dialog[open]')) go(cur + 1); }, 7000);
  };
  dots.forEach((d, k) => d.addEventListener('click', () => { go(k); auto(); }));
  coarse.addEventListener('change', auto);
  reduced.addEventListener('change', auto);
  auto();

  // появление при прокрутке — один раз
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-visible');
    io.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  const reveal = (sel, step = 0, cols = 1) => $$(sel).forEach((el, i) => {
    el.classList.add('reveal');
    if (step) el.style.setProperty('--d', ((i % cols) * step).toFixed(2) + 's');
    io.observe(el);
  });
  reveal('.cblock .big'); reveal('.cblock .cp'); reveal('.search-area'); reveal('.cblock .lns');
  reveal('.type', 0.07, innerWidth < 900 ? 2 : 4);
  reveal('.zph'); reveal('.ztx');
  reveal('.darkc .kick'); reveal('.darkc .big'); reveal('.trow', 0.07, 4);
  reveal('.pair-tx > *', 0.08, 3);
  const bandIo = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); bandIo.unobserve(e.target); }
  }), { threshold: 0.4 });
  $$('.band').forEach(b => bandIo.observe(b));

  // меню на телефоне
  const menu = $('#mobile-menu'), menuButton = $('#menu-button');
  const closeMenu = focus => { menu.hidden = true; menuButton.setAttribute('aria-expanded', 'false'); if (focus) menuButton.focus(); };
  menuButton.addEventListener('click', () => { menu.hidden = false; menuButton.setAttribute('aria-expanded', 'true'); $('.menu-close', menu).focus(); });
  $('.menu-close', menu).addEventListener('click', () => closeMenu(true));
  $$('a', menu).forEach(a => a.addEventListener('click', () => closeMenu(false)));

  // подсказка вместо страниц, которых в демо нет
  const toast = document.createElement('div');
  toast.className = 'demo-toast';
  toast.setAttribute('role', 'status');
  toast.hidden = true;
  toast.innerHTML = '<p></p><button type="button" aria-label="Закрыть подсказку">×</button>';
  body.append(toast);
  let toastTimer = 0;
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-say]');
    if (!a) return;
    e.preventDefault();
    $('p', toast).textContent = a.dataset.say;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 8000);
  });
  $('button', toast).addEventListener('click', () => { toast.hidden = true; });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || $('dialog[open]')) return;
    if (!menu.hidden) closeMenu(true);
    else if (!toast.hidden) toast.hidden = true;
  });

  // поиск на главной: до шести подсказок, остальное — в каталоге
  const input = $('#fabric-search'), results = $('#search-results'), message = $('#search-message');
  const plural = window.FFMCat.plural;
  function search() {
    const raw = input.value.trim();
    results.replaceChildren(); message.replaceChildren();
    results.hidden = !raw; message.hidden = true;
    if (!raw) return [];
    const hits = window.FFMCat.find(raw);
    for (const h of hits.slice(0, 6)) {
      const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
      a.href = '#collection'; a.dataset.collection = h.c.name;
      if (h.shade) a.dataset.shade = h.shade.label;
      b.textContent = h.c.name + (h.shade ? ' ' + h.shade.label : '');
      s.textContent = h.cat + (h.shade ? '' : ' · ' + plural(h.c.shades.length, 'оттенок', 'оттенка', 'оттенков'));
      a.append(b, s); li.append(a); results.append(li);
    }
    if (!hits.length) {
      results.hidden = true; message.hidden = false;
      message.textContent = '«' + raw + '» не нашли. Проверьте название и номер или выберите вид ткани ниже.';
    } else if (hits.length > 6) {
      message.hidden = false;
      const all = document.createElement('a');
      all.href = '#catalog';
      all.textContent = 'Показать все: ' + plural(hits.length, 'коллекция', 'коллекции', 'коллекций');
      all.addEventListener('click', e => { e.preventDefault(); window.FFMCat.open({ q: raw }, input); });
      message.append(all);
    }
    return hits;
  }
  input.addEventListener('input', search);
  $('#search-form').addEventListener('submit', e => {
    e.preventDefault();
    const hits = search();
    if (hits.length === 1) window.FFMSelection.open(hits[0].c.name, hits[0].shade?.label, input);
    else if (hits.length > 1) window.FFMCat.open({ q: input.value.trim() }, input);
  });

  $('.totop').addEventListener('click', () => scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' }));
})();
