window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 02 · Data modeling. Lessons on the board, English. Running example: the food delivery app. */

/* ============ Dimensional modeling: star vs snowflake ============ */
DE_LESSONS.push({
  id: 'star-schema', module: 'modeling', order: 1, icon: 'star', view: 'board',
  title: { en: 'Tables built for questions (star schema)' },
  level: 'Intermediate', minutes: 2, tags: ['kimball', 'fact', 'dimension', 'grain', 'surrogate key', 'conformed'],
  steps: [
    { title: { en: 'One question, ten tables' }, short: { en: 'The question' } },
    { title: { en: 'What happened' }, short: { en: 'The fact' } },
    { title: { en: 'What is one row?' }, short: { en: 'The grain' } },
    { title: { en: 'Who, where and when' }, short: { en: 'Dimensions' } },
    { title: { en: 'A small number that points' }, short: { en: 'The key' } },
    { title: { en: 'Two joins' }, short: { en: 'The answer' } },
    { title: { en: 'Split it further?' }, short: { en: 'Snowflake' } },
    { title: { en: 'Share the dimensions' }, short: { en: 'Shared' } },
    { title: { en: 'The whole habit' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: "Kimball's four steps", body: `<ol><li><b>Select the business process</b> (orders delivered, payouts, ratings).</li><li><b>Declare the grain</b> — the most atomic level you can; you can aggregate up, never down.</li><li><b>Identify the dimensions</b> (who, what, where, when, why, how).</li><li><b>Identify the facts</b> (numeric measures true at that grain).</li></ol>` },
    { h: 'Measures: additive or not', body: `<ul><li><b>Additive:</b> sum across every dimension (amount, tip).</li><li><b>Semi-additive:</b> sum across some dimensions but not time (wallet balance).</li><li><b>Non-additive:</b> ratios and averages — store numerator and denominator.</li></ul>` },
    { h: 'Degenerate, junk and role-playing dimensions', body: `<table><tr><th>Pattern</th><th>Example</th><th>Why</th></tr>
      <tr><td>Degenerate</td><td>The order number, saved on the fact itself</td><td>People filter by it, and there is nothing else to say about it</td></tr>
      <tr><td>Junk</td><td><code>dim_order_flags</code>: scheduled, wallet, promo</td><td>One small dimension instead of three tiny ones</td></tr>
      <tr><td>Role-playing</td><td><code>dim_date</code> as order date and as delivery date</td><td>One table, two keys on the fact</td></tr>
      <tr><td>Unknown member</td><td>A row with key -1, "Unknown"</td><td>The fact never has an empty foreign key</td></tr></table>` },
    { h: 'When to use which', body: `<table><tr><th>Situation</th><th>Pick</th></tr>
      <tr><td>BI dashboards and self-service analysis on one business process</td><td>Star schema (the default)</td></tr>
      <tr><td>A huge, shared hierarchy (product → category → department, maintained once for many facts)</td><td>Snowflake just that dimension</td></tr>
      <tr><td>One heavily used dashboard that must be instant, or a tool that can't join</td><td>A wide table generated from the star</td></tr>
      <tr><td>Many changing source systems that must be integrated with an audit trail</td><td>Data Vault underneath, stars on top</td></tr>
      <tr><td>The app's own database</td><td>Not dimensional: keep it normalized (3NF)</td></tr></table>` },
    { h: 'Bus matrix and bridge tables', body: `<p>The <b>bus matrix</b> is Kimball's planning grid: business processes as rows, conformed dimensions as columns, a tick where a process uses a dimension. It shows which dimensions must be shared before anyone builds a fact.</p>
      <table><tr><th>Process</th><th>date</th><th>customer</th><th>restaurant</th><th>driver</th></tr>
      <tr><td>Orders delivered</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr><tr><td>Ratings</td><td>✓</td><td>✓</td><td>✓</td><td></td></tr><tr><td>Driver payouts</td><td>✓</td><td></td><td></td><td>✓</td></tr></table>
      <p>A <b>bridge table</b> handles a many-valued dimension: an order that used two promos. The bridge holds (order_key, promo_key, weight) with weights summing to 1 per order, so revenue by promo adds back to the real total instead of double counting. Bridges also model ragged hierarchies such as nested categories.</p>
      <p><b>Fact-to-fact joins:</b> never join two facts row to row. Aggregate each one to a shared grain on conformed dimensions, then join the results (drill-across).</p>` },
    { h: 'Star vs snowflake vs one big table', body: `<table><tr><th></th><th>Star</th><th>Snowflake</th><th>One big table</th></tr><tr><td>Joins</td><td>1 per dimension</td><td>Several</td><td>None</td></tr><tr><td>Ease</td><td>High</td><td>Lower</td><td>Highest</td></tr><tr><td>Change cost</td><td>Low</td><td>Low</td><td>High (rebuild)</td></tr><tr><td>Use when</td><td>Default</td><td>Large shared hierarchies</td><td>One dashboard needing raw speed</td></tr></table>` }
  ],
  quiz: [
    { q: 'What do you decide before choosing facts or dimensions?', a: ['The BI tool', 'The grain', 'Partitioning', 'The key type'], c: 1, why: 'Everything must be true at the declared grain.' },
    { q: 'You need average delivery time by city. What do you store in the fact?', a: ['The average per order', 'Total minutes and order count', 'Only the city', 'A ratio column'], c: 1, why: 'Averages aren\'t additive; store sum and count, divide at query time.' },
    { q: 'Main downside of snowflaking dimensions?', a: ['More storage', 'More joins and complexity', 'No surrogate keys', 'No partitioning'], c: 1, why: 'Normalizing dimensions multiplies joins for every report.' },
    { q: 'The fact needs both order date and delivery date. How many date dimensions do you build?', a: ['Two separate tables', 'One dim_date used in two roles, with two keys on the fact', 'None: store raw timestamps only', 'A snowflake'], c: 1, why: 'A role-playing dimension: one table, joined twice under different names.' },
    { q: 'An order used two promos. How do you report revenue by promo without double counting?', a: ['Put both promo ids in one column', 'A bridge table with weights that sum to 1 per order', 'Duplicate the fact row', 'Drop the second promo'], c: 1, why: 'Weighted bridges let a many-valued dimension add back to the true total.' }
  ],
  rules: ['<b>Process → grain → dimensions → facts.</b>', '<b>Facts are verbs, dimensions are nouns.</b>', '<b>Star by default;</b> snowflake only with a reason.', '<b>Never store averages or ratios in a fact.</b>', '<b>Conform shared dimensions</b> across facts.'],
  interview: 'I start from a business process and declare the grain, then add dimensions for context and additive measures at that grain, joined by surrogate keys. I default to a star schema because each report needs one join per dimension, and conform shared dimensions so facts can be compared.'
});

/* ============ Slowly changing dimensions ============ */
DE_LESSONS.push({
  id: 'scd', module: 'modeling', order: 3, icon: 'clock', view: 'board',
  title: { en: 'Keeping history when things change (SCD)' },
  level: 'Intermediate', minutes: 2, tags: ['scd2', 'history', 'valid_from', 'valid_to', 'type 1', 'type 2', 'snapshot'],
  steps: [
    { title: { en: 'A restaurant moves' }, short: { en: 'The move' } },
    { title: { en: 'Type 1: change it' }, short: { en: 'Type 1' } },
    { title: { en: 'Type 2: keep both' }, short: { en: 'Type 2' } },
    { title: { en: 'Each order knows its version' }, short: { en: 'Why it works' } },
    { title: { en: 'Today, or any other day' }, short: { en: 'Any day' } },
    { title: { en: 'Type 3: one step back' }, short: { en: 'Type 3' } },
    { title: { en: 'The job behind it' }, short: { en: 'Every night' } },
    { title: { en: 'Not for everything' }, short: { en: 'When to use' } }
  ],
  deep: [
    { h: 'All the types', body: `<table><tr><th>Type</th><th>What happens</th><th>Use for</th></tr><tr><td>0</td><td>Keep the original</td><td>Signup date, first channel</td></tr><tr><td>1</td><td>Overwrite</td><td>Corrections</td></tr><tr><td>2</td><td>New row, close the old</td><td>Address, segment, region</td></tr><tr><td>3</td><td>Previous-value column</td><td>One-off reorganizations</td></tr><tr><td>4</td><td>Add a mini-dimension: fast-changing attributes move, as bands, into their own small dimension</td><td>Rating band, age band, spend tier</td></tr><tr><td>5</td><td>Mini-dimension (4) + a Type 1 outrigger: the base dimension holds the current mini-dimension key</td><td>"Current band" without joining through facts</td></tr><tr><td>6</td><td>Type 2 rows + Type 1 "current" columns (1 + 2 + 3)</td><td>Need "as it was" and "as it is"</td></tr><tr><td>7</td><td>Dual Type 1 and Type 2 dimensions: the fact carries both the durable key and the surrogate key</td><td>Report by either view</td></tr></table><p>Some blogs and Wikipedia call a separate history table "Type 4". Kimball doesn't; if an interviewer uses Kimball terms, Type 4 means mini-dimension.</p>` },
    { h: 'dbt snapshot (v1.9+ YAML)', body: `<pre><code>snapshots:
  - name: restaurants_snapshot
    relation: source('app', 'restaurants')
    config:
      unique_key: restaurant_id
      strategy: timestamp          # recommended when updated_at is reliable
      updated_at: updated_at
      dbt_valid_to_current: "to_date('9999-12-31')"   # default is NULL</code></pre><p>dbt adds <code>dbt_valid_from</code> / <code>dbt_valid_to</code> and closes changed rows automatically. Without <code>dbt_valid_to_current</code>, current rows have <code>dbt_valid_to = NULL</code>. Use <code>strategy: check</code> with <code>check_cols</code> only when the source has no trustworthy <code>updated_at</code>. The older <code>{% snapshot %}</code> block still runs but is legacy syntax.</p>` },
    { h: 'dbt snapshot details interviewers ask about', body: `<ul><li><b>Both strategies miss changes between runs:</b> a snapshot sees the state at run time, so a city that changed twice in one day keeps only the last value. For every change, use CDC events instead.</li>
      <li><b>Hard deletes:</b> <code>hard_deletes</code> (dbt 1.9+) can be <code>ignore</code> (the default), <code>invalidate</code> (close the current row) or <code>new_record</code> (add a row flagged as deleted).</li>
      <li><b>Full refresh doesn't touch them:</b> snapshots ignore <code>--full-refresh</code>, because history can't be rebuilt from today's source.</li>
      <li><b>Snapshot vs incremental merge:</b> a snapshot keeps history (Type 2); a merge on a unique key overwrites (Type 1).</li></ul>` },
    { h: 'Late-arriving dimensions and row explosion', body: `<ul><li><b>Late facts:</b> look up the dimension version valid at the event time (<code>event_time BETWEEN valid_from AND valid_to</code>), not the current one.</li>
      <li><b>Late dimensions:</b> when an order arrives for a restaurant the dimension hasn't seen, insert an inferred placeholder row with the natural key and unknown attributes, then update it when the real record lands.</li>
      <li><b>Row explosion:</b> Type 2 on an attribute that changes daily multiplies dimension rows. Move it to a fact, or band it into a mini-dimension (Type 4).</li></ul>` }  ],
  quiz: [
    { q: 'Reports must show sales under the city the restaurant was in at order time. Which type?', a: ['Type 0', 'Type 1', 'Type 2', 'Type 3'], c: 2, why: 'Type 2 keeps a version per change; facts point at the version valid then.' },
    { q: 'How do you select the current version in Type 2?', a: ['MAX(key)', 'current = Y (or valid_to = 9999-12-31)', 'valid_from IS NULL', 'You can\'t'], c: 1, why: 'The flag or open-ended date marks the active row.' },
    { q: 'A driver\'s live rating changes several times a day. SCD Type 2?', a: ['Yes', 'No — model it as a fact or Type 1', 'Type 3', 'Type 0'], c: 1, why: 'Fast-changing attributes would explode the dimension.' },
    { q: 'Finance needs sales under the city at order time and under today\'s city, from one dimension. Which type?', a: ['Type 1', 'Type 3', 'Type 6', 'Type 0'], c: 2, why: 'Type 6 keeps Type 2 history rows plus a current-value column on each.' },
    { q: 'Does dbt run --full-refresh rebuild a snapshot?', a: ['Yes, from the source', 'No: snapshots ignore it, because history can\'t be rebuilt', 'Only with strategy: check', 'Only on Snowflake'], c: 1, why: 'The source only holds today\'s state.' }
  ],
  rules: ['<b>Type 1 for corrections, Type 2 for history reports depend on.</b>', '<b>Facts store the surrogate key valid at event time.</b>', '<b>Give open rows a far-future valid_to (in dbt, set dbt_valid_to_current).</b>', '<b>Never SCD2 a fast-changing attribute.</b>'],
  interview: 'For slowly changing attributes I choose Type 1 when history doesn\'t matter and Type 2 when it does: close the old row with valid_to and a current flag, insert a new version with a new surrogate key, and load facts with the key valid on the event date — often via dbt snapshots.'
});

/* ============ Types of fact tables ============ */
DE_LESSONS.push({
  id: 'fact-types', module: 'modeling', order: 2, icon: 'table', view: 'board',
  title: { en: 'What one row should mean (types of fact tables)' },
  level: 'Intermediate', minutes: 2, tags: ['transaction fact', 'periodic snapshot', 'accumulating snapshot', 'factless', 'semi-additive'],
  steps: [
    { title: { en: 'One row for each event' }, short: { en: 'Transactions' } },
    { title: { en: 'A picture every midnight' }, short: { en: 'Snapshot' } },
    { title: { en: 'Don\'t add up the days' }, short: { en: 'The trap' } },
    { title: { en: 'Follow one order' }, short: { en: 'Accumulating' } },
    { title: { en: 'Rows without a number' }, short: { en: 'Factless' } },
    { title: { en: 'The same people twice' }, short: { en: 'Count again' } },
    { title: { en: 'Which one do you need?' }, short: { en: 'Which one' } }
  ],
  deep: [
    { h: 'Comparison', body: `<table><tr><th>Type</th><th>Row means</th><th>Updates?</th><th>Example</th></tr><tr><td>Transaction</td><td>One event</td><td>Insert only</td><td>Order lines, payments, clicks</td></tr><tr><td>Periodic snapshot</td><td>Entity × period</td><td>Insert per period</td><td>Daily balances, weekly stock</td></tr><tr><td>Accumulating snapshot</td><td>One process instance</td><td>Updated per milestone</td><td>Order journey, loan application</td></tr><tr><td>Factless</td><td>A relationship/event with no measure</td><td>Insert</td><td>Promo exposure, attendance</td></tr></table>` },
    { h: 'Building a daily snapshot', body: `<pre><code>-- balance at end of each day, even on days with no transactions
SELECT d.day, w.wallet_id,
       SUM(t.amount) OVER (PARTITION BY w.wallet_id ORDER BY d.day) AS balance
FROM dim_date d
CROSS JOIN dim_wallet w
LEFT JOIN daily_wallet_movements t
  ON t.wallet_id = w.wallet_id AND t.day = d.day;</code></pre>` },
    { h: 'Additive, semi-additive, non-additive', body: `<table><tr><th>Type</th><th>Sum across</th><th>Examples</th><th>How to store</th></tr>
      <tr><td>Additive</td><td>Every dimension</td><td>Amount, tip, quantity</td><td>The value itself</td></tr>
      <tr><td>Semi-additive</td><td>Some dimensions, never time</td><td>Wallet balance, stock on hand</td><td>The value; use last or average over time</td></tr>
      <tr><td>Non-additive</td><td>Nothing</td><td>Distinct customers, conversion rate, average delivery time</td><td>Ratios: numerator and denominator. Distinct counts: the ids, or a HyperLogLog sketch that merges across days with a small error, usually under 2%</td></tr></table>
      <p><b>Sketches in practice:</b> BigQuery's HLL_COUNT functions, Snowflake's HLL_ACCUMULATE and HLL_COMBINE, and Spark's approx_count_distinct let you store one small sketch per day and merge them for any week or month.</p>` },
    { h: 'The cost of an accumulating snapshot', body: `<p>Every milestone updates an existing row. In a warehouse that is a MERGE; in a lakehouse it rewrites the files holding those rows (copy-on-write) or adds delete files (merge-on-read) that need compaction. Partition by the order date so a day's milestones touch few files, and consider building it as a view over transaction facts when the process is short.</p>` }
  ],
  quiz: [
    { q: 'Finance wants each wallet\'s balance at every month end. Which fact type?', a: ['Transaction', 'Periodic snapshot', 'Accumulating snapshot', 'Factless'], c: 1, why: 'A state captured at regular intervals.' },
    { q: 'Track an order from placed → accepted → picked up → delivered in one row?', a: ['Transaction', 'Periodic snapshot', 'Accumulating snapshot', 'Factless'], c: 2, why: 'One row per process instance, updated at each milestone.' },
    { q: 'Why is a balance "semi-additive"?', a: ['It is a ratio', 'It sums across accounts but not across time', 'It can\'t be summed at all', 'It is text'], c: 1, why: 'Summing a balance over days double counts money.' },
    { q: 'Daily unique customers are 1,200, 1,100 and 1,000. Unique customers for the three days?', a: ['3,300', 'At most 3,300 and at least 1,200: recount the distinct ids', '1,100', '1,000'], c: 1, why: 'Distinct counts are non-additive; the same customer can order on several days.' },
    { q: 'Conversion rate for the month from daily rates?', a: ['Average the daily rates', 'Sum conversions over sum visits for the month', 'Take the last day\'s rate', 'Multiply the rates'], c: 1, why: 'Ratios are non-additive: recompute from numerator and denominator at the requested grain.' }
  ],
  rules: ['<b>Events → transaction fact.</b>', '<b>State over time → periodic snapshot.</b>', '<b>Milestones → accumulating snapshot.</b>', '<b>No measure → factless fact.</b>', '<b>Never sum balances across time.</b>'],
  interview: 'I choose the fact type from the question: transaction facts for events, periodic snapshots for states at regular intervals like balances, accumulating snapshots for processes with milestones like an order journey, and factless facts for coverage. I treat balances as semi-additive.'
});

/* ============ Data Vault ============ */
DE_LESSONS.push({
  id: 'data-vault', module: 'modeling', order: 4, icon: 'lock', view: 'board',
  title: { en: 'Many systems, one customer (Data Vault)' },
  level: 'Advanced', minutes: 2, tags: ['data vault', 'hub', 'link', 'satellite', 'hash key', 'enterprise', 'auditability'],
  steps: [
    { title: { en: 'The same customer, everywhere' }, short: { en: 'The problem' } },
    { title: { en: 'What never changes' }, short: { en: 'The hub' } },
    { title: { en: 'What can change' }, short: { en: 'Satellites' } },
    { title: { en: 'What belongs together' }, short: { en: 'The link' } },
    { title: { en: 'A new system shows up' }, short: { en: 'A new source' } },
    { title: { en: 'The price is joins' }, short: { en: 'The price' } },
    { title: { en: 'Is it worth it?' }, short: { en: 'When to use' } }
  ],
  deep: [
    { h: 'The three building blocks', body: `<table><tr><th>Table</th><th>Holds</th><th>Changes?</th></tr><tr><td>Hub</td><td>Business key, hash key, load timestamp, record source</td><td>Insert only, rarely grows</td></tr><tr><td>Link</td><td>Hash keys of related hubs</td><td>Insert only</td></tr><tr><td>Satellite</td><td>Descriptive attributes + hashdiff, per load timestamp</td><td>Insert a row on every change</td></tr></table>` },
    { h: 'Star vs Data Vault', body: `<table><tr><th></th><th>Star schema</th><th>Data Vault</th></tr><tr><td>Optimized for</td><td>Querying</td><td>Integration, history, audit</td></tr><tr><td>New source</td><td>Redesign dimensions</td><td>Add satellites/links</td></tr><tr><td>Query complexity</td><td>Low</td><td>High (build marts on top)</td></tr><tr><td>Typical users</td><td>Product analytics</td><td>Banks, insurers, government</td></tr></table><p>Tools like <b>dbt + AutomateDV</b> or <b>datavault4dbt</b> generate the loading patterns.</p>` },
    { h: 'Hash key vs hash diff, and why hashes', body: `<ul><li><b>Hash key:</b> a hash of the business key (for example MD5 of the customer number). Every table can compute it independently, so hubs, links and satellites load in parallel with no sequence lookups (Data Vault 2.0).</li>
      <li><b>Hash diff:</b> a hash of all descriptive columns in a satellite row. If the incoming hash diff equals the latest one, nothing changed and no row is inserted.</li>
      <li><b>Business key choice:</b> pick a key that never changes or gets reused, like a customer number. Phone numbers and emails change, so they live in satellites.</li></ul>` },
    { h: 'Making the vault fast to read: PIT and bridge tables', body: `<ul><li><b>Point-in-time (PIT) table:</b> for each hub key and snapshot date, it stores which satellite row was current in each satellite. Marts join the PIT instead of finding "latest row as of date" in every satellite.</li>
      <li><b>Bridge table:</b> pre-joins hubs and links along a common path (customer, order, product), so marts skip the chain of link joins.</li>
      <li><b>Other satellites to know:</b> multi-active satellites (several valid rows at once, like several phone numbers) and effectivity satellites (when a link relationship started and ended).</li></ul>
      <p class="callout">When it is overkill: a single product team with a few stable sources. Data Vault shows up most in banks, insurers, telecoms and consulting interviews.</p>` }
  ],
  quiz: [
    { q: 'Where does a customer\'s changing address live in Data Vault?', a: ['Hub', 'Link', 'Satellite', 'Mart'], c: 2, why: 'Satellites hold descriptive attributes and their history.' },
    { q: 'A new source describes existing customers. What do you add?', a: ['A new hub', 'A new satellite on the customer hub', 'A new star schema', 'Nothing'], c: 1, why: 'Same business key, new descriptive data → new satellite.' },
    { q: 'Do analysts usually query the raw vault directly?', a: ['Yes, always', 'No — marts (often star schemas) are built on top', 'Only links', 'Only hubs'], c: 1, why: 'The vault is an integration layer; marts serve analysis.' },
    { q: 'Why is a phone number a poor hub business key?', a: ['It is too long', 'It changes and gets reused, so one customer could become two or two become one', 'Hubs can\'t store text', 'It is fine'], c: 1, why: 'Hub keys must be stable; changeable attributes go in satellites.' },
    { q: 'What does a satellite\'s hash diff tell the loader?', a: ['Which hub to use', 'Whether any descriptive column changed since the last row', 'The load time', 'The record source'], c: 1, why: 'Same hash diff means no change, so no new satellite row.' }
  ],
  rules: ['<b>Hubs = business keys, links = relationships, satellites = history.</b>', '<b>Use Data Vault</b> for many changing sources and auditability.', '<b>Build star marts on top</b> for analysts.', '<b>Single product, few sources?</b> A star schema is enough.'],
  interview: 'Data Vault separates business keys (hubs), relationships (links) and descriptive history (satellites), so new sources are integrated by adding satellites or links without redesigning existing tables. It suits enterprises with many changing sources and audit needs; I build star-schema marts on top for analysts.'
});

/* ============ Marts, wide tables and the semantic layer ============ */
DE_LESSONS.push({
  id: 'semantic-layer', module: 'modeling', order: 5, icon: 'chart', view: 'board',
  title: { en: 'One meaning for every number (semantic layer)' },
  level: 'Intermediate', minutes: 2, tags: ['semantic layer', 'metrics', 'obt', 'one big table', 'dbt metrics', 'cube', 'single source of truth'],
  steps: [
    { title: { en: 'Two answers to one question' }, short: { en: 'Two answers' } },
    { title: { en: 'Nobody made a mistake' }, short: { en: 'Two meanings' } },
    { title: { en: 'Write it down once' }, short: { en: 'One meaning' } },
    { title: { en: 'Every tool asks' }, short: { en: 'Every tool' } },
    { title: { en: 'Change it in one place' }, short: { en: 'One change' } },
    { title: { en: 'The average trap' }, short: { en: 'Ratios' } },
    { title: { en: 'One wide table' }, short: { en: 'Wide table' } },
    { title: { en: 'Facts and meaning' }, short: { en: 'Together' } }
  ],
  deep: [
    { h: 'A metric in code (dbt Semantic Layer, MetricFlow)', body: `<pre><code>semantic_models:
  - name: orders
    model: ref('fct_orders')
    defaults: { agg_time_dimension: ordered_at }
    entities:   [{ name: order, type: primary, expr: order_id }, { name: customer, type: foreign, expr: customer_id }]
    dimensions: [{ name: ordered_at, type: time, type_params: { time_granularity: day } }, { name: status, type: categorical }]
    measures:
      - { name: paying_customers, agg: count_distinct, expr: customer_id }
      - { name: orders, agg: sum, expr: 1 }
      - { name: visits, agg: sum, expr: visit_count }

metrics:
  - name: active_customers              # distinct paying customers, trailing 30 days
    type: cumulative
    type_params:
      measure:
        name: paying_customers
        filter: "{{ Dimension('order__status') }} != 'cancelled'"
      cumulative_type_params:
        window: 30 days
  - name: conversion_rate               # sum(orders) / sum(visits) at any grain
    type: ratio
    type_params: { numerator: orders_count, denominator: visits_count }</code></pre>
      <p>This is the nesting used from dbt 1.9 to 1.12 (dbt 1.12 requires <code>cumulative_type_params</code>). The newer Fusion metrics spec flattens it: <code>input_metric</code> replaces <code>measure</code>, and <code>window</code> becomes a top-level key. The ratio's numerator and denominator are simple metrics (orders_count, visits_count) built on the measures. Check the docs for your dbt version.</p>` },
    { h: 'MetricFlow concepts and where the semantic layer is going', body: `<ul><li><b>Semantic model:</b> entities (join keys), dimensions (group and filter by) and measures (aggregations) over one dbt model. MetricFlow writes the joins.</li>
      <li><b>Metric types:</b> simple, ratio, cumulative, derived (an expression over other metrics) and conversion (did a visit lead to an order within a window).</li>
      <li><b>Time spine:</b> a date table MetricFlow uses for cumulative metrics and to fill days with no data.</li>
      <li><b>Open source:</b> dbt Labs released MetricFlow under Apache 2.0 at Coalesce 2025, aligned with the Open Semantic Interchange effort.</li>
      <li><b>AI angle:</b> a semantic layer is the governed interface for text-to-SQL agents. The agent asks for <code>conversion_rate by month</code> by name instead of writing joins it can get wrong.</li></ul>` },
    { h: 'Options', body: `<table><tr><th>Approach</th><th>Strength</th><th>Risk</th></tr><tr><td>Metrics in each BI tool</td><td>Fast to start</td><td>Numbers drift between tools</td></tr><tr><td>Semantic layer (dbt SL, Cube, LookML, AtScale)</td><td>One definition, all tools</td><td>Another layer to run</td></tr><tr><td>One big table</td><td>Fast, simple queries</td><td>Rebuild cost; duplicated logic if not generated from the model</td></tr></table>` }
  ],
  quiz: [
    { q: 'Three teams report different "active customers". Best fix?', a: ['Ask analysts to be careful', 'Define the metric once in a semantic layer used by all tools', 'Build three tables', 'Remove the metric'], c: 1, why: 'One governed definition consumed everywhere.' },
    { q: 'A "one big table" should be…', a: ['The source of truth instead of the star', 'Built from the star schema for specific speed needs', 'Edited by hand', 'Avoided always'], c: 1, why: 'Wide tables are outputs, generated from the model.' },
    { q: 'Where should a change to a metric definition go?', a: ['Each dashboard', 'One version-controlled definition, reviewed like code', 'An email', 'The source database'], c: 1, why: 'Metrics as code: one change, reviewed, applied everywhere.' },
    { q: 'Monday: 40 orders from 100 visits. Tuesday: 300 from 1,000. Two-day conversion rate?', a: ['35%, the average of 40% and 30%', 'About 30.9%: 340 / 1,100', '40%', '30%'], c: 1, why: 'Ratio metrics divide the totals at the requested grain; averaging rates ignores volume.' },
    { q: 'Why give an AI text-to-SQL agent a semantic layer?', a: ['It makes queries free', 'It asks for governed metrics by name instead of writing joins it can get wrong', 'It removes the warehouse', 'Agents can\'t write SQL'], c: 1, why: 'One reviewed definition, whoever or whatever asks.' }
  ],
  rules: ['<b>Define each metric once</b>, in a semantic layer.', '<b>Every tool reads the same definition.</b>', '<b>Wide tables are outputs</b> built from the star, not replacements.', '<b>Treat metrics as code:</b> review, test, version.'],
  interview: 'When teams report different numbers for the same metric, I put metric definitions in a semantic layer such as the dbt semantic layer or Cube, version-controlled and reviewed, so every BI tool and notebook gets the same answer. Wide one-big-tables are generated from the star schema only where speed requires it.'
});
