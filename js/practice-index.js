/* DataOrbit practice index: every lab exercise in one list, so lessons, search and the daily plan can point at them.

   DEPractice.all()            -> [{ lab, labTitle, id, title, lesson, href, cards }]   cards: the dea.* key that holds its review cards
   DEPractice.forLesson(id)    -> the exercises whose idea that lesson explains
   DEPractice.find(lab, id)    -> one exercise */
(function () {
  'use strict';
  const SETS = [
    ['sql', 'SQL lab', () => window.DE_SQL.challenges, 'sqlCards'],
    ['pipeline', 'Pipeline lab', () => window.DE_PIPES, 'pipeCards'],
    ['model', 'Modeling lab', () => window.DE_MODELS, 'modelCards'],
    ['storage', 'Storage lab', () => window.DE_STORES, 'storeCards'],
    ['mock', 'Mock interview', () => window.DE_MOCKS, 'mockCards']
  ];
  let list = null;
  const all = () => list || (list = SETS.flatMap(([lab, labTitle, items, cards]) =>
    items().map(x => ({ lab, labTitle, id: x.id, title: x.title, lesson: x.lesson || '', href: `#/practice/${lab}/${x.id}`, cards }))));
  window.DEPractice = {
    all,
    forLesson: id => all().filter(x => x.lesson === id),
    find: (lab, id) => all().find(x => x.lab === lab && x.id === id)
  };
})();
