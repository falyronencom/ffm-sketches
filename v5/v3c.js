// Вариант 3, третий заход — «От цвета к ткани»: фигуры из ткани.
// Первый экран — доска из девяти крупных фигур, по одной на цвет. Ниже — комната выбранного цвета:
// цвет → фактура → оттенок. Границы цветов и порядок оттенков — cloth-data.js (собирает tools/sketches/cloth_v3b.py);
// данные — общий shared/collections.js; карточку коллекции открывает общий shared/selection.js
// (data-collection, data-shade). На каждый кадр прокрутки скрипт ничего не двигает.
(() => {
  'use strict';
  const data = window.FFM_COLLECTIONS, CL = window.V3B_CLOTH;
  const doc = document.documentElement, body = document.body;
  const sharedBase = new URL('../shared/', document.baseURI);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const src = s => window.FFM_PHOTOS?.resolve(s, sharedBase) || new URL(s, sharedBase).href;
  const same = (a, b) => String(a).replace(/^0+/, '') === String(b).replace(/^0+/, '');
  const plural = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;
  const shadesWord = n => plural(n, 'оттенок', 'оттенка', 'оттенков');
  const letters = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  const norm = s => [...s.toLowerCase()].map(c => letters[c] ?? c).join('').replace(/y/g, 'i').trim();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches) doc.classList.add('motion');
  const dE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

  const TYPES = ['Велюр', 'Шенилл', 'Премиум', 'Экокожа', 'Рогожка', 'Замша', 'Искусственный мех'];
  const ALSO = { Tweed: ['Замша'] }; // в каталоге компании Tweed стоит в двух разделах
  // цвет страницы для каждого семейства и короткое имя для крупного заголовка
  const LOOK = {
    white: ['#e9e5db', 'Белые', 'и молочные'], beige: ['#cdb99b', 'Бежевые', ''], brown: ['#6e4d38', 'Коричневые', ''],
    red: ['#a23a4e', 'Красные', 'и сиреневые'], yellow: ['#d6a23a', 'Жёлтые', 'и оранжевые'], green: ['#3f6f5a', 'Зелёные', ''],
    blue: ['#2f5f8a', 'Синие', 'и голубые'], grey: ['#8f8e8a', 'Серые', ''], black: ['#1b1a19', 'Чёрные', ''],
  };
  const threads = CL.order.map(([ci, si, ti], i) => ({ i, c: data[ci], s: data[ci].shades[si], cat: TYPES[ti] }));
  const fams = CL.families.map((f, k) => {
    const list = threads.slice(f.start, f.start + f.count);
    list.forEach(t => { t.fam = k; });
    const centre = [0, 1, 2].map(j => list.reduce((n, t) => n + t.s.lab[j], 0) / list.length);
    return { ...f, k, list, centre, color: LOOK[f.key][0], big: LOOK[f.key][1], tail: LOOK[f.key][2] };
  });
  const state = { fam: fams.findIndex(f => f.key === 'green'), type: 'all', shown: 0 };
  const batch = () => matchMedia('(min-width:1000px)').matches ? 24 : matchMedia('(min-width:600px)').matches ? 20 : 12;

  // Доска: девять фигур, по одной на цвет. Раскладка — строки букв, буква = цвет.
  // На компьютере доска 12 × 3 клетки, на телефоне 6 × 6; каждая фигура — четыре клетки.
  const LETTER = { white: 'w', beige: 'e', brown: 'n', red: 'r', yellow: 'y', green: 'g', blue: 'b', grey: 's', black: 'k' };
  const BOARDS = {
    wide: ['weeerrrggssk', 'wennyrggsskk', 'wwnnyyybbbbk'],
    tall: ['weeeyy', 'wennyy', 'wwrnng', 'brrrgg', 'bsssgk', 'bbskkk'],
  };
  const board = $('#board'), room = $('#room'), mini = $('#mini'), miniSvg = $('#mini-svg');
  const wideMq = matchMedia('(min-width:1000px)');
  // клетки фигуры → её рамка, углы контура по часовой стрелке и место для ярлыка
  function shape(rows, ch) {
    const cells = [];
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === ch) cells.push([x, y]); }));
    const has = (x, y) => rows[y]?.[x] === ch;
    const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
    const next = new Map();
    for (const [x, y] of cells) {
      if (!has(x, y - 1)) next.set(`${x},${y}`, [x + 1, y]);
      if (!has(x + 1, y)) next.set(`${x + 1},${y}`, [x + 1, y + 1]);
      if (!has(x, y + 1)) next.set(`${x + 1},${y + 1}`, [x, y + 1]);
      if (!has(x - 1, y)) next.set(`${x},${y + 1}`, [x, y]);
    }
    const edges = [];
    let p = cells[0];
    do {
      const q = next.get(p.join());
      edges.push({ p, d: [Math.sign(q[0] - p[0]), Math.sign(q[1] - p[1])] });
      p = q;
    } while (p.join() !== cells[0].join());
    // каждый угол сдвигается внутрь фигуры на половину зазора — по нормалям двух рёбер, что в нём сходятся
    const corners = edges.map((e, i) => {
      const a = edges[(i - 1 + edges.length) % edges.length].d;
      return a[0] === e.d[0] && a[1] === e.d[1] ? null : { x: e.p[0], y: e.p[1], ox: (-a[1] - e.d[1]) / 2, oy: (a[0] + e.d[0]) / 2 };
    }).filter(Boolean);
    // ярлык встаёт в начало самого длинного ряда клеток
    let run = { n: 0 };
    for (const [x, y] of cells) {
      if (has(x - 1, y)) continue;
      let n = 1;
      while (has(x + n, y)) n++;
      if (n > run.n) run = { n, x, y };
    }
    return { x0, y0, w, h, corners, run };
  }
  function renderBoard() {
    const rows = BOARDS[wideMq.matches ? 'wide' : 'tall'], cols = rows[0].length, R = rows.length;
    const shapes = fams.map(f => shape(rows, LETTER[f.key]));
    // фигуры падают по очереди: сначала те, что лежат ниже
    const order = shapes.map((s, k) => k).sort((a, b) => (shapes[b].y0 + shapes[b].h) - (shapes[a].y0 + shapes[a].h) || shapes[a].x0 - shapes[b].x0);
    const pc = v => (v * 100).toFixed(3) + '%';
    board.style.setProperty('--cols', cols);
    board.style.setProperty('--rows', R);
    board.innerHTML = fams.map((f, k) => {
      const s = shapes[k];
      const poly = s.corners.map(c => `calc(${pc((c.x - s.x0) / s.w)} + var(--g) * ${c.ox}) calc(${pc((c.y - s.y0) / s.h)} + var(--g) * ${c.oy})`).join(',');
      return `<button type="button" class="pc" data-fam="${k}" aria-pressed="false" aria-label="${esc(f.title + ': ' + shadesWord(f.count))}" style="left:${pc(s.x0 / cols)};top:${pc(s.y0 / R)};width:${pc(s.w / cols)};height:${pc(s.h / R)};--dl:${(order.indexOf(k) * 0.11).toFixed(2)}s">`
        + `<span class="pc-f" style="clip-path:polygon(${poly});background-color:${f.color};background-image:url(assets/piece/${f.key}.webp)"></span>`
        + `<span class="pc-t" style="left:${pc((s.run.x - s.x0) / s.w)};top:${pc((s.run.y - s.y0) / s.h)}"><b>${esc(f.big)}</b><em>${f.count}</em></span></button>`;
    }).join('');
    // маленькая копия доски в комнате цвета: видно, какой цвет открыт
    miniSvg.setAttribute('viewBox', `-0.1 -0.1 ${cols + 0.2} ${R + 0.2}`);
    miniSvg.style.setProperty('--mc', cols);
    miniSvg.style.setProperty('--mr', R);
    miniSvg.innerHTML = fams.map((f, k) => `<path data-fam="${k}" fill="${f.color}" d="M${shapes[k].corners.map(c => c.x + ' ' + c.y).join('L')}Z"/>`).join('');
    markBoard();
  }
  function markBoard() {
    $$('.pc', board).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.fam === state.fam)));
    $$('path', miniSvg).forEach(p => p.classList.toggle('on', +p.dataset.fam === state.fam));
  }
  board.addEventListener('click', e => {
    const b = e.target.closest('.pc');
    if (b) select(+b.dataset.fam, { scroll: true });
  });
  mini.addEventListener('click', () => board.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'center' }));
  wideMq.addEventListener('change', renderBoard);

  // Варианты фона. Переключатель «Фон» нужен только для выбора оформления, на сайте его не будет.
  // «В тон ткани»: страница целиком в цвете фигуры под курсором, а без курсора — в выбранном цвете.
  const BGS = [['paper', 'Бумага', '#f5f3ef'], ['linen', 'Лён', '#e6dfd1'], ['dark', 'Вечер', '#171614'],
    ['tone', 'В тон ткани', 'linear-gradient(135deg,#3f6f5a 0 34%,#2f5f8a 34% 67%,#a23a4e 67%)']];
  const lum = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  let bg = 'paper', toneFam = state.fam;
  function paint() {
    const f = fams[toneFam], darkText = lum(f.color) > 0.22; // на светлой ткани текст тёмный, на тёмной — белый
    body.style.setProperty('--tone', f.color);
    body.style.setProperty('--tone-ink', darkText ? '#181715' : '#fff');
    body.dataset.ink = bg === 'dark' || (bg === 'tone' && !darkText) ? 'light' : 'dark';
  }
  const bgSw = document.createElement('div');
  bgSw.className = 'bg-sw';
  bgSw.setAttribute('role', 'group');
  bgSw.setAttribute('aria-label', 'Фон страницы — для выбора оформления');
  bgSw.innerHTML = '<span>Фон</span>' + BGS.map(([k, name, c]) => `<button type="button" data-bg="${k}" aria-pressed="false" aria-label="${name}" title="${name}" style="--sw:${c}"></button>`).join('') + '<em></em>';
  body.append(bgSw);
  function setBg(k) {
    bg = BGS.some(b => b[0] === k) ? k : 'paper';
    body.dataset.bg = bg;
    $$('button', bgSw).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bg === bg)));
    $('em', bgSw).textContent = BGS.find(b => b[0] === bg)[1];
    paint();
    try { localStorage.setItem('ffm-v3c-bg', bg); } catch { /* в закрытом режиме браузера выбор не запоминается */ }
  }
  bgSw.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) setBg(b.dataset.bg);
  });
  board.addEventListener('pointerover', e => {
    const b = e.target.closest('.pc');
    if (b && e.pointerType === 'mouse') { toneFam = +b.dataset.fam; paint(); }
  });
  board.addEventListener('pointerleave', () => { toneFam = state.fam; paint(); });
  let savedBg = null;
  try { savedBg = localStorage.getItem('ffm-v3c-bg'); } catch { /* нет доступа к памяти браузера */ }
  setBg(new URLSearchParams(location.search).get('fon') || savedBg || 'tone'); // первым показываем «В тон ткани»
  $$('.room-nav button').forEach(b => b.addEventListener('click', () => select(state.fam + +b.dataset.step)));

  // комната цвета
  const nameEl = $('#room-name'), countEl = $('#room-count'), face = $('#face'), faceImg = $('#face-img'), faceC = $('#face-c');
  const texRow = $('#tex-row'), chart = $('#chart'), more = $('#more'), chartState = $('#chart-state');
  const replay = el => { el.classList.remove('sw-in'); void el.offsetWidth; el.classList.add('sw-in'); };

  function select(k, opts = {}) {
    state.fam = (k + fams.length) % fams.length;
    const f = fams[state.fam];
    state.type = opts.type && f.list.some(t => t.cat === opts.type) ? opts.type : 'all';
    state.shown = batch();
    body.style.setProperty('--c', f.color);
    toneFam = state.fam;
    paint();
    markBoard();
    renderRoom();
    if (opts.scroll) room.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
  }

  function renderRoom() {
    const f = fams[state.fam];
    nameEl.innerHTML = esc(f.big) + (f.tail ? `<small>${esc(f.tail)}</small>` : '');
    countEl.textContent = `${shadesWord(f.count)} в ${plural(f.collections, 'коллекции', 'коллекциях', 'коллекциях')}`;
    $('#room-prev b').textContent = fams[(f.k - 1 + fams.length) % fams.length].title;
    $('#room-next b').textContent = fams[(f.k + 1) % fams.length].title;
    const col = data.find(c => c.name === f.face.collection), label = f.face.collection + (f.face.shade ? ' ' + f.face.shade : '');
    faceImg.src = f.face.src;
    faceImg.alt = `${label} — ${col.cat.toLowerCase()} крупным планом`;
    face.dataset.collection = f.face.collection;
    if (f.face.shade) face.dataset.shade = f.face.shade; else delete face.dataset.shade;
    faceC.innerHTML = `<b>${esc(label)}</b><em>${esc(col.cat.toLowerCase())}</em><span aria-hidden="true">→</span>`;
    // один цвет в разных тканях: у каждого вида ткани — оттенок, самый близкий к середине цвета
    const tiles = TYPES.map(type => {
      const list = f.list.filter(t => t.cat === type);
      if (!list.length) return '';
      const draped = list.filter(t => t.s.draped), pool = draped.length ? draped : list;
      const rep = pool.reduce((a, b) => dE(b.s.lab, f.centre) < dE(a.s.lab, f.centre) ? b : a);
      return `<button type="button" class="tex" data-type="${esc(type)}" aria-pressed="false"><img src="${src(rep.s.draped || rep.s.flat)}" alt="${esc(type + ': ' + rep.c.name + ' ' + rep.s.label)}" loading="lazy" decoding="async"><span><b>${esc(type === 'Искусственный мех' ? 'Мех' : type)}</b><em>${list.length}</em></span></button>`;
    });
    texRow.innerHTML = `<button type="button" class="tex all" data-type="all" aria-pressed="false"><span><b>Все фактуры</b><em>${f.count}</em></span></button>` + tiles.join('');
    $$('.tex', texRow).forEach((b, j) => b.style.setProperty('--d', (0.12 + j * 0.05).toFixed(2) + 's'));
    texRow.scrollLeft = 0;
    renderChart(true);
    replay(room);
  }

  function renderChart(animate) {
    const f = fams[state.fam];
    $$('.tex', texRow).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === state.type)));
    let list = state.type === 'all' ? f.list.slice() : f.list.filter(t => t.cat === state.type);
    const total = list.length;
    // Tweed стоит в двух разделах каталога: в общем списке — одна карточка с двумя подписями, а не две одинаковые
    const first = new Map();
    list = list.filter(t => {
      const key = t.c.name + '|' + t.s.label, kept = first.get(key);
      if (kept) { kept.cats.push(t.cat); return false; }
      t.cats = [t.cat];
      first.set(key, t);
      return true;
    });
    const vis = list.slice(0, state.shown);
    chart.innerHTML = vis.map((t, j) => `<button type="button" class="sw" data-collection="${esc(t.c.name)}" data-shade="${esc(t.s.label)}" style="--d:${(Math.min(j, 23) * 0.022).toFixed(3)}s"><span class="sw-ph"><img src="${src(t.s.flat)}" alt="" loading="lazy" decoding="async"></span><b>${esc(t.c.name + ' ' + t.s.label)}</b><em>${esc(t.cats.join(' · ').toLowerCase())}</em></button>`).join('');
    const rest = list.length - vis.length;
    more.hidden = rest <= 0;
    more.textContent = 'Показать ещё ' + Math.min(rest, batch() * 2);
    chartState.textContent = shadesWord(total) + (state.type !== 'all' ? ' · ' + state.type.toLowerCase() : '')
      + ' · от светлых к тёмным';
    if (animate) replay(chart); else chart.classList.remove('sw-in');
  }
  texRow.addEventListener('click', e => {
    const b = e.target.closest('.tex');
    if (!b) return;
    state.type = b.dataset.type;
    state.shown = batch();
    renderChart(true);
  });
  more.addEventListener('click', () => { state.shown += batch() * 2; renderChart(false); });
  // подвал: «Велюр», «Шенилл»… — открыть комнату с этой фактурой (если в текущем цвете её нет — цвет, где её больше всего)
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-go-type]');
    if (!a) return;
    e.preventDefault();
    const type = a.dataset.goType, has = f => f.list.filter(t => t.cat === type).length;
    const f = has(fams[state.fam]) ? fams[state.fam] : fams.reduce((x, y) => has(y) > has(x) ? y : x);
    select(f.k, { type, scroll: true });
  });
  renderBoard();
  select(state.fam);
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('in')));

  // поиск по названию и номеру
  const entries = data.flatMap(c => [c.cat, ...(ALSO[c.name] || [])].map(cat => ({ c, cat })));
  const input = $('#know-q'), results = $('#know-r'), message = $('#know-m');
  function find(raw) {
    const [, text, num] = raw.trim().match(/^(.*?)\s*(\d+)?$/);
    const q = norm(text), out = [];
    for (const e of entries) {
      if (q && !norm(e.c.name + ' ' + e.cat).includes(q)) continue;
      const shade = num ? e.c.shades.find(s => same(s.label, num)) : null;
      if (num && !shade) continue;
      out.push({ ...e, shade });
    }
    return out;
  }
  function search() {
    const raw = input.value.trim();
    results.hidden = message.hidden = true;
    if (!raw) return [];
    const hits = find(raw);
    if (!hits.length) {
      message.textContent = `«${raw}» не нашли. Проверьте название и номер.`;
      message.hidden = false;
      return hits;
    }
    results.innerHTML = hits.slice(0, 6).map(h => `<li><a href="#collection" data-collection="${esc(h.c.name)}"${h.shade ? ` data-shade="${esc(h.shade.label)}"` : ''}><b>${esc(h.c.name + (h.shade ? ' ' + h.shade.label : ''))}</b><span>${esc(h.cat.toLowerCase())} · ${shadesWord(h.c.shades.length)}</span></a></li>`).join('');
    results.hidden = false;
    if (hits.length > 6) { message.textContent = `Ещё ${hits.length - 6}. Уточните название.`; message.hidden = false; }
    return hits;
  }
  input.addEventListener('input', search);
  input.addEventListener('focus', search);
  $('#know-form').addEventListener('submit', e => {
    e.preventDefault();
    if (search().length) $('a', results).click();
  });
  results.addEventListener('click', () => { results.hidden = message.hidden = true; });
  document.addEventListener('click', e => {
    if (!e.target.closest('#know-form')) results.hidden = message.hidden = true;
    if (e.target.closest('[data-focus-search]')) setTimeout(() => input.focus({ preventScroll: true }), reduced.matches ? 0 : 600);
  });

  // шапка получает подложку после начала прокрутки
  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:40px;pointer-events:none';
  body.prepend(sentinel);
  new IntersectionObserver(([e]) => $('#site-top').classList.toggle('scrolled', !e.isIntersecting)).observe(sentinel);

  // появление при прокрутке — один раз
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  const reveal = (sel, step = 0, cols = 1) => $$(sel).forEach((el, i) => {
    el.classList.add('rv');
    if (step) el.style.setProperty('--d', ((i % cols) * step).toFixed(2) + 's');
    io.observe(el);
  });
  reveal('.band-in > *', 0.08, 4); reveal('.sec-h'); reveal('.task', 0.08, 4);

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
    if (!results.hidden || !message.hidden) results.hidden = message.hidden = true;
    else if (!menu.hidden) closeMenu(true);
    else if (!toast.hidden) toast.hidden = true;
  });
})();
