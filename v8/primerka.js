(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (t, c, h = '') => Object.assign(document.createElement(t), { className: c, innerHTML: h });
  const PAGE = location.protocol === 'file:' ? '../fitting_trial/preview_all/site.html' : 'fit/site.html', FITS = window.PRIMERKA_FITS, COVERS = new Set(window.PRIMERKA_COVERS), STICKER = new Set(['avenir-plus', 'bellagio', 'como', 'grizzly', 'urban']), still = matchMedia('(prefers-reduced-motion: reduce)'), data = window.FFM_COLLECTIONS, slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), same = (a, b) => String(a).replace(/^0+/, '').toLowerCase() === String(b).replace(/^0+/, '').toLowerCase();
  const plural = (n, a, b, c) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c}`;
  const box = $('#ffm-detail'), fig = $('.ffm-visual', box), photo = $('#ffm-photo'), modes = $('.ffm-photo-modes', box), info = $('.ffm-info', box);
  let on = false, frame = null, ready = false, state = null, sets = null, quiet = false, seen = null, after = null;

  const view = el('button', 'pr-view', 'На мебели'); view.type = 'button'; view.setAttribute('aria-pressed', 'false'); modes.append(view);
  const wait = el('p', 'pr-wait', 'Мебель загружается'), room = el('div', 'pr-room'); wait.hidden = true; fig.append(wait, room);

  const top = el('div', 'pr-top'), eye = $('.ffm-eyebrow', info), h2 = $('#ffm-name'), door = el('button', 'pr-stage', '<span class="pr-scene"><img alt=""><img alt=""></span><small></small>'); door.type = 'button';
  eye.before(top); const words = el('div', 'pr-name'); words.append(eye, h2); top.append(words, door);
  const id = () => seen && `${slug(seen.name)}-${String(seen.label).replace(/^0+(?=\d)/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, fits = () => !!seen && !!FITS[slug(seen.name)]?.some(n => same(n, seen.label));
  new MutationObserver(() => { const n = h2.textContent.length; h2.classList.toggle('mid', n > 6 && n < 10); h2.classList.toggle('long', n > 9); }).observe(h2, { childList: true, characterData: true, subtree: true });
  let turn = 0, live = '', fresh = true;
  function scene() {
    const can = fits(); door.hidden = !can && !on; view.hidden = !can && !on; if (door.hidden) return;
    const src = on ? photo.currentSrc || photo.src : live || `stand/${id()}.webp`, [a, b] = $$('img', door), now = a.classList.contains('on') ? a : b, next = now === a ? b : a, my = ++turn;
    $('small', door).textContent = on ? 'Фото ткани' : 'На мебели'; door.setAttribute('aria-label', on ? 'Показать фото ткани' : `Посмотреть ${seen.name} ${seen.label} на мебели`); door.classList.toggle('photo', on);
    if (now.getAttribute('src') === src) return; next.src = src; next.decode().catch(() => {}).then(() => { if (my !== turn) return; next.classList.add('on'); now.classList.remove('on'); });
  }
  const ROWS = () => innerWidth > 800 ? innerHeight < 480 ? [44, 44, 0] : [98, 106, box.querySelector('.ffm-visual figcaption').offsetHeight] : [66, 62, 0];
  let wide = 440 / 290;
  function fly(src) {
    if (still.matches) return null; const a = $('.pr-scene', door).getBoundingClientRect(), f = fig.getBoundingClientRect(), [up, down, cap] = ROWS(), h = innerWidth > 800 ? f.height - cap : Math.min(innerHeight * .46, 392), w = f.width, room = h - up - down, k = live ? w / wide / room > 1 ? room * wide : w : 440 * Math.min(w / 440, room / 290), to = { w: k, h: k / (live ? wide : 440 / 290) }; to.x = f.left + (w - to.w) / 2; to.y = f.top + up + (room - to.h) / 2;
    const x = el('img', 'pr-fly'); x.src = src; x.alt = ''; Object.assign(x.style, { left: to.x + 'px', top: to.y + 'px', width: to.w + 'px', height: to.h + 'px' }); box.append(x);
    const s = Math.min(a.width / to.w, a.height / to.h); x.animate([{ transform: `translate(${a.left - to.x}px,${a.top - to.y}px) scale(${s})` }, { transform: 'none' }], { duration: 950, easing: 'cubic-bezier(.3,.9,.25,1)' }); return x;
  }

  const strip = () => { const s = $('#ffm-shades'), b = $('[aria-pressed=true]', s); if (b && s.scrollWidth > s.clientWidth + 4) s.scrollTo({ left: b.offsetLeft - s.offsetLeft - (s.clientWidth - b.offsetWidth) / 2, behavior: on ? 'smooth' : 'auto' }); };

  const parts = el('div', 'pr-parts'); parts.setAttribute('role', 'group'); parts.setAttribute('aria-label', 'Что обиваем');
  const all = el('button', 'pr-all', '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M0 0h6v6H0zM8 0h6v6H8zM0 8h6v6H0zM8 8h6v6H8z"/></svg>Выбрать другую ткань'); all.type = 'button';
  const cat = el('div', 'pr-cat'); cat.hidden = true;
  const send = el('button', 'ffm-secondary pr-send', 'Отправить вариант'); send.type = 'button';
  const lic = el('p', 'ffm-footnote pr-lic');
  info.prepend(parts); $('.ffm-collection-label', info).before(all); info.append(cat); $('.ffm-actions', info).append(send); $('.ffm-footnote', info).after(lic);

  const tell = o => frame && frame.contentWindow.postMessage({ to: 1, ...o }, '*');

  const full = el('button', 'pr-full', '<svg viewBox="0 0 18 18" aria-hidden="true"><path class="o" d="M11 3h4v4M15 3l-5.200 5.200M7 15H3v-4M3 15l5.200-5.200"/><path class="c" d="M14.200 7.700h-3.900V3.800M10.300 7.700l5-5M3.800 10.300h3.900v3.900M7.700 10.300l-5 5"/></svg>'), bar = el('div', 'pr-bar', '<div class="pr-colours" role="group" aria-label="Цвета"></div>'), row = bar.firstChild; full.type = 'button'; room.append(full, bar);
  let big = false, busy = 0, small = null, gate = null, glides = [];
  const own = () => $$('#ffm-shades .ffm-shade'), names = () => { full.title = big ? 'Вернуть окно' : 'Развернуть'; full.setAttribute('aria-label', full.title); }; names();
  function palette() {
    if (!big || !seen) return; const B = own(), n = B.length;
    if (row.dataset.of !== seen.name) { row.dataset.of = seen.name; row.replaceChildren(...B.map(b => { const x = el('button', ''), i = el('img', ''); x.type = 'button'; i.alt = ''; i.src = $('img', b).src; x.append(i); x.title = `${seen.name} ${b.textContent.trim()}`; x.setAttribute('aria-label', x.title); return x; })); }
    [...row.children].forEach((x, i) => x.setAttribute('aria-pressed', B[i].getAttribute('aria-pressed')));
    if (innerWidth > 800 && innerHeight > 480) { const free = innerWidth - 68 - parts.offsetWidth - 40, one = free / n - 9; row.style.setProperty('--s', Math.floor(Math.max(24, Math.min(44, one >= 26 ? one : Math.min(34, free / Math.ceil(n / 2) - 9)))) + 'px'); }
    else { const x = $('[aria-pressed=true]', row); row.style.removeProperty('--s'); if (x) row.scrollTo({ left: x.offsetLeft - row.offsetLeft - (row.clientWidth - x.offsetWidth) / 2, behavior: 'smooth' }); }
    tell({ bar: bar.offsetHeight });
  }
  const MOVE = { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }, cut = r => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`, ALL = 'inset(0px 0px 0px 0px)';
  const answer = () => Promise.race([new Promise(ok => { gate = () => ok(true); }), new Promise(ok => setTimeout(ok, 2500))]), still2 = () => { glides.forEach(a => a.cancel()); glides = []; };
  async function whole(v) {
    if (v === big || busy || v && !(on && ready)) return; const my = busy = performance.now(), quick = still.matches; big = v; names(); info.inert = v; box.classList.toggle('pr-wide', v);
    if (v) {
      small = { w: innerWidth, h: innerHeight, r: room.getBoundingClientRect(), b: full.getBoundingClientRect() }; bar.prepend(parts); palette(); const armed = answer(); tell({ big: 'arm', at: [small.r.left, small.r.top], bar: bar.offsetHeight }); const yes = await armed; if (busy !== my) return; if (!yes) { wholeOff(); return; }
      box.classList.add('pr-big'); if (!quick) { const f = full.getBoundingClientRect(); glides = [room.animate([{ clipPath: cut(small.r) }, { clipPath: ALL }], MOVE), full.animate([{ transform: `translate(${small.b.left - f.left}px,${small.b.top - f.top}px)` }, { transform: 'none' }], MOVE)]; await glides[0].finished.catch(() => {}); if (busy !== my) return; still2(); }
    } else {
      setTimeout(() => { if (!big) info.prepend(parts); }, 240);
      if (!quick && small.w === innerWidth && small.h === innerHeight) { const f = full.getBoundingClientRect(), landed = answer(); glides = [room.animate([{ clipPath: ALL }, { clipPath: cut(small.r) }], MOVE), full.animate([{ transform: 'none' }, { transform: `translate(${small.b.left - f.left}px,${small.b.top - f.top}px)` }], MOVE)]; tell({ big: 'back' }); await landed; if (busy !== my) return; }
      box.classList.remove('pr-big'); still2(); tell({ big: 'off' });
    }
    busy = 0;
  }
  function wholeOff() { if (!big && !busy) return; busy = 0; big = false; names(); info.inert = false; box.classList.remove('pr-wide', 'pr-big'); still2(); info.prepend(parts); tell({ big: 'off' }); }
  full.addEventListener('click', () => whole(!big)); addEventListener('resize', palette);
  row.addEventListener('click', e => { const i = [...row.children].indexOf(e.target.closest('button')); if (i >= 0) own()[i].click(); });
  box.addEventListener('cancel', e => { if (big || busy) { e.preventDefault(); whole(false); } });
  const fon = () => { const f = document.documentElement.dataset.fon; return /^(white|green)$/.test(f) ? f : 'black'; };
  const has = (name, label) => sets && sets.some(s => s.id === slug(name) && (!label || s.n.some(n => same(n, label))));

  function look() {
    const p = state.parts.find(p => p.on) || state.parts[0], c = data.find(c => slug(c.name) === p.set);
    if (!c) return; if (seen && seen.name === c.name && same(seen.label, p.n)) return;
    quiet = true; window.FFMSelection.open(c.name, p.n); quiet = false; view.setAttribute('aria-pressed', 'true'); $$('[data-photo]', modes).forEach(b => b.setAttribute('aria-pressed', 'false'));
  }
  function face() {
    box.classList.toggle('pr', on); view.setAttribute('aria-pressed', String(on)); wait.hidden = !on || ready; if (frame) frame.classList.toggle('on', on && ready);
    setTimeout(strip, 0); if (on) $$('[data-photo]', modes).forEach(b => b.setAttribute('aria-pressed', 'false'));
    if (!on) list(false);
    scene(); if (!state) return;
    parts.innerHTML = state.parts.map(p => { const c = data.find(c => slug(c.name) === p.set), s = c && c.shades.find(s => same(s.label, p.n)); return `<button type="button" data-slot="${p.slot}" aria-pressed="${p.on}">${s ? `<img src="${new URL(s.flat, new URL('../shared/', location.href)).href}" alt="">` : ''}<span><small>${p.what}</small><b>${p.name} ${p.n}</b></span></button>`; }).join('');
    parts.classList.toggle('two', state.parts.length > 1); palette(); scene(); lic.textContent = `3D-модель: ${state.credit}, CC BY 4.0, обивка заменена.`;
  }
  function enter(name, label, then) {
    on = true; after = then || null;
    if (!frame) { frame = el('iframe', 'pr-frame'); frame.title = 'Примерка на мебели'; const id = `${slug(name)}-${String(label).replace(/^0+(?=\d)/, '').toLowerCase()}`; frame.src = `${PAGE}?in=site&s=ab88494a&v=${window.FIT_GIFT || `corner.${id}.${id}.one.day.${fon()}`}`; room.prepend(frame); }
    else tell({ one: slug(name), n: label, fon: fon() });
    face(); if (ready && after) { after(); after = null; }
  }
  function leave() { if (!on) return; wholeOff(); on = false; if (ready) tell({ snap: 1 }); face(); }

  addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || !e.data || !e.data.fit) return; const m = e.data;
    if (m.armed || m.landed) { gate?.(); return; }
    if (m.esc) { if (big || busy) whole(false); else box.close(); return; }
    if (m.sets) { sets = m.sets; ready = true; }
    if (m.shot) { if (!on) { live = m.shot; wide = m.wide; scene(); } return; }
    if (m.parts) { state = m; if (on) look(); if (on && !cat.hidden) { const p = m.parts.find(p => p.on) || m.parts[0]; $('.pr-back span', cat).textContent = `${p.name} ${p.n}`; $$('.pr-grid .card', cat).forEach(c => c.setAttribute('aria-pressed', String(c.dataset.set === p.set))); } }
    face(); if (ready && after) { after(); after = null; }
  });
  const open = () => { if (on || !fits()) return; const x = fly(live || `stand/${id()}.webp`); if (live) { on = true; after = null; face(); tell({ fon: fon() }); } else enter(seen.name, seen.label); if (innerWidth <= 800) box.scrollTo({ top: 0 }); if (!x) return; box.classList.add('pr-flying'); const t0 = Date.now(), look = setInterval(() => { if (on && !(ready && Date.now() - t0 > 1000) && Date.now() - t0 < 12000) return; clearInterval(look); box.classList.remove('pr-flying'); x.classList.add('gone'); setTimeout(() => x.remove(), 800); }, 60); };
  view.addEventListener('click', open); door.addEventListener('click', () => on ? leave() : open());
  modes.addEventListener('click', e => { if (e.target.closest('[data-photo]')) leave(); });
  box.addEventListener('close', () => { leave(); fresh = true; });
  box.addEventListener('ffm:shade-change', e => { seen = e.detail; setTimeout(palette, 0); setTimeout(scene, on ? 60 : 0); setTimeout(strip, 0); if (!on && ready && !quiet) { if (fits()) tell({ [!fresh && state && state.parts.length > 1 ? 'wear' : 'one']: slug(seen.name), n: seen.label, snap: 1 }); else live = ''; } fresh = false; if (!on || quiet) return; if (sets && !has(seen.name, seen.label)) { $('#ffm-detail-status').textContent = `${seen.name} ${seen.label} в примерке пока нет.`; return; } tell({ wear: slug(seen.name), n: seen.label }); });
  parts.addEventListener('click', e => { const b = e.target.closest('button'); if (b) tell({ slot: b.dataset.slot }); });
  send.addEventListener('click', async () => { const s = $('#ffm-detail-status'); try { await navigator.clipboard.writeText(state.link); s.textContent = 'Ссылка на ваш вариант скопирована.'; } catch { s.textContent = state.link; } });

  const KINDS = $$('#rails .rail').filter(r => !/Новинки/.test($('h3', r).textContent)).map(r => ({ name: $('h3', r).textContent.trim(), cards: $$('.card[data-collection]', r).map(c => c.outerHTML) }));
  const rails = () => KINDS.map(g => ({ name: g.name, cards: g.cards.map(h => el('div', '', h).firstElementChild) }));
  const far = (a, b) => a && b ? .5 * (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 : 1e9;
  function list(open) {
    cat.hidden = !open; box.classList.toggle('pr-list', open); if (!open) { cat.innerHTML = ''; return; }
    const now = on && state ? state.parts.find(p => p.on) || state.parts[0] : { set: slug(seen.name), name: seen.name, n: seen.label, what: '' }, two = on && state && state.parts.length > 1, G = rails().map(g => ({ ...g, cards: g.cards.filter(c => !on || FITS[slug(c.dataset.collection)]) })).filter(g => g.cards.length);
    cat.innerHTML = `<div class="pr-head"><button type="button" class="pr-back" aria-label="Назад к ткани"><svg viewBox="0 0 15 15" aria-hidden="true"><path d="M9.5 1.500 3.500 7.500l6 6"/></svg><span>${now.name} ${now.n}</span></button><h2>${two ? 'Ткань: ' + now.what.toLowerCase() : 'Выберите ткань'}</h2>
      <div class="pr-kinds" role="group" aria-label="Виды ткани">${G.map((g, i) => `<button type="button" data-g="${i}" aria-pressed="${!i}">${g.name}</button>`).join('')}</div></div>`
      + G.map((g, i) => `<section data-g="${i}"><h3>${g.name}<small>${plural(g.cards.length, 'коллекция', 'коллекции', 'коллекций')}</small></h3><div class="pr-grid"></div></section>`).join('');
    G.forEach((g, i) => { const to = $(`section[data-g="${i}"] .pr-grid`, cat); g.cards.forEach(c => { const x = c, id = slug(c.dataset.collection), n = on ? FITS[id].length : data.find(d => d.name === c.dataset.collection).shades.length; x.dataset.set = id; x.dataset.name = c.dataset.collection; x.removeAttribute('data-collection'); x.classList.remove('is-in', 'in'); $('.card-t>span', x).textContent = plural(n, 'оттенок', 'оттенка', 'оттенков'); x.setAttribute('aria-pressed', String(id === now.set)); const im = $('img', x); im.loading = 'lazy'; if (COVERS.has(id)) { im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.src = `cover/${id}.webp`; im.style.objectPosition = STICKER.has(id) ? 'left center' : ''; } to.append(x); }); });
    const roll = scroller(), io = new IntersectionObserver(L => { const s = $$('section', cat).filter(s => s.getBoundingClientRect().top < roll.getBoundingClientRect().top + 330).pop() || $('section', cat); $$('.pr-kinds button', cat).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === s.dataset.g))); }, { root: roll, threshold: [0, .1, .5, 1] }); $$('section', cat).forEach(s => io.observe(s));
    if (innerWidth <= 800) box.scrollTo({ top: on ? 0 : fig.offsetHeight - 8 }); else info.scrollTop = 0;
  }
  const scroller = () => innerWidth <= 800 ? box : info;
  all.addEventListener('click', () => list(true));
  cat.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b.classList.contains('pr-back')) { list(false); return; }
    if (b.dataset.g) { const s = $(`section[data-g="${b.dataset.g}"]`, cat), r = scroller(), top = $('.pr-head', cat).offsetHeight + (innerWidth <= 800 && on ? fig.offsetHeight : 0); r.scrollTo({ top: r.scrollTop + s.getBoundingClientRect().top - r.getBoundingClientRect().top - top, behavior: 'smooth' }); return; }
    if (!b.dataset.set) return;
    if (on) tell({ set: b.dataset.set });
    else { const was = data.find(c => c.name === seen.name).shades.find(s => same(s.label, seen.label)), c = data.find(c => c.name === b.dataset.name), s = [...c.shades].sort((x, y) => far(x.lab, was.lab) - far(y.lab, was.lab))[0]; window.FFMSelection.open(c.name, s.label); }
    list(false); info.scrollTop = 0; if (innerWidth <= 800) box.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const go = e => { e.preventDefault(); e.stopPropagation(); const m = $('#mobile-menu'); if (m && !m.hidden) $('.menu-close', m).click(); window.FFMSelection.open('Aurus', '11', e.currentTarget); enter('Aurus', '11', () => list(true)); };
  [['.nav', 'Подбор', 'Примерка'], ['#mobile-menu nav', 'Подбор ткани', 'Примерка на мебели']].forEach(([w, before, name]) => { const n = $(w), a = $$('a', n).find(a => a.textContent.trim() === before), x = el('a', '', name); x.href = '#primerka'; x.className = 'pr-link'; x.addEventListener('click', go); a.after(x); });
  if ($('#ffm-name').textContent) scene();
  window.PRIMERKA = { enter, leave, list, whole, get state() { return state; }, get ready() { return ready; } };
})();
