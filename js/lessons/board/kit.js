/* DataOrbit board kit: a short way to write a board lesson as a list of scenes. The drawing itself is js/app/board.js.

   DE_BOARDS({ 'id': DEKit.lesson({ poster, titles, notes, scenes }) })
     poster  [line, seconds after it starts]     titles  [['White words', 'coloured words', 'YELLOW'], ...] one for each line
     scenes  [{ line, items, links, then }]      a scene stays on screen until the next one starts, so it can hold more than one line

   item  [id, what, [x, y], [x, y], words, colour, when, options]     the two places are the middle of the thing: computer, phone
     what   'box', 'label', 'frame', 'table', 'bar', or the name of a drawing (js/app/board.js, ICONS)
     words  text, or [computer, phone]      options  w, h, f, and for a table cols and rows, for a bar v (0 to 1) and len
   when  '' the scene starts, 'word' it is spoken, 'word#2' the second time, '7:word' in line 7, or [when, seconds later]
   link  [from, to, when, colour, options]       then(k)  what happens later: k.hot, k.flip, k.move, k.dim, k.bar, ... */
(function () {
  'use strict';
  function lesson(o) {
    const marks = o.titles.map((_, i) => [i, 0]);
    return { marks, notes: o.notes || [], draw: A => ({ poster: A.q(o.poster[0], 0) + o.poster[1], build: s => build(s, A, o) }) };
  }
  function build(s, A, o) {
    const pick = v => Array.isArray(v) ? A.P(v[0], v[1]) : v, col = c => A[c] || A.INK;
    A.titles(s, o.titles.map(([a, b, c]) => [a, b, col(c)]));
    o.scenes.forEach((S, no) => {
      const id = x => Array.isArray(x) ? x.map(id) : `${no}.${x}`, place = (w, p) => A.spot(no, w[0], w[1], p[0], p[1]), all = [], tables = {}, bars = {};
      const at = when => {
        if (typeof when === 'number') return A.q(S.line, 0) + when;
        const [str, off] = Array.isArray(when) ? when : [when || '', null], m = /^(?:(\d+):)?([a-z]*)(?:#(\d))?$/.exec(str.replace(/'/g, '')); if (!m) throw Error('cannot read the moment ' + str);
        const line = m[1] ? +m[1] : S.line; return m[2] ? A.w(line, m[2], (m[3] || 1) - 1) + (off ?? -0.15) : A.q(line, 0) + (off ?? 0.15);
      };
      S.items.forEach(([name, what, w, p, words, c, when, opt]) => {
        const O = Object.assign({}, opt), t = at(when), k = id(name), [x, y] = place(w, p), text = pick(words) || '', C = col(c), f = pick(O.f) || A.P(30, 32), lines = String(text).split('\n'), long = Math.max(...lines.map(l => l.length));
        const W = pick(O.w) || Math.round(long * f * 0.6 + 46), H = pick(O.h) || Math.round(lines.length * f * 1.25 + 34), up = O.up, gap = O.gap; ['w', 'h', 'f', 'up', 'gap'].forEach(z => delete O[z]);
        if (what === 'box') { s.box(k, x - W / 2, y - H / 2, W, H, text, C, { f, ...O }); all.push(k); s.show(k, t, up === undefined ? {} : { up }); }
        else if (what === 'label') { s.label(k, x, y, text, C, { f, ...O }); all.push(k); s.show(k, t, { up: 0 }); }
        else if (what === 'frame') { s.frame(k, x - W / 2, y - H / 2, W, H, text, C, { f, ...O }); all.push(k); s.show(k, t, { up: 0 }); }
        else if (what === 'table') {
          const cols = (Array.isArray(O.cols[0][0]) ? pick(O.cols) : O.cols).map(z => [z[0], z[1], col(z[2])]), rows = O.rows, h = 58, v = 8, tw = cols.reduce((a, z) => a + z[1] + 8, -8), th = rows.length * (h + v) - v;
          const T = tables[name] = s.table(k, { x: x - tw / 2, y: y - th / 2, title: text, cols, rows, h, vgap: v, f: A.P(27, 27), tc: C, hf: O.hf }); all.push(...T.all); T.show(t, gap || 0.14);
        } else if (what === 'bar') {   // a name, a bar as long as its share, and the share in words
          const len = pick(O.len) || 420, wide = pick(O.nameW) || 170, B = bars[name] = { len }; s.label(k, x, y, text, A.INK, { f, al: 'right' }); s.add(k + 'b', { x: x + 18, y: y - 21, w: Math.max(6, O.v * len), h: 42, col: C, hc: C, fill: 0.45, s: '' });
          s.label(k + 'v', x + 32 + Math.max(6, O.v * len), y, O.say || '', C, { f, al: 'left' }); s.label(k + 'e', x - wide, y, ' ', A.INK, { f: 8, al: 'left' }); s.label(k + 'z', x + len + 130, y, ' ', A.INK, { f: 8, al: 'left' }); B.end = O.v;
          all.push(k, k + 'b', k + 'v', k + 'e', k + 'z'); s.show([k, k + 'b', k + 'v'], t, { up: 0 });
        } else { const z = pick(O.size) || A.P(112, 118); s.icon(k, what, x, y, text, C, { w: z, f: pick(opt && opt.f) || A.P(27, 29), ...O }); delete s.I[k].size; all.push(k); s.show(k, t); }
      });
      (S.links || []).forEach(([a, b, when, c, opt]) => { const O = Object.assign({}, opt); if (O.only && (O.only === 'wide') !== A.WIDE) return; if (Array.isArray(O.side)) O.side = pick(O.side); delete O.only; s.link(id(a), id(b), { on: at(when) - 0.15, col: col(c), arrow: 1, gap: 6, ...O }); });
      s.fit(no ? A.q(S.line, 0) - 0.3 : 0, all, { d: 1.6, max: S.max || 1.2, pad: S.pad || 0 });
      const k = {
        at, id, s, col, WIDE: A.WIDE, P: A.P, cell: (t, r, c) => `${t}${r}.${c}`, row: (t, r) => tables[t].row(r).map(x => x.slice(`${no}.`.length)), rows: t => tables[t].rows.length,
        hot: (x, when, c, g) => s.hot(id(x), at(when), c && col(c), g), cool: (x, when) => s.cool(id(x), at(when)), glow: (x, when, c, d) => s.glow(id(x), at(when), d || 1.3, c && col(c)),
        dim: (x, when, a) => s.dim(id(x), at(when), a), undim: (x, when) => s.undim(id(x), at(when)), hide: (x, when) => s.hide(id(x), at(when)), show: (x, when, z) => s.show(id(x), at(when), z),
        flip: (x, when, v) => s.flip(id(x), at(when), pick(v)), count: (x, when, d, a, b, f) => s.count(id(x), at(when), d, a, b, f),
        move: (x, when, w, p, d) => { const [X, Y] = place(w, p), q = s.I[id(x)]; s.move(id(x), at(when), d || 1, q.kind === 'icon' || q.kind === 'label' ? { x: X, y: Y } : { x: X - q.end.w / 2, y: Y - q.end.h / 2 }); },
        bar: (x, when, v, say, d) => { const q = id(x), B = bars[x], z = s.I[q].x, L = Math.max(6, v * B.len); s.move(q + 'b', at(when), d || 0.8, { w: L }); s.move(q + 'v', at(when), d || 0.8, { x: z + 32 + L }); s.flip(q + 'v', at(when), say); },
        fit: (when, ids, z) => s.fit(at(when), id(ids), { d: 1.4, max: 1.3, ...z })
      };
      if (S.then) S.then(k);
    });
  }
  window.DEKit = { lesson };
})();
