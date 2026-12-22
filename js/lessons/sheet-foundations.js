/* Module 01 drawings, part 1: one per step, on a 1000 by 800 part of the lesson's sheet. How they work: js/sheet.js.
   t(n, seconds, delay) starts when the voice reaches mark {n} of that step in story-foundations.js. */
DE_SHEETS({
  'de-lifecycle': {
    steps: [
      (p, t) => {
        p.sara(130, 330, 1, t(0, 1.4)); p.phone(310, 330, 1, t(0, .8, .9), () => { p.icon('burger', 0, -30, .95, t(0, .8, 1.4)); p.text('Order', 0, 50, 40, t(0, .4, 2), { b: 1, c: 'orange' }); });
        [['db', 'a row', 'in a database', 'blue'], ['pin', 'a GPS trail', 'from the driver', 'red'], ['coin', 'a payment', '64 riyals', 'gold']].forEach(([ic, a, b, c], i) => { const y = 190 + i * 165; p.arrow(400, 330, 520, y, t(i + 1, .5, -.2), { c, bend: (1 - i) * .1 }); p.icon(ic, 590, y, 1.1, t(i + 1, .8, .2)); p.text(a, 670, y - 24, 48, t(i + 1, .6, .4), { a: 'l', b: 1, c }); p.text(b, 670, y + 28, 40, t(i + 1, .6, .7), { a: 'l', c: 'dim' }); });
        p.text('How many drivers tomorrow?', 500, 716, 60, t(4, 1, -.6), { b: 1, hi: 1 });
      },
      (p, t) => {
        p.db(210, 340, 240, 250, ['orders'], t(0, 1), { c: 'blue', fill: 'blue', fs: 52 }); p.text("the app team's", 210, 510, 44, t(1, .8), { c: 'blue', b: 1 }); p.icon('lock', 330, 210, .9, t(1, .6, .5), { c: 'blue' });
        p.table(420, 200, [250], [['order_id'], ['status'], ['amount']], t(0, .9, .6), { fs: 44, rh: 70, c: i => i === 2 && t(2) > 0 ? 'dim' : 0 });
        p.strike(430, 376, 590, t(2, .4)); p.arrow(680, 378, 740, 378, t(2, .3, .3), { c: 'red' }); p.text('total', 830, 378, 56, t(2, .5, .5), { c: 'red', b: 1 }); p.text('renamed tonight', 830, 430, 38, t(2, .6, .8), { c: 'red' });
        p.man(140, 660, .9, t(3, 1, -.8)); p.bubble(590, 650, 600, 170, 260, 640, t(3, 1), ['Who owns this?', 'What will change?'], { fs: 50 });
      },
      (p, t) => {
        [['db', 'orders', 'blue', 'every change', 'CDC'], ['pin', 'GPS', 'red', 'all day long', 'Kafka'], ['coin', 'payments', 'gold', 'once an hour', 'an API call']].forEach(([ic, n, c, how, tool], i) => {
          const y = 200 + i * 170, k = i + 1; p.icon(ic, 100, y - 8, 1.05, t(0, .8, i * .3)); p.text(n, 100, y + 66, 38, t(0, .5, .4 + i * .3), { c, b: 1 }); p.arrow(180, y, 640, y, t(k, .9), { c, dash: i === 1 ? [6, 18] : 0, lw: i === 1 ? 9 : 0 });
          p.text(how, 400, y - 36, 44, t(k, .7, .3), { c, b: 1 }); p.text(tool, 400, y + 38, 40, t(k, .5, .8), { c: 'dim' }); [0, 1, 2].forEach(j => { if (i !== 1 || j) p.send(190, y, 620, y, t(k, 1.2, .8 + j * (i === 2 ? 9 : .5)), '', { c }); }); });
        p.box(790, 370, 270, 440, t(0, 1, .8), { c: 'green', fill: 'green' }); p.say(['our', 'copy'], 790, 345, 60, t(0, .8, 1.5), { c: 'green', b: 1 });
        p.text('How fresh does it need to be?', 500, 716, 56, t(4, 1, -.4), { b: 1, hi: 1 });
      },
      (p, t) => {
        p.icon('cloud', 200, 250, 3, t(1, 1.2, -.3)); p.text('data lake', 200, 258, 54, t(1, .7, .3), { b: 1, c: 'blue' }); p.arrow(350, 270, 440, 270, t(1, .4, .6)); 
        p.table(460, 140, [190, 290], [['order', '88231'], ['amount', '"64.00"'], ['city', '"riyadh "'], ['status', 'delivered']], t(1, 1, .8), { h: ["Noura's", 'order'], fs: 42, rh: 66, bg: (i, j) => j && [['', 0], ['red', t(2)], ['red', t(3)], ['', 0]][i] });
        p.text('text, not a number', 640, 520, 44, t(2, .8, .2), { c: 'red' }); p.text('a space at the end', 640, 576, 44, t(3, .8, .2), { c: 'red' });
        p.icon('file', 130, 660, 1.1, t(4, .7, -.3)); p.arrow(190, 670, 262, 676, t(4, .5), { c: 'green' }); p.text('bug? run it again from here', 625, 680, 56, t(4, 1, .2), { b: 1, c: 'green' });
      },
      (p, t) => {
        p.table(40, 140, [180, 200, 170], [['88231', '"64.00"', 'riyadh_'], ['88232', '"52.00"', 'jeddah'], ['88232', '"52.00"', 'jeddah']], t(0, 1), { h: ['order', 'amount', 'city'], fs: 40, c: i => i === 2 && t(2) ? 'dim' : 0 });
        p.strike(50, 352, 570, t(2, .5)); p.text('copy', 665, 352, 44, t(2, .5, .3), { c: 'red', b: 1 });
        p.arrow(310, 400, 310, 470, t(1, .4), { c: 'orange' });
        p.table(40, 490, [180, 170, 190, 160], [['88231', '64.00', 'Riyadh', 'yes'], ['88232', '52.00', 'Jeddah', 'yes']], t(1, 1, .2), { h: ['order', 'amount', 'city', 'paid?'], fs: 40, lc: 'green', ru: null, c: (i, j) => j === 1 || j === 3 ? 'green' : 0 });
        p.icon('coin', 850, 540, 1.1, t(3, .7)); p.arrow(800, 550, 750, 565, t(3, .4, .4), { c: 'gold' }); p.text('its payment', 872, 620, 42, t(3, .6, .4), { c: 'gold', b: 1 });
        p.say(['it counts =', 'delivered', 'and paid'], 830, 170, 56, t(4, 1.2), { b: 1, hi: 1 });
      },
      (p, t) => {
        p.table(40, 170, [170, 170], [['Riyadh', '61,204'], ['Jeddah', '38,770'], ['Dammam', '14,102']], t(0, 1), { h: ['city', 'orders'], fs: 44, rh: 70, lc: 'gold', bg: i => i === 0 && ['gold', t(1)] }); p.text('one clean table', 210, 510, 46, t(0, .8, .8), { c: 'gold', b: 1 });
        [['bike', 'operations', "tomorrow's drivers"], ['bot', 'a model', 'learns delivery times'], ['bell', 'marketing', 'who stopped buying?']].forEach(([ic, a, b], i) => { const y = 200 + i * 180, k = i + 2; p.arrow(400, 300 + i * 30, 500, y, t(k, .5, -.2), { c: 'green' }); p.icon(ic, 560, y, .95, t(k, .8)); p.text(a, 622, y - 24, 48, t(k, .5, .4), { a: 'l', b: 1, c: 'green' }); p.text(b, 616, y + 28, 38, t(k, .7, .6), { a: 'l' }); });
        p.text('this is where the work pays off', 500, 726, 50, t(4, 1, 1.2), { hi: 1 });
      },
      (p, t) => {
        p.icon('coin', 110, 240, 1.2, t(0, .7)); p.text('payments', 110, 330, 42, t(0, .5, .4), { c: 'gold', b: 1 }); p.text('amount', 330, 200, 50, t(0, .5, .5)); p.strike(255, 202, 405, t(1, .4)); p.text('total_amount', 350, 270, 50, t(1, .8, .3), { c: 'red', b: 1 });
        p.arrow(500, 240, 590, 240, t(2, .4, -.3)); p.card(720, 240, 220, 130, 'our job', t(0, .8, .8), { c: t(2) > 0 ? 'red' : 'ink', fs: 50 }); p.cross(860, 170, 26, t(2, .6)); p.text('no column "amount"', 740, 350, 38, t(2, .8, .3), { c: 'red' });
        p.arrow(720, 390, 560, 470, t(3, .5, -.6)); p.box(400, 590, 420, 250, t(0, .8, 1.2)); p.text('dashboard', 400, 500, 42, t(0, .5, 1.6), { c: 'dim' }); p.icon('chart', 290, 600, 1.2, t(0, .7, 1.8)); p.text('yesterday', 470, 600, 50, t(3, .6), { c: 'red', b: 1 });
        p.sara(840, 600, .9, t(4, 1, -.8), 'glad'); p.text('looks fine!', 840, 745, 44, t(4, .6, .2), { c: 'purple' });
      },
      (p, t, T) => {
        ['sources', 'move', 'store', 'clean', 'use'].forEach((s, i) => { p.card(110 + i * 195, 190, 160, 90, s, t(0, .6, i * .2), { fs: 42 }); if (i) p.arrow(110 + i * 195 - 113, 190, 110 + i * 195 - 84, 190, t(0, .3, .1 + i * .2), { head: 14 }); });
        p.icon('bell', 180, 370, 1.2, t(1, .7)); p.text('No new data for 2 hours!', 270, 370, 52, t(1, .9, .3), { a: 'l', c: 'red', b: 1 });
        p.line([[30, 470], [970, 468]], t(2, .7), { lw: 10, c: 'green' }); p.text('under every stage', 500, 510, 42, t(2, .7, .3), { c: 'green' });
        [['security', 0], ['architecture', 0], ['jobs in order', 3], ['managing data', 4], ['tests and alerts', 4], ['good software', 4]].forEach(([s, k], i) => p.text(s, 180 + (i % 3) * 320, 580 + (i > 2) * 60, 40, t(k || 2, .6, .5 + i * .15), { b: 1 }));
        p.text('the undercurrents', 500, 726, 60, t(4, .9), { b: 1, hi: 1 });
      },
      (p, t) => {
        const X = i => 140 + i * 240; ['sources', 'raw copy', 'clean table', 'decision'].forEach((s, i) => p.card(X(i), 260, 200, 120, s, i === 3 ? t(1, .7, -.3) : t(2, .7, .3 + (2 - i) * .5), { c: i === 3 ? 'green' : 'ink', fs: 42, fill: i === 3 ? 'green' : 0 }));
        p.text('start here', X(3), 370, 48, t(1, .6, .3), { c: 'green', b: 1, hi: 1 }); p.text('"How many drivers?"', X(3) - 60, 160, 40, t(1, .8, .5), { c: 'green' });
        [2, 1, 0].forEach((i, k) => p.arrow(X(i + 1) - 70, 335, X(i) + 70, 335, t(2, .4, .2 + k * .5), { c: 'green', bend: .3 }));
        p.text('starting here instead?', 290, 520, 48, t(3, .7), { c: 'red', b: 1 }); p.arrow(90, 485, 85, 340, t(3, .4, .3), { c: 'red' }); [0, 1, 2, 3].forEach(i => p.icon('file', 100 + i * 120, 620, .95, t(3, .4, .5 + i * .2), { c: 'dim' })); p.text('tables nobody opens', 765, 620, 42, t(3, .8, 1.2), { c: 'dim' });
      }
    ],
    tryIt(p, n, u, T) {
      const [c, how, late, cost] = [['blue', 'one load every night', 'up to a day old', 1], ['green', 'a pull every hour', 'up to an hour old', 2], ['orange', 'every change, all day', 'seconds old', 4]][n];
      p.icon('db', 130, 330, 1.4, u); p.arrow(220, 330, 620, 330, u, { c, dash: n === 2 ? [6, 18] : 0, lw: n === 2 ? 9 : 0 }); for (let i = 0; i < [1, 2, 5][n]; i++) p.send(220, 330, 600, 330, (T * [.25, .35, .5][n] + i / [1, 2, 5][n]) % 1, '', { c }); p.text(how, 420, 260, 46, u, { c, b: 1 });
      p.box(790, 330, 300, 230, u); p.icon('chart', 790, 300, 1.2, u); p.text(late, 790, 405, 40, u, { b: 1, c }); p.text('cost', 150, 610, 50, u, { b: 1 }); for (let i = 0; i < cost; i++) p.icon('coin', 290 + i * 120, 610, 1.1, u);
    }
  },

  'oltp-olap': {
    steps: [
      (p, t, T) => {
        [0, 1, 2].forEach(i => p.phone(110, 220 + i * 210, .72, t(1, .5, i * .2), () => p.text('pay', 0, 0, 60, 1, { c: 'orange', b: 1 }))); p.text('3,000 a minute', 365, 170, 52, t(1, .8, .3), { b: 1, c: 'orange' });
        p.db(560, 420, 250, 270, ['one', 'database'], t(2, 1, -.6), { c: 'blue', fill: 'blue', fs: 48 }); [0, 1, 2].forEach(i => { p.arrow(180, 220 + i * 210, 420, 380 + i * 40, t(2, .5, i * .15), { c: 'orange' }); });
        p.man(880, 300, .95, t(3, .9, -.6), 'ok'); p.text('finance', 880, 450, 44, t(3, .5), { b: 1, c: 'purple' }); p.arrow(790, 380, 700, 410, t(3, .4, .2), { c: 'purple' }); p.say(['How much did', 'we earn?'], 832, 540, 42, t(3, 1, .3), { c: 'purple' });
      },
      (p, t, T) => {
        p.phone(110, 290, 1, t(0, .7), () => p.text('pay', 0, -10, 52, 1, { c: 'orange', b: 1 }));
        p.table(285, 150, [170, 190, 170], [['88231', 'paid', '74.50'], ['88232', 'paid', '52.00'], ['88233', 'new', '118.00']], t(0, 1, .4), { h: ['order', 'status', 'riyals'], fs: 42, rh: 68, ru: i => i < 2 ? t(0, .8, 1) : t(1, .7, .4), bg: i => i === 2 && ['orange', t(1, .5, .5)] });
        p.send(180, 290, 340, 385, t(1, .8, -.3), 'one row'); p.clock(900, 250, 48, t(2, .8, -.2), 0, '3 ms', { c: 'green', fs: 54 });
        p.text('small', 180, 520, 52, t(2, .5, .8), { c: 'green', b: 1 }); p.text('fast', 470, 520, 52, t(2, .5, 1.3), { c: 'green', b: 1 }); p.text('never lost', 770, 520, 52, t(2, .6, 1.9), { c: 'green', b: 1 });
        p.text('OLTP', 500, 634, 100, t(3, .7), { b: 1, hi: 1 }); p.text('online transaction processing', 500, 724, 46, t(3, 1, .7), { c: 'dim' });
      },
      (p, t) => {
        p.text('on disk', 100, 150, 42, t(0, .6), { c: 'dim' }); [['88231', 'C-17', 'paid', '74.50'], ['88232', 'C-04', 'paid', '52.00'], ['88233', 'C-22', 'new', '118.00']].forEach((r, i) => p.table(40, 185 + i * 88, [180, 150, 200, 170], [r], t(1, .7, i * .3), { fs: 42, rh: 70, lc: i === 1 && t(2) ? 'orange' : 'blue', bg: (a, j) => i === 1 && ['orange', t(2, .5)] }));
        p.say(['one whole', 'order'], 870, 200, 42, t(1, .7, .6), { c: 'blue', b: 1 }); p.arrow(850, 380, 755, 312, t(2, .5), { c: 'orange' }); p.say(['read it,', 'or change it'], 860, 420, 44, t(2, .8, .3), { c: 'orange', b: 1 });
        p.card(230, 590, 260, 100, 'order', t(3, .6, -.5), { c: 'green' }); p.card(520, 590, 260, 100, 'payment', t(3, .6, -.2), { c: 'green' }); p.line([[80, 520], [660, 518], [662, 664], [82, 666], [80, 516]], t(3, .8, .2), { c: 'green', lw: 8 }); p.say(['both,', 'or neither'], 830, 570, 52, t(3, .8, .5), { b: 1, c: 'green' });
      },
      (p, t) => {
        p.man(120, 290, 1, t(0, 1.2)); p.text('finance', 120, 446, 42, t(0, .5, 1), { c: 'purple', b: 1 }); p.bubble(570, 230, 640, 170, 230, 280, t(1, 1, -1), ['How much did we earn', 'each month, for 3 years?'], { fs: 48 });
        p.text('50,000,000 orders', 560, 400, 76, t(2, 1), { b: 1, c: 'red' });
        ['id', 'date', 'customer', 'status', 'amount', 'notes'].forEach((s, i) => { const need = i === 1 || i === 4; p.card(100 + i * 160, 590, 150, 200, s, t(2, .5, .4 + i * .12), { fs: 38, c: need && t(3) ? 'green' : 'dim', fill: need && t(3) > 0 ? 'green' : 0 }); if (need) p.tick(100 + i * 160, 720, 20, t(3, .5, i * .15)); });
        p.text('only these two', 550, 752, 44, t(3, .7, .7), { c: 'green', b: 1 });
      },
      (p, t, T) => {
        p.db(500, 330, 260, 270, ['Postgres'], t(0, .8), { c: t(1) > 0 ? 'red' : 'blue', fill: t(1) > 0 ? 'red' : 'blue', fs: 50 }); p.man(860, 230, .85, t(0, 1, .3)); p.arrow(780, 280, 645, 310, t(0, .5, .9), { c: 'purple' });
        p.text('reading 50,000,000 orders', 330, 530, 46, t(1, 1), { c: 'red', b: 1 }); p.text('all 6 columns', 330, 588, 42, t(1, .7, .7), { c: 'red' });
        p.clock(850, 470, 56, t(2, .8), T, '95 seconds', { fs: 54 });
        [0, 1, 2, 3].forEach(i => { const x = 320 - i * 82; p.phone(x, 260 + (i % 2) * 10, .5, t(3, .4, i * .2), () => p.text('...', 0, 0, 90, 1, { c: 'red', b: 1 })); }); p.text('checkouts wait', 180, 400, 46, t(3, .7, .6), { c: 'red', b: 1 });
        p.text('one report, and dinner is late', 500, 720, 54, t(3, 1, 1.8), { hi: 1 });
      },
      (p, t, T) => {
        p.db(190, 330, 240, 250, ['Postgres'], t(0, .8), { c: 'blue', fill: 'blue', fs: 46 }); p.text('takes orders', 190, 500, 44, t(0, .6, .5), { c: 'blue' });
        p.arrow(320, 330, 650, 330, t(2, .8, -.2), { c: 'orange' }); p.text('new orders', 485, 390, 42, t(2, .6, .3), { c: 'orange' }); p.text('every 15 min', 485, 270, 48, t(1, .7), { c: 'orange', b: 1 }); [0, 1, 2].forEach(i => p.send(330, 330, 640, 330, t(2, 1.1, .3 + i * .7), 'rows'));
        p.db(790, 330, 260, 270, ['warehouse'], t(3, .9, -.2), { c: 'green', fill: 'green', fs: 46 }); p.text('answers questions', 790, 510, 44, t(3, .7, .5), { c: 'green' }); p.text('Snowflake, BigQuery', 780, 156, 38, t(3, .8, .8), { c: 'dim' });
        p.text('OLTP', 190, 610, 70, t(4, .5, -.3), { b: 1, c: 'blue' }); p.text('OLAP', 790, 610, 70, t(4, .5), { b: 1, hi: 1 }); p.text('online analytical processing', 700, 700, 42, t(4, 1, .6), { c: 'dim' });
      },
      (p, t) => {
        ['id', 'date', 'customer', 'status', 'amount', 'notes'].forEach((s, i) => { const need = i === 1 || i === 4, y = need ? 320 - 30 * t(2, .5) : 320; p.card(110 + i * 156, y, 146, 270, '', t(1, .5, i * .12), { c: need && t(2) ? 'green' : 'dim', fill: need && t(2) > 0 ? 'green' : 0 }); p.text(s, 110 + i * 156, y - 100, 34, t(1, .4, .2 + i * .12), { b: 1, c: need && t(2) ? 'green' : 0 }); [0, 1, 2, 3].forEach(j => p.line([[70 + i * 156, y - 50 + j * 42], [146 + i * 156, y - 52 + j * 42]], t(1, .3, .4 + i * .12), { lw: 4, c: 'grid' })); });
        [0, 1, 2].forEach(i => p.icon('server', 130 + i * 110, 590, .9, t(2, .5, 1 + i * .2))); p.text('many machines', 240, 672, 40, t(2, .6, 1.6), { c: 'dim' }); p.arrow(420, 590, 500, 590, t(3, .4, -.4));
        p.text('1 second', 690, 570, 88, t(3, .7), { b: 1, c: 'green' }); p.text('it was 95', 690, 640, 44, t(3, .6, .6), { c: 'dim' }); p.text('checkout never feels it', 680, 726, 48, t(4, .9), { hi: 1 });
      },
      (p, t, T) => {
        p.phone(110, 280, .95, t(0, .7), () => p.text('pay', 0, -10, 52, 1, { c: 'orange', b: 1 })); p.db(790, 290, 260, 260, ['warehouse'], t(0, .8, .3), { c: 'green', fill: 'green', fs: 46 }); p.arrow(190, 280, 645, 280, t(1, .7, -.2), { c: 'orange' }); p.send(200, 280, 640, 280, t(1, 1.6, .2), 'one order');
        p.text('half a second', 420, 215, 52, t(2, .7), { c: 'red', b: 1 }); [0, 1, 2, 3, 4, 5].forEach(i => p.card(590 - i * 62, 370, 54, 60, '', t(3, .3, i * .15), { c: 'red', fill: 'red' })); p.text('3,000 a minute pile up', 370, 455, 48, t(3, .9, .3), { c: 'red', b: 1 });
        p.box(260, 640, 340, 150, t(4, .6), { c: 'green', fill: 'green' }); [0, 1, 2].forEach(i => p.line([[115, 605 + i * 36], [405, 603 + i * 36]], t(4, .3, .3 + i * .12), { lw: 4, c: 'green' })); p.arrow(440, 640, 690, 450, t(4, .6, .5), { c: 'green', lw: 9, bend: -.1 }); p.say(['one big load:', 'it likes that'], 790, 620, 50, t(4, 1, .7), { b: 1, c: 'green' });
      },
      (p, t) => {
        p.icon('bike', 110, 220, 1.3, t(0, .9)); [0, 1, 2, 3, 4].forEach(i => p.icon('pin', 230 + i * 82, 210 + (i % 2) * 24, .62, t(1, .4, i * .22))); p.text('only ever added', 815, 220, 48, t(1, .8, .5), { b: 1, c: 'red' });
        ['7 pm', '7:10', '7:20', '7:30', '7:40', 'now'].forEach((s, i) => { const x = 110 + i * 156, hot = i === 5; p.card(x, 460, 140, 170, '', t(3, .5, i * .12 - .2), { c: hot ? 'green' : 'dim', fill: hot ? 'green' : 0 }); p.text(s, x, 580, 42, t(3, .4, .2 + i * .12), { b: hot, c: hot ? 'green' : 'dim' }); [0, 1, 2].forEach(j => p.line([[x - 45, 420 + j * 40], [x + 45, 418 + j * 40]], t(3, .3, .3 + i * .12), { lw: 4, c: hot ? 'green' : 'grid' })); });
        p.text('last 10 minutes?', 800, 334, 50, t(2, .8), { b: 1, c: 'green' }); p.arrow(890, 684, 890, 610, t(3, .4, 1), { c: 'green' }); p.text('opens only this one', 680, 700, 48, t(3, .8, 1.1), { c: 'green', b: 1 }); p.text('TimescaleDB, ClickHouse', 225, 700, 36, t(3, .8, 1.6), { c: 'dim' });
      },
      (p, t) => {
        p.line([[500, 130], [498, 560]], t(0, .6), { c: 'dim', lw: 3 }); [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => p.card(110 + (i % 4) * 95, 200 + (i > 3) * 80, 66, 50, '', t(1, .3, i * .1), { c: 'orange', fill: 'orange' })); p.say(['many tiny', 'writes'], 250, 380, 54, t(1, .8, .3), { b: 1 }); p.text('OLTP: Postgres', 250, 520, 48, t(1, .7, .9), { c: 'orange', b: 1 });
        p.box(750, 240, 380, 170, t(2, .6), { c: 'green', fill: 'green' }); [0, 1, 2].forEach(i => p.line([[580, 200 + i * 40], [920, 198 + i * 40]], t(2, .3, .3 + i * .1), { c: 'green', lw: 4 })); p.say(['a few huge', 'reads'], 750, 380, 54, t(2, .8, .3), { b: 1 }); p.text('OLAP: a warehouse', 750, 520, 48, t(2, .7, .9), { c: 'green', b: 1 });
        p.icon('chart', 170, 680, 1, t(3, .6)); p.cross(170, 680, 50, t(3, .5, .6)); p.say(['no big reports on the', 'database that takes orders'], 600, 660, 48, t(3, 1.2, .2), { c: 'red', b: 1 });
      }
    ],
    tryIt(p, n, u, T) {
      const [a, sec, w, c, x] = [['Postgres', '95 seconds', 660, 'red', 'checkout slows down'], ['a copy of Postgres', 'still slow', 600, 'gold', 'checkout is safe, but it reads whole rows'], ['the warehouse', '1 second', 30, 'green', 'checkout never feels it']][n];
      p.man(110, 330, .95, u); p.arrow(210, 330, 380, 330, u, { c: 'purple' }); p.db(540, 330, 290, 250, n === 1 ? ['a copy', 'of Postgres'] : a, u, { c, fill: c, fs: 44 }); p.text('waiting', 130, 570, 42, u, { c: 'dim' }); p.box(230 + w / 2, 570, w, 56, u, { c, fill: c }); p.text(sec, 830, 330, 56, u, { b: 1, c }); p.text(x, 500, 690, 46, u, { c, b: 1 });
    }
  },

  'row-vs-column': (() => {
    const O = [['1', 'Sara', 'Riyadh', '74', 'no onions'], ['2', 'Omar', 'Jeddah', '52', 'ring bell'], ['3', 'Lina', 'Riyadh', '118', ''], ['4', 'Fahad', 'Dammam', '39', 'gate 3'], ['5', 'Noura', 'Riyadh', '66', 'call me']], C = ['id', 'name', 'city', 'amount', 'notes'], CW = [60, 125, 165, 140, 210];
    // the five columns as five files; open: which are read, u(i): how much of file i is drawn
    const files = (p, y, u, open, o = {}) => C.forEach((c, j) => { const x = 100 + j * 200, on = open.includes(j); p.card(x, y, 176, 300, '', u(j), { c: on ? 'green' : 'dim', fill: on ? 'green' : 0 }); p.text(c, x, y - 118, 42, u(j), { b: 1, c: on ? 'green' : 0 }); if (!o.shut || on) O.forEach((r, i) => p.text(r[j], x, y - 66 + i * 46, 36, u(j) * 1.3 - .3, { c: on || !open.length ? 0 : 'dim' })); });
    return {
      steps: [
        (p, t, T) => {
          p.db(500, 330, 280, 270, ['orders'], t(0, .8), { c: 'blue', fill: 'blue', fs: 56 }); p.phone(100, 320, .9, t(1, .6, -.4), () => p.text('pay', 0, -10, 52, 1, { c: 'orange', b: 1 })); p.arrow(170, 320, 345, 320, t(1, .4), { c: 'orange' }); p.text('one order', 220, 180, 44, t(1, .5, .2), { c: 'orange', b: 1 }); p.text('instant', 110, 480, 52, t(1, .5, .7), { c: 'green', b: 1 });
          p.man(880, 270, .9, t(2, .9, -.5), t(3) ? 'wait' : 'ok'); p.arrow(790, 320, 655, 320, t(2, .4), { c: 'purple' }); p.text("Riyadh's sales", 820, 160, 44, t(2, .6, .3), { c: 'purple', b: 1 }); p.clock(845, 480, 50, t(3, .7), T, '38 seconds', { fs: 52 });
          p.text('the difference is on the disk', 500, 700, 56, t(4, 1, -.2), { hi: 1, b: 1 });
        },
        (p, t) => {
          p.text('row store', 140, 140, 50, t(1, .6), { b: 1, c: 'orange' }); [0, 1].forEach(k => p.table(40, 180 + k * 74, CW, [O[k]], t(1, .7, .2 + k * .9), { fs: 38, rh: 60, lc: 'orange' })); p.text('and so on', 870, 280, 40, t(1, .6, 1.8), { c: 'dim' });
          p.text('column store', 170, 380, 50, t(2, .6), { b: 1, c: 'green' }); C.slice(0, 4).forEach((c, j) => { const w = [150, 210, 230, 160][j], x = [40, 210, 440, 690][j]; p.box(x + w / 2, 595, w, 330, t(2, .6, .3 + j * .6), { c: 'green', fill: 'green' }); p.text(c, x + w / 2, 460, 40, t(2, .4, .4 + j * .6), { b: 1, c: 'green' }); O.forEach((r, i) => p.text(r[j], x + w / 2, 515 + i * 50, 38, t(2, .3, .5 + j * .6 + i * .08))); }); p.text('notes...', 925, 600, 38, t(2, .4, 2.6), { c: 'dim' });
        },
        (p, t) => {
          p.table(130, 150, CW.map(w => w * 1.08), O, t(0, 1), { h: C, fs: 40, rh: 72, bg: (i, j) => (j === 2 || j === 3) ? ['green', t(1, .5, (j - 2) * .5)] : j === 4 && ['red', t(3, .5)], c: (i, j) => (j === 0 || j === 1) && t(1) ? 'dim' : j === 4 && t(2) && !t(3) ? 'dim' : 0 });
          p.text('needed', 500, 634, 50, t(1, .6, .6), { c: 'green', b: 1 }); p.text('the biggest one', 800, 634, 46, t(3, .7), { c: 'red', b: 1 }); p.text('finance: total sales in Riyadh', 480, 720, 50, t(0, 1, .6), { c: 'purple' });
        },
        (p, t, T) => {
          O.forEach((r, i) => p.table(40, 140 + i * 78, CW, [r], t(0, .5, i * .15), { fs: 38, rh: 62, bg: (a, j) => (j === 2 || j === 3) ? ['green', t(1, .4, i * .12)] : ['red', t(2, .4, i * .15)] }));
          p.arrow(735, 230, 850, 230, t(2, .5, .4), { c: 'red' }); p.say(['everything', 'comes in'], 865, 300, 42, t(2, .8, .4), { c: 'red', b: 1 });
          p.text('read', 90, 624, 44, t(3, .5), { c: 'dim' }); p.box(530, 624, 780, 60, t(3, .8), { c: 'red', fill: 'red' }); p.text('100%', 530, 626, 46, t(3, .5, .6), { b: 1, c: 'red' }); p.text('38 seconds', 500, 724, 70, t(4, .8), { b: 1, c: 'red' });
        },
        (p, t) => {
          files(p, 300, j => t(0, .6, j * .12), [2, 3].filter((_, i) => t(i + 1) > 0), { shut: t(3) > 0 }); [0, 1, 4].forEach((j, i) => { p.icon('lock', 100 + j * 200, 320, .8, t(3, .5, i * .2), { c: 'dim' }); });
          p.text('read', 90, 530, 44, t(4, .5, -.4), { c: 'dim' }); p.box(530, 530, 780, 60, t(4, .6, -.4), { c: 'dim' }); p.box(166, 530, 48, 58, t(4, .5), { c: 'green', fill: 'green' }); p.text('about 6%', 330, 532, 48, t(4, .6, .2), { b: 1, c: 'green' });
          p.text('0.7 seconds', 500, 650, 76, t(5, .8), { b: 1, c: 'green' }); p.text('it was 38', 500, 726, 42, t(5, .6, .6), { c: 'dim' });
        },
        (p, t) => {
          const city = O.map(r => r[2]), code = [0, 1, 0, 2, 0]; p.text('city', 150, 150, 48, t(0, .5), { b: 1 }); city.forEach((c, i) => p.card(150, 220 + i * 78, 210, 64, c, t(1, .4, i * .2), { fs: 42, b: 0 }));
          p.arrow(280, 370, 370, 370, t(2, .4)); p.table(400, 230, [80, 190], [['0', 'Riyadh'], ['1', 'Jeddah'], ['2', 'Dammam']], t(2, .8, .1), { fs: 44, rh: 72, lc: 'orange', bg: i => i === 0 && ['orange', t(2, .5, .5)] }); p.text('each name once', 535, 500, 42, t(2, .7, .7), { c: 'orange', b: 1 });
          p.arrow(690, 370, 780, 370, t(3, .4)); code.forEach((c, i) => p.card(860, 220 + i * 78, 90, 64, String(c), t(3, .3, .2 + i * .15), { fs: 46, c: 'green', fill: 'green' }));
          p.icon('file', 270, 680, 1.5, t(4, .6, -.3)); p.arrow(370, 680, 480, 680, t(4, .3)); p.icon('file', 550, 690, .7, t(4, .5, .2), { c: 'green' }); p.text('much smaller', 760, 690, 52, t(4, .7, .4), { c: 'green', b: 1 });
        },
        (p, t) => {
          p.line([[80, 124], [560, 120], [560, 760], [80, 762], [78, 118]], t(0, 1), { lw: 8 }); p.text('orders.parquet', 320, 156, 42, t(0, .8, .4), { c: 'dim' });
          [0, 1, 2].forEach(i => { const y = 256 + i * 150; p.box(320, y, 430, 130, t(1, .5, i * .25), { c: 'blue', fill: 'blue' }); [0, 1, 2, 3].forEach(j => { const x = 164 + j * 104; p.box(x, y, 88, 104, t(2, .3, i * .15 + j * .1), { c: 'orange', fill: 'orange' }); if (!i) p.text(['id', 'name', 'city', 'total'][j], x, y, 34, t(2, .3, .2 + j * .1), { b: 1, c: 'orange' }); }); });
          p.box(320, 694, 430, 100, t(3, .6), { c: 'green', fill: 'green' }); p.text('footer', 320, 696, 52, t(3, .5, .2), { b: 1, c: 'green' });
          p.text('row group', 640, 256, 50, t(1, .6, .3), { a: 'l', c: 'blue', b: 1 }); p.arrow(630, 256, 556, 256, t(1, .4, .5), { c: 'blue' }); p.text('column by column', 630, 410, 42, t(2, .7, .3), { a: 'l', c: 'orange', b: 1 }); p.arrow(620, 410, 556, 410, t(2, .4, .6), { c: 'orange' });
          p.text('says where', 780, 570, 44, t(3, .7, .3), { c: 'green' }); p.text('everything is', 780, 618, 44, t(3, .7, .6), { c: 'green' }); p.arrow(635, 700, 556, 696, t(4, .4), { c: 'green', lw: 9 }); p.text('read this first', 655, 700, 46, t(4, .7, .2), { a: 'l', b: 1, hi: 1 });
        },
        (p, t) => {
          p.text('amount > 1000 ?', 500, 160, 66, t(2, .8), { b: 1, c: 'purple' });
          [['1', '12', '300'], ['2', '8', '600'], ['3', '25', '4,200']].forEach(([g, a, b], i) => { const y = 290 + i * 150, no = i < 2, d = i * .5; p.box(240, y, 380, 124, t(0, .6, i * .2), { c: no && t(4) ? 'dim' : 'blue', fill: no && t(4) > 0 ? 0 : 'blue' }); p.text('group ' + g, 240, y - 22, 48, t(0, .5, .3 + i * .2), { b: 1, c: no && t(4) ? 'dim' : 0 }); p.text('1 million orders', 240, y + 28, 36, t(0, .5, .4 + i * .2), { c: 'dim' });
            p.text(a + ' to ' + b, 590, y, 52, t(1, .6, d * .4), { b: 1, c: no && t(3) ? 'red' : 0 }); if (no) { p.oval(640, y, 60, 40, t(3, .5, i * 1.5)); p.text('skip', 860, y, 56, t(4, .4, i * .3), { c: 'red', b: 1 }); } else p.text('read', 860, y, 56, t(4, .5, .8), { c: 'green', b: 1 }); });
          p.text('smallest and largest, from the footer', 500, 720, 44, t(1, 1, .4), { c: 'dim' });
        },
        (p, t) => {
          p.text('6  Huda  Jeddah  45  extra sauce', 500, 160, 48, t(1, 1), { b: 1, c: 'orange' });
          p.text('row store', 150, 260, 48, t(2, .5, -.5), { b: 1 }); p.table(40, 300, CW, [O[4], ['6', 'Huda', 'Jeddah', '45', 'extra sauce']], t(2, .6, -.5), { fs: 38, ru: i => i ? t(2, .6, .3) : 1, bg: i => i && ['green', t(2, .5, .4)] }); p.text('1 place', 860, 360, 56, t(2, .5, .8), { c: 'green', b: 1 });
          p.text('column store', 170, 480, 48, t(3, .5, -.4), { b: 1 }); C.forEach((c, j) => { const x = 110 + j * 150; p.card(x, 580, 130, 120, '', t(3, .4, -.2 + j * .1), { c: 'red', fill: t(3, .1, .3 + j * .25) ? 'red' : 0 }); p.text(c, x, 550, 38, t(3, .3, j * .1), { b: 1 }); p.text(['6', 'Huda', 'Jeddah', '45', 'extra'][j], x, 604, 36, t(3, .3, .4 + j * .25), { c: 'red' }); }); p.text('5 files', 880, 580, 56, t(3, .5, 1.4), { c: 'red', b: 1 });
          p.text('so load it in big batches', 500, 726, 54, t(4, .9), { b: 1, hi: 1 });
        },
        (p, t, T) => {
          p.db(200, 340, 260, 260, ['row store'], t(1, .8), { c: 'orange', fill: 'orange', fs: 48 }); p.text('Postgres', 200, 510, 46, t(1, .5, .5), { c: 'orange' }); p.phone(100, 660, .6, t(1, .5, .6)); p.text('the app: one order', 340, 650, 42, t(1, .7, .8)); 
          p.arrow(345, 340, 645, 340, t(2, .7)); p.text('a pipeline', 495, 280, 46, t(2, .6, .2), { b: 1 }); [0, 1, 2].forEach(i => p.send(350, 340, 640, 340, t(2, 1, .4 + i * .5), 'rows'));
          p.db(790, 340, 260, 260, ['column', 'store'], t(3, .8, -.2), { c: 'green', fill: 'green', fs: 48 }); p.text('BigQuery, Snowflake', 780, 510, 40, t(3, .7, .3), { c: 'green' }); p.icon('chart', 640, 650, .9, t(3, .6, .8)); p.text('finance: millions', 830, 650, 42, t(3, .7, 1));
        },
        (p, t) => {
          p.text('Who reads this table?', 500, 170, 72, t(1, .9), { b: 1, c: 'purple' }); p.arrow(400, 220, 260, 290, t(2, .4, -.5)); p.arrow(600, 220, 740, 290, t(3, .4, -1.2));
          p.text('one order at a time', 250, 330, 44, t(2, .7, -.6)); p.card(250, 440, 300, 130, 'rows', t(2, .6), { c: 'orange', fill: 'orange', fs: 76 }); p.text('a few columns of all', 740, 330, 44, t(3, .7, -1)); p.card(740, 440, 340, 130, 'columns', t(3, .6), { c: 'green', fill: 'green', fs: 76 }); p.text('sorted by what we filter on', 730, 550, 40, t(3, .9, .6), { c: 'green' });
          p.text('SELECT *', 360, 690, 70, t(4, .6, -.2), { b: 1 }); p.strike(220, 690, 500, t(4, .5, .3), { lw: 10 }); p.text('opens every file', 760, 690, 48, t(4, .7, .5), { c: 'red' });
        }
      ],
      tryIt(p, n, u) {
        const [open, pct, w] = [[[2, 3], 'about 6%', 48], [[0, 1, 2, 3], 'about 20%', 156], [[0, 1, 2, 3, 4], '100%', 780]][n], c = ['green', 'gold', 'red'][n]; files(p, 380, () => u, open, { shut: 1 }); p.text('read', 90, 640, 44, u, { c: 'dim' }); p.box(530, 640, 780, 60, u, { c: 'dim' }); p.box(142 + w / 2, 640, w, 58, u, { c, fill: c }); p.text(pct, 530, 730, 56, u, { b: 1, c });
      }
    };
  })(),

  'normalization': (() => {
    const FW = [120, 150, 220, 400], F = (a, b = a, c = a) => [['101', 'Sara', a, '2 shawarma, 1 pepsi'], ['102', 'Sara', b, '1 burger'], ['103', 'Omar', '055 900 1100', '1 kabsa'], ['104', 'Sara', c, '3 falafel']], OLD = '050 111 2233', NEW = '053 777 4455', FH = ['order', 'name', 'phone', 'items'];
    const cust = (p, x, y, u, phone, o) => p.table(x, y, [100, 130, 230], [['C-1', 'Sara', phone], ['C-2', 'Omar', '055 900 1100']], u, { h: ['id', 'name', 'phone'], fs: 38, lc: 'green', ...o });
    return {
      steps: [
        (p, t) => {
          p.table(50, 160, FW, F(OLD), t(0, 1.2), { h: FH, fs: 38, rh: 72, bg: (i, j) => j === 2 && i !== 2 ? ['red', t(1, .5, i * .2)] : i === 0 && j === 3 && ['gold', t(3, .5)] });
          p.text('the same phone, 3 times', 275, 590, 46, t(2, .8), { c: 'red', b: 1 }); p.text('2 items in 1 box', 780, 590, 44, t(3, .7, .2), { c: 'gold', b: 1 }); p.text('what could go wrong?', 500, 710, 52, t(3, .9, 1), { hi: 1 });
        },
        (p, t, T) => {
          const a = t(1, .1) ? NEW : OLD, b = t(1, .1, .5) ? NEW : OLD; p.table(50, 140, FW, F(a, b, OLD), t(0, .7), { h: FH, fs: 38, rh: 66, bg: (i, j) => j === 2 && (i < 2 ? ['green', t(1, .5, i * .5)] : i === 3 && ['red', t(2, .5)]) }); p.text('missed', 840, 440, 43, t(2, .5, .2), { c: 'red', b: 1 });
          p.icon('bike', 120, 600, 1.4, t(3, .8, -.4)); p.phone(290, 590, .75, t(3, .5), () => p.text('?', 0, 0, 100, 1, { c: 'red', b: 1 })); p.text(OLD, 490, 560, 46, t(3, .7, .2), { c: 'red', b: 1 }); p.text('nobody answers', 490, 616, 42, t(3, .7, .6)); p.icon('burger', 770, 580, 1.2, t(3, .7, 1)); p.text('cold', 880, 590, 50, t(3, .5, 1.6), { c: 'blue', b: 1 });
          p.text('update anomaly', 500, 726, 64, t(4, .8), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.sara(110, 230, .85, t(0, 1)); p.text('Huda', 110, 368, 44, t(0, .5, .8), { b: 1, c: 'purple' }); p.table(260, 200, [150, 160, 200, 170], [['?', 'Huda', '057 ...', '?']], t(0, .8, .6), { h: ['order', 'name', 'phone', 'items'], fs: 40, rh: 64, bg: (i, j) => (j === 0 || j === 3) && ['red', t(1, .5)] }); p.text('no order, no row', 600, 380, 50, t(1, .7), { c: 'red', b: 1 });
          p.line([[40, 440], [960, 438]], t(2, .4, -.4), { c: 'dim', lw: 3 }); p.man(110, 580, .85, t(2, .8, -.8)); p.text('Omar', 110, 718, 44, t(2, .5, -.2), { b: 1 }); p.table(260, 500, [150, 160, 240, 150], [['103', 'Omar', '055 900 1100', '1 kabsa']], t(2, .7, -.6), { fs: 40, rh: 74 }); p.strike(260, 538, 960, t(2, .5, .2), { lw: 9 });
          p.text('his phone is gone too', 620, 640, 50, t(3, .8), { c: 'red', b: 1 }); p.text('insert and delete anomalies', 610, 726, 46, t(3, .9, .8), { hi: 1, b: 1 });
        },
        (p, t) => {
          p.table(60, 160, [150, 400], [['101', '2 shawarma, 1 pepsi']], t(0, .8), { h: ['order', 'items'], fs: 42, rh: 70, bg: (i, j) => j && ['red', t(1, .5)] }); p.text('two values in one box', 330, 350, 46, t(1, .8, .2), { c: 'red', b: 1 }); p.cross(700, 240, 34, t(1, .5, .6));
          p.arrow(300, 400, 300, 470, t(2, .4), { c: 'green' }); p.table(60, 490, [150, 230, 110], [['101', 'shawarma', '2'], ['101', 'pepsi', '1'], ['102', 'burger', '1']], t(2, 1, .2), { h: ['order', 'item', 'how many'].map((s, i) => i === 2 ? 'qty' : s), fs: 42, rh: 64, lc: 'green', ru: i => t(2, .4, .7 + i * .3) });
          p.text('order_items', 700, 520, 48, t(2, .7, .3), { c: 'green', b: 1 }); p.say(['first', 'normal form'], 750, 640, 60, t(3, .9), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(50, 150, [130, 110, 100, 220, 130], [['101', '7', '2', 'shawarma', '18'], ['101', '3', '1', 'pepsi', '4'], ['102', '9', '1', 'burger', '24']], t(0, .9), { h: ['order', 'item', 'qty', 'name', 'price'], fs: 40, rh: 64, bg: (i, j) => j < 2 ? ['blue', t(1, .5, j * .5)] : j > 2 && ['red', t(2, .5)], c: (i, j) => j > 2 && t(3) ? 'dim' : 0 });
          p.text('the key', 170, 445, 46, t(1, .6, .6), { c: 'blue', b: 1 }); p.text('depends only on the item', 560, 445, 44, t(2, .8, .2), { c: 'red', b: 1 }); p.arrow(560, 480, 470, 540, t(3, .4), { c: 'green' });
          p.table(60, 545, [110, 220, 130], [['7', 'shawarma', '18'], ['3', 'pepsi', '4']], t(3, .8, .2), { h: ['item', 'name', 'price'], fs: 40, rh: 62, lc: 'green', bg: i => i === 0 && ['green', t(3, .5, 1.2)] }); p.text('menu', 610, 575, 50, t(3, .5, .4), { c: 'green', b: 1 }); p.say(['second', 'normal form'], 780, 645, 56, t(4, .9), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(50, 150, [140, 160, 230], [['101', 'Sara', OLD], ['102', 'Sara', OLD], ['104', 'Sara', OLD]], t(0, .8), { h: ['order', 'name', 'phone'], fs: 40, rh: 62, bg: (i, j) => j && ['red', t(1, .5)], c: (i, j) => j && t(3) ? 'dim' : 0 }); p.say(["Sara's,", 'not the', "order's"], 700, 200, 46, t(1, .9, .2), { c: 'red', b: 1 });
          p.table(50, 520, [140, 180], [['101', 'C-1'], ['102', 'C-1'], ['104', 'C-1']], t(3, .7, -.5), { h: ['order', 'customer'], fs: 40, rh: 58, lc: 'orange', bg: (i, j) => j && ['orange', t(3, .5)] }); p.arrow(380, 610, 470, 610, t(3, .5), { c: 'orange' }); cust(p, 490, 520, t(2, .9), OLD, { bg: (i, j) => i === 0 && j === 2 && ['green', t(4, .5)] }); p.text('customers', 720, 480, 44, t(2, .6, .3), { c: 'green', b: 1 }); p.text('once', 850, 740, 50, t(4, .5), { c: 'green', b: 1 }); p.text('third normal form', 790, 402, 44, t(4, .8, .6), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(50, 150, [140, 160, 210], [['Ali', 'North', 'Khalid'], ['Saad', 'North', 'Khalid'], ['Ali', 'East', 'Majed'], ['Turki', 'East', 'Majed']], t(0, .9), { h: ['driver', 'zone', 'dispatcher'], fs: 40, rh: 62, bg: (i, j) => i < 2 && j && ['red', t(i ? 2 : 1, .5)] });
          p.text('Khalid', 690, 210, 52, t(1, .5), { b: 1 }); p.arrow(770, 210, 830, 210, t(1, .3, .3)); p.text('North', 900, 210, 52, t(1, .5, .4), { b: 1 }); p.text('again and again', 780, 300, 42, t(2, .8), { c: 'red' }); p.say(['decides another?', 'must be a key'], 780, 380, 44, t(3, .9), { b: 1, c: 'purple' });
          p.table(50, 530, [210, 160], [['Khalid', 'North'], ['Majed', 'East']], t(4, .8), { h: ['dispatcher', 'zone'], fs: 40, rh: 62, lc: 'green' }); p.table(470, 530, [150, 210], [['Ali', 'Khalid'], ['Saad', 'Khalid']], t(4, .8, .4), { h: ['driver', 'dispatcher'], fs: 40, rh: 62, lc: 'green' }); p.text('...', 900, 640, 50, t(4, .4, .9)); p.text('Boyce Codd normal form', 500, 752, 44, t(4, .9, 1), { b: 1, hi: 1 });
        },
        (p, t) => {
          cust(p, 60, 180, t(0, .7), t(1, .1) ? NEW : OLD, { rh: 70, fs: 42, bg: (i, j) => i === 0 && j === 2 && ['green', t(1, .5)] }); p.text('one change', 340, 440, 54, t(1, .6, .2), { c: 'green', b: 1 }); [0, 1, 2].forEach(i => { p.card(830, 190 + i * 100, 220, 76, 'order ' + [101, 102, 104][i], t(0, .5, .3 + i * .15), { fs: 42 }); p.arrow(715, 190 + i * 100, 535, 275 + i * 10, t(2, .5, i * .2), { c: 'orange' }); });
          p.icon('bike', 160, 610, 1.6, t(3, .8, -.3)); p.phone(330, 600, .85, t(3, .5), () => p.tick(0, 0, 30, 1)); p.text(NEW, 540, 590, 50, t(3, .7, .3), { c: 'green', b: 1 }); p.sara(740, 610, .9, t(3, .9, .8), 'glad'); p.icon('burger', 880, 640, 1.1, t(3, .7, 1.4)); p.text('hot!', 890, 730, 48, t(3, .5, 2), { c: 'red', b: 1 });
        },
        (p, t) => {
          const N = [['customers', 140, 200], ['orders', 400, 200], ['order_items', 140, 380], ['menu', 400, 380]]; N.forEach(([s, x, y], i) => { p.card(x, y, 220, 100, s, t(2, .5, i * .2 - .2), { fs: 42, c: 'orange' }); }); N.forEach(([, x, y], i) => p.arrow(x + (i % 2 ? 114 : 30), y + (i < 2 ? 54 : -54), 640, 290, t(2, .5, .5 + i * .15), { c: 'orange', bend: 0 }));
          p.card(800, 290, 290, 230, '', t(1, .7)); p.text('order 101', 800, 220, 46, t(1, .5, .2), { b: 1 }); p.say(['Sara', '2 shawarma', '1 pepsi'], 800, 275, 42, t(1, .8, .4)); 
          p.text('1 order: easy', 250, 530, 50, t(2, .7, 1.2), { c: 'green', b: 1 }); p.text('millions: slow', 730, 530, 50, t(3, .7), { c: 'red', b: 1 }); p.box(500, 660, 640, 110, t(4, .7), { c: 'green', fill: 'green' }); p.text('one wide table for reports', 500, 662, 52, t(4, .9, .2), { b: 1, c: 'green' });
        },
        (p, t) => {
          p.text('the app writes here', 240, 170, 46, t(0, .7), { c: 'orange', b: 1 }); [0, 1, 2, 3].forEach(i => p.card(140 + (i % 2) * 200, 270 + (i > 1) * 130, 170, 100, ['customers', 'orders', 'items', 'menu'][i], t(1, .5, i * .15), { fs: 38, c: 'orange' })); p.text('each fact once', 240, 510, 48, t(1, .7, .7), { b: 1 });
          p.arrow(450, 340, 560, 340, t(2, .4), { c: 'green', lw: 8 }); p.text('analysts read here', 770, 170, 46, t(2, .7, -.4), { c: 'green', b: 1 }); p.table(590, 230, [90, 90, 90, 90], [['', '', '', ''], ['', '', '', ''], ['', '', '', '']], t(2, .8, .2), { lc: 'green', rh: 74 }); p.text('wide tables', 770, 510, 48, t(2, .6, .6), { b: 1 });
          p.arrow(240, 640, 240, 550, t(3, .4, .3), { c: 'red' }); p.text('change it here, in the clean one', 500, 690, 54, t(3, 1), { c: 'red', b: 1 });
        }
      ],
      tryIt(p, n, u) {
        const c = n === 3 ? 'green' : 'red';
        if (n < 1) p.table(50, 200, FW, F(OLD), u, { h: FH, fs: 38, rh: 68, bg: (i, j) => j === 2 && i !== 2 && [c, u] });
        else if (n < 3) { p.table(50, 200, [120, 150, 230], F(OLD).map(r => r.slice(0, 3)), u, { h: FH.slice(0, 3), fs: 38, rh: 62, bg: (i, j) => j === 2 && i !== 2 && [c, u] }); p.table(600, 200, n < 2 ? [125, 210] : [125, 100, 90], n < 2 ? [['101', 'shawarma'], ['101', 'pepsi'], ['102', 'burger']] : [['101', '7', '2'], ['101', '3', '1'], ['102', '9', '1']], u, { h: n < 2 ? ['order', 'item'] : ['order', 'item', 'qty'], fs: 38, rh: 62 }); if (n > 1) p.text('+ a menu table', 750, 500, 42, u, { c: 'green', b: 1 }); }
        else { p.table(50, 240, [140, 180], [['101', 'C-1'], ['102', 'C-1'], ['104', 'C-1']], u, { h: ['order', 'customer'], fs: 40, rh: 64 }); p.arrow(380, 340, 470, 340, u, { c: 'orange' }); cust(p, 490, 240, u, OLD, { bg: (i, j) => i === 0 && j === 2 && [c, u] }); p.text('+ items and menu', 720, 480, 42, u, { c: 'dim' }); }
        p.text(n === 3 ? 'new phone = 1 change' : 'new phone = 3 changes', 500, 660, 68, u, { b: 1, c });
      }
    };
  })(),

  'indexes': (() => {
    // the tree: root, two branches, leaves; path(k): how far the search has walked past level k
    const tree = (p, u, path, o = {}) => {
      const hot = k => path(k) > 0 ? 'orange' : 'blue', L = o.leaf || ['88,230', '88,231', '88,232'];
      p.card(300, 170, 300, 84, o.root || '1 ... 50,000,000', u(0), { c: hot(0), fs: 38, fill: hot(0) }); [[130, o.b1 || '1 ... 60,000'], [440, o.b2 || '88,000 ... 90,000']].forEach(([x, s], i) => { p.arrow(300 + (i ? 40 : -40), 216, x, 288, u(1), { c: i ? hot(1) : 'blue', head: 16 }); p.card(x, 330, i ? 310 : 230, 80, s, u(1), { c: i ? hot(1) : 'blue', fs: 36, fill: i ? hot(1) : 'blue' }); });
      L.forEach((s, i) => { p.arrow(400 + i * 40, 374, 250 + i * 190, 452, u(2), { c: i === 1 ? hot(2) : 'blue', head: 16 }); p.card(250 + i * 190, 492, 170, 76, s, u(2), { c: i === 1 ? hot(2) : 'blue', fs: 40, fill: i === 1 ? hot(2) : 'blue' }); });
    };
    const none = () => 0, one = () => 1;
    return {
      steps: [
        (p, t, T) => {
          p.man(120, 290, .95, t(0, 1)); p.text('support', 120, 440, 42, t(0, .5, .8), { b: 1 }); p.bubble(450, 230, 400, 130, 220, 280, t(1, .9, -.6), ['Order 88231?'], { fs: 58 }); 
          p.box(810, 420, 260, 560, t(2, .9, -.4), { c: 'blue', fill: 'blue' }); for (let i = 0; i < 11; i++) p.line([[700, 175 + i * 48], [920, 173 + i * 48]], t(2, .2, i * .06), { lw: 4, c: i === 7 && t(2, .4, 1.2) ? 'orange' : 'grid' }); p.oval(810, 510, 130, 30, t(2, .6, 1.2), { c: 'orange' }); p.text('50,000,000 rows', 800, 740, 46, t(2, .8, .3), { c: 'blue', b: 1 });
          p.sara(170, 620, .85, t(3, .9, -.6), 'wait'); p.clock(330, 600, 46, t(3, .6), T, 'on hold');
        },
        (p, t, T) => {
          p.box(230, 440, 300, 580, t(0, .7), { c: 'blue' }); const f = t(1, 4), n = 12; for (let i = 0; i < n; i++) { const on = f * n > i; p.line([[100, 180 + i * 47], [360, 178 + i * 47]], t(0, .2, i * .04), { lw: on ? 8 : 4, c: on ? 'red' : 'grid' }); } if (f > 0) p.arrow(470, 180 + Math.min(n - 1, f * n) * 47, 396, 180 + Math.min(n - 1, f * n) * 47, 1, { c: 'red', lw: 8 });
          p.text('every row, one by one', 710, 210, 50, t(1, .8), { c: 'red', b: 1 }); p.clock(700, 370, 64, t(2, .8), T, '12 seconds', { fs: 60 }); [0, 1, 2, 3, 4].forEach(i => p.man(540 + i * 88, 630, .5, t(3, .5, i * .12), 'wait')); p.text('100 agents: all frozen', 720, 742, 46, t(3, .8, .5), { c: 'red', b: 1 });
        },
        (p, t) => {
          tree(p, k => t(k ? k === 1 ? 2 : 3 : 1, .7, k === 1 ? .2 : 0), none); p.text('sorted', 560, 170, 50, t(1, .5, .4), { c: 'blue', b: 1 }); p.text('go left or right?', 800, 330, 44, t(2, .7, .5), { c: 'dim' });
          p.arrow(440, 536, 440, 620, t(4, .4), { c: 'green' }); p.card(440, 670, 400, 86, 'page 9142, row 7', t(4, .7), { c: 'green', fill: 'green', fs: 46 }); p.text('the address', 800, 670, 50, t(4, .6, .4), { c: 'green', b: 1 }); p.text('a B-tree', 860, 170, 56, t(2, .6, 1), { b: 1, hi: 1 });
        },
        (p, t) => {
          tree(p, one, k => t(k + 1)); ['1', '2', '3', '4'].forEach((s, i) => p.text(s, [480, 630, 440, 700][i], [150, 330, 565, 700][i], 56, t(i + 1, .3), { b: 1, c: 'orange' })); p.arrow(440, 590, 440, 650, t(4, .4), { c: 'orange' }); p.card(440, 700, 420, 86, '88231, Sara, 74.50', t(4, .6), { c: 'green', fill: 'green', fs: 44 });
          p.text('4 reads', 830, 190, 72, t(4, .7, .5), { b: 1, c: 'green' }); p.text('not 50,000,000', 830, 256, 42, t(4, .8, 1.2), { c: 'dim' }); p.text('2 ms', 860, 690, 80, t(5, .6), { b: 1, c: 'green' });
        },
        (p, t) => {
          p.table(60, 150, [220, 200], [['C-16', '19:40'], ['C-17', '21:05'], ['C-17', '20:10'], ['C-17', '18:32'], ['C-18', '21:20'], ['C-19', '20:55']], t(0, .9), { h: ['1. customer', '2. time'], fs: 42, rh: 66, bg: (i, j) => { const by = [t(1, .5), t(2, .5)][j], same = t(3, .5, i * .15); return t(3) > 0 ? i > 0 && i < 4 && ['green', same] : j ? ['orange', by] : ['blue', by]; } });
          p.arrow(590, 345, 500, 345, t(3, .4), { c: 'green' }); p.say(["C-17's latest,", 'side by side'], 770, 325, 50, t(3, .9, .1), { c: 'green', b: 1 }); p.text('"after 21:00" only?', 750, 500, 46, t(4, .7, -.7), { c: 'red', b: 1 }); [2, 5].forEach((r, i) => p.oval(360, 183 + r * 66, 88, 30, t(4, .5, i * .4))); p.text('scattered', 750, 556, 46, t(4, .6, .3), { c: 'red' });
          p.text('customer first, then time', 500, 700, 60, t(4, .9, 1.4), { b: 1, hi: 1 });
        },
        (p, t) => {
          tree(p, k => t(0, .5, k * .2), none, { leaf: ['row', 'row', 'row'] }); p.box(440, 610, 560, 110, t(1, .7), { c: 'green', fill: 'green' }); p.text('88231, Sara, paid, 74.50', 440, 612, 48, t(1, .8, .2), { b: 1, c: 'green' }); p.say(['the whole row', 'is in the leaf'], 855, 590, 40, t(1, .8, .5), { c: 'green' });
          p.text('table = tree', 800, 170, 56, t(2, .7), { b: 1, c: 'blue' }); p.text('MySQL InnoDB', 800, 235, 40, t(2, .6, .5), { c: 'dim' }); p.text('clustered index', 330, 728, 62, t(3, .8), { b: 1, hi: 1 }); p.text('only one per table', 780, 728, 46, t(4, .8), { c: 'red', b: 1 });
        },
        (p, t) => {
          p.text('phone = 055 111 2233', 330, 150, 50, t(1, .8), { b: 1, c: 'purple' }); p.card(230, 270, 300, 110, ['phone index'], t(2, .7), { c: 'purple', fill: 'purple', fs: 48 }); p.line([[500, 330], [498, 740]], t(3, .4, -.6), { c: 'dim', lw: 3 });
          p.text('MySQL', 130, 400, 50, t(3, .5, -.4), { b: 1 }); p.arrow(230, 330, 230, 440, t(3, .4)); p.card(230, 484, 300, 76, 'order 88231', t(3, .5, .1), { c: 'orange', fs: 44 }); p.arrow(230, 526, 230, 580, t(3, .3, .8)); p.card(230, 624, 340, 76, 'the main tree, again', t(3, .6, 1), { c: 'blue', fs: 38 }); p.text('about 7 reads', 230, 720, 52, t(3, .7, 1.8), { c: 'red', b: 1 });
          p.text('Postgres', 850, 400, 50, t(4, .5, -.4), { b: 1 }); p.arrow(390, 290, 720, 430, t(4, .6, -.2), { bend: -.1 }); p.card(740, 484, 360, 76, 'page 9142, row 7', t(4, .5, .1), { c: 'orange', fs: 42 }); p.arrow(740, 526, 740, 580, t(4, .3, .6)); p.card(740, 624, 300, 76, 'the row', t(4, .5, .8), { c: 'green', fs: 44 }); p.text('about 4 reads', 740, 720, 52, t(4, .7, 1.1), { c: 'green', b: 1 });
        },
        (p, t) => {
          p.box(230, 290, 360, 320, t(0, .7)); p.text('the screen', 230, 170, 40, t(0, .5, .3), { c: 'dim' }); ['time', 'status', 'amount'].forEach((s, i) => p.text(s, 230, 240 + i * 66, 52, t(1, .4, i * .45), { b: 1, c: 'purple' }));
          p.arrow(430, 290, 530, 290, t(2, .4), { c: 'green' }); p.card(750, 290, 420, 120, 'time | status | amount', t(2, .8), { c: 'green', fill: 'green', fs: 42 }); p.text('the leaf of the index', 750, 385, 42, t(2, .7, .5), { c: 'green' }); p.text('Index Only Scan', 750, 175, 48, t(2, .7, 1), { c: 'dim' });
          p.box(500, 560, 420, 130, t(0, .7, .4), { c: 'dim' }); p.text('the table', 500, 562, 50, t(0, .5, .7), { c: 'dim' }); p.icon('lock', 770, 560, .9, t(3, .6), { c: 'dim' }); p.text('never opened', 850, 650, 44, t(3, .7, .3), { c: 'green', b: 1 }); p.text('covering index', 400, 720, 66, t(4, .8), { b: 1, hi: 1 });
        },
        (p, t) => {
          [["lower(email) = 'x'", ['the column', 'was changed']], ["phone like '%2233'", ['no first letter', 'to look up']], ["status = 'delivered'", ['90% of the', 'rows match']]].forEach(([q, why], i) => { const y = 200 + i * 165; p.card(290, y, 480, 100, q, t(i + 1, .8, -.2), { fs: 48, c: 'ink' }); p.cross(600, y, 32, t(i + 1, .5, .5)); p.say(why, 815, y - 22, 44, t(i + 1, .8, .7), { c: 'red' }); });
          p.text('the database reads the whole table', 500, 712, 54, t(3, 1, 1.6), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.card(300, 210, 500, 110, 'index on lower(email)', t(1, .9), { c: 'green', fill: 'green', fs: 46 }); p.tick(610, 206, 32, t(1, .5, .6)); p.text('sorted the way', 800, 188, 40, t(1, .6, .7), { c: 'green' }); p.text('you search', 800, 234, 40, t(1, .6, 1), { c: 'green' });
          p.box(260, 540, 400, 380, t(2, .7, -.4), { c: 'dim' }); p.text('50,000,000 orders', 260, 400, 42, t(2, .7, -.2), { c: 'dim' }); p.box(260, 640, 340, 70, t(2, .6), { c: 'orange', fill: 'orange' }); p.text('pending', 260, 642, 46, t(2, .5, .2), { b: 1, c: 'orange' });
          p.arrow(440, 640, 570, 600, t(3, .4, -.3), { c: 'green' }); p.card(760, 580, 340, 130, '40,000', t(3, .7), { c: 'green', fill: 'green', fs: 76 }); p.text('a partial index', 760, 690, 48, t(3, .7, .5), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.card(150, 420, 210, 120, 'one order', t(0, .6), { c: 'orange', fill: 'orange', fs: 46 }); p.card(720, 170, 260, 76, 'the table', t(0, .6, .3), { c: 'blue' }); p.arrow(262, 390, 580, 180, t(0, .5, .6), { c: 'orange' });
          for (let i = 0; i < 8; i++) { const y = 262 + i * 56; p.card(720, y, 260, 46, 'index ' + (i + 1), t(i < 2 ? 1 : 2, .4, (i < 2 ? i : i - 2) * .12), { fs: 36, c: 'purple', b: 0 }); p.arrow(262, 420, 580, y, t(i < 2 ? 1 : 2, .4, .2 + (i < 2 ? i : i - 2) * .12), { c: 'red', lw: 4, head: 16 }); }
          p.text('9 writes', 190, 590, 76, t(3, .7), { b: 1, c: 'red' }); p.text('add one when a real query needs it', 500, 746, 50, t(4, 1), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.text('1', 80, 220, 80, t(1, .4, -.4), { b: 1, c: 'orange' }); p.card(420, 220, 520, 120, ['EXPLAIN: reads it all'], t(1, .8), { c: 'red', fs: 48 }); p.text('12 seconds', 840, 220, 52, t(1, .6, .5), { b: 1, c: 'red' });
          p.arrow(420, 290, 420, 350, t(2, .3)); p.text('2', 80, 420, 80, t(2, .4, -.4), { b: 1, c: 'orange' }); p.card(420, 420, 520, 120, 'CREATE INDEX ...', t(2, .8), { fs: 50 }); p.say(['on what it', 'filters by'], 840, 400, 44, t(2, .8, .4));
          p.arrow(420, 490, 420, 550, t(3, .3)); p.text('3', 80, 620, 80, t(3, .4, -.4), { b: 1, c: 'orange' }); p.card(420, 620, 520, 120, 'EXPLAIN: uses the index', t(3, .8), { c: 'green', fs: 46, fill: 'green' }); p.text('2 ms', 840, 620, 64, t(3, .6, .6), { b: 1, c: 'green' });
        }
      ],
      tryIt(p, n, u) {
        const k = [0, 1, 4, 8][n], w = k + 1; p.card(250, 270, 360, 110, 'find one order', u, { c: 'blue', fs: 48 }); p.text(k ? '2 ms' : '12 seconds', 250, 380, 66, u, { b: 1, c: k ? 'green' : 'red' }); p.card(730, 270, 360, 110, 'save one order', u, { c: 'orange', fs: 48 }); p.text(w + (w > 1 ? ' writes' : ' write'), 730, 380, 66, u, { b: 1, c: w > 5 ? 'red' : w > 2 ? 'gold' : 'green' });
        for (let i = 0; i < w; i++) p.card(i ? 240 + (i - 1) * 92 : 110, 580, i ? 78 : 140, 110, i ? '#' + i : 'table', Math.min(1, u * 2 - i * .1), { fs: 34, c: i ? 'purple' : 'blue', fill: i ? 'purple' : 'blue' }); p.text(k ? 'the table, and its indexes' : 'just the table', 500, 700, 44, u, { c: 'dim' });
      }
    };
  })(),

  'transactions-acid': (() => {
    const two = (p, a, b, u, o = {}) => { p.sara(150, 270, .9, u); p.man(850, 270, .9, u); p.card(150, 470, 220, 100, a, u, { fs: 60, c: o.ca || 'purple' }); p.card(850, 470, 220, 100, b, u, { fs: 60, c: o.cb || 'blue' }); };
    const total = (p, s, u, c = 'green') => p.text(s, 500, 640, 60, u, { b: 1, c });
    return {
      steps: [
        (p, t) => {
          two(p, '500', '100', t(0, 1)); p.arrow(260, 270, 740, 270, t(1, .8), { c: 'orange' }); p.text('200 riyals', 500, 215, 56, t(1, .6, .2), { b: 1, c: 'orange' }); p.card(330, 590, 380, 90, "1. Sara's - 200", t(2, .7), { c: 'red', fs: 48 }); p.card(700, 700, 380, 90, "2. Omar's + 200", t(3, .7), { c: 'green', fs: 48 }); p.arrow(400, 640, 500, 690, t(3, .4, -.2)); p.text('?', 600, 610, 110, t(4, .4), { c: 'red', b: 1 });
        },
        (p, t) => {
          two(p, t(1, .1) ? '300' : '500', '100', 1, { ca: t(1) > 0 ? 'red' : 'purple' }); p.text('- 200', 330, 470, 54, t(1, .5), { b: 1, c: 'red' });
          p.icon('server', 500, 280, 1.7, t(0, .7), { c: t(2) > 0 ? 'red' : 'ink' }); p.cross(500, 280, 80, t(2, .5), { lw: 16 }); p.text('crash', 500, 410, 56, t(2, .4, .3), { b: 1, c: 'red' }); p.text('still waiting', 850, 556, 42, t(3, .7), { c: 'blue' }); p.oval(850, 470, 130, 62, t(3, .6, .2)); total(p, '300 + 100 = 400', t(4, .8, -.3), 'red'); p.text('it was 600', 500, 716, 48, t(4, .7, .6), { c: 'red' });
        },
        (p, t) => {
          p.box(500, 330, 560, 380, t(1, .9), { c: 'green', fill: 'green' }); p.text('BEGIN', 500, 190, 50, t(1, .5, .3), { b: 1, c: 'green' }); p.card(500, 280, 440, 80, "Sara's - 200", t(1, .5, .6), { fs: 46 }); p.card(500, 390, 440, 80, "Omar's + 200", t(1, .5, .9), { fs: 46 }); p.text('COMMIT', 500, 480, 50, t(1, .5, 1.2), { b: 1, c: 'green' });
          p.cross(760, 335, 26, t(2, .4, -.5)); p.text('crash', 880, 335, 48, t(2, .4, -.4), { c: 'red', b: 1 }); p.arrow(270, 290, 270, 200, t(2, .5), { c: 'orange', bend: .4 }); p.text('undo', 130, 250, 54, t(2, .5, .2), { c: 'orange', b: 1 }); p.text('Sara: 500', 210, 610, 60, t(3, .6), { b: 1, c: 'purple' }); p.text('Omar: 100', 780, 610, 60, t(3, .6, .3), { b: 1, c: 'blue' }); p.text('atomicity: both, or neither', 500, 720, 58, t(4, .9), { b: 1, hi: 1 });
        },
        (p, t) => {
          const d = t(2, .1) > 0; two(p, d ? '300' : '500', d ? '300' : '100', 1, d ? { ca: 'green', cb: 'green' } : {}); p.card(500, 280, 330, 120, 'COMMIT', t(1, .7), { c: 'green', fill: 'green', fs: 66 }); p.arrow(330, 310, 250, 420, t(2, .4), { c: 'green' }); p.arrow(670, 310, 750, 420, t(2, .4), { c: 'green' }); p.text('same moment', 500, 440, 46, t(2, .6, .3), { c: 'green' }); total(p, '300 + 300 = 600', t(3, .8)); p.text('nothing lost, nothing extra', 500, 716, 46, t(3, .9, .8), { c: 'dim' });
        },
        (p, t) => {
          p.card(680, 200, 520, 110, 'balance >= 0', t(1, .8), { c: 'green', fill: 'green', fs: 62 }); p.text('the rule', 240, 200, 48, t(1, .5, .3), { c: 'green', b: 1 }); p.sara(130, 430, .95, t(0, 1)); p.card(130, 620, 200, 90, '300', t(0, .5, .6), { fs: 56, c: 'purple' });
          p.arrow(240, 430, 520, 430, t(2, .5), { c: 'orange' }); p.text('send 600', 380, 370, 54, t(2, .6, .1), { b: 1, c: 'orange' }); p.card(730, 430, 400, 150, ['No. That would', 'be 300 below 0.'], t(3, .8), { c: 'red', fs: 48 }); p.text('nothing changes', 700, 580, 48, t(3, .7, .8), { c: 'dim' }); p.text('consistency', 580, 710, 72, t(4, .8), { b: 1, hi: 1 });
        },
        (p, t) => {
          [0, 1].forEach(i => { const x = i ? 695 : 305; p.phone(x, 270, 1, t(1, .6, i * .4), () => { p.text('send', 0, -30, 46, 1, { b: 1, c: 'orange' }); p.text('200', 0, 24, 50, 1, { b: 1, c: 'orange' }); }); p.text('reads 300', x + (i ? 180 : -180), 230, 40, t(2, .6, i * .3), { c: 'blue', b: 1 }); p.text('writes 100', x + (i ? 180 : -180), 300, 40, t(3, .6, i * .3), { c: 'red', b: 1 }); });
          p.card(500, 270, 170, 110, t(3) > 0 ? '100' : '300', t(0, .6), { fs: 64, c: 'purple' }); p.text('paid 400, lost only 200', 500, 440, 54, t(3, .8, .9), { b: 1, c: 'red' });
          p.line([[60, 500], [940, 498]], t(4, .4, -.6), { c: 'dim', lw: 3 }); p.icon('lock', 130, 590, 1, t(4, .5, -.3), { c: 'green' }); p.text('one: 300, then 100', 390, 590, 48, t(4, .7), { b: 1, c: 'green' }); p.text('two waits, sees 100: no', 700, 660, 46, t(4, .8, .6), { b: 1, c: 'green' }); p.text('isolation', 230, 715, 64, t(4, .7, 1), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.phone(120, 260, .95, t(0, .7), () => { p.tick(0, -30, 26, 1); p.text('done', 0, 40, 46, 1, { b: 1, c: 'green' }); }); p.db(440, 270, 230, 220, ['accounts'], t(0, .8, .3), { c: 'blue', fill: 'blue', fs: 44 }); p.text('power off!', 440, 430, 56, t(1, .6), { c: 'red', b: 1 }); p.cross(440, 260, 70, t(1, .5, .2), { lw: 14 });
          p.table(640, 170, [300], [['Sara: 300'], ['Omar: 300'], ['commit']], t(2, .8), { h: ['the log, on disk'], fs: 42, rh: 66, lc: 'gold', ru: i => t(2, .4, .5 + i * .25) }); p.arrow(700, 460, 560, 580, t(3, .6), { c: 'green', bend: -.1 }); p.card(380, 600, 330, 110, ['restart: caught up'], t(3, .7, .4), { c: 'green', fill: 'green', fs: 40 });
          p.text('write-ahead log', 790, 520, 40, t(2, .7, 1.2), { c: 'gold', b: 1 }); p.text('durability', 780, 710, 72, t(4, .8), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.box(270, 330, 400, 380, t(2, .8), { c: 'green', fill: 'green' }); p.text('one transaction', 270, 182, 44, t(2, .7, .2), { b: 1, c: 'green' }); p.card(270, 270, 330, 86, "delete today's rows", t(1, .6, -.2), { fs: 38, c: 'red' }); p.arrow(270, 320, 270, 366, t(1, .3, .5)); p.card(270, 412, 330, 86, "insert today's rows", t(1, .6, .6), { fs: 38, c: 'green' });
          p.icon('chart', 640, 290, 1.6, t(3, .7, -.4)); p.tick(740, 260, 34, t(3, .5, .3)); p.say(['never', 'half empty'], 860, 290, 46, t(3, .7, .1), { b: 1, c: 'green' });
          p.icon('file', 130, 660, 1.2, t(4, .5, -.5), { c: 'gold' }); p.text('the log', 262, 660, 46, t(4, .5, -.2), { c: 'gold', b: 1 }); p.arrow(350, 660, 560, 660, t(4, .5), { c: 'gold' }); p.send(360, 660, 550, 660, t(4, 1, .4), 'change'); p.card(760, 660, 360, 100, 'CDC copies changes', t(4, .7, .2), { fs: 40, c: 'gold' });
        },
        (p, t) => {
          p.text('1', 80, 270, 100, t(1, .4, -.5), { b: 1, c: 'orange' }); p.box(560, 270, 760, 220, t(1, .7), { c: 'green', fill: 'green' }); p.card(380, 270, 280, 110, "Sara's - 200", t(1, .5, .3), { fs: 44 }); p.card(730, 270, 280, 110, "Omar's + 200", t(1, .5, .6), { fs: 44 }); p.text('belong together', 560, 420, 48, t(1, .7, .8), { c: 'green', b: 1 });
          p.text('2', 80, 610, 100, t(2, .4, -1.4), { b: 1, c: 'orange' }); p.icon('lock', 260, 610, 1.5, t(2, .7), { c: 'orange' }); p.arrow(340, 610, 410, 610, t(2, .3, .5)); p.card(520, 610, 180, 100, 'read', t(2, .5, .6), { fs: 50 }); p.arrow(620, 610, 690, 610, t(2, .3, .9)); p.card(810, 610, 200, 100, 'change', t(2, .5, 1), { fs: 50 }); p.text('lock, read, change', 560, 730, 48, t(2, .8, 1.2), { b: 1, hi: 1 });
        }
      ],
      tryIt(p, n, u) {
        const R = [[['reads 300', 'reads 300'], ['writes 100', 'writes 100'], ['paid', 'paid too']], [['locks, reads 300', 'waits'], ['writes 100', 'waits'], ['done', 'reads 100: no']], [['reads 300', 'reads 300'], ['writes 100', 'error: try again'], ['done', 'reads 100: no']]][n];
        p.table(110, 210, [390, 390], R, u, { h: ['phone 1', 'phone 2'], fs: 46, rh: 90, c: (i, j) => n === 0 && i ? 'red' : i === 2 ? 'green' : i === 1 && j && n ? 'gold' : 0 }); p.text(n ? 'Sara pays once' : '200 riyals from nowhere', 500, 670, 66, u, { b: 1, c: n ? 'green' : 'red' });
      }
    };
  })(),

  'sql-joins': (() => {
    const CU = [['C-1', 'Sara'], ['C-2', 'Omar'], ['C-3', 'Lina']], OR = [['101', 'C-1', '74'], ['102', 'C-1', '52'], ['103', 'C-2', '118']];
    const src = (p, u, v, o = {}) => { p.text('customers', 150, 140, 42, u, { b: 1, c: 'purple' }); p.table(40, 170, [90, 140], CU, u, { fs: 40, lc: 'purple', bg: i => o.cu && o.cu(i) }); p.text('orders', 600, 140, 42, v, { b: 1, c: 'orange' }); p.table(470, 170, [100, 90, 100], OR, v, { fs: 40, lc: 'orange', bg: (i, j) => o.or && o.or(i, j) }); };
    const links = (p, u) => [[200, 200], [200, 260], [260, 320]].forEach(([a, b], i) => p.line([[276, a], [462, b]], u(i), { c: 'green', lw: 5 }));
    const out = (p, x, y, rows, u, o) => p.table(x, y, [150, 140, 130], rows, u, { h: ['name', 'order', 'riyals'], fs: 40, rh: 58, lc: 'green', ...o });
    const A = [['Sara', '101', '74'], ['Sara', '102', '52'], ['Omar', '103', '118']];
    return {
      steps: [
        (p, t) => {
          p.table(60, 210, [110, 180], CU, t(1, .9, -.3), { h: ['id', 'name'], fs: 46, rh: 76, lc: 'purple', bg: (i, j) => i === 2 ? ['red', t(4, .5)] : j === 0 && ['blue', t(3, .5)] }); p.text('customers', 200, 170, 48, t(1, .5), { b: 1, c: 'purple' }); p.table(540, 210, [130, 110, 140], OR, t(2, .9, -.3), { h: ['order', 'id', 'riyals'], fs: 46, rh: 76, lc: 'orange', bg: (i, j) => j === 1 && ['blue', t(3, .5)] }); p.text('orders', 730, 170, 48, t(2, .5), { b: 1, c: 'orange' });
          p.arrow(360, 330, 530, 330, t(3, .6), { c: 'blue' }); p.arrow(530, 400, 360, 400, t(3, .6, .2), { c: 'blue' }); p.text('Lina: no orders yet', 280, 590, 50, t(4, .8, .2), { c: 'red', b: 1 }); p.text('How much did each one spend?', 500, 710, 56, t(0, 1.1), { hi: 1, b: 1 });
        },
        (p, t) => {
          src(p, 1, 1, { cu: i => i === 2 && ['red', t(4, .5)] }); links(p, i => t(i < 2 ? 1 : 2, .4, i * .3)); p.arrow(500, 380, 500, 440, t(3, .3, -.3)); out(p, 290, 450, A, t(3, .8, -.2)); p.text('3 rows', 850, 560, 58, t(3, .6, .5), { b: 1, c: 'green' }); p.text('Lina?', 150, 420, 56, t(4, .5), { c: 'red', b: 1 }); p.text('no error', 150, 560, 46, t(4, .6, .8), { c: 'red' });
        },
        (p, t) => {
          src(p, 1, 1, { cu: i => ['green', t(1, .5, i * .2)] }); links(p, () => 1); p.arrow(500, 380, 500, 430, t(1, .3, .5)); out(p, 290, 440, [...A, ['Lina', '', '']], 1 * t(1, .7, .6), { bg: (i, j) => i === 3 && (j ? ['gold', t(3, .5)] : ['green', t(2, .5)]), ru: i => i < 3 ? t(1, .5, 1) : t(2, .5) }); p.text('she is back', 150, 700, 48, t(2, .6, .2), { c: 'green', b: 1 }); p.text('empty', 640, 700, 38, t(3, .5), { c: 'dim' }); p.say(['empty =', 'never ordered'], 856, 560, 40, t(4, .8), { b: 1, c: 'gold' });
        },
        (p, t) => {
          p.text('orders above 60 riyals, and everyone', 500, 150, 50, t(1, 1, -.8), { b: 1, c: 'orange' }); p.line([[500, 200], [498, 700]], t(2, .5, -.3), { c: 'dim', lw: 3 });
          p.text('WHERE', 250, 240, 64, t(2, .6), { b: 1, c: 'red' }); p.text('checks after the join', 250, 294, 38, t(2, .7, .3), { c: 'dim' }); p.table(70, 340, [150, 120, 110], [['Sara', '101', '74'], ['Omar', '103', '118'], ['Lina', '', '']], t(2, .7, .3), { fs: 42, rh: 72, c: i => i === 2 && t(3) ? 'dim' : 0 }); p.strike(76, 520, 446, t(3, .5), { lw: 9 }); p.text('Lina is gone', 260, 630, 52, t(3, .6, .3), { c: 'red', b: 1 });
          p.text('ON', 750, 240, 64, t(4, .4), { b: 1, c: 'green' }); p.text('checks while joining', 750, 294, 38, t(4, .7, .2), { c: 'dim' }); p.table(560, 340, [150, 120, 110], [['Sara', '101', '74'], ['Omar', '103', '118'], ['Lina', '', '']], t(4, .7, .2), { fs: 42, rh: 72, lc: 'green', bg: i => i === 2 && ['green', t(4, .5, .8)] }); p.text('Lina stays', 750, 630, 52, t(4, .6, .9), { c: 'green', b: 1 });
        },
        (p, t) => {
          p.card(250, 190, 400, 100, 'NOT EXISTS', t(1, .7), { c: 'green', fill: 'green', fs: 58 }); p.arrow(460, 190, 560, 190, t(1, .3, .5)); p.text('Lina', 680, 190, 66, t(1, .5, .7), { b: 1, c: 'green' }); p.tick(820, 186, 30, t(1, .4, 1));
          p.card(250, 350, 400, 100, 'NOT IN', t(2, .6), { c: t(4) > 0 ? 'red' : 'ink', fs: 58 }); p.arrow(460, 350, 560, 350, t(2, .3, .4)); p.fade(1 - t(4, .3), () => p.text('Lina', 680, 350, 66, t(2, .5, .6), { b: 1 })); p.text('nobody', 700, 350, 66, t(4, .5, .3), { b: 1, c: 'red' }); p.cross(880, 350, 30, t(4, .4, .8));
          p.table(110, 470, [110, 120], [['103', 'C-2'], ['104', 'null']], t(3, .7, -.4), { h: ['order', 'id'], fs: 42, rh: 62, bg: (i, j) => i && j && ['red', t(3, .5, .2)] }); p.say(['is Lina this null?', 'the database can\'t say'], 660, 540, 46, t(3, 1, .4), { c: 'red' }); p.text('always NOT EXISTS', 500, 726, 58, t(4, .8, 1.5), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.text('orders', 190, 150, 46, t(0, .5), { b: 1, c: 'orange' }); p.table(50, 180, [130, 150], [['101', '74'], ['102', '52'], ['103', '118']], t(0, .8), { fs: 46, rh: 78, lc: 'orange', bg: i => i === 0 && ['orange', t(2, .5)] }); p.text('payments', 740, 150, 46, t(1, .6), { b: 1, c: 'blue' }); p.table(560, 180, [130, 230], [['101', 'card'], ['101', 'wallet'], ['102', 'card'], ['103', 'card']], t(1, .9), { fs: 46, rh: 78, lc: 'blue', bg: i => i < 2 && ['red', t(3, .5, i * .3)] });
          p.arrow(340, 220, 550, 220, t(2, .5, .2), { c: 'red' }); p.arrow(340, 226, 550, 298, t(2, .5, .8), { c: 'red' }); p.icon('coin', 160, 590, .9, t(2, .5, 1)); p.text('37 by card + 37 from the wallet', 560, 590, 46, t(2, 1, 1.1)); p.text('1 order, 2 payment rows', 500, 706, 62, t(3, .8), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(60, 150, [150, 140, 170, 140], [['Sara', '101', 'card', '74'], ['Sara', '101', 'wallet', '74'], ['Sara', '102', 'card', '52'], ['Omar', '103', 'card', '118']], t(0, .8), { h: ['name', 'order', 'paid', 'riyals'], fs: 44, rh: 72, ru: i => i === 1 ? t(1, .5, .3) : t(0, .7, .2), bg: (i, j) => i < 2 && (j === 3 ? ['red', t(2, .5, i * .3)] : ['gold', t(1, .5, i * .3)]) }); p.text('repeated', 790, 330, 52, t(1, .6, .6), { c: 'gold', b: 1 }); p.text('74 twice', 790, 262, 52, t(2, .6, .5), { c: 'red', b: 1 });
          p.text('244', 240, 610, 100, t(3, .6), { b: 1, c: 'green' }); p.arrow(350, 610, 520, 610, t(4, .5, -.3), { c: 'red' }); p.text('318', 650, 610, 120, t(4, .6), { b: 1, c: 'red' }); p.text('real', 240, 690, 42, t(3, .4, .3), { c: 'dim' }); p.text('reported', 650, 700, 42, t(4, .5, .3), { c: 'dim' }); p.text('fan-out', 870, 610, 50, t(4, .6, 1), { b: 1, hi: 1 });
        },
        (p, t) => {
          p.table(50, 160, [120, 170], [['101', 'card'], ['101', 'wallet'], ['102', 'card'], ['103', 'card']], t(0, .7), { fs: 42, rh: 66, lc: 'blue', bg: i => i < 2 && ['red', 1] }); p.arrow(355, 290, 470, 290, t(1, .4), { c: 'green', lw: 8 }); p.text('squeeze', 415, 236, 36, t(1, .5), { c: 'green', b: 1 }); p.table(490, 190, [120, 300], [['101', 'card + wallet'], ['102', 'card'], ['103', 'card']], t(1, .8, .3), { fs: 42, rh: 66, lc: 'green', bg: i => i === 0 && ['green', t(1, .5, .9)] }); p.text('one row per order', 700, 430, 46, t(1, .7, .8), { c: 'green', b: 1 });
          p.arrow(640, 470, 640, 530, t(2, .3)); [0, 1, 2].forEach(i => { p.card(560 + i * 150, 580, 130, 80, OR[i][0], t(2, .4, i * .15), { fs: 44, c: 'orange' }); p.text('x 1', 560 + i * 150, 645, 40, t(2, .3, .3 + i * .15), { c: 'green', b: 1 }); }); p.text('244', 230, 580, 120, t(3, .7), { b: 1, c: 'green' }); p.text('what does one row mean here?', 500, 736, 52, t(3, 1, 1), { b: 1, hi: 1 });
        },
        (p, t) => {
          [0, 1, 2].forEach(i => p.card(150, 220 + i * 100, 200, 78, 'order ' + OR[i][0], t(1, .4, i * .2), { fs: 42, c: 'orange' })); p.text('3 in', 150, 530, 60, t(1, .5, .6), { b: 1, c: 'orange' }); p.card(500, 320, 230, 200, 'join', t(1, .6, .5), { fs: 66 }); p.arrow(260, 320, 378, 320, t(1, .4, .8)); p.arrow(620, 320, 738, 320, t(2, .4, -.3));
          [0, 1, 2].forEach(i => p.card(850, 220 + i * 100, 200, 78, 'order ' + OR[i][0], t(2, .4, i * .2), { fs: 42, c: 'green' })); p.text('3 out', 850, 530, 60, t(2, .5, .6), { b: 1, c: 'green' }); p.icon('bell', 190, 670, 1.1, t(3, .6)); p.text('order 101 twice? the test fails', 590, 670, 52, t(3, 1, .2), { b: 1, c: 'red' });
        },
        (p, t) => {
          p.text('one key, how many rows?', 500, 170, 58, t(1, .9), { b: 1, c: 'purple' }); p.card(200, 300, 260, 90, 'order 101', t(1, .5, .3), { c: 'orange', fs: 48 }); p.text('1', 200, 390, 60, t(1, .4, .6), { b: 1, c: 'green' }); [0, 1].forEach(i => p.card(790, 270 + i * 88, 280, 74, 'payment 101', t(1, .5, .7 + i * .2), { c: 'blue', fs: 44 })); p.text('2', 790, 440, 60, t(1, .4, 1.2), { b: 1, c: 'red' });
          p.arrow(750, 470, 680, 528, t(2, .4), { c: 'green' }); p.card(560, 580, 280, 90, 'payment 101', t(2, .6, .2), { c: 'green', fill: 'green', fs: 44 }); p.text('1', 740, 580, 60, t(2, .4, .6), { b: 1, c: 'green' }); p.text('count, shrink, then join', 500, 726, 62, t(3, .9, -.4), { b: 1, hi: 1 });
        }
      ],
      tryIt(p, n, u) {
        const rows = [A, [...A, ['Lina', '', '']], [A[0], A[0], A[1], A[2]], A][n], rev = n === 2 ? '318' : '244', c = n === 2 ? 'red' : 'green'; out(p, 70, 210, rows, u, { fs: 46, rh: 82, lc: c, bg: i => n === 1 ? i === 3 && ['green', u] : n === 2 && i < 2 && ['red', u] }); p.text('revenue', 760, 260, 50, u, { c: 'dim' }); p.text(rev, 760, 370, 130, u, { b: 1, c }); p.text(rows.length + ' rows', 760, 500, 56, u, { b: 1 }); if (!n) p.text('Lina is missing', 500, 700, 54, u, { b: 1, c: 'red' }); if (n === 2) p.text('order 101 counts twice', 500, 700, 54, u, { b: 1, c }); if (n === 3) p.text('payments squeezed first', 500, 700, 54, u, { b: 1, c });
      }
    };
  })()
});
