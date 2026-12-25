/* DataOrbit Progress page (#/progress): what you can still do, where the gaps are, and how to take your progress with you.
   js/app/coach.js does the counting; js/app/app.js mounts the page.

   DEProgress.mount(root, ctx)      ctx: the coach's ctx plus { MODULES, esc, rich, icon, toast, mastery }
   DEProgress.copy(text, ctx)       puts a chatbot prompt on the clipboard */
(function () {
  'use strict';
  const some = (k, one, many) => `${k} ${k === 1 ? one : many || one + 's'}`;

  async function copy(text, c) {
    try { await navigator.clipboard.writeText(text); } catch (e) {   // no permission, or not a secure address
      const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
      const ok = document.execCommand('copy'); t.remove(); if (!ok) { c.toast('Could not copy. Select the text and copy it yourself', 'warn'); return false; }
    }
    c.toast('Copied. Paste it into Claude or ChatGPT', 'ok'); return true;
  }

  function mount(root, c) {
    const { esc, MODULES, LESSONS, store } = c, K = window.DECoach, done = new Set(store.get('done', [])), ex = window.DEPractice.all(), r = K.recall(c), weak = K.weak(c);
    const solved = ex.filter(x => store.get(x.cards, {})[x.id]).length, links = window.DE_GRAPH.links.length, said = Object.values(store.get('linkCards', {})).filter(k => k.due > Date.now()).length;
    const bar = p => `<span class="prog"><i style="width:${Math.round(p * 100)}%"></i></span>`;
    const saved = store.get('savedAt', 0), lead = r.of >= 5 ? `<p class="pg-big"><b>${r.right} of ${r.of}</b> right after a night or more</p><p>This is the number to trust: questions you had seen before, answered again at least a night later.</p>`
      : `<p>Not enough answers yet. Once you have answered five questions again, a night or more after the first time, you will see how much really stayed.</p>`;
    root.innerHTML = `<div class="pr-page pg"><h1>Progress</h1>
      <p class="pr-lead">${done.size} of ${LESSONS.length} lessons finished, ${solved} of ${ex.length} exercises done, ${said} of ${links} connections you can explain.</p>
      <section class="pg-card"><h2>What stayed</h2>${lead}
        <ul class="mk-parts">${MODULES.map(m => {
          const ls = LESSONS.filter(l => l.module === m.id), p = ls.reduce((s, l) => s + (c.mastery(l.id) || 0), 0) / ls.length;
          return `<li><span>${esc(c.T(m.title))}</span>${bar(p)}<b>${Math.round(p * 100)}%</b></li>`; }).join('')}</ul>
        <p class="pg-note">Each bar estimates how much of the module you would still get right today. It falls when you do not review.</p></section>
      <section class="pg-card"><h2>Weak spots</h2>${weak.length ? `<ul class="pg-weak">${weak.slice(0, 5).map(w => `<li><a href="#/lesson/${w.id}/quiz"><b>${esc(w.title)}</b></a><p>${some(w.missed, 'question')} wrong out of ${w.of} answered.${w.root ? ` It builds on <a href="${w.root.href}">${esc(w.root.title)}</a>: ${esc(w.root.say)}` : ''}</p></li>`).join('')}</ul>`
        : `<p>${store.get('log', []).length ? 'None right now. Every question you answered was right the last time.' : 'Take a quiz, and what you miss shows up here with the idea underneath it.'}</p>`}</section>
      <section class="pg-card"><h2>Practise with a chatbot</h2><p>A chatbot is good at talking back, but it does not know what you got wrong here. This gives it ${weak.length ? 'your missed questions' : 'your finished topics'}, the checked answers, and rules so that it asks instead of tells.</p>
        <div class="sq-acts"><button class="btn primary" data-a="copy">Copy the prompt</button></div>
        <details class="pg-text"><summary>Read it first</summary><pre tabindex="0"></pre></details></section>
      <section class="pg-card"><h2>Keep a copy</h2><p>Your progress is only in this browser. Clearing its data removes it, and another device starts empty. Save a file, and load it anywhere. Loading adds to what is there and removes nothing.</p>
        <div class="sq-acts"><button class="btn" data-a="save">Save my progress</button><button class="btn" data-a="load">Load a file</button><input type="file" accept=".json,application/json" aria-label="Progress file" hidden></div>
        <p class="pg-note" role="status">${saved ? `Last saved ${esc(new Date(saved).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}.` : ''}</p></section>
      <section class="pg-card"><h2>Movement</h2><label class="pg-less"><input type="checkbox" id="lessMotion"${window.DEMotion.calm() ? ' checked' : ''}> Less movement: lessons change without animation and lab runs end at once</label></section></div>`;
    const $ = s => root.querySelector(s), note = $('.pg-note[role="status"]'), text = K.prompt(c), file = $('input[type="file"]');
    $('.pg-text pre').textContent = text;
    $('[data-a="copy"]').onclick = async () => { if (!await copy(text, c)) $('.pg-text').open = true; };
    $('[data-a="save"]').onclick = () => {
      const a = document.createElement('a'), d = new Date(), two = x => String(x).padStart(2, '0');
      a.href = URL.createObjectURL(new Blob([K.backup(c)], { type: 'application/json' })); a.download = `dataorbit-progress-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      store.set('savedAt', Date.now()); note.textContent = `Saved as ${a.download}.`;
    };
    $('[data-a="load"]').onclick = () => file.click();
    file.onchange = async () => {
      const f = file.files[0]; file.value = ''; if (!f) return;
      if (f.size > 5e6) { note.textContent = 'This file is too large to be a progress file.'; return; }
      try {
        const n = K.restore(c, await f.text());
        try { sessionStorage.setItem('dea.restored', `Loaded: ${some(n.lessons, 'new lesson')}, ${some(n.answers, 'answer')}, ${some(n.exercises, 'exercise')}`); } catch (e) { /* private mode */ }
        location.reload();   // the app reads its cards once, at the start
      } catch (e) { note.textContent = e.message; }
    };
  }
  window.DEProgress = { mount, copy };
})();
