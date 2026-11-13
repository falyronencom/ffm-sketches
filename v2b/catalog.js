// Страница каталога доработанного варианта 2: во весь экран, фильтры в одну строку (вид ткани, цвет, износостойкость,
// поиск по названию и номеру), разделы по видам ткани, карточки 4:5 с фото — как в варианте 1.
// Данные — общий файл shared/collections.js; карточку коллекции открывает общий shared/selection.js (data-collection).
(() => {
  'use strict';
  const data = window.FFM_COLLECTIONS;
  const sharedBase = new URL('../shared/', document.baseURI);
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const src = s => window.FFM_PHOTOS?.resolve(s, sharedBase) || new URL(s, sharedBase).href;
  const same = (a, b) => String(a).replace(/^0+/, '') === String(b).replace(/^0+/, '');
  const plural = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;
  const letters = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  const norm = s => [...s.toLowerCase()].map(c => letters[c] ?? c).join('').replace(/y/g, 'i').trim();

  const TYPES = ['Велюр', 'Шенилл', 'Премиум', 'Экокожа', 'Рогожка', 'Замша', 'Искусственный мех'];
  // В каталоге компании Tweed стоит в двух разделах — отсюда 54 коллекции и 861 оттенок на главной.
  const ALSO = { Tweed: ['Замша'] };
  // Фото, в которые впечатана плашка «новинка» в правом верхнем углу: показываем левую часть кадра.
  const STICKER = new Set(['Bellagio', 'Como', 'Grizzly', 'Urban']);
  const entries = data.flatMap(c => [c.cat, ...(ALSO[c.name] || [])].map(cat => ({ c, cat })));
  const wear = c => parseInt(String(c.specs.martindale || '').replace(/\D/g, ''), 10) || 0;

  // Цвет оттенка: семейство — для фильтра, точка — для ряда образцов под карточкой (по замеру цвета из каталога)
  const COLORS = [['white', 'Белые и молочные'], ['beige', 'Бежевые'], ['grey', 'Серые'], ['brown', 'Коричневые'], ['black', 'Чёрные'],
    ['blue', 'Синие и голубые'], ['green', 'Зелёные'], ['yellow', 'Жёлтые и оранжевые'], ['red', 'Красные и розовые'], ['violet', 'Фиолетовые']];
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

  const total = list => plural(list.length, 'коллекция', 'коллекции', 'коллекций') + ' · ' + plural(list.reduce((n, e) => n + e.c.shades.length, 0), 'оттенок', 'оттенка', 'оттенков');
  document.querySelectorAll('[data-type-count]').forEach(el => {
    el.textContent = plural(entries.filter(e => e.cat === el.dataset.typeCount).length, 'коллекция', 'коллекции', 'коллекций');
  });

  const dlg = document.createElement('dialog');
  dlg.id = 'cat'; dlg.className = 'cat';
  dlg.setAttribute('aria-labelledby', 'cat-title');
  dlg.innerHTML = `<div class="cat-top"><span class="logo"><img src="assets/brand/logo_black.svg" alt="Fabric's"></span>
    <nav><button type="button" data-samples>Мои образцы · <span data-sample-count>0</span></button><button type="button" class="cat-close" aria-label="Закрыть каталог"><span>Закрыть</span> <b aria-hidden="true">×</b></button></nav></div>
  <div class="cat-head"><h2 id="cat-title" tabindex="-1">Каталог тканей</h2><p>${total(entries)}</p></div>
  <div class="cat-bar">
    <label class="fsel"><span>Вид ткани</span><select id="cat-type"><option value="all">Все ткани</option>${TYPES.map(t => `<option>${esc(t)}</option>`).join('')}</select></label>
    <label class="fsel"><span>Цвет</span><select id="cat-color"><option value="all">Любой</option>${COLORS.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
    <label class="fsel wide"><span>Износостойкость</span><select id="cat-wear"><option value="0">Любая</option><option value="50000">от 50 000 циклов</option><option value="100000">от 100 000 циклов</option></select></label>
    <label class="fsel search"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input id="cat-q" type="search" placeholder="Название или номер: Brabus 25" aria-label="Название коллекции или номер оттенка" autocomplete="off"></label>
  </div>
  <p class="cat-state" id="cat-state" role="status"></p>
  <div class="cat-body" id="cat-body"></div>`;
  document.body.append(dlg);
  const state = { type: 'all', color: 'all', wear: 0, q: '' };
  const fType = $('#cat-type', dlg), fColor = $('#cat-color', dlg), fWear = $('#cat-wear', dlg), fQ = $('#cat-q', dlg);

  // Что подходит под фильтры: коллекция и оттенок, который покажет карточка (по номеру или по цвету)
  function find(st) {
    const [, text, num] = st.q.trim().match(/^(.*?)\s*(\d+)?$/);
    const q = norm(text);
    const out = [];
    for (const e of entries) {
      if (st.type !== 'all' && e.cat !== st.type) continue;
      if (st.wear && wear(e.c) < st.wear) continue;
      if (q && !norm(e.c.name + ' ' + e.cat).includes(q)) continue;
      let shades = e.c.shades;
      if (num) shades = shades.filter(s => same(s.label, num));
      if (st.color !== 'all') shades = shades.filter(s => s.fam === st.color);
      if (!shades.length) continue;
      out.push({ ...e, shade: num || st.color !== 'all' ? shades[0] : null, shades });
    }
    return out;
  }
  const card = h => {
    const c = h.c, s = h.shade, byColor = state.color !== 'all';
    const dots = (byColor ? h.shades : c.shades).slice(0, 6);
    return `<button type="button" class="cc" data-collection="${esc(c.name)}"${s ? ` data-shade="${esc(s.label)}"` : ''}>
      <span class="cc-ph"><img src="${src(s ? s.draped || s.flat : c.photo || c.shades[0].flat)}" alt="${esc(c.name + ' — ' + h.cat.toLowerCase())}" loading="lazy"${!s && STICKER.has(c.name) ? ' style="object-position:left center"' : ''}><i>Оттенки</i></span>
      <b>${esc(c.name + (s ? ' ' + s.label : ''))}</b>
      <span class="cc-meta">${byColor ? plural(h.shades.length, 'оттенок', 'оттенка', 'оттенков') + ' этого цвета' : plural(c.shades.length, 'оттенок', 'оттенка', 'оттенков')}</span>
      <span class="cc-sw" aria-hidden="true">${dots.map(d => `<i style="background:${d.rgb}"></i>`).join('')}</span></button>`;
  };
  function render() {
    const hits = find(state);
    const filtered = state.type !== 'all' || state.color !== 'all' || state.wear || state.q.trim();
    $('#cat-state', dlg).innerHTML = filtered
      ? (hits.length ? 'Нашли: ' + plural(hits.length, 'коллекция', 'коллекции', 'коллекций') + ' · ' + plural(hits.reduce((n, h) => n + h.shades.length, 0), 'оттенок', 'оттенка', 'оттенков') : '')
        + ' <button type="button" id="cat-reset">Сбросить фильтры</button>'
      : '';
    if (!hits.length) {
      $('#cat-body', dlg).innerHTML = `<p class="cat-empty">${state.q.trim() ? '«' + esc(state.q.trim()) + '» не нашли. ' : 'Таких тканей нет. '}Проверьте название и номер или сбросьте фильтры.</p>`;
    } else if (filtered) {
      $('#cat-body', dlg).innerHTML = `<div class="cat-grid flat">${hits.map(card).join('')}</div>`;
    } else {
      $('#cat-body', dlg).innerHTML = TYPES.map(t => {
        const list = hits.filter(h => h.cat === t);
        return `<h3 class="cat-sec" id="cat-${TYPES.indexOf(t)}">${esc(t)}</h3><p class="cat-sec-n">${total(list)}</p><div class="cat-grid">${list.map(card).join('')}</div>`;
      }).join('');
    }
    $('#cat-reset', dlg)?.addEventListener('click', () => { set({ type: 'all', color: 'all', wear: 0, q: '' }); fQ.focus(); });
  }
  function set(next) {
    Object.assign(state, next);
    fType.value = state.type; fColor.value = state.color; fWear.value = String(state.wear); fQ.value = state.q;
    render();
  }
  fType.addEventListener('change', () => set({ type: fType.value }));
  fColor.addEventListener('change', () => set({ color: fColor.value }));
  fWear.addEventListener('change', () => set({ wear: +fWear.value }));
  fQ.addEventListener('input', () => { state.q = fQ.value; render(); });

  let opener = null;
  function open(opts = {}, from) {
    opener = from || document.activeElement;
    set({ type: TYPES.includes(opts.type) ? opts.type : 'all', color: 'all', wear: 0, q: opts.q || '' });
    if (!dlg.open) { dlg.showModal(); document.documentElement.style.overflow = 'hidden'; }
    dlg.scrollTop = 0;
    (opts.focus ? fQ : $('#cat-title', dlg)).focus({ preventScroll: true });
  }
  $('.cat-close', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-cat-open]');
    if (!a) return;
    e.preventDefault();
    open({ type: a.dataset.catOpen, focus: a.hasAttribute('data-cat-focus') }, a.closest('.mobile-menu') ? $('#menu-button') : a);
  });
  window.FFMCat = { open, find: q => find({ type: 'all', color: 'all', wear: 0, q }), plural };
})();
