/* Notebook lessons: the whole lesson is one big sheet of paper. Every step has its own part of it, the camera moves from
   part to part, and at the end it pulls back so the whole lesson is on one page.

   A lesson uses it with view: 'sheet' and a DE_SHEETS entry (js/lessons/sheet-*.js):
     { steps: [draw, ...], tryIt: draw }   one drawing per step on a 1000 by 800 part of the sheet
     draw(p, t, T)   p: the pen (js/pen.js)   T: a running clock, for things that keep moving
                     t(n, seconds, delay): how far a drawing is, 0 to 1. It starts when the voice reaches mark {n} of the
                     step's narration; n = 0 is the start of the step.
     tryIt(p, n, u, T)   the "Try it" control: draws option n
   With the voice on, the recording is the clock. Without it, marks come at reading pace, or one a second when only stepping. */
(function () {
  'use strict';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const W = 1000, H = 800, GAPX = 1130, GAPY = 940, TOP = 170;
  const NAMES = ['desk', 'rule', 'paper', 'grid', 'ink', 'dim', 'red', 'orange', 'blue', 'green', 'purple', 'gold', 'hi'];
  const TINT = ['orange', 'blue', 'green', 'purple', 'gold', 'red'];
  const enText = v => v && typeof v === 'object' ? v.en || '' : String(v || '');

  function palette() {
    const s = getComputedStyle(document.documentElement), p = {};
    NAMES.forEach(n => { p[n] = s.getPropertyValue('--s-' + n).trim(); });
    p.wash = +s.getPropertyValue('--s-wash'); p.hiA = +s.getPropertyValue('--s-hi-a');
    return p;
  }

  /* When each mark comes, in seconds from the start of the step. */
  function marks(step, plan = {}) {
    const at = { 0: 0 }, text = enText(step.say), rate = plan.rate || 1;
    let words = 0, sec = 0; const starts = [];   // reading pace, the same as the subtitles
    text.split(/(?<=[.?!])\s+/).forEach(s => { const n = s.trim().split(/\s+/).length; for (let i = 0; i < n; i++) starts[words++] = sec + i / (2.9 * rate); sec += n / (2.9 * rate) + .7; });
    (step.cues || []).forEach((c, k) => c.acts.forEach(n => {
      at[n] = plan.mode === 'voice' ? (plan.times && plan.times[c.w] != null ? plan.times[c.w] : plan.length ? plan.length * c.c / (text.length || 1) : starts[c.w] * rate)
        : plan.mode === 'captions' ? starts[c.w] : .7 + k * 1.05;
    }));
    return { at, end: Math.max(...Object.values(at)) };
  }
  /* calm (reduced motion): each part appears whole at its moment instead of being drawn stroke by stroke */
  const timer = (m, l, calm) => (n, d = .8, delay = 0) => { const left = l - (m.at[n] || 0) - delay; return calm ? +(left >= 0) : clamp(left / d); };

  class Sheet {
    constructor(host) {
      this.host = host; this.i = 0; this.l = 99; this.T = 0; this.move = 1; this.wide = 0; this.isWide = false; this.tried = null; this.cells = [];
      const c = this.canvas = document.createElement('canvas'); c.className = 'notebook'; c.setAttribute('role', 'img'); host.appendChild(c); this.c = c.getContext('2d');
      this.calm = matchMedia('(prefers-reduced-motion: reduce)');
      this.dark = matchMedia('(prefers-color-scheme: dark)');
      this.repaint = () => { this.pal = palette(); this.cells = []; this.wake(); };
      this.dark.addEventListener('change', this.repaint);
      this.themes = new MutationObserver(this.repaint); this.themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      this.sizes = new ResizeObserver(() => this.fit()); this.sizes.observe(host);
      c.addEventListener('click', e => { const n = this.pick(e); if (n >= 0 && this.onPick) this.onPick(n); });
      c.addEventListener('mousemove', e => { c.style.cursor = this.pick(e) >= 0 ? 'pointer' : ''; });
      this.tick = this.tick.bind(this);
    }
    load(L) {
      this.L = L; this.canvas.setAttribute('aria-label', enText(L.title) + ', drawn as one notebook page. Subtitles describe each step.');
      this.pal = palette(); this.fit();
      document.fonts.load("40px 'Gochi Hand'").then(this.repaint, () => {});
    }
    fit() {
      const r = this.host.getBoundingClientRect(); if (!r.width || !r.height) return;
      const k = Math.min(2, window.devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.k = k;
      this.canvas.width = Math.round(r.width * k); this.canvas.height = Math.round(r.height * k);
      const n = this.L.steps.length, size = q => Math.min(r.width / (q * GAPX + 40), r.height / (TOP + Math.ceil(n / q) * GAPY));
      this.cols = [2, 3, 4, 5].reduce((a, b) => size(b) > size(a) * 1.02 ? b : a); this.rows = Math.ceil(n / this.cols); this.cells = [];   // as many columns as make the whole page biggest
      const s = getComputedStyle(this.host); this.padT = parseFloat(s.getPropertyValue('--pad-t')) || 0; this.padB = parseFloat(s.getPropertyValue('--pad-b')) || 0; this.low = this.room();
      this.wake();
    }
    /* space kept free at the bottom: for the subtitles while they show, otherwise a small margin */
    room() { const q = this.host.parentElement.querySelector('.subs'); return this.isWide || !q || q.hidden || !q.childElementCount ? 22 : this.padB; }
    cell(i) { return [80 + (i % this.cols) * GAPX, TOP + Math.floor(i / this.cols) * GAPY]; }
    /* the camera: middle x, middle y, scale, for one part or for the whole page */
    view(i) {
      const low = i < 0 ? 22 : this.low, free = this.h - this.padT - low;
      let x, y, k;
      if (i < 0) { const w = this.cols * GAPX + 40, h = TOP + this.rows * GAPY; k = Math.min(this.w / w, free / h); x = w / 2; y = h / 2; }
      else { const c = this.cell(i); k = Math.min(this.w / (W + 70), free / (H + 50)); x = c[0] + W / 2; y = c[1] + H / 2; }
      return [x, y + (low - this.padT) / 2 / k, k];
    }
    cam() {
      const go = (a, b, u, dip) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u) * (1 - dip * Math.sin(u * Math.PI))];
      const one = this.move < 1 ? go(this.view(this.from), this.view(this.i), ease(this.move), .3) : this.view(this.i);
      return this.wide > 0 ? go(one, this.view(-1), ease(this.wide), 0) : one;
    }

    /* ---------- the player's side ---------- */
    goTo(steps, i, animate, held, plan) {
      const calm = this.calm.matches, idle = !plan || plan.mode === 'idle';
      if (i !== this.i && animate && !calm) { this.from = this.i; this.move = this.wide > .5 ? 1 : 0; } else this.move = 1;
      if (i !== this.i) this.cells[this.i] = null;
      this.i = i; this.tried = null; this.audio = null; this.stopped = false; this.isWide = false; this.plan = plan;
      this.m = marks(steps[i], plan);
      this.l = !animate || (calm && idle) ? this.m.end + 30 : 0;
      this.lead = idle && this.move < 1 ? .35 : 0;   // stepping by hand: arrive first, then draw
      this.wake();
      return (this.m.end + 2.4) * 1000;
    }
    follow(a) {   // the recording is the clock; null: it could not play, so use reading pace
      this.audio = a;
      if (!a) { this.plan = { ...this.plan, mode: 'captions' }; this.m = marks(this.L.steps[this.i], this.plan); this.l = 0; }
      else if (!this.plan.times) a.addEventListener('loadedmetadata', () => { if (this.audio === a) { this.plan = { ...this.plan, length: a.duration }; this.m = marks(this.L.steps[this.i], this.plan); } });
      this.wake();
    }
    hold() { this.stopped = true; }
    overview(on) { this.isWide = on; if (this.calm.matches) this.wide = on ? 1 : 0; this.wake(); }
    tryIt(n) { this.tried = { n, l: this.calm.matches ? 99 : 0 }; this.isWide = false; this.move = 1; this.l = 999; this.wake(); }
    cue() {}
    clearStepFx() {}
    dispose() {
      cancelAnimationFrame(this.raf); this.raf = 0; this.gone = true; this.dark.removeEventListener('change', this.repaint);
      this.themes.disconnect(); this.sizes.disconnect(); this.canvas.remove();
    }
    pick(e) {
      if (this.wide < .9) return -1;
      const [x, y, k] = this.view(-1), wx = (e.offsetX - this.w / 2) / k + x, wy = (e.offsetY - this.h / 2) / k + y;
      return this.L.steps.findIndex((_, i) => { const [a, b] = this.cell(i); return wx > a && wx < a + W && wy > b && wy < b + H; });
    }

    /* ---------- drawing ---------- */
    wake() { if (!this.raf && !this.gone) { this.last = 0; this.raf = requestAnimationFrame(this.tick); } }
    tick(now) {
      this.raf = 0; if (this.gone || !this.pal || !this.w) return;
      const dt = this.last ? Math.min(.1, (now - this.last) / 1000) : 0; this.last = now;
      const a = this.audio, calm = this.calm.matches;
      if (a) { if (!a.ended) this.l = a.currentTime; else this.l += dt; } else if (!this.stopped && this.l < 900) this.l += this.lead > 0 ? 0 : dt;
      this.lead = Math.max(0, (this.lead || 0) - dt);
      if (!calm) this.T += dt;
      this.move = Math.min(1, this.move + dt / 1.1); this.wide = clamp(this.wide + (this.isWide ? dt : -dt) / 1.4);
      const low = this.room(); this.low = calm || Math.abs(low - this.low) < 1 ? low : this.low + (low - this.low) * Math.min(1, dt * 6);
      if (this.tried) this.tried.l += dt;
      this.draw();
      // sleep once everything has been drawn; moving clock hands get a few seconds more
      const busy = this.move < 1 || this.low !== low || (this.wide > 0 && this.wide < 1) || (a && !a.ended && !a.paused) || (!this.stopped && this.l < this.m.end + 12) || (this.tried && this.tried.l < 6);
      if (busy) this.raf = requestAnimationFrame(this.tick);
    }
    head(p, i, u) { p.text(enText(this.L.steps[i].title), 40, 58, 58, u, { a: 'l', b: true }); }
    part(p, i, t, T) { this.head(p, i, t(0, .9)); this.L.sheet.steps[i](p, t, T); }
    finished(i) {   // a part that is done is drawn once and kept as a picture
      let q = this.cells[i];
      if (!q) { q = this.cells[i] = document.createElement('canvas'); q.width = W; q.height = H; this.part(new window.DEPen(q.getContext('2d'), this.pal), i, timer(marks(this.L.steps[i]), 999), 0); }
      return q;
    }
    draw() {
      const c = this.c, P = this.pal, p = new window.DEPen(c, P), [x, y, k] = this.cam(), hw = this.w / 2 / k, hh = this.h / 2 / k;
      c.setTransform(this.k, 0, 0, this.k, 0, 0); c.fillStyle = P.desk; c.fillRect(0, 0, this.w, this.h);
      c.translate(this.w / 2, this.h / 2); c.scale(k, k); c.translate(-x, -y);
      c.fillStyle = P.rule; const sp = k < .3 ? 160 : 40, lw = Math.max(1.5, .8 / k);
      for (let a = Math.ceil((x - hw) / sp) * sp; a < x + hw; a += sp) c.fillRect(a, y - hh, lw, hh * 2);
      for (let b = Math.ceil((y - hh) / sp) * sp; b < y + hh; b += sp) c.fillRect(x - hw, b, hw * 2, lw);
      p.fade(this.wide, () => p.text(enText(this.L.title), 80, 86, 100, 1, { a: 'l' }));
      this.L.steps.forEach((_, i) => {
        const now = i === this.i, u = i <= this.i ? (now && this.move < 1 && i > this.from ? ease((this.move - .35) / .5) : 1) : this.wide, [a, b] = this.cell(i);
        if (u <= 0 || Math.abs(a + W / 2 - x) > hw + W / 2 + 40 || Math.abs(b + H / 2 - y) > hh + H / 2 + 40) return;
        p.fade(u, () => {
          c.fillStyle = P.paper; c.beginPath(); c.roundRect(a - 26, b - 16, W + 52, H + 36, 46); c.fill();
          p.fade(P.wash * .4, () => { c.fillStyle = p.col(TINT[i % TINT.length]); c.fill(); });
          if (!now || this.wide >= 1) { c.drawImage(this.finished(i), a, b, W, H); return; }
          c.save(); c.beginPath(); c.rect(a - 24, b - 14, W + 48, H + 30); c.clip(); c.translate(a, b);
          if (this.tried) { const v = clamp(this.tried.l / .9), o = this.L.knob.options[this.tried.n]; p.text(enText(this.L.knob.label) + ':', 40, 58, 44, 1, { a: 'l', c: 'dim' }); p.text(enText(o.label), 40, 126, 58, v, { a: 'l', b: true, c: 'orange' }); this.L.sheet.tryIt(p, this.tried.n, v, this.T); }
          else this.part(p, i, timer(this.m, this.l, this.calm.matches), this.T);
          c.restore();
        });
      });
    }
  }

  /* Layout check for tools/validate.js: marks, text that leaves its part or runs into something else, letters the font lacks. */
  Sheet.audit = async function (L) {
    const out = [], S = L.sheet, say = (w, m) => out.push(`${L.id} ${w}: ${m}`);
    if (!S || S.steps.length !== L.steps.length) return [`${L.id}: ${L.steps.length} steps but ${S ? S.steps.length : 0} drawings`];
    await document.fonts.load("40px 'Gochi Hand'");
    const q = document.createElement('canvas'); q.width = W; q.height = H; const c = q.getContext('2d', { willReadFrequently: true }), P = palette();
    const look = (w, f) => {
      const log = []; c.setTransform(1, 0, 0, 1, 0, 0);
      try { f(new window.DEPen(c, P, log)); } catch (e) { say(w, e.message); return; }
      const words = log.filter(a => a.kind === 'text'), name = { box: 'the edge of a box', icon: 'a drawing', arrow: 'an arrow' };
      words.forEach((a, i) => {
        if (a.x < 8 || a.x + a.w > W - 8 || a.y < 8 || a.y + a.h > H - 4) say(w, `"${a.s}" leaves the sheet`);
        if (a.size < 34) say(w, `"${a.s}" is too small to read on a phone`);
        if (/[^\x20-\x7e]/.test(a.s)) say(w, `"${a.s}" uses a letter the handwriting font may not have`);
        const hit = new Set();
        log.forEach(b => {
          if (b.kind === 'arrow') { if (b.pts.some(([x, y]) => x > a.x + 4 && x < a.x + a.w - 4 && y > a.y + 4 && y < a.y + a.h - 4)) hit.add('arrow'); return; }
          if (b.kind === 'text') return;
          const g = b.kind === 'icon' ? 8 : 4, dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y), inside = a.x > b.x - 3 && a.x + a.w < b.x + b.w + 3 && a.y > b.y - 3 && a.y + a.h < b.y + b.h + 3;
          if (dx > g && dy > g && !inside) hit.add(b.kind);
        });
        hit.forEach(h => say(w, `"${a.s}" crosses ${name[h]}`));
        words.slice(i + 1).forEach(b => { if (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 3 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 3) say(w, `"${a.s}" and "${b.s}" overlap`); });
      });
    };
    const sheet = Object.create(Sheet.prototype); sheet.L = L;
    L.steps.forEach((s, i) => {
      const m = marks(s), used = new Set([0]), t = timer(m, 999);
      look('step ' + (i + 1), p => sheet.part(p, i, (n, d, w) => { used.add(n); if (!(n in m.at)) say('step ' + (i + 1), `the drawing waits for mark {${n}}, which the narration does not have`); return t(n, d, w); }, 0));
      Object.keys(m.at).forEach(n => { if (!used.has(+n)) say('step ' + (i + 1), `nothing is drawn at mark {${n}}`); });
      for (let l = 0; l < m.end + 3; l += .45) { try { sheet.part(new window.DEPen(c, P), i, timer(m, l), l); } catch (e) { say('step ' + (i + 1), `at ${l.toFixed(1)} s: ${e.message}`); break; } }
    });
    if (L.knob) L.knob.options.forEach((o, n) => look('try it ' + (n + 1), p => { p.text(enText(L.knob.label) + ':', 40, 58, 44, 1, { a: 'l' }); p.text(enText(o.label), 40, 126, 58, 1, { a: 'l', b: true }); S.tryIt(p, n, 1, 0); }));
    return out;
  };
  window.DESheet = Sheet;
})();
