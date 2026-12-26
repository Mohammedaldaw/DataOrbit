/* DataOrbit app shell: routing, home, favorites, cheatsheet, and the lesson player.
   Player, two ways to go through a lesson:
   - manual (default): each step animates and shows its subtitles, then waits; Back / Next (or ← →) move between steps.
   - voice: Play with voice narrates from step 1 with the recorded voices and moves on by itself until the end. */
(function () {
  'use strict';

  const MODULES = window.DE_PARTS.map(([id, title, about], i) => ({ id, n: String(i + 1).padStart(2, '0'), title: { en: title }, about }));   // js/lessons/outline.js
  window.DE_MODULES = MODULES;   // the board shows the module's name
  const LESSONS = (window.DE_LESSONS || []).slice().sort((a, b) =>
    MODULES.findIndex(m => m.id === a.module) - MODULES.findIndex(m => m.id === b.module) || (a.order || 0) - (b.order || 0));
  const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
  LESSONS.forEach(l => { [l.group, l.ask, l.tools] = window.DE_OUTLINE[l.id] || ['', '', []]; });

  /* ---------- per-browser state ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('dea.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dea.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  const settings = Object.assign({ captions: true, rate: 1, volume: 70, capLang: 'en', theme: '' }, store.get('settings', {}));
  // English only: drop language settings left over from older saves.
  delete settings.lang; delete settings.speaker; delete settings.voice_ar;
  const save = () => store.set('settings', settings);
  // D5: captions start hidden while the voice plays (the CC button brings them back). One-time reset for old saves.
  if (!settings.capsV4) { settings.captions = false; settings.capsV4 = 1; save(); }
  const done = new Set(store.get('done', []));
  const favs = new Set(store.get('favs', []));
  const markDone = id => { done.add(id); store.set('done', [...done]); };
  /* Review queue (D7): every quiz answer is logged, and each question becomes an FSRS card. */
  const cards = store.get('cards', {});
  const qKey = (id, qi) => `${id}:${qi}`;
  function recordAnswer(id, qi, ok) {
    const k = qKey(id, qi);
    cards[k] = window.FSRS.review(cards[k], ok ? 3 : 1);
    store.set('cards', cards);
    const log = store.get('log', []);
    log.push([Date.now(), id, qi, ok ? 1 : 0]);
    store.set('log', log.slice(-3000));
  }
  // Trick questions from the Interview tab are cards too: key trick:<lessonId>:<index>, graded 1..4 (again, hard, good, easy).
  const tKey = (id, n) => `trick:${id}:${n}`;
  const parseKey = k => { const p = k.split(':'); return p[0] === 'trick' ? { trick: true, id: p[1], i: +p[2] } : { trick: false, id: p[0], i: +p[1] }; };
  function gradeTrick(id, n, g) {
    const k = tKey(id, n);
    cards[k] = window.FSRS.review(cards[k], g);
    store.set('cards', cards);
    const log = store.get('log', []);
    log.push([Date.now(), id, 't' + n, g >= 3 ? 1 : 0]);
    store.set('log', log.slice(-3000));
  }
  const tricksOf = id => (byId[id] && byId[id].iv && byId[id].iv.tricks) || [];
  const validCard = k => { const c = parseKey(k), L = byId[c.id]; return !!L && !!(c.trick ? tricksOf(c.id)[c.i] : L.quiz && L.quiz[c.i]); };
  // Due: cards whose time has come. New: quiz and trick questions from favorite lessons never answered yet (up to 10 at a time).
  function reviewQueue() {
    const now = Date.now();
    const due = Object.keys(cards).filter(k => validCard(k) && cards[k].due <= now).sort((a, b) => cards[a].due - cards[b].due);
    const fresh = [];
    favs.forEach(id => {
      (byId[id] && byId[id].quiz || []).forEach((q, qi) => { if (!cards[qKey(id, qi)]) fresh.push(qKey(id, qi)); });
      tricksOf(id).forEach((q, n) => { if (!cards[tKey(id, n)]) fresh.push(tKey(id, n)); });
    });
    return { due, fresh: fresh.slice(0, 10) };
  }
  // solved lab items whose review day has come: [{ lab, title, href }]
  const labsDue = () => (window.DE_LABS || []).flatMap(l => l.due({ store }).map(x => ({ lab: l.title, title: x.title, href: `#/practice/${l.id}/${x.id}` })));
  const dueCount = () => { const q = reviewQueue(); return q.due.length + q.fresh.length + labsDue().length; };
  const toggleFav = id => { favs.has(id) ? favs.delete(id) : favs.add(id); store.set('favs', [...favs]); };
  if (settings.theme) document.documentElement.dataset.theme = settings.theme;

  const T = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v.en || '') : (v == null ? '' : v);
  const UI = {
    learn: { en: 'Learn' }, favorites: { en: 'Favorites' }, cheat: { en: 'Cheatsheet' },
    search: { en: 'Search' }, start: { en: 'Start' },
    play: { en: 'Play with voice' }, pause: { en: 'Pause' }, replay: { en: 'Replay' },
    deep: { en: 'Deep dive' }, quiz: { en: 'Quiz' }, interview: { en: 'Interview' },
    ivAnswer: { en: 'The 30-second answer' }, ivTricks: { en: 'Trick questions' }, ivRules: { en: 'Rules of thumb' },
    ivReveal: { en: 'Show answer' }, ivHow: { en: 'How well did you know it?' },
    g1: { en: 'Again' }, g2: { en: 'Hard' }, g3: { en: 'Good' }, g4: { en: 'Easy' },
    revQueue: { en: 'Due queue' }, refresh: { en: 'Interview refresh' },
    refPick: { en: 'Pick a module to drill all of its trick questions, due or not. Each answer you grade reschedules that card.' },
    refTricks: { en: 'trick questions' }, refAll: { en: 'All modules' }, refDone: { en: 'Module done. Pick another one, or come back to the due queue later.' },
    refNone: { en: 'This module has no trick questions yet.' },
    transcript: { en: 'Full transcript' },
    step: { en: 'Step' }, of: { en: 'of' },
    done: { en: 'Done' }, takeQuiz: { en: 'Take the quiz' }, next: { en: 'Next' },
    playSilent: { en: 'Play' }, idleSilent: { en: 'Captions only, no voice yet' },
    seek: { en: 'Position in the lesson' }, volume: { en: 'Volume' }, capPick: { en: 'Captions' }, tCcEn: { en: 'Captions in English' }, tCcAr: { en: 'Captions in Arabic' }, tCcFail: { en: 'The Arabic captions did not load. Try again.' }, fullOn: { en: 'Full screen' }, fullOff: { en: 'Exit full screen' },
    tVoice: { en: 'Narration started' }, tCaps: { en: 'Captions playing, no sound' },
    tPaused: { en: 'Paused' }, tResumed: { en: 'Resumed' },
    tStep: { en: 'Step' }, tCcOff: { en: 'Captions hidden' },
    tSpeed: { en: 'Speed' }, tNarEn: { en: 'English narrator' },
    tFavOn: { en: 'Added to favorites' }, tFavOff: { en: 'Removed from favorites' },
    tDark: { en: 'Dark theme' }, tLight: { en: 'Light theme' },
    tStart: { en: 'Back to step 1' },
    doneTitle: { en: 'Lesson complete!' }, doneSub: { en: 'Nice work. Lock it in with the quiz.' },
    replay: { en: 'Replay' }, tDone: { en: 'Lesson marked complete' },
    tRight: { en: 'Correct!' }, tWrong: { en: 'Not quite, see why below' }, noVoice: { en: 'No recording yet · subtitles only' },
    back: { en: 'Back' }, finish: { en: 'Finish' },
    manual: { en: 'Go at your own pace' },
    review: { en: 'Review' }, sources: { en: 'Sources' },
    revEmpty: { en: 'Nothing to review right now. Quiz answers, trick questions you grade on the Interview tab, and questions from your favorite lessons come back here on a schedule.' },
    revDone: { en: 'Review done for now.' }, revNext: { en: 'Next question' },
    revDue: { en: 'due' }, revNew: { en: 'new from favorites' },
    revBack: { en: 'Comes back' }, openLesson: { en: 'Open the lesson' },
    map: { en: 'Map' }, practice: { en: 'Practice' },
    revLabs: { en: 'Due in the labs' }, revLabsSub: { en: 'You solved these before. Can you still do it without a hint?' },
    knobTry: { en: 'Try it: pick a value and watch the diagram.' }
  };
  const t = k => T(UI[k]);

  // The volume slider is in percent of how loud it sounds. Ears are not linear: half as loud is about 10 dB down.
  const loudness = () => Math.pow(settings.volume / 100, 1.66);
  const canSetVolume = (() => { const a = new Audio(); a.volume = 0.5; return a.volume === 0.5; })();   // iPhones only follow their own buttons
  /* ---------- helpers ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // One toast at a time that says what a button just did. kind: '' | 'ok' | 'warn'.
  let toastTimer = null, pendingToast = null;
  function toast(msg, kind) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = msg;
    void el.offsetWidth; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
  }
  // A short "pressed" pulse on any button, so every click visibly lands.
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('button, .btn, a.ls-link');
    if (!b || b.disabled) return;
    b.classList.remove('pressed'); void b.offsetWidth; b.classList.add('pressed');
    setTimeout(() => b.classList.remove('pressed'), 450);
  });

  const icon = (name, size) => `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="${size || 18}" height="${size || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${window.DEIcons[name] || ''}</svg>`;
  const star = on => `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">${window.DEIcons.star}</svg>`;
  const view = $('#view');

  // The way back, first thing on every page below a top-level one. It names where it goes. data-up restores the scroll position there.
  // o: { at: '3 of 28', list, item, base } adds previous and next; { lesson } adds the lesson that explains the idea.
  function back(href, label, o) {
    o = o || {};
    const i = o.list ? o.list.indexOf(o.item) : -1, at = o.list ? `${i + 1} of ${o.list.length}` : o.at;
    const step = (x, name, ic) => x ? `<a class="icon-btn" href="${o.base}${x.id}" aria-label="${name}: ${esc(x.title)}" title="${name}: ${esc(x.title)}">${icon(ic, 16)}</a>` : `<span class="icon-btn off" aria-hidden="true">${icon(ic, 16)}</span>`;
    return `<nav class="backbar" aria-label="Back">
      <a class="btn back-btn" data-up href="${href}">${icon('back', 16)}<span>${esc(label)}</span></a>${at ? `<span class="bb-at">${esc(at)}</span>` : ''}
      <span class="bb-end">${o.lesson && byId[o.lesson] ? `<a class="btn" href="#/lesson/${o.lesson}">Lesson</a>` : ''}${o.list ? step(o.list[i - 1], 'Previous', 'left') + step(o.list[i + 1], 'Next', 'right') : ''}</span></nav>`;
  }
  const isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const setTitle = s => { document.title = s ? `${s} · DataOrbit` : 'DataOrbit'; };

  function header(active) {
    return `<a class="skip-link" href="#main">Skip to content</a>
    <header class="top">
      <a class="brand" href="#/"><span class="brand-mark"><svg aria-hidden="true" focusable="false" viewBox="48 40 176 176" width="15" height="15" fill="currentColor"><path fill-rule="evenodd" d="M48 40H136A88 88 0 0 1 136 216H48ZM184 128A48 48 0 1 0 88 128A48 48 0 1 0 184 128Z"/><circle cx="136" cy="128" r="20"/></svg></span><span>DataOrbit</span></a>
      <nav class="topnav" aria-label="Main">
        <a href="#/" class="${active === 'learn' ? 'on' : ''}">${icon('layers', 15)} <span class="nav-t">${t('learn')}</span></a>
        <a href="#/map" class="${active === 'map' ? 'on' : ''}">${icon('dag', 15)} <span class="nav-t">${t('map')}</span></a>
        <a href="#/practice" class="${active === 'practice' ? 'on' : ''}">${icon('practice', 15)} <span class="nav-t">${t('practice')}</span></a>
        <a href="#/review" class="${active === 'review' ? 'on' : ''}">${icon('check', 15)} <span class="nav-t">${t('review')}</span>${(n => n ? `<span class="count">${n}</span>` : '')(dueCount())}</a>
        <a href="#/progress" class="${active === 'progress' ? 'on' : ''}">${icon('chart', 15)} <span class="nav-t">Progress</span></a>
        <a href="#/cheatsheet" class="${active === 'cheat' ? 'on' : ''}">${icon('log', 15)} <span class="nav-t">${t('cheat')}</span></a>
      </nav>
      <div class="top-right">
        <label class="search">${icon('search', 15)}<input id="q" type="search" placeholder="${t('search')}" aria-label="Search lessons, ideas, practice and questions" autocomplete="off"><kbd aria-hidden="true">/</kbd></label>
        <button class="icon-btn" id="themeBtn" aria-label="Switch light or dark theme" title="Light or dark">${icon(isDark() ? 'sun' : 'moon', 16)}</button>
      </div>
    </header>`;
  }
  function wireHeader() {
    $('#themeBtn').onclick = () => {
      settings.theme = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = settings.theme; save();
      $('#themeBtn').innerHTML = icon(isDark() ? 'sun' : 'moon', 16);
      toast(t(settings.theme === 'dark' ? 'tDark' : 'tLight'));
    };
    window.DEFind.attach($('#q'), { LESSONS, T, esc, icon });
  }

  const TICK = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.6 4.5L19 7.5"/></svg>';
  /* ---------- the Learn pages: every lesson is a square ---------- */
  // The logos are drawn once, in a hidden sprite; every other place points to it. Hovering one names the tool.
  const TOOLS = [...new Set(LESSONS.flatMap(l => l.tools))];
  const usedBy = x => LESSONS.filter(l => l.tools.includes(x));
  const sprite = () => `<svg class="tl-sprite" aria-hidden="true" focusable="false" width="0" height="0">${TOOLS.map((x, i) => window.DEToolIcon(x, 20).replace(/^<svg [^>]*?(viewBox="[^"]*")([^>]*)>/, `<symbol id="tl-${i}" $1$2>`).replace(/<\/svg>$/, '</symbol>')).join('')}</svg>`;
  const logo = (x, size) => `<svg class="tl-logo" aria-hidden="true" focusable="false" width="${size}" height="${size}"><use href="#tl-${TOOLS.indexOf(x)}"/></svg>`;
  // "How a database finds a row fast (indexes)": the plain name, and the term under it
  const nameParts = l => { const m = T(l.title).match(/^(.*?)\s*\((.*)\)$/); return m ? [m[1], m[2]] : [T(l.title), '']; };
  const numberOf = l => LESSONS.filter(x => x.module === l.module).indexOf(l) + 1;
  const partOf = l => MODULES.find(m => m.id === l.module);
  const nextLesson = () => LESSONS.find(l => !done.has(l.id));

  // light: the tool that is lit; part: say which part it is in (Favorites mixes them)
  function square(l, light, part) {
    const ok = done.has(l.id), fav = favs.has(l.id), next = l === nextLesson(), [name, term] = nameParts(l), tools = light && l.tools.includes(light) ? [light, ...l.tools.filter(x => x !== light)] : l.tools;
    return `<li class="ls${ok ? ' is-done' : ''}${next ? ' is-next' : ''}${light && !l.tools.includes(light) ? ' is-dark' : ''}" data-id="${l.id}"><a class="ls-link" href="#/lesson/${l.id}" aria-expanded="false">
      <span class="ls-top"><span class="ic">${ok ? TICK : icon(l.icon, 20)}</span><span class="ls-n">${part ? esc(T(partOf(l).title)) : numberOf(l)}${part ? '' : ok ? ' · Done' : next ? ' · Next' : ''}</span></span>
      <b>${esc(name)}</b>${term ? `<small>${esc(term)}</small>` : ''}
      ${l.tools.length ? `<span class="ls-tools"><span class="sr-only">Tools: ${esc(l.tools.join(', '))}</span>${tools.slice(0, 4).map(x => `<span class="ls-tool${x === light ? ' on' : ''}" data-name="${esc(x)}" aria-hidden="true">${logo(x, 20)}</span>`).join('')}${l.tools.length > 4 ? `<span class="ls-more" data-name="${esc(tools.slice(4).join(', '))}" aria-hidden="true">+${l.tools.length - 4}</span>` : ''}</span>` : ''}</a>
      <button class="fav-btn${fav ? ' on' : ''}" data-fav="${l.id}" aria-pressed="${fav}" aria-label="Favorite ${esc(T(l.title))}">${star(fav)}</button></li>`;
  }
  const picture = l => `<img class="ls-pic" src="js/lessons/pictures/${l.id}.webp" width="640" height="360" alt="">`;
  const toolNames = l => l.tools.length ? `<p class="ls-names">${l.tools.map(x => `<span>${logo(x, 18)}${esc(x)}</span>`).join('')}</p>` : '';
  // beside the squares: what the lesson under the pointer looks like and which question it answers
  function previewHtml(l) {
    return `${picture(l)}<div><p class="pv-at">${l === nextLesson() ? 'Your next lesson' : esc(T(partOf(l).title)) + (l.group ? ' · ' + esc(l.group) : '')}</p><h2>${esc(T(l.title))}</h2><p class="pv-ask">${esc(l.ask)}</p>${toolNames(l)}
      <a class="btn primary" href="#/lesson/${l.id}">${PLAY_SVG} ${done.has(l.id) ? 'Watch again' : 'Start lesson'}</a></div>`;
  }
  // under the row of a pressed square: what happens in the lesson, and every way into it
  function openedHtml(l) {
    const todo = window.DEPractice.forLesson(l.id);
    return `<li class="ls-open" id="lsOpen"><button class="icon-btn ls-close" aria-label="Close">${CLOSE}</button>
      <div class="lo-pic">${picture(l)}</div>
      <div class="lo-main"><p class="lo-ask">${esc(l.ask)}</p>${toolNames(l)}
        <div class="rev-actions"><a class="btn primary" href="#/lesson/${l.id}">${PLAY_SVG} ${done.has(l.id) ? 'Watch again' : 'Start lesson'}</a><a class="btn" href="#/lesson/${l.id}/deep">Deep dive</a><a class="btn" href="#/lesson/${l.id}/quiz">Quiz</a><a class="btn" href="#/lesson/${l.id}/interview">Interview</a></div></div>
      <div class="lo-steps"><h3>What you will see</h3><ol>${l.steps.map((x, i) => `<li><a href="#/lesson/${l.id}/s${i}">${esc(T(x.short || x.title))}</a></li>`).join('')}</ol>
        ${todo.length ? `<h3>Then do it yourself</h3><p class="lo-do">${todo.map(x => `<a href="${x.href}">${esc(x.title)}<small>${esc(x.labTitle)}</small></a>`).join('')}</p>` : ''}</div></li>`;
  }
  const CLOSE = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  // What the squares on a page do: hover or focus shows a preview, a press opens the lesson in place, the star keeps it.
  function wireSquares(afterStar) {
    const root = $('.learn-body'), pre = $('#preview'); let shown = '', timer = 0, open = null;
    const show = l => { if (!pre || shown === l.id) return; shown = l.id; pre.innerHTML = previewHtml(l); };
    const soon = e => { const li = e.target.closest('.ls'); clearTimeout(timer); if (li) timer = setTimeout(() => show(byId[li.dataset.id]), e.type === 'focusin' ? 0 : 110); };   // passing over a square on the way to the preview changes nothing
    const first = pre && (byId[pre.dataset.first] || nextLesson() || LESSONS[0]); if (first) show(first);
    root.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') soon(e); });
    root.addEventListener('pointerleave', () => clearTimeout(timer));
    root.addEventListener('focusin', soon);
    const link = () => open && root.querySelector(`.ls[data-id="${open}"] .ls-link`);
    function close(focus) {
      const a = link(), box = $('#lsOpen'); if (a) { a.setAttribute('aria-expanded', 'false'); a.removeAttribute('aria-controls'); a.parentElement.classList.remove('is-open'); if (focus) a.focus(); }
      if (box) box.remove(); open = null;
    }
    // the box goes after the last square of the row
    function place() {
      const a = link(), box = $('#lsOpen'); if (!a) return;
      const li = a.parentElement, all = [...li.parentElement.children].filter(x => x.classList.contains('ls')), cols = getComputedStyle(li.parentElement).gridTemplateColumns.split(' ').length;
      const last = all[Math.min(all.length - 1, (Math.floor(all.indexOf(li) / cols) + 1) * cols - 1)];
      if (box) last.after(box); else last.insertAdjacentHTML('afterend', openedHtml(byId[open]));
      const b = $('#lsOpen'), r = li.getBoundingClientRect(); b.style.setProperty('--at', `${Math.round(r.left + r.width / 2 - b.getBoundingClientRect().left)}px`);
    }
    function openIt(li) {
      const was = open, y = li.getBoundingClientRect().top; close(); if (was === li.dataset.id) return;
      open = li.dataset.id; li.classList.add('is-open'); place(); const a = link(); a.setAttribute('aria-expanded', 'true'); a.setAttribute('aria-controls', 'lsOpen');
      clearTimeout(timer); show(byId[open]);
      window.scrollBy(0, li.getBoundingClientRect().top - y);   // closing another one above must not move the square under the pointer
      const high = li.getBoundingClientRect().top - barBottom() - 12; if (high < 0) window.scrollBy(0, high);   // it was partly under the header
      const low = $('#lsOpen').getBoundingClientRect().bottom - innerHeight + 16; if (low > 0) window.scrollBy(0, Math.min(low, li.getBoundingClientRect().top - barBottom() - 12));
    }
    root.addEventListener('click', e => {
      const f = e.target.closest('[data-fav]'), a = e.target.closest('.ls-link');
      if (e.target.closest('.ls-close')) return close(true);
      if (f) {
        toggleFav(f.dataset.fav); const on = favs.has(f.dataset.fav); toast(t(on ? 'tFavOn' : 'tFavOff'), on ? 'ok' : '');
        if (afterStar) return afterStar();
        f.classList.toggle('on', on); f.setAttribute('aria-pressed', on); f.innerHTML = star(on); $('.side a[href="#/favorites"] small').textContent = favs.size || '';
      } else if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); clicked = null; openIt(a.parentElement); }
    });
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { e.preventDefault(); close(true); } });
    return { place, close, show };
  }
  // the lowest edge of what stays at the top while the page scrolls
  const barBottom = () => ['.top', '.side', '.tl-on'].reduce((n, q) => {
    const e = $(q), c = e && getComputedStyle(e); if (!e || c.position !== 'sticky' || !e.offsetHeight || (q === '.side' && !$('.side-btn').offsetHeight)) return n;
    return Math.max(n, parseFloat(c.top) + (q === '.side' ? $('.side-btn') : e).offsetHeight);
  }, 0);
  function wireFavs(after) {
    document.querySelectorAll('[data-fav]').forEach(b => b.onclick = e => {
      e.preventDefault(); toggleFav(b.dataset.fav);
      const on = favs.has(b.dataset.fav);
      pendingToast = [on ? 'tFavOn' : 'tFavOff', on ? 'ok' : ''];
      after();
    });
  }

  /* ---------- pages ---------- */
  // The Learn pages share one frame: every part, the tools and the favorites stay in a list at the side, the squares fill the rest,
  // and on a wide screen a preview stands beside them. On a phone the list folds into one button that stays at the top.
  function learnPage(on, body, above, first) {
    const fin = LESSONS.filter(l => done.has(l.id)).length;
    const item = (href, id, mark, label, end) => `<a href="${href}" data-side="${id}"${on === id ? ' class="on" aria-current="page"' : ''}><span class="sd-n" aria-hidden="true">${mark}</span><span>${esc(label)}</span><small>${end || ''}</small></a>`;
    view.innerHTML = header('learn') + `<main class="home learn" id="main" tabindex="-1">${above || ''}${sprite()}<div class="learn-in${first === null ? ' no-preview' : ''}">
      <nav class="side" aria-label="Lessons"><button class="side-btn" aria-expanded="false" aria-controls="sideList"><span>All parts, tools and favorites</span>${icon('down', 18)}</button>
        <div class="side-list" id="sideList">${MODULES.map(m => {
          const ls = LESSONS.filter(l => l.module === m.id), n = ls.filter(l => done.has(l.id)).length;
          return item(`#/learn/${m.id}`, m.id, n === ls.length ? TICK : +m.n, T(m.title), n ? `${n} of ${ls.length}` : ls.length);
        }).join('')}<hr>${item('#/tools', 'tools', icon('search', 16), 'Find by tool')}${item('#/favorites', 'favorites', star(false), t('favorites'), favs.size || '')}
          <div class="side-prog"><span>${fin} of ${LESSONS.length} lessons finished</span><div class="prog"><i style="width:${fin / LESSONS.length * 100}%"></i></div></div></div></nav>
      <div class="learn-body">${body}</div>${first === null ? '' : `<aside class="preview" id="preview" aria-label="Preview" data-first="${first || ''}"></aside>`}</div></main>`;
    wireHeader();
    const b = $('.side-btn'); b.onclick = () => b.setAttribute('aria-expanded', b.parentElement.classList.toggle('open'));
  }
  // what js/app/coach.js and js/app/progress.js work with
  const ctx = () => ({ store, LESSONS, MODULES, byId, T, esc, rich, icon, toast, mastery, due: reviewQueue().due.length + labsDue().length });
  // The top of the home page: a welcome the first time, then today's list
  function todayHtml(plan) {
    if (!plan) {
      const first = LESSONS[0];
      return `<section class="today is-new"><div><h1>Learn data engineering by doing it</h1><p class="today-lead">Watch an idea work, break it in a lab, then prove that you still know it next week.</p></div>
        <div class="rev-actions"><a class="btn primary big" href="#/lesson/${first.id}">${PLAY_SVG} Start: <span>${esc(T(first.title))}</span></a><a class="btn big" href="#/practice/mix">I know some of this, test me</a></div></section>`;
    }
    const go = plan.find(x => !x.done), save = done.size >= 5 && Date.now() - store.get('savedAt', 0) > 30 * 864e5;
    return `<section class="today has-list"><h1>Today</h1><ul class="today-list">${plan.map(x => `<li><a href="${x.href}" class="${x.done ? 'done' : ''}"><span class="tick" aria-hidden="true">${x.done ? TICK : ''}</span><span><b>${esc(x.title)}</b><small>${esc(x.done ? 'Done' : x.why)}</small></span></a></li>`).join('')}</ul>
      <div class="rev-actions">${go ? `<a class="btn primary" href="${go.href}" aria-label="Start: ${esc(go.title)}">${PLAY_SVG} Start</a>` : '<p class="today-done">That was today\'s list.</p><button class="btn" id="moreToday">Give me another round</button>'}</div>
      ${save ? '<p class="today-save">Your progress is only in this browser. <a href="#/progress">Save a copy</a></p>' : ''}</section>`;
  }
  /* Every part on one page. #/ is its top, #/learn/<part> a part of it, #/tools the list of tools, #/tools/<tool> lights up the
     lessons that use a tool and leaves the others dark. Moving between them scrolls; the page is not drawn again (see route). */
  let lessonsPage = null;
  function renderLessons() {
    stopPlayer();
    const most = TOOLS.map(x => [x, usedBy(x).length]).sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x[0]);
    const chip = x => `<button class="tl-tool" data-tool="${esc(x)}" aria-pressed="false">${logo(x, 20)}<span>${esc(x)}</span></button>`;
    learnPage('', `<section class="tl" id="tools"><h2 class="sr-only">Find by tool</h2><div class="tl-row">${most.map(chip).join('')}<button class="tl-all" id="toolAll" aria-expanded="false" aria-controls="toolList">All ${TOOLS.length} tools ${icon('down', 16)}</button></div>
        <div class="tl-list" id="toolList" hidden><label class="search tl-find">${icon('search', 16)}<input id="toolQ" type="search" placeholder="Type a tool, like Kafka" aria-label="Filter the tools" autocomplete="off"></label>
        ${window.DE_TOOLS.map(([title, xs]) => `<section class="tl-job"><h3>${esc(title)}</h3><div>${xs.map(chip).join('')}</div></section>`).join('')}
        <p class="empty" id="toolNone" hidden>No lesson names that tool. The search at the top also looks inside the lessons.</p></div></section>
      <div class="tl-on" id="toolOn" role="status" hidden></div>
      ${MODULES.map(m => `<section class="lp" id="part-${m.id}"><header class="lp-head"><h2 tabindex="-1">${esc(T(m.title))}</h2><p>${esc(m.about)}</p></header><ol class="lss"></ol></section>`).join('')}
      <a class="lp-next" href="#/practice"><span><small>That was the last part</small><b>Now practice it</b></span>${icon('right', 20)}</a>`, todayHtml(window.DECoach.plan(ctx())));
    let light = null, at = '';
    const part = id => $(`#part-${id}`), sideLink = id => $(`.side [data-side="${id}"]`);
    const fill = () => MODULES.forEach(m => { const ls = LESSONS.filter(l => l.module === m.id); part(m.id).querySelector('.lss').innerHTML = ls.map(l => square(l, light)).join(''); part(m.id).classList.toggle('is-dark', !!light && !ls.some(l => l.tools.includes(light))); });
    fill();
    const squares = wireSquares(), q = $('#toolQ'), list = $('#toolList'), all = $('#toolAll');
    // the list at the side follows the page
    const mark = id => {
      if (id === at) return; at = id;
      document.querySelectorAll('.side [data-side]').forEach(a => { const on = a.dataset.side === id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
      const m = MODULES.find(x => x.id === id); $('.side-btn span').textContent = m ? T(m.title) : 'All parts, tools and favorites';
    };
    let held = null;   // the part you chose stays marked until you scroll, also when the page is too short to bring it to the top
    const toPart = id => { goTo(part(id)); held = { id, y: window.scrollY }; follow(); };
    const follow = () => {
      if (held && Math.abs(window.scrollY - held.y) < 3) return mark(held.id); held = null;
      const line = barBottom() + Math.min(180, innerHeight * .25); let id = MODULES[0].id;
      MODULES.forEach(m => { if (part(m.id).getBoundingClientRect().top <= line) id = m.id; });
      if (window.scrollY > 0 && innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) id = [...MODULES].reverse().find(m => part(m.id).getBoundingClientRect().top < innerHeight * .7).id;
      mark(id);
    };
    const showList = on => { list.hidden = !on; all.setAttribute('aria-expanded', on); $('#tools').classList.toggle('is-all', on); if (!on) { q.value = ''; filter(); } };
    const filter = () => {
      const w = q.value.trim().toLowerCase(); let n = 0;
      list.querySelectorAll('.tl-tool').forEach(b => { b.hidden = !b.dataset.tool.toLowerCase().includes(w); if (!b.hidden) n++; });
      list.querySelectorAll('.tl-job').forEach(s => { s.hidden = !s.querySelector('.tl-tool:not([hidden])'); });
      $('#toolNone').hidden = n > 0;
    };
    // light up the lessons of one tool, or all of them again
    function lightUp(x) {
      light = TOOLS.includes(x) ? x : null; squares.close(); fill(); setTitle(light || '');
      document.querySelectorAll('.tl-tool').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === light));
      const ls = light ? usedBy(light) : [], on = $('#toolOn');
      on.hidden = !light; on.innerHTML = light ? `${logo(light, 24)}<p><b>${esc(light)}</b> is in ${ls.length === 1 ? '1 lesson' : `${ls.length} lessons`}</p><button class="btn" id="toolOff">Show all lessons</button>` : '';
      if (light) squares.show(ls.find(l => !done.has(l.id)) || ls[0]);
      if (light) $('#toolOff').onclick = () => { const b = $(`.tl-tool[data-tool="${CSS.escape(light)}"]`); choose(null); if (b && b.offsetHeight) b.focus({ preventScroll: true }); };
      // the list at the side says where they are
      MODULES.forEach(m => { const a = sideLink(m.id), n = ls.filter(l => l.module === m.id).length, s = a.querySelector('small'); if (s.dataset.was === undefined) s.dataset.was = s.textContent; a.classList.toggle('is-dark', !!light && !n); s.textContent = light ? n || '' : s.dataset.was; s.classList.toggle('lit', !!light && !!n); });
      follow();
    }
    // the address keeps the choice, so Back from a lesson returns to it
    const choose = x => { showList(false); lightUp(x); here = light ? `#/tools/${encodeURIComponent(light)}` : '#/'; history.replaceState(null, '', here); };
    document.querySelectorAll('.tl-tool').forEach(b => b.onclick = () => { const x = b.dataset.tool, inList = list.contains(b); choose(x === light ? null : x); if (inList) { goTo($('#tools')); $('#toolOff') && $('#toolOff').focus({ preventScroll: true }); } });
    all.onclick = () => { showList(list.hidden); if (!list.hidden) q.focus({ preventScroll: true }); };
    q.oninput = filter;
    q.onkeydown = e => { const b = e.key === 'Enter' && [...list.querySelectorAll('.tl-tool')].find(x => !x.hidden); if (b) { e.preventDefault(); b.click(); } };
    const goTo = el => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - barBottom() - 14);
    // while a tool is lit, the parts at the side only scroll: the tool stays lit
    $('.side-list').addEventListener('click', e => { const a = e.target.closest('[data-side]'); if (!a) return; $('.side').classList.remove('open'); $('.side-btn').setAttribute('aria-expanded', 'false'); if (part(a.dataset.side) && light) { e.preventDefault(); clicked = null; toPart(a.dataset.side); } });
    const onScroll = () => { if (!document.contains(list)) { removeEventListener('scroll', onScroll); removeEventListener('resize', onSize); return; } follow(); };
    const onSize = () => { squares.place(); onScroll(); };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onSize);
    const more = $('#moreToday'); if (more) more.onclick = () => { window.DECoach.plan(ctx(), true); lessonsPage = null; route(); };
    lessonsPage = {
      alive: () => document.contains(list),
      // go to what the address names; scroll is false when the router puts the page back where it was
      open(kind, x, scroll) {
        const tool = kind === 'tools' ? toolName(x) : ''; if ((light || '') !== (TOOLS.includes(tool) ? tool : '')) lightUp(tool);
        showList(kind === 'tools' && !light);
        const m = kind === 'learn' && MODULES.find(y => y.id === x); setTitle(light || (m ? T(m.title) : kind === 'tools' ? 'Lessons by tool' : ''));
        if (scroll) { if (m) toPart(m.id); else if (kind === 'tools') { goTo($('#tools')); if (!light) held = { id: 'tools', y: window.scrollY }; } else window.scrollTo(0, 0); }
        follow();
      }
    };
  }
  function renderProgress() {
    stopPlayer(); setTitle('Progress');
    view.innerHTML = header('progress') + `<main class="home" id="main" tabindex="-1"><div id="pgRoot"></div></main>`;
    wireHeader(); window.DEProgress.mount($('#pgRoot'), ctx());
    $('#lessMotion').onchange = e => { settings.motion = e.target.checked ? 'less' : ''; save(); window.DEMotion.set(e.target.checked); };
  }

  function renderFavorites() {
    stopPlayer(); setTitle(t('favorites'));
    const ls = LESSONS.filter(l => favs.has(l.id));
    learnPage('favorites', `<header class="lp-head"><h1>${t('favorites')}</h1><p>${ls.length ? 'The lessons you starred. Their questions also come up in Review.' : 'Press the star on a lesson to keep it here.'}</p></header>
      ${ls.length ? `<h2 class="sr-only">Lessons</h2><ol class="lss">${ls.map(l => square(l, null, true)).join('')}</ol>` : `<a class="btn primary" href="#/">Choose a lesson</a>`}`, '', ls.length ? ls[0].id : null);
    const squares = wireSquares(() => { renderFavorites(); ($('.ls .fav-btn') || $('#main')).focus({ preventScroll: true }); });
    const onSize = () => { if ($('.learn-body h1')) squares.place(); else removeEventListener('resize', onSize); }; addEventListener('resize', onSize);
  }

  /* ---------- trick questions (Interview tab and Review page share one card) ---------- */
  // Inline `code` in interview text; everything else is escaped.
  const rich = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const whenText = due => { const days = Math.round((due - Date.now()) / 864e5); return days >= 1 ? `${days} ${days === 1 ? 'day' : 'days'}` : 'later today'; };
  // What each grade button would schedule, shown under its label (FSRS on a copy of the card).
  function nextGap(id, n, g) {
    const ms = window.FSRS.review(cards[tKey(id, n)], g).due - Date.now();
    if (ms < 36e5) return `${Math.max(1, Math.round(ms / 6e4))} min`;
    if (ms < 864e5) return `${Math.round(ms / 36e5)} h`;
    return `${Math.round(ms / 864e5)} d`;
  }
  function updateReviewCount() {
    const c = $('.topnav a[href="#/review"] .count'); if (c) { const left = dueCount(); left ? c.textContent = left : c.remove(); }
  }
  function trickCard(id, n, q, num) {
    return `<div class="trick" data-id="${esc(id)}" data-n="${n}">
      <p class="trick-q" id="tq-${esc(id)}-${n}"><span>${num || n + 1}</span>${rich(q.q)}</p>
      <button class="btn trick-show" aria-expanded="false">${t('ivReveal')}</button>
      <div class="trick-a" hidden><p class="trick-ans">${rich(q.a)}</p>
        <div class="grade" role="group" aria-label="${t('ivHow')}"><span class="grade-l">${t('ivHow')}</span>
          <div class="grade-btns">${[1, 2, 3, 4].map(g => `<button class="g-btn g${g}" data-g="${g}" aria-label="${t('g' + g)}, next review in ${nextGap(id, n, g)}"><b>${t('g' + g)}</b><small>${nextGap(id, n, g)}</small></button>`).join('')}</div></div>
        <p class="grade-done" hidden></p></div></div>`;
  }
  function wireTricks(root, onGraded) {
    root.querySelectorAll('.trick').forEach(el => {
      const show = el.querySelector('.trick-show'), ans = el.querySelector('.trick-a');
      show.onclick = () => {
        ans.hidden = false; show.hidden = true; show.setAttribute('aria-expanded', 'true'); el.classList.add('open');
        el.querySelector('.g-btn.g3').focus({ preventScroll: true });
      };
      el.querySelectorAll('.g-btn').forEach(b => b.onclick = () => {
        if (el.dataset.graded) return;
        el.dataset.graded = 1;
        const id = el.dataset.id, n = +el.dataset.n;
        gradeTrick(id, n, +b.dataset.g);
        b.classList.add('on');
        el.querySelectorAll('.g-btn').forEach(x => { x.disabled = true; });
        const d = el.querySelector('.grade-done'); d.hidden = false; d.textContent = `${t('revBack')}: ${whenText(cards[tKey(id, n)].due)}.`;
        updateReviewCount();
        if (onGraded) onGraded(el); else toast(`${t('revBack')}: ${whenText(cards[tKey(id, n)].due)}`, 'ok');
      });
    });
  }

  /* ---------- review page ----------
     #/review                      due queue: FSRS cards whose time has come, plus new questions from favorites
     #/review/interview            Interview refresh: pick a module
     #/review/interview/<module>   drill every trick question in that module, due or not */
  function renderReview(mode, modId) {
    stopPlayer(); setTitle(t('review'));
    const refresh = mode === 'interview', one = refresh && MODULES.find(m => m.id === modId);
    view.innerHTML = header('review') + `<main class="home review" id="main" tabindex="-1">${one ? back('#/review/interview', t('refAll')) : ''}<section class="module">
      <h1 class="fav-h1">${icon('check', 18)} <span>${t('review')}</span><small class="rev-count" id="revCount"></small></h1>
      <nav class="rev-modes" aria-label="Review mode">
        <a href="#/review"${refresh ? '' : ' class="on" aria-current="page"'}>${t('revQueue')}</a>
        <a href="#/review/interview"${refresh ? ' class="on" aria-current="page"' : ''}>${t('refresh')}</a>
      </nav>
      <div id="revBox"></div></section></main>`;
    wireHeader();
    if (refresh) runRefresh($('#revBox'), modId); else runQueue($('#revBox'));
  }

  function runQueue(box) {
    const { due, fresh } = reviewQueue();
    const queue = [...due.map(k => [k, t('revDue')]), ...fresh.map(k => [k, t('revNew')])];
    if (queue.length) $('#revCount').textContent = `${due.length} ${t('revDue')} · ${fresh.length} ${t('revNew')}`;
    const labs = labsDue();
    drill(box, queue, () => queue.length || !labs.length ? `<p class="empty">${queue.length ? t('revDone') : t('revEmpty')}</p><div class="rev-actions"><a class="btn primary" href="#/practice/mix">Ten mixed questions</a><a class="btn" href="#/review/interview">${t('refresh')}</a></div>` : '');
    if (labs.length) box.insertAdjacentHTML('afterend', `<section class="pr-track"><h2>${t('revLabs')}</h2><p>${t('revLabsSub')}</p><ul>${labs.map(x => `<li><a href="${x.href}" class="due"><span class="tick" aria-hidden="true"></span><span>${esc(x.title)}</span><small>${esc(x.lab)}</small></a></li>`).join('')}</ul></section>`);
  }

  function runRefresh(box, modId) {
    const mod = MODULES.find(m => m.id === modId);
    if (!mod) {   // module picker
      const now = Date.now();
      box.innerHTML = `<p class="ref-lead">${t('refPick')}</p><div class="ref-mods">${MODULES.map(m => {
        const ks = LESSONS.filter(l => l.module === m.id).flatMap(l => tricksOf(l.id).map((q, n) => tKey(l.id, n)));
        const dueN = ks.filter(k => cards[k] && cards[k].due <= now).length, newN = ks.filter(k => !cards[k]).length;
        return `<a class="ref-mod" href="#/review/interview/${m.id}"><span class="mod-n">${m.n}</span><span class="ref-name">${esc(T(m.title))}</span>
          <span class="ref-stats">${ks.length} ${t('refTricks')}${dueN ? ` · ${dueN} ${t('revDue')}` : ''}${newN && newN < ks.length ? ` · ${newN} new` : ''}</span></a>`;
      }).join('')}</div>`;
      return;
    }
    const now = Date.now();
    const items = LESSONS.filter(l => l.module === mod.id).flatMap(l => tricksOf(l.id).map((q, n) => {
      const c = cards[tKey(l.id, n)];
      const w = c && whenText(c.due);
      return [tKey(l.id, n), !c ? 'new' : c.due <= now ? t('revDue') : w === 'later today' ? 'next review later today' : `next review in ${w}`];
    }));
    $('#revCount').textContent = `${mod.n} · ${T(mod.title)} · ${items.length} ${t('refTricks')}`;
    const back = `<a class="btn" href="#/review/interview">${t('refAll')}</a>`;
    if (!items.length) { box.innerHTML = `<p class="empty">${t('refNone')}</p><div class="rev-actions">${back}</div>`; return; }
    drill(box, items, () => `<p class="empty">${t('refDone')}</p><div class="rev-actions">${back}<a class="btn" href="#/review">${t('revQueue')}</a></div>`);
  }

  // One card at a time; answering or grading reschedules it, then Next moves on.
  function drill(box, items, endHtml) {
    let n = 0;
    const show = () => {
      if (n >= items.length) { box.innerHTML = endHtml(); return; }
      const [k, label] = items[n], c = parseKey(k), L = byId[c.id];
      const meta = `<p class="rev-meta"><a href="#/lesson/${c.id}${c.trick ? '/interview' : ''}">${esc(T(L.title))}</a> · ${n + 1}/${items.length}${label ? ` · ${esc(label)}` : ''}</p>`;
      const actions = `<div class="rev-actions" hidden><button class="btn primary" id="revNext">${t('revNext')}</button><a class="btn" href="#/lesson/${c.id}${c.trick ? '/interview' : ''}">${t('openLesson')}</a></div>`;
      const next = () => { box.querySelector('.rev-actions').hidden = false; $('#revNext').onclick = () => { n++; show(); }; $('#revNext').focus(); };
      if (c.trick) {
        box.innerHTML = `<div class="rev-card">${meta}${trickCard(c.id, c.i, tricksOf(c.id)[c.i], n + 1)}${actions}</div>`;
        wireTricks(box, next);
        box.querySelector('.trick-show').focus({ preventScroll: true });
        return;
      }
      const q = L.quiz[c.i];
      box.innerHTML = `<div class="quiz rev-card">${meta}
        <div class="q"><p class="q-text" id="rq"><span>${n + 1}</span>${esc(q.q)}</p>
        <div class="q-opts" role="group" aria-labelledby="rq">${q.a.map((a, ai) => `<button class="q-opt" data-a="${ai}">${esc(a)}</button>`).join('')}</div>
        <p class="q-why" hidden></p></div>${actions}</div>`;
      box.querySelectorAll('.q-opt').forEach(b => b.onclick = () => {
        if (box.querySelector('.q').dataset.done) return;
        box.querySelector('.q').dataset.done = 1;
        const ok = +b.dataset.a === q.c;
        recordAnswer(c.id, c.i, ok);
        b.classList.add(ok ? 'right' : 'wrong'); box.querySelectorAll('.q-opt')[q.c].classList.add('right');
        const why = box.querySelector('.q-why'); why.hidden = false;
        why.innerHTML = `<b>${ok ? 'Correct.' : 'Not quite.'}</b> ${esc(q.why)} <span class="rev-when">${t('revBack')}: ${whenText(cards[k].due)}.</span>`;
        next();
        updateReviewCount();
      });
    };
    show();
  }

  function renderCheatsheet() {
    stopPlayer(); setTitle(t('cheat'));
    view.innerHTML = header('cheat') + `<main class="cheat" id="main" tabindex="-1"><h1>${t('cheat')}</h1>
      <div class="cheat-grid">${LESSONS.map(l => `<article class="cheat-card"><a href="#/lesson/${l.id}" class="cc-head">${icon(l.icon || 'layers', 18)}<h2>${esc(l.title.en || l.title)}</h2></a>
        <ul>${(l.rules || []).map(r => `<li>${r}</li>`).join('')}</ul>${l.interview ? `<p class="say"><b>Say it:</b> ${esc(l.interview)}</p>` : ''}</article>`).join('')}</div></main>`;
    wireHeader();
  }

  /* ---------- lesson ---------- */
  let P = null;
  function stopPlayer() {
    if (P) { clearTimeout(P.endTimer); P.scene.dispose(); }
    P = null;
    document.onkeydown = null;
  }

  function renderLesson(id, tab) {
    const L = byId[id];
    if (!L) { location.hash = '#/'; return; }
    stopPlayer();
    // #/lesson/<id>/s<n> opens the Learn tab at step n (the concept map links straight to the step that explains a concept).
    let startStep = null;
    if (/^s\d+$/.test(tab || '')) { startStep = +tab.slice(1); tab = 'learn'; }
    tab = tab || 'learn';
    if (tab === 'rules') tab = 'interview';   // old links to the Rules of thumb tab
    const idx = LESSONS.indexOf(L), mod = MODULES.find(m => m.id === L.module);
    const prev = LESSONS[idx - 1], next = LESSONS[idx + 1], todo = window.DEPractice.forLesson(L.id);
    setTitle(T(L.title));
    store.set('seen', Object.assign(store.get('seen', {}), { [L.id]: Date.now() }));
    view.innerHTML = header('learn') + `
    <main class="lesson" id="main" tabindex="-1">
      <div class="lesson-bar">
        <div class="lb-left">
          <a class="btn back-btn" data-up href="#/learn/${mod.id}">${icon('back', 16)}<span>${esc(T(mod.title))}</span></a>
          <h1>${esc(T(L.title))}</h1>
          <button class="fav-btn big${favs.has(L.id) ? ' on' : ''}" data-fav="${L.id}" aria-pressed="${favs.has(L.id)}" aria-label="Favorite this lesson">${star(favs.has(L.id))}</button>
          <a class="map-link" href="#/map/${L.id}" title="See how this lesson connects to everything else">${icon('dag', 14)} ${t('map')}</a>
          ${L.tools.length ? `<p class="lb-tools">Tools: ${L.tools.map(esc).join(' · ')}</p>` : ''}
        </div>
        <div class="tabs" role="tablist">
          ${[['learn', 'learn', 'layers'], ['deep', 'deep', 'search'], ['quiz', 'quiz', 'check'], ['interview', 'interview', 'log']].map(([k, lab, ic]) =>
            `<a role="tab" aria-selected="${tab === k}" class="tab${tab === k ? ' on' : ''}" href="#/lesson/${L.id}${k === 'learn' ? '' : '/' + k}">${icon(ic, 15)} ${t(lab)}</a>`).join('')}
        </div>
      </div>
      <div id="tabBody"></div>
      ${todo.length ? `<section class="pr-track lesson-do"><h2>Now do it yourself</h2><p>Exercises that use this idea</p><ul>${todo.map(doRow).join('')}</ul></section>` : ''}
      <div class="pager">
        ${prev ? `<a class="btn" href="#/lesson/${prev.id}">← <span>${esc(T(prev.title))}</span></a>` : '<span></span>'}
        ${next ? `<a class="btn" href="#/lesson/${next.id}"><span>${esc(T(next.title))}</span> →</a>` : ''}
      </div>
    </main>`;
    wireHeader();
    wireFavs(() => { const b = $('.lesson-bar .fav-btn'); const on = favs.has(L.id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = star(on); const c = $('.topnav .count'); if (c) c.textContent = favs.size; });
    const body = $('#tabBody');
    if (tab === 'deep') body.innerHTML = `<article class="deep">${(L.deep || []).map(s => `<section><h2>${esc(s.h)}</h2>${s.body}</section>`).join('')}${sourcesHtml(L)}</article>`;
    else if (tab === 'quiz') { body.innerHTML = renderQuiz(L); wireQuiz(L); }
    else if (tab === 'interview') { body.innerHTML = interviewHtml(L); wireTricks(body); $('#askBot').onclick = () => window.DEProgress.copy(window.DECoach.prompt(ctx(), L.id), ctx()); }
    else whenLoaded('lesson', body, () => mountPlayer(L, body, startStep));
  }

  const solved = x => !!store.get(x.cards, {})[x.id];
  const doRow = x => `<li><a href="${x.href}" class="${solved(x) ? 'done' : ''}"><span class="tick" aria-hidden="true">${solved(x) ? icon('check', 14) : ''}</span><span>${esc(x.title)}</span><small>${esc(x.labTitle)}</small></a></li>`;
  const doNext = id => { const l = window.DEPractice.forLesson(id); return l.find(x => !solved(x)) || l[0]; };

  // Interview tab: the 30-second answer, X vs Y tables, trick questions (tap to reveal, then grade), rules of thumb.
  function interviewHtml(L) {
    const iv = L.iv || { compare: [], tricks: [] }, ans = iv.answer || L.interview;
    const sec = (h, inner) => `<section class="iv-sec">${h ? `<h2>${h}</h2>` : ''}${inner}</section>`;
    return `<div class="iv">
      ${ans ? sec(t('ivAnswer'), `<p class="iv-answer">${rich(ans)}</p>`) : ''}
      ${iv.compare.map(c => sec(esc(c.title), `<div class="iv-tbl"><table>
        <thead><tr>${c.cols.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${c.rows.map(r => `<tr>${r.map((v, i) => i === 0 ? `<th scope="row">${rich(v)}</th>` : `<td data-label="${esc(c.cols[i])}">${rich(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)).join('')}
      ${iv.tricks.length ? sec(`${t('ivTricks')} <small>${iv.tricks.length}</small>`, `<div class="tricks">${iv.tricks.map((q, n) => trickCard(L.id, n, q)).join('')}</div>`) : ''}
      ${(L.rules || []).length ? sec(t('ivRules'), `<ol class="iv-rules">${L.rules.map(r => `<li>${r}</li>`).join('')}</ol>`) : ''}
      ${sec('Practise out loud', `<p>Let a chatbot interview you on this lesson. The prompt carries the checked answers above, and tells it to ask first and explain later.</p><button class="btn" id="askBot">Copy a prompt for Claude or ChatGPT</button>`)}
    </div>`;
  }

  // Per-lesson sources from js/lessons/extras/*.js (only sources the committee vetted; see docs/build-spec.md).
  function sourcesHtml(L) {
    if (!L.sources || !L.sources.length) return '';
    const safe = u => /^https:\/\//.test(u || '');
    return `<section class="sources"><h2>${t('sources')}</h2><ul>${L.sources.map(s => `<li>${safe(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}${s.kind ? ` <span class="src-kind">${esc(s.kind)}</span>` : ''}</li>`).join('')}</ul></section>`;
  }

  function renderQuiz(L) {
    return `<div class="quiz">${(L.quiz || []).map((q, qi) => `<div class="q" data-q="${qi}"><p class="q-text" id="qt${qi}"><span>${qi + 1}</span>${esc(q.q)}</p>
      <div class="q-opts" role="group" aria-labelledby="qt${qi}">${q.a.map((a, ai) => `<button class="q-opt" data-a="${ai}">${esc(a)}</button>`).join('')}</div><p class="q-why" hidden></p></div>`).join('')}<div class="q-end" id="qScore" role="status"></div></div>`;
  }
  function wireQuiz(L) {
    let right = 0, answered = 0;
    document.querySelectorAll('.q').forEach(qEl => {
      const q = L.quiz[+qEl.dataset.q];
      qEl.querySelectorAll('.q-opt').forEach(b => b.onclick = () => {
        if (qEl.dataset.done) return;
        qEl.dataset.done = 1; answered++;
        const ok = +b.dataset.a === q.c; if (ok) right++;
        recordAnswer(L.id, +qEl.dataset.q, ok);
        b.classList.add(ok ? 'right' : 'wrong'); qEl.querySelectorAll('.q-opt')[q.c].classList.add('right');
        const why = qEl.querySelector('.q-why'); why.hidden = false; why.innerHTML = `<b>${ok ? 'Correct.' : 'Not quite.'}</b> ${esc(q.why)}`;
        toast(t(ok ? 'tRight' : 'tWrong'), ok ? 'ok' : 'warn');
        if (answered === L.quiz.length) quizEnd(L, right);
      });
    });
  }

  // After the last answer: the score, and somewhere to go next.
  function quizEnd(L, right) {
    const n = L.quiz.length, todo = doNext(L.id), next = LESSONS[LESSONS.indexOf(L) + 1];
    if (right === n) markDone(L.id);
    const go = todo ? `<a class="btn primary" href="${todo.href}">Do it yourself: ${esc(todo.title)}</a>` : next ? `<a class="btn primary" href="#/lesson/${next.id}">Next lesson: ${esc(T(next.title))}</a>` : '';
    $('#qScore').innerHTML = `<p class="q-score">${right} of ${n} right</p><p>${right === n ? 'These come back in Review before you forget them.' : 'What you missed comes back first in Review.'}</p>
      <div class="rev-actions">${go}<button class="btn" id="quizAgain">Try again</button><a class="btn" href="#/lesson/${L.id}/interview">Interview questions</a></div>`;
    $('#quizAgain').onclick = () => { $('#tabBody').innerHTML = renderQuiz(L); wireQuiz(L); window.scrollTo(0, 0); $('.q-opt').focus({ preventScroll: true }); };
  }

  // The controls of a lesson are a part of the picture, so the window and full screen have the same ones: the way through the lesson,
  // then back, play and next, the volume and the time, and on the right the captions, the speed and full screen.
  const SPEEDS = [0.75, 0.85, 1, 1.15, 1.3, 1.5, 1.75, 2];
  const videoBar = (L, silent) => `<div class="vbar" role="group" aria-label="Video controls">
      <div class="vb-track"><input type="range" id="seekBar" min="0" max="1000" value="0" aria-label="${t('seek')}"><span class="vb-marks" id="seekMarks" aria-hidden="true"></span></div>
      <button class="vb" id="prevBtn">${PREV_SVG}</button><button class="vb vb-play" id="playBtn"></button><button class="vb" id="nextBtn">${NEXT_SVG}</button>
      ${canSetVolume && !silent ? `<span class="vb-vol"><button class="vb" id="muteBtn"></button><input type="range" id="volBar" min="0" max="100" step="5" value="${settings.volume}" aria-label="${t('volume')}"></span>` : ''}
      <span class="vb-time" id="seekTime"></span><span class="vb-step" id="stepName"></span>
      <label class="vb vb-pick" title="${t('capPick')} (C)">${CC_SVG}<span id="capText" aria-hidden="true"></span><select id="capSel" aria-label="${t('capPick')}">${[['off', 'Off'], ['en', 'English'], ['ar', 'Arabic']].map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
      <label class="vb vb-pick" title="Speed"><span id="rateText" aria-hidden="true">${settings.rate}×</span><select id="rateSel" aria-label="Speed">${SPEEDS.map(r => `<option value="${r}"${settings.rate == r ? ' selected' : ''}>${r}×</option>`).join('')}</select></label>
      <button class="vb" id="viewToggle" hidden></button></div>`;
  // The drawings of the lessons and the map are half of the site, and the first page needs neither. index.html lists them as
  // type="later"; they load in the background after the first page, and whoever needs them sooner waits here.
  const later = {};
  function load(what) {
    if (later[what]) return later[what].wait;
    const one = old => new Promise((ok, no) => { const s = document.createElement('script'); s.async = false; s.src = old.getAttribute('src'); s.onload = ok; s.onerror = () => no(new Error(s.src)); document.body.appendChild(s); });
    const l = later[what] = { ready: false };
    l.wait = Promise.all([...document.querySelectorAll(`script[type="later"][data-for="${what}"]`)].map(one)).then(() => { l.ready = true; });
    l.wait.catch(() => {});   // the page that needs it says so
    return l.wait;
  }
  // runs show() now if it can, or as soon as the files are here and the learner is still on this page
  function whenLoaded(what, box, show) {
    const wait = load(what);
    if (later[what].ready) { show(); return; }
    box.innerHTML = '<p class="boot" role="status">Loading</p>';
    wait.then(() => { if (box.isConnected) show(); }, () => {
      if (!box.isConnected) return;
      box.innerHTML = '<div class="boot-off" role="alert"><p>This part did not load. Check your connection, then try again.</p><button class="btn primary">Try again</button></div>';
      box.querySelector('button').onclick = () => location.reload();
    });
  }
  // a lesson whose words are not recorded yet: one Play button, with captions
  const unread = L => !!(window.DE_BOARD_WORDS[L.id] || {}).est;
  function mountPlayer(L, body, startStep) {
    const silent = unread(L);
    body.innerHTML = `
      <div class="player">
        <div class="stage" id="stageBox">
          <div class="stage-scroll"></div>
          <button class="board-play" id="boardPlay" aria-label="${t(silent ? 'playSilent' : 'play')}">${PLAY_SVG}</button>
          <div class="subs" id="subs" aria-live="polite"></div>
          <div class="mode-pill" id="modePill" hidden></div>
          ${videoBar(L, silent)}
        </div>
        <div class="knob" id="knob" hidden></div>
        <div class="tl-steps chapters" id="tl">${L.steps.map((s, i) => `<button class="tl-step" data-i="${i}" aria-label="${t('step')} ${i + 1}: ${esc(T(s.title))}"><span class="tl-dot" aria-hidden="true">${i + 1}</span><span class="tl-name" aria-hidden="true">${esc(T(s.short || s.title))}</span></button>`).join('')}</div>
        <section class="board-notes" id="boardNotes" aria-label="For engineers"></section>
        <details class="transcript"><summary>${t('transcript')}</summary><ol>${L.steps.map(s => `<li><b>${esc(T(s.title))}.</b> ${esc(T(s.say))}</li>`).join('')}</ol></details>
      </div>`;
    const scene = new window.DEBoard($('#stageBox .stage-scroll'), boardEvents), vt = $('#viewToggle');
    // full screen is the picture, its captions and the controls, and nothing else. The controls leave when the mouse rests
    const stage = $('#stageBox'); let rest = null;
    const awake = () => { clearTimeout(rest); stage.classList.remove('resting'); if (document.fullscreenElement) rest = setTimeout(() => { if (P && P.scene.moving && document.activeElement.tagName !== 'SELECT') stage.classList.add('resting'); }, 2500); };
    const full = () => { const on = !!document.fullscreenElement, name = t(on ? 'fullOff' : 'fullOn'); vt.innerHTML = on ? SMALL_SVG : FULL_SVG; vt.setAttribute('aria-label', name); vt.title = `${name} (F)`; awake(); };
    vt.hidden = !document.fullscreenEnabled; full();
    vt.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen().catch(() => {}));
    stage.onfullscreenchange = full; stage.onpointermove = stage.onpointerdown = stage.onkeydown = stage.onfocusin = awake;
    scene.load(L);
    // Modes: 'idle' (default: a step moves when you ask for it, without the voice),
    // 'voice' (narrated, moves on by itself) and 'captions' (the same without sound, for a lesson that is not recorded yet).
    P = { L, scene, i: 0, mode: 'idle', paused: false, run: 0 };
    // Play: start (from step 1 when idle or finished, else from here), pause, resume.
    const startOrToggle = mode => {
      if (P.mode === mode && !P.paused) { pause(); toast(t('tPaused')); return; }
      if (P.mode === mode && P.paused) { P.paused = false; scene.resume(mode === 'voice'); updateControls(); toast(t('tResumed')); return; }
      const from = P.mode === 'idle' && !P.ended ? P.i : 0;
      P.mode = mode; P.paused = false; P.ended = false;
      if (mode === 'captions' && !settings.captions) { settings.captions = true; save(); syncCC(); }
      runStep(from);
      toast(t(mode === 'voice' ? 'tVoice' : 'tCaps') + (mode === 'voice' ? ' · ' + t('tNarEn') : ''), 'ok');
    };
    $('#playBtn').onclick = () => startOrToggle(silent ? 'captions' : 'voice');
    const stepToast = i => toast(`${t('tStep')} ${i + 1}/${L.steps.length} · ${T(L.steps[i].title)}`);
    $('#prevBtn').onclick = () => { if (P.i > 0) { runStep(P.i - 1); stepToast(P.i); } };
    $('#nextBtn').onclick = () => {
      if (P.i < L.steps.length - 1) { runStep(P.i + 1); stepToast(P.i); }
      else finishLesson();   // last step: Finish
    };
    document.querySelectorAll('.tl-step').forEach(b => b.onclick = () => { runStep(+b.dataset.i); stepToast(P.i); });
    const syncCC = () => { const v = $('#capSel').value = settings.captions ? settings.capLang : 'off'; $('#capText').textContent = { off: 'Off', en: 'English', ar: 'Arabic' }[v]; $('#subs').hidden = !settings.captions; updateControls(); };
    $('#capSel').onchange = e => { const v = e.target.value; settings.captions = v !== 'off'; if (settings.captions) settings.capLang = v; save(); syncCC(); e.target.blur(); toast(t({ off: 'tCcOff', en: 'tCcEn', ar: 'tCcAr' }[v])); };
    syncCC();
    const vol = $('#volBar'), showVol = () => { const m = $('#muteBtn'), name = settings.volume ? 'Mute' : 'Sound on'; if (!m) return; m.innerHTML = settings.volume ? VOL_SVG : MUTE_SVG; m.setAttribute('aria-label', name); m.title = `${name} (M)`; };
    if (vol) { showVol(); $('#muteBtn').onclick = () => { if (settings.volume) settings.loud = settings.volume; vol.value = settings.volume ? 0 : settings.loud || 70; vol.oninput({ target: vol }); }; }
    if (vol) vol.oninput = e => {
      settings.volume = +e.target.value; save(); showVol();
      scene.volume(loudness());
    };
    $('#rateSel').onchange = e => {
      settings.rate = +e.target.value; save();
      $('#rateText').textContent = `${settings.rate}×`; e.target.blur();
      scene.speed(settings.rate);
      toast(`${t('tSpeed')} ${settings.rate}×`);
    };
    document.onkeydown = e => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && !(e.target.type === 'range' && e.code === 'Space')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Space') { e.preventDefault(); $('#playBtn').click(); }
      else if (e.key === 'ArrowRight') $('#nextBtn').click();
      else if (e.key === 'ArrowLeft') $('#prevBtn').click();
      else if (/^[fmc]$/i.test(e.key)) {   // the same letters as other video players
        const k = e.key.toLowerCase();
        if (k === 'f') vt.click(); else if (k === 'm') $('#muteBtn')?.click();
        else { const c = $('#capSel'); c.value = settings.captions ? 'off' : settings.capLang; c.onchange({ target: c }); }
      }
    };
    scene.speed(settings.rate); scene.volume(loudness());
    $('#boardPlay').onclick = scene.cv.onclick = () => $('#playBtn').click();
    $('#seekMarks').innerHTML = scene.starts.slice(1).map(x => `<i style="left:${x / scene.d * 100}%"></i>`).join('');   // where each step starts
    $('#seekBar').oninput = e => { $('#stageBox .done-card')?.remove(); P.ended = false; scene.seek(e.target.value / 1000 * scene.d); };
    $('#seekBar').onkeydown = e => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); $('#stageBox .done-card')?.remove(); P.ended = false; scene.seek(scene.t + d); } };   // five seconds
    const saved = Math.min(startStep != null ? startStep : (+store.get('step.' + L.id, 0) || 0), L.steps.length - 1);
    if (startStep == null) { markBoardStep(saved); updateControls(); boardClock(scene.starts[saved], scene.d); }   // wait for Play, on a picture of the lesson
    else runStep(saved);
  }

  /* ---------- board lessons (js/app/board.js): one recording and one clock; the steps are places on it ---------- */
  const boardEvents = {
    step(i, at, len) {
      if (!P) return;
      if (P.mode !== 'idle' || !P.scene.moving) { if (i !== P.i && P.scene.back == null) markBoardStep(i); }
      boardClock(at, len);
    },
    rest() { if (P && P.mode === 'idle' && P.scene.back == null) $('#nextBtn').classList.add('ready'); },
    end() { const run = P.run; P.endTimer = setTimeout(() => { if (P && run === P.run && !P.paused && P.scene.t >= P.scene.d) finishLesson(); }, 900); },
    noArabic() { settings.capLang = 'en'; save(); if ($('#capSel') && settings.captions) { $('#capSel').value = 'en'; $('#capText').textContent = 'English'; } updateControls(); toast(t('tCcFail')); },
    state() { P.paused = P.mode !== 'idle'; updateControls(); }
  };
  const clockText = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function boardClock(at, len) {
    const bar = $('#seekBar'); if (!bar) return;
    bar.value = at / len * 1000; bar.setAttribute('aria-valuetext', clockText(at)); $('#seekTime').innerHTML = `${clockText(at)}<span> / ${clockText(len)}</span>`;
    bar.style.setProperty('--at', `${at / len * 100}%`);
    $('#boardPlay').hidden = !!P.scene.started;
  }
  function markBoardStep(i) {
    P.i = i; markStep(i); renderKnob(i); updateControls();
    $('#stepName').textContent = T(P.L.steps[i].title);
    $('#nextBtn').classList.remove('ready');
    $('#subs').innerHTML = `<div class="sub-title"><span>${i + 1}/${P.L.steps.length}</span> ${esc(T(P.L.steps[i].title))}</div>`;
    const note = P.L.board.notes.filter(n => n[0] <= i).pop();
    $('#boardNotes').hidden = !note;   // some lessons start with the story alone
    if (note) $('#boardNotes').innerHTML = `<h2>${esc(note[1])}</h2>${note[2].map(x => `<p>${esc(x)}</p>`).join('')}`;
  }
  function runStep(i) {
    if (!P) return;
    clearTimeout(P.endTimer); P.run++; P.ended = false;
    $('#stageBox .done-card')?.remove();
    markBoardStep(i);
    if (P.mode === 'idle') P.scene.run(i);         // stepping by hand: this step moves without sound, then waits
    else if (P.paused) P.scene.show(i);            // a paused narration stays paused while you step around
    else P.scene.play(i, P.mode === 'voice');
  }


  const VOL_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
  const FULL_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const SMALL_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  const MUTE_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  const CC_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 10.2a2.2 2.2 0 1 0 0 3.6M17 10.2a2.2 2.2 0 1 0 0 3.6"/></svg>';
  const PREV_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M18.5 6.2v11.6a.9.9 0 0 1-1.4.75L8.6 12.8a1 1 0 0 1 0-1.6l8.5-5.75a.9.9 0 0 1 1.4.75z"/><rect x="5" y="5" width="2.4" height="14" rx="1"/></svg>';
  const NEXT_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M5.5 6.2v11.6a.9.9 0 0 0 1.4.75l8.5-5.75a1 1 0 0 0 0-1.6L6.9 5.45a.9.9 0 0 0-1.4.75z"/><rect x="16.6" y="5" width="2.4" height="14" rx="1"/></svg>';
  const PLAY_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>';
  const PAUSE_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>';
  const CHECK_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const ARROW_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  // the buttons are icons, so their names say what they do now
  function updateControls() {
    if (!P || !$('#playBtn')) return;
    const silent = unread(P.L), on = P.mode !== 'idle' && !P.paused, noSound = on && P.mode === 'voice' && P.scene.silent;
    const name = (id, text, key) => { const b = $(id); b.setAttribute('aria-label', text); b.title = `${text} (${key})`; }, last = P.i >= P.L.steps.length - 1;
    $('#playBtn').innerHTML = on ? PAUSE_SVG : PLAY_SVG;
    name('#playBtn', on ? t('pause') : t(silent ? 'playSilent' : 'play'), 'Space');
    name('#prevBtn', 'Back one step', 'Left arrow'); $('#prevBtn').disabled = P.i === 0;
    name('#nextBtn', last ? t('finish') : 'Next step', 'Right arrow'); $('#nextBtn').innerHTML = last ? CHECK_SVG : NEXT_SVG;
    P.scene.captions(settings.captions || silent || P.scene.silent, settings.capLang);   // off means off, unless there is no voice to hear
    const pill = $('#modePill'); pill.hidden = !(silent || noSound);   // only when there is something to know
    pill.textContent = silent ? t('idleSilent') : t('noVoice');
  }

  function pause() { P.paused = true; P.scene.hold(); updateControls(); }

  /* ---------- knob (D8): one variable per lesson that you change and watch the diagram react ---------- */
  function renderKnob(i) {
    const el = $('#knob'), k = P && P.L.knob;
    if (!el) return;
    if (!k || !k.options || i < (k.from || 0) || (k.to != null && i > k.to)) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<span class="knob-label">${esc(T(k.label))}</span>
      <div class="seg knob-seg" role="group" aria-label="${esc(T(k.label))}">${k.options.map((o, n) => `<button data-k="${n}" aria-pressed="false">${esc(T(o.label))}</button>`).join('')}</div>
      <p class="knob-cap" aria-live="polite">${esc(t('knobTry'))}</p>`;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => setKnob(+b.dataset.k));
  }
  function setKnob(n) {
    const k = P.L.knob, o = k.options[n];
    if (P.mode !== 'idle' && !P.paused) pause();
    P.scene.clip(o.play);   // the moment that shows this choice
    document.querySelectorAll('#knob [data-k]').forEach(b => { const on = +b.dataset.k === n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('#knob .knob-cap').textContent = T(o.caption);
  }

  function markStep(i) {
    document.querySelectorAll('.tl-step').forEach((b, k) => {
      b.classList.toggle('on', k === i); b.classList.toggle('past', k < i);
      if (k === i) { b.setAttribute('aria-current', 'step'); { const strip = b.parentElement; if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: strip.scrollLeft + b.getBoundingClientRect().left - strip.getBoundingClientRect().left - strip.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } } else b.removeAttribute('aria-current');
    });
    store.set('step.' + P.L.id, i);
  }

  // Finish: stop everything, mark the lesson complete and celebrate it on the stage, with clear next moves.
  function finishLesson() {
    const L = P.L, idx = LESSONS.indexOf(L), next = LESSONS[idx + 1];
    clearTimeout(P.endTimer); P.scene.hold();
    P.mode = 'idle'; P.paused = false; P.ended = true; P.run++;
    markDone(L.id);
    updateControls();
    $('#nextBtn').classList.remove('ready');
    document.querySelectorAll('.tl-step').forEach(b => { b.classList.add('past'); b.classList.remove('on'); });
    $('#subs').innerHTML = '';
    const box = $('#stageBox');
    box.querySelector('.done-card')?.remove();
    const card = document.createElement('div');
    card.className = 'done-card';
    const bits = Array.from({ length: 28 }, (_, k) => `<i style="--a:${(k * 360 / 28).toFixed(0)}deg;--d:${(80 + (k % 5) * 26)}px;--c:${['var(--accent)', 'var(--c-ok)', '#f2c14e', '#6aa6ff'][k % 4]}"></i>`).join('');
    card.innerHTML = `<div class="done-inner" role="dialog" aria-label="${esc(t('doneTitle'))}">
        <div class="done-burst" aria-hidden="true">${bits}</div>
        <svg class="done-check" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28"/><path d="M19 33l9 9 17-19"/></svg>
        <h2>${esc(t('doneTitle'))}</h2><p>${esc(t('doneSub'))}</p>
        <div class="done-actions">
          <a class="btn primary" href="#/lesson/${L.id}/quiz">${t('takeQuiz')}</a>
          ${(x => x ? `<a class="btn" href="${x.href}">Do it yourself: ${esc(x.title)}</a>` : '')(doNext(L.id))}
          ${next ? `<a class="btn" href="#/lesson/${next.id}">${t('next')}: ${esc(T(next.title))}</a>` : ''}
          <button class="btn" id="replayBtn">${t('replay')}</button>
        </div></div>`;
    box.appendChild(card);
    card.querySelector('#replayBtn').onclick = () => { card.remove(); P.ended = false; P.mode = unread(L) ? 'captions' : 'voice'; runStep(0); toast(t('tStart')); };
    card.querySelector('.btn.primary').focus({ preventScroll: true });
    toast(t('tDone'), 'ok');
  }

  /* ---------- concept map (js/map/map.js draws it; the graph itself is js/map/graph-data.js) ---------- */
  // How well you know a lesson, 0..1, from its FSRS cards: share of questions answered x how likely you still recall them.
  // null = never touched. A lesson marked done without cards (older saves) counts as 0.7.
  function mastery(id) {
    const L = byId[id], n = (L && L.quiz || []).length;
    const ks = Object.keys(cards).filter(k => k.split(':')[0] === id);
    if (!ks.length) return done.has(id) ? 0.7 : null;
    const now = Date.now();
    const r = ks.map(k => { const c = cards[k]; return c.s ? window.FSRS.retrievability(Math.max(0, (now - c.last) / 864e5), c.s) * (c.lapses && c.due <= now ? 0.6 : 1) : 0; });
    return Math.min(1, (r.reduce((a, b) => a + b, 0) / Math.max(n, ks.length)));
  }
  function renderMap(sub) {
    stopPlayer(); setTitle(t('map'));
    view.innerHTML = header('map') + `<main class="cmap" id="main" tabindex="-1"><h1 class="sr-only">${t('map')}</h1><div id="cmapRoot" class="cmap-root"></div></main>`;
    wireHeader();
    document.body.classList.add('on-map');
    const from = sub && cameFrom();
    whenLoaded('map', $('#cmapRoot'), () => window.DEMap.mount($('#cmapRoot'), { byId, mastery, T, esc, icon, store, sub, from, back }));
  }

  /* ---------- practice ----------
     #/practice                 the labs
     #/practice/<lab>[/<item>]  one lab. A lab registers itself in window.DE_LABS:
       { id, title, icon, blurb, progress(api) -> { done, total, unit, due }, due(api) -> [{ id, title }], has(item), titleOf(item), mount(root, api, item), unmount() } */
  let openLab = null;
  // The steps of an exercise, with the one you are on. steps(names) draws them, step(root, i) moves on
  const steps = names => `<ol class="lab-steps">${names.map(n => `<li>${esc(n)}</li>`).join('')}</ol>`;
  const step = (root, at) => root.querySelectorAll('.lab-steps li').forEach((li, i) => { li.className = i < at ? 'was' : i === at ? 'on' : ''; if (i === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
  function renderPractice(id, item) {
    stopPlayer();
    const labs = window.DE_LABS || [], lab = labs.find(l => l.id === id), api = { store, esc, rich, icon, toast, whenText, byId, T, LESSONS, recordAnswer, back, steps, step };
    if (id && (!lab || !lab.has(item))) { location.hash = lab ? `#/practice/${id}` : '#/practice'; return; }
    view.innerHTML = header('practice') + `<main class="home" id="main" tabindex="-1"><div id="labRoot"></div></main>`;
    wireHeader();
    const root = $('#labRoot'), one = item && window.DEPractice.find(id, item);
    setTitle(one ? one.title : lab ? lab.title : t('practice'));
    if (lab) { openLab = lab; lab.mount(root, api, item); return; }
    // one exercise in front of the learner; everything else stays folded until it is asked for
    const p = store.get('progress', {}), k = x => (store.get(x.cards, {}) || {})[x.id], now = Date.now(), WHAT = { sql: 'Write one query', pipeline: 'Watch it fail, then fix it', model: 'Build the tables', storage: 'Make the query read less', mock: 'Answer out loud' };
    const all = window.DEPractice.all().filter(x => x.lab !== 'mock'), due = all.filter(x => k(x) && k(x).due <= now), fresh = all.filter(x => !k(x)), learned = fresh.filter(x => p[x.lesson]);
    // take turns between the labs, so "something else" really is something else
    const turns = list => { const by = {}; list.forEach(x => (by[x.lab] = by[x.lab] || []).push(x)); const out = []; for (let i = 0; out.length < list.length; i++) ['pipeline', 'sql', 'storage', 'model'].forEach(l => { if (by[l] && by[l][i]) out.push(by[l][i]); }); return out; };
    const line = [...due, ...turns(learned), ...turns(fresh.filter(x => !learned.includes(x)))]; let at = 0;
    const why = x => due.includes(x) ? 'You solved this before. Check that it stayed.' : learned.includes(x) ? `Goes with a lesson you finished: ${T(byId[x.lesson].title)}` : 'A good one to start with';
    const card = () => {
      const x = line[at], l = x && labs.find(y => y.id === x.lab);
      return x ? `<span class="ic">${icon(l.icon, 30)}</span><p class="pr-kind">${esc(WHAT[x.lab])}</p><h2>${esc(x.title)}</h2><p>${esc(why(x))}</p><div class="pr-go"><a class="btn primary" href="${x.href}">Start</a>${line.length > 1 ? '<button class="btn" data-other>Something else</button>' : ''}</div>`
        : '<h2>Every exercise is solved</h2><p>They come back here one by one when it is time to check them again.</p><div class="pr-go"><a class="btn primary" href="#/practice/mock">Try a mock interview</a></div>';
    };
    root.innerHTML = `<div class="pr-page"><h1>${t('practice')}</h1><p class="pr-lead">One exercise at a time. Start with this one.</p><section class="pr-next" aria-live="polite">${card()}</section>
      <details class="pr-all"${store.get('labsOpen', false) ? ' open' : ''}><summary>Choose for yourself</summary>${[['', 'Build and break things'], ['test', 'Test yourself']].map(([g, h]) => `<h2 class="pr-h">${h}</h2><ul class="pr-rows">${labs.filter(l => (l.group || '') === g).map(l => {
      const n = l.progress(api);
      return `<li><a class="pr-lab" href="#/practice/${l.id}"><span class="ic">${icon(l.icon, 22)}</span><span><b>${esc(l.title)}</b><span>${esc(l.blurb)}</span></span><small>${n.done} of ${n.total} ${esc(n.unit)}${n.due ? `<br>${n.due} due again` : ''}</small></a></li>`;
    }).join('')}</ul>`).join('')}</details></div>`;
    const wire = () => { const b = $('[data-other]'); if (b) b.onclick = () => { at = (at + 1) % line.length; $('.pr-next').innerHTML = card(); wire(); $('[data-other]').focus(); }; };
    wire(); $('.pr-all').ontoggle = e => store.set('labsOpen', e.target.open);
  }

  /* ---------- router ---------- */
  /* Scroll: a link opens a page at its top. The browser's Back button, and our own back links (data-up), return to where you were. */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const spots = {};                          // hash -> scroll position when it was left
  let here = null, came = null, move = 'go';   // this page, the one before it, and how we got here: go | up | history
  let clicked = null;
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) clicked = a; }, true);
  // where a page was opened from, for pages with no fixed parent (the map)
  function cameFrom() {
    const p = (came || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    if (p[0] === 'lesson' && byId[p[1]]) return { href: came, label: T(byId[p[1]].title) };
    if (p[0] === 'practice' && p[1]) { const x = window.DEPractice.find(p[1], p[2]), l = (window.DE_LABS || []).find(y => y.id === p[1]); return x || l ? { href: came, label: (x || l).title } : null; }
    return null;
  }
  const toolName = x => { try { return decodeURIComponent(x || ''); } catch (e) { return ''; } };
  function route() {
    document.documentElement.lang = 'en';
    const hash = location.hash || '#/', parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (here !== null && here !== hash) { spots[here] = window.scrollY; came = here; if (parts[0] === 'lesson' && byId[parts[1]] && $('.learn')) spots[`#/learn/${byId[parts[1]].module}`] = window.scrollY; }   // the Back button of a lesson names its part
    const first = here === null, a = clicked; clicked = null;
    move = first || (a && !a.hasAttribute('data-up')) ? 'go' : a ? 'up' : 'history';
    const same = here === hash; here = hash;
    // the Learn page is already there: move on it instead of drawing it again
    const onLessons = !parts[0] || parts[0] === 'learn' || parts[0] === 'tools', back = move !== 'go' && spots[hash] != null;
    if (onLessons && !same && lessonsPage && lessonsPage.alive()) {
      lessonsPage.open(parts[0], parts[1], !back); if (back) window.scrollTo(0, spots[hash]);
      return;
    }
    if (!same) window.scrollTo(0, 0);
    if (window.DEMap) window.DEMap.unmount();
    document.body.classList.remove('on-map');
    if (openLab) { openLab.unmount(); openLab = null; }
    if (parts[0] === 'map') renderMap(parts[1]);
    else if (parts[0] === 'lesson' && parts[1]) renderLesson(parts[1], parts[2]);
    else if (parts[0] === 'favorites') renderFavorites();
    else if (parts[0] === 'cheatsheet') renderCheatsheet();
    else if (parts[0] === 'practice') renderPractice(parts[1], parts[2]);
    else if (parts[0] === 'progress') renderProgress();
    else if (parts[0] === 'review') renderReview(parts[1], parts[2]);
    else { const y = window.scrollY; renderLessons(); lessonsPage.open(onLessons ? parts[0] : '', parts[1], !same && !back); if (same) window.scrollTo(0, y); }
    if (!same && move !== 'go') {
      if (spots[hash] != null) window.scrollTo(0, spots[hash]);
    }
    // keyboard and screen-reader users continue from the new page, not from the link that is gone
    if (!first && !same && (!document.activeElement || document.activeElement === document.body)) { const m = (a && a.closest('.side') && $('.side a[aria-current]')) || $('#main'); if (m) m.focus({ preventScroll: true }); }
    if (pendingToast) { const [k, kind] = pendingToast; pendingToast = null; toast(t(k), kind); }
  }
  window.addEventListener('hashchange', route);
  route();
  load('lesson'); load('map');
  try { const r = sessionStorage.getItem('dea.restored'); if (r) { sessionStorage.removeItem('dea.restored'); toast(r, 'ok'); } } catch (e) { /* private mode */ }
})();
