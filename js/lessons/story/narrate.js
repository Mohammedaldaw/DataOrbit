/* Applies rewritten narration to lessons: DE_NARRATE({ lessonId: [ { en }, … ] }).
   Lines are index-aligned with the lesson's steps; a lesson whose step count doesn't match is left unchanged (warned). */
window.DE_NARRATE = function (map) {
  (window.DE_LESSONS || []).forEach(l => {
    const lines = map[l.id];
    if (!lines) return;
    if (lines.length !== l.steps.length) { console.warn(`narration: ${l.id} has ${l.steps.length} steps but ${lines.length} lines`); return; }
    l.steps.forEach((s, i) => {
      const old = s.say || {};
      s.say = { en: lines[i].en || old.en };
    });
  });
};

/* Storyboards of board lessons (js/lessons/board/*.js): DE_BOARDS({ lessonId: { marks, notes, draw } }). See js/app/board.js. */
window.DE_BOARDS = function (map) {
  (window.DE_LESSONS || []).forEach(l => { if (map[l.id]) l.board = map[l.id]; });
};

/* Per-lesson knob and sources: DE_EXTRAS({ lessonId: { knob, sources } }). See docs/build-spec.md. */
window.DE_EXTRAS = function (map) {
  (window.DE_LESSONS || []).forEach(l => {
    const x = map[l.id];
    if (!x) return;
    if (x.knob) l.knob = x.knob;
    if (x.sources) l.sources = x.sources;
  });
};

/* Interview tab content (js/lessons/interview/*.js):
   DE_INTERVIEW({ lessonId: { answer, compare: [{ title, cols: [...], rows: [[...], ...] }], tricks: [{ q, a }] } }).
   answer is optional: without it the tab uses the lesson's own `interview` string as the 30-second answer.
   Trick questions become FSRS review cards keyed trick:<lessonId>:<index>, so only append new ones at the end. */
window.DE_INTERVIEW = function (map) {
  (window.DE_LESSONS || []).forEach(l => {
    const x = map[l.id];
    if (!x) return;
    l.iv = { answer: x.answer || '', compare: x.compare || [], tricks: x.tricks || [] };
  });
};
