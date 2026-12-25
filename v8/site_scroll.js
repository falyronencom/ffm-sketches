(() => {
  'use strict';
  const doc = document.documentElement;
  if (!doc.classList.contains('motion')) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wide = matchMedia('(min-width:900px)');

  $$('.cat-head > *,.rail-h,.colour-tx > *,.tasks-tx > *,.deal-c > *,.dl > *,.show-tx > .kick,.show-tx > .h2').forEach(e => { e.dataset.u = ''; });
  const watch = (list, bottom, show) => {
    const io = new IntersectionObserver(got => got.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } }), { rootMargin: `1000000px 0px ${bottom} 0px` });
    list.forEach(e => io.observe(e));
  };
  watch($$('[data-u]'), '-7%', e => e.classList.add('seen'));
  watch($$('.rail'), '-26%', e => { e.classList.add('seen', 'opening'); setTimeout(() => e.classList.remove('opening'), 1900); });

  const colour = $('#colour'), stage = $('#chair-fig');
  if (colour && stage && !colour.hidden) {
    const scene = document.createElement('div');
    scene.className = 'scene';
    colour.before(scene);
    scene.append(colour);
    new ResizeObserver(() => colour.style.setProperty('--h', colour.offsetHeight + 'px')).observe(colour);
    colour.style.setProperty('--h', colour.offsetHeight + 'px');

    $$('#chair-colors,#chair-kind').forEach(e => e.addEventListener('click', () => stage.classList.add('set')));

    const dressed = behavior => scrollTo({ top: scrollY + scene.getBoundingClientRect().bottom - innerHeight, behavior });
    if (CSS.supports('animation-timeline:view()')) {
      document.addEventListener('click', e => {
        const a = e.target.closest?.('a[href$="#colour"]');
        if (!a || a.pathname !== location.pathname || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        dressed('smooth');
        try { history.pushState(null, '', '#colour'); } catch { /* страница открыта с диска */ }
      });
      if (location.hash === '#colour') addEventListener('load', () => dressed('instant'));
    }
  }

  const track = $('#show-track');
  if (track) {
    const slides = $$('.slide', track), lay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    lay.setAttribute('class', 'lay'); lay.setAttribute('viewBox', '0 0 100 100'); lay.setAttribute('preserveAspectRatio', 'none'); lay.setAttribute('aria-hidden', 'true');

    const BANDS = [[-100, 0, 'rgba(0,0,0,.28)']];
    for (let n = 0; n < 16; n++) BANDS.push([-12 * (1 - n / 16) ** 1.7, 0, 'rgba(0,0,0,.055)']);
    BANDS.push([0, 0.35, 'rgba(255,255,255,.3)']);
    for (let n = 1; n <= 9; n++) BANDS.push([0, n * 0.28, 'rgba(255,255,255,.028)']);
    for (let n = 0; n < 10; n++) BANDS.push([2.2 + n * 0.3, 9 - n * 0.42, 'rgba(0,0,0,.02)']);
    lay.innerHTML = BANDS.map(b => `<path fill="${b[2]}"/>`).join('');
    track.after(lay);
    const paths = [...lay.children], STEPS = 16, TIME = 1350;
    const ease = k => k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    let cur = slides.findIndex(s => s.classList.contains('on')), finish = null;
    const cover = (a, b, dir) => {
      finish?.();
      const ai = $('img', a), bi = $('img', b), t0 = performance.now();
      let raf = 0;
      a.classList.add('was');
      finish = () => {
        cancelAnimationFrame(raf); finish = null;
        a.classList.remove('was');
        b.style.clipPath = ai.style.transform = bi.style.transform = '';
        paths.forEach(p => p.setAttribute('d', ''));
      };
      const frame = now => {
        const p = clamp((now - t0) / TIME, 0, 1);
        if (p === 1 || document.hidden) { finish?.(); return; }
        const edge = [];
        for (let i = 0; i <= STEPS; i++) {
          const y = i / STEPS, k = clamp(p * 1.24 - 0.24 * y ** 1.3, 0, 1);
          const x = 100 * (1 - ease(k)) + 1.7 * Math.sin(y * 6.4 + p * 5) * Math.sin(Math.PI * k);
          edge.push([dir > 0 ? x : 100 - x, y * 100]);
        }
        const xy = ([x, y]) => x.toFixed(2) + '% ' + y.toFixed(2) + '%', far = dir > 0 ? 100 : 0, done = ease(p);
        b.style.clipPath = `polygon(${edge.map(xy).join(',')},${far}% 100%,${far}% 0%)`;
        bi.style.transform = `translate3d(${(dir * 9 * (1 - done)).toFixed(2)}%,0,0)`;
        ai.style.transform = `translate3d(${(-dir * 5 * done).toFixed(2)}%,0,0)`;
        lay.style.opacity = clamp((1 - p) * 7, 0, 1) * clamp(p * 14, 0, 1);
        BANDS.forEach(([from, to], n) => {
          const line = d => edge.map(([x, y]) => (x + dir * d).toFixed(2) + ',' + y.toFixed(2));
          paths[n].setAttribute('d', 'M' + line(from).join('L') + 'L' + line(to).reverse().join('L') + 'Z');
        });
        raf = requestAnimationFrame(frame);
      };
      frame(t0);
    };
    new MutationObserver(() => {
      const now = slides.findIndex(s => s.classList.contains('on'));
      if (now < 0 || now === cur) return;
      const was = cur, n = slides.length;
      cur = now;
      if (wide.matches && was >= 0) cover(slides[was], slides[now], (now - was + n) % n <= n / 2 ? 1 : -1);
    }).observe(track, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }

  doc.classList.add('scr');
})();
