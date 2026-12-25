/* DataOrbit SQL engine: runs a SELECT in the browser and records what every clause did to every row, so the SQL lab
   (js/labs/sql-lab.js) can replay the query step by step. Small tables only; it is a teaching tool, not a database.
   It follows PostgreSQL where databases differ: integer division, NULLs last when ascending, no aliases in WHERE.

   DESql.run(sql, db) -> { cols: [{ name, type }], rows: [[...]], stages: [...], notes: [...] }   throws DESql.SqlError
   db: { table: { pk: 'id', cols: [['id', 'int'], ...], rows: [[...], ...] } }   types: int num text date bool

   Supported: WITH, SELECT [DISTINCT], JOIN (inner, left, right, full, cross), WHERE, GROUP BY, HAVING, window functions
   with frames, ORDER BY, LIMIT/OFFSET, UNION / INTERSECT / EXCEPT [ALL], scalar, IN and EXISTS subqueries (correlated too).
   tools/ci/sql.py compares it with SQLite on fixed and random queries. */
(function () {
  'use strict';
  class SqlError extends Error {
    constructor(msg, at, tip) { super(msg); this.name = 'SqlError'; this.at = at; this.tip = tip || ''; }
  }
  const fail = (msg, at, tip) => { throw new SqlError(msg, at && at.s != null ? at.s : at, tip); };
  const MAX_ROWS = 20000;

  /* ================= tokens ================= */
  const KEY = new Set(('select distinct from where group by having order limit offset as on join inner left right full outer cross and or not in is null ' +
    'between like ilike case when then else end exists union all intersect except with true false asc desc nulls first last over partition rows range ' +
    'unbounded preceding following current row cast using qualify recursive filter').split(' '));
  function lex(src) {
    const out = []; let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (src.startsWith('--', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (src.startsWith('/*', i)) { const e = src.indexOf('*/', i + 2); if (e < 0) fail('This comment never ends. Close it with */', i); i = e + 2; continue; }
      const s = i; let m;
      if (c === "'") {
        let v = ''; i++;
        for (;;) {
          if (i >= src.length) fail("This text never ends. Close it with a single quote '", s);
          if (src[i] === "'") { if (src[i + 1] === "'") { v += "'"; i += 2; continue; } i++; break; }
          v += src[i++];
        }
        out.push({ k: 'str', v, s, e: i }); continue;
      }
      if (c === '"') {
        const e = src.indexOf('"', i + 1); if (e < 0) fail('This quoted name never ends. Close it with "', s);
        i = e + 1; out.push({ k: 'id', v: src.slice(s + 1, e), q: true, s, e: i }); continue;
      }
      if ((m = /^(\d+\.\d*|\.\d+|\d+)/.exec(src.slice(i)))) { i += m[0].length; out.push({ k: 'num', v: +m[0], dec: m[0].includes('.'), s, e: i }); continue; }
      if ((m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i)))) {
        i += m[0].length; const low = m[0].toLowerCase();
        out.push(KEY.has(low) ? { k: 'key', v: low, s, e: i } : { k: 'id', v: low, s, e: i }); continue;
      }
      if ((m = /^(<>|!=|<=|>=|\|\||::|[-+*/%=<>(),.;])/.exec(src.slice(i)))) { i += m[0].length; out.push({ k: 'op', v: m[0] === '!=' ? '<>' : m[0], s, e: i }); continue; }
      fail(`I don't understand "${c}" here`, i, c === '`' || c === '“' || c === '‘' || c === '’' ? "Text goes in plain single quotes: 'Riyadh'" : '');
    }
    out.push({ k: 'end', v: 'the end of the query', s: src.length, e: src.length });
    return out;
  }

  /* ================= parser ================= */
  function parse(src) {
    const T = lex(src); let p = 0;
    const cur = () => T[p], nxt = n => T[Math.min(p + (n || 1), T.length - 1)];
    const is = (v, t) => { t = t || cur(); return (t.k === 'key' || t.k === 'op') && t.v === v; };
    const take = v => is(v) ? T[p++] : null;
    const show = t => t.k === 'end' ? t.v : `"${src.slice(t.s, t.e)}"`;
    const need = (v, why) => take(v) || fail(`Expected ${/\w/.test(v) ? v.toUpperCase() : '"' + v + '"'}${why ? ' ' + why : ''}, found ${show(cur())}`, cur());
    const prevEnd = () => T[p - 1].e;
    const node = (s, o) => Object.assign(o, { s, e: prevEnd() });
    // these are ordinary words unless they sit where SQL expects them
    const SOFT = new Set(['first', 'last', 'row', 'rows', 'range', 'current', 'filter', 'partition', 'recursive']);
    const ident = why => {
      const t = cur();
      if (t.k === 'id' || (t.k === 'key' && SOFT.has(t.v))) { p++; return t.v; }
      return fail(`Expected ${why}, found ${show(t)}`, t, t.k === 'key' ? `${t.v.toUpperCase()} is a reserved word. Is something missing before it?` : '');
    };

    function query() {
      const s = cur().s, ctes = [];
      if (take('with')) {
        if (take('recursive')) fail('Recursive CTEs are not supported in this lab', T[p - 1]);
        do {
          const at = cur(), name = ident('a name for the CTE');
          let names = null;
          if (take('(')) { names = []; do names.push(ident('a column name')); while (take(',')); need(')'); }
          need('as', 'after the CTE name'); need('(', 'to open the CTE'); const q = query(); need(')', 'to close the CTE');
          ctes.push({ name, names, q, at });
        } while (take(','));
        if (!is('select') && !is('(')) fail(`After the CTEs comes the main SELECT, found ${show(cur())}`, cur(), is('with') ? 'Write WITH once and separate the CTEs with commas.' : '');
      }
      let q = setTerm();
      while (is('union') || is('except')) q = setOp(q, setTerm);
      if (take('order')) { need('by'); q.order = orderList(); }
      for (let i = 0; i < 2; i++) {
        if (take('limit')) { q.limit = cur().k === 'num' ? T[p++].v : take('all') ? null : fail(`LIMIT takes a number, found ${show(cur())}`, cur()); }
        if (take('offset')) { q.offset = cur().k === 'num' ? T[p++].v : fail(`OFFSET takes a number, found ${show(cur())}`, cur()); take('rows') || take('row'); }
      }
      if (ctes.length) q.ctes = ctes;
      q.s = s; q.e = prevEnd();
      return q;
    }
    function setOp(left, right) { const t = T[p++], all = !!take('all'); if (!all) take('distinct'); return { k: 'set', op: t.v, all, left, right: right(), at: t }; }
    function setTerm() { let q = core(); while (is('intersect')) q = setOp(q, core); return q; }   // INTERSECT binds tighter
    function core() {
      if (is('(')) { p++; const q = query(); need(')'); return q; }
      const s = cur().s;
      need('select', 'to start the query');
      const q = { k: 'select', s, distinct: !!take('distinct'), items: [], from: null, joins: [] };
      if (q.distinct && is('on')) fail('DISTINCT ON only exists in PostgreSQL and is not supported here', cur(), 'Use ROW_NUMBER() to keep one row per group. It works everywhere.');
      if (is('from')) fail('SELECT needs at least one column before FROM', cur(), 'Use * for every column.');
      do {
        const is0 = cur().s;
        if (is(',') || is('from') || cur().k === 'end') fail(`Expected a column, found ${show(cur())}`, cur(), 'Is there an extra comma?');
        if (take('*')) { q.items.push(node(is0, { star: true })); continue; }
        if (cur().k === 'id' && is('.', nxt()) && is('*', nxt(2))) { const t = cur().v; p += 3; q.items.push(node(is0, { star: true, t })); continue; }
        const x = expr(); let as = null;
        if (take('as')) as = ident('a name after AS'); else if (cur().k === 'id') as = T[p++].v;
        q.items.push(node(is0, { x, as }));
      } while (take(','));
      q.selEnd = prevEnd();
      if (take('from')) {
        q.from = source();
        for (;;) {
          const js = cur().s;
          if (take(',')) { q.joins.push(node(js, { type: 'cross', comma: true, src: source() })); continue; }
          let type = null;
          if (take('cross')) type = 'cross'; else if (take('inner')) type = 'inner';
          else if (is('left') || is('right') || is('full')) { type = T[p++].v; take('outer'); }
          if (!type && !is('join')) break;
          need('join'); const src2 = source(); let on = null, using = null;
          if (type !== 'cross') {
            if (take('on')) on = expr();
            else if (take('using')) { need('('); using = []; do using.push(ident('a column name')); while (take(',')); need(')'); }
            else fail('This JOIN has no ON condition', cur(), 'Say how the two tables match: ON orders.customer_id = customers.id');
          }
          q.joins.push(node(js, { type: type || 'inner', src: src2, on, using }));
        }
      }
      if (is('where')) { const s0 = T[p++].s; q.where = expr(); q.where.cs = s0; }
      if (is('group')) { const s0 = T[p++].s; need('by'); q.group = []; do q.group.push(expr()); while (take(',')); q.groupAt = { s: s0, e: prevEnd() }; }
      if (is('having')) { const s0 = T[p++].s; q.having = expr(); q.having.cs = s0; }
      if (is('qualify')) fail('PostgreSQL and SQL Server have no QUALIFY', cur(), 'Put the window function in a CTE, then filter on it in the outer WHERE.');
      if (is('where')) fail('WHERE comes before GROUP BY and ORDER BY', cur(), 'The written order is SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.');
      return q;
    }
    function source() {
      const s = cur().s;
      if (take('(')) {
        const q = query(); need(')'); take('as');
        if (cur().k !== 'id') fail('A subquery in FROM needs a name', cur(), 'Add one after the closing bracket: ) AS t');
        const as = ident('a name'); return node(s, { q, as });
      }
      const at = cur(), name = ident('a table name'); let as = null;
      if (take('as')) as = ident('a name after AS'); else if (cur().k === 'id') as = T[p++].v;
      return node(s, { name, as: as || name, at });
    }
    function orderList() {
      const out = [];
      do {
        const s = cur().s, x = expr(); let desc = false, nulls = null;
        if (take('desc')) desc = true; else take('asc');
        if (take('nulls')) nulls = take('first') ? 'first' : (need('last'), 'last');
        out.push(node(s, { x, desc, nulls }));
      } while (take(','));
      return out;
    }

    /* expressions, loosest first */
    const expr = () => or();
    function or() { const s = cur().s; let a = and(); while (take('or')) a = node(s, { k: 'or', a, b: and() }); return a; }
    function and() { const s = cur().s; let a = not(); while (take('and')) a = node(s, { k: 'and', a, b: not() }); return a; }
    function not() { const s = cur().s; if (take('not')) return node(s, { k: 'not', a: not() }); return compare(); }
    function compare() {
      const s = cur().s; let a = add();
      for (;;) {
        const t = cur();
        if (t.k === 'op' && ['=', '<>', '<', '<=', '>', '>='].includes(t.v)) {
          p++;
          if (is('=')) fail('SQL compares with a single =', cur());
          a = node(s, { k: 'cmp', op: t.v, a, b: add(), at: t }); continue;
        }
        if (take('is')) { const neg = !!take('not'), w = take('null') || take('true') || take('false') || (take('distinct') ? (need('from'), { v: 'distinct' }) : fail(`Expected NULL after IS, found ${show(cur())}`, cur())); a = node(s, { k: 'is', what: w.v, neg, a, b: w.v === 'distinct' ? add() : null }); a.e = prevEnd(); continue; }
        const neg = is('not') && ['in', 'between', 'like', 'ilike'].includes(nxt().v) && nxt().k === 'key' ? !!T[p++] : false;
        if (take('in')) {
          need('(', 'after IN');
          if (is('select') || is('with')) { const q = query(); need(')'); a = node(s, { k: 'insub', a, q, neg }); } else { const list = []; do list.push(expr()); while (take(',')); need(')'); a = node(s, { k: 'in', a, list, neg }); }
          continue;
        }
        if (take('between')) { const lo = add(); need('and', 'inside BETWEEN'); a = node(s, { k: 'between', a, lo, hi: add(), neg }); continue; }
        if (is('like') || is('ilike')) { const i = T[p++].v === 'ilike'; a = node(s, { k: 'like', a, b: add(), neg, i }); continue; }
        return a;
      }
    }
    function add() { const s = cur().s; let a = mul(); while (is('+') || is('-') || is('||')) { const t = T[p++]; a = node(s, { k: t.v === '||' ? 'cat' : 'math', op: t.v, a, b: mul(), at: t }); } return a; }
    function mul() { const s = cur().s; let a = unary(); while (is('*') || is('/') || is('%')) { const t = T[p++]; a = node(s, { k: 'math', op: t.v, a, b: unary(), at: t }); } return a; }
    function unary() { const s = cur().s; if (take('-')) return node(s, { k: 'neg', a: unary() }); if (take('+')) return unary(); return post(); }
    const TYPES = { int: 'int', integer: 'int', bigint: 'int', smallint: 'int', numeric: 'num', decimal: 'num', float: 'num', real: 'num', double: 'num', text: 'text', varchar: 'text', char: 'text', date: 'date', boolean: 'bool' };
    function typeName() {
      const t = cur(), n = ident('a type'); if (n === 'double' && cur().v === 'precision') p++;
      if (take('(')) { while (!take(')')) p++; }
      return TYPES[n] || fail(`Type ${n} is not supported here`, t, 'Use int, numeric, text, date or boolean.');
    }
    function post() { const s = cur().s; let a = atom(); while (take('::')) a = node(s, { k: 'cast', a, to: typeName() }); return a; }
    function over() {
      need('(', 'after OVER'); const s = prevEnd(), w = { part: [], order: [], frame: null };
      if (take('partition')) { need('by'); do w.part.push(expr()); while (take(',')); }
      if (take('order')) { need('by'); w.order = orderList(); }
      if (is('rows') || is('range')) {
        const mode = T[p++].v;
        const bound = () => {
          if (take('unbounded')) return { n: Infinity, dir: take('preceding') ? -1 : (need('following'), 1) };
          if (take('current')) { need('row'); return { n: 0, dir: 0 }; }
          const t = cur(); if (t.k !== 'num') fail(`Expected a frame bound, found ${show(t)}`, t, 'For example: ROWS BETWEEN 6 PRECEDING AND CURRENT ROW'); p++;
          if (mode === 'range') fail('RANGE with a number is not supported here', t, 'Use ROWS to count rows.');
          return { n: t.v, dir: take('preceding') ? -1 : (need('following'), 1) };
        };
        let lo, hi; if (take('between')) { lo = bound(); need('and'); hi = bound(); } else { lo = bound(); hi = { n: 0, dir: 0 }; }
        w.frame = { mode, lo, hi };
      }
      need(')', 'to close OVER'); w.text = src.slice(s, prevEnd() - 1); return w;
    }
    function atom() {
      const t = cur(), s = t.s;
      if (t.k === 'num') { p++; return node(s, { k: 'num', v: t.v, dec: t.dec }); }
      if (t.k === 'str') { p++; return node(s, { k: 'str', v: t.v }); }
      if (take('null')) return node(s, { k: 'null' });
      if (take('true')) return node(s, { k: 'bool', v: true });
      if (take('false')) return node(s, { k: 'bool', v: false });
      if (take('(')) { if (is('select') || is('with')) { const q = query(); need(')'); return node(s, { k: 'scalar', q }); } const x = expr(); need(')', 'to close the bracket'); return Object.assign(x, { s, e: prevEnd() }); }
      if (take('exists')) { need('('); const q = query(); need(')'); return node(s, { k: 'exists', q }); }
      if (take('case')) {
        const base = is('when') ? null : expr(), arms = []; let els = null;
        while (take('when')) { const c = expr(); need('then'); arms.push([c, expr()]); }
        if (!arms.length) fail('CASE needs at least one WHEN', cur());
        if (take('else')) els = expr(); need('end', 'to close CASE');
        return node(s, { k: 'case', base, arms, els });
      }
      if (take('cast')) { need('('); const a = expr(); need('as'); const to = typeName(); need(')'); return node(s, { k: 'cast', a, to }); }
      const callable = t.k === 'id' || (t.k === 'key' && ['left', 'right'].includes(t.v));
      if (callable && is('(', nxt())) return call();
      if (t.k === 'id' && t.v === 'date' && nxt().k === 'str') { p += 2; return node(s, { k: 'cast', a: { k: 'str', v: T[p - 1].v, s, e: prevEnd() }, to: 'date' }); }
      if (t.k === 'id' && t.v === 'interval' && nxt().k === 'str') {
        p += 2; const m = /^\s*(\d+)\s*(day|week|month|year)s?\s*$/.exec(T[p - 1].v);
        if (!m) fail('I can read intervals like \'7 days\', \'2 weeks\' or \'1 month\'', T[p - 1]);
        return node(s, { k: 'interval', n: +m[1], u: m[2] });
      }
      if (t.k === 'id' && t.v === 'current_date') fail('This lab has no "today": its data is fixed', t, "Write the date you mean: DATE '2026-03-07'");
      if (t.k === 'id' || (t.k === 'key' && SOFT.has(t.v))) {
        p++;
        if (take('.')) { const c = ident('a column name after the dot'); return node(s, { k: 'col', t: t.v, n: c }); }
        return node(s, { k: 'col', t: null, n: t.v, quoted: t.q });
      }
      return fail(`Expected a value or a column, found ${show(t)}`, t, t.k === 'key' ? 'Is something missing just before it?' : '');
    }
    function call() {
      const t = T[p++], s = t.s, f = { k: 'fn', name: t.v, args: [], star: false, distinct: false }; need('(');
      if (f.name === 'extract') { f.args.push({ k: 'str', v: ident('a part such as month') }); need('from'); f.args.push(expr()); need(')'); return node(s, f); }
      if (take('*')) f.star = true;
      else if (!is(')')) { f.distinct = !!take('distinct'); do f.args.push(expr()); while (take(',')); }
      need(')', `to close ${f.name.toUpperCase()}(`);
      if (take('filter')) { need('('); need('where'); f.filter = expr(); need(')'); }
      if (take('over')) f.over = over();
      return node(s, f);
    }

    const q = query(); take(';');
    if (cur().k !== 'end') fail(`I expected the query to end here, found ${show(cur())}`, cur(), is('where') || is('group') || is('join') ? 'The written order is SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.' : is('select') ? 'Run one query at a time.' : '');
    return q;
  }

  /* ================= values ================= */
  const DAY = 864e5, isDate = s => /^\d{4}-\d\d-\d\d$/.test(s) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
  const toDays = s => Date.parse(s + 'T00:00:00Z') / DAY, fromDays = n => new Date(n * DAY).toISOString().slice(0, 10);
  const safeDate = s => { try { return isDate(s); } catch (e) { return false; } };
  function shift(d, n, u) {
    if (u === 'day') return fromDays(toDays(d) + n); if (u === 'week') return fromDays(toDays(d) + 7 * n);
    const [y, m, dd] = d.split('-').map(Number), t = y * 12 + m - 1 + n * (u === 'year' ? 12 : 1), yy = Math.floor(t / 12), mm = t % 12;
    return fromDays(Date.UTC(yy, mm, Math.min(dd, new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate())) / DAY);
  }
  const cmp = (a, b) => a === b ? 0 : a < b ? -1 : 1;
  const and3 = (a, b) => a === false || b === false ? false : a == null || b == null ? null : true;
  const or3 = (a, b) => a === true || b === true ? true : a == null || b == null ? null : false;
  const not3 = a => a == null ? null : !a;
  const keyOf = vs => vs.map(v => v === null ? '\u0000N' : typeof v + ':' + v).join('\u0001');
  const roundTo = (x, n) => { const f = Math.pow(10, n), y = Math.abs(x) * f; return Math.sign(x) * Math.floor(y + 0.5 + 1e-9) / f; };
  const isNum = t => t === 'int' || t === 'num' || t === 'null';
  const AGG = new Set(['count', 'sum', 'avg', 'min', 'max', 'string_agg', 'bool_or', 'bool_and']);
  const WIN = new Set(['row_number', 'rank', 'dense_rank', 'ntile', 'lag', 'lead', 'first_value', 'last_value', 'percent_rank', 'cume_dist']);

  function aggregate(f, vals) {   // vals: one entry per row, already filtered; null means SQL NULL. COUNT(*) passes 1s.
    let v = vals.filter(x => x !== null);
    if (f.distinct) { const seen = new Set(); v = v.filter(x => !seen.has(x) && seen.add(x)); }
    if (f.name === 'count') return v.length;
    if (!v.length) return null;
    switch (f.name) {
      case 'sum': return tidy(v.reduce((a, b) => a + b, 0));
      case 'avg': return v.reduce((a, b) => a + b, 0) / v.length;
      case 'min': return v.reduce((a, b) => cmp(b, a) < 0 ? b : a);
      case 'max': return v.reduce((a, b) => cmp(b, a) > 0 ? b : a);
      case 'string_agg': return v.join(f.sep);
      case 'bool_or': return v.some(Boolean);
      default: return v.every(Boolean);
    }
  }
  const tidy = x => Math.abs(x) < 1e15 ? +x.toFixed(9) : x;   // 0.1 + 0.2 is 0.3 in a database's numeric type

  /* ================= planner ================= */
  const FN = {   // name: [min args, max args, result type (or a function of the argument types), implementation]
    coalesce: [1, 9, ts => ts.find(t => t !== 'null') === 'int' && ts.includes('num') ? 'num' : ts.find(t => t !== 'null') || 'null', null],
    nullif: [2, 2, ts => ts[0], (a, b) => a !== null && a === b ? null : a, true],
    abs: [1, 1, ts => ts[0], Math.abs], round: [1, 2, () => 'num', (x, n) => roundTo(x, n || 0)],
    ceil: [1, 1, () => 'int', Math.ceil], floor: [1, 1, () => 'int', Math.floor],
    upper: [1, 1, () => 'text', s => s.toUpperCase()], lower: [1, 1, () => 'text', s => s.toLowerCase()], trim: [1, 1, () => 'text', s => s.replace(/^ +| +$/g, '')],
    length: [1, 1, () => 'int', s => s.length], concat: [1, 9, () => 'text', (...a) => a.filter(x => x !== null).join(''), true],
    substr: [2, 3, () => 'text', (s, a, n) => { const from = a - 1, to = n == null ? s.length : from + n; return s.slice(Math.max(0, from), Math.max(0, to)); }],
    left: [2, 2, () => 'text', (s, n) => n < 0 ? s.slice(0, n) : s.slice(0, n)], right: [2, 2, () => 'text', (s, n) => n === 0 ? '' : s.slice(-n)],
    replace: [3, 3, () => 'text', (s, a, b) => a === '' ? s : s.split(a).join(b)],
    greatest: [1, 9, ts => ts[0], (...a) => { a = a.filter(x => x !== null); return a.length ? a.reduce((x, y) => cmp(y, x) > 0 ? y : x) : null; }, true],
    least: [1, 9, ts => ts[0], (...a) => { a = a.filter(x => x !== null); return a.length ? a.reduce((x, y) => cmp(y, x) < 0 ? y : x) : null; }, true],
    date_trunc: [2, 2, () => 'date', (u, d) => u === 'month' ? d.slice(0, 8) + '01' : u === 'year' ? d.slice(0, 5) + '01-01' : u === 'week' ? fromDays(toDays(d) - (toDays(d) + 3) % 7) : u === 'day' ? d : fail(`DATE_TRUNC does not know '${u}' here`, 0, 'Use day, week, month or year.')],
    extract: [2, 2, () => 'int', (u, d) => ({ year: +d.slice(0, 4), month: +d.slice(5, 7), day: +d.slice(8), dow: (toDays(d) + 4) % 7, isodow: (toDays(d) + 3) % 7 + 1 })[u] ?? fail(`EXTRACT does not know ${u} here`, 0, 'Use year, month, day, dow or isodow.')]
  };
  FN.substring = FN.substr; FN.ceiling = FN.ceil; FN.ltrim = FN.trim; FN.char_length = FN.length;
  delete FN.ltrim;

  function near(word, list) {   // a close spelling, for "did you mean"
    const d = (a, b) => { const r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let prev = r[0]; r[0] = i; for (let j = 1; j <= b.length; j++) { const t = r[j]; r[j] = Math.min(r[j] + 1, r[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } } return r[b.length]; };
    const best = list.map(w => [d(word, w), w]).sort((a, b) => a[0] - b[0])[0];
    return best && best[0] <= Math.max(1, Math.floor(word.length / 3)) ? best[1] : null;
  }

  function planner(src, db, notes) {
    const textOf = n => src.slice(n.s, n.e).replace(/\s+/g, ' ');
    const note = (id, msg) => { if (!notes.some(n => n.id === id)) notes.push({ id, msg }); };

    // scope: { cols: [{ name, type, src, pk }], up: outer scope }
    function find(scope, n) {
      for (let up = 0, sc = scope; sc; sc = sc.up, up++) {
        const hits = [];
        sc.cols.forEach((c, i) => { if (c.name === n.n && (!n.t || c.src === n.t) && !c.hide) hits.push(i); });
        if (hits.length > 1) fail(`"${n.n}" is in more than one table`, n, `Say which one: ${hits.map(i => sc.cols[i].src + '.' + n.n).join(' or ')}`);
        if (hits.length) { sc.cols[hits[0]].used = true; return { up, i: hits[0], c: sc.cols[hits[0]] }; }   // used: the lab hides columns a query never touches
      }
      return null;
    }
    function missing(scope, n, cx) {
      const all = []; for (let sc = scope; sc; sc = sc.up) all.push(...sc.cols);
      const srcs = [...new Set(all.map(c => c.src))];
      if (n.t && !srcs.includes(n.t)) fail(`There is no table called "${n.t}" in this query`, n, srcs.length ? `Here you have: ${srcs.join(', ')}` : '');
      if (n.quoted) fail(`There is no column "${n.n}"`, n, `Double quotes mean a name. Text goes in single quotes: '${n.n}'`);
      if (cx.aliases && cx.aliases.has(n.n) && cx.clause) {
        fail(`${cx.clause} cannot see "${n.n}" yet`, n, cx.clause === 'HAVING' ? `HAVING runs before SELECT names things. Repeat the expression: ${cx.aliases.get(n.n)}` : `${cx.clause} runs before SELECT, so the name does not exist at that point. Repeat the expression, or put the query in a CTE.`);
      }
      const guess = near(n.n, [...new Set(all.filter(c => !n.t || c.src === n.t).map(c => c.name))]);
      return fail(`There is no column "${n.n}"${n.t ? ` in ${n.t}` : ''}`, n, guess ? `Did you mean ${guess}?` : all.length ? `You can use: ${[...new Set(all.filter(c => !n.t || c.src === n.t).map(c => c.name))].slice(0, 12).join(', ')}` : 'This query has no FROM.');
    }
    // a signature that is equal when two expressions mean the same thing, used to match SELECT with GROUP BY
    function sig(n, scope) {
      if (!n || typeof n !== 'object') return JSON.stringify(n);
      if (n.k === 'col') { const h = find(scope, n); return h ? `@${h.up}.${h.i}` : `?${n.t}.${n.n}`; }
      return '{' + Object.keys(n).filter(k => !['s', 'e', 'cs', 'at', 'text'].includes(k)).sort().map(k => k + ':' + (Array.isArray(n[k]) ? '[' + n[k].map(x => sig(x, scope)).join() + ']' : sig(n[k], scope))).join() + '}';
    }

    /* cx: { scope, aggs: null | [], wins: null | [], group: null | { sigs, pkSrcs }, clause, aliases, inAgg }
       comp() returns { f: env => value, t: type }. env: { row, up, aggs, keys, wins } */
    function comp(n, cx) {
      const sc = cx.scope, c = x => comp(x, cx);
      if (cx.group && !cx.inAgg && n.k !== 'num' && n.k !== 'str') { const i = cx.group.sigs.indexOf(sig(n, sc)); if (i >= 0) { const t = cx.group.types[i]; return { f: env => env.keys[i], t }; } }
      switch (n.k) {
        case 'num': return { f: () => n.v, t: n.dec ? 'num' : 'int' };
        case 'str': return { f: () => n.v, t: 'str' };            // an untyped literal: fits text and dates
        case 'null': return { f: () => null, t: 'null' };
        case 'bool': return { f: () => n.v, t: 'bool' };
        case 'interval': return fail('An interval can only be added to or taken from a date', n);
        case 'col': {
          const h = find(sc, n) || missing(sc, n, cx);
          if (cx.group && !cx.inAgg && h.up === 0 && !cx.group.pkSrcs.has(h.c.src)) {
            fail(`"${textOf(n)}" is not in GROUP BY`, n, `After GROUP BY there is one row per group, but a group can hold many values of ${n.n}. Add it to GROUP BY, or collapse it: MAX(${textOf(n)}), COUNT(${textOf(n)}), ...`);
          }
          const { up, i } = h;
          if (up === 0) return { f: env => env.row[i], t: h.c.type, col: h.c };
          return { f: env => { for (let k = 0; k < up; k++) env = env.up; return env.row[i]; }, t: h.c.type, col: h.c };
        }
        case 'neg': { const a = num(c(n.a), n.a); return { f: e => { const v = a.f(e); return v === null ? null : -v; }, t: a.t }; }
        case 'not': { const a = bool(c(n.a), n.a); return { f: e => not3(a.f(e)), t: 'bool' }; }
        case 'and': { const a = bool(c(n.a), n.a), b = bool(c(n.b), n.b); return { f: e => { const x = a.f(e); return x === false ? false : and3(x, b.f(e)); }, t: 'bool' }; }
        case 'or': { const a = bool(c(n.a), n.a), b = bool(c(n.b), n.b); return { f: e => { const x = a.f(e); return x === true ? true : or3(x, b.f(e)); }, t: 'bool' }; }
        case 'cmp': {
          const a = c(n.a), b = c(n.b); same(a, b, n);
          if (n.a.k === 'null' || n.b.k === 'null') note('eq-null', `\`${textOf(n)}\` is never true. Any comparison with NULL gives NULL, so no row passes. Use IS NULL or IS NOT NULL.`);
          const op = { '=': r => r === 0, '<>': r => r !== 0, '<': r => r < 0, '<=': r => r <= 0, '>': r => r > 0, '>=': r => r >= 0 }[n.op];
          return { f: e => { const x = a.f(e), y = b.f(e); return x === null || y === null ? null : op(cmp(x, y)); }, t: 'bool' };
        }
        case 'is': {
          const a = c(n.a);
          if (n.what === 'distinct') { const b = c(n.b); same(a, b, n); return { f: e => (a.f(e) !== b.f(e)) !== n.neg, t: 'bool' }; }
          const want = n.what === 'null' ? null : n.what === 'true'; return { f: e => (a.f(e) === want) !== n.neg, t: 'bool' };
        }
        case 'in': { const a = c(n.a), list = n.list.map(x => { const b = c(x); same(a, b, n); return b; }); return { f: e => { const r = isIn(a.f(e), list.map(x => x.f(e))); return n.neg ? not3(r) : r; }, t: 'bool' }; }
        case 'insub': {
          const a = c(n.a), q = plan(n.q, cx.ctes, sc);
          if (q.cols.length !== 1) fail(`The subquery after IN must return one column, this one returns ${q.cols.length}`, n.q);
          same(a, { t: q.cols[0].type }, n);
          return { f: e => {
            const vals = q.exec(e).rows.map(r => r.out[0]);
            if (n.neg && vals.includes(null)) note('not-in-null', 'The list after NOT IN contains a NULL, so no row can pass: SQL cannot be sure the value is missing from a list with an unknown in it. Use NOT EXISTS.');
            const r = isIn(a.f(e), vals); return n.neg ? not3(r) : r;
          }, t: 'bool' };
        }
        case 'exists': { const q = plan(n.q, cx.ctes, sc); return { f: e => q.exec(e).rows.length > 0, t: 'bool' }; }
        case 'scalar': {
          const q = plan(n.q, cx.ctes, sc);
          if (q.cols.length !== 1) fail(`A subquery used as a value must return one column, this one returns ${q.cols.length}`, n);
          return { f: e => { const r = q.exec(e).rows; if (r.length > 1) fail(`This subquery is used as a single value but returned ${r.length} rows`, n, 'Use IN, or make it return one row with an aggregate or LIMIT 1.'); return r.length ? r[0].out[0] : null; }, t: q.cols[0].type };
        }
        case 'between': { const a = c(n.a), lo = c(n.lo), hi = c(n.hi); same(a, lo, n); same(a, hi, n); return { f: e => { const x = a.f(e), l = lo.f(e), h = hi.f(e); const r = and3(x === null || l === null ? null : cmp(x, l) >= 0, x === null || h === null ? null : cmp(x, h) <= 0); return n.neg ? not3(r) : r; }, t: 'bool' }; }
        case 'like': {
          const a = c(n.a), b = c(n.b); if (!/^(text|str|null)$/.test(a.t)) fail(`LIKE works on text, and ${textOf(n.a)} is ${typeWord(a.t)}`, n.a);
          return { f: e => { const x = a.f(e), y = b.f(e); if (x === null || y === null) return null; const r = new RegExp('^' + y.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '[\\s\\S]*').replace(/_/g, '[\\s\\S]') + '$', n.i ? 'i' : '').test(x); return r !== n.neg; }, t: 'bool' };
        }
        case 'cat': { const a = c(n.a), b = c(n.b); return { f: e => { const x = a.f(e), y = b.f(e); return x === null || y === null ? null : String(x) + String(y); }, t: 'text' }; }
        case 'math': return math(n, cx);
        case 'case': {
          const base = n.base && c(n.base), arms = n.arms.map(([w, v]) => [base ? c(w) : bool(c(w), w), c(v)]), els = n.els && c(n.els);
          if (base) arms.forEach(([w]) => same(base, w, n));
          const ts = [...arms.map(a => a[1].t), els ? els.t : 'null'], t = oneType(ts, n);
          return { f: e => { const b = base && base.f(e); for (const [w, v] of arms) { const x = w.f(e); if (base ? b !== null && x !== null && cmp(b, x) === 0 : x === true) return v.f(e); } return els ? els.f(e) : null; }, t };
        }
        case 'cast': {
          const a = c(n.a), bad = v => fail(`"${v}" is not a valid ${typeWord(n.to).replace(/^an? /, '')}`, n);
          return { f: e => {
            const v = a.f(e); if (v === null) return null;
            if (n.to === 'text') return String(v); if (n.to === 'date') return safeDate(String(v)) ? String(v) : bad(v);
            if (n.to === 'bool') return typeof v === 'boolean' ? v : /^(t|true|1)$/i.test(v) ? true : /^(f|false|0)$/i.test(v) ? false : bad(v);
            const x = typeof v === 'boolean' ? +v : typeof v === 'number' ? v : /^\s*[-+]?(\d+\.?\d*|\.\d+)\s*$/.test(v) ? +v : bad(v);
            return n.to === 'int' ? roundTo(x, 0) : x;
          }, t: n.to };
        }
        case 'fn': return fn(n, cx);
        default: return fail('I cannot run this expression', n);
      }
    }
    const typeWord = t => ({ int: 'a number', num: 'a number', text: 'text', str: 'text', date: 'a date', bool: 'true or false', null: 'NULL' })[t];
    const num = (x, n) => isNum(x.t) ? x : fail(`${textOf(n)} is ${typeWord(x.t)}, not a number`, n);
    const bool = (x, n) => x.t === 'bool' || x.t === 'null' ? x : fail(`${textOf(n)} is ${typeWord(x.t)}, not a condition`, n, 'A condition compares something, like amount > 50.');
    const family = t => t === 'int' ? 'num' : t;
    function same(a, b, n) {
      const x = family(a.t), y = family(b.t);
      if (x === y || x === 'null' || y === 'null') return;
      if ((x === 'str' && (y === 'text' || y === 'date')) || (y === 'str' && (x === 'text' || x === 'date'))) return;
      fail(`This compares ${typeWord(a.t)} with ${typeWord(b.t)}: ${textOf(n)}`, n, a.t === 'str' || b.t === 'str' ? "Numbers go without quotes: 50, not '50'." : '');
    }
    function oneType(ts, n) {
      const real = [...new Set(ts.filter(t => t !== 'null'))]; if (!real.length) return 'null';
      const fams = [...new Set(real.map(family))].filter(t => t !== 'str');
      if (fams.length > 1 || (fams[0] && real.includes('str') && !/text|date/.test(fams[0]))) fail('Every branch must return the same kind of value', n, `Here they return ${[...new Set(real.map(typeWord))].join(' and ')}.`);
      return fams[0] === 'num' ? (real.includes('num') ? 'num' : 'int') : fams[0] || 'text';
    }
    const isIn = (x, vals) => { if (!vals.length) return false; if (x === null) return null; let unknown = false; for (const v of vals) { if (v === null) unknown = true; else if (cmp(x, v) === 0) return true; } return unknown ? null : false; };

    function math(n, cx) {
      const iv = [n.a, n.b].find(x => x.k === 'interval');
      if (iv) {
        const d = comp(iv === n.b ? n.a : n.b, cx);
        if (d.t !== 'date' || (n.op !== '+' && (n.op !== '-' || iv === n.a))) fail('An interval can only be added to or taken from a date', n, "For example: ordered_on + INTERVAL '7 days'");
        const k = n.op === '-' ? -iv.n : iv.n; return { f: e => { const v = d.f(e); return v === null ? null : shift(v, k, iv.u); }, t: 'date' };
      }
      const a = comp(n.a, cx), b = comp(n.b, cx), f2 = g => e => { const x = a.f(e); if (x === null) return null; const y = b.f(e); return y === null ? null : g(x, y); };
      if (a.t === 'date' || b.t === 'date') {   // PostgreSQL dates: date - date is days, date +/- integer is a date
        if (n.op === '-' && a.t === 'date' && b.t === 'date') return { f: f2((x, y) => toDays(x) - toDays(y)), t: 'int' };
        if (a.t === 'date' && b.t === 'int' && (n.op === '+' || n.op === '-')) return { f: f2((x, y) => fromDays(toDays(x) + (n.op === '-' ? -y : y))), t: 'date' };
        if (b.t === 'date' && a.t === 'int' && n.op === '+') return { f: f2((x, y) => fromDays(toDays(y) + x)), t: 'date' };
        fail(`Dates cannot do this: ${textOf(n)}`, n, 'You can subtract two dates to get days, or add a whole number of days to a date.');
      }
      num(a, n.a); num(b, n.b);
      const int = a.t === 'int' && b.t === 'int', zero = () => fail('Division by zero', n, 'Wrap the divisor: x / NULLIF(y, 0) gives NULL instead of an error.');
      if (int && n.op === '/') note('int-div', `\`${textOf(n)}\` divides two whole numbers, so SQL drops the fraction: 1 / 2 is 0. Multiply by 1.0 first to keep it.`);
      const g = { '+': (x, y) => int ? x + y : tidy(x + y), '-': (x, y) => int ? x - y : tidy(x - y), '*': (x, y) => int ? x * y : tidy(x * y), '/': (x, y) => y === 0 ? zero() : int ? Math.trunc(x / y) : x / y, '%': (x, y) => y === 0 ? zero() : x % y }[n.op];
      return { f: f2(g), t: int ? 'int' : 'num' };
    }

    function fn(n, cx) {
      const name = n.name, up = name.toUpperCase();
      if (n.over) return windowFn(n, cx);
      if (WIN.has(name)) fail(`${up} needs an OVER clause`, n, `For example: ${up}(${/lag|lead|value/.test(name) ? 'amount' : name === 'ntile' ? '4' : ''}) OVER (ORDER BY ...)`);
      if (AGG.has(name)) {
        if (cx.inAgg) fail('An aggregate cannot sit inside another aggregate', n, 'Do the first one in a CTE, then aggregate its result.');
        if (!cx.aggs) fail(`${cx.clause || 'This clause'} cannot use ${up}`, n, cx.clause === 'WHERE' ? 'WHERE looks at one row at a time, before any groups exist. Filter groups with HAVING.' : 'Aggregates belong in SELECT, HAVING or ORDER BY.');
        const a = aggArgs(n, Object.assign({}, cx, { inAgg: true })), i = cx.aggs.length;
        cx.aggs.push(a); return { f: env => env.aggs[i], t: a.t };
      }
      const d = FN[name];
      if (!d) { const g = near(name, [...Object.keys(FN), ...AGG, ...WIN]); fail(`I don't know the function ${up}`, n, g ? `Did you mean ${g.toUpperCase()}?` : name === 'ifnull' || name === 'isnull' || name === 'nvl' ? 'The standard one is COALESCE(a, b).' : name === 'datediff' ? 'Subtract the dates instead: end_date - start_date gives days.' : name === 'if' ? 'Use CASE WHEN condition THEN a ELSE b END.' : ''); }
      if (n.star || n.args.length < d[0] || n.args.length > d[1]) fail(`${up} takes ${d[0] === d[1] ? d[0] : `${d[0]} to ${d[1]}`} value${d[1] === 1 ? '' : 's'}, not ${n.star ? '*' : n.args.length}`, n);
      const args = n.args.map(x => comp(x, cx)), t = d[2](args.map(a => a.t === 'str' ? 'text' : a.t));
      if (name === 'coalesce') { const t2 = oneType(args.map(a => a.t), n); return { f: e => { for (const a of args) { const v = a.f(e); if (v !== null) return v; } return null; }, t: t2 }; }
      if (/^(round|abs|ceil|ceiling|floor)$/.test(name)) args.forEach((a, i) => num(a, n.args[i]));
      if (/^(upper|lower|trim|length|substr|substring|left|right|replace|char_length)$/.test(name) && !/^(text|str|null)$/.test(args[0].t)) fail(`${up} works on text, and ${textOf(n.args[0])} is ${typeWord(args[0].t)}`, n);
      if (/^(date_trunc|extract)$/.test(name) && !/^(date|str|null)$/.test(args[1].t)) fail(`${up} needs a date`, n);
      const impl = d[3]; return { f: e => { const v = args.map(a => a.f(e)); return !d[4] && v.includes(null) ? null : impl(...v); }, t };
    }
    function aggArgs(n, cx) {
      const name = n.name, up = name.toUpperCase();
      if (n.star && name !== 'count') fail(`${up}(*) does not exist`, n, `Say which column: ${up}(amount)`);
      const want = name === 'string_agg' ? 2 : 1;
      if (!n.star && n.args.length !== want) fail(n.args.length ? `${up} takes ${want} value${want > 1 ? 's' : ''}` : `${up} needs a column, or * to count rows`, n);
      const a = n.star ? { f: () => 1, t: 'int' } : comp(n.args[0], cx), filter = n.filter && bool(comp(n.filter, cx), n.filter);
      if ((name === 'sum' || name === 'avg') && !isNum(a.t)) fail(`${up} adds numbers, and ${textOf(n.args[0])} is ${typeWord(a.t)}`, n);
      if (/^bool/.test(name)) bool(a, n.args[0]);
      const t = name === 'count' ? 'int' : name === 'avg' ? 'num' : name === 'string_agg' ? 'text' : a.t === 'str' ? 'text' : a.t;
      return { name, distinct: n.distinct, f: a.f, filter, t, sep: name === 'string_agg' && n.args[1].k === 'str' ? n.args[1].v : ',', text: textOf(n) };
    }
    const runAgg = (a, envs) => aggregate(a, envs.filter(e => !a.filter || a.filter.f(e) === true).map(a.f));

    function windowFn(n, cx) {
      const name = n.name, up = name.toUpperCase();
      if (!cx.wins || cx.inAgg) fail(`${cx.inAgg ? 'An aggregate' : cx.clause || 'This clause'} cannot contain a window function`, n, cx.clause === 'WHERE' || cx.clause === 'HAVING' ? `${cx.clause} runs before window functions are computed. Put the window function in a CTE, then filter in the outer WHERE.` : 'Compute it in a CTE first.');
      if (!AGG.has(name) && !WIN.has(name)) fail(`${up} is not a window function`, n);
      if (n.distinct) fail('DISTINCT is not allowed in a window function', n);
      const inner = Object.assign({}, cx, { wins: null, clause: 'A window function' });
      const w = n.over, part = w.part.map(x => comp(x, inner)), order = w.order.map(o => Object.assign({ x: comp(o.x, inner) }, { desc: o.desc, nulls: o.nulls }));
      const job = { name, part, order, frame: w.frame, text: textOf(n), partText: w.part.map(textOf), orderText: w.order.map(textOf) };
      if (!order.length && /^(row_number|rank|dense_rank|lag|lead|ntile)$/.test(name)) note('win-order', `${up} without ORDER BY inside OVER numbers rows in no guaranteed order.`);
      let t = 'int';
      if (AGG.has(name)) { job.agg = aggArgs(n, inner); t = job.agg.t; } else {
        job.args = n.args.map(x => comp(x, inner));
        const want = { lag: [1, 3], lead: [1, 3], first_value: [1, 1], last_value: [1, 1], ntile: [1, 1] }[name] || [0, 0];
        if (n.star || n.args.length < want[0] || n.args.length > want[1]) fail(want[1] ? `${up} needs ${want[0]} value${want[1] > 1 ? ` (and at most ${want[1]})` : ''}` : `${up}() takes nothing inside its brackets`, n, want[1] ? '' : 'Say what to rank by inside OVER: OVER (ORDER BY amount DESC)');
        if (/lag|lead|value/.test(name)) t = job.args[0].t === 'str' ? 'text' : job.args[0].t; if (/percent|cume/.test(name)) t = 'num';
        if (name === 'last_value' && order.length && !w.frame) note('last-value', 'LAST_VALUE with the default frame stops at the current row, so it returns the current row. Add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.');
      }
      if (AGG.has(name) && order.length && !w.frame) job.defaultFrame = true;
      const i = cx.wins.length; cx.wins.push(job); job.t = t;
      return { f: env => env.wins[i], t };
    }
    const bySort = order => (a, b) => {
      for (let i = 0; i < order.length; i++) {
        const x = a[i], y = b[i], o = order[i]; if (x === y) continue;
        const nullsFirst = o.nulls ? o.nulls === 'first' : o.desc;     // PostgreSQL: NULL counts as larger than everything
        if (x === null) return nullsFirst ? -1 : 1; if (y === null) return nullsFirst ? 1 : -1;
        return (o.desc ? -1 : 1) * cmp(x, y);
      }
      return 0;
    };
    function runWindow(job, envs) {
      const parts = new Map(), out = new Array(envs.length), partOf = new Array(envs.length);
      envs.forEach((e, i) => { const k = keyOf(job.part.map(p => p.f(e))); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(i); });
      let pi = 0, ties = false;
      parts.forEach(ix => {
        const keys = new Map(ix.map(i => [i, job.order.map(o => o.x.f(envs[i]))])), by = bySort(job.order);
        ix.sort((a, b) => by(keys.get(a), keys.get(b)) || a - b);
        const peer = ix.map((v, k) => k > 0 && by(keys.get(ix[k - 1]), keys.get(v)) === 0), n = ix.length;
        if (job.order.length && peer.some(Boolean)) ties = true;
        const start = k => { while (peer[k]) k--; return k; }, end = k => { while (k + 1 < n && peer[k + 1]) k++; return k; };
        let dense = 0;
        ix.forEach((i, k) => {
          if (!peer[k]) dense++;
          partOf[i] = pi;
          const f = job.frame || { mode: 'range', lo: { n: Infinity, dir: -1 }, hi: job.order.length ? { n: 0, dir: 0 } : { n: Infinity, dir: 1 } };
          const edge = (b, low) => b.n === Infinity ? (b.dir < 0 ? 0 : n - 1) : b.dir === 0 ? (f.mode === 'range' ? (low ? start(k) : end(k)) : k) : k + b.dir * b.n;
          const lo = Math.max(0, edge(f.lo, true)), hi = Math.min(n - 1, edge(f.hi, false));
          const arg = (j, e) => job.args[j] ? job.args[j].f(e) : undefined;
          switch (job.name) {
            case 'row_number': out[i] = k + 1; break;
            case 'rank': out[i] = start(k) + 1; break;
            case 'dense_rank': out[i] = dense; break;
            case 'percent_rank': out[i] = n === 1 ? 0 : start(k) / (n - 1); break;
            case 'cume_dist': out[i] = (end(k) + 1) / n; break;
            case 'ntile': { const b = arg(0, envs[i]), q = Math.floor(n / b), r = n % b; out[i] = k < r * (q + 1) ? Math.floor(k / (q + 1)) + 1 : r + Math.floor((k - r * (q + 1)) / (q || 1)) + 1; break; }
            case 'lag': case 'lead': { const d = job.args[1] ? arg(1, envs[i]) : 1, j = k + (job.name === 'lag' ? -d : d); out[i] = j >= 0 && j < n ? arg(0, envs[ix[j]]) : job.args[2] ? arg(2, envs[i]) : null; break; }
            case 'first_value': out[i] = lo <= hi ? arg(0, envs[ix[lo]]) : null; break;
            case 'last_value': out[i] = lo <= hi ? arg(0, envs[ix[hi]]) : null; break;
            default: out[i] = runAgg(job.agg, lo <= hi ? ix.slice(lo, hi + 1).map(j => envs[j]) : []);
          }
        });
        pi++;
      });
      if (ties && job.defaultFrame) note('range-ties', `\`${job.text}\`: rows that tie in ORDER BY share one total, because the default frame is RANGE. Add ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, or a tie-breaker, for a true row-by-row total.`);
      if (ties && job.name === 'row_number') note('rownum-ties', `\`${job.text}\`: some rows tie in ORDER BY, so which one gets number 1 is up to the database. Add a tie-breaker such as the id.`);
      return { out, partOf, order: [...parts.values()].flat() };
    }

    /* A plan is { cols, exec(outerEnv, trace, label) } and exec returns { rows: [{ id, out }] }.
       Every row keeps an id made from the rows it came from, so the lab can follow it from stage to stage. */
    function plan(q, ctes, up) {
      let scopeCtes = ctes || {}; const prep = [];
      (q.ctes || []).forEach(c => {
        if (scopeCtes[c.name] && Object.prototype.hasOwnProperty.call(scopeCtes, c.name)) fail(`There are two CTEs called "${c.name}"`, c.at);
        const pl = plan(c.q, scopeCtes, up); if (c.names && c.names.length !== pl.cols.length) fail(`${c.name} names ${c.names.length} columns but its query returns ${pl.cols.length}`, c.at);
        const entry = { cols: pl.cols.map((x, i) => Object.assign({}, x, { name: c.names ? c.names[i] : x.name })), rows: null };
        prep.push((env, trace) => { entry.rows = pl.exec(env, trace, c.name).rows; });
        scopeCtes = Object.create(scopeCtes); scopeCtes[c.name] = entry;
      });
      const body = q.k === 'set' ? planSet(q, scopeCtes, up) : planSelect(q, scopeCtes, up);
      return { cols: body.cols, exec: (env, trace, label) => { prep.forEach(f => f(env, trace)); return body.exec(env, trace, label); } };
    }

    function planSet(q, ctes, up) {
      const L = plan(q.left, ctes, up), R = plan(q.right, ctes, up), name = q.op.toUpperCase() + (q.all ? ' ALL' : '');
      if (L.cols.length !== R.cols.length) fail(`${name} needs the same number of columns on both sides, here ${L.cols.length} and ${R.cols.length}`, q.at);
      const cols = L.cols.map((c, i) => ({ name: c.name, type: oneType([c.type, R.cols[i].type], q.at) }));
      const order = (q.order || []).map(o => ({ i: outputIndex(o.x, cols, true), desc: o.desc, nulls: o.nulls }));
      return { cols, exec(env, trace, label) {
        const l = L.exec(env, trace, label).rows.map(r => ({ id: 'A' + r.id, out: r.out })), r = R.exec(env, trace, label).rows.map(x => ({ id: 'B' + x.id, out: x.out }));
        let rows;
        if (q.op === 'union') rows = [...l, ...r];
        else { const left = new Map(); r.forEach(x => { const k = keyOf(x.out); left.set(k, (left.get(k) || 0) + 1); }); rows = l.filter(x => { const k = keyOf(x.out), n = left.get(k) || 0; if (q.all && n) left.set(k, n - 1); return (n > 0) === (q.op === 'intersect'); }); }
        if (!q.all) { const seen = new Set(); rows = rows.filter(x => { const k = keyOf(x.out); return !seen.has(k) && seen.add(k); }); }
        if (trace) trace.push({ kind: 'set', title: name, sql: name, label, cols, rows: rows.map(x => ({ id: x.id, cells: x.out })), inCount: l.length + r.length, outCount: rows.length });
        return { rows: finish(rows, q, order, o => x => x.out[o.i], cols, trace, label) };
      } };
    }
    function outputIndex(x, cols, must) {
      if (x.k === 'num' && !x.dec) { if (x.v < 1 || x.v > cols.length) fail(`There is no column number ${x.v}; SELECT returns ${cols.length}`, x); return x.v - 1; }
      if (x.k === 'col' && !x.t) { const i = cols.findIndex(c => c.name === x.n); if (i >= 0) return i; }
      if (must) fail('After UNION, INTERSECT or EXCEPT, ORDER BY can only use output column names or numbers', x); return -1;
    }
    // ORDER BY, OFFSET and LIMIT, shared by plain and combined queries
    function finish(rows, q, order, keyFn, cols, trace, label) {
      const draw = rs => rs.map(r => ({ id: r.id, cells: r.out }));
      if (order.length) {
        const keys = order.map(keyFn), by = bySort(order), dec = rows.map((r, i) => ({ r, i, k: keys.map(f => f(r)) })); dec.sort((a, b) => by(a.k, b.k) || a.i - b.i); rows = dec.map(d => d.r);
        if (trace) trace.push({ kind: 'order', title: 'ORDER BY', sql: src.slice(q.order[0].s, q.order[q.order.length - 1].e), label, cols, rows: draw(rows), inCount: rows.length, outCount: rows.length, keys: order.map(o => o.i).filter(i => i >= 0) });
      }
      if (q.limit != null || q.offset) {
        const from = q.offset || 0, to = q.limit == null ? rows.length : from + q.limit, kept = rows.slice(from, to);
        if (trace) trace.push({ kind: 'limit', title: 'LIMIT', sql: `${q.limit == null ? '' : 'LIMIT ' + q.limit}${q.offset ? ' OFFSET ' + q.offset : ''}`.trim(), label, cols, rows: draw(rows).map((r, i) => Object.assign(r, { keep: i >= from && i < to })), inCount: rows.length, outCount: kept.length });
        if (!order.length) note('limit-order', 'LIMIT without ORDER BY returns whichever rows come first. The database may pick different ones each time.');
        rows = kept;
      }
      return rows;
    }

    function planSource(s, ctes, up) {
      if (s.q) { const pl = plan(s.q, ctes, up); dupNames(pl.cols, s); return { alias: s.as, cols: pl.cols, get: (env, trace) => pl.exec(env, trace, s.as).rows.map(r => [r.id, r.out]) }; }
      const cte = ctes[s.name];
      if (cte) return { alias: s.as, cols: cte.cols, get: () => cte.rows.map(r => [r.id, r.out]), from: s.name };
      const t = Object.prototype.hasOwnProperty.call(db, s.name) ? db[s.name] : null;
      if (!t) { const all = [...Object.keys(db), ...(function names(o) { const r = []; for (const k in o) r.push(k); return r; })(ctes)], g = near(s.name, all); fail(`There is no table called "${s.name}"`, s.at, g ? `Did you mean ${g}?` : `You have: ${all.join(', ')}`); }
      return { alias: s.as, from: s.name, pk: t.pk, cols: t.cols.map(([name, type]) => ({ name, type })), get: () => t.rows.map((r, i) => [t.pk ? r[t.cols.findIndex(c => c[0] === t.pk)] : i + 1, r]) };
    }
    const dupNames = (cols, at) => { const seen = new Set(); cols.forEach(c => { if (seen.has(c.name)) c.dup = true; seen.add(c.name); }); return at; };

    function planSelect(q, ctes, up) {
      const scope = { cols: [], up };
      const sources = [], addSource = s => {
        const so = planSource(s, ctes, up); if (sources.some(x => x.alias === so.alias)) fail(`Two tables are both called "${so.alias}"`, s, 'Give one of them another name: FROM orders o JOIN orders o2 ON ...');
        so.off = scope.cols.length; sources.push(so); so.cols.forEach(c => scope.cols.push({ name: c.name, type: c.type, src: so.alias, pk: so.pk === c.name })); return so;
      };
      const base = { scope, ctes, aggs: null, wins: null, group: null };
      const aliases = new Map(q.items.filter(i => i.as).map(i => [i.as, textOf(i.x)]));
      if (q.from) addSource(q.from);
      const joins = q.joins.map(j => {
        const so = addSource(j.src); let on = null, eq = null;
        if (j.using) j.using.forEach(nm => {
          const l = scope.cols.findIndex((c, i) => i < so.off && c.name === nm && !c.hide), r = scope.cols.findIndex((c, i) => i >= so.off && c.name === nm);
          if (l < 0 || r < 0) fail(`USING (${nm}) needs "${nm}" in both tables`, j); const prev = on;
          if (j.type !== 'inner' && j.type !== 'left') fail('USING works with INNER and LEFT JOIN here', j, 'Use ON for the others.');
          const f = e => e.row[l] === null || e.row[r] === null ? null : e.row[l] === e.row[r]; on = { f: prev ? e => and3(prev.f(e), f(e)) : f }; scope.cols[r].hide = true;
        });
        if (j.on) { on = bool(comp(j.on, Object.assign({}, base, { clause: 'ON', aliases })), j.on); eq = keyPair(j.on, scope, so); }
        return { j, so, on, width: scope.cols.length, eq, text: textOf(j).replace(/^,\s*/, 'CROSS JOIN ') };
      });
      const where = q.where && bool(comp(q.where, Object.assign({}, base, { clause: 'WHERE', aliases })), q.where);
      if (where) joins.forEach(J => { if (J.j.type === 'left') { const c = nullRejected(q.where, scope, J.so); if (c) note('left-inner', `WHERE filters on \`${c}\`, a column of the optional side of your LEFT JOIN. Unmatched rows have NULL there, so WHERE removes them and the join acts like an INNER JOIN. Move the condition into ON to keep them.`); } });

      // items, with * expanded
      const items = [];
      q.items.forEach(it => {
        if (!it.star) { items.push(it); return; }
        if (!sources.length) fail('SELECT * needs a FROM', it); let any = false;
        scope.cols.forEach((c, i) => { if (!c.hide && (!it.t || c.src === it.t)) { any = true; items.push({ x: { k: 'col', t: c.src, n: c.name, s: it.s, e: it.e }, as: null, name: c.name }); } });
        if (!any) fail(`There is no table called "${it.t}" in this query`, it);
      });
      const hasAgg = n => !!n && typeof n === 'object' && ((n.k === 'fn' && AGG.has(n.name) && !n.over) || Object.keys(n).some(k => k !== 'q' && (Array.isArray(n[k]) ? n[k].some(x => Array.isArray(x) ? x.some(hasAgg) : hasAgg(x)) : k !== 'at' && hasAgg(n[k]))));
      const grouped = !!q.group || !!q.having || items.some(i => hasAgg(i.x)) || (q.order || []).some(o => hasAgg(o.x));
      let group = null, keys = [];
      if (grouped) {
        const gx = (q.group || []).map(g => {
          if (g.k === 'num' && !g.dec) return (items[g.v - 1] || fail(`There is no column number ${g.v} in SELECT`, g)).x;
          if (g.k === 'col' && !g.t && !find(scope, g)) { const it = items.find(i => i.as === g.n); if (it) return it.x; } return g;
        });
        gx.forEach(g => { if (hasAgg(g)) fail('GROUP BY cannot contain an aggregate', g, 'Group by plain columns, then aggregate in SELECT.'); });
        keys = gx.map(g => Object.assign(comp(g, Object.assign({}, base, { clause: 'GROUP BY', aliases })), { text: textOf(g) }));
        // grouping by a table's primary key fixes every other column of that table (PostgreSQL allows this)
        const pkSrcs = new Set(gx.filter(g => g.k === 'col').map(g => find(scope, g)).filter(h => h && h.up === 0 && h.c.pk).map(h => h.c.src));
        group = { sigs: gx.map(g => sig(g, scope)), types: keys.map(k => k.t), pkSrcs };
      }
      const aggs = grouped ? [] : null, wins = [], cx = Object.assign({}, base, { aggs, group });
      const having = q.having && bool(comp(q.having, Object.assign({}, cx, { clause: 'HAVING', aliases })), q.having);
      const sel = items.map(it => { const n0 = wins.length, c = comp(it.x, Object.assign({}, cx, { wins, clause: '' })); return Object.assign(c, { name: it.name || it.as || (it.x.k === 'col' ? it.x.n : it.x.k === 'fn' ? it.x.name : it.x.k === 'case' ? 'case' : it.x.k === 'cast' && it.x.a.k === 'col' ? it.x.a.n : '?column?'), text: textOf(it.x), win: wins.length > n0 }); });
      const cols = sel.map(s => ({ name: s.name, type: s.t === 'str' || s.t === 'null' ? 'text' : s.t }));
      const order = (q.order || []).map(o => {
        let i = outputIndex(o.x, cols, false); if (i < 0) { const sg = sig(o.x, scope); i = items.findIndex(it => sig(it.x, scope) === sg); }
        if (i < 0 && q.distinct) fail('With DISTINCT, ORDER BY can only use columns that are in SELECT', o);
        return { i, f: i < 0 ? comp(o.x, Object.assign({}, cx, { wins, clause: 'ORDER BY' })).f : null, desc: o.desc, nulls: o.nulls };
      });
      const srcCols = () => scope.cols.map(c => ({ name: c.name, type: c.type, src: c.src, used: !!(c.used || c.pk) }));
      const called = text => { const it = items.find(x => x.as && textOf(x.x) === text); return it ? it.as : text; };   // show COUNT(*) AS n as n
      const tableOf = s => s.from && s.from !== s.alias ? `${s.from} ${s.alias}` : s.alias;

      return { cols, exec(outer, trace, label) {
        const add = s => { if (trace) trace.push(Object.assign({ label }, s)); };
        const env = (row, o) => Object.assign({ row, up: outer }, o);
        // FROM
        let rows = [{ id: '1', row: [] }];
        if (sources.length) {
          const s0 = sources[0]; rows = s0.get(outer, trace).map(([id, r]) => ({ id: String(id), row: r.slice() }));
          add({ kind: 'from', title: 'FROM', sql: 'FROM ' + textOf(q.from).replace(/\s*\([\s\S]*\)\s*/, ' (subquery) '), cols: srcCols().slice(0, s0.cols.length), rows: rows.map(r => ({ id: r.id, cells: r.row })), inCount: rows.length, outCount: rows.length, table: tableOf(s0) });
        }
        // JOIN
        joins.forEach((J, ji) => {
          const right = J.so.get(outer, trace).map(([id, r]) => ({ id: String(id), row: r })), off = J.so.off, w = J.so.cols.length, out = [], used = new Set(), type = J.j.type, nul = n => new Array(n).fill(null);
          const before = rows.length; let unmatched = 0, most = 0;
          rows.forEach(l => {
            let hits = 0;
            right.forEach((r, ri) => {
              const row = l.row.concat(r.row); if (J.on && J.on.f(env(row)) !== true) return;
              hits++; used.add(ri); out.push({ id: l.id + '·' + r.id, row, left: l.id, right: r.id });
              if (out.length > MAX_ROWS) fail('This join makes more than 20,000 rows', J.j, 'Is the ON condition missing or always true?');
            });
            most = Math.max(most, hits);
            if (!hits) { unmatched++; if (type === 'left' || type === 'full') out.push({ id: l.id + '·-', row: l.row.concat(nul(w)), left: l.id, right: null, pad: 'right' }); }
          });
          const extra = right.filter((r, ri) => !used.has(ri)); if (type === 'right' || type === 'full') extra.forEach(r => out.push({ id: '-·' + r.id, row: nul(off).concat(r.row), left: null, right: r.id, pad: 'left' }));
          const c = srcCols(); add({ kind: 'join', title: type === 'cross' ? 'CROSS JOIN' : type.toUpperCase().replace('INNER', '') + (type === 'inner' ? 'JOIN' : ' JOIN'), type, sql: J.text.replace(/\([\s\S]*SELECT[\s\S]*\)/i, '(subquery)'), cols: c.slice(0, off + w), split: off, eq: J.eq,
            leftRows: rows.map(r => ({ id: r.id, cells: r.row })), rightRows: right.map(r => ({ id: r.id, cells: r.row })), rows: out.map(r => ({ id: r.id, cells: r.row, left: r.left, right: r.right, pad: r.pad })), inCount: before, outCount: out.length, unmatched, most, rightUnmatched: extra.length, table: tableOf(J.so), n: ji });
          rows = out;
        });
        // WHERE
        if (where) {
          const v = rows.map(r => where.f(env(r.row))), kept = rows.filter((r, i) => v[i] === true);
          add({ kind: 'where', title: 'WHERE', sql: src.slice(q.where.cs, q.where.e), cols: srcCols(), rows: rows.map((r, i) => ({ id: r.id, cells: r.row, verdict: v[i], keep: v[i] === true })), inCount: rows.length, outCount: kept.length, unknown: v.filter(x => x === null).length });
          rows = kept;
        }
        // GROUP BY, HAVING
        let envs;
        if (grouped) {
          const gs = new Map(); rows.forEach(r => { const e = env(r.row), k = keys.map(x => x.f(e)), id = keyOf(k); if (!gs.has(id)) gs.set(id, { k, envs: [], ids: [] }); const g = gs.get(id); g.envs.push(e); g.ids.push(r.id); });
          if (!gs.size && !keys.length) gs.set('', { k: [], envs: [], ids: [] });   // an aggregate over nothing still returns one row
          const list = [...gs.values()].map((g, gi) => { const aggV = aggs.map(a => runAgg(a, g.envs)); return { id: 'g' + gi, n: g.envs.length, ids: g.ids, env: env(g.envs[0] ? g.envs[0].row : new Array(scope.cols.length).fill(null), { keys: g.k, aggs: aggV }) }; });
          const uniq = []; aggs.forEach((a, i) => { if (!uniq.some(j => aggs[j].text === a.text)) uniq.push(i); });   // the same aggregate in SELECT and HAVING is one column
          const gcols = [...keys.map(k => ({ name: k.text, type: k.t, key: true })), ...uniq.map(i => ({ name: called(aggs[i].text), type: aggs[i].t, agg: true }))], cells = g => [...g.env.keys, ...uniq.map(i => g.env.aggs[i])];
          const gOf = new Map(); list.forEach((g, gi) => g.ids.forEach(id => gOf.set(id, gi)));
          add({ kind: 'group', title: keys.length ? 'GROUP BY' : 'Aggregate', sql: q.group ? src.slice(q.groupAt.s, q.groupAt.e) : aggs.map(a => a.text).join(', '), cols: gcols, rows: list.map(g => ({ id: g.id, cells: cells(g), members: g.n })), before: { cols: srcCols(), rows: rows.map(r => ({ id: r.id, cells: r.row, g: gOf.get(r.id) })) }, keyCount: keys.length, inCount: rows.length, outCount: list.length });
          let kept = list;
          if (having) { const v = list.map(g => having.f(g.env)); kept = list.filter((g, i) => v[i] === true); add({ kind: 'having', title: 'HAVING', sql: src.slice(q.having.cs, q.having.e), cols: gcols, rows: list.map((g, i) => ({ id: g.id, cells: cells(g), verdict: v[i], keep: v[i] === true, members: g.n })), inCount: list.length, outCount: kept.length }); }
          envs = kept.map(g => ({ id: g.id, env: g.env, shown: cells(g) })); envs.cols = gcols;
        } else { envs = rows.map(r => ({ id: r.id, env: env(r.row), shown: r.row })); envs.cols = srcCols(); }
        // window functions: each adds a column and removes nothing
        if (wins.length) {
          envs.forEach(x => { x.env.wins = []; });
          const res = wins.map(w => runWindow(w, envs.map(x => x.env)));
          res.forEach((r, wi) => envs.forEach((x, i) => { x.env.wins[wi] = r.out[i]; }));
          wins.forEach((w, wi) => { if (wins.findIndex(o => o.text === w.text) !== wi) return; const r = res[wi]; add({ kind: 'window', title: 'Window', sql: w.text, cols: [...envs.cols, ...wins.slice(0, wi + 1).filter((o, oi) => wins.findIndex(z => z.text === o.text) === oi).map(o => ({ name: called(o.text), type: o.t, win: true }))],
            rows: r.order.map(i => ({ id: envs[i].id, cells: [...envs[i].shown, ...wins.slice(0, wi + 1).map((o, oi) => [o, oi]).filter(([o, oi]) => wins.findIndex(z => z.text === o.text) === oi).map(([, oi]) => res[oi].out[i])], g: r.partOf[i] })), partText: w.partText, orderText: w.orderText, inCount: envs.length, outCount: envs.length }); });
        }
        // SELECT, DISTINCT
        let out = envs.map(x => ({ id: x.id, env: x.env, out: sel.map(s => s.f(x.env)) }));
        add({ kind: 'select', title: 'SELECT', sql: src.slice(q.s, q.selEnd), cols, rows: out.map(r => ({ id: r.id, cells: r.out })), inCount: out.length, outCount: out.length });
        if (q.distinct) { const seen = new Set(), keep = out.map(r => { const k = keyOf(r.out); return !seen.has(k) && !!seen.add(k); }); add({ kind: 'distinct', title: 'DISTINCT', sql: 'DISTINCT', cols, rows: out.map((r, i) => ({ id: r.id, cells: r.out, keep: keep[i] })), inCount: out.length, outCount: seen.size }); out = out.filter((r, i) => keep[i]); }
        return { rows: finish(out, q, order, o => r => o.i >= 0 ? r.out[o.i] : o.f(r.env), cols, trace, label) };
      } };
    }
    // the columns of a plain a.x = b.y join condition, so the lab can highlight them
    function keyPair(on, scope, so) {
      const n = on.k === 'and' ? on.a : on; if (n.k !== 'cmp' || n.op !== '=' || n.a.k !== 'col' || n.b.k !== 'col') return null;
      const a = find(scope, n.a), b = find(scope, n.b); if (!a || !b || a.up || b.up) return null; return a.i < so.off ? [a.i, b.i] : [b.i, a.i];
    }
    // a condition, ANDed at the top of WHERE, that can never pass when every column of `so` is NULL
    function nullRejected(n, scope, so) {
      if (n.k === 'and') return nullRejected(n.a, scope, so) || nullRejected(n.b, scope, so);
      const plain = x => x && x.k === 'col' && (h => h && h.up === 0 && h.i >= so.off && h.i < so.off + so.cols.length)(find(scope, x));
      if (n.k === 'cmp' && (plain(n.a) || plain(n.b))) return textOf(n); if ((n.k === 'in' || n.k === 'between' || n.k === 'like') && plain(n.a)) return textOf(n); return null;
    }
    return plan;
  }

  function run(sql, db) {
    if (!String(sql).replace(/--.*$/gm, '').trim()) fail('Write a query first', 0);
    const word = /^\s*(?:--.*\n\s*)*([a-z]+)/i.exec(sql);
    if (word && /^(insert|update|delete|create|drop|alter|truncate|merge)$/i.test(word[1])) fail(`This lab only reads data, so ${word[1].toUpperCase()} is off`, 0, 'Start with SELECT or WITH.');
    const notes = [], stages = [], q = parse(sql), pl = planner(sql, db, notes)(q, {}, null), res = pl.exec(null, stages, null);
    return { cols: pl.cols, rows: res.rows.map(r => r.out), stages, notes };
  }

  // Same answer? Column names may differ; row order counts only when asked for.
  function same(a, b, ordered) {
    const norm = r => r.map(v => typeof v === 'number' ? String(+v.toFixed(4)) : v === null ? '\u0000' : typeof v + v).join('\u0001');
    if (a.cols.length !== b.cols.length) return { ok: false, why: 'cols', got: a.cols.length, want: b.cols.length };
    if (a.rows.length !== b.rows.length) return { ok: false, why: 'rows', got: a.rows.length, want: b.rows.length };
    const x = a.rows.map(norm), y = b.rows.map(norm);
    if ([...x].sort().join('\n') !== [...y].sort().join('\n')) return { ok: false, why: 'values' };
    return ordered && x.join('\n') !== y.join('\n') ? { ok: false, why: 'order' } : { ok: true };
  }

  window.DESql = { run, same, parse, lex, SqlError, KEYWORDS: KEY, FUNCTIONS: [...Object.keys(FN), ...AGG, ...WIN] };
})();
