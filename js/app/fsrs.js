/* FSRS-4.5 spaced-repetition scheduler (committee decision D7). Default weights from the open-spaced-repetition
   project (MIT). A card is { d: difficulty 1..10, s: stability in days, last: ms, due: ms, reps, lapses }.
   Grades: 1 again, 2 hard, 3 good, 4 easy. The quiz maps a right answer to 3 and a wrong one to 1. */
(function () {
  const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
  const DECAY = -0.5, FACTOR = 19 / 81, RETAIN = 0.9, DAY = 864e5, MIN_AGAIN = 60 * 1000;   // a miss comes back after a minute
  const clampD = d => Math.min(10, Math.max(1, d));
  const initD = g => clampD(W[4] - (g - 3) * W[5]);
  const retrievability = (elapsedDays, s) => Math.pow(1 + FACTOR * elapsedDays / s, DECAY);
  const interval = s => Math.max(1, Math.round(s / FACTOR * (Math.pow(RETAIN, 1 / DECAY) - 1)));

  function review(card, g, now) {
    now = now || Date.now();
    const c = Object.assign({ reps: 0, lapses: 0 }, card || {});
    if (!c.s) {   // first time this question is seen
      c.d = initD(g); c.s = W[g - 1];
    } else {
      const r = retrievability(Math.max(0, (now - c.last) / DAY), c.s);
      c.d = clampD(W[7] * initD(4) + (1 - W[7]) * (c.d - W[6] * (g - 3)));
      if (g === 1) {
        c.s = Math.min(c.s, W[11] * Math.pow(c.d, -W[12]) * (Math.pow(c.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
        c.lapses++;
      } else {
        const hard = g === 2 ? W[15] : 1, easy = g === 4 ? W[16] : 1;
        c.s = c.s * (Math.exp(W[8]) * (11 - c.d) * Math.pow(c.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy + 1);
      }
    }
    c.reps++;
    c.last = now;
    c.due = g === 1 ? now + MIN_AGAIN : now + interval(c.s) * DAY;
    return c;
  }
  window.FSRS = { review, retrievability, interval };
})();
