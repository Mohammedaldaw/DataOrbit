/* Cue marks (docs/build-spec.md, section 2). A narration line may carry {n} or {n,m} right before a word:
   action n of that step's `do` array fires when the narrator reaches that word. This runs after every lesson
   file has loaded: it strips the marks from the text (so subtitles, speech and audio hashes never see them)
   and stores step.cues = [{ w: word index, c: char offset in the clean text, acts: [n, ...] }]. */
(function () {
  const MARK = /\{(\d+(?:\s*,\s*\d+)*)\}/g;
  const wordsIn = s => (s.trim() ? s.trim().split(/\s+/).length : 0);
  (window.DE_LESSONS || []).forEach(l => (l.steps || []).forEach(s => {
    const say = s.say;
    const raw = say && typeof say === 'object' ? say.en : say;
    if (!raw || raw.indexOf('{') < 0) return;
    const cues = [];
    let clean = '', last = 0, m;
    MARK.lastIndex = 0;
    while ((m = MARK.exec(raw))) {
      clean += raw.slice(last, m.index);
      last = m.index + m[0].length;
      const n = (s.do || []).length;
      // in a notebook lesson the numbers are the drawing's own marks (js/sheet.js), not places in `do`
      const acts = m[1].split(',').map(x => +x.trim()).filter(x => l.view === 'sheet' || (x >= 0 && x < n));
      if (acts.length) cues.push({ w: wordsIn(clean), c: clean.length, acts });
      else if (window.console) console.warn(`cue out of range in ${l.id}: ${m[0]}`);
    }
    clean += raw.slice(last);
    if (typeof say === 'object') say.en = clean; else s.say = clean;
    if (cues.length) s.cues = cues;
  }));
})();
