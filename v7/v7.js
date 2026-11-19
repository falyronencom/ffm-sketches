// Сборный вариант (19.11.2026) на основе варианта 6: ленты каталога по видам ткани, поиск по названию и номеру,
// выбор цвета одним нажатием, шапка, появление при прокрутке, меню, подсказки — как в варианте 6.
// Новое: блок «выбор по цвету» — кресло из квадратов или диван из широких полос (ткани для них — chair-data.js).
// Данные каталога — общий shared/collections.js; карточку коллекции
// открывает общий shared/selection.js (data-collection). На каждый кадр прокрутки скрипт ничего не двигает.
(() => {
  'use strict';
  const data = window.FFM_COLLECTIONS;
  const doc = document.documentElement, body = document.body;
  const sharedBase = new URL('../shared/', document.baseURI);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const src = s => window.FFM_PHOTOS?.resolve(s, sharedBase) || new URL(s, sharedBase).href;
  const same = (a, b) => String(a).replace(/^0+/, '') === String(b).replace(/^0+/, '');
  const plural = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;
  const letters = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  const norm = s => [...s.toLowerCase()].map(c => letters[c] ?? c).join('').replace(/y/g, 'i').trim();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches) doc.classList.add('motion');

  const TYPES = ['Велюр', 'Шенилл', 'Премиум', 'Экокожа', 'Рогожка', 'Замша', 'Искусственный мех'];
  const NEW = ['Festa', 'Favorit FL', 'Comfort FL', 'Brabus', 'Lucky', 'Lagundi'];
  // В каталоге компании Tweed стоит в двух разделах — отсюда 54 коллекции и 861 оттенок.
  const ALSO = { Tweed: ['Замша'] };
  // Фото с впечатанной плашкой «новинка» в правом верхнем углу: показываем левую часть кадра.
  const STICKER = new Set(['Bellagio', 'Como', 'Grizzly', 'Urban']);
  const entries = data.flatMap(c => [c.cat, ...(ALSO[c.name] || [])].map(cat => ({ c, cat })));

  const COLORS = [['white', 'Белые и молочные', '#ece7dc'], ['beige', 'Бежевые', '#cbb698'], ['grey', 'Серые', '#8d8c88'], ['brown', 'Коричневые', '#6d4a35'],
    ['black', 'Чёрные', '#0c0c0c'], ['blue', 'Синие и голубые', '#2f5f8a'], ['green', 'Зелёные', '#3f6d55'], ['yellow', 'Жёлтые и оранжевые', '#d8a23c'],
    ['red', 'Красные и розовые', '#a93449'], ['violet', 'Фиолетовые', '#7b5d90']];
  function family([L, a, b]) {
    const C = Math.hypot(a, b), h = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
    if (L < 20 && C < 10) return 'black';
    if (C < 8) return L >= 82 ? 'white' : L < 24 ? 'black' : 'grey';
    if (L >= 86 && C < 13) return 'white';
    if (h >= 105 && h < 200) return 'green';
    if (h >= 200 && h < 292) return 'blue';
    if (h >= 292 && h < 335) return 'violet';
    if (h >= 335 || h < 28) return 'red';
    if (C >= 30 && L >= 42) return 'yellow';
    return L >= 60 ? 'beige' : 'brown';
  }
  function rgb([L, a, b]) {
    let y = (L + 16) / 116, x = a / 500 + y, z = y - b / 200;
    const f = t => t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787;
    x = 0.95047 * f(x); y = f(y); z = 1.08883 * f(z);
    const lin = [x * 3.2406 + y * -1.5372 + z * -0.4986, x * -0.9689 + y * 1.8758 + z * 0.0415, x * 0.0557 + y * -0.204 + z * 1.057];
    return 'rgb(' + lin.map(v => Math.round(255 * Math.min(1, Math.max(0, v > 0.0031308 ? 1.055 * v ** (1 / 2.4) - 0.055 : 12.92 * v)))).join(',') + ')';
  }
  for (const c of data) for (const s of c.shades) { s.fam = family(s.lab); s.rgb = rgb(s.lab); }

  // каталог: ленты
  const state = { q: '', color: 'all' };
  const rails = $('#rails'), input = $('#find-q'), chips = $('#chips'), stateLine = $('#find-state');
  const ARROW = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const groups = [{ title: 'Новинки', list: NEW.map(n => entries.find(e => e.c.name === n)) }, ...TYPES.map(t => ({ title: t, list: entries.filter(e => e.cat === t) }))];
  rails.innerHTML = groups.map((g, i) => `<section class="rail" id="rail-${i}" aria-labelledby="rail-t-${i}">
    <div class="rail-h"><span class="rail-i">${String(i + 1).padStart(2, '0')}</span><h3 id="rail-t-${i}">${esc(g.title)}</h3><span class="rail-n"></span>
      <span class="rail-a"><button type="button" data-dir="-1" aria-label="Листать назад: ${esc(g.title)}">${ARROW('M19 12H5M11 6l-6 6 6 6')}</button><button type="button" data-dir="1" aria-label="Листать вперёд: ${esc(g.title)}">${ARROW('M5 12h14M13 6l6 6-6 6')}</button></span></div>
    <div class="rail-s" tabindex="-1"></div></section>`).join('') + '<p class="cat-empty" id="cat-empty" hidden></p>';
  chips.innerHTML = COLORS.map(([k, t, c]) => `<button type="button" class="chip" style="--c:${c}" data-color="${k}" aria-pressed="false" aria-label="${t}" title="${t}"></button>`).join('');

  function match(e) {
    const [, text, num] = state.q.trim().match(/^(.*?)\s*(\d+)?$/);
    const q = norm(text);
    if (q && !norm(e.c.name + ' ' + e.cat).includes(q)) return null;
    let shades = e.c.shades;
    if (num) shades = shades.filter(s => same(s.label, num));
    if (state.color !== 'all') shades = shades.filter(s => s.fam === state.color);
    if (!shades.length) return null;
    return { ...e, shades, shade: num || state.color !== 'all' ? shades[0] : null };
  }
  const card = h => {
    const c = h.c, s = h.shade;
    return `<button type="button" class="card" data-collection="${esc(c.name)}"${s ? ` data-shade="${esc(s.label)}"` : ''}>
      <img src="${src(s ? s.draped || s.flat : c.photo || c.shades[0].flat)}" alt="${esc(c.name + ' — ' + h.cat.toLowerCase())}" loading="lazy"${!s && STICKER.has(c.name) ? ' style="object-position:left center"' : ''}>
      <span class="card-t"><b>${esc(c.name + (s ? ' ' + s.label : ''))}</b><span>${plural(h.shades.length, 'оттенок', 'оттенка', 'оттенков')}${state.color !== 'all' ? ' этого цвета' : ''}</span>
      <span class="card-d" aria-hidden="true">${h.shades.slice(0, 7).map(d => `<i style="background:${d.rgb}"></i>`).join('')}</span></span></button>`;
  };
  function render() {
    const filtered = state.color !== 'all' || state.q.trim();
    const seen = new Set();
    let shades = 0;
    groups.forEach((g, i) => {
      const hits = (filtered && i === 0 ? [] : g.list).map(match).filter(Boolean);
      const rail = $('#rail-' + i);
      rail.hidden = !hits.length;
      if (!hits.length) return;
      $('.rail-s', rail).innerHTML = hits.map(card).join('');
      $('.rail-s', rail).scrollLeft = 0;
      $('.rail-n', rail).textContent = plural(hits.length, 'коллекция', 'коллекции', 'коллекций') + ' · ' + plural(hits.reduce((n, h) => n + h.shades.length, 0), 'оттенок', 'оттенка', 'оттенков');
      if (i) hits.forEach(h => { seen.add(h.c.name + '|' + h.cat); shades += h.shades.length; });
    });
    const empty = $('#cat-empty');
    empty.hidden = !filtered || seen.size > 0;
    if (!empty.hidden) empty.textContent = (state.q.trim() ? '«' + state.q.trim() + '» не нашли. ' : 'Таких тканей нет. ') + 'Проверьте название и номер или выберите другой цвет.';
    const color = COLORS.find(([k]) => k === state.color);
    stateLine.innerHTML = filtered && seen.size
      ? esc((color ? color[1] + ': ' : 'Нашли: ') + plural(shades, 'оттенок', 'оттенка', 'оттенков') + ' в ' + plural(seen.size, 'коллекции', 'коллекциях', 'коллекциях')) + '<button type="button" id="find-reset">Сбросить</button>'
      : filtered ? '<button type="button" id="find-reset">Сбросить</button>' : '';
    $('#find-reset')?.addEventListener('click', () => { state.q = ''; state.color = 'all'; input.value = ''; sync(); input.focus(); });
  }
  function sync() {
    $$('.chip', chips).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color === state.color)));
    render();
  }
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state.color = state.color === b.dataset.color ? 'all' : b.dataset.color;
    sync();
  });
  input.addEventListener('input', () => { state.q = input.value; render(); });
  $('#find-form').addEventListener('submit', e => {
    e.preventDefault();
    const hits = $$('.rail:not([hidden]) .card', rails);
    if (hits.length === 1) hits[0].click();
    else if (hits.length) hits[0].focus();
  });
  rails.addEventListener('click', e => {
    const b = e.target.closest('.rail-a button');
    if (!b) return;
    const s = $('.rail-s', b.closest('.rail'));
    s.scrollBy({ left: +b.dataset.dir * s.clientWidth * 0.8, behavior: reduced.matches ? 'instant' : 'smooth' });
  });
  render();

  // выбор по цвету: кресло из квадратов (вид «a») или диван из широких полос (вид «b»)
  const CH = window.FFM_CHAIR, KIND_KEY = 'ffm-v7-chair';
  const byName = new Map(data.map(c => [c.name, c]));
  const fig = $('#chair-fig'), colorList = $('#chair-colors'), kindBox = $('#chair-kind'), nameLine = $('#chair-name'), allLink = $('#chair-all');
  const canHover = matchMedia('(hover:hover)').matches;
  let savedKind = null;
  try { savedKind = localStorage.getItem(KIND_KEY); } catch { /* нет доступа к памяти браузера */ }
  const askedKind = new URLSearchParams(location.search).get('kreslo');
  const chair = { color: 'beige', kind: ['a', 'b'].includes(askedKind) ? askedKind : savedKind === 'b' ? 'b' : 'a' };
  // столько оттенков этого цвета покажет каталог (Tweed стоит в двух разделах)
  const countBy = k => entries.reduce((n, e) => n + e.c.shades.filter(s => s.fam === k).length, 0);
  const ARROW_DOWN = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
  colorList.innerHTML = COLORS.filter(([k]) => CH.colors[k]).map(([k, t, c]) =>
    `<button type="button" class="cl-b" data-c="${k}" style="--c:${c}" aria-pressed="false"><i></i><span>${esc(t)}</span><em>${countBy(k)}</em></button>`).join('');
  function renderChair() {
    const squares = chair.kind === 'a', sh = CH.colors[chair.color][squares ? 'sq' : 'st'];
    if (squares) {
      const n = CH.cells.length;   // клетки уже стоят в порядке «от светлого к тёмному»; кусок фото берём из середины
      fig.innerHTML = '<div class="chair" role="group" aria-label="Кресло из образцов ткани">' + CH.cells.map(([x, y], i) => {
        const s = sh[Math.min(sh.length - 1, Math.floor(i * sh.length / n))];
        const px = (36 + ((x * 37 + y * 61) % 97) / 97 * 28).toFixed(1), py = (36 + ((x * 53 + y * 29) % 89) / 89 * 28).toFixed(1);
        return `<button type="button" class="cq" tabindex="-1" data-collection="${esc(s[0])}" data-shade="${esc(s[1])}" aria-label="${esc(s[0] + ' ' + s[1])}" style="left:${x * 5}%;top:${(y * 6.25).toFixed(2)}%;--dl:${((13 - y) * 0.035 + x * 0.004).toFixed(3)}s;background-image:url('${src(s[2])}');background-position:${px}% ${py}%"></button>`;
      }).join('') + '<i class="leg l"></i><i class="leg r"></i></div>';
    } else {
      const last = sh.length - 1;   // крайние полосы — подлокотники
      fig.innerHTML = '<div class="sofa" role="group" aria-label="Диван из образцов ткани">' + sh.map((s, i) =>
        `<button type="button" class="sf${i === 0 || i === last ? ' arm' : ''}" data-collection="${esc(s[0])}" data-shade="${esc(s[1])}" aria-label="${esc(s[0] + ' ' + s[1])}" style="--dl:${(i * 0.06).toFixed(2)}s"><img src="${src(s[2])}" alt="" draggable="false"><span class="sf-n"><b>${esc(s[0])}</b><em>${esc(s[1])}</em></span></button>`).join('')
        + '<i class="leg l"></i><i class="leg r"></i></div>';
    }
    const [, title] = COLORS.find(([k]) => k === chair.color);
    $('#chair-h').textContent = (squares ? 'Кресло из ' : 'Диван из ') + plural(sh.length, 'оттенка', 'оттенков', 'оттенков');
    $('#chair-lead').textContent = squares
      ? 'Каждый квадрат — настоящая ткань из каталога. Выберите цвет, и кресло соберётся заново.'
      : 'Каждая полоса — настоящая ткань из каталога. Выберите цвет, и диван соберётся заново.';
    allLink.innerHTML = esc('Все ' + title.toLowerCase() + ': ' + plural(countBy(chair.color), 'оттенок', 'оттенка', 'оттенков')) + ARROW_DOWN;
    $$('.cl-b', colorList).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === chair.color)));
    $$('button', kindBox).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === chair.kind)));
    hint();
  }
  const hint = () => {
    const what = chair.kind === 'a' ? 'квадрат' : 'полосу';
    nameLine.textContent = canHover ? `Наведите на ${what}, чтобы увидеть название. Нажмите, чтобы открыть ткань.` : `Нажмите на ${what}, чтобы открыть ткань.`;
  };
  colorList.addEventListener('click', e => {
    const b = e.target.closest('.cl-b');
    if (!b || b.dataset.c === chair.color) return;
    chair.color = b.dataset.c;
    fig.classList.remove('pre');   // цвет уже выбирают — кресло должно быть видно, даже если браузер не сообщил о прокрутке
    renderChair();
  });
  kindBox.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.dataset.kind === chair.kind) return;
    chair.kind = b.dataset.kind;
    try { localStorage.setItem(KIND_KEY, chair.kind); } catch { /* в закрытом режиме браузера выбор не запоминается */ }
    fig.classList.remove('pre');
    renderChair();
  });
  fig.addEventListener('pointerover', e => {
    const b = e.target.closest('[data-collection]');
    if (b) nameLine.textContent = b.dataset.collection + ' ' + b.dataset.shade + ' · ' + byName.get(b.dataset.collection).cat.toLowerCase();
  });
  fig.addEventListener('pointerleave', hint);
  allLink.addEventListener('click', () => {   // каталог ниже открывается уже с этим цветом
    state.q = ''; input.value = ''; state.color = chair.color;
    sync();
  });
  // кресло собирается, когда до него долистали: до этого клетки скрыты
  fig.classList.add('pre');
  new IntersectionObserver((list, o) => list.forEach(e => {
    if (!e.isIntersecting) return;
    fig.classList.remove('pre');
    o.disconnect();
  }), { threshold: 0.25 }).observe(fig);
  renderChair();

  document.addEventListener('click', e => {
    if (!e.target.closest('[data-focus-search]')) return;
    setTimeout(() => input.focus({ preventScroll: true }), reduced.matches ? 0 : 700);
  });

  // шапка темнеет после прокрутки; «занавес» поднимается при загрузке
  const mark = document.createElement('div');
  mark.setAttribute('aria-hidden', 'true');
  mark.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:48px;pointer-events:none';
  body.prepend(mark);
  new IntersectionObserver(([e]) => $('#site-top').classList.toggle('scrolled', !e.isIntersecting)).observe(mark);
  $$('.sl').forEach((s, i) => s.style.setProperty('--dl', (0.15 + i * 0.07).toFixed(2) + 's'));
  requestAnimationFrame(() => requestAnimationFrame(() => $('#curtain').classList.add('in')));

  // появление при прокрутке — один раз
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  const reveal = (sel, step = 0, cols = 1) => $$(sel).forEach((el, i) => {
    el.classList.add('rv');
    if (step) el.style.setProperty('--d', ((i % cols) * step).toFixed(2) + 's');
    io.observe(el);
  });
  reveal('.cat-head > *', 0.1, 2); reveal('.rail-h'); reveal('.sec-h');
  reveal('.room', 0.08, 4); reveal('.colour-tx > *', 0.07, 5); reveal('.tasks-ph'); reveal('.tasks-tx > *', 0.07, 4); reveal('.deal-c > *', 0.07, 4);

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
})();
