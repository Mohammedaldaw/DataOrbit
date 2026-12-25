"""SQL lab checks, run by CI on every pull request. No server needed, about 10 seconds.

    python tools/ci/sql.py                # everything
    python tools/ci/sql.py --random 5000  # more random queries

  1. The lab's engine (js/labs/sql-engine.js) gives the same answer as SQLite on fixed queries over the practice tables.
  2. The same on random queries over small random tables full of NULLs and ties (a fixed seed, so a failure repeats).
  3. PostgreSQL behaviour that SQLite does not share: dates, integer rounding, NULL order, division by zero.
  4. Common mistakes produce the right teaching message, and the right warning.
  5. Every challenge: the solution passes on the visible and the hidden data, the trap query fails, the starting query
     runs, and no hint is the full answer.
Exits non-zero if anything fails.
"""
import argparse
import json
import math
import pathlib
import random
import sqlite3
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]

FIXED = """
SELECT * FROM orders
SELECT id, amount * 2 + 1 AS x, -amount AS neg, amount % 7 AS m, amount / 7 AS d FROM orders
SELECT id FROM orders WHERE status = 'delivered' AND amount BETWEEN 40 AND 90
SELECT id FROM orders WHERE customer_id <> 1
SELECT id FROM orders WHERE NOT (customer_id = 1 OR amount > 60)
SELECT id FROM orders WHERE customer_id IN (1, 3) OR customer_id IS NULL
SELECT id FROM orders WHERE customer_id NOT IN (1, NULL)
SELECT name FROM customers WHERE name LIKE '_a%'
SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)
SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders WHERE customer_id IS NOT NULL)
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.amount > 100)
SELECT c.name, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS n FROM customers c
SELECT c.name, (SELECT MAX(o.amount) FROM orders o WHERE o.customer_id = c.id) AS n FROM customers c
SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id
SELECT o.id, c.name FROM orders o LEFT JOIN customers c ON c.id = o.customer_id
SELECT o.id, c.name FROM orders o RIGHT JOIN customers c ON c.id = o.customer_id
SELECT o.id, c.name FROM orders o FULL JOIN customers c ON c.id = o.customer_id
SELECT o.id, c.name FROM orders o FULL OUTER JOIN customers c ON c.id = o.customer_id AND o.amount > 70
SELECT r.name, c.name FROM restaurants r CROSS JOIN customers c
SELECT r.name, c.name FROM restaurants r, customers c WHERE r.area = c.area
SELECT a.name, b.name FROM customers a JOIN customers b ON a.area = b.area AND a.id < b.id
SELECT o.id, p.paid FROM orders o LEFT JOIN payments p ON p.order_id = o.id LEFT JOIN customers c ON c.id = o.customer_id WHERE c.area = 'Olaya' OR c.area IS NULL
SELECT status, COUNT(*), SUM(amount), AVG(amount), MIN(amount), MAX(ordered_on) FROM orders GROUP BY status
SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id
SELECT customer_id, COUNT(customer_id), COUNT(DISTINCT status) FROM orders GROUP BY customer_id HAVING COUNT(*) > 1
SELECT COUNT(*), SUM(amount), MAX(amount) FROM orders WHERE amount > 9999
SELECT status FROM orders WHERE amount > 9999 GROUP BY status
SELECT COUNT(*) FROM orders HAVING COUNT(*) > 100
SELECT amount / 50 AS bucket, COUNT(*) AS n FROM orders GROUP BY amount / 50 ORDER BY bucket
SELECT status, SUM(CASE WHEN amount > 60 THEN 1 ELSE 0 END) * 1.0 / COUNT(*) AS r FROM orders GROUP BY status
SELECT CASE status WHEN 'delivered' THEN 'ok' ELSE 'bad' END AS s, COUNT(*) FROM orders GROUP BY 1
SELECT DISTINCT restaurant_id, status FROM orders
SELECT COUNT(DISTINCT customer_id) FROM orders
SELECT SUM(DISTINCT amount) FROM orders
SELECT SUM(amount) FILTER (WHERE status = 'cancelled') FROM orders
SELECT id, amount FROM orders ORDER BY amount DESC, id LIMIT 4 OFFSET 2
SELECT id, amount FROM orders ORDER BY amount * -1, 1
SELECT id, ROW_NUMBER() OVER (ORDER BY amount DESC, id) AS rn FROM orders
SELECT id, RANK() OVER (PARTITION BY status ORDER BY amount) AS r, DENSE_RANK() OVER (PARTITION BY status ORDER BY amount) AS d FROM orders
SELECT id, NTILE(5) OVER (ORDER BY id) AS q, PERCENT_RANK() OVER (ORDER BY amount) AS p, CUME_DIST() OVER (ORDER BY amount) AS c FROM orders
SELECT id, LAG(amount) OVER (ORDER BY id) AS a, LEAD(amount, 2, 0) OVER (ORDER BY id) AS b FROM orders
SELECT id, SUM(amount) OVER (ORDER BY amount) AS s FROM orders
SELECT id, SUM(amount) OVER (ORDER BY amount, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS s FROM orders
SELECT id, AVG(amount) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND 1 FOLLOWING) AS s FROM orders
SELECT id, SUM(amount) OVER (ORDER BY id ROWS BETWEEN 3 PRECEDING AND 2 PRECEDING) AS s FROM orders
SELECT id, FIRST_VALUE(id) OVER (PARTITION BY restaurant_id ORDER BY amount, id) AS f, LAST_VALUE(id) OVER (PARTITION BY restaurant_id ORDER BY amount, id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS l FROM orders
SELECT id, COUNT(*) OVER () AS n, MAX(amount) OVER (PARTITION BY status) AS m FROM orders
SELECT restaurant_id, SUM(amount) AS s, SUM(SUM(amount)) OVER () AS t, RANK() OVER (ORDER BY SUM(amount) DESC) AS r FROM orders GROUP BY restaurant_id
WITH d AS (SELECT ordered_on, SUM(amount) AS s FROM orders GROUP BY ordered_on) SELECT ordered_on, s - LAG(s) OVER (ORDER BY ordered_on) AS x FROM d
WITH a AS (SELECT id, amount FROM orders), b AS (SELECT * FROM a WHERE amount > 60) SELECT COUNT(*), (SELECT COUNT(*) FROM a) AS n FROM b
WITH a AS (SELECT id FROM orders WHERE amount > 60) SELECT x.id, y.id FROM a x JOIN a y ON x.id < y.id
SELECT t.s, COUNT(*) FROM (SELECT status AS s, amount FROM orders WHERE amount > 40) AS t GROUP BY t.s
SELECT area FROM customers UNION SELECT area FROM restaurants
SELECT area FROM customers UNION ALL SELECT area FROM restaurants
SELECT area FROM customers INTERSECT SELECT area FROM restaurants
SELECT area FROM customers EXCEPT SELECT area FROM restaurants
SELECT id, amount FROM orders WHERE amount > 100 UNION ALL SELECT id, paid FROM payments WHERE paid > 90 ORDER BY 2 DESC, 1
SELECT COALESCE(area, 'unknown') AS a, NULLIF(name, 'Sara') AS n, UPPER(name), LENGTH(name), SUBSTR(name, 2, 2), REPLACE(name, 'a', 'o') FROM customers
SELECT name || ' / ' || area AS x FROM customers
SELECT id, ROUND(amount / 3.0, 2) AS r, ABS(amount - 70) AS a FROM orders
SELECT id FROM orders WHERE amount > (SELECT AVG(amount) FROM orders)
SELECT o.id FROM orders o WHERE o.amount = (SELECT MAX(i.amount) FROM orders i WHERE i.restaurant_id = o.restaurant_id)
SELECT 1 + 2 * 3 AS a, (1 + 2) * 3 AS b, 10 - 3 - 2 AS c, 7 / 2 AS d, -7 / 2 AS e, 7 / 2.0 AS f
SELECT 'it''s' AS q, NULL IS NULL AS a, 1 IS NOT NULL AS b
""".strip().splitlines()

# (query, expected rows) for behaviour SQLite does not share
POSTGRES = [
    ("SELECT DATE '2026-03-01' - DATE '2026-02-27' AS d", [[2]]),
    ("SELECT DATE '2026-03-01' - 1 AS d, DATE '2026-12-31' + 1 AS e", [["2026-02-28", "2027-01-01"]]),
    ("SELECT DATE '2026-01-31' + INTERVAL '1 month' AS d, DATE '2026-03-10' - INTERVAL '2 weeks' AS e", [["2026-02-28", "2026-02-24"]]),
    ("SELECT DATE_TRUNC('month', DATE '2026-03-17') AS m, DATE_TRUNC('week', DATE '2026-03-01') AS w, DATE_TRUNC('week', DATE '2026-03-02') AS x", [["2026-03-01", "2026-02-23", "2026-03-02"]]),
    ("SELECT EXTRACT(dow FROM DATE '2026-03-01') AS sunday, EXTRACT(month FROM DATE '2026-03-01') AS m, EXTRACT(isodow FROM DATE '2026-03-01') AS i", [[0, 3, 7]]),
    ("SELECT CAST('2026-03-01' AS date) + 2 AS d, '5'::int + 1 AS n, CAST(2.5 AS int) AS r", [["2026-03-03", 6, 3]]),
    ("SELECT area FROM customers WHERE id IN (5, 6) ORDER BY area", [["Malqa"], [None]]),
    ("SELECT area FROM customers WHERE id IN (5, 6) ORDER BY area DESC", [[None], ["Malqa"]]),
    ("SELECT area FROM customers WHERE id IN (5, 6) ORDER BY area DESC NULLS LAST", [["Malqa"], [None]]),
    ("SELECT name, COUNT(*) AS n FROM customers GROUP BY id ORDER BY id LIMIT 1", [["Sara", 1]]),   # grouping by the primary key
    ("SELECT name FROM customers WHERE name ILIKE 's%'", [["Sara"]]),
    ("SELECT STRING_AGG(name, '+') AS s FROM customers WHERE area = 'Olaya'", [["Sara+Lina"]]),
    ("SELECT 0.1 + 0.2 AS x", [[0.3]]),
    ("SELECT o.id FROM orders o JOIN payments p USING (id)", []),
    ("SELECT LEFT('Riyadh', 3) AS a, RIGHT('Riyadh', 2) AS b", [["Riy", "dh"]]),
    ("SELECT GREATEST(3, 7, 5) AS a, LEAST(3, NULL, 2) AS b", [[7, 2]]),
]

# (query, text the error message or its tip must contain)
MISTAKES = [
    ("SELECT amount * 2 AS d FROM orders WHERE d > 100", "WHERE runs before SELECT"),
    ("SELECT restaurant_id, SUM(amount) AS s FROM orders GROUP BY restaurant_id HAVING s > 100", "HAVING runs before SELECT"),
    ("SELECT restaurant_id FROM orders WHERE COUNT(*) > 1 GROUP BY restaurant_id", "HAVING"),
    ("SELECT restaurant_id, amount FROM orders GROUP BY restaurant_id", "is not in GROUP BY"),
    ("SELECT name, COUNT(*) FROM customers", "is not in GROUP BY"),
    ("SELECT id FROM orders WHERE ROW_NUMBER() OVER (ORDER BY id) = 1", "before window functions"),
    ("SELECT ROW_NUMBER() FROM orders", "needs an OVER"),
    ("SELECT id FROM orders o JOIN customers c ON c.id = o.customer_id", "more than one table"),
    ("SELECT nam FROM customers", "Did you mean name"),
    ("SELECT * FROM order", "reserved word"),
    ("SELECT * FROM ordrs", "Did you mean orders"),
    ('SELECT * FROM customers WHERE name = "Sara"', "single quotes"),
    ("SELECT * FROM orders WHERE amount = '50'", ""),   # an untyped literal next to a number: see below
    ("SELECT * FROM orders WHERE amount > 'x' || 'y'", "compares a number with text"),
    ("SELECT id FROM orders GROUP BY", "Expected a value"),
    ("SELECT id amount, FROM orders", "extra comma"),
    ("SELECT SUM(name) FROM customers", "adds numbers"),
    ("SELECT 1 / 0", "NULLIF"),
    ("SELECT id FROM orders UNION SELECT id, amount FROM orders", "same number of columns"),
    ("SELECT (SELECT id FROM orders) AS x", "returned 12 rows"),
    ("SELECT id FROM orders QUALIFY 1 = 1", "QUALIFY"),
    ("DELETE FROM orders", "only reads data"),
    ("SELECT id FROM orders WHERE amount == 5", "single ="),
    ("SELECT id FROM (SELECT id FROM orders)", "needs a name"),
    ("SELECT id FROM orders ORDER BY id WHERE id > 5", "written order"),
    ("SELECT a.id FROM orders a JOIN orders b", "no ON condition"),
    ("", "Write a query"),
]
NOTES = [
    ("SELECT id FROM orders WHERE customer_id = NULL", "eq-null"),
    ("SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)", "not-in-null"),
    ("SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.status = 'delivered'", "left-inner"),
    ("SELECT id, SUM(amount) OVER (ORDER BY amount) AS s FROM orders", "range-ties"),
    ("SELECT id, ROW_NUMBER() OVER (ORDER BY amount) AS s FROM orders", "rownum-ties"),
    ("SELECT id, LAST_VALUE(id) OVER (ORDER BY id) AS s FROM orders", "last-value"),
    ("SELECT id FROM orders LIMIT 2", "limit-order"),
    ("SELECT 1 / 2 AS x", "int-div"),
]


def lite(db):
    con = sqlite3.connect(":memory:")
    con.execute("PRAGMA case_sensitive_like = ON")
    kind = {"int": "INTEGER", "num": "REAL", "text": "TEXT", "date": "TEXT", "bool": "INTEGER"}
    for name, t in db.items():
        con.execute(f"CREATE TABLE {name} ({', '.join(f'{c} {kind[k]}' for c, k in t['cols'])})")
        con.executemany(f"INSERT INTO {name} VALUES ({', '.join('?' * len(t['cols']))})", t["rows"])
    return con


def norm(rows, ordered):
    def v(x):
        if isinstance(x, bool):
            x = int(x)
        if isinstance(x, (int, float)):
            return ("n", round(float(x), 6) + 0.0)
        return ("z", "") if x is None else ("s", x)
    out = [tuple(v(x) for x in r) for r in rows]
    return out if ordered else sorted(out)


class RandomQueries:
    """Small random SELECTs over t(a, b, c, s) and u(a, d, s). Values repeat and NULLs are common, on purpose."""

    def __init__(self, seed):
        self.r = random.Random(seed)

    def tables(self):
        r = self.r
        pick = lambda lo, hi: None if r.random() < 0.2 else r.randint(lo, hi)
        word = lambda: None if r.random() < 0.2 else r.choice(["x", "y", "z", "xy"])
        return {
            "t": {"cols": [["a", "int"], ["b", "int"], ["c", "int"], ["s", "text"]], "rows": [[pick(0, 4), pick(-3, 3), i, word()] for i in range(r.randint(0, 9))]},
            "u": {"cols": [["a", "int"], ["d", "int"], ["s", "text"]], "rows": [[pick(0, 4), i, word()] for i in range(r.randint(0, 6))]},
        }

    def num(self, cols, depth=2):
        r = self.r
        k = r.random()
        if depth == 0 or k < 0.45:
            return r.choice(cols) if r.random() < 0.75 else str(r.randint(0, 4))
        if k < 0.75:
            return f"({self.num(cols, depth - 1)} {r.choice('+-*')} {self.num(cols, depth - 1)})"
        if k < 0.85:
            return f"COALESCE({self.num(cols, depth - 1)}, {r.randint(0, 3)})"
        if k < 0.92:
            return f"({self.num(cols, depth - 1)} {r.choice('/%')} {r.randint(1, 3)})"
        return f"CASE WHEN {self.cond(cols, depth - 1)} THEN {self.num(cols, depth - 1)} ELSE {self.num(cols, depth - 1)} END"

    def cond(self, cols, depth=2, words=()):
        r = self.r
        k = r.random()
        if depth and k < 0.2:
            return f"({self.cond(cols, depth - 1, words)} AND {self.cond(cols, depth - 1, words)})"
        if depth and k < 0.4:
            return f"({self.cond(cols, depth - 1, words)} OR {self.cond(cols, depth - 1, words)})"
        if depth and k < 0.5:
            return f"NOT {self.cond(cols, depth - 1, words)}"
        if k < 0.6:
            return f"{r.choice(cols)} IS {r.choice(['', 'NOT '])}NULL"
        if k < 0.68:
            return f"{r.choice(cols)} {r.choice(['', 'NOT '])}IN ({r.randint(0, 2)}, {r.choice(['NULL', '3', '1'])})"
        if k < 0.75:
            return f"{r.choice(cols)} {r.choice(['', 'NOT '])}BETWEEN {r.randint(-2, 1)} AND {r.randint(1, 4)}"
        if words and k < 0.83:
            return f"{r.choice(words)} {r.choice(['=', '<>', '<', 'LIKE', 'NOT LIKE'])} {r.choice(chr(39) + w + chr(39) for w in ['x', 'y', 'xy']) if False else chr(39) + r.choice(['x', 'y', 'xy', 'x%', '_y']) + chr(39)}"
        return f"{self.num(cols, 1)} {r.choice(['=', '<>', '<', '<=', '>', '>='])} {self.num(cols, 1)}"

    def query(self):
        r = self.r
        two = r.random() < 0.5
        cols = ["t.a", "t.b", "t.c"] + (["u.a", "u.d"] if two else [])
        words = ["t.s"] + (["u.s"] if two else [])
        frm = "t"
        if two:
            join = r.choice(["JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN"])
            on = r.choice(["t.a = u.a", "t.s = u.s", "t.a = u.a AND u.d > 1", "t.a < u.a", "t.a = u.a AND t.s = u.s"])
            frm = f"t {join} u ON {on}"
        where = f" WHERE {self.cond(cols, 2, words)}" if r.random() < 0.6 else ""
        if where and r.random() < 0.2:
            where = f" WHERE {r.choice(['', 'NOT '])}EXISTS (SELECT 1 FROM u x WHERE x.a = t.a{r.choice(['', ' AND x.d > t.b'])})"
        elif where and r.random() < 0.15:
            where = f" WHERE t.a {r.choice(['', 'NOT '])}IN (SELECT x.a FROM u x WHERE {self.cond(['x.a', 'x.d'], 1)})"
        kind = r.random()
        if kind < 0.35:
            sel = ", ".join(f"{self.num(cols)} AS c{i}" for i in range(r.randint(1, 3)))
            return f"SELECT {r.choice(['', '', 'DISTINCT '])}{sel} FROM {frm}{where}"
        if kind < 0.7:
            keys = r.sample(cols + words, r.randint(0, 2))
            aggs = [r.choice(["COUNT(*)", f"COUNT({r.choice(cols)})", f"SUM({self.num(cols, 1)})", f"AVG({r.choice(cols)})", f"MIN({r.choice(cols)})", f"MAX({r.choice(words)})", f"COUNT(DISTINCT {r.choice(cols)})"]) for _ in range(r.randint(1, 3))]
            having = f" HAVING {r.choice(['COUNT(*) > 1', f'SUM({r.choice(cols)}) > 2', f'MAX({r.choice(cols)}) IS NOT NULL'])}" if r.random() < 0.35 else ""
            group = f" GROUP BY {', '.join(keys)}" if keys else ""
            return f"SELECT {', '.join(keys + aggs)} FROM {frm}{where}{group}{having}"
        # windows: t.c is unique in t, so ORDER BY ... t.c makes the answer certain. One table only.
        where = f" WHERE {self.cond(cols[:3], 1, ['t.s'])}" if where else ""
        part = r.choice(["", "PARTITION BY t.a ", "PARTITION BY t.s ", "PARTITION BY t.a, t.s "])
        order = r.choice(["ORDER BY t.b NULLS FIRST, t.c", "ORDER BY t.c DESC", "ORDER BY t.a DESC NULLS LAST, t.c"])
        frame = r.choice(["", " ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", " ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING", " ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING", " ROWS BETWEEN 2 PRECEDING AND 1 PRECEDING"])
        ties = r.choice(["ORDER BY t.b NULLS FIRST", "ORDER BY t.a DESC NULLS LAST", ""])
        wins = [r.choice([f"ROW_NUMBER() OVER ({part}{order})", f"LAG(t.b) OVER ({part}{order})", f"LEAD(t.b, 2, 9) OVER ({part}{order})", f"NTILE(3) OVER ({part}{order})",
                          f"SUM(t.b) OVER ({part}{order}{frame})", f"COUNT(t.a) OVER ({part}{order}{frame})", f"FIRST_VALUE(t.c) OVER ({part}{order}{frame})", f"LAST_VALUE(t.c) OVER ({part}{order}{frame})",
                          f"RANK() OVER ({part}ORDER BY t.b NULLS FIRST)", f"DENSE_RANK() OVER ({part}ORDER BY t.b NULLS FIRST)", f"SUM(t.b) OVER ({part}{ties})", f"AVG(t.b) OVER ({part})"]) for _ in range(r.randint(1, 2))]
        return f"SELECT t.c, {', '.join(f'{w} AS w{i}' for i, w in enumerate(wins))} FROM t{where}"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--random", type=int, default=1500)
    parser.add_argument("--seed", type=int, default=7)
    args = parser.parse_args()
    failures = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
        page.add_script_tag(path=str(ROOT / "js/labs/sql-engine.js"))
        page.add_script_tag(path=str(ROOT / "js/labs/sql-data.js"))
        page.evaluate("""() => { window.tryRun = (sql, db) => { try { const r = DESql.run(sql, db); return { rows: r.rows, cols: r.cols.map(c => c.name), notes: r.notes.map(n => n.id), stages: r.stages.map(s => s.kind) }; }
                                 catch (e) { return { error: e.message + ' ' + (e.tip || ''), name: e.name }; } }; }""")
        db = page.evaluate("DE_SQL.db")

        def compare(con, sql, got, where):
            try:
                want = con.execute(sql).fetchall()
            except sqlite3.Error as e:
                failures.append(f"{where}: SQLite refused a test query ({e}): {sql}")
                return
            if "error" in got:
                failures.append(f"{where}: {got['error']}: {sql}")
                return
            ordered = " ORDER BY " in sql.split(")")[-1]
            if norm(got["rows"], ordered) != norm(want, ordered):
                failures.append(f"{where}: {sql}\n     engine {got['rows'][:6]}\n     sqlite {[list(w) for w in want[:6]]}")

        # 1: fixed queries
        con = lite(db)
        for sql in FIXED:
            compare(con, sql, page.evaluate("s => tryRun(s, DE_SQL.db)", sql), "fixed")

        # 2: random queries, a fresh pair of tables for every ten
        gen = RandomQueries(args.seed)
        for _ in range(math.ceil(args.random / 10)):
            tables = gen.tables()
            con = lite(tables)
            batch = [gen.query() for _ in range(10)]
            for sql, got in zip(batch, page.evaluate("([qs, db]) => qs.map(q => tryRun(q, db))", [batch, tables])):
                compare(con, sql, got, "random")

        # 3: PostgreSQL behaviour
        for sql, want in POSTGRES:
            got = page.evaluate("s => tryRun(s, DE_SQL.db)", sql)
            if "error" in got or norm(got["rows"], True) != norm(want, True):
                failures.append(f"postgres: {sql}\n     wanted {want}\n     got    {got.get('rows', got.get('error'))}")

        # 4: teaching messages and warnings
        for sql, text in MISTAKES:
            got = page.evaluate("s => tryRun(s, DE_SQL.db)", sql)
            if got.get("name") != "SqlError" or text.lower() not in got["error"].lower():
                failures.append(f"mistake: {sql}\n     wanted a message with: {text}\n     got: {got.get('error', 'no error')}")
        for sql, note in NOTES:
            got = page.evaluate("s => tryRun(s, DE_SQL.db)", sql)
            if note not in got.get("notes", []):
                failures.append(f"note {note} missing: {sql} gave {got.get('notes', got.get('error'))}")

        # 5: challenges
        challenges = page.evaluate("DE_SQL.challenges")
        tracks = {t["id"] for t in page.evaluate("DE_SQL.tracks")}
        lessons = "".join(f.read_text(encoding="utf-8") for f in (ROOT / "js/lessons").rglob("*.js"))
        if len({c["id"] for c in challenges}) != len(challenges):
            failures.append("challenge: two challenges share an id")
        quiet = {"rownum-ties"}   # a solution may only warn when the visible data cannot tie
        for c in challenges:
            who = f"challenge {c['id']}"
            r = page.evaluate("""c => { const h = DE_SQL.hidden(), both = s => [DE_SQL.db, h].map(d => DESql.run(s, d));
                try { const sol = both(c.sol), trap = both(c.trap.sql), start = c.start.trim() ? tryRun(c.start, DE_SQL.db) : null;
                  return { n: sol.map(x => x.rows.length), cols: sol[0].cols.map(x => x.name), notes: sol[0].notes.map(x => x.id), start,
                    differ: !DESql.same(sol[0], sol[1], false).ok, trapFails: trap.some((t, i) => !DESql.same(t, sol[i], c.ordered).ok) }; }
                catch (e) { return { error: e.message + ' ' + (e.tip || '') }; } }""", c)
            if "error" in r:
                failures.append(f"{who}: {r['error']}")
                continue
            if not r["trapFails"]:
                failures.append(f"{who}: the trap query passes")
            if not r["differ"]:
                failures.append(f"{who}: the hidden data gives the same answer, so a typed-in result would pass")
            if 0 in r["n"]:
                failures.append(f"{who}: the solution returns no rows")
            if set(r["notes"]) - quiet:
                failures.append(f"{who}: the solution triggers a warning: {r['notes']}")
            if "?column?" in r["cols"] or any(f"`{x}`" not in c["ask"] for x in r["cols"]):
                failures.append(f"{who}: the question does not name every column of {r['cols']}")
            if r["start"] and "error" in r["start"] and not c["start"].rstrip().endswith("WHERE"):
                failures.append(f"{who}: the starting query fails: {r['start']['error']}")
            if c["track"] not in tracks or len(c["hints"]) != 3 or not c["say"] or f"'{c['lesson']}'" not in lessons:
                failures.append(f"{who}: needs a known track and lesson, three hints and a spoken answer")
            if any(c["sol"].replace("\n", " ") in h for h in c["hints"]):
                failures.append(f"{who}: a hint gives the whole answer")
        browser.close()

    print(f"sql lab: {len(FIXED)} fixed and {args.random} random queries against SQLite {sqlite3.sqlite_version}, {len(POSTGRES)} PostgreSQL cases, "
          f"{len(MISTAKES) + len(NOTES)} messages, {len(challenges)} challenges")
    if failures:
        print(f"\nFAILED ({len(failures)})")
        for f in failures[:40]:
            print(f" - {f}")
        return 1
    print("All SQL lab checks pass.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
