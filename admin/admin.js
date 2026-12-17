// Макет кабинета Fabric's (16.12.2026): «Коллекции», «Первый экран», «Слайд-шоу мебели», «Этикетка для хангера».
// Все данные — в памяти страницы: после перезагрузки всё как было. Перетащенные файлы читаются в браузере и никуда не уходят.
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plural = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;
  const SHARED = new URL('../shared/', location.href);
  const src = p => (p ? new URL(p, SHARED).href : '');
  const letters = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  // название можно набрать и по-русски: «брабус», «оникс»
  const norm = s => [...String(s).toLowerCase()].map(c => letters[c] ?? c).join('').replace(/y/g, 'i').replace(/ks/g, 'x').replace(/\s+/g, ' ').trim();
  const P = new URLSearchParams(location.search), DEMO = P.get('demo') || '';
  const view = $('#view'), topT = $('#top-t');

  const IC = {
    up: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    qr: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/></svg>',
    tag: '<svg viewBox="0 0 24 24"><path d="M7 3h10v18H7z"/><path d="M7 8h10"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/></svg>',
    cert: '<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="5"/><path d="M9 14l-1.5 7 4.5-2.5 4.5 2.5L15 14"/></svg>',
    video: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="1.5"/><path d="M16 10l5-3v10l-5-3"/></svg>',
    grip: '<svg viewBox="0 0 16 16"><circle cx="5.5" cy="3.5" r="1.3"/><circle cx="10.5" cy="3.5" r="1.3"/><circle cx="5.5" cy="8" r="1.3"/><circle cx="10.5" cy="8" r="1.3"/><circle cx="5.5" cy="12.5" r="1.3"/><circle cx="10.5" cy="12.5" r="1.3"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    info: '<svg viewBox="0 0 24 24"><path d="M12 11v6M12 7.5v.5"/></svg>',
    print: '<svg viewBox="0 0 24 24"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="1.5"/><path d="M7 14h10v7H7z"/></svg>',
  };
  const X = window.FFM_ADMIN;
  const icon = key => { const i = X.icons[key]; return i ? `<svg class="ico" viewBox="${i[0]}" aria-hidden="true">${i[1]}</svg>` : ''; };

  // цвет кружка — по замеру цвета фото (Lab), как на сайте
  function lab2rgb(lab) {
    if (!lab) return '#5c5751';
    const [L, a, b] = lab;
    let y = (L + 16) / 116, x = a / 500 + y, z = y - b / 200;
    const f = t => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
    x = 0.95047 * f(x); y = f(y); z = 1.08883 * f(z);
    const c = v => Math.round(255 * Math.max(0, Math.min(1, v > 0.0031308 ? 1.055 * v ** (1 / 2.4) - 0.055 : 12.92 * v)));
    return `rgb(${c(x * 3.2406 - y * 1.5372 - z * 0.4986)},${c(-x * 0.9689 + y * 1.8758 + z * 0.0415)},${c(x * 0.0557 - y * 0.204 + z * 1.057)})`;
  }

  // ── данные: копия каталога в памяти ──
  const CATS = ['Велюр', 'Шенилл', 'Премиум', 'Экокожа', 'Рогожка', 'Замша', 'Искусственный мех'];
  const cols = window.FFM_COLLECTIONS.map(c => {
    const x = X.cols[c.name] || { adv: [], care: [], desc: '', docs: {}, news: false, order: false };
    return {
      name: c.name, cat: c.cat, href: c.href, photo: c.photo, specs: { ...c.specs }, desc: x.desc || c.description || '',
      adv: [...x.adv], care: [...x.care], docs: { ...x.docs }, shown: true, news: x.news, order: x.order, sale: false,
      shades: c.shades.map(s => ({ label: s.label, flat: s.flat, draped: s.draped, lab: s.lab })),
    };
  });
  const byName = new Map(cols.map(c => [c.name, c]));
  const isBig = s => !!s.draped && /\/fabric\/big\//.test(src(s.draped));
  const bigCount = c => c.shades.filter(isBig).length;
  const shadeRgb = s => s.rgb || lab2rgb(s.lab);
  // адрес в QR — как у нынешних хангеров: раздел и коллекция из адреса каталога, буква в букву.
  // У шенилла раздел начинается с русской «с» (в данных она записана как %D1%81) — в коде она стоит буквой, как на хангере Palma.
  // ?spoil=1 нарочно портит адрес (для проверки сверки).
  function qrAddr(c) {
    let path = c.href.split('/collections/')[1] || '';
    try { path = decodeURIComponent(path); } catch { /* адрес без кодирования — как есть */ }
    if (P.get('spoil') === '1') path = path.replace(/.$/, ch => (ch === 'z' ? 'x' : 'z'));
    return 'http://catalog2.ffm.by/collections/' + path;
  }

  // ── всплывающие сообщения ──
  const toasts = $('#toasts');
  function toast(title, { sub = '', undo = null, info = false, ms = 6500 } = {}) {
    const t = document.createElement('div');
    t.className = 'toast' + (info ? ' info' : '');
    t.innerHTML = `<span class="ok">${info ? IC.info : IC.ok}</span><p><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</p>`
      + (undo ? '<button type="button" class="undo">Отменить</button>' : '') + '<button type="button" class="x" aria-label="Закрыть">×</button>';
    const close = () => t.remove();
    $('.x', t).onclick = close;
    if (undo) $('.undo', t).onclick = () => { close(); undo(); };
    toasts.prepend(t);
    while (toasts.children.length > 3) toasts.lastChild.remove();
    setTimeout(close, ms);
  }

  // ── окно (QR-код) ──
  const modal = $('#modal');
  function openModal(html) {
    modal.innerHTML = `<div class="modal-b" role="dialog" aria-modal="true">${html}</div>`;
    modal.hidden = false;
    $('[data-close]', modal)?.focus();
  }
  const closeModal = () => { modal.hidden = true; modal.innerHTML = ''; };
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); document.body.classList.remove('menu-open'); } });
  function openQR(c) {
    const addr = qrAddr(c);
    openModal(`<h2>QR-код ${esc(c.name)}</h2><p class="muted" style="margin:0;font-size:13.5px">Ведёт на страницу коллекции. Этот же код печатается на хангере.</p>
      <div class="qr-big">${window.FFM_QR.svg(addr, { fg: '#131110', bg: '#ffffff', title: 'QR-код ' + c.name })}</div>
      <p class="qr-addr">${esc(addr)}</p><p>После переезда здесь будет адрес нового сайта, а старый продолжит открываться.</p>
      <div class="acts"><button class="btn" type="button" data-close>Закрыть</button><button class="btn solid" type="button" id="qr-dl">Скачать картинку</button></div>`);
    $('#qr-dl').onclick = () => {
      const blob = new Blob([window.FFM_QR.svg(addr, { fg: '#000000', bg: '#ffffff' })], { type: 'image/svg+xml' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'qr-' + c.name.toLowerCase().replace(/\s+/g, '-') + '.svg';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
  }

  // ── меню телефона ──
  const setMenu = on => { document.body.classList.toggle('menu-open', on); $('#menu-b').setAttribute('aria-expanded', String(on)); };
  $('#menu-b').onclick = () => setMenu(!document.body.classList.contains('menu-open'));
  $('#scrim').onclick = () => setMenu(false);
  $('#menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  // ── переходы между экранами ──
  function route() {
    const [page = 'collections', arg = ''] = location.hash.slice(1).split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } });
    const nav = page === 'collection' ? 'collections' : page;
    $$('#menu a').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === nav) || a.removeAttribute('aria-current'));
    $$('#menu a').forEach(a => { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); });
    closeModal();
    if (page === 'collection' && byName.has(arg)) viewCol(byName.get(arg));
    else if (page === 'hero') viewHero();
    else if (page === 'slides') viewSlides();
    else if (page === 'label') viewLabel(byName.get(arg) || byName.get(LB.name));
    else viewList();
    scrollTo(0, 0);
  }
  const go = h => { if (location.hash === h) route(); else location.hash = h; };
  const colHash = c => '#collection/' + encodeURIComponent(c.name);

  // ═════════ Экран 1. Коллекции ═════════
  const L = { q: '', cat: 'all' };
  function viewList() {
    topT.innerHTML = '<b>Коллекции</b>';
    const shades = cols.reduce((n, c) => n + c.shades.length, 0);
    view.innerHTML = `<div class="page-h"><div><p class="crumbs">Каталог</p><h1>Коллекции</h1>
        <p class="sub">${plural(cols.length, 'коллекция', 'коллекции', 'коллекций')} и ${plural(shades, 'оттенок', 'оттенка', 'оттенков')}. Нажмите на строку, чтобы открыть карточку.</p></div></div>
      <div class="card">
        <div class="tabs" id="tabs">${[['all', 'Все', cols.length], ...CATS.map(t => [t, t === 'Искусственный мех' ? 'Мех' : t, cols.filter(c => c.cat === t).length])]
          .map(([k, t, n]) => `<button type="button" class="tab" data-cat="${esc(k)}" aria-pressed="${L.cat === k}">${esc(t)}<em>${n}</em></button>`).join('')}</div>
        <div class="tbar"><div class="search">${IC.search}<input class="in" id="q" type="search" placeholder="Brabus или брабус" value="${esc(L.q)}" aria-label="Поиск по названию"></div><span class="muted" id="cnt"></span></div>
        <table class="tbl"><thead><tr><th></th><th>Название</th><th>Раздел</th><th>Оттенков</th><th>Крупные фото</th><th>Отметки</th></tr></thead><tbody id="tb"></tbody></table>
      </div>`;
    const fill = () => {
      const q = norm(L.q);
      const list = cols.filter(c => (L.cat === 'all' || c.cat === L.cat) && (!q || norm(c.name).includes(q)));
      $('#tb').innerHTML = list.map(c => {
        const big = bigCount(c), n = c.shades.length;
        return `<tr data-name="${esc(c.name)}" tabindex="0">
          <td class="ph"><img src="${esc(src(c.photo))}" alt="" loading="lazy" decoding="async"></td>
          <td><span class="nm">${esc(c.name)}<small>${esc(c.cat)}</small></span></td>
          <td class="cat">${esc(c.cat)}</td>
          <td class="n" data-l="Оттенков">${n}</td>
          <td class="n" data-l="Крупные фото">${big ? `<span class="bar"><i style="width:${Math.round(big / n * 100)}%"></i></span>${big} из ${n}` : '<span class="muted">нет</span>'}</td>
          <td><span class="pills">${c.shown ? '<span class="pill on">Показана</span>' : '<span class="pill">Скрыта</span>'}${c.news ? '<span class="pill new">Новинка</span>' : ''}${c.order ? '<span class="pill order">Под заказ</span>' : ''}</span></td></tr>`;
      }).join('') || `<tr><td colspan="6" class="empty">«${esc(L.q)}» не нашли. Проверьте название или выберите другой раздел.</td></tr>`;
      $('#cnt').textContent = list.length === cols.length ? `Все ${cols.length}` : `Показано ${list.length} из ${cols.length}`;
    };
    fill();
    $('#q').addEventListener('input', e => { L.q = e.target.value; fill(); });
    $('#tabs').addEventListener('click', e => {
      const b = e.target.closest('.tab');
      if (!b) return;
      L.cat = b.dataset.cat;
      $$('.tab').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      fill();
    });
    const open = e => { const tr = e.target.closest('tr[data-name]'); if (tr) go(colHash(byName.get(tr.dataset.name))); };
    $('#tb').addEventListener('click', open);
    $('#tb').addEventListener('keydown', e => { if (e.key === 'Enter') open(e); });
  }

  // ═════════ Экран 1. Карточка коллекции ═════════
  const KIND = { flat: 'гладкое', draped: 'складки' };
  // Разбор имени файла: «25-1.jpg» — оттенок 25, гладкое; «25-2.jpg» — складки; ведущие нули сохраняются.
  // Номер из букв («Black-1.jpg») принимается, только если такой оттенок в коллекции уже есть (у экокожи Dallas PU оттенки названы словами).
  function parseName(fileName, col) {
    const m0 = String(fileName).match(/^(.*)\.([^.]+)$/);
    if (!m0) return { err: 'нет расширения. Нужен файл .jpg, .png или .webp' };
    const [, base, ext] = m0;
    if (!/^(jpe?g|png|webp)$/i.test(ext)) return { err: `это не фото (.${ext}). Нужен файл .jpg, .png или .webp` };
    const t = base.trim();
    if (/\s*\(\d+\)$/.test(t)) return { err: 'похоже на копию файла: в конце имени «(1)». Переименуйте в 25-1.jpg или 25-2.jpg' };
    const m = t.match(/^([0-9A-Za-zА-Яа-яЁё]+)-(\d+)$/);
    if (!m) return { err: 'в имени нет номера оттенка и вида. Нужно так: 25-1.jpg (гладкое) или 25-2.jpg (складки)' };
    const [, label, k] = m;
    if (k !== '1' && k !== '2') return { err: `после дефиса должно быть 1 (гладкое) или 2 (складки), а здесь ${k}` };
    const kind = k === '1' ? 'flat' : 'draped';
    if (/^\d+$/.test(label)) return { label, kind };
    const hit = col.shades.find(s => s.label.toLowerCase() === label.toLowerCase());
    if (!hit) return { err: `в коллекции нет оттенка «${label}». Новый оттенок называется числом, например 25-1.jpg` };
    return { label: hit.label, kind };
  }
  const CS = { name: '', undo: null, result: null };

  function viewCol(c) {
    if (CS.name !== c.name) { CS.name = c.name; CS.undo = null; CS.result = null; c.shades.forEach(s => { delete s.isNew; delete s.repl; }); }
    topT.innerHTML = `Коллекции <span class="muted">/</span> <b>${esc(c.name)}</b>`;
    const sp = c.specs;
    const props = Object.keys(X.props).sort((a, b) => X.props[a].localeCompare(X.props[b], 'ru'));
    const cares = Object.keys(X.care).map(Number).sort((a, b) => a - b).map(String);
    view.innerHTML = `<div class="page-h"><div><p class="crumbs"><a href="#collections">Коллекции</a><i>/</i>${esc(c.cat)}</p><h1>${esc(c.name)}</h1>
        <p class="sub" id="col-sub"></p></div>
        <div class="acts"><button class="btn" type="button" id="b-qr">${IC.qr}QR-код</button><a class="btn" href="#label/${encodeURIComponent(c.name)}">${IC.tag}Этикетка для хангера</a><button class="btn solid" type="button" id="b-save">Сохранить</button></div></div>
      <div class="two"><div>
        <section class="card" id="shades-card"><div class="card-h"><div><h2>Оттенки</h2><p id="sh-count"></p></div>
            <button class="btn sm" type="button" id="b-example">Показать на примере</button></div>
          <div class="card-b">
            <div class="drop" id="drop"><span class="drop-i">${IC.upload}</span>
              <div class="drop-t"><b>Перетащите сюда фото всех оттенков разом</b><span>Номер и вид берутся из имени файла: <code>25-1.jpg</code> — гладкое, <code>25-2.jpg</code> — складки. Ведущие нули сохраняются: <code>0317-1.jpg</code> — оттенок 0317.</span></div>
              <div class="acts"><label class="btn sm">Выбрать файлы<input type="file" id="files" accept="image/*" multiple></label></div></div>
            <div id="result"></div>
            <div class="shades" id="shades"></div>
          </div></section>
        <section class="card"><div class="card-h"><div><h2>Основное</h2><p>Как коллекция подписана на сайте и в карточке ткани.</p></div></div>
          <div class="card-b fields">
            <div class="f"><label for="f-name">Название</label><input class="in" id="f-name" value="${esc(c.name)}"></div>
            <div class="f"><label for="f-cat">Раздел</label><select class="sel" id="f-cat">${CATS.map(t => `<option${t === c.cat ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
            <div class="f"><label for="f-comp">Состав</label><input class="in" id="f-comp" data-spec="composition" value="${esc(sp.composition)}"></div>
            <div class="f"><label for="f-mart">Стойкость</label><input class="in" id="f-mart" data-spec="martindale" value="${esc(sp.martindale)}"><p class="hint">Циклы по Мартиндейлу</p></div>
            <div class="f"><label for="f-width">Ширина</label><input class="in" id="f-width" data-spec="width" value="${esc(sp.width)}"></div>
            <div class="f"><label for="f-dens">Плотность</label><input class="in" id="f-dens" data-spec="density" value="${esc(sp.density)}"></div>
            <div class="f wide"><label for="f-desc">Описание</label><textarea class="ta" id="f-desc" placeholder="Пара абзацев о ткани: на чём она хороша, где её берут">${esc(c.desc)}</textarea></div>
          </div></section>
        <section class="card"><div class="card-h"><div><h2>Свойства</h2><p>Значки на сайте и на хангере. Отмечено: <span id="adv-n">${c.adv.length}</span></p></div></div>
          <div class="card-b checks" id="adv">${props.map(id => `<label class="ck"><input type="checkbox" value="${id}"${c.adv.includes(id) ? ' checked' : ''}>${icon('f' + id)}<span>${esc(X.props[id])}</span></label>`).join('')}</div></section>
        <section class="card"><div class="card-h"><div><h2>Уход</h2><p>Печатается на обороте хангера. Отмечено: <span id="care-n">${c.care.length}</span></p></div></div>
          <div class="card-b checks" id="care">${cares.map(id => `<label class="ck"><input type="checkbox" value="${id}"${c.care.includes(id) ? ' checked' : ''}>${icon('c' + id)}<span>${esc(X.care[id])}</span></label>`).join('')}</div></section>
      </div>
      <div class="sticky">
        <section class="card"><div class="card-h"><h2>Отметки</h2></div><div class="card-b" style="padding-top:6px;padding-bottom:6px">
          ${[['shown', 'Показана на сайте', 'Видна в каталоге и в поиске'], ['news', 'Новинка', 'В ленте «Новинки» на главной'], ['order', 'Под заказ', 'Плашка в карточке ткани'], ['sale', 'Распродажа', 'Пока ни у одной коллекции']]
            .map(([k, t, s]) => `<label class="sw"><span>${t}<small>${s}</small></span><input type="checkbox" data-flag="${k}"${c[k] ? ' checked' : ''}></label>`).join('')}
        </div></section>
        <section class="card"><div class="card-h"><h2>Главное фото</h2><label class="btn sm">Заменить<input type="file" id="cover-f" accept="image/*" hidden></label></div>
          <div class="card-b"><div class="cover"><img id="cover" src="${esc(src(c.photo))}" alt="Главное фото ${esc(c.name)}"></div></div></section>
        <section class="card"><div class="card-h"><h2>Документы</h2></div><div class="card-b" style="padding-top:4px;padding-bottom:4px" id="docs"></div></section>
        <section class="card"><div class="card-h"><h2>QR-код</h2><button class="btn sm" type="button" id="b-qr2">Крупнее</button></div>
          <div class="card-b qr-mini"><div class="qr">${window.FFM_QR.svg(qrAddr(c), { fg: '#131110', bg: '#ffffff', quiet: 2 })}</div><p><b>Адрес в коде</b>${esc(qrAddr(c))}</p></div></section>
      </div></div>`;

    const sub = () => { $('#col-sub').textContent = `${c.cat} · ${plural(c.shades.length, 'оттенок', 'оттенка', 'оттенков')}`; };
    sub();
    renderShades(c);
    renderDocs(c);
    $('#f-name').addEventListener('input', e => { $('.page-h h1').textContent = e.target.value || c.name; });
    $('#f-cat').addEventListener('change', e => { c.cat = e.target.value; sub(); });
    $$('[data-spec]').forEach(i => i.addEventListener('input', () => { c.specs[i.dataset.spec] = i.value; }));
    $('#f-desc').addEventListener('input', e => { c.desc = e.target.value; });
    $$('[data-flag]').forEach(i => i.addEventListener('change', () => { c[i.dataset.flag] = i.checked; }));
    const checks = (box, key, out) => box.addEventListener('change', () => { c[key] = $$('input:checked', box).map(i => i.value); $(out).textContent = c[key].length; });
    checks($('#adv'), 'adv', '#adv-n');
    checks($('#care'), 'care', '#care-n');
    $('#b-save').onclick = () => {
      const nm = $('#f-name').value.trim();
      toast(`Сохранено: ${nm || c.name}`, { sub: 'На сайте карточка обновится сразу. Это макет — после перезагрузки страницы всё вернётся как было.' });
    };
    $('#b-qr').onclick = () => openQR(c);
    $('#b-qr2').onclick = () => openQR(c);
    $('#cover-f').addEventListener('change', e => {
      const f = e.target.files[0];
      if (!f) return;
      $('#cover').src = URL.createObjectURL(f);
      toast('Главное фото заменено', { sub: f.name });
    });
    // перетаскивание фото оттенков
    const drop = $('#drop');
    ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); if (t === 'drop' || !drop.contains(e.relatedTarget)) drop.classList.remove('over'); }));
    drop.addEventListener('drop', e => takeFiles(c, [...e.dataTransfer.files]));
    $('#files').addEventListener('change', e => { takeFiles(c, [...e.target.files]); e.target.value = ''; });
    // пример всегда начинается с исходных оттенков карточки: прежний пример или перетаскивание сначала тихо отменяется
    $('#b-example').onclick = () => { if (CS.undo) CS.undo(true); applyFiles(c, exampleFiles(c), true); };
  }

  function renderDocs(c) {
    // человеческое название крупно, имя файла — мелко под ним
    const rows = [['presentation', 'Презентация', IC.doc, '.pdf'], ['certificate', 'Сертификат', IC.cert, 'image/*,.pdf'], ['video', 'Видео', IC.video, 'video/*']];
    const kind = f => { const e = (String(f).match(/\.([a-z0-9]+)$/i) || [])[1]; return e ? (/^(jpe?g|png|webp)$/i.test(e) ? 'картинка' : e.toUpperCase()) : ''; };
    const line = (k, t) => {
      const f = c.docs[k];
      if (!f) return `<b>${t}</b><span>не загружено</span>`;
      if (k === 'video' && !/\.[a-z0-9]+$/i.test(f)) return `<b>${t} ${esc(c.name)}</b><span>${esc(f)}</span>`;
      return `<b>${t} ${esc(c.name)}</b><span><em>${esc(kind(f))}</em>${esc(f)}</span>`;
    };
    $('#docs').innerHTML = rows.map(([k, t, ic, acc]) => `<div class="doc"><span class="doc-i">${ic}</span><div>${line(k, t)}</div>
      <label class="btn sm ghost">${c.docs[k] ? 'Заменить' : 'Загрузить'}<input type="file" data-doc="${k}" accept="${acc}"></label></div>`).join('');
    $$('[data-doc]').forEach(i => i.addEventListener('change', () => {
      const f = i.files[0];
      if (!f) return;
      c.docs[i.dataset.doc] = f.name;
      renderDocs(c);
      toast('Файл добавлен', { sub: f.name + '. В макете файл никуда не отправляется.' });
    }));
  }

  function renderShades(c) {
    const big = bigCount(c);
    $('#sh-count').textContent = `${plural(c.shades.length, 'оттенок', 'оттенка', 'оттенков')}${big ? ` · у ${big} крупные фото офиса` : ''}`;
    const ph = (s, kind) => {
      const p = s[kind];
      if (!p) return `<figure class="none"><span>нет фото<br>${KIND[kind]}</span></figure>`;
      return `<figure${s.repl?.[kind] ? ' class="fresh"' : ''}><img src="${esc(src(p))}" alt="${esc(c.name + ' ' + s.label + ', ' + KIND[kind])}" loading="lazy" decoding="async"><figcaption>${KIND[kind]}</figcaption></figure>`;
    };
    $('#shades').innerHTML = c.shades.map(s => `<div class="shade${s.isNew ? ' is-new' : ''}${s.repl ? ' is-repl' : ''}" data-label="${esc(s.label)}">
        <div class="sh-ph">${ph(s, 'flat')}${ph(s, 'draped')}</div>
        <div class="sh-f"><i class="dot" style="background:${shadeRgb(s)}"></i><b>${esc(s.label)}</b>${s.isNew ? '<span class="pill new">новый</span>' : ''}${s.repl ? '<span class="pill order">заменено</span>' : ''}${!s.isNew && !s.repl && isBig(s) ? '<span class="big">крупное</span>' : ''}</div></div>`).join('');
    const r = CS.result;
    if (!r) { $('#result').innerHTML = ''; return; }
    const parts = [];
    // «оттенок 1 (складки), оттенок 25 (гладкое и складки)» — номер и вид отдельно, чтобы не читалось как счёт
    const byShade = list => {
      const m = new Map();
      list.forEach(([l, k]) => m.set(l, [...(m.get(l) || []), KIND[k]]));
      return [...m].map(([l, ks]) => `оттенок&nbsp;${esc(l)}&nbsp;(${ks.join(' и ')})`).join(', ');
    };
    if (r.added.length) parts.push(`${r.added.length > 1 ? 'Новые оттенки' : 'Новый оттенок'}: ${r.added.map(esc).join(', ')}`);
    if (r.replaced.length) parts.push(`заменено фото: ${byShade(r.replaced)}`);
    if (r.filled.length) parts.push(`добавлено фото: ${byShade(r.filled)}`);
    const ok = r.total - r.bad.length;
    $('#result').innerHTML = `<div class="result"><div class="result-h"><p><b>${r.example ? 'Пример. ' : ''}Из ${plural(r.total, 'файла', 'файлов', 'файлов')} разобрано ${ok}.</b> ${parts.join('; ')}${parts.length ? '.' : ''}</p>
      ${CS.undo ? '<button class="btn sm" type="button" id="b-undo">Отменить</button>' : ''}</div>
      ${changedHtml(c)}
      ${r.notes.length ? `<ul>${r.notes.map(n => `<li><span class="pill new">проверьте</span><b>${esc(n[0])}</b><span>${esc(n[1])}</span></li>`).join('')}</ul>` : ''}
      ${r.bad.length ? `<h3>Не разобрано: ${plural(r.bad.length, 'файл', 'файла', 'файлов')}</h3><ul>${r.bad.map(b => `<li><span class="pill bad">не разобрано</span><b>${esc(b.name)}</b><span>${esc(b.why)}</span></li>`).join('')}</ul>` : ''}</div>`;
    $('#b-undo')?.addEventListener('click', () => CS.undo && CS.undo());
    // нажатие на изменённый оттенок в сводке показывает его в сетке
    $('#result').onclick = e => {
      const b = e.target.closest('[data-go]');
      if (!b) return;
      const el = $$('#shades .shade').find(x => x.dataset.label === b.dataset.go);
      if (!el) return;
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping');
    };
  }
  // что изменилось — сразу над сеткой: новые оттенки и заменённые фото маленькими карточками
  function changedHtml(c) {
    const ch = c.shades.filter(s => s.isNew || s.repl);
    if (!ch.length) return '';
    const im = p => (p ? `<img src="${esc(src(p))}" alt="">` : '<i></i>');
    return `<div class="chg">${ch.map(s => `<button type="button" class="chg-i" data-go="${esc(s.label)}" title="Показать в сетке">${im(s.flat)}${im(s.draped)}<b>${esc(s.label)}</b>`
      + `${s.isNew ? '<span class="pill new">новый</span>' : `<span class="pill order">${Object.keys(s.repl).length > 1 ? 'заменены оба фото' : 'заменено: ' + KIND[Object.keys(s.repl)[0]]}</span>`}</button>`).join('')}</div>`;
  }

  // файлы с компьютера: картинки читаются в браузере (ссылка blob:), цвет кружка — средний цвет фото
  function takeFiles(c, files) {
    if (!files.length) return;
    const list = files.map(f => ({ name: f.name, url: /^image\//.test(f.type) ? URL.createObjectURL(f) : '' }));
    applyFiles(c, list, false);
    list.forEach(f => {
      if (!f.url) return;
      const img = new Image();
      img.onload = () => {
        try {
          const cv = document.createElement('canvas');
          cv.width = cv.height = 8;
          const g = cv.getContext('2d');
          g.drawImage(img, 0, 0, 8, 8);
          const d = g.getImageData(0, 0, 8, 8).data;
          let r = 0, gg = 0, b = 0;
          for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
          const n = d.length / 4;
          const s = c.shades.find(x => x.isNew && (x.flat === f.url || x.draped === f.url));
          if (s && !s.rgb) { s.rgb = `rgb(${Math.round(r / n)},${Math.round(gg / n)},${Math.round(b / n)})`; if (CS.name === c.name && $('#shades')) renderShades(c); }
        } catch { /* цвет не посчитался — кружок останется серым */ }
      };
      img.src = f.url;
    });
  }

  function applyFiles(c, list, example) {
    c.shades.forEach(s => { delete s.isNew; delete s.repl; });
    const before = c.shades.map(s => ({ ...s }));
    const r = { total: list.length, added: [], replaced: [], filled: [], bad: [], notes: [], example };
    const seen = new Map();
    for (const f of list) {
      const p = parseName(f.name, c);
      if (p.err) { r.bad.push({ name: f.name, why: p.err }); continue; }
      if (!f.url) { r.bad.push({ name: f.name, why: 'файл не открылся как картинка' }); continue; }
      const key = p.label + '|' + p.kind;
      if (seen.has(key)) { r.bad.push({ name: f.name, why: `повтор: для оттенка ${p.label} (${KIND[p.kind]}) уже взят файл ${seen.get(key)}` }); continue; }
      seen.set(key, f.name);
      let s = c.shades.find(x => x.label === p.label);
      if (!s) {
        s = { label: p.label, flat: null, draped: null, lab: f.lab || null, isNew: true };
        const n = Number(p.label), at = c.shades.findIndex(x => /^\d+$/.test(x.label) && Number(x.label) > n);
        c.shades.splice(at < 0 ? c.shades.length : at, 0, s);
        r.added.push(p.label);
        const twin = c.shades.find(x => x !== s && x.label.replace(/^0+/, '') === p.label.replace(/^0+/, ''));
        if (twin) r.notes.push([`${p.label}`, `новый оттенок, а в коллекции уже есть ${twin.label}. Если это он, переименуйте файл в ${twin.label}-1.jpg`]);
      } else if (!s.isNew) {
        (s[p.kind] ? r.replaced : r.filled).push([p.label, p.kind]);
        s.repl = { ...(s.repl || {}), [p.kind]: true };
      }
      s[p.kind] = f.url;
    }
    CS.result = r;
    const changed = r.added.length || r.replaced.length || r.filled.length;
    CS.undo = changed ? (quiet = false) => {
      c.shades = before;
      c.shades.forEach(s => { delete s.isNew; delete s.repl; });
      CS.undo = null; CS.result = null;
      if (quiet) return;
      if (location.hash.startsWith('#collection/')) { renderShades(c); $('#col-sub').textContent = `${c.cat} · ${plural(c.shades.length, 'оттенок', 'оттенка', 'оттенков')}`; }
      toast('Оттенки возвращены', { sub: 'Всё как было до перетаскивания.', info: true });
    } : null;
    renderShades(c);
    $('#col-sub').textContent = `${c.cat} · ${plural(c.shades.length, 'оттенок', 'оттенка', 'оттенков')}`;
    toast(changed ? 'Фото разобраны' : 'Ничего не добавлено', { sub: dropPhrase(r), undo: CS.undo, info: !changed });
    $('#shades-card').scrollIntoView({ block: 'start', behavior: DEMO ? 'auto' : 'smooth' });
  }

  // итог разбора одной фразой: «Добавлено 2 оттенка, заменено 2 фото. 2 файла не разобраны — список над оттенками.»
  function dropPhrase(r) {
    const one = n => n % 10 === 1 && n % 100 !== 11, few = n => n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14);
    const a = r.added.length, rp = r.replaced.length, fl = r.filled.length, b = r.bad.length;
    const done = [
      a && `${one(a) ? 'добавлен' : 'добавлено'} ${plural(a, 'оттенок', 'оттенка', 'оттенков')}`,
      rp && `заменено ${rp} фото`,
      fl && `${a ? 'ещё ' : ''}добавлено ${fl} фото к прежним оттенкам`,
    ].filter(Boolean).join(', ');
    const bad = b ? `${plural(b, 'файл', 'файла', 'файлов')} ${one(b) ? 'не разобран' : few(b) ? 'не разобраны' : 'не разобрано'} — список над оттенками.` : '';
    return [done && done[0].toUpperCase() + done.slice(1) + '.', bad].filter(Boolean).join(' ');
  }

  // «Показать на примере»: семь файлов, как их присылает фотограф, — новый оттенок, две замены и три неудачных имени
  function exampleFiles(c) {
    const nums = c.shades.map(s => s.label).filter(l => /^\d+$/.test(l));
    const pad = nums.some(l => l.length > 1 && l[0] === '0') ? Math.max(...nums.map(l => l.length)) : 0;
    const next = String(Math.max(0, ...nums.map(Number)) + 1).padStart(pad, '0');
    const pool = cols.filter(x => x !== c && x.cat === c.cat).concat(cols.filter(x => x !== c && x.cat !== c.cat));
    let donor = null;
    for (const x of pool) { donor = x.shades.find(s => s.flat && isBig(s)) || x.shades.find(s => s.flat && s.draped); if (donor) break; }
    const withDraped = c.shades.find(s => s.draped) || c.shades[0], withFlat = c.shades.find(s => s.flat && s !== withDraped) || c.shades[1] || c.shades[0];
    return [
      { name: `${next}-1.jpg`, url: donor.flat, lab: donor.lab },
      { name: `${next}-2.jpg`, url: donor.draped, lab: donor.lab },
      { name: `${withDraped.label}-2.jpg`, url: withDraped.draped || withDraped.flat },
      { name: `${withFlat.label}-1.jpg`, url: withFlat.flat || withFlat.draped },
      { name: 'IMG_1234.jpg', url: donor.flat },
      { name: `${withDraped.label}-3.jpg`, url: donor.flat },
      { name: `${next} (1).jpg`, url: donor.flat },
    ];
  }

  // ═════════ Экран 2. Первый экран ═════════
  const SL = '../v7/assets/slices/';
  const BIG = { 'Lucky|6': SL + 'lucky.jpg', 'Brabus|14': SL + 'brabus.jpg', 'Betsy|003': SL + 'betsy.jpg', 'Onyx|15': SL + 'onyx.jpg', 'Comfort FL|200': SL + 'comfort.jpg',
    'Eleganza|7': '../shared/assets/VboSdZbS9iO.jpg', 'Favorit FL|': SL + 'favorit.jpg', 'Elisse|042': SL + 'elisse.jpg', 'Festa|': SL + 'festa.jpg' };
  const BIG_POS = { 'Onyx|15': '62% center' };
  const mk = s => s.split(',').map(x => { const [c, sh = ''] = x.split('|'); return { c, s: sh }; });
  const SITE = 'Lucky|6,Brabus|14,Betsy|003,Onyx|15,Comfort FL|200,Eleganza|7,Favorit FL|,Elisse|042,Festa|';
  const HIST = [
    { who: 'Сотрудник 1', when: '15 декабря, 17:40', what: 'Elisse 042 вместо Ice 3', set: SITE, live: true },
    { who: 'Сотрудник 2', when: '11 декабря, 10:05', what: 'Добавлена девятая полоса: Festa', set: 'Lucky|6,Brabus|14,Betsy|003,Onyx|15,Comfort FL|200,Eleganza|7,Favorit FL|,Ice|3,Festa|' },
    { who: 'Сотрудник 1', when: '2 декабря, 16:20', what: 'Полосы разложены по цвету, от светлых к тёмным', set: 'Ice|3,Lucky|6,Betsy|003,Comfort FL|200,Favorit FL|,Brabus|14,Eleganza|7,Onyx|15' },
    { who: 'Сотрудник 2', when: '19 ноября, 12:30', what: 'Первый подбор: восемь полос', set: 'Lucky|6,Brabus|14,Betsy|003,Onyx|15,Comfort FL|200,Eleganza|7,Favorit FL|,Ice|3' },
  ];
  const H = { strips: mk(SITE), edit: -1, undo: null, fresh: -1, msg: '', f: { q: '', cat: 'all', open: null } };
  const MIN = 5, MAX = 12;
  const stCol = st => byName.get(st.c);
  const stShade = st => (st.s ? stCol(st).shades.find(x => x.label === st.s) : null);
  const stTitle = st => st.c + (st.s ? ' ' + st.s : '');
  function stPhoto(st) {
    const k = st.c + '|' + st.s;
    if (BIG[k]) return { url: new URL(BIG[k], location.href).href, pos: BIG_POS[k] || '' };
    const sh = stShade(st);
    return { url: src(sh ? sh.draped || sh.flat : stCol(st).photo), pos: '' };
  }

  function viewHero() {
    topT.innerHTML = '<b>Первый экран</b>';
    // числа в уменьшенном виде — из тех же данных, что список коллекций
    const nCols = plural(cols.length, 'коллекция', 'коллекции', 'коллекций'), nShades = plural(cols.reduce((n, c) => n + c.shades.length, 0), 'оттенок', 'оттенка', 'оттенков');
    view.innerHTML = `<div class="page-h"><div><p class="crumbs">Главная страница сайта</p><h1>Первый экран</h1>
        <p class="sub">Полосы ткани справа от заголовка. Нажмите на полосу, чтобы выбрать для неё ткань и оттенок.</p></div>
        <div class="acts"><button class="btn solid" type="button" id="h-save">Сохранить на сайт</button></div></div>
      <div class="two"><div>
        <section class="card"><div class="card-h"><div><h2>Как увидят на сайте</h2><p>Уменьшенный первый экран. Меняется сразу.</p></div></div>
          <div class="card-b"><div class="mini" id="mini"><div class="mini-hd"><img src="../v7/assets/brand/logo_white.svg" alt=""><span>Каталог</span><span>Цвета</span><span>Подбор</span><span>Где купить</span></div>
            <div class="mini-tx"><p>Fabric's · ткани и экокожа для мебели</p><h3>Шоурум тканей</h3><em id="mini-n">${nCols} и ${nShades}: велюр, шенилл, рогожка, экокожа, замша, искусственный мех и премиум.</em><i>Каталог</i><i>Подобрать ткань</i></div>
            <div class="strips" id="strips"></div></div>
            <div id="h-status"></div></div></section>
        <section class="card"><div class="card-h"><div><h2>Полосы по порядку</h2><p>Слева направо. Порядок меняется перетаскиванием или стрелками.</p></div></div>
          <ul class="rows" id="h-rows"></ul>
          <div class="rows-f"><button class="btn" type="button" id="h-add">${IC.plus}Добавить полосу</button><span class="muted" id="h-n"></span></div></section>
      </div>
      <div class="sticky" id="h-side"></div></div>`;
    renderHero();
    $('#strips').addEventListener('click', e => { const b = e.target.closest('.strip'); if (b) openPick(+b.dataset.i); });
    const rows = $('#h-rows');
    rows.addEventListener('click', e => {
      const li = e.target.closest('.row');
      if (!li) return;
      const i = +li.dataset.i, act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'l') moveStrip(i, -1);
      else if (act === 'r') moveStrip(i, 1);
      else if (act === 'x') dropStrip(i);
      else if (e.target.closest('.nm, .th')) openPick(i);
    });
    dnd(rows, '.row', (from, to) => { reorder(H.strips, from, to, 'edit', H); renderHero(); });
    $('#h-add').onclick = addStrip;
    $('#h-save').onclick = () => {
      HIST.forEach(x => { x.live = false; });
      HIST.unshift({ who: 'Сотрудник 1', when: 'только что', what: `Новый подбор, ${plural(H.strips.length, 'полоса', 'полосы', 'полос')}: ${H.strips.slice(0, 3).map(stTitle).join(', ')}…`, set: H.strips.map(st => st.c + '|' + st.s).join(','), live: true });
      H.strips.forEach(st => { delete st.n; });
      H.msg = '';
      closePick();
      toast('Первый экран сохранён на сайт', { sub: 'Посетители увидят новые полосы при следующем открытии страницы.' });
    };
  }
  function say(text, undo) { H.msg = text; H.msgUndo = !!undo; }
  function change(next, text) { H.undo = H.strips.map(st => ({ ...st })); H.strips = next; say(text, true); }
  function renderHero() {
    const strips = $('#strips');
    if (!strips) return;
    strips.innerHTML = H.strips.map((st, i) => {
      const p = stPhoto(st), c = stCol(st);
      return `<button type="button" class="strip${i === H.edit ? ' edit' : ''}${st.n ? ' new' : ''}${i === H.fresh ? ' fresh' : ''}" data-i="${i}" aria-label="Полоса ${i + 1}${st.n ? ', новая' : ''}: ${esc(stTitle(st))}. Выбрать ткань">`
        + `<img src="${esc(p.url)}" alt=""${p.pos ? ` style="object-position:${p.pos}"` : ''} draggable="false"><span class="k">${i + 1}</span>${st.n ? '<span class="lbl">новая</span>' : ''}<span class="n">${esc(c.name)}</span></button>`;
    }).join('');
    H.fresh = -1;
    $('#h-rows').innerHTML = H.strips.map((st, i) => {
      const p = stPhoto(st), c = stCol(st);
      return `<li class="row${i === H.edit ? ' edit' : ''}" data-i="${i}" draggable="true"><span class="grip" aria-hidden="true">${IC.grip}</span><span class="k">${i + 1}</span>
        <span class="th"><img src="${esc(p.url)}" alt="" loading="lazy" decoding="async"></span>
        <span class="nm"><b>${esc(stTitle(st))}${st.n ? ' <span class="pill new">новая</span>' : ''}</b><span>${esc(c.cat.toLowerCase())}${st.s ? '' : ' · коллекция целиком'}</span></span>
        <span class="bt"><button class="ibtn" type="button" data-act="l" title="Левее" aria-label="Левее"${i === 0 ? ' disabled' : ''}>${IC.up}</button><button class="ibtn" type="button" data-act="r" title="Правее" aria-label="Правее"${i === H.strips.length - 1 ? ' disabled' : ''}>${IC.down}</button><button class="ibtn" type="button" data-act="x" title="Убрать полосу" aria-label="Убрать полосу"${H.strips.length <= MIN ? ' disabled' : ''}>${IC.x}</button></span></li>`;
    }).join('');
    $('#h-n').textContent = `${plural(H.strips.length, 'полоса', 'полосы', 'полос')} (можно от ${MIN} до ${MAX})`;
    $('#h-add').disabled = H.strips.length >= MAX;
    $('#h-status').innerHTML = H.msg ? `<div class="status"><p>${esc(H.msg)}</p>${H.msgUndo && H.undo ? '<button class="btn sm" type="button" id="h-undo">Отменить</button>' : ''}</div>` : '';
    $('#h-undo')?.addEventListener('click', () => { H.strips = H.undo; H.undo = null; closePick(false); say('Прежний подбор возвращён.', false); renderHero(); });
    renderSide();
  }
  function addStrip() {
    if (H.strips.length >= MAX) return;
    closePick(false);
    H.fresh = H.strips.length;
    change([...H.strips, { ...H.strips[H.strips.length - 1], n: true }],
      `Добавлена полоса ${H.strips.length + 1}, она крайняя справа. Пока в ней та же ткань, что в соседней: нажмите на неё и выберите другую.`);
    renderHero();
  }
  function dropStrip(i) {
    if (H.strips.length <= MIN) return;
    const gone = stTitle(H.strips[i]);
    closePick(false);
    change(H.strips.filter((_, k) => k !== i), `Полоса ${i + 1} «${gone}» убрана.`);
    renderHero();
  }
  function moveStrip(i, d) {
    const j = i + d;
    if (j < 0 || j >= H.strips.length) return;
    [H.strips[i], H.strips[j]] = [H.strips[j], H.strips[i]];
    if (H.edit === i) H.edit = j; else if (H.edit === j) H.edit = i;
    renderHero();
  }
  function openPick(i) {
    H.edit = i;
    delete H.strips[i].n;   // для новой полосы открыли выбор — пометка «новая» больше не нужна
    H.f.open = H.strips[i].c;
    renderHero();
    if (matchMedia('(max-width: 1100px)').matches) $('#h-side').scrollIntoView({ block: 'start', behavior: DEMO ? 'auto' : 'smooth' });
    const cur = $('.pcol.cur'), pl = $('#plist');
    if (cur && pl) pl.scrollTop = cur.offsetTop - pl.offsetTop - 4;
  }
  function closePick(render = true) { H.edit = -1; if (render) renderHero(); }

  function renderSide() {
    const side = $('#h-side');
    if (H.edit < 0) {
      side.innerHTML = `<section class="card"><div class="card-h"><div><h2>Кто и когда менял</h2><p>«Вернуть» ставит прежний подбор в редактор. На сайт он попадёт после «Сохранить на сайт».</p></div></div>
        <div class="card-b" style="padding-top:4px;padding-bottom:4px"><ul class="hist">${HIST.map((h, i) => `<li><b>${esc(h.what)}</b><span>${esc(h.who)} · ${esc(h.when)}</span>${h.live ? '<span class="pill on">Сейчас на сайте</span>' : `<button class="btn sm" type="button" data-back="${i}">Вернуть</button>`}</li>`).join('')}</ul></div></section>`;
      side.onclick = e => {
        const b = e.target.closest('[data-back]');
        if (!b) return;
        const h = HIST[+b.dataset.back];
        change(mk(h.set), `Возвращён подбор от ${h.when}: ${plural(mk(h.set).length, 'полоса', 'полосы', 'полос')}. Чтобы он появился на сайте, нажмите «Сохранить на сайт».`);
        renderHero();
      };
      return;
    }
    const st = H.strips[H.edit], c = stCol(st), p = stPhoto(st);
    const [, text, num] = H.f.q.trim().match(/^(.*?)\s*(\d+)?$/);
    const q = norm(text);
    const list = cols.filter(x => (H.f.cat === 'all' || x.cat === H.f.cat) && (!q || norm(x.name).includes(q)))
      .map(x => ({ x, shades: num ? x.shades.filter(s => s.label.replace(/^0+/, '') === num.replace(/^0+/, '')) : x.shades })).filter(o => o.shades.length);
    side.innerHTML = `<section class="card"><div class="card-h"><div><h2>Полоса ${H.edit + 1} из ${H.strips.length}</h2><p>Нажмите на оттенок — полоса сразу поменяется.</p></div>
        <button class="btn sm" type="button" id="p-ok">Готово</button></div>
      <div class="card-b"><div class="pick-now"><span class="th"><img src="${esc(p.url)}" alt=""></span><div><b>${esc(stTitle(st))}</b><span>${esc(c.cat.toLowerCase())}</span></div></div>
        <div class="pick-f"><div class="search">${IC.search}<input class="in" id="p-q" type="search" placeholder="Brabus 14" value="${esc(H.f.q)}" aria-label="Поиск ткани"></div>
          <select class="sel" id="p-cat" aria-label="Раздел"><option value="all">Все разделы</option>${CATS.map(t => `<option${H.f.cat === t ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
        <div class="plist" id="plist">${list.map(({ x, shades }) => {
          const open = !!num || list.length === 1 || H.f.open === x.name;
          return `<div class="pcol${x.name === st.c ? ' cur' : ''}"><button type="button" class="pcol-h" data-col="${esc(x.name)}" aria-expanded="${open}"><img src="${esc(src(x.photo))}" alt="" loading="lazy"><b>${esc(x.name)}</b><span>${plural(shades.length, 'оттенок', 'оттенка', 'оттенков')}</span></button>`
            + (open ? `<div class="pshs">${shades.map(s => `<button type="button" class="psh" data-c="${esc(x.name)}" data-s="${esc(s.label)}" aria-pressed="${x.name === st.c && s.label === st.s}" title="${esc(x.name + ' ' + s.label)}"><span><img src="${esc(src(s.flat || s.draped))}" alt="" loading="lazy"></span><i>${esc(s.label)}</i></button>`).join('')}</div>` : '') + '</div>';
        }).join('') || '<p class="empty">Такой ткани не нашлось. Проверьте название и номер.</p>'}</div></div></section>`;
    $('#p-ok').onclick = () => closePick();
    const keep = fn => { const pl = $('#plist'), top = pl.scrollTop; fn(); const pl2 = $('#plist'); if (pl2) pl2.scrollTop = top; };
    $('#p-q').addEventListener('input', e => { H.f.q = e.target.value; renderSide(); const i = $('#p-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); });
    $('#p-cat').addEventListener('change', e => { H.f.cat = e.target.value; renderSide(); });
    side.onclick = e => {
      const sh = e.target.closest('.psh'), head = e.target.closest('.pcol-h');
      if (sh) {
        H.strips[H.edit] = { c: sh.dataset.c, s: sh.dataset.s };
        H.msg = '';
        keep(renderHero);
      } else if (head) {
        H.f.open = H.f.open === head.dataset.col ? null : head.dataset.col;
        keep(renderSide);
      }
    };
  }

  // перетаскивание строк списка (полосы, кадры)
  function dnd(box, sel, onMove) {
    let from = -1;
    box.addEventListener('dragstart', e => { const li = e.target.closest(sel); if (!li) return; from = +li.dataset.i; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(from)); });
    box.addEventListener('dragend', () => { $$(sel, box).forEach(x => x.classList.remove('drag', 'over')); from = -1; });
    box.addEventListener('dragover', e => { const li = e.target.closest(sel); if (!li || from < 0) return; e.preventDefault(); $$(sel, box).forEach(x => x.classList.toggle('over', x === li)); });
    box.addEventListener('drop', e => { const li = e.target.closest(sel); if (!li || from < 0) return; e.preventDefault(); const to = +li.dataset.i; if (to !== from) onMove(from, to); });
  }
  function reorder(arr, from, to, key, holder) {
    const [x] = arr.splice(from, 1);
    arr.splice(to, 0, x);
    if (holder && holder[key] === from) holder[key] = to;
    else if (holder && holder[key] > from && holder[key] <= to) holder[key]--;
    else if (holder && holder[key] < from && holder[key] >= to) holder[key]++;
  }

  // ═════════ Экран 3. Слайд-шоу мебели ═════════
  const SH = '../v7/assets/show/';
  const SS = {
    cur: 0, undo: null,
    list: [['brabus', 'Brabus', 'диван, велюр', 'Brabus'], ['onyx', 'Onyx', 'диван, велюр', 'Onyx'], ['festa-corner', 'Festa', 'угловой диван, шенилл', 'Festa'],
      ['soho', 'Soho', 'кресло, велюр', 'Soho'], ['palma', 'Palma', 'угловой диван, шенилл', 'Palma'], ['elisse', 'Elisse', 'кресло, велюр', 'Elisse'],
      ['picasso', 'Picasso', 'диван', ''], ['sky', 'Sky', 'стул, шенилл', 'Sky'], ['festa', 'Festa', 'модульный диван, шенилл', 'Festa'],
      ['tiffany', 'Tiffany', 'диван, велюр', 'Tiffany'], ['festa-chair', 'Festa', 'стул, шенилл', 'Festa']]
      .map(([f, name, sub, col]) => ({ img: SH + f + '-900.webp', name, sub, col, on: true })),
  };
  function viewSlides() {
    topT.innerHTML = '<b>Слайд-шоу мебели</b>';
    view.innerHTML = `<div class="page-h"><div><p class="crumbs">Главная страница сайта</p><h1>Слайд-шоу мебели</h1>
        <p class="sub">Блок «Наши ткани в интерьере»: фото мебели, подпись и коллекция, которая открывается по нажатию.</p></div>
        <div class="acts"><button class="btn solid" type="button" id="s-save">Сохранить на сайт</button></div></div>
      <div class="two wide-side"><div>
        <section class="card"><div class="card-h"><div><h2>Кадры по порядку</h2><p id="s-count"></p></div></div>
          <ul class="rows" id="s-rows"></ul>
          <div class="card-b" style="border-top:1px solid var(--line)"><div class="drop" id="s-drop"><span class="drop-i">${IC.upload}</span>
            <div class="drop-t"><b>Добавить фото</b><span>Перетащите сюда снимок мебели. Лучше горизонтальный 3 : 2, от 1800 точек по ширине.</span></div>
            <div class="acts"><label class="btn sm">Выбрать файл<input type="file" id="s-file" accept="image/*"></label><button class="btn sm" type="button" id="s-example">Показать на примере</button></div></div></div></section>
      </div>
      <div class="sticky"><section class="card"><div class="card-h"><div><h2>Так увидят на сайте</h2><p id="s-pv-note"></p></div></div>
        <div class="card-b"><div id="s-pv"></div></div></section></div></div>`;
    renderSlides();
    const rows = $('#s-rows');
    rows.addEventListener('click', e => {
      const li = e.target.closest('.srow');
      if (!li) return;
      const i = +li.dataset.i, act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'u') moveSlide(i, -1);
      else if (act === 'd') moveSlide(i, 1);
      else if (act === 'rm') { const sl = SS.list[i]; SS.undo = SS.list.slice(); SS.list.splice(i, 1); SS.cur = Math.min(SS.cur, SS.list.length - 1); renderSlides(); toast(`Кадр «${sl.name || 'без подписи'}» убран`, { undo: () => { SS.list = SS.undo; renderSlides(); } }); }
      else if (!e.target.closest('input, select, label')) { SS.cur = i; renderSlides(); }
    });
    rows.addEventListener('input', e => {
      const li = e.target.closest('.srow'), k = e.target.dataset.k;
      if (!li || !k) return;
      const sl = SS.list[+li.dataset.i];
      sl[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      if (k === 'col' && sl.col && !sl.name) { sl.name = sl.col; $('[data-k="name"]', li).value = sl.col; }
      SS.cur = +li.dataset.i;
      li.classList.toggle('off', !sl.on);
      $$('.srow', rows).forEach(x => x.classList.toggle('cur', x === li));
      renderPreview();
      renderCount();
    });
    dnd(rows, '.srow', (from, to) => { reorder(SS.list, from, to, 'cur', SS); renderSlides(); });
    const drop = $('#s-drop');
    ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); if (t === 'drop' || !drop.contains(e.relatedTarget)) drop.classList.remove('over'); }));
    drop.addEventListener('drop', e => { const f = [...e.dataTransfer.files].find(x => /^image\//.test(x.type)); if (f) addSlide({ img: URL.createObjectURL(f), name: '', sub: '', col: '', on: true }, f.name); else toast('Это не фото', { sub: 'Нужен файл .jpg, .png или .webp.', info: true }); });
    $('#s-file').addEventListener('change', e => { const f = e.target.files[0]; if (f) addSlide({ img: URL.createObjectURL(f), name: '', sub: '', col: '', on: true }, f.name); e.target.value = ''; });
    $('#s-example').onclick = addExampleSlide;
    $('#s-save').onclick = () => toast('Слайд-шоу сохранено на сайт', { sub: `${plural(SS.list.filter(s => s.on).length, 'кадр', 'кадра', 'кадров')} в показе. Посетители увидят их при следующем открытии страницы.` });
  }
  const addExampleSlide = () => addSlide({ img: '../v7/assets/room/brabus.jpg', name: 'Brabus', sub: 'диван, велюр', col: 'Brabus', on: true }, 'brabus-gostinaya.jpg');
  function addSlide(sl, fileName) {
    SS.undo = SS.list.slice();
    SS.list.forEach(s => { delete s.isNew; });
    SS.list.push({ ...sl, isNew: true });
    SS.cur = SS.list.length - 1;
    renderSlides();
    toast(`Кадр добавлен в конец, ${SS.list.length}-м`, { sub: (fileName ? fileName + '. ' : '') + 'Проверьте подпись и коллекцию.', undo: () => { SS.list = SS.undo; SS.cur = 0; renderSlides(); } });
    const row = $(`.srow[data-i="${SS.cur}"]`);
    row?.scrollIntoView({ block: 'center', behavior: DEMO ? 'auto' : 'smooth' });
  }
  function moveSlide(i, d) {
    const j = i + d;
    if (j < 0 || j >= SS.list.length) return;
    [SS.list[i], SS.list[j]] = [SS.list[j], SS.list[i]];
    SS.cur = j;
    renderSlides();
  }
  const renderCount = () => { const on = SS.list.filter(s => s.on).length; $('#s-count').textContent = `${plural(SS.list.length, 'кадр', 'кадра', 'кадров')}, в показе ${on}. Перетащите строку, чтобы поменять порядок.`; };
  function renderSlides() {
    // кадр без коллекции: на сайте под ним кнопка «Уточнить наличие» — так и подписано
    const opts = sl => `<option value="">${sl.name === 'Picasso' ? 'Нет в каталоге — «Уточнить наличие»' : '— выберите коллекцию —'}</option>` + cols.map(c => `<option${c.name === sl.col ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
    $('#s-rows').innerHTML = SS.list.map((sl, i) => `<li class="srow${i === SS.cur ? ' cur' : ''}${sl.on ? '' : ' off'}${sl.isNew ? ' is-new' : ''}" data-i="${i}" draggable="true">
        <span class="grip" aria-hidden="true">${IC.grip}</span>
        <span class="s-ph"><img src="${esc(new URL(sl.img, location.href).href)}" alt="" loading="lazy" decoding="async"><span class="k">${i + 1}</span></span>
        <div class="s-f"><div><label>Название на слайде</label><input class="in" data-k="name" value="${esc(sl.name)}" placeholder="Brabus"></div>
          <div class="sub"><label>Подпись</label><input class="in" data-k="sub" value="${esc(sl.sub)}" placeholder="диван, велюр"></div>
          <div class="wide"><label>Открывается по нажатию</label><select class="sel" data-k="col">${opts(sl)}</select></div></div>
        <div class="s-side"><label class="sw"><span>Показывать</span><input type="checkbox" data-k="on"${sl.on ? ' checked' : ''}></label>
          <span class="bt"><button class="ibtn" type="button" data-act="u" aria-label="Выше" title="Выше"${i === 0 ? ' disabled' : ''}>${IC.up}</button><button class="ibtn" type="button" data-act="d" aria-label="Ниже" title="Ниже"${i === SS.list.length - 1 ? ' disabled' : ''}>${IC.down}</button>${sl.isNew ? `<button class="ibtn" type="button" data-act="rm" aria-label="Убрать кадр" title="Убрать кадр">${IC.x}</button>` : ''}</span></div></li>`).join('');
    renderCount();
    renderPreview();
  }
  function renderPreview() {
    const sl = SS.list[SS.cur];
    const shown = SS.list.filter(s => s.on), pos = shown.indexOf(sl);
    $('#s-pv-note').textContent = sl.on ? `Кадр ${pos + 1} из ${shown.length} в показе` : 'Этот кадр выключен: на сайте его не видно';
    const c = byName.get(sl.col);
    $('#s-pv').innerHTML = `<div class="slide-pv"${sl.on ? '' : ' style="opacity:.45"'}><div class="tx"><p>Ткани в мебели</p><h3>Наши ткани в интерьере</h3>
        <b>${esc(sl.name || 'Название')}</b><span>${esc(sl.sub || 'подпись')}</span><i>${c ? 'Открыть коллекцию' : 'Уточнить наличие'}</i></div>
      <div class="im"><img src="${esc(new URL(sl.img, location.href).href)}" alt=""></div></div>
      <div class="pv-bar"><button class="ibtn" type="button" id="pv-prev" aria-label="Предыдущий кадр">${IC.up.replace('M12 19V5M6 11l6-6 6 6', 'M15 6l-6 6 6 6')}</button><button class="ibtn" type="button" id="pv-next" aria-label="Следующий кадр">${IC.up.replace('M12 19V5M6 11l6-6 6 6', 'M9 6l6 6-6 6')}</button>
        <span class="ticks">${shown.map(s => `<i${s === sl ? ' class="on"' : ''}></i>`).join('')}</span><span class="num">${sl.on ? `${pos + 1} / ${shown.length}` : '—'}</span></div>
      <p class="hint">${c ? `По нажатию откроется карточка ${esc(c.name)}.` : 'Коллекция не выбрана: на сайте под кнопкой «Уточнить наличие» будет подсказка, что наличие подскажет менеджер.'}</p>`;
    const step = d => { if (!shown.length) return; const k = sl.on ? pos : -1; SS.cur = SS.list.indexOf(shown[(k + d + shown.length) % shown.length]); $$('.srow').forEach((x, i) => x.classList.toggle('cur', i === SS.cur)); renderPreview(); };
    $('#pv-prev').onclick = () => step(-1);
    $('#pv-next').onclick = () => step(1);
  }

  // ═════════ Экран 4. Этикетка для хангера ═════════
  // size: a — 110 × 170, b — 80 × 123 (тот же вид), c — чёрный с шапкой 100 × 139 (второй вид, у экокожи)
  // у чёрного вида лист печати 130 × 139 мм — по ширине шапки; сам хангер подписан «100 × 139 мм, шапка 130 мм»
  const SIZES = { a: { t: '110 × 170 мм', w: 110, h: 170, cls: '' }, b: { t: '80 × 123 мм', w: 80, h: 123, cls: 's80' }, c: { t: '100 × 139 мм, шапка 130 мм', w: 130, h: 139, cls: 's100' } };
  const TIPS = 'Удаляйте пятна с обивки мебели поролоновой губкой с мыльной пеной, а затем просушите сухой салфеткой.\nНе используйте химические чистящие средства из нефтепродуктов.\nНельзя выжимать и отбеливать. Химчистка запрещена.\nДля очистки загрязнённой мебели используйте воду (до 40 °C) с мылом, затем просушите поверхность. Для сильных загрязнений можно использовать чистящие средства на водной основе.\nРегулярно очищайте пыль с мебели с помощью пылесоса, губки или мягкой щётки.';
  // cert — «Плашка о сертификате» у чёрного вида (по умолчанию включена, как на напечатанном); thick — «Толщина» у экокожи (по умолчанию пусто)
  const LB = { name: 'Brabus', sel: new Map(), type: new Map(), cert: new Map(), thick: new Map(), read: false, size: P.get('size') in SIZES ? P.get('size') : 'a', tips: TIPS };
  const maxP = () => (LB.size === 'c' ? 4 : 6);
  const selKey = c => c.name + '|' + (LB.size === 'c' ? 'c' : 'a');
  const BADGES = [['3', 'b-clean', 'EasyClean'], ['7', 'b-eco', 'eco'], ['31', 'b-horeca', 'HoReCa']];
  const fixComp = s => String(s || '').replace(/(\d+\s?%\s?)([А-ЯЁ])/g, (m, a, b) => a + b.toLowerCase()).replace(/^([А-ЯЁ])([а-яё]+)(\s+\d)/, (m, a, b, d) => a.toLowerCase() + b + d);
  const fixDens = s => String(s || '').replace(/\s*гр\/м\.?\s*кв\.?/i, ' г/м²');
  const defType = c => (c.cat === 'Искусственный мех' ? 'Экомех' : c.cat);
  function viewLabel(c) {
    c = c || byName.get('Brabus');
    LB.name = c.name;
    const MAXP = maxP(), key = selKey(c);
    if (!LB.sel.has(key)) LB.sel.set(key, c.adv.filter(id => LB.size !== 'c' || !BADGES.some(b => b[0] === id)).slice(0, MAXP));
    if (!LB.type.has(c.name)) LB.type.set(c.name, defType(c));
    history.replaceState(null, '', location.pathname + location.search + '#label/' + encodeURIComponent(c.name));
    topT.innerHTML = '<b>Этикетка для хангера</b>';
    const addr = qrAddr(c), cap = LB.size === 'c';
    const badges = BADGES.filter(b => c.adv.includes(b[0]));
    view.innerHTML = `<div class="page-h"><div><p class="crumbs">Каталог</p><h1>Этикетка для хангера</h1>
        <p class="sub">Две стороны хангера в размер для печати. Данные берутся из карточки коллекции.</p></div>
        <div class="acts"><a class="btn" href="${colHash(c)}">Карточка ${esc(c.name)}</a><button class="btn solid" type="button" id="l-pdf">${IC.print}Скачать PDF для печати</button></div></div>
      <div class="lab-grid"><div class="lab-set">
        <section class="card"><div class="card-b fields" style="grid-template-columns:1fr">
          <div class="f"><label for="l-col">Коллекция</label><select class="sel" id="l-col">${CATS.map(t => `<optgroup label="${esc(t)}">${cols.filter(x => x.cat === t).map(x => `<option${x === c ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select></div>
          <div class="f"><span>Размер и вид</span><div class="sizes" id="l-sizes">
            <button class="size" type="button" data-size="a" aria-pressed="${LB.size === 'a'}">110 × 170 мм<small>тёмный, мятная печать</small></button>
            <button class="size" type="button" data-size="b" aria-pressed="${LB.size === 'b'}">80 × 123 мм<small>тёмный, мятная печать</small></button>
            <button class="size" type="button" data-size="c" aria-pressed="${LB.size === 'c'}">100 × 139 мм<small>чёрный, шапка 130 мм</small></button></div></div>
        </div></section>
        <section class="card"><div class="card-h"><div><h2>Лицевая сторона</h2><p>Состав, стойкость и плотность — из <a href="${colHash(c)}">карточки коллекции</a>.</p></div></div>
          <div class="card-b fields f2">
            ${cap ? '' : `<div class="f wide"><label for="l-type">Тип ткани</label><input class="in" id="l-type" value="${esc(LB.type.get(c.name))}"><p class="hint">Можно написать по-своему, например «Экомех».</p></div>`}
            <div class="f"><span>Стойкость</span><input class="in" readonly value="${esc(c.specs.martindale)}"></div>
            <div class="f"><span>Плотность</span><input class="in" readonly value="${esc(fixDens(c.specs.density))}"></div>
            <div class="f wide"><span>Состав</span><input class="in" readonly value="${esc(fixComp(c.specs.composition))}"></div>
            ${cap ? `<div class="f wide"><label for="l-thick">Толщина</label><input class="in" id="l-thick" value="${esc(LB.thick.get(c.name) || '')}" placeholder="например, 1,1 мм"><p class="hint">Для экокожи. Если заполнено, на хангере вместо «Плотности» печатается «Толщина».</p></div>
            <div class="f wide"><label class="sw" style="border:0;padding:0;min-height:0"><span>Плашка о сертификате<small>${c.docs.certificate ? 'Сертификат загружен в карточке коллекции.' : 'В карточке сертификат не загружен. Плашка всё равно печатается, пока переключатель включён.'}</small></span><input type="checkbox" id="l-cert"${LB.cert.get(c.name) !== false ? ' checked' : ''}></label></div>` : ''}
            ${cap ? `<div class="f wide"><span>Цветные плашки над названием</span><p class="hint" style="margin-top:0">${badges.length ? badges.map(b => b[2]).join(', ') + ' — ставятся сами по свойствам коллекции' : 'У коллекции нет свойств для плашек (лёгкая чистка, экологичность, для кафе и офисов)'}</p></div>` : ''}
          </div></section>
        <section class="card"><div class="card-h"><div><h2>Свойства на хангере</h2><p>Отмечено <span class="count" id="l-n"></span> из ${MAXP}. Список — из свойств коллекции.</p></div></div>
          <div class="card-b"><div class="checks" id="l-props" style="grid-template-columns:1fr">${c.adv.filter(id => !cap || !BADGES.some(b => b[0] === id)).map(id => `<label class="ck"><input type="checkbox" value="${id}">${icon('f' + id)}<span>${esc(X.props[id])}</span></label>`).join('') || '<p class="muted">У коллекции не отмечено ни одного свойства.</p>'}</div>
            <p class="limit" id="l-limit" hidden>На этот хангер помещается ${cap ? 'четыре свойства' : 'шесть свойств'}. Чтобы отметить другое, снимите одно из отмеченных.</p></div></section>
        <section class="card"><div class="card-h"><div><h2>Уход — на обороте</h2><p>${plural(c.care.length, 'пункт', 'пункта', 'пунктов')} из карточки коллекции.</p></div></div>
          <div class="card-b"><ul class="carelist">${c.care.map(id => `<li>${icon('c' + id)}${esc(X.care[id])}</li>`).join('')}</ul>
          ${cap ? `<div class="f" style="margin-top:16px"><label for="l-tips">Рекомендации по уходу</label><textarea class="ta" id="l-tips">${esc(LB.tips)}</textarea><p class="hint">Каждый пункт — с новой строки. Текст взят с нынешнего хангера Bellagio.</p></div>` : ''}</div></section>
        <section class="card"><div class="card-h"><h2>QR-код</h2></div><div class="card-b"><p class="qr-addr" id="l-addr">${esc(addr)}</p><p>после переезда — адрес нового сайта</p></div></section>
      </div>
      <div><section class="card"><div class="card-b hang-wrap">
        <div class="hang-bar"><label class="sw"><span>Показать оборот как читается<small>На хангере оборот напечатан вверх ногами: хангер перекидывается через верх.</small></span><input type="checkbox" id="l-read"${LB.read ? ' checked' : ''}></label></div>
        <div class="hangs ${SIZES[LB.size].cls}" id="hangs"></div>
        <p class="hang-note">Данные и значки берутся из карточки коллекции на сайте. На уже напечатанных хангерах часть названий другая.</p></div></section></div></div>`;
    renderHang(c);
    const box = $('#l-props');
    const sync = () => {
      const sel = LB.sel.get(key);
      $$('input', box).forEach(i => { i.checked = sel.includes(i.value); i.closest('.ck').classList.toggle('locked', !i.checked && sel.length >= MAXP); });
      $('#l-n').textContent = sel.length;
      $('#l-limit').hidden = sel.length < MAXP;
    };
    sync();
    box.addEventListener('click', e => {
      const i = e.target.closest('input');
      if (!i) return;
      const sel = LB.sel.get(key);
      if (i.checked && sel.length >= MAXP) {   // лишнее не отмечается: подсказка вздрагивает
        e.preventDefault();
        const lim = $('#l-limit');
        lim.hidden = false;
        lim.classList.remove('flash'); void lim.offsetWidth; lim.classList.add('flash');
        return;
      }
      LB.sel.set(key, i.checked ? c.adv.filter(id => sel.includes(id) || id === i.value) : sel.filter(id => id !== i.value));
      sync();
      renderHang(c);
    });
    $('#l-col').addEventListener('change', e => go('#label/' + encodeURIComponent(e.target.value)));
    $('#l-sizes').addEventListener('click', e => { const b = e.target.closest('[data-size]'); if (b && b.dataset.size !== LB.size) { LB.size = b.dataset.size; viewLabel(c); } });
    $('#l-type')?.addEventListener('input', e => { LB.type.set(c.name, e.target.value); renderHang(c); });
    $('#l-tips')?.addEventListener('input', e => { LB.tips = e.target.value; renderHang(c); });
    $('#l-thick')?.addEventListener('input', e => { LB.thick.set(c.name, e.target.value); renderHang(c); });
    $('#l-cert')?.addEventListener('change', e => { LB.cert.set(c.name, e.target.checked); renderHang(c); });
    $('#l-read').addEventListener('change', e => { LB.read = e.target.checked; renderHang(c); });
    $('#l-pdf').onclick = () => {
      const s = SIZES[LB.size];
      toast('Откроется печать', { sub: `Выберите «Сохранить как PDF». Страницы уже в размере ${LB.size === 'c' ? '130 × 139 мм, по ширине шапки' : s.t}: лицо и оборот, оборот перевёрнут, как на хангере.`, info: true, ms: 9000 });
      setTimeout(() => window.print(), 600);
    };
  }
  // размер страницы печати — под выбранный хангер
  function pageSize() {
    const s = SIZES[LB.size];
    let st = $('#page-size');
    if (!st) { st = document.createElement('style'); st.id = 'page-size'; document.head.append(st); }
    st.textContent = `@media print { @page { size: ${s.w}mm ${s.h}mm; margin: 0; } }`;
  }
  function renderHang(c) {
    pageSize();
    const sp = c.specs, sel = LB.sel.get(selKey(c)), addr = qrAddr(c), s = SIZES[LB.size];
    const side = s.t;
    if (LB.size === 'c') {
      const badges = BADGES.filter(b => c.adv.includes(b[0]));
      const tips = LB.tips.split('\n').map(x => x.trim()).filter(Boolean);
      const thick = (LB.thick.get(c.name) || '').trim(), cert = LB.cert.get(c.name) !== false;
      $('#hangs').innerHTML = `<div class="hang-c"><div class="hang cap" id="h-front"><div class="cap-top"><i></i><i></i></div><div class="cap-body"><div class="cap-in">
          <div class="c-badges">${badges.map(b => `<span class="${b[1]}">${b[2]}</span>`).join('')}</div>
          <div class="c-name" id="h-name">${esc(c.name)}</div>
          <div class="c-qr" id="h-qr">${window.FFM_QR.svg(addr, { fg: '#1f1f1f', quiet: 0, title: 'QR-код: ' + addr })}</div>
          <div class="c-rows"><span>Состав ткани:</span><span>${esc(fixComp(sp.composition))}</span>${thick ? `<span>Толщина:</span><span>${esc(thick)}</span>` : `<span>Плотность:</span><span>${esc(fixDens(sp.density))}</span>`}<span>Стойкость:</span><span>${esc(sp.martindale)}</span></div>
          <div class="c-icons">${sel.map(id => `<div>${icon('f' + id)}<span>${esc(X.props[id])}</span></div>`).join('')}</div>
        </div></div></div><span>Лицевая сторона · ${side}</span></div>
        <div class="hang-c"><div class="hang cap${LB.read ? ' turn' : ''}" id="h-back"><div class="cap-top"><i></i><i></i></div><div class="cap-body"><div class="cap-in inv">
          ${cert ? '<div class="c-cert" id="h-cert"><b>Коллекция имеет международный сертификат качества</b>подтверждающий технические характеристики и соответствие нормам безопасности и экологичности</div>' : ''}
          <div class="c-care"${cert ? '' : ' style="top:calc(var(--u) * 8)"'}>${c.care.map(id => `<div>${icon('c' + id)}<span>${esc(X.care[id])}</span></div>`).join('')}</div>
          <div class="c-tips"><b>Рекомендации по уходу за мебельной тканью:</b>${tips.map((t, i) => `<p>${i + 1}. ${esc(t)}</p>`).join('')}</div>
        </div></div></div><span>Оборот${LB.read ? ' — как читается' : ' — как печатается'}</span></div>`;
    } else {
      $('#hangs').innerHTML = `<div class="hang-c"><div class="hang" id="h-front">
        <i class="h-line"></i>
        <div class="h-rows"><p>Тип ткани: ${esc(LB.type.get(c.name))}</p><p>Стойкость: ${esc(sp.martindale)}</p><p>Состав: ${esc(fixComp(sp.composition))}</p><p>Плотность: ${esc(fixDens(sp.density))}</p></div>
        <div class="h-icons">${sel.map(id => `<div>${icon('f' + id)}<span>${esc(X.props[id])}</span></div>`).join('')}</div>
        <div class="h-name" id="h-name">${esc(c.name)}</div>
        <div class="h-qr" id="h-qr">${window.FFM_QR.svg(addr, { fg: '#a6d8c4', quiet: 0, title: 'QR-код: ' + addr })}</div>
      </div><span>Лицевая сторона · ${side}</span></div>
      <div class="hang-c"><div class="hang back-print${LB.read ? '' : ' flip'}" id="h-back"><div class="h-back">
        <div class="h-care">${c.care.map(id => `<div>${icon('c' + id)}<span>${esc(X.care[id])}</span></div>`).join('')}</div>
        <i class="h-blank"></i><p class="h-note">Оттенок ткани может отличаться в зависимости от партии поставки</p><i class="h-line"></i></div>
      </div><span>Оборот${LB.read ? ' — как читается' : ' — как печатается'}</span></div>`;
    }
    // длинное название уменьшается, чтобы не залезть на QR-код и не выйти за край
    // мерить заново, когда догрузятся шрифты: у Forum и Jost другая ширина букв, чем у запасных
    const nm = $('#h-name'), base = LB.size === 'c' ? 9.5 : 13;
    const fit = () => {
      if (!nm.isConnected) return;
      nm.style.fontSize = '';
      if (nm.scrollWidth > nm.clientWidth) nm.style.fontSize = `calc(var(--u) * ${(base * nm.clientWidth / nm.scrollWidth * 0.98).toFixed(2)})`;
    };
    requestAnimationFrame(fit);
    document.fonts?.ready.then(() => requestAnimationFrame(fit));
  }

  // ── запуск и адреса показа ──
  addEventListener('hashchange', route);
  const DEMO_HASH = { drop: '#collection/Brabus', qr: '#collection/Brabus', newstrip: '#hero', pick: '#hero', six: '#label/Grizzly', slide: '#slides', thick: '#label/Bellagio' };
  if (DEMO_HASH[DEMO] && !location.hash) history.replaceState(null, '', location.pathname + location.search + DEMO_HASH[DEMO]);
  // ?demo=thick — чёрный хангер с заполненной «Толщиной» и выключенной плашкой о сертификате
  if (DEMO === 'thick') { LB.size = 'c'; LB.thick.set('Bellagio', '1,1 мм'); LB.cert.set('Bellagio', false); }
  route();
  if (DEMO === 'drop') applyFiles(byName.get(decodeURIComponent(location.hash.split('/')[1] || 'Brabus')) || byName.get('Brabus'), exampleFiles(byName.get('Brabus')), true);
  if (DEMO === 'qr') openQR(byName.get('Brabus'));
  if (DEMO === 'newstrip') addStrip();
  if (DEMO === 'pick') openPick(2);
  if (DEMO === 'slide') addExampleSlide();
  if (DEMO === 'menu') setMenu(true);
  if (DEMO === 'six') {
    const c = byName.get(LB.name), sel = LB.sel.get(selKey(c));
    if (sel.length >= maxP()) { const free = $$('#l-props input').find(i => !i.checked); free?.click(); }
  }
  // для проверки макета снаружи: разбор имён файлов и адрес QR
  window.FFM_ADMIN_TEST = { parseName: (n, col) => parseName(n, byName.get(col)), qrAddr: n => qrAddr(byName.get(n)) };
})();
