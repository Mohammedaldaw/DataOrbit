/* Module 01 drawings, part 2. How they work: js/sheet.js. */
DE_SHEETS({
  'window-functions': (() => {
    const EV = [['101', 'placed', '19:02'], ['101', 'picked_up', '19:21'], ['101', 'delivered', '19:40'], ['102', 'placed', '19:05'], ['102', 'cancelled', '19:09']], H = ['order', 'status', 'time'], W3 = [130, 210, 140];
    const NEW = [['101', 'delivered', '19:40', '1'], ['101', 'picked_up', '19:21', '2'], ['101', 'placed', '19:02', '3'], ['102', 'cancelled', '19:09', '1'], ['102', 'placed', '19:05', '2']];
    const PAY = [['11-20', '100'], ['11-21', '50'], ['11-21', '30'], ['11-22', '20']];
    return {
      steps: [
        (p, t) => {
          p.table(60, 160, W3, EV, t(0, .7, .4), { h: H, fs: 42, rh: 72, ru: i => t(1, .5, i * .25), bg: i => i < 3 && (i === 2 ? ['green', t(3, .5)] : ['gold', t(2, .5, i * .2)]) });
          p.text('order 101, 3 times', 770, 280, 48, t(2, .8, .2), { c: 'gold', b: 1 }); p.arrow(650, 412, 555, 412, t(3, .4), { c: 'green' }); p.text('only this one', 800, 412, 48, t(3, .6, .3), { c: 'green', b: 1 });
          p.text('one line per order, latest status', 500, 700, 56, t(0, 1, .2), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.card(500, 160, 760, 100, 'GROUP BY order, latest time', t(1, .9), { fs: 52, c: 'purple' }); p.table(60, 260, W3, EV.slice(0, 3), 1, { h: H, fs: 42, rh: 68 });
          p.arrow(560, 390, 640, 390, t(1, .4, .8), { lw: 9 }); p.table(660, 330, [120, 170], [['101', '19:40']], t(1, .7, 1), { h: ['order', 'time'], fs: 44, rh: 68, bg: (i, j) => j && ['green', t(2, .5)] }); p.tick(700, 500, 28, t(2, .5));
          p.text('status?', 860, 500, 58, t(3, .6), { c: 'red', b: 1 }); p.text('3 rows squeezed into 1', 500, 660, 60, t(3, .9, .8), { b: 1, hi: 1 });
        },
        (p, t) => {
          const on = t(2, .1) > 0; p.table(60, 150, [130, 210, 140, 90], on ? NEW : EV.map(r => [...r, '']), 1, { h: [...H, 'no.'], fs: 42, rh: 72, ru: i => on ? t(2, .5, i * .1) : 1, c: (i, j) => j === 3 ? (t(3, .1, i * .35) ? 'orange' : 'paper') : 0, b: (i, j) => j === 3, bg: i => [i < 3 ? 'blue' : 'purple', t(1, .5, i > 2 ? .4 : 0)] });
          p.text('101 together', 810, 300, 46, t(1, .6, .2), { c: 'blue', b: 1 }); p.text('102 together', 810, 500, 46, t(1, .6, .6), { c: 'purple', b: 1 }); p.text('newest first', 810, 360, 42, t(2, .6, .4)); p.text('newest first', 810, 556, 42, t(2, .6, .6));
          p.text('PARTITION BY order, ORDER BY time DESC', 500, 650, 44, t(3, 1), { c: 'dim' }); p.text('all 5 rows are still here', 500, 730, 56, t(3, .9, 1.4), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(60, 150, [130, 210, 140, 90], NEW, 1, { h: [...H, 'no.'], fs: 42, rh: 66, bg: i => (i === 0 || i === 3) && ['green', t(1, .5)], c: (i, j) => i !== 0 && i !== 3 && t(1) ? 'dim' : j === 3 ? 'orange' : 0, b: (i, j) => j === 3 }); [1, 2, 4].forEach((r, i) => p.strike(70, 183 + (r + 1) * 66, 620, t(1, .4, .3 + i * .2)));
          p.text('WHERE no. = 1', 800, 230, 48, t(1, .8), { b: 1, c: 'green' }); p.arrow(340, 556, 340, 600, t(2, .3, -.4)); p.table(60, 610, [130, 230], [['101', 'delivered'], ['102', 'cancelled']], t(2, .7, -.2), { fs: 48, rh: 72, lc: 'green', ru: i => i ? t(3, .5) : t(2, .5) }); p.say(['1 line', 'per order'], 700, 650, 64, t(3, .9, .5), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(60, 170, [230, 150, 200], [['placed', '19:02', ''], ['picked_up', '19:21', '19:02'], ['delivered', '19:40', '19:21']], t(0, .7), { h: ['status', 'time', 'row before'], fs: 44, rh: 86, ru: () => 1, c: (i, j) => j === 2 ? (t(1, .1, i * .3) ? 'orange' : 'paper') : 0 }); [0, 1].forEach(i => p.arrow(410, 318 + i * 86, 450, 352 + i * 86, t(1, .3, i * .3), { c: 'orange', head: 12, lw: 4 }));
          p.icon('burger', 710, 390, .9, t(2, .7, -.3)); p.text('19 min', 865, 390, 60, t(2, .6), { b: 1, c: 'red' }); p.icon('bike', 710, 480, .9, t(3, .7, -.3)); p.text('19 min', 865, 480, 60, t(3, .6), { b: 1, c: 'blue' });
          p.text('LAG(time)', 800, 250, 58, t(1, .7), { b: 1, hi: 1 }); p.text('kitchen, then road', 500, 660, 54, t(3, .9, .7), { b: 1 });
        },
        (p, t) => {
          p.text('running total', 230, 160, 52, t(1, .7), { b: 1, c: 'green' }); p.table(40, 200, [130, 120, 150], [['11-20', '100', '100'], ['11-21', '80', '180'], ['11-22', '20', '200']], t(1, .8, .2), { h: ['day', 'paid', 'so far'], fs: 44, rh: 78, ru: i => t(1, .4, .8 + i * .4), c: (i, j) => j === 2 ? 'green' : 0, b: (i, j) => j === 2 });
          p.line([[480, 140], [478, 560]], t(2, .4, -.4), { c: 'dim', lw: 3 }); p.text('rank in each city', 740, 160, 52, t(2, .7), { b: 1, c: 'purple' }); p.table(510, 200, [120, 320], [['1', 'Shawarma House'], ['2', 'Burger Lab'], ['3', 'Kabsa Corner'], ['1', 'Mandi Place'], ['2', 'Falafel Co']], t(2, .9, .2), { fs: 42, rh: 66, bg: i => [i < 3 ? 'orange' : 'blue', t(3, .5, i > 2 ? .5 : 0)], b: (i, j) => !j }); p.text('Riyadh', 620, 580, 44, t(3, .5), { c: 'orange', b: 1 }); p.text('Jeddah', 840, 580, 44, t(3, .5, .5), { c: 'blue', b: 1 });
          p.text('SUM() OVER, RANK() OVER', 500, 706, 56, t(3, 1, .8), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(60, 160, [150, 120, 240, 240], PAY.map((r, i) => [...r, ['100', '180', '180', '200'][i], ['100', '150', '180', '200'][i]]), 1, { h: ['day', 'paid', 'by default', 'with ROWS'], fs: 46, rh: 82, bg: (i, j) => (i === 1 || i === 2) && (j < 2 ? ['gold', t(1, .5)] : j === 2 ? ['red', t(2, .5)] : ['green', t(4, .5, i === 2 ? 1 : 0)]), c: (i, j) => j === 2 ? (t(2) ? 'red' : 'paper') : j === 3 ? (t(3) ? 'green' : 'paper') : 0, b: (i, j) => j > 1 });
          p.text('a tie', 885, 370, 52, t(1, .5), { c: 'gold', b: 1 }); p.text('RANGE: ties added together', 350, 630, 42, t(2, .8, .5), { c: 'red', b: 1 }); p.text('ROWS: one at a time', 740, 700, 50, t(3, .8, .3), { c: 'green', b: 1 });
        },
        (p, t) => {
          p.text('GROUP BY', 220, 170, 56, t(0, .6), { b: 1, c: 'dim' }); [0, 1, 2].forEach(i => p.card(110, 260 + i * 80, 130, 60, '', t(0, .4, .3 + i * .15), { c: 'dim' })); p.arrow(190, 340, 270, 340, t(0, .4, .9), { c: 'dim' }); p.card(340, 340, 130, 60, '', t(0, .4, 1.2), { c: 'dim', fill: 'dim' });
          p.text('a window', 740, 170, 60, t(1, .6), { b: 1, c: 'green' }); [0, 1, 2].forEach(i => { p.card(660, 260 + i * 80, 130, 60, '', t(1, .4, .2 + i * .15), { c: 'green', fill: 'green' }); p.card(830, 260 + i * 80, 90, 60, String(i + 1), t(1, .4, .5 + i * .15), { c: 'orange', fs: 46 }); }); p.text('keeps every row', 740, 500, 48, t(1, .7, .9), { c: 'green', b: 1 });
          p.card(500, 640, 760, 110, 'ORDER BY time DESC, id DESC', t(2, .9), { fs: 52 }); p.text('the tie breaker', 720, 736, 46, t(2, .7, .7), { c: 'orange', b: 1 });
        }
      ],
      tryIt(p, n, u) {
        const X = [['1', '2', '3'], ['', '19:02', '19:21'], ['1', '1', '3', '3']][n], R = n === 2 ? [['Shawarma House', '9.1k'], ['Burger Lab', '9.1k'], ['Kabsa Corner', '8.4k'], ['Mandi Place', '8.4k']] : (n ? EV : NEW).slice(0, 3).map(r => [r[1], r[2]]); p.table(110, 210, [340, 200, 220], R.map((r, i) => [...r, X[i]]), u, { h: [n === 2 ? 'Riyadh' : 'order 101', n === 2 ? 'sales' : 'time', ['number', 'row before', 'rank'][n]], fs: 48, rh: 82, c: (i, j) => j === 2 ? 'orange' : 0, b: (i, j) => j === 2, bg: i => n === 0 && i === 0 && ['green', u] });
        p.text(['number 1 = the latest status', 'subtract: 19 minutes, twice', 'a tie: the top 3 has 4 rows'][n], 500, 680, 52, u, { b: 1, c: 'green' });
      }
    };
  })(),

  'lake-warehouse': {
    steps: [
      (p, t) => {
        p.box(330, 350, 540, 360, t(1, .9), { c: 'blue', fill: 'blue' }); p.text('warehouse', 330, 215, 58, t(1, .6, .3), { b: 1, c: 'blue' }); ['orders', 'customers', 'payments'].forEach((s, i) => { p.box(158 + i * 172, 390, 164, 210, t(1, .5, .5 + i * .2), { c: 'blue' }); p.text(s, 158 + i * 172, 315, 34, t(1, .4, .6 + i * .2)); [0, 1, 2, 3].forEach(k => p.line([[95 + i * 172, 355 + k * 32], [221 + i * 172, 354 + k * 32]], t(1, .3, .7 + i * .2), { lw: 4, c: 'grid' })); });
        [['clean', 2], ['fast', 3], ['controlled', 3]].forEach(([s, k], i) => { p.tick(660, 230 + i * 90, 24, t(k, .4, i === 2 ? 1.1 : 0)); p.text(s, 710, 230 + i * 90, 54, t(k, .5, .2 + (i === 2 ? 1.1 : 0)), { a: 'l', b: 1, c: 'green' }); });
        [0, 1, 2, 3].forEach(i => p.icon('coin', 150 + i * 110, 640, .95, t(4, .5, i * .15))); p.text('expensive, tables only', 755, 640, 42, t(4, .8, .5), { b: 1, c: 'red' });
      },
      (p, t) => {
        [['photo', 'food photos', 'blue'], ['file', 'reviews', 'gold'], ['pin', 'GPS logs, terabytes', 'red']].forEach(([ic, s, c], i) => { const y = 210 + i * 160; p.icon(ic, 110, y, 1.15, t(i + 1, .7, -.2)); p.text(s, 190, y, 50, t(i + 1, .6, .2), { a: 'l', b: 1, c }); });
        p.box(820, 360, 260, 330, t(0, .8, .5), { c: 'blue', fill: 'blue' }); p.text('warehouse', 820, 240, 46, t(0, .5, 1), { b: 1, c: 'blue' }); p.text('rows only', 820, 370, 48, t(0, .5, 1.3)); [0, 1, 2].forEach(i => p.arrow([500, 380, 640][i], 210 + i * 160, 680, 290 + i * 80, t(4, .4, i * .15), { c: 'red' })); p.cross(676, 350, 44, t(4, .5, .5), { lw: 13 });
        p.text('slow and expensive', 500, 690, 62, t(4, .8, .7), { b: 1, c: 'red' });
      },
      (p, t) => {
        p.line([[120, 300], [70, 420], [170, 560], [500, 610], [830, 560], [930, 420], [860, 300], [500, 250], [120, 300]], t(1, 1.3), { c: 'blue', fill: 'blue', lw: 8 }); p.text('cheap cloud storage', 500, 190, 50, t(1, .8, .5), { c: 'blue', b: 1 });
        [['photo', 200, 400], ['file', 330, 480], ['pin', 440, 360], ['folder', 560, 480], ['chart', 680, 370], ['file', 790, 470]].forEach(([ic, x, y], i) => p.icon(ic, x, y, .95, t(2, .6, i * .22))); 
        p.text('anything, any size', 300, 680, 52, t(2, .8, .5), { b: 1 }); p.text('any tool reads it', 760, 680, 48, t(3, .8), { b: 1, c: 'green' }); p.text('new data lands here first', 500, 750, 44, t(4, .8), { hi: 1 });
      },
      (p, t) => {
        p.icon('folder', 130, 240, 1.9, t(0, .8), { c: 'dim' }); p.text('just a folder', 150, 370, 44, t(0, .6, .6), { c: 'dim' }); p.icon('file', 400, 230, 1.4, t(1, .7, -.4)); p.line([[340, 230], [370, 210], [400, 240], [430, 215], [460, 235]], t(1, .4, .3), { c: 'red', lw: 8 }); p.text('half a file', 400, 345, 48, t(1, .6, .4), { b: 1, c: 'red' });
        p.arrow(500, 230, 620, 230, t(2, .4)); p.man(740, 220, .85, t(2, .8)); p.text('reads it anyway', 780, 370, 44, t(2, .6, .5));
        ['orders', 'orders_new', 'orders_final'].forEach((s, i) => { p.icon('file', 190 + i * 300, 510, 1.1, t(3, .5, i * .3)); p.text(s, 190 + i * 300, 600, 44, t(3, .5, .2 + i * .3), { b: 1 }); }); p.text('which one is right?', 500, 710, 66, t(4, .8), { b: 1, c: 'red' });
      },
      (p, t) => {
        p.table(60, 160, [300], [['file A'], ['file B'], ['file C']], t(1, .8, -.3), { h: ['the list'], fs: 50, rh: 82, lc: 'green', ru: i => i < 2 ? t(1, .5, i * .2) : t(3, .5, .9), bg: i => i === 2 && ['green', t(3, .5, 1)] }); p.text('Iceberg, Delta Lake', 220, 535, 44, t(2, .7), { b: 1, c: 'green' });
        [['file A', 1, 0], ['file B', 1, .2], ['file C', 3, -.8]].forEach(([s, k, d], i) => { const y = 200 + i * 125; p.icon('file', 640, y, 1, t(k, .5, d)); p.text(s, 760, y, 46, t(k, .4, .2 + d), { c: i === 2 && !t(3) ? 'dim' : 0 }); p.arrow(580, y, 372, 283 + i * 82, t(k, .4, i === 2 ? .5 : .4 + d), { c: 'green' }); });
        p.text('listed only when finished', 700, 535, 42, t(3, .8, .6), { c: 'green' }); p.text('lake + list = lakehouse', 500, 690, 72, t(4, 1), { b: 1, hi: 1 });
      },
      (p, t) => {
        p.box(500, 350, 300, 200, t(1, .8), { c: 'green', fill: 'green' }); p.text('orders', 500, 320, 58, t(1, .5, .3), { b: 1, c: 'green' }); p.text('Iceberg table', 500, 385, 40, t(1, .6, .5), { c: 'green' });
        p.card(140, 350, 200, 110, 'Spark', t(2, .5, -.3), { c: 'orange', fs: 56 }); p.arrow(248, 350, 342, 350, t(2, .4), { c: 'orange' }); p.text('writes', 140, 440, 46, t(2, .4, .2), { c: 'orange' }); [['Trino', 0, 3], ['DuckDB', .5, 3], ['Snowflake', 1.1, 3], ['BigQuery', 1.6, 3]].forEach(([s, d, k], i) => { const y = 170 + i * 120; p.card(840, y, 240, 86, s, t(k, .5, d), { c: 'blue', fs: 46 }); p.arrow(656, 320 + i * 20, 714, y, t(k, .4, .3 + d), { c: 'blue' }); }); p.text('all read it', 840, 630, 44, t(3, .5, 1.9), { c: 'blue' });
        p.text('one copy, no lock-in', 420, 724, 62, t(4, .9), { b: 1, hi: 1 });
      },
      (p, t) => {
        p.box(240, 330, 380, 300, t(1, .7, -.4), { c: 'green', fill: 'green' }); p.text('lakehouse', 240, 220, 56, t(1, .6), { b: 1, c: 'green' }); ['photo', 'pin', 'file'].forEach((ic, i) => p.icon(ic, 130 + i * 110, 330, .9, t(1, .5, .2 + i * .2))); p.text('raw and huge', 240, 430, 46, t(1, .6, .6));
        p.arrow(440, 330, 560, 330, t(2, .5), { lw: 9 }); p.text('clean it', 500, 270, 40, t(2, .5, .1), { b: 1 }); p.box(760, 330, 380, 300, t(2, .7, .1), { c: 'blue', fill: 'blue' }); p.text('warehouse', 760, 220, 56, t(3, .6), { b: 1, c: 'blue' }); p.icon('chart', 760, 330, 1.1, t(2, .6, .5)); p.text('clean tables', 760, 430, 46, t(2, .6, .4));
        p.man(140, 610, .75, t(4, .7, -.5)); p.say(['small team, only tables?', 'start with just a warehouse'], 600, 610, 52, t(4, 1, -.2), { b: 1, hi: 1 });
      },
      (p, t) => {
        p.text('what data do you have?', 500, 170, 60, t(0, .9), { b: 1, c: 'purple' }); p.arrow(380, 215, 260, 290, t(1, .4, -.4)); p.arrow(620, 215, 740, 290, t(2, .4, -.4)); p.text('only tables', 250, 330, 48, t(1, .5)); p.card(250, 430, 340, 120, 'warehouse', t(1, .6, .4), { c: 'blue', fill: 'blue', fs: 62 });
        p.text('photos, logs, huge files', 730, 330, 46, t(2, .7)); p.card(740, 430, 300, 120, 'lake', t(2, .6, .8), { c: 'green', fill: 'green', fs: 62 }); p.arrow(740, 560, 740, 498, t(3, .4), { c: 'orange' }); p.card(620, 610, 560, 90, '+ a table format, day one', t(3, .8), { c: 'orange', fs: 48 }); p.text('like Iceberg', 620, 706, 48, t(3, .6, .7), { c: 'orange' });
      }
    ],
    tryIt(p, n, u) {
      const [c, a, b, d] = [['red', 'slow to load, and costly', ['photos do not fit'], 3], ['gold', 'cheap, any file', ['half files and copies:', 'which one is right?'], 1], ['green', 'cheap, any file', ['the list says', 'what counts'], 1]][n];
      p.icon('pin', 120, 330, 1.3, u); p.text('GPS logs', 120, 430, 44, u, { b: 1, c: 'red' }); p.arrow(210, 330, 380, 330, u, { lw: 9 }); if (n) { p.icon('folder', 520, 330, 2.2, u); if (n > 1) p.table(660, 250, [150], [['file A'], ['file B']], u, { h: ['list'], fs: 42, rh: 58, lc: 'green' }); } else p.box(540, 330, 260, 220, u, { c: 'blue', fill: 'blue' }), p.text('warehouse', 540, 330, 48, u, { b: 1, c: 'blue' });
      p.text(a, 500, 530, 54, u, { b: 1, c }); p.say(b, 500, 620, 50, u, { c }); p.text('cost', 900, 190, 44, u, { b: 1 }); for (let i = 0; i < d; i++) p.icon('coin', 900, 270 + i * 95, .95, u);
    }
  },

  'distributed-processing': (() => {
    const EX = [150, 383, 617, 850], C = ['orange', 'blue', 'green'];
    const team = (p, y, u, o = {}) => EX.forEach((x, i) => { p.box(x, y, 200, o.h || 190, u(i), { c: o.c ? o.c(i) : 'ink' }); });
    return {
      steps: [
        (p, t, T) => {
          p.icon('bike', 100, 220, 1.2, t(0, .8)); [0, 1, 2, 3].forEach(i => p.icon('pin', 210 + i * 70, 215 + (i % 2) * 18, .6, t(1, .4, i * .15))); p.text('1 terabyte', 640, 220, 78, t(1, .7), { b: 1, c: 'red' }); p.text('kilometers per city?', 760, 330, 48, t(2, .8), { c: 'purple', b: 1 });
          p.icon('server', 140, 480, 1.3, t(3, .7, -.3)); p.clock(360, 470, 50, t(3, .7), T, '5 hours', { fs: 56 }); p.line([[500, 400], [498, 650]], t(4, .4, -.4), { c: 'dim', lw: 3 }); for (let i = 0; i < 10; i++) p.icon('server', 570 + (i % 5) * 88, 450 + (i > 4) * 110, .8, t(4, .4, i * .08)); p.text('each takes a small piece', 740, 680, 44, t(4, .8, .6), { b: 1, c: 'green' });
        },
        (p, t) => {
          p.card(500, 190, 280, 130, 'driver', t(1, .7), { c: 'purple', fill: 'purple', fs: 66 }); p.say(['plans, touches', 'no data'], 190, 170, 42, t(1, .8, .8), { c: 'purple' }); p.text('8,000 tasks', 820, 190, 60, t(2, .7), { b: 1, c: 'orange' }); [0, 1, 2, 3, 4, 5].forEach(i => p.card(730 + i * 36, 260, 26, 34, '', t(2, .3, .2 + i * .1), { c: 'orange', fill: 'orange' }));
          EX.forEach((x, i) => { p.arrow(430 + i * 46, 262, x, 425, t(3, .5, i * .15), { c: 'orange' }); p.icon('server', x, 510, 1.4, t(3, .6, .3 + i * .15)); }); p.text('executors', 500, 680, 74, t(4, .7), { b: 1, hi: 1 });
        },
        (p, t) => {
          for (let i = 0; i < 16; i++) { const gone = i < 8 && t(2, .5, (i >> 2) * .4 + i % 4 * .1); p.card(75 + i * 57, 200, 46, 80, '', t(1, .3, i * .05), { c: gone ? 'dim' : 'orange', fill: gone ? 0 : 'orange' }); } p.text('partitions', 500, 290, 52, t(1, .6, .6), { b: 1, c: 'orange' });
          team(p, 510, i => t(2, .5, -.3 + i * .1)); EX.forEach((x, i) => { [0, 1].forEach(k => p.card(x - 45 + k * 90, 510, 60, 80, '', t(2, .4, .3 + i * .15 + k * .4), { c: 'orange', fill: 'orange' })); p.arrow(x, 330, x, 405, t(2, .4, i * .12)); p.line([[x - 80, 580], [x + 80, 580]], t(3, 1.4), { c: 'green', lw: 12, wob: 0 }); }); p.text('all at the same time', 500, 690, 62, t(3, .8), { b: 1, c: 'green' });
        },
        (p, t) => {
          EX.slice(0, 3).forEach((x0, i) => { const x = 180 + i * 320; p.table(x - 120, 180, [240], [['24.71, 46.67'], ['0, 0'], ['24.80, 46.61']], t(0, .7, i * .15), { fs: 40, rh: 72, c: k => k === 1 && t(1) ? 'dim' : 0 }); p.strike(x - 110, 288, x + 110, t(1, .4, i * .2)); p.text('executor ' + (i + 1), x, 440, 44, t(2, .5, i * .15), { b: 1, c: 'blue' }); });
          p.text('0, 0 is a broken GPS point', 500, 520, 44, t(1, .8, .4), { c: 'red' }); p.text('each asks nobody', 280, 620, 52, t(2, .7, .5), { c: 'blue', b: 1 }); p.text('narrow work', 740, 620, 66, t(3, .7), { b: 1, hi: 1 }); p.text('nothing crosses the network', 500, 720, 48, t(3, .8, .8), { c: 'green', b: 1 });
        },
        (p, t) => {
          const A = [['0.9M', '0.5M', '0.2M'], ['0.7M', '0.4M', '0.3M'], ['0.5M', '0.5M', '0.1M']], N = ['Riyadh', 'Jeddah', 'Dammam'], X = [180, 500, 820];
          X.forEach((x, i) => { p.box(x, 250, 290, 220, t(1, .6, i * .15)); N.forEach((c, k) => { p.text(c, x - 132, 185 + k * 62, 38, t(1, .4, .3 + i * .15 + k * .1), { a: 'l', c: C[k], b: 1 }); p.text(A[i][k], x + 134, 185 + k * 62, 38, t(2, .4, i * .15 + k * .1), { a: 'r' }); }); });
          X.forEach((x, i) => X.forEach((z, k) => p.arrow(x + (k - 1) * 40, 366, z + (i - 1) * 40, 530, t(3, .5, (i + k) * .1), { c: C[k], lw: 4, head: 16 }))); X.forEach((x, k) => p.card(x, 580, 270, 86, N[k], t(3, .6, .4 + k * .15), { c: C[k], fill: C[k], fs: 52 })); p.text('the shuffle', 500, 712, 74, t(4, .8), { b: 1, hi: 1 });
        },
        (p, t, T) => {
          [['Riyadh', '0.9 + 0.7 + 0.5', '2.1M km'], ['Jeddah', '0.5 + 0.4 + 0.5', '1.4M km'], ['Dammam', '0.2 + 0.3 + 0.1', '0.6M km']].forEach(([a, b, c], k) => { const y = 190 + k * 110; p.card(160, y, 230, 84, a, t(1, .5, k * .15), { c: C[k], fill: C[k], fs: 48 }); p.text(b, 470, y, 48, t(1, .6, .3 + k * .15)); p.text('= ' + c, 800, y, 60, t(2, .6, k * .4), { b: 1, c: C[k] }); });
          p.text('1 machine', 160, 550, 46, t(4, .5, -.8)); p.box(620, 550, 640, 60, t(4, .8, -.2), { c: 'red', fill: 'red' }); p.text('5 hours', 620, 552, 48, t(4, .5, .3), { b: 1, c: 'red' }); p.text('50 machines', 160, 660, 46, t(3, .5, -.4)); p.box(311, 660, 22, 60, t(3, .5), { c: 'green', fill: 'green' }); p.text('6 minutes', 460, 662, 56, t(3, .6, .2), { b: 1, c: 'green' });
        },
        (p, t) => {
          p.table(330, 140, [120, 220], [['1', 'Riyadh'], ['2', 'Jeddah'], ['3', 'Dammam']], t(1, .8), { h: ['id', 'city'], fs: 42, rh: 60, lc: 'green' }); p.text('5 MB', 800, 220, 72, t(1, .5, .4), { b: 1, c: 'green' }); p.text('Spark copies up to', 180, 200, 34, t(1, .6, 1), { c: 'dim' }); p.text('10 MB by itself', 180, 244, 34, t(1, .6, 1.3), { c: 'dim' });
          team(p, 560, i => t(2, .5, -.6 + i * .08), { h: 170 }); EX.forEach((x, i) => { p.arrow(440 + i * 40, 388, x, 468, t(2, .5, i * .15), { c: 'green' }); p.card(x + 45, 560, 76, 80, '', t(2, .4, .4 + i * .15), { c: 'green', fill: 'green' }); p.card(x - 45, 560, 76, 80, 'GPS', t(2, .4, -.4 + i * .08), { c: 'orange', fill: 'orange', fs: 34 }); p.tick(x, 625, 16, t(3, .4, i * .15)); });
          p.text('broadcast join', 500, 716, 72, t(4, .8), { b: 1, hi: 1 });
        },
        (p, t, T) => {
          p.text('trips, sent by city', 500, 160, 48, t(1, .7), { c: 'purple', b: 1 }); const H = [370, 70, 50, 40]; EX.forEach((x, i) => { const big = i === 0, h = Math.max(6, H[i] * t(big ? 2 : 1, 1.2, big ? -.3 : .4 + i * .1)); p.card(x, 590 - h / 2, 170, h, '', t(1, .3), { c: big ? 'red' : 'blue', fill: big ? 'red' : 'blue' }); p.text(['Riyadh', 'Jeddah', 'Dammam', 'Taif'][i], x, 630, 48, t(1, .5, .3 + i * .1), { b: 1, c: big ? 'red' : 'blue' }); if (!big) p.text('waiting', x, 480, 44, t(3, .5, i * .12), { c: 'dim' }); });
          p.text('skew', 320, 716, 80, t(4, .6), { b: 1, hi: 1 }); p.text('6 min', 520, 716, 56, t(4, .5, .5), { c: 'dim' }); p.arrow(600, 716, 670, 716, t(5, .4, -.3), { c: 'red' }); p.text('25 min', 800, 716, 72, t(5, .6), { b: 1, c: 'red' });
        },
        (p, t) => {
          p.card(150, 240, 200, 110, 'step 1', t(0, .5), { fs: 48 }); p.card(730, 240, 200, 110, 'step 2', t(0, .5, .3), { fs: 48 }); [0, 1, 2].forEach(i => p.arrow(255, 210 + i * 30, 622, 210 + i * 30, t(1, .5, i * .12), { c: 'red' })); p.text('the network', 440, 160, 48, t(1, .6), { b: 1, c: 'red' }); p.text('send less', 440, 330, 56, t(1, .6, .8), { b: 1, c: 'green' });
          p.line([[60, 400], [940, 398]], t(2, .4, -.4), { c: 'dim', lw: 3 }); [[90, 0], [80, 0], [430, 1], [95, 0]].forEach(([w, hot], i) => p.box(70 + w / 2, 460 + i * 62, w, 44, t(2, .5, i * .12), { c: hot ? 'red' : 'blue', fill: hot ? 'red' : 'blue' })); p.text('Riyadh', 290, 586, 40, t(2, .5, .5), { b: 1, c: 'red' });
          p.arrow(530, 586, 610, 586, t(3, .4), { c: 'green' }); ['Riyadh 1', 'Riyadh 2', 'Riyadh 3', 'Riyadh 4'].forEach((s, i) => p.card(750, 460 + i * 74, 220, 60, s, t(3, .4, .2 + i * .15), { c: 'green', fill: 'green', fs: 40 })); p.text('split it', 290, 736, 50, t(3, .6, .3), { b: 1, hi: 1 });
        }
      ],
      tryIt(p, n, u) {
        const [k, s, w] = [[1, '5 hours', 800], [10, '30 minutes', 80], [50, '6 minutes', 16], [200, '2 minutes', 6]][n], c = n ? 'green' : 'red'; for (let i = 0; i < Math.min(k, 50); i++) p.icon('server', 100 + (i % 17) * 50, 240 + Math.floor(i / 17) * 75, k === 1 ? 1.2 : .46, u);
        if (k > 50) p.text('x 4', 800, 470, 60, u, { b: 1 }); p.box(100 + w / 2, 550, w, 70, u, { c, fill: c }); p.text(s, 500, 660, 84, u, { b: 1, c }); if (k > 50) p.text('4 times the machines, only 3 times faster', 500, 746, 42, u, { c: 'dim' });
      }
    };
  })(),

  'sql-patterns': (() => {
    const TOP = [['Shawarma House', '9.1k', '1', '1', '1'], ['Burger Lab', '9.1k', '2', '1', '1'], ['Kabsa Corner', '8.4k', '3', '3', '2'], ['Mandi Place', '8.4k', '4', '3', '2'], ['Falafel Co', '7.0k', '5', '5', '3']];
    return {
      steps: [
        (p, t, T) => {
          p.sara(120, 260, .95, t(0, .9)); p.text('you', 120, 410, 46, t(0, .4, .7), { b: 1, c: 'purple' }); p.table(260, 170, [120, 150, 155], [['101', 'Sara', '74'], ['102', 'Omar', '52']], t(1, .7), { h: ['order', 'name', 'amount'], fs: 40, rh: 64 }); p.clock(840, 240, 52, t(1, .6, .5), T, '45 minutes', { fs: 50 });
          ['top 3 in a group', 'remove the copies', 'streaks', 'visits', 'who comes back'].forEach((s, i) => p.card([190, 560, 190, 470, 790][i], i < 2 ? 500 : 610, [320, 360, 220, 220, 330][i], 80, s, t(2, .5, i * .2), { c: ['orange', 'blue', 'green', 'purple', 'gold'][i], fill: ['orange', 'blue', 'green', 'purple', 'gold'][i], fs: 42 })); p.text('spot the shape first', 500, 724, 60, t(2, .8, 1.6), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(40, 150, [290, 120, 130, 160], TOP.map(r => [r[0], r[1], r[3], r[2]]), t(0, .7), { h: ['Riyadh', 'sales', 'rank', 'row no.'], fs: 42, rh: 74, c: (i, j) => j === 2 ? (t(1, .1, i * .15) ? 'orange' : 'paper') : j === 3 ? (t(4) ? (i === 3 ? 'red' : 'dim') : 'paper') : i === 4 && t(2) ? 'dim' : 0, b: (i, j) => j > 1, bg: (i, j) => j < 3 && i < 4 && (i > 1 && t(3) ? ['gold', t(3, .5)] : ['green', t(2, .5)]) });
          p.text('tie for 3rd', 860, 440, 46, t(3, .6, .1), { c: 'gold', b: 1 }); p.text('rank <= 3', 860, 250, 48, t(2, .6), { c: 'green', b: 1 }); p.text('rank keeps 4', 250, 650, 54, t(3, .6, .8), { c: 'green', b: 1 }); p.text('row number keeps 3', 700, 650, 54, t(4, .7), { c: 'red', b: 1 }); p.text('which do you want?', 500, 740, 54, t(4, .7, 1.4), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(60, 150, [130, 210, 140, 100], [['101', 'delivered', '19:40', '1'], ['101', 'picked_up', '19:21', '2'], ['101', 'picked_up', '19:21', '3'], ['102', 'cancelled', '19:09', '1']], t(0, .7), { h: ['order', 'status', 'time', 'no.'], fs: 42, rh: 76, c: (i, j) => j === 3 ? (t(2, .1, i * .2) ? 'orange' : 'paper') : t(3) && (i === 1 || i === 2) ? 'dim' : 0, b: (i, j) => j === 3, bg: i => (i === 1 || i === 2) ? !t(3) && ['red', t(1, .5)] : ['green', t(3, .5)] });
          p.text('twice', 800, 380, 54, t(1, .5, .2), { c: 'red', b: 1 }); p.text('keep no. 1', 800, 260, 52, t(3, .6), { c: 'green', b: 1 }); p.text('same time: which is first?', 330, 600, 48, t(4, .8), { c: 'red', b: 1 }); p.card(480, 700, 760, 96, 'ORDER BY time DESC, load_id DESC', t(4, .9, .9), { fs: 46 });
        },
        (p, t) => {
          const K = ['10-31', '10-31', '10-31', '11-01', '11-01']; p.table(60, 150, [170, 110, 240], ['11-01', '11-02', '11-03', '11-05', '11-06'].map((d, i) => [d, String(i + 1), K[i]]), t(0, .7), { h: ['login day', 'no.', 'day - no.'], fs: 46, rh: 76, c: (i, j) => j === 1 ? (t(1, .1, i * .15) ? 'orange' : 'paper') : j === 2 ? (t(2, .1, i * .15) ? 0 : 'paper') : 0, b: (i, j) => j > 0, bg: (i, j) => j === 2 && [i < 3 ? 'green' : 'blue', t(3, .5, i > 2 ? .4 : 0)] });
          p.text('3 days', 760, 300, 84, t(4, .6), { b: 1, c: 'green' }); p.text('2 days', 760, 530, 84, t(4, .6, .7), { b: 1, c: 'blue' }); p.text('no login on 11-04', 760, 410, 40, t(3, .6, .6), { c: 'dim' }); p.text('same answer = same streak', 480, 700, 60, t(3, .9, .4), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(50, 170, [160, 190, 170, 170], [['19:00', '', '1', '1'], ['19:10', '10 min', '0', '1'], ['19:55', '45 min', '1', '2'], ['20:05', '10 min', '0', '2']], t(0, .6), { h: ['tap', 'gap', 'new?', 'visit'], fs: 46, rh: 82, c: (i, j) => j === 1 ? (t(1, .1, i * .15) ? (i === 2 && t(2) ? 'red' : 0) : 'paper') : j === 2 ? (t(3, .1, i * .12) ? 'orange' : 'paper') : j === 3 ? (t(4, .1, i * .25) ? 'green' : 'paper') : 0, b: (i, j) => j > 1, bg: (i, j) => j === 1 && i === 2 ? ['red', t(2, .5)] : j === 3 && [i < 2 ? 'green' : 'blue', t(4, .5, i * .25)] });
          p.say(['more than', '30 min'], 865, 370, 42, t(2, .7, .3), { c: 'red', b: 1 }); p.text('visit 1', 865, 285, 48, t(4, .5, .6), { c: 'green', b: 1 }); p.text('visit 2', 865, 510, 48, t(4, .5, 1.1), { c: 'blue', b: 1 }); p.text('add up the ones', 500, 690, 64, t(4, .8, .3), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(60, 170, [220, 190, 190, 210], [['October', '1,000', '420', '310'], ['November', '1,200', '540', '']], t(1, .8), { h: ['first order', 'new', 'month 1', 'month 2'], fs: 46, rh: 90, bg: (i, j) => i === 0 && (j === 1 ? ['blue', t(2, .5)] : j === 2 && ['green', t(3, .5)]) });
          p.text('420', 260, 540, 80, t(3, .6, .2), { b: 1, c: 'green' }); p.line([[170, 590], [350, 588]], t(4, .3, -.4), { lw: 7 }); p.text('1,000', 260, 640, 80, t(4, .5, -.3), { b: 1, c: 'blue' }); p.text('=', 420, 590, 80, t(4, .3, -.1), { b: 1 }); p.text('42%', 600, 590, 140, t(4, .7), { b: 1, c: 'green' }); p.text('came back', 872, 600, 50, t(4, .6, .5), { hi: 1, b: 1 });
        },
        (p, t) => {
          p.table(50, 150, [140, 160], [['Sara', '050'], ['Omar', ''], ['Lina', '055'], ['Huda', ''], ['Ali', '053']], t(0, .8), { h: ['name', 'phone'], fs: 42, rh: 60, bg: (i, j) => j && (i === 1 || i === 3) && ['gold', t(2, .5)] }); p.text('COUNT(*)', 540, 210, 50, t(1, .6), { b: 1 }); p.text('5', 820, 210, 72, t(1, .4, .4), { b: 1, c: 'green' }); p.text('COUNT(phone)', 540, 310, 50, t(2, .6), { b: 1 }); p.text('3', 820, 310, 72, t(2, .4, .5), { b: 1, c: 'gold' }); 
          p.text('7 / 2', 540, 420, 58, t(3, .5, -.6), { b: 1 }); p.text('3', 820, 420, 72, t(3, .4), { b: 1, c: 'red' }); p.text('not 3.5', 900, 480, 40, t(3, .5, .4), { c: 'red' }); p.card(330, 620, 560, 100, 'total / NULLIF(orders, 0)', t(4, .9), { fs: 48 }); p.arrow(620, 620, 690, 620, t(4, .3, .9)); p.text('empty,', 810, 595, 50, t(4, .5, 1.1), { b: 1, c: 'green' }); p.text('no error', 810, 650, 50, t(4, .5, 1.5), { b: 1, c: 'green' });
        },
        (p, t) => {
          p.sara(120, 240, .95, t(0, .9), 'glad'); p.bubble(620, 220, 620, 130, 215, 235, t(1, .9), ['"This is top 3 in a group."'], { fs: 48 }); 
          [['ties?', 'empty values?'], ['one row, by hand']].forEach((L, i) => L.forEach((s, k) => p.card(i ? 570 : 370 + k * 370, i ? 590 : 430, i ? 440 : 320, 100, s, t(i + 2, .6, k * .4), { c: i ? 'green' : 'orange', fill: i ? 'green' : 'orange', fs: 50 }))); p.text('ask', 130, 430, 56, t(2, .4, -.3), { b: 1, c: 'orange' }); p.text('check', 130, 590, 56, t(3, .4, -.3), { b: 1, c: 'green' }); p.tick(840, 585, 34, t(3, .5, .6)); p.text('then say done', 500, 726, 54, t(3, .7, 1), { b: 1, hi: 1 });
        }
      ],
      tryIt(p, n, u) {
        const keep = [3, 4, 5][n]; p.table(140, 180, [340, 170, 200], TOP.map(r => [r[0], r[1], r[2 + n]]), u, { h: ['Riyadh', 'sales', 'number'], fs: 46, rh: 72, c: (i, j) => i >= keep ? 'dim' : j === 2 ? 'orange' : 0, b: (i, j) => j === 2, bg: i => i < keep && ['green', u] }); p.text('3 or less keeps ' + keep + ' rows', 500, 700, 64, u, { b: 1, c: 'green' });
      }
    };
  })(),

  'join-algorithms': (() => {
    const OS = [['101', 'r7'], ['102', 'r2'], ['103', 'r7']];
    // three little pictures, one per method
    const mini = (p, k, x, y, u) => { if (k === 0) { p.arrow(x - 60, y - 10, x + 60, y - 10, u, { c: 'orange' }); p.arrow(x + 60, y + 20, x - 60, y + 20, u, { c: 'orange' }); } if (k === 1) [0, 1, 2].forEach(i => p.box(x - 70 + i * 70, y, 56, 56, u, { c: 'blue', fill: i === 1 ? 'blue' : 0 })); if (k === 2) { p.arrow(x - 40, y - 34, x - 40, y + 34, u, { c: 'green' }); p.arrow(x + 40, y - 34, x + 40, y + 34, u, { c: 'green' }); } };
    const plan = (p, u, L) => L.forEach(([s, d, c], i) => p.card(120 + d * 60 + 240, 190 + i * 110, 480, 84, s, u(i), { c: c || 'ink', fs: 46, fill: c && c !== 'dim' ? c : 0 }));
    return {
      steps: [
        (p, t) => {
          p.card(260, 200, 420, 130, ['orders JOIN restaurants'], t(1, .8), { fs: 44 }); p.text('what you want', 260, 310, 46, t(1, .7, .4), { c: 'dim' }); p.arrow(480, 200, 580, 200, t(2, .4, -.2)); p.card(750, 200, 300, 130, 'planner', t(2, .6), { c: 'purple', fill: 'purple', fs: 62 }); p.text('how to do it', 750, 310, 46, t(2, .7, .4), { c: 'purple' });
          ['nested loop', 'hash join', 'merge join'].forEach((s, i) => { const x = 180 + i * 320, c = ['orange', 'blue', 'green'][i]; [...Array([4, 1, 2][i])].forEach((_, k) => p.icon('coin', x - ([4, 1, 2][i] - 1) * 30 + k * 60, 430, .6, t(3, .5, i * .3 + k * .08))); p.card(x, 550, 290, 96, s, t(4, .5, i * .3), { c, fs: 50, fill: c }); mini(p, i, x, 660, t(4, .5, .3 + i * .3)); }); p.oval(500, 430, 70, 50, t(3, .5, 1.3), { c: 'green' });
        },
        (p, t) => {
          p.table(60, 160, [130, 110], OS, t(1, .7), { h: ['order', 'rest.'], fs: 44, rh: 80, bg: i => ['orange', t(1, .4, i * .4)] }); p.table(620, 160, [100, 260], [['r2', 'Burger Lab'], ['r5', 'Mandi Place'], ['r7', 'Shawarma']], t(2, .7, -.4), { h: ['id', 'restaurant'], fs: 44, rh: 80, lc: 'blue' }); [[0, 2], [1, 0], [2, 2]].forEach(([a, b], i) => p.arrow(306, 280 + a * 80, 612, 280 + b * 80, t(2, .5, i * .4), { c: 'orange' }));
          p.text('3 orders: 3 lookups', 270, 580, 50, t(3, .7), { c: 'green', b: 1 }); p.tick(530, 575, 24, t(3, .4, .6)); p.text('10,000,000 orders: 10,000,000 lookups', 500, 670, 50, t(4, .9), { c: 'red', b: 1 }); p.text('nested loop', 780, 580, 56, t(4, .6, 1.2), { b: 1, hi: 1 });
        },
        (p, t, T) => {
          p.text('in memory: 2,000 restaurants', 700, 150, 42, t(1, .8), { c: 'blue', b: 1 }); ['1', '2', '3', '4'].forEach((s, i) => { const x = 490 + i * 140; p.box(x, 260, 126, 150, t(1, .5, i * .15), { c: 'blue', fill: 'blue' }); p.text(s, x, 215, 44, t(1, .3, .2 + i * .15), { b: 1, c: 'blue' }); p.text(['r4', 'r2', 'r7', 'r9'][i], x, 285, 46, t(1, .4, .5 + i * .15)); });
          p.text('10,000,000 orders', 192, 470, 40, t(2, .7), { c: 'orange', b: 1 }); [['101, r7', 0], ['102, r2', 1], ['103, r7', 2]].forEach(([s, i]) => p.card(490 + i * 185, 470, 170, 70, s, t(2, .4, .3 + i * .25), { c: 'orange', fs: 40 })); [[490, 770], [675, 630], [860, 770]].forEach(([a, b], i) => p.arrow(a, 430, b, 345, t(3, .4, i * .3), { c: 'orange' }));
          p.text('hash join', 270, 620, 78, t(4, .7), { b: 1, hi: 1 }); p.text('r7 = r7', 700, 605, 58, t(4, .5, 1), { b: 1, c: 'green' }); p.text('only works with =', 700, 680, 46, t(4, .7, 1.3), { c: 'dim' });
        },
        (p, t) => {
          const A = ['1', '1', '3'], B = ['1', '2', '3'], a = t(2) <= 0 ? 0 : t(3, .1) <= 0 ? t(2, .1, .8) : t(3, .1, .9) > 0 ? 2 : 1 + t(3, .4), b = t(3) <= 0 ? 0 : t(3, .1, 1.5) > 0 ? 2 : t(3, .4, .2);
          p.text('orders', 330, 150, 50, t(1, .5), { b: 1, c: 'orange' }); p.text('restaurants', 670, 150, 50, t(1, .5, .2), { b: 1, c: 'blue' }); A.forEach((s, i) => { p.card(330, 230 + i * 105, 200, 84, s, t(1, .4, i * .12), { c: 'orange', fs: 54 }); p.card(670, 230 + i * 105, 200, 84, B[i], t(1, .4, .2 + i * .12), { c: 'blue', fs: 54, fill: 0 }); }); 
          p.arrow(130, 230 + a * 105, 215, 230 + a * 105, t(1, .5, .7), { c: 'red', lw: 10 }); p.arrow(870, 230 + b * 105, 785, 230 + b * 105, t(1, .5, .7), { c: 'red', lw: 10 }); [[0, 0], [1, 0], [2, 2]].forEach(([x, y], i) => p.line([[435, 230 + x * 105], [565, 230 + y * 105]], i < 2 ? t(2, .4, i * .7) : t(3, .4, 2), { c: 'green', lw: 9 }));
          p.text('no match: move on', 760, 550, 42, t(3, .6, .3), { c: 'dim' }); p.text('1, 1, 3: sorted', 270, 550, 42, t(1, .6, 1.1), { c: 'dim' }); p.text('merge join', 500, 690, 80, t(4, .7), { b: 1, hi: 1 });
        },
        (p, t) => {
          [['tiny + an index', 'nested loop', 'orange'], ['both big, unsorted', 'hash join', 'blue'], ['both already sorted', 'merge join', 'green'], ['BETWEEN', 'nested loop', 'orange']].forEach(([a, b, c], i) => { const y = 200 + i * 145; p.text(a, 45, y, 47, t(i + 1, .6, i === 0 ? .8 : i === 3 ? 0 : .6), { a: 'l' }); p.arrow(495, y, 562, y, t(i + 1, .3, .4)); p.card(730, y, 320, 100, b, t(i + 1, .5), { c, fill: c, fs: 54 }); });
        },
        (p, t) => {
          p.text('EXPLAIN', 840, 190, 60, t(0, .6), { b: 1, c: 'purple' }); plan(p, i => [t(3, .5), t(0, .6, .6), t(2, .5), t(1, .5, .5)][i], [['Hash Join', 0, 'green'], ['Scan orders', 1], ['Hash', 1, 'blue'], ['Scan restaurants', 2]]); ['4', '3', '2', '1'].forEach((s, i) => p.text(s, [640, 700, 700, 760][i], 190 + i * 110, 60, [t(3, .3, .2), t(2, .3, .8), t(2, .3, .1), t(1, .3, .8)][i], { b: 1, c: 'orange' })); 
          p.arrow(60, 540, 60, 180, t(1, .6), { c: 'orange', lw: 9 }); p.text('+ ANALYZE', 160, 660, 56, t(4, .5), { b: 1, c: 'purple' }); p.text('guessed 48,000', 480, 660, 48, t(4, .6, .6)); p.text('got 47,912', 800, 660, 48, t(4, .6, 1.1), { b: 1, c: 'green' }); p.text('close: a good plan', 640, 740, 46, t(4, .6, 1.8), { hi: 1 });
        },
        (p, t) => {
          p.card(500, 170, 380, 100, 'nested loop', t(1, .6, .4), { c: 'orange', fill: 'orange', fs: 58 }); p.text('guessed', 230, 290, 46, t(1, .5), { c: 'dim' }); p.text('50', 230, 380, 110, t(1, .5, .2), { b: 1, c: 'blue' }); p.arrow(380, 380, 540, 380, t(2, .4, -.3), { c: 'red' }); p.text('got', 740, 290, 46, t(2, .4), { c: 'dim' }); p.text('48,000', 740, 380, 120, t(2, .6), { b: 1, c: 'red' });
          p.text('48,000 lookups', 500, 520, 66, t(3, .7), { b: 1, c: 'red' }); p.text('fix the guess first:', 280, 660, 48, t(4, .7)); p.card(710, 660, 400, 100, 'ANALYZE orders', t(4, .7, .8), { c: 'green', fill: 'green', fs: 50 });
        },
        (p, t) => {
          p.box(240, 280, 340, 260, t(0, .7), { c: 'blue' }); p.text('memory', 240, 440, 48, t(0, .5, .4), { c: 'blue', b: 1 }); p.box(260, 270, 400, 200, t(0, .7, .8), { c: 'red', fill: 'red', solid: false }); p.text('hash table', 250, 270, 56, t(0, .5, 1.2), { b: 1, c: 'red' });
          p.arrow(480, 270, 570, 270, t(1, .4), { c: 'red' }); for (let i = 0; i < 8; i++) p.card(630 + (i % 4) * 95, 230 + (i > 3) * 90, 80, 74, String(i + 1), t(1, .3, .2 + i * .1), { c: 'orange', fill: 'orange', fs: 44 }); p.text('8 batches, on disk: slow', 740, 400, 44, t(2, .7), { b: 1, c: 'red' }); p.text('a big sort can spill too', 500, 540, 46, t(3, .7), { c: 'dim' });
          p.card(260, 670, 380, 100, 'more memory', t(4, .6, -.9), { c: 'green', fs: 50 }); p.text('or', 500, 670, 46, t(4, .3, -.2)); p.card(740, 670, 380, 100, 'fewer rows', t(4, .6), { c: 'green', fill: 'green', fs: 50 });
        },
        (p, t) => {
          [['small table: copy it', 'broadcast hash join', 'blue'], ['two big: shuffle, sort', 'sort-merge join', 'green'], ['a range: loop', 'nested loop join', 'orange']].forEach(([a, b, c], i) => { const y = 200 + i * 175; mini(p, [1, 2, 0][i], 120, y, t(i + 1, .5)); p.text(a, 412, y, 40, t(i + 1, .7, .2)); p.card(790, y, 340, 100, b, t(i + 1, .5, .6), { c, fill: c, fs: 42 }); }); p.text('Spark: same three ideas, many machines', 500, 710, 52, t(0, 1, .5), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(60, 160, [330, 190, 190], [['Scan restaurants', '2,000', '2,000'], ['Scan orders', '50', '48,000'], ['Scan drivers', '300', '310']], t(1, .9), { h: ['EXPLAIN ANALYZE', 'guess', 'real'], fs: 46, rh: 92, bg: i => i === 1 && ['red', t(2, .5)] }); p.oval(580, 390, 200, 52, t(2, .7, .3)); p.text('the widest gap', 450, 590, 52, t(2, .7, .6), { c: 'red', b: 1 }); p.arrow(800, 560, 780, 440, t(3, .4, -.2), { c: 'green', lw: 9 }); p.text('start here', 810, 610, 66, t(3, .6), { b: 1, hi: 1 });
        }
      ],
      tryIt(p, n, u) {
        const [a, b, m, w, c, k] = [['3 orders', 'restaurants, indexed', 'nested loop', '3 quick lookups', 'orange', 0], ['10M orders', 'restaurants, unsorted', 'hash join', 'one pass over each', 'blue', 1], ['orders, sorted', 'restaurants, sorted', 'merge join', 'one pass over each', 'green', 2], ['orders', 'price BETWEEN', 'nested loop', 'every pair is checked', 'red', 0]][n];
        p.card(250, 260, 380, 110, a, u, { fs: 48 }); p.card(750, 260, 380, 110, b, u, { fs: 44 }); p.arrow(300, 325, 420, 410, u); p.arrow(700, 325, 580, 410, u); p.card(500, 480, 460, 130, m, u, { c, fill: c, fs: 72 }); mini(p, k, 850, 480, u); p.text(w, 500, 650, 60, u, { b: 1, c });
      }
    };
  })(),

  'isolation-mvcc': (() => {
    // two sessions side by side: what each one does, in order. L, R: [mark, text, colour] by row
    const two = (p, t, a, b, L, R) => { p.text(a, 260, 150, 48, t(0, .5), { b: 1, c: 'purple' }); p.text(b, 740, 150, 48, t(0, .5, .2), { b: 1, c: 'blue' }); p.line([[500, 130], [498, 200 + Math.max(L.length, R.length) * 92]], t(0, .5, .3), { c: 'dim', lw: 3 }); [L, R].forEach((q, s) => q.forEach((r, i) => r && p.card(s ? 740 : 260, 230 + i * 92, 420, 74, r[1], t(r[0], .6, r[3] || 0), { c: r[2] || (s ? 'blue' : 'purple'), fs: 44, fill: r[2] || 0 }))); };
    return {
      steps: [
        (p, t) => {
          p.sara(130, 260, .95, t(1, .8, -.4)); p.db(500, 270, 230, 220, ['database'], t(1, .8), { c: 'blue', fill: 'blue', fs: 46 }); p.man(870, 260, .95, t(1, .8, -.1)); p.arrow(230, 270, 372, 270, t(1, .4, .4)); p.arrow(770, 270, 628, 270, t(1, .4, .4)); p.text('not finished yet', 300, 420, 44, t(2, .6), { c: 'red', b: 1 }); p.text('can you see it?', 740, 420, 44, t(2, .6, .5), { c: 'red', b: 1 });
          p.line(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1 + i / 14); return [500 + Math.cos(a) * 130, 680 + Math.sin(a) * 130]; }), t(3, .8), { lw: 9 }); const a = Math.PI * (1.15 + .7 * t(3, 1.2, .5)); if (t(3) > .5) p.line([[500, 680], [500 + Math.cos(a) * 100, 680 + Math.sin(a) * 100]], 1, { c: 'red', lw: 9, wob: 0 }); p.text('isolation', 500, 724, 50, t(3, .6), { b: 1, hi: 1 }); p.text('surprises', 220, 660, 48, t(3, .5, .8), { c: 'gold', b: 1 }); p.text('waiting', 780, 660, 48, t(4, .6), { c: 'green', b: 1 });
        },
        (p, t) => {
          two(p, t, 'refund', 'report', [[1, 'balance = 500'], null, [3, 'cancelled', 'red']], [null, [2, 'reads 500', 'gold']]); p.text('never existed', 740, 420, 50, t(3, .7, .8), { c: 'red', b: 1 }); p.text('dirty read', 330, 690, 80, t(4, .7), { b: 1, hi: 1 }); p.text('Postgres: never', 750, 690, 50, t(4, .7, 1.2), { c: 'green', b: 1 });
        },
        (p, t) => {
          two(p, t, 'our report', 'someone else', [[1, 'reads 300'], null, [3, 'reads 100', 'red']], [null, [2, 'takes out 200']]); p.arrow(520, 340, 474, 400, t(3, .4, -.4), { c: 'red' }); p.text('same question, new answer', 500, 580, 50, t(3, .8, .8), { c: 'red', b: 1 }); p.text('non-repeatable read', 500, 700, 74, t(4, .8), { b: 1, hi: 1 });
        },
        (p, t) => {
          two(p, t, 'our report', 'someone else', [[1, 'counts 10 orders'], null, [3, 'counts 11 orders', 'red']], [null, [2, 'adds 1 order']]); for (let i = 0; i < 11; i++) p.card(140 + i * 72, 580, 56, 60, '', i < 10 ? t(1, .3, i * .06) : t(4, .5), { c: i < 10 ? 'dim' : 'red', fill: i < 10 ? 0 : 'red' }); p.text('phantom', 500, 706, 80, t(4, .7, .4), { b: 1, hi: 1 });
        },
        (p, t) => {
          two(p, t, 'top up 1', 'top up 2', [[1, 'reads 300'], [1, 'adds 200', 0, 1], [2, 'writes 500', 'red']], [[1, 'reads 300', 0, .3], [1, 'adds 200', 0, 1.2], [2, 'writes 500', 'red', .3]]); p.text('should be 700', 280, 545, 58, t(3, .6), { b: 1, c: 'green' }); p.text('it is 500', 740, 545, 58, t(3, .6, .6), { b: 1, c: 'red' }); p.card(500, 670, 840, 110, 'SET balance = balance + 200', t(4, 1), { fs: 56, c: 'green', fill: 'green' }); 
        },
        (p, t) => {
          two(p, t, 'dispatcher 1', 'dispatcher 2', [[1, 'sees 2 couriers'], [2, 'sends Ali home']], [[1, 'sees 2 couriers', 0, .3], [2, 'sends Saad home', 0, .4]]); p.text('the rule: at least 1 in Olaya', 500, 456, 46, t(0, .9, .4), { c: 'dim' }); [360, 640].forEach((x, i) => { p.icon('bike', x, 560, 1.2, t(0, .7, .6 + i * .2)); p.cross(x, 560, 46, t(2, .5, .4 + i * .4)); }); p.text('0 left', 850, 560, 60, t(3, .5), { b: 1, c: 'red' }); p.text('write skew', 500, 706, 80, t(4, .7), { b: 1, hi: 1 });
        },
        (p, t) => {
          const R = [['dirty read', 'ok', 'ok', 'ok'], ['non-repeatable', '-', 'ok', 'ok'], ['phantom', '-', 'ok', 'ok'], ['lost update', '-', 'ok', 'ok'], ['write skew', '-', '-', 'ok']]; p.table(40, 150, [280, 210, 210, 210], R.map(r => [r[0], '', '', '']), t(1, .8), { fs: 44, rh: 84, h: ['stops:', 'committed', 'repeatable', 'serializable'], bg: (i, j) => j && (R[i][j] === 'ok' ? ['green', t(j + 1, .4, i * .1)] : ['red', t(j + 1, .4, i * .1)]) });
          R.forEach((r, i) => [1, 2, 3].forEach(j => { const x = 215 + j * 210, y = 276 + i * 84; r[j] === 'ok' ? p.tick(x, y, 20, t(j + 1, .4, i * .1)) : p.cross(x, y, 18, t(j + 1, .4, i * .1)); })); p.text('start here', 425, 700, 48, t(2, .6, .6), { b: 1, hi: 1 }); p.arrow(560, 700, 850, 700, t(4, .6, .6), { c: 'orange' }); p.text('go up when needed', 720, 752, 40, t(4, .6, .8), { c: 'orange' });
        },
        (p, t) => {
          p.text('order 101', 500, 150, 50, t(0, .5), { b: 1 }); p.card(280, 290, 380, 150, ['version 1', 'picked_up'], t(0, .7, .4), { c: t(2) ? 'gold' : 'ink', fill: t(2) ? 'gold' : 0, fs: 52 }); p.card(740, 290, 380, 150, ['version 2', 'delivered'], t(1, .7), { c: 'green', fill: 'green', fs: 52 }); p.arrow(475, 290, 545, 290, t(1, .3, .3)); p.text('kept', 280, 400, 46, t(2, .5), { c: 'gold', b: 1 }); p.text('new', 740, 400, 46, t(1, .4, .6), { c: 'green', b: 1 });
          p.sara(130, 560, .8, t(3, .8, -.4)); p.arrow(210, 520, 250, 435, t(3, .4)); p.text('started 19:30', 340, 590, 42, t(3, .6, .3), { c: 'purple' }); p.man(870, 560, .8, t(3, .7, .9)); p.arrow(790, 520, 750, 435, t(3, .4, 1.3)); p.text('started 19:45', 660, 590, 42, t(3, .6, 1.4), { c: 'blue' }); p.text("readers don't wait for writers", 500, 726, 60, t(4, .9), { b: 1, hi: 1 });
        },
        (p, t, T) => {
          ['#1', '#2', '#3', '#4', '#5'].forEach((s, i) => { p.card(110 + i * 130, 230, 110, 100, s, t(0, .4, i * .15), { c: i === 4 ? 'green' : 'dim', fill: i === 4 ? 'green' : 0, fs: 50 }); if (i < 2) p.strike(65 + i * 130, 230, 155 + i * 130, t(1, .4, .3 + i * .2)); }); p.text('live', 630, 320, 42, t(0, .4, .9), { c: 'green', b: 1 }); p.card(850, 230, 220, 100, 'vacuum', t(1, .6), { c: 'blue', fill: 'blue', fs: 52 }); p.arrow(850, 172, 175, 170, t(1, .6, .2), { c: 'blue', bend: -.06 });
          p.man(130, 460, .8, t(2, .7, -.4), 'wait'); p.clock(330, 440, 46, t(2, .6), T, 'open 6 hours', { fs: 46 }); p.icon('lock', 565, 440, 1.1, t(3, .5)); p.text('must keep them', 790, 440, 46, t(3, .7, .2), { b: 1, c: 'red' });
          p.box(130, 670, 160, 90, t(4, .5, -.4), { c: 'green', fill: 'green' }); p.arrow(235, 670, 320, 670, t(4, .3, -.1), { c: 'red' }); p.box(580, 670, 480, 90, t(4, .8), { c: 'red', fill: 'red' }); p.text('the table: 3 times the size', 580, 672, 40, t(4, .8, .4), { b: 1, c: 'red' });
        },
        (p, t) => {
          two(p, t, 'dispatcher 1', 'dispatcher 2', [[2, 'read: 2 couriers'], [3, 'finishes', 'green']], [[2, 'read: 2 couriers', 0, .3], [4, 'stopped: 40001', 'red']]); p.icon('bot', 500, 460, 1.4, t(1, .8)); p.text('the referee', 500, 560, 46, t(1, .6, .4), { b: 1, c: 'orange' }); p.arrow(440, 420, 420, 365, t(3, .4), { c: 'orange' }); p.arrow(560, 420, 580, 365, t(4, .4), { c: 'red' });
          p.text('tries again', 780, 440, 46, t(4, .6, 1), { b: 1 }); p.text('sees 1 courier', 790, 505, 46, t(4, .6, 2)); p.text('no', 820, 585, 72, t(5, .5), { b: 1, c: 'green' }); p.text('one courier stays in Olaya', 500, 706, 60, t(5, .9, .4), { b: 1, hi: 1 });
        },
        (p, t) => {
          [['most work', 'read committed', 'blue'], ['counters', 'balance = balance + 200', 'orange'], ['a rule over many rows', 'serializable', 'green']].forEach(([a, b, c], i) => { const y = 210 + i * 170; p.text(a, 215, y, 40, t(i + 1, .6, i === 2 ? -1.2 : -.3)); p.arrow(430, y, 500, y, t(i + 1, .3)); p.card(740, y, 460, 110, b, t(i + 1, .6), { c, fill: c, fs: i === 1 ? 44 : 60 }); }); p.text('and code that tries again', 665, 680, 52, t(3, .8, .7), { b: 1, hi: 1 });
        }
      ],
      tryIt(p, n, u) {
        const R = [[['sees 2 couriers', 'sees 2 couriers'], ['sends Ali home', 'sends Saad home'], ['commits', 'commits']], [['sees 2 couriers', 'sees 2 couriers'], ['sends Ali home', 'sends Saad home'], ['commits', 'commits']], [['sees 2 couriers', 'sees 2 couriers'], ['sends Ali home', 'sends Saad home'], ['commits', 'error 40001']]][n], bad = n < 2; p.table(110, 200, [390, 390], R, u, { h: ['dispatcher 1', 'dispatcher 2'], fs: 46, rh: 86, c: (i, j) => i === 2 ? (bad ? 'red' : j ? 'gold' : 'green') : 0 }); p.text(bad ? '0 couriers left' : '1 courier stays', 500, 630, 70, u, { b: 1, c: bad ? 'red' : 'green' }); p.text(['stops only dirty reads', 'stops all but write skew', 'stops them all'][n], 500, 726, 48, u, { c: 'dim' });
      }
    };
  })()
});
