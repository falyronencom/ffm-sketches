// Примерочная полос (18.11.2026): первый экран варианта 6, в котором ткань каждой полосы можно заменить.
// Нажали на полосу — слева открывается выбор ткани и оттенка из каталога (общий shared/collections.js).
// Подбор хранится в адресе страницы после «#» и в памяти браузера, поэтому ссылкой можно поделиться.
// Сам вариант 6 эта страница не меняет.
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
  // название можно набрать и по-русски: «брабус», «оникс» (кс = x, y = i)
  const norm = s => [...s.toLowerCase()].map(c => letters[c] ?? c).join('').replace(/y/g, 'i').replace(/ks/g, 'x').trim();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) doc.classList.add('motion');

  const TYPES = ['Велюр', 'Шенилл', 'Премиум', 'Экокожа', 'Рогожка', 'Замша', 'Искусственный мех'];
  const COLORS = [['white', 'Белые и молочные', '#ece7dc'], ['beige', 'Бежевые', '#cbb698'], ['yellow', 'Жёлтые и оранжевые', '#d8a23c'], ['brown', 'Коричневые', '#6d4a35'],
    ['red', 'Красные и розовые', '#a93449'], ['violet', 'Фиолетовые', '#7b5d90'], ['blue', 'Синие и голубые', '#2f5f8a'], ['green', 'Зелёные', '#3f6d55'],
    ['grey', 'Серые', '#8d8c88'], ['black', 'Чёрные', '#0c0c0c']];
  // семейство цвета по замеру цвета фото — то же правило, что в варианте 6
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
  for (const c of data) for (const s of c.shades) s.fam = family(s.lab);
  const byName = new Map(data.map(c => [c.name, c]));

  // Девять полос варианта 6 — с них примерочная начинается. У них крупные фото; у остальных тканей — фото каталога.
  const DEFAULT = 'Lucky_6.Brabus_14.Betsy_003.Onyx_15.Comfort FL_200.Eleganza_7.Favorit FL_.Elisse_042.Festa_';
  const BIG = {
    'Lucky_6': 'assets/slices/lucky.jpg', 'Brabus_14': 'assets/slices/brabus.jpg', 'Betsy_003': 'assets/slices/betsy.jpg',
    'Onyx_15': 'assets/slices/onyx.jpg', 'Comfort FL_200': 'assets/slices/comfort.jpg', 'Eleganza_7': '../shared/assets/VboSdZbS9iO.jpg',
    'Favorit FL_': 'assets/slices/favorit.jpg', 'Elisse_042': 'assets/slices/elisse.jpg', 'Festa_': 'assets/slices/festa.jpg',
  };
  const BIG_POS = { 'Onyx_15': '62% center' };
  const MIN = 5, MAX = 12, KEY = 'ffm-v6p-strips';

  // полоса: c — коллекция, s — номер оттенка ('' — коллекция целиком, так стоят Favorit FL и Festa), m — фото: d со складками, f гладкое
  const key = st => st.c + '_' + st.s;
  const col = st => byName.get(st.c);
  const shade = st => st.s ? col(st).shades.find(x => x.label === st.s) : null;
  const title = st => st.c + (st.s ? ' ' + st.s : '');
  function photo(st) {
    const sh = shade(st);
    if (st.m !== 'f' && BIG[key(st)]) return { url: BIG[key(st)], pos: BIG_POS[key(st)] || '' };
    if (!sh) return { url: src(col(st).photo), pos: '' };
    return { url: src(st.m === 'f' || !sh.draped ? sh.flat : sh.draped), pos: '' };
  }
  const twoPhotos = st => { const sh = shade(st); return !!sh && !!(sh.draped || BIG[key(st)]); };
  // запись подбора в адрес: Название_номер, полосы через точку, пробел — плюсом; в названиях и номерах других знаков нет
  const write = list => list.map(st => key(st) + (st.m === 'f' ? '_f' : '')).join('.').replace(/ /g, '+');
  function read(text) {
    let raw = String(text || '');
    try { raw = decodeURIComponent(raw); } catch { /* адрес уже без кодирования */ }
    const list = raw.split('.').map(part => {
      const [c, s = '', m] = part.replace(/\+/g, ' ').split('_');
      const cl = byName.get(c);
      if (!cl || (s && !cl.shades.some(x => x.label === s))) return null;
      return { c, s, m: m === 'f' ? 'f' : 'd' };
    }).filter(Boolean);
    return list.length >= MIN && list.length <= MAX ? list : null;
  }
  let stored = null;
  try { stored = localStorage.getItem(KEY); } catch { /* нет доступа к памяти браузера */ }
  let strips = read(location.hash.slice(1)) || read(stored) || read(DEFAULT);
  let edit = -1, undo = null;
  let fresh = -1;   // номер только что добавленной полосы: она один раз появляется с движением
  const f ={ q: '', type: 'all', color: 'all', open: null };

  const curtain = $('#curtain'), pick = $('#pick'), pickL = $('#pick-l'), status = $('#status'), listBox = $('#list');
  // на компьютере листается список тканей, на телефоне — вся панель целиком
  const scroller = () => getComputedStyle(pickL).overflowY === 'visible' ? pick : pickL;
  const listTop = () => { if (scroller() === pickL) pickL.scrollTop = 0; };
  // пока показан список для пересылки, пояснения в левой колонке прячутся — иначе на невысоком экране всё не помещается
  const showList = on => { listBox.hidden = !on; body.classList.toggle('listing', on); };
  const countEl = $('#count'), less = $('#less'), more = $('#more');

  function save() {
    const text = write(strips);
    try { history.replaceState(null, '', '#' + text); } catch { /* адрес не меняется — подбор всё равно в памяти браузера */ }
    try { localStorage.setItem(KEY, text); } catch { /* в закрытом режиме браузера подбор не запоминается */ }
  }
  function renderCurtain() {
    curtain.innerHTML = strips.map((st, i) => {
      const p = photo(st), c = col(st);
      // st.n — полосу добавили кнопкой «+» и ткань для неё ещё не выбирали; в адрес страницы пометка не пишется
      return `<button type="button" class="sl${i === edit ? ' edit' : ''}${st.n ? ' new' : ''}${i === fresh ? ' fresh' : ''}" data-i="${i}" style="--dl:${(0.15 + i * 0.07).toFixed(2)}s" aria-label="Полоса ${i + 1}${st.n ? ', новая' : ''}: ${esc(title(st))}. Заменить ткань">`
        + `<img src="${esc(p.url)}" alt=""${p.pos ? ` style="object-position:${p.pos}"` : ''} draggable="false">`
        + `<span class="sl-i">${i + 1}</span>${st.n ? '<span class="sl-new">новая</span>' : ''}<span class="sl-n"><b>${esc(c.name)}</b><em>${esc((st.s ? st.s + ' · ' : '') + c.cat.toLowerCase())}</em></span></button>`;
    }).join('');
    fresh = -1;
    countEl.textContent = strips.length;
    less.disabled = strips.length <= MIN;
    more.disabled = strips.length >= MAX;
    save();
  }
  function say(text, canUndo) {
    status.innerHTML = esc(text) + (canUndo ? '<button type="button" data-undo>Отменить</button>' : '');
    status.hidden = false;
  }
  function change(next, text) {   // крупная перемена: запоминаем прежний подбор, чтобы можно было отменить
    undo = strips.map(st => ({ ...st }));
    strips = next;
    showList(false);
    closePick();
    renderCurtain();
    say(text, true);
  }

  // панель выбора ткани
  $('#types').innerHTML = [['all', 'Все ткани'], ...TYPES.map(t => [t, t === 'Искусственный мех' ? 'Мех' : t])]
    .map(([k, t]) => `<button type="button" class="type" data-type="${esc(k)}" aria-pressed="${k === 'all'}">${esc(t)}</button>`).join('');
  $('#chips').innerHTML = COLORS.map(([k, t, c]) => `<button type="button" class="chip" style="--c:${c}" data-color="${k}" aria-pressed="false" aria-label="${t}" title="${t}"></button>`).join('');

  function renderList() {
    const [, text, num] = f.q.trim().match(/^(.*?)\s*(\d+)?$/);
    const q = norm(text), narrowed = f.color !== 'all' || !!num;
    const groups = [];
    let cols = 0, shadesN = 0;
    for (const type of TYPES) {
      if (f.type !== 'all' && f.type !== type) continue;
      const items = data.filter(c => c.cat === type && (!q || norm(c.name + ' ' + c.cat).includes(q))).map(c => {
        let shades = c.shades;
        if (num) shades = shades.filter(s => same(s.label, num));
        if (f.color !== 'all') shades = shades.filter(s => s.fam === f.color);
        return { c, shades };
      }).filter(x => x.shades.length);
      if (!items.length) continue;
      cols += items.length;
      shadesN += items.reduce((n, x) => n + x.shades.length, 0);
      groups.push({ type, items });
    }
    const st = strips[edit];
    pickL.innerHTML = groups.map(g => `<p class="grp">${esc(g.type)}</p>` + g.items.map(({ c, shades }) => {
      const open = narrowed || cols === 1 || c.name === f.open;
      return `<div class="col${st && st.c === c.name ? ' cur' : ''}" data-col="${esc(c.name)}">`
        + `<button type="button" class="col-h" aria-expanded="${open}"><span><img src="${esc(src(c.photo))}" alt="" loading="lazy" decoding="async"></span><b>${esc(c.name)}</b><em>${plural(shades.length, 'оттенок', 'оттенка', 'оттенков')}</em></button>`
        + (open ? `<div class="shs">${shades.map(s => `<button type="button" class="sh" data-c="${esc(c.name)}" data-s="${esc(s.label)}" aria-pressed="${!!st && st.c === c.name && st.s === s.label}" title="${esc(c.name + ' ' + s.label)}"><span><img src="${esc(src(s.flat))}" alt="" loading="lazy" decoding="async"></span><i>${esc(s.label)}</i></button>`).join('')}</div>` : '')
        + '</div>';
    }).join('')).join('') || '<p class="none">Такой ткани не нашлось. Проверьте название и номер.</p>';
    const colour = f.color !== 'all' ? COLORS.find(c => c[0] === f.color)[1] + ': ' : '';
    $('#pick-s').textContent = cols ? colour + plural(shadesN, 'оттенок', 'оттенка', 'оттенков') + ' в ' + plural(cols, 'коллекции', 'коллекциях', 'коллекциях') : '';
  }
  function markPick() {   // шапка панели и отметки в списке — без пересборки списка, чтобы он не прыгал
    const st = strips[edit];
    if (!st) return;
    $('#pick-t').textContent = `Полоса ${edit + 1} из ${strips.length}`;
    $('#pick-now').innerHTML = esc(title(st)) + `<small>${esc(col(st).cat.toLowerCase())}</small>`;
    $('#move-l').disabled = edit === 0;
    $('#move-r').disabled = edit === strips.length - 1;
    $('#drop').disabled = strips.length <= MIN;
    const mode = $('#mode');
    mode.hidden = !twoPhotos(st);
    mode.textContent = st.m === 'f' ? 'Показать со складками' : 'Показать гладко';
    $$('.col', pickL).forEach(el => el.classList.toggle('cur', el.dataset.col === st.c));
    $$('.sh', pickL).forEach(el => el.setAttribute('aria-pressed', String(el.dataset.c === st.c && el.dataset.s === st.s)));
    $$('.sl', curtain).forEach((el, i) => { el.classList.toggle('edit', i === edit); el.classList.toggle('new', !!strips[i].n); });
  }
  function openPick(i) {
    edit = i;
    delete strips[i].n;   // для новой полосы открыли выбор — пометка «новая» больше не нужна
    f.open = strips[i].c;
    body.classList.add('editing');
    pick.hidden = false;
    renderList();
    markPick();
    const cur = $('.col.cur', pickL);
    if (scroller() !== pickL) pick.scrollTop = 0;   // на телефоне панель открывается с начала: сверху поиск и цвета
    else if (cur) pickL.scrollTop += cur.getBoundingClientRect().top - pickL.getBoundingClientRect().top - 6;
    curtain.children[i]?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function closePick() {
    edit = -1;
    body.classList.remove('editing');
    pick.hidden = true;
    $$('.sl', curtain).forEach(el => el.classList.remove('edit'));
  }

  curtain.addEventListener('click', e => {
    const b = e.target.closest('.sl');
    if (b) openPick(+b.dataset.i);
  });
  pickL.addEventListener('click', e => {
    const sh = e.target.closest('.sh'), head = e.target.closest('.col-h');
    if (sh) {
      const c = byName.get(sh.dataset.c), s = c.shades.find(x => x.label === sh.dataset.s);
      strips[edit] = { c: c.name, s: s.label, m: s.draped || BIG[c.name + '_' + s.label] ? 'd' : 'f' };
      status.hidden = true;
      showList(false);
      renderCurtain();
      markPick();
    } else if (head) {
      const name = head.parentElement.dataset.col, top = head.getBoundingClientRect().top;
      f.open = f.open === name ? null : name;
      renderList();
      markPick();
      const again = $$('.col', pickL).find(el => el.dataset.col === name);   // раскрытая коллекция остаётся под курсором
      if (again) scroller().scrollTop += again.getBoundingClientRect().top - top;
    }
  });
  $('#q').addEventListener('input', e => { f.q = e.target.value; renderList(); markPick(); listTop(); });
  $('#types').addEventListener('click', e => {
    const b = e.target.closest('.type');
    if (!b) return;
    f.type = b.dataset.type;
    $$('.type').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    renderList(); markPick(); listTop();
  });
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    f.color = f.color === b.dataset.color ? 'all' : b.dataset.color;   // второе нажатие снимает цвет
    $$('.chip').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.color === f.color)));
    renderList(); markPick(); listTop();
  });
  const move = d => {
    const j = edit + d;
    if (j < 0 || j >= strips.length) return;
    [strips[edit], strips[j]] = [strips[j], strips[edit]];
    edit = j;
    renderCurtain();
    markPick();
    curtain.children[j]?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  $('#move-l').addEventListener('click', () => move(-1));
  $('#move-r').addEventListener('click', () => move(1));
  $('#mode').addEventListener('click', () => {
    strips[edit].m = strips[edit].m === 'f' ? 'd' : 'f';
    renderCurtain();
    markPick();
  });
  $('#drop').addEventListener('click', () => {
    if (strips.length <= MIN) return;
    const gone = title(strips[edit]);
    change(strips.filter((_, i) => i !== edit), `Убрал полосу «${gone}».`);
  });
  $('#pick-x').addEventListener('click', closePick);
  $('#pick-ok').addEventListener('click', closePick);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pick.hidden) closePick(); });

  // блок под заголовком: число полос, порядок по цвету, возврат, список
  less.addEventListener('click', () => {
    if (strips.length > MIN) change(strips.slice(0, -1), `Убрал полосу ${strips.length} «${title(strips[strips.length - 1])}», она была крайней справа.`);
  });
  // Новая полоса остаётся на первом экране с пометкой «новая». Выбор ткани открывается, только когда на полосу нажали:
  // иначе не видно, что именно добавилось.
  more.addEventListener('click', () => {
    if (strips.length >= MAX) return;
    fresh = strips.length;
    change([...strips, { ...strips[strips.length - 1], n: true }],
      `Добавил полосу ${strips.length + 1}, она крайняя справа. Пока в ней та же ткань, что в соседней: нажмите на полосу и выберите другую.`);
    // телефон: полосы листаются вбок и могут быть выше экрана — показываем новую (один раз, по нажатию)
    const how = doc.classList.contains('motion') ? 'smooth' : 'auto';
    curtain.scrollTo({ left: curtain.scrollWidth, behavior: how });
    const r = curtain.getBoundingClientRect(), top = $('.hd')?.getBoundingClientRect().bottom || 0;
    if (Math.min(r.bottom, innerHeight) - Math.max(r.top, top) < r.height * .6) scrollBy({ top: r.top - top, behavior: how });
  });
  const ORDER = COLORS.map(c => c[0]);
  const lab = st => {   // цвет полосы: у оттенка — свой, у коллекции целиком — средний по её оттенкам
    const sh = shade(st);
    if (sh) return sh.lab;
    const all = col(st).shades;
    return [0, 1, 2].map(j => all.reduce((n, x) => n + x.lab[j], 0) / all.length);
  };
  $('#by-color').addEventListener('click', () => {
    const sorted = strips.map(st => ({ st, l: lab(st) })).sort((a, b) => ORDER.indexOf(family(a.l)) - ORDER.indexOf(family(b.l)) || b.l[0] - a.l[0]).map(x => x.st);
    change(sorted, 'Разложил по цвету: от светлых к тёмным.');
  });
  $('#reset').addEventListener('click', () => change(read(DEFAULT), 'Вернул девять полос, которые стоят в варианте 6.'));
  status.addEventListener('click', e => {
    if (!e.target.closest('[data-undo]') || !undo) return;
    strips = undo;
    undo = null;
    renderCurtain();
    say('Вернул прежний подбор.', false);
  });
  $('#copy').addEventListener('click', async () => {
    const text = 'Полосы первого экрана, слева направо:\n'
      + strips.map((st, i) => `${i + 1}. ${title(st)} (${col(st).cat.toLowerCase()})`).join('\n')
      + '\n\nСсылка на этот подбор: ' + location.href;
    listBox.value = text;
    showList(true);
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch { /* браузер не дал доступ к буферу */ }
    if (!ok) { listBox.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } }
    say(ok ? 'Список скопирован. Вставьте его в сообщение.' : 'Скопировать не получилось. Выделите текст ниже и скопируйте сами.', false);
  });
  addEventListener('hashchange', () => {   // в ту же вкладку вставили ссылку на другой подбор
    const next = read(location.hash.slice(1));
    if (next && write(next) !== write(strips)) { closePick(); strips = next; renderCurtain(); }
  });

  renderCurtain();
  requestAnimationFrame(() => requestAnimationFrame(() => curtain.classList.add('in')));
})();
