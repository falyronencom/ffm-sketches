// Сборный вариант (19.11.2026) на основе варианта 6: ленты каталога по видам ткани, поиск по названию и номеру,
// выбор цвета одним нажатием, шапка, появление при прокрутке, меню, подсказки — как в варианте 6.
// Новое: блок «выбор по цвету» — кресло из квадратов или диван из широких полос (ткани для них — chair-data.js).
// Данные каталога — общий shared/collections.js, фото со складками и крупные снимки офиса — свои (fabric-photos.js, с 14.12.2026); карточку коллекции
// открывает общий shared/selection.js (data-collection). На каждый кадр прокрутки скрипт ничего не двигает.
(() => {
  'use strict';
  const data = window.FFM_COLLECTIONS;
  const doc = document.documentElement, body = document.body;
  const sharedBase = new URL('../shared/', document.baseURI);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // фото тканей от офиса и складки из каталога (big/…, cat/…) лежат в ../fabric/ (их подставляет fabric/fabric-photos.js),
  // остальные — в общей папке
  const fabricBase = new URL('../fabric/', document.baseURI);
  const src = s => /^(big|cat)\//.test(s) ? new URL(s, fabricBase).href : window.FFM_PHOTOS?.resolve(s, sharedBase) || new URL(s, sharedBase).href;
  // крупный снимок офиса есть в двух размерах: 700 точек — обычный экран, 1200 — ретина и телефон.
  // sizes — ширина всего фото, а не рамки: фото обрезано по высоте рамки (object-fit: cover), снимки 3:2.
  const BIG = /\/fabric\/big\/[^/]+\/[^/]+\.webp$/;
  const set = (u, sizes) => BIG.test(u) ? ` srcset="${u.replace(/\.webp$/, '-s.webp')} 700w, ${u} 1200w" sizes="${sizes}"` : '';
  const CARD_SIZES = '(min-width:900px) clamp(420px,39.2vw,600px), 88vw';   // карточка 3:4 — фото вдвое шире карточки
  const SOFA_SIZES = '(min-width:900px) min(560px,34vw), 54vw';             // полоса — 116% высоты дивана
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
    const c = h.c, s = h.shade, u = src(s ? s.draped || s.flat : c.photo || c.shades[0].flat);
    return `<button type="button" class="card" data-collection="${esc(c.name)}"${s ? ` data-shade="${esc(s.label)}"` : ''}>
      <img src="${u}"${set(u, CARD_SIZES)} alt="${esc(c.name + ' — ' + h.cat.toLowerCase())}" loading="lazy"${!s && STICKER.has(c.name) ? ' style="object-position:left center"' : ''}>
      <span class="card-t"><b>${esc(c.name + (s ? ' ' + s.label : ''))}</b><span>${plural(h.shades.length, 'оттенок', 'оттенка', 'оттенков')}${state.color !== 'all' ? ' этого цвета' : ''}</span>
      <span class="card-d" aria-hidden="true">${h.shades.slice(0, 7).map(d => `<i style="background:${d.rgb}"></i>`).join('')}</span></span></button>`;
  };
  function render(fresh) {
    const filtered = state.color !== 'all' || state.q.trim();
    // карточки выходят по очереди, только когда меняли цвет (не на каждую букву поиска)
    rails.classList.toggle('fresh', !!fresh);
    stateLine.classList.remove('fresh');
    if (fresh) { void stateLine.offsetWidth; stateLine.classList.add('fresh'); }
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
    render(true);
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

  // выбор по цвету: диван из широких полос (вид «b», с 15.12.2026 открывается первым — просьба офиса) или кресло из квадратов (вид «a»).
  // Выбор запоминается под новым ключом: прежний ключ ffm-v7-chair хранил «кресло» у тех, кто открывал страницу раньше.
  const CH = window.FFM_CHAIR, KIND_KEY = 'ffm-v7-vid';
  const byName = new Map(data.map(c => [c.name, c]));
  const fig = $('#chair-fig'), colorList = $('#chair-colors'), kindBox = $('#chair-kind'), nameLine = $('#chair-name'), allLink = $('#chair-all');
  const canHover = matchMedia('(hover:hover)').matches;
  let savedKind = null;
  try { savedKind = localStorage.getItem(KIND_KEY); } catch { /* нет доступа к памяти браузера */ }
  const askedKind = new URLSearchParams(location.search).get('kreslo');
  const chair = { color: 'beige', kind: ['a', 'b'].includes(askedKind) ? askedKind : savedKind === 'a' ? 'a' : 'b' };
  // столько оттенков этого цвета покажет каталог (Tweed стоит в двух разделах)
  const countBy = k => entries.reduce((n, e) => n + e.c.shades.filter(s => s.fam === k).length, 0);
  const ARROW_DOWN = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
  colorList.innerHTML = COLORS.filter(([k]) => CH.colors[k]).map(([k, t, c]) =>
    `<button type="button" class="cl-b" data-c="${k}" style="--c:${c}" aria-pressed="false"><i></i><span>${esc(t)}</span><em>${countBy(k)}</em></button>`).join('');
  let wave = 0;
  function renderChair() {
    const squares = chair.kind === 'a', sh = CH.colors[chair.color][squares ? 'sq' : 'st'];
    if (squares) {
      const n = CH.cells.length;   // клетки уже стоят в порядке «от светлого к тёмному»; кусок фото берём из середины
      fig.innerHTML = '<div class="chair" role="group" aria-label="Кресло из образцов ткани">' + CH.cells.map(([x, y], i) => {
        const s = sh[Math.min(sh.length - 1, Math.floor(i * sh.length / n))];
        const px = (36 + ((x * 37 + y * 61) % 97) / 97 * 28).toFixed(1), py = (36 + ((x * 53 + y * 29) % 89) / 89 * 28).toFixed(1);
        return `<button type="button" class="cq" tabindex="-1" data-collection="${esc(s[0])}" data-shade="${esc(s[1])}" aria-label="${esc(s[0] + ' ' + s[1])}" style="left:${x * 5}%;top:${(y * 6.25).toFixed(2)}%;--dl:${((13 - y) * 0.035 + x * 0.004).toFixed(3)}s;background-image:url('${src(s[2])}');background-position:${px}% ${py}%"></button>`;
      }).join('') + '<i class="leg l"></i><i class="leg r"></i></div>';
    } else if (!reduced.matches && !fig.classList.contains('pre') && $$('.sf', fig).length === sh.length) {
      // диван уже стоит: он меняет обивку — новая ткань наплывает на каждую полосу сверху вниз, по очереди
      const mine = ++wave;
      $$('.sf', fig).forEach((b, i) => {
        const s = sh[i], u = src(s[2]), img = new Image();
        b.dataset.collection = s[0]; b.dataset.shade = s[1]; b.setAttribute('aria-label', s[0] + ' ' + s[1]);
        $('.sf-n b', b).textContent = s[0]; $('.sf-n em', b).textContent = s[1];
        img.alt = ''; img.draggable = false; img.className = 'nw';
        if (BIG.test(u)) { img.srcset = `${u.replace(/\.webp$/, '-s.webp')} 700w, ${u} 1200w`; img.sizes = SOFA_SIZES; }
        img.src = u;
        img.style.setProperty('--dl', (i * 0.07).toFixed(2) + 's');
        // ждём картинку, но не дольше полутора секунд
        Promise.race([img.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))]).then(() => {
          if (mine !== wave || !b.isConnected) return;
          const had = $$('img', b);   // нажали второй цвет, пока шла волна: основой становится последняя ткань
          had.slice(0, -1).forEach(old => old.remove());
          had.at(-1)?.classList.remove('nw');
          b.append(img);
          img.addEventListener('animationend', () => { $$('img', b).forEach(old => { if (old !== img) old.remove(); }); img.classList.remove('nw'); }, { once: true });
        });
      });
    } else {
      const last = sh.length - 1;   // крайние полосы — подлокотники
      fig.innerHTML = '<div class="sofa" role="group" aria-label="Диван из образцов ткани">' + sh.map((s, i) =>
        `<button type="button" class="sf${i === 0 || i === last ? ' arm' : ''}" data-collection="${esc(s[0])}" data-shade="${esc(s[1])}" aria-label="${esc(s[0] + ' ' + s[1])}" style="--dl:${(i * 0.06).toFixed(2)}s"><img src="${src(s[2])}"${set(src(s[2]), SOFA_SIZES)} alt="" draggable="false"><span class="sf-n"><b>${esc(s[0])}</b><em>${esc(s[1])}</em></span></button>`).join('')
        + '<i class="leg l"></i><i class="leg r"></i></div>';
    }
    const [, title, lamp] = COLORS.find(([k]) => k === chair.color);
    fig.style.setProperty('--lamp', lamp);   // свет от тканей: сцена подсвечена выбранным цветом
    $('#chair-h').textContent = (squares ? 'Кресло из ' : 'Диван из ') + plural(sh.length, 'оттенка', 'оттенков', 'оттенков');
    $('#chair-lead').textContent = squares
      ? 'Каждый квадрат — настоящая ткань из каталога. Выберите цвет, и кресло соберётся заново.'
      : 'Каждая полоса — настоящая ткань из каталога. Выберите цвет, и диван сменит обивку.';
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
    placeKind(true);
  });
  // выбранный вид отмечает заливка-бегунок: при нажатии она переезжает от кнопки к кнопке
  const kindInd = document.createElement('i');
  kindInd.className = 'kind-ind';
  kindInd.setAttribute('aria-hidden', 'true');
  kindBox.prepend(kindInd);
  function placeKind(move) {
    const b = $('button[aria-pressed=true]', kindBox);
    kindBox.classList.toggle('ind', !!b);
    if (!b) return;
    kindInd.classList.toggle('go', move);
    kindInd.style.width = b.offsetWidth + 'px';
    kindInd.style.height = b.offsetHeight + 'px';
    kindInd.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`;
  }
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
  placeKind(false);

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
  // свет от тканей: под «занавесом» лежат размытые копии тех же фото — полосы отбрасывают свой цвет на пол
  const heroGlow = document.createElement('div');
  heroGlow.className = 'hero-glow';
  heroGlow.setAttribute('aria-hidden', 'true');
  heroGlow.innerHTML = $$('#curtain .sl img').map(i => `<i style="background-image:url('${i.currentSrc || i.src}')"></i>`).join('');
  $('#hero').append(heroGlow);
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
  reveal('.show-v'); reveal('.colour-tx > *', 0.07, 5); reveal('.tasks-ph'); reveal('.tasks-tx > *', 0.07, 4); reveal('.deal-c > *', 0.07, 4);

  // слайд-шоу мебели: на компьютере кадры сменяют друг друга сами, на телефоне их листают пальцем
  const show = $('#show');
  if (show) {
    const track = $('#show-track'), slides = $$('.slide', track), cap = $('#show-cap'), ticks = $('#show-ticks'), pause = $('#show-pause');
    const wide = matchMedia('(min-width:900px)');
    let at = 0, playing = !reduced.matches, seen = false, over = false, turn = 0;
    ticks.innerHTML = slides.map((s, k) => `<button class="tick" type="button" aria-label="Фото ${k + 1}: ${esc(s.dataset.name)}, ${esc(s.dataset.sub)}"></button>`).join('');
    const load = k => {
      const img = $('img', slides[(k + slides.length) % slides.length]);
      if (img.dataset.src) { img.srcset = img.dataset.set; img.src = img.dataset.src; delete img.dataset.src; }
      return img;
    };
    const state = () => {
      show.classList.toggle('stopped', !playing);
      show.classList.toggle('playing', playing && wide.matches);
      show.classList.toggle('run', playing && wide.matches && seen && !over && !document.hidden && !$('dialog[open]'));
      pause.setAttribute('aria-label', playing ? 'Остановить показ' : 'Продолжить показ');
    };
    const mark = () => {
      [...ticks.children].forEach((b, k) => { b.classList.toggle('on', k === at); if (k === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      $('#show-now').textContent = at + 1;
    };
    const caption = () => {
      const s = slides[at], a = $('a', cap);
      $('b', cap).textContent = s.dataset.name;
      $('.show-name span', cap).textContent = s.dataset.sub;
      for (const key of ['collection', 'say']) { if (s.dataset[key]) a.dataset[key] = s.dataset[key]; else delete a.dataset[key]; }
      a.textContent = s.dataset.collection ? 'Открыть коллекцию' : 'Уточнить наличие';
      cap.classList.remove('sw');
    };
    async function go(k) {
      k = (k + slides.length) % slides.length;
      if (!wide.matches) { const s = slides[k]; load(k); track.scrollTo({ left: s.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: reduced.matches ? 'auto' : 'smooth' }); return; }
      const mine = ++turn, img = load(k);
      // ждём картинку, но не дольше трёх секунд
      await Promise.race([img.decode().catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
      if (mine !== turn) return;
      slides[at].classList.remove('on');
      at = k;
      slides[at].classList.add('on');
      mark();
      cap.classList.add('sw');
      setTimeout(caption, reduced.matches ? 0 : 320);
      load(at + 1);
    }
    ticks.addEventListener('animationend', e => { if (e.target.classList.contains('on')) go(at + 1); });
    ticks.addEventListener('click', e => { const k = [...ticks.children].indexOf(e.target.closest('.tick')); if (k >= 0) go(k); });
    $$('[data-step]', show).forEach(b => b.addEventListener('click', () => go(at + +b.dataset.step)));
    pause.addEventListener('click', () => { playing = !playing; state(); });
    show.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(at + 1); else if (e.key === 'ArrowLeft') go(at - 1); });
    // мышь над подписью и кнопками — показ ждёт; над самим фото идёт дальше
    const calm = [cap, $('.show-c', show)];
    calm.forEach(el => { el.addEventListener('mouseenter', () => { over = true; state(); }); el.addEventListener('mouseleave', () => { over = false; state(); }); });
    show.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { over = true; state(); } });
    show.addEventListener('focusout', () => { over = calm.some(el => el.matches(':hover')); state(); });
    document.addEventListener('visibilitychange', state);
    wide.addEventListener('change', () => { track.scrollLeft = 0; slides.forEach((s, k) => s.classList.toggle('on', k === at)); mark(); caption(); state(); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { load(at); load(at + 1); } state(); }, { threshold: 0.35 }).observe(show);
    // телефон: какой кадр сейчас на экране, говорит сам браузер
    const swipe = new IntersectionObserver(list => list.forEach(e => {
      if (wide.matches || !e.isIntersecting) return;
      at = slides.indexOf(e.target); load(at); load(at + 1); mark();
    }), { root: track, threshold: 0.6 });
    slides.forEach(s => swipe.observe(s));
    mark(); caption(); state();
  }

  // фон сайта: чёрный, белый или фирменный тёмно-зелёный (просьба офиса 14.12.2026). На настоящем сайте фон выбирают
  // в личном кабинете; в демо — переключатель внизу справа. Выбор запоминается в браузере; адрес ?fon=white|green|black.
  // До отрисовки фон ставит короткий скрипт в <head>, здесь — кнопки, логотип и цвет строки браузера.
  const FONS = [['black', 'Чёрный', '#131110'], ['white', 'Белый', '#ffffff'], ['green', 'Тёмно-зелёный', '#003140']];
  const fonBox = document.createElement('div');
  fonBox.className = 'fon';
  fonBox.setAttribute('role', 'group');
  fonBox.setAttribute('aria-label', 'Фон сайта');
  fonBox.title = 'Фон сайта. На настоящем сайте его меняют в личном кабинете.';
  fonBox.innerHTML = '<span>Фон<em> сайта</em></span>' + FONS.map(([k, t, c]) => `<button type="button" data-fon="${k}" style="--c:${c}" aria-label="${t} фон" aria-pressed="false"></button>`).join('');
  body.append(fonBox);
  // выбранный фон отмечает кольцо-бегунок: при нажатии оно переезжает к новому кружку
  const fonInd = document.createElement('i');
  fonInd.className = 'fon-ind';
  fonInd.setAttribute('aria-hidden', 'true');
  fonBox.append(fonInd);
  function placeFon(move) {
    const b = $('button[aria-pressed=true]', fonBox);
    fonBox.classList.toggle('ind', !!b);
    if (!b) return;
    fonInd.classList.toggle('go', move);
    fonInd.style.transform = `translateX(${b.offsetLeft + 7}px)`;
  }
  function setFon(k, save) {
    if (k === 'black') delete doc.dataset.fon; else doc.dataset.fon = k;
    $$('button', fonBox).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fon === k)));
    $$('.logo img').forEach(img => { img.src = 'assets/brand/' + (k === 'white' ? 'logo_black' : 'logo_white') + '.svg'; });
    $('meta[name="theme-color"]').content = FONS.find(f => f[0] === k)[2];
    $('meta[name="color-scheme"]').content = k === 'white' ? 'light' : 'dark';
    if (save) try { localStorage.setItem('ffm-v7-fon', k); } catch { /* в закрытом режиме браузера выбор не запоминается */ }
    placeFon(save);
  }
  setFon(doc.dataset.fon || 'black', false);
  fonBox.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const go = () => setFon(b.dataset.fon, true);
    // новый фон расходится кругом от нажатой кнопки; где браузер этого не умеет или анимация отключена — меняется сразу
    if (document.startViewTransition && !reduced.matches && b.getAttribute('aria-pressed') !== 'true') {
      const r = b.getBoundingClientRect();
      doc.style.setProperty('--vx', (r.left + r.width / 2) + 'px');
      doc.style.setProperty('--vy', (r.top + r.height / 2) + 'px');
      document.startViewTransition(go);
    } else go();
  });
  // бегунки стоят по ширине кнопок: после загрузки шрифта и смены ширины окна ставим их заново, без движения
  const settle = () => { placeKind(false); placeFon(false); };
  addEventListener('resize', settle);
  document.fonts?.ready.then(settle);

  // свет под пальцем: кнопка запоминает, куда нажали (стили — «отклик на действие» в v7.css)
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest?.('.btn,.mine,.rail-a button,.show-a button,.kind button');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--px', (e.clientX - r.left) + 'px');
    b.style.setProperty('--py', (e.clientY - r.top) + 'px');
  }, { passive: true });
  // iPhone показывает нажатое состояние, только если на странице кто-то слушает касание
  document.addEventListener('touchstart', () => {}, { passive: true });

  // город дилеров открывается и закрывается плавно; у тех, кто отключил анимацию, — как обычно, сразу
  document.addEventListener('click', e => {
    const sum = e.target.closest?.('.dl-c > summary');
    if (!sum || reduced.matches) return;
    e.preventDefault();
    const box = sum.parentElement, inner = $('.dl-b', box);
    if (box.dataset.busy) return;
    box.dataset.busy = '1';
    const opening = !box.open;
    if (opening) box.open = true; else box.classList.add('closing');
    const frames = [{ height: '0px', opacity: 0 }, { height: inner.offsetHeight + 'px', opacity: 1 }];
    inner.style.overflow = 'hidden';
    const a = inner.animate(opening ? frames : frames.reverse(), { duration: opening ? 480 : 320, easing: 'cubic-bezier(.22,1,.36,1)' });
    a.onfinish = a.oncancel = () => {
      inner.style.overflow = '';
      if (!opening) { box.open = false; box.classList.remove('closing'); }
      delete box.dataset.busy;
    };
  });

  // карточка ткани (15.12.2026): общий код карточки (shared/selection.js) не меняем — следим за тем, что он меняет в разметке
  const cardBox = $('#ffm-detail'), cardPhoto = $('#ffm-photo'), cardAdd = $('#ffm-add');
  if (cardBox && cardPhoto && cardAdd) {
    let lastPhoto = '', photoTurn = 0;
    cardBox.addEventListener('close', () => { lastPhoto = ''; $$('.ffm-old,.ffm-fly', cardBox).forEach(el => el.remove()); });
    new MutationObserver(() => {
      const now = cardPhoto.src, prev = lastPhoto;
      lastPhoto = now;
      const light = () => cardBox.style.setProperty('--photo', `url("${now}")`);   // свет от ткани в правой части карточки
      // ткань меняется волной — только когда карточка уже открыта и фото действительно другое
      if (reduced.matches || !cardBox.open || !prev || prev === now) { light(); return; }
      const mine = ++photoTurn, figure = cardPhoto.parentElement;
      $$('.ffm-old', figure).forEach(o => o.remove());
      const old = new Image();
      old.className = 'ffm-old'; old.alt = ''; old.src = prev;
      old.style.cssText = `left:${cardPhoto.offsetLeft}px;top:${cardPhoto.offsetTop}px;width:${cardPhoto.offsetWidth}px;height:${cardPhoto.offsetHeight}px`;
      figure.append(old);
      // ждём новое фото, но не дольше полутора секунд
      Promise.race([cardPhoto.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))]).then(() => {
        if (mine !== photoTurn) return;
        setTimeout(light, 300);
        const a = old.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }], { duration: 700, easing: 'cubic-bezier(.65,0,.15,1)', fill: 'forwards' });
        a.onfinish = a.oncancel = () => old.remove();
      });
    }).observe(cardPhoto, { attributes: true, attributeFilter: ['src'] });

    // образец улетает в «Мои образцы»: до нажатия запоминаем, можно ли было добавить; после — смотрим, добавился ли
    let couldAdd = false;
    document.addEventListener('click', e => { if (e.target.closest?.('#ffm-add')) couldAdd = cardAdd.getAttribute('aria-disabled') !== 'true'; }, true);
    cardAdd.addEventListener('click', () => {
      if (!couldAdd || cardAdd.getAttribute('aria-disabled') !== 'true') return;
      couldAdd = false;
      const bump = () => $$('[data-sample-count]').forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
      cardAdd.classList.remove('done'); void cardAdd.offsetWidth; cardAdd.classList.add('done');
      const to = $('.ffm-actions [data-sample-count]', cardBox);
      if (reduced.matches || !to) { bump(); return; }
      const a = cardPhoto.getBoundingClientRect(), b = to.getBoundingClientRect();
      const x0 = a.left + a.width / 2 - 60, y0 = a.top + a.height / 2 - 60, x1 = b.left + b.width / 2 - 60, y1 = b.top + b.height / 2 - 60;
      const fly = document.createElement('i');
      fly.className = 'ffm-fly';
      fly.style.backgroundImage = `url("${cardPhoto.currentSrc || cardPhoto.src}")`;
      cardBox.append(fly);
      const an = fly.animate([
        { transform: `translate(${x0}px,${y0}px) scale(.3)`, opacity: 0 },
        { transform: `translate(${x0}px,${y0 - 14}px) scale(1)`, opacity: 1, offset: 0.22 },
        { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 70}px) scale(.7)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${x1}px,${y1}px) scale(.14)`, opacity: 0.85 },
      ], { duration: 950, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
      an.onfinish = an.oncancel = () => { fly.remove(); bump(); };
    });
  }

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
