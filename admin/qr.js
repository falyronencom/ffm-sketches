// Свой генератор QR-кода для макета админки — без сторонних библиотек и без сети.
// Байтовый режим, уровень коррекции M (15 % повреждений), версии 1–10 (до 213 байт).
// Порядок по стандарту ISO/IEC 18004: данные → блоки Рида — Соломона → размещение змейкой → лучшая из 8 масок.
// window.FFM_QR.matrix(text) → { size, version, mask, dark(x, y) }; window.FFM_QR.svg(text, opts) → строка SVG.
(() => {
  'use strict';
  // уровень M: [всего кодовых слов, слов коррекции на блок, [[блоков, данных в блоке], …]]
  const TABLE_M = [null,
    [26, 10, [[1, 16]]], [44, 16, [[1, 28]]], [70, 26, [[1, 44]]], [100, 18, [[2, 32]]], [134, 24, [[2, 43]]],
    [172, 16, [[4, 27]]], [196, 18, [[4, 31]]], [242, 22, [[2, 38], [2, 39]]], [292, 22, [[3, 36], [2, 37]]],
    [346, 26, [[4, 43], [1, 44]]]];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  // поле Галуа GF(256), многочлен 0x11D
  function gfMul(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z & 0xFF;
  }
  function rsDivisor(degree) {
    const r = new Array(degree).fill(0);
    r[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i++) {
      for (let j = 0; j < degree; j++) {
        r[j] = gfMul(r[j], root);
        if (j + 1 < degree) r[j] ^= r[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    return r;
  }
  function rsRemainder(data, divisor) {
    const r = new Array(divisor.length).fill(0);
    for (const b of data) {
      const factor = b ^ r.shift();
      r.push(0);
      for (let i = 0; i < divisor.length; i++) r[i] ^= gfMul(divisor[i], factor);
    }
    return r;
  }
  const utf8 = s => Array.from(new TextEncoder().encode(s));

  function encode(text) {
    const bytes = utf8(text);
    let version = 0;
    for (let v = 1; v <= 10; v++) {
      const [total, ec, groups] = TABLE_M[v];
      const dataCw = groups.reduce((n, [k, d]) => n + k * d, 0);
      const countBits = v < 10 ? 8 : 16;
      if (4 + countBits + bytes.length * 8 <= dataCw * 8) { version = v; break; }
    }
    if (!version) throw new Error('Адрес слишком длинный для QR-кода макета: ' + bytes.length + ' байт');
    const [total, ecLen, groups] = TABLE_M[version];
    const dataCw = groups.reduce((n, [k, d]) => n + k * d, 0);
    // поток битов: режим «байты» 0100, длина, байты, завершитель, выравнивание, заполнители EC 11
    const bits = [];
    const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(0b0100, 4);
    put(bytes.length, version < 10 ? 8 : 16);
    for (const b of bytes) put(b, 8);
    const cap = dataCw * 8;
    put(0, Math.min(4, cap - bits.length));
    while (bits.length % 8) bits.push(0);
    for (let pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((n, b) => (n << 1) | b, 0));
    // блоки и коррекция
    const div = rsDivisor(ecLen), blocks = [];
    let k = 0;
    for (const [count, len] of groups) for (let i = 0; i < count; i++) {
      const d = data.slice(k, k + len);
      k += len;
      blocks.push({ d, e: rsRemainder(d, div) });
    }
    const out = [];
    const maxD = Math.max(...blocks.map(b => b.d.length));
    for (let i = 0; i < maxD; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i]);
    for (let i = 0; i < ecLen; i++) for (const b of blocks) out.push(b.e[i]);
    if (out.length !== total) throw new Error('QR: неверное число кодовых слов');
    return { version, codewords: out };
  }

  function build(version, codewords, mask) {
    const size = version * 4 + 17;
    const m = Array.from({ length: size }, () => new Array(size).fill(false));
    const fn = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, dark) => { m[y][x] = dark; fn[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy, dist = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, dist !== 2 && dist !== 4);
      }
    };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    const al = ALIGN[version], last = al.length - 1;
    for (let i = 0; i < al.length; i++) for (let j = 0; j < al.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    // служебные биты: формат (уровень M = 00, маска) и версия (с 7-й)
    const fmt = () => {
      const d = (0 << 3) | mask;
      let r = d;
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((d << 10) | r) ^ 0x5412, bit = i => ((b >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, true);
    };
    fmt();
    if (version >= 7) {
      let r = version;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      const b = (version << 12) | r;
      for (let i = 0; i < 18; i++) {
        const bit = ((b >>> i) & 1) === 1, a = size - 11 + (i % 3), c = Math.floor(i / 3);
        set(a, c, bit); set(c, a, bit);
      }
    }
    // данные змейкой снизу справа, по две колонки
    let i = 0;
    const n = codewords.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!fn[y][x] && i < n) { m[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
      }
    }
    const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
      (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASKS[mask](x, y)) m[y][x] = !m[y][x];
    return { size, m };
  }

  // штраф маски по стандарту: длинные ряды, квадраты 2×2, узоры как у искателя, баланс тёмного и светлого
  function penalty({ size, m }) {
    let p = 0;
    const line = get => {
      let run = 1, s = 0;
      for (let i = 1; i < size; i++) {
        if (get(i) === get(i - 1)) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1;
      }
      for (let i = 0; i + 10 < size + 1 && i + 6 < size; i++) {
        const seq = [1, 0, 1, 1, 1, 0, 1].every((v, k) => get(i + k) === !!v);
        if (!seq) continue;
        const before = i >= 4 && [1, 2, 3, 4].every(k => !get(i - k));
        const after = i + 10 < size && [7, 8, 9, 10].every(k => !get(i + k));
        if (before || after) s += 40;
      }
      return s;
    };
    for (let y = 0; y < size; y++) p += line(x => m[y][x]);
    for (let x = 0; x < size; x++) p += line(y => m[y][x]);
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) {
      const c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
    }
    let dark = 0;
    for (const row of m) for (const c of row) if (c) dark++;
    p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    return p;
  }

  function matrix(text) {
    const { version, codewords } = encode(text);
    let best = null;
    for (let mask = 0; mask < 8; mask++) {
      const q = build(version, codewords, mask), score = penalty(q);
      if (!best || score < best.score) best = { ...q, mask, score };
    }
    return { size: best.size, version, mask: best.mask, dark: (x, y) => best.m[y][x] };
  }

  // SVG: тёмные клетки одним путём; quiet — поле в клетках (по стандарту 4)
  function svg(text, { fg = '#000', bg = 'none', quiet = 4, title = '' } = {}) {
    const q = matrix(text), n = q.size + quiet * 2;
    let d = '';
    for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.dark(x, y)) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="${title.replace(/"/g, '&quot;')}">`
      + (bg !== 'none' ? `<rect width="${n}" height="${n}" fill="${bg}"/>` : '') + `<path d="${d}" fill="${fg}"/></svg>`;
  }

  window.FFM_QR = { matrix, svg };
})();
