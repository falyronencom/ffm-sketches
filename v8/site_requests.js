(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const ARROW = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';
  $$('.rail').forEach(rail => {
    const h = $('h3', rail), row = $('.rail-s', rail), title = h.textContent;
    h.innerHTML = `<button type="button" aria-expanded="false">${esc(title)}${ARROW}</button>`;
    const name = $('button', h), all = document.createElement('button'), end = document.createElement('p');
    all.type = 'button'; all.className = 'all';
    $('.rail-a', rail).before(all);
    end.className = 'rail-end';
    end.innerHTML = '<button type="button" class="all">Свернуть</button>';
    rail.append(end);

    const label = () => {
      const open = rail.classList.contains('open'), cards = $$('.card', row);
      all.textContent = open ? 'Свернуть' : 'Показать все ' + cards.length;
      cards.forEach((c, i) => c.style.setProperty('--k', i));

      const fits = !open && row.scrollWidth <= row.clientWidth + 4;
      all.hidden = fits; name.disabled = fits; $('.i', name).style.display = fits ? 'none' : '';
    };
    const set = open => {
      rail.classList.toggle('open', open);
      name.setAttribute('aria-expanded', String(open));
      rail.classList.remove('unfold');
      if (open) {
        row.scrollLeft = 0;
        $$('img', row).forEach(i => { i.loading = 'eager'; });
        $('#rails')?.classList.remove('fresh');
        rail.classList.add('unfold');
        setTimeout(() => rail.classList.remove('unfold'), 1500);
      }
      label();
    };
    [name, all, $('.all', end)].forEach(b => b.addEventListener('click', () => {
      const open = !rail.classList.contains('open');
      set(open);
      if (!open) rail.scrollIntoView();
    }));
    new MutationObserver(label).observe(row, { childList: true });
    new ResizeObserver(label).observe(row);
    label();
  });

  const box = $('#dealers');
  const list = $$('.dl-c', box || document.createElement('div')).map(c => {
    const city = $('summary span', c).textContent.trim();
    return { city, d: $$('.dl-e', c).map(e => ({ n: $('b', e)?.textContent || '', a: ($('span', e)?.textContent || '').replace(city + ', ', ''), t: $('a', e)?.textContent || '', h: $('a', e)?.getAttribute('href') || '' })) };
  }).sort((a, b) => a.city.localeCompare(b.city, 'ru'));
  if (!list.length) return;
  const big = document.createElement('div');
  big.className = 'db';
  big.innerHTML = '<div class="db-w" role="group" aria-label="Город">' + list.map(c => `<button type="button" aria-pressed="false">${esc(c.city)}</button>`).join('') + '</div><div class="db-p" role="status"></div>';
  const words = $$('.db-w button', big), panel = $('.db-p', big);
  const pick = (i, go) => {
    words.forEach((w, k) => w.setAttribute('aria-pressed', String(k === i)));
    panel.innerHTML = list[i].d.map(d => `<div class="db-d"><b>${esc(d.n)}</b><span>${esc(d.a)}</span>${d.t ? `<a href="${esc(d.h)}">${esc(d.t)}</a>` : ''}</div>`).join('');
    panel.classList.toggle('go', !!go);
  };
  words.forEach((w, i) => w.addEventListener('click', () => pick(i, true)));
  pick(Math.max(0, list.findIndex(c => c.d.length > 1)), false);
  box.append(big);
  box.classList.add('big');
})();
