/* DataOrbit audit. Paste into the browser console on the running site, or load with:
     const s = document.createElement('script'); s.src = 'tools/audit.js'; document.head.appendChild(s);
   then:  await DEAudit.sweep()   → full scan of every page, lesson step, theme and two widths.
          DEAudit.page()          → scan only what is on screen now.
   Checks: WCAG text contrast, accessible names, touch target size, horizontal overflow,
   headings, landmarks, tab semantics, duplicate ids, focus styles, reduced motion,
   and diagram layout (node labels, tables and notes that overflow or leave the canvas). */
(function () {
  'use strict';
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function rgb(str) {
    const m = str && str.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function lum(c) {
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function blend(fg, bg) { const a = fg.a; return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 }; }
  function ratio(a, b) { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }

  function htmlBg(el) {
    const stack = [];
    // The map's selected mode gets its colour from a pill that slides behind it, not from a parent.
    const ink = el.matches('.cmap-modes [aria-selected=true]') && el.parentElement.querySelector('.cmap-modes-ink');
    if (ink) {
      const i = ink.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (i.left <= r.left + 2 && i.right >= r.right - 2) stack.push(rgb(getComputedStyle(ink).backgroundColor));
    }
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const c = rgb(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; }
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    const body = rgb(getComputedStyle(document.body).backgroundColor);
    if (body && body.a) bg = body;
    for (let i = stack.length - 1; i >= 0; i--) bg = blend(stack[i], bg);
    return bg;
  }
  function svgBg(t) {
    // Packet chip / edge label / node card sit behind the text; otherwise the stage background.
    const g = t.parentNode;
    const sib = g && (g.querySelector('.p-chip') || g.querySelector('.e-label-bg') || g.querySelector('.n-card'));
    if (sib) { const c = rgb(getComputedStyle(sib).fill); if (c) return blend(c, htmlBg(t.closest('.stage') || document.body)); }
    return htmlBg(t.closest('.stage') || document.body);
  }
  function visible(el) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
      if (e.classList && e.classList.contains('is-hidden')) return false;
    }
    return true;
  }
  function name(el) {
    return (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim() ||
      (el.labels && el.labels[0] && el.labels[0].textContent.trim()) || '';
  }

  function page(ctx) {
    const issues = [];
    const add = (sev, rule, msg) => issues.push({ sev, rule, msg, ctx: ctx || location.hash || '#/' });
    const dimmed = document.querySelector('svg.dimmed');

    // 1. Text contrast
    const seen = new Set();
    document.querySelectorAll('body *').forEach(el => {
      if (!['SPAN', 'P', 'A', 'BUTTON', 'H1', 'H2', 'H3', 'LI', 'TD', 'TH', 'LABEL', 'DIV', 'B', 'text', 'OPTION', 'SELECT', 'INPUT', 'CODE'].includes(el.tagName)) return;
      const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (!own || !visible(el)) return;
      if (dimmed && el.closest && el.closest('svg') && !el.closest('.focus')) return; // intentionally dimmed context
      const cs = getComputedStyle(el);
      const isSvg = el instanceof SVGElement;
      let fg = rgb(isSvg ? cs.fill : cs.color);
      if (!fg) return;
      const bg = isSvg ? svgBg(el) : htmlBg(el);
      fg = blend(fg, bg);
      const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
      const large = size >= 24 || (bold && size >= 18.66);
      const need = large ? 3 : 4.5;
      const r = ratio(fg, bg);
      const cls = (el.getAttribute('class') || '');
      const key = cls + '|' + r.toFixed(1);
      if (r < need && !seen.has(key)) {
        seen.add(key);
        add(r < 3 ? 'high' : 'medium', 'contrast', `${r.toFixed(2)}:1 (needs ${need}) <${el.tagName.toLowerCase()} class="${cls}"> ${size}px e.g. "${el.textContent.trim().slice(0, 40)}"`);
      }
    });

    // 2. Accessible names
    document.querySelectorAll('button, a[href], select, input, [role=tab]').forEach(el => {
      if (!visible(el)) return;
      if (!name(el)) add('high', 'name', `${el.tagName.toLowerCase()}#${el.id || ''}.${el.className} has no accessible name`);
    });
    // decorative svgs inside controls should be hidden from AT
    document.querySelectorAll('button svg, a svg').forEach(s => { if (!s.getAttribute('aria-hidden')) { add('low', 'svg-decorative', 'icon svg inside a control lacks aria-hidden'); } });

    // 3. Touch targets (WCAG 2.5.8: 24×24 minimum)
    document.querySelectorAll('button, a[href], select, input, [role=tab]').forEach(el => {
      if (!visible(el)) return;
      const r = el.getBoundingClientRect();
      if ((r.width < 24 || r.height < 24) && !el.closest('.crumbs, .cap-text, .deep, p')) add('medium', 'target-size', `${Math.round(r.width)}×${Math.round(r.height)} "${name(el).slice(0, 30)}"`);
    });

    // 4. Horizontal overflow
    if (document.documentElement.scrollWidth > innerWidth + 1) {
      const culprits = [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.tl-steps, .tabs, .seg, pre, .deep table')).slice(0, 4)
        .map(e => e.tagName.toLowerCase() + '.' + (e.getAttribute('class') || ''));
      add('high', 'overflow-x', `page scrolls sideways at ${innerWidth}px (${document.documentElement.scrollWidth}px wide): ${culprits.join(', ')}`);
    }

    // 5. Structure
    const h1 = document.querySelectorAll('h1');
    if (h1.length !== 1) add('medium', 'headings', `${h1.length} <h1> on page`);
    let last = 0;
    document.querySelectorAll('h1,h2,h3,h4').forEach(h => { const l = +h.tagName[1]; if (last && l > last + 1) add('low', 'headings', `heading jumps h${last}→h${l} ("${h.textContent.trim().slice(0, 30)}")`); last = l; });
    if (!document.querySelector('main')) add('medium', 'landmarks', 'no <main> landmark');
    if (!document.querySelector('nav')) add('low', 'landmarks', 'no <nav> landmark');
    if (!document.querySelector('a.skip, .skip-link')) add('low', 'skip-link', 'no "skip to content" link');
    document.querySelectorAll('[role=tab]').forEach(t => { if (!t.hasAttribute('aria-selected')) add('medium', 'tabs', `tab "${t.textContent.trim()}" lacks aria-selected`); });
    document.querySelectorAll('.tl-step').forEach(b => { if (b.classList.contains('on') && !b.hasAttribute('aria-current')) add('low', 'timeline', 'current step button lacks aria-current'); });
    const ids = {}; document.querySelectorAll('[id]').forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; });
    Object.entries(ids).forEach(([k, v]) => { if (v > 1) add('medium', 'dup-id', `id="${k}" used ${v}×`); });
    document.querySelectorAll('.q-opt').forEach(b => { if (!b.closest('[role=group], fieldset')) { add('low', 'quiz', 'quiz options are not grouped (role=group / fieldset)'); } });

    // 6. Diagram layout
    const svg = document.querySelector('#stage');
    if (svg && !svg.classList.contains('iso')) {
      svg.querySelectorAll('.node:not(.is-hidden)').forEach(g => {
        const card = g.querySelector('.n-card'); const w = +card.getAttribute('width');
        g.querySelectorAll('.n-label, .n-sub').forEach(t => {
          const len = t.getComputedTextLength(); const x = +t.getAttribute('x');
          if (x + len > w - 6) add('medium', 'diagram-text', `node text overflows card: "${t.textContent}" (${Math.round(x + len)} > ${w - 6})`);
        });
      });
      const boxes = [...svg.querySelectorAll('.node:not(.is-hidden)')].map(g => {
        const t = g.getAttribute('transform').match(/translate\(([-\d.]+),([-\d.]+)\)/);
        const c = g.querySelector('.n-card');
        return { x: +t[1], y: +t[2], w: +c.getAttribute('width'), h: +c.getAttribute('height'), name: g.querySelector('.n-label').textContent };
      });
      boxes.forEach(b => { if (b.x < 0 || b.y < 0 || b.x + b.w > 1000 || b.y + b.h > 560) add('medium', 'diagram-node', `node "${b.name}" leaves the canvas`); });
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        if (a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && a.y < b.y + b.h + 4 && b.y < a.y + a.h + 4) add('medium', 'diagram-node', `nodes overlap: "${a.name}" and "${b.name}"`);
      }
      svg.querySelectorAll('.tbl-fo:not(.is-hidden)').forEach(fo => {
        const div = fo.firstChild; const fw = +fo.getAttribute('width'); const fx = +fo.getAttribute('x');
        if (div.scrollWidth > fw + 1) add('medium', 'diagram-table', `table "${div.querySelector('.tbl-title').textContent.slice(0, 30)}" content ${div.scrollWidth}px > box ${fw}px`);
        const fy = +fo.getAttribute('y'); if (fy + div.offsetHeight > 560 || fx + fw > 1000) add('medium', 'diagram-table', `table "${div.querySelector('.tbl-title').textContent.slice(0, 30)}" leaves the canvas`);
      });
      svg.querySelectorAll('.note-fo').forEach(fo => {
        const y = +fo.getAttribute('y'); const n = fo.querySelector('.note');
        const below = fo.firstChild.classList.contains('below');
        const top = below ? y : y + 90 - n.offsetHeight;
        if (top < 0 || top + n.offsetHeight > 560) add('medium', 'diagram-note', `note off canvas: "${n.textContent.slice(0, 40)}"`);
        if (n.offsetHeight > 90) add('medium', 'diagram-note', `note taller than its box: "${n.textContent.slice(0, 40)}"`);
      });
    }

    // 6b. Isometric stage: cards that overflow or cover the diagram, notes off-stage
    const stage = document.querySelector('.stage.is-iso');
    if (stage) {
      const sr = stage.getBoundingClientRect();
      const area = stage.querySelector('.stage-scroll').getBoundingClientRect();
      stage.querySelectorAll('.iso-card:not(.is-hidden)').forEach(c => {
        const r = c.getBoundingClientRect(), t = c.querySelector('.tbl');
        const title = (c.querySelector('.tbl-title') || {}).textContent || '';
        if (t && t.scrollWidth > t.clientWidth + 2) add('medium', 'iso-card', `card content wider than card: "${title.slice(0, 30)}"`);
        if (r.bottom > sr.bottom - 110 || r.top < sr.top) add('medium', 'iso-card', `card runs into subtitles or off-stage: "${title.slice(0, 30)}"`);
        if (innerWidth > 860 && r.left < area.right - 4 && r.right > area.left + 4) add('medium', 'iso-card', `card covers the diagram: "${title.slice(0, 30)}"`);
      });
      stage.querySelectorAll('.iso-note').forEach(n => {
        const r = n.getBoundingClientRect();
        if (r.left < sr.left || r.right > sr.right || r.top < sr.top || r.bottom > sr.bottom) add('medium', 'iso-note', `note leaves the stage: "${n.textContent.slice(0, 40)}"`);
      });
      const labels = [...stage.querySelectorAll('.i-lab:not(.is-hidden) .n-label')].map(t => ({ r: t.getBoundingClientRect(), s: t.textContent }));
      for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
        const a = labels[i].r, b = labels[j].r;
        if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) add('medium', 'iso-label', `labels overlap: "${labels[i].s}" / "${labels[j].s}"`);
      }
    }

    // 6c. 3D stage (js/scene3d.js): node labels that overlap or leave the canvas
    const cv = document.querySelector('canvas.scene3d');
    if (cv) {
      const cr = cv.getBoundingClientRect();
      const vis = el => !el.classList.contains('is-hidden') && el.style.display !== 'none' && +(el.style.opacity || 1) > 0.5;
      const labs = [...document.querySelectorAll('.l3 .n3-label')].filter(vis).map(t => ({ r: t.getBoundingClientRect(), s: (t.querySelector('b') || t).textContent }));
      labs.forEach(l => { if (l.r.left < cr.left - 2 || l.r.right > cr.right + 2 || l.r.top < cr.top - 2 || l.r.bottom > cr.bottom + 2) add('medium', '3d-label', `label leaves the 3D canvas: "${l.s}"`); });
      for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
        const a = labs[i].r, b = labs[j].r;
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 6 && oy > 6) add('medium', '3d-label', `3D labels overlap: "${labs[i].s}" / "${labs[j].s}"`);
      }
    }

    // 7. Global
    if (!document.documentElement.lang) add('medium', 'lang', '<html> has no lang');
    const css = [...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).join('\n'); } catch (e) { return ''; } }).join('\n');
    if (!/focus-visible/.test(css)) add('high', 'focus', 'no :focus-visible styles defined');
    if (!window.DEReducedMotionAware) add('medium', 'motion', 'JS packet animations ignore prefers-reduced-motion');
    return issues;
  }

  async function sweep(opts) {
    opts = Object.assign({ themes: ['light', 'dark'], widths: [1280, 375] }, opts);
    const all = [];
    // Measure settled colours, not mid-transition ones (theme switches fade over ~0.15–0.5 s).
    const freeze = document.createElement('style'); freeze.id = 'audit-freeze';
    freeze.textContent = '*, *::before, *::after { transition: none !important; }';
    document.head.appendChild(freeze);
    const hashBefore = location.hash;
    const themeBefore = document.documentElement.dataset.theme;
    for (const theme of opts.themes) {
      document.documentElement.dataset.theme = theme;
      const labs = window.DE_SQL ? ['#/practice', '#/practice/sql', '#/practice/sql/free', '#/practice/sql/fan-out'] : [];
      for (const route of ['#/', '#/cheatsheet', '#/map', '#/review', '#/review/interview/modeling', '#/favorites', '#/tools', '#/learn/history', '#/progress', ...labs]) { location.hash = route; await sleep(150); all.push(...page(`${theme} ${route}`)); }
      // search results under the header box
      if (window.DEFind) { const q = document.getElementById('q'); q.value = 'partition'; q.oninput(); await sleep(60); all.push(...page(`${theme} search`)); q.value = ''; q.oninput(); }
      // the SQL lab: every step of a finished query
      if (labs.length) {
        location.hash = '#/practice/sql/free'; await sleep(150);
        for (const c of document.querySelectorAll('.sq-chip')) { c.click(); await sleep(60); all.push(...page(`${theme} sql step ${c.textContent}`)); }
      }
      // the pipeline lab: every incident before, at the end of the failing run, and while fixing it
      if (window.DE_PIPES) for (const r of ['', ...window.DE_PIPES.map(c => '/' + c.id)]) {
        location.hash = '#/practice/pipeline' + r; await sleep(150); all.push(...page(`${theme} #/practice/pipeline${r}`));
        if (!r) continue;
        document.querySelector('[data-a="end"]').click(); document.querySelector('[data-d]').click(); document.querySelector('[data-a="hint"]').click();
        await sleep(60); all.push(...page(`${theme} pipeline ${r.slice(1)} after the run`));
      }
      // the storage lab: every exercise before and after the first run, and with the answer set
      if (window.DE_STORES) for (const x of [null, ...window.DE_STORES]) {
        location.hash = '#/practice/storage' + (x ? '/' + x.id : ''); await sleep(150); all.push(...page(`${theme} storage ${x ? x.id : 'list'}`));
        if (!x) continue;
        document.querySelector('[data-a="watch"]').click(); await sleep(1700); document.querySelector('[data-d]').click(); document.querySelector('[data-a="hint"]').click();
        await sleep(60); all.push(...page(`${theme} storage ${x.id} after the run`));
        for (const k in x.fix) document.querySelector(`[data-k="${k}"][data-i="${window.DE_STORE_KNOBS[k].options.findIndex(o => o[0] === x.fix[k])}"]`).click();
        document.querySelector('[data-a="run"]').click(); await sleep(1700); all.push(...page(`${theme} storage ${x.id} solved`));
      }
      // mixed practice: one session, every question before and after the answer
      if (window.DEMix) {
        location.hash = '#/practice/mix'; await sleep(150); all.push(...page(`${theme} mix start`)); document.querySelector('[data-a="go"]').click();
        for (let i = 0; i < 10; i++) { await sleep(40); all.push(...page(`${theme} mix question`)); document.querySelector('[data-o]').click(); await sleep(40); all.push(...page(`${theme} mix answered`)); document.querySelector('[data-a="next"]').click(); }
        await sleep(60); all.push(...page(`${theme} mix result`));
      }
      // Connections: the first question before and after the answer, and the result
      if (window.DE_GRAPH_WHY) {
        location.hash = '#/practice/link'; await sleep(150); all.push(...page(`${theme} connections start`)); document.querySelector('[data-a="go"]').click();
        for (let i = 0; i < 8; i++) { await sleep(40); all.push(...page(`${theme} connections question`)); document.querySelector('[data-a="show"]').click(); await sleep(40); all.push(...page(`${theme} connections answer`)); document.querySelector('[data-g="2"]').click(); }
        await sleep(60); all.push(...page(`${theme} connections result`));
        location.hash = '#/'; await sleep(150); all.push(...page(`${theme} today's list`));
        location.hash = '#/progress'; await sleep(150); document.querySelector('.pg-text').open = true; all.push(...page(`${theme} progress with answers`));
      }
      // the mock interview: every page of every interview
      if (window.DE_MOCKS) for (const x of [null, ...window.DE_MOCKS]) {
        location.hash = '#/practice/mock' + (x ? '/' + x.id : ''); await sleep(150); all.push(...page(`${theme} mock ${x ? x.id : 'list'}`));
        if (!x) continue;
        document.querySelector('[data-a="start"]').click();
        for (const q of x.questions) { await sleep(40); if (q.kind === 'sql') document.querySelector('[data-a="run"]').click(); all.push(...page(`${theme} mock ${x.id} ${q.kind}`)); document.querySelector('[data-a="next"]').click(); }
        await sleep(60); document.querySelectorAll('.mk-card details').forEach(d => { d.open = true; }); document.querySelector('.mk-tick input').click(); all.push(...page(`${theme} mock ${x.id} grading`));
        document.querySelector('[data-a="save"]').click(); await sleep(60); all.push(...page(`${theme} mock ${x.id} result`));
      }
      // the modeling lab: every exercise at the start, with everything in the first table, and solved
      if (window.DE_MODELS) for (const x of [null, ...window.DE_MODELS]) {
        location.hash = '#/practice/model' + (x ? '/' + x.id : ''); await sleep(150); all.push(...page(`${theme} model ${x ? x.id : 'list'}`));
        if (!x) continue;
        const put = (k, t) => { document.querySelector(`[data-c="${k}"]`).click(); document.querySelector(`[data-drop="${t}"]`).click(); }, want = x.cards ? Object.fromEntries(x.cards.map((c, i) => [i, c[1]])) : x.place;
        document.querySelector(`[data-g="${x.grain.right}"]`).click();
        for (const at of [() => x.tables[0].id, k => want[k]]) {
          for (const k in want) put(k, at(k));
          document.querySelector('[data-a="check"]').click(); await sleep(60); all.push(...page(`${theme} model ${x.id} checked`));
        }
        await sleep(2000);   // the rows finish moving
      }
      for (const l of window.DE_LESSONS) {
        location.hash = '#/lesson/' + l.id; await sleep(150);
        const steps = document.querySelectorAll('.tl-step');
        for (let i = 0; i < steps.length; i++) {
          steps[i].click(); await sleep(70);
          all.push(...page(`${theme} ${l.id} step ${i + 1}`));
        }
        for (const t of ['deep', 'quiz', 'rules']) { location.hash = `#/lesson/${l.id}/${t}`; await sleep(80); all.push(...page(`${theme} ${l.id}/${t}`)); }
      }
    }
    if (themeBefore) document.documentElement.dataset.theme = themeBefore; else delete document.documentElement.dataset.theme;
    location.hash = hashBefore;
    freeze.remove();
    // de-duplicate by rule+message, keep first context and a count
    const map = new Map();
    all.forEach(i => { const k = i.rule + '|' + i.msg.split(' e.g. ')[0]; if (!map.has(k)) map.set(k, Object.assign({ count: 0 }, i)); map.get(k).count++; });
    const out = [...map.values()].sort((a, b) => ['high', 'medium', 'low'].indexOf(a.sev) - ['high', 'medium', 'low'].indexOf(b.sev));
    const summary = out.reduce((s, i) => (s[i.sev] = (s[i.sev] || 0) + 1, s), {});
    return { summary, issues: out };
  }

  window.DEAudit = { page, sweep };
})();
