(() => {
  'use strict';
  const v = (new URLSearchParams(location.search).get('v') || '').split('.');
  if (v.length < 2 || !window.PRIMERKA) return;
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const OLD = { 'ember-green': 'ember-9', 'ember-terra': 'ember-12', 'brabus-lilac': 'brabus-20', 'aurus-blue': 'aurus-11', 'aurus-brown': 'aurus-3', 'victoria-cream': 'victoria-pu-cream' };
  const id = OLD[v[1]] || v[1];
  let name = 'Aurus', label = '11';
  for (const c of window.FFM_COLLECTIONS) for (const s of c.shades) if (`${slug(c.name)}-${slug(String(s.label).replace(/^0+(?=\d)/, ''))}` === id) { name = c.name; label = s.label; }
  const fon = document.documentElement.dataset.fon;
  window.FIT_GIFT = [...v.slice(0, 5), /^(white|green)$/.test(fon) ? fon : 'black'].join('.');
  window.FFMSelection.open(name, label);
  window.PRIMERKA.enter(name, label);
  window.FIT_GIFT = '';
})();
