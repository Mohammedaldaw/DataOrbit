/* How much the site moves. Nothing here moves until you press Play, so lessons and labs play in full unless you ask for
   less in DataOrbit itself. Windows can report "reduce motion" only because its own window effects are off, and a lesson
   without movement has nothing left to explain. Decoration still follows the system setting (css).

   DEMotion.calm() -> true when the learner chose less motion; DEMotion.set(bool). js/app/app.js saves the choice. */
(function () {
  'use strict';
  let less = window.DE_CALM === true;   // the browser checks set this, so that runs end at once
  try { less = less || JSON.parse(localStorage.getItem('dea.settings') || '{}').motion === 'less'; } catch (e) { /* private mode */ }
  window.DEMotion = { calm: () => less, set: v => { less = !!v; } };
})();
