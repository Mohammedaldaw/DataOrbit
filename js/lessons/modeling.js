window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 02 · Data modeling. Isometric lessons, English. Running example: the food delivery app. */

/* ============ 1. Dimensional modeling: star vs snowflake ============ */
DE_LESSONS.push({
  id: 'star-schema', module: 'modeling', order: 1, icon: 'star', view: 'iso',
  title: { en: 'Dimensional modeling: star vs snowflake' },
  level: 'Intermediate', minutes: 8, tags: ['kimball', 'fact', 'dimension', 'grain', 'surrogate key', 'conformed'],
  metrics: [
    { id: 'grain', label: { en: 'Grain' }, v: { en: 'not declared' } },
    { id: 'joins', label: { en: 'Joins for the report' }, v: '—' },
    { id: 'ux', label: { en: 'For analysts' }, v: '—' }
  ],
  nodes: [
    { id: 'fact', gx: 2, gy: 1, label: 'fact_orders', sub: 'amount · minutes · tip', icon: 'table', tone: 'store', size: 1.25, info: { en: 'One row per delivered order. Holds the numbers you add up, plus keys to dimensions.' } },
    { id: 'dDate', gx: 2, gy: -0.5, label: 'dim_date', sub: 'day · month · Ramadan?', icon: 'clock', tone: 'serve', hidden: true },
    { id: 'dCust', gx: 0.3, gy: 1, label: 'dim_customer', sub: 'segment · city', icon: 'user', tone: 'serve', hidden: true },
    { id: 'dRest', gx: 3.7, gy: 1, label: 'dim_restaurant', sub: 'cuisine · city · region', icon: 'cube', tone: 'serve', hidden: true },
    { id: 'dDrv', gx: 2, gy: 2.5, label: 'dim_driver', sub: 'vehicle · shift', icon: 'app', tone: 'serve', hidden: true },
    { id: 'sCity', gx: 5.4, gy: 1, label: 'dim_city', sub: 'snowflaked', icon: 'snow', tone: 'proc', hidden: true },
    { id: 'sCuis', gx: 3.7, gy: -0.5, label: 'dim_cuisine', sub: 'snowflaked', icon: 'snow', tone: 'proc', hidden: true },
    { id: 'fRate', gx: 5.4, gy: -0.5, label: 'fact_ratings', sub: '1 row = 1 rating', icon: 'table', tone: 'store', hidden: true },
    { id: 'fPay', gx: 3.7, gy: 2.5, label: 'fact_payouts', sub: '1 row = driver × day', icon: 'table', tone: 'store', hidden: true }
  ],
  edges: [
    { id: 'eDate', from: 'fact', to: 'dDate', tone: 'base', hidden: true, label: 'date_key' },
    { id: 'eCust', from: 'fact', to: 'dCust', tone: 'base', hidden: true, label: 'customer_key' },
    { id: 'eRest', from: 'fact', to: 'dRest', tone: 'base', hidden: true, label: 'restaurant_key' },
    { id: 'eDrv', from: 'fact', to: 'dDrv', tone: 'base', hidden: true },
    { id: 'eCity', from: 'dRest', to: 'sCity', tone: 'muted', dashed: true, hidden: true },
    { id: 'eCuis', from: 'dRest', to: 'sCuis', tone: 'muted', dashed: true, hidden: true },
    { id: 'eRateR', from: 'fRate', to: 'dRest', tone: 'base', hidden: true, route: 'direct' },
    { id: 'eRateD', from: 'fRate', to: 'dDate', tone: 'base', hidden: true },
    { id: 'ePayD', from: 'fPay', to: 'dDrv', tone: 'base', hidden: true },
    { id: 'ePayDate', from: 'fPay', to: 'dDate', tone: 'base', hidden: true, route: 'direct', dashed: true }
  ],
  tables: [
    { id: 'tF', dock: 'tr', w: 400, title: 'fact_orders', sub: '1 row = 1 delivered order', cols: ['date', 'cust', 'rest', 'SAR', 'min'], rows: [['20261122', '17', '204', '74.50', '31'], ['20261122', '4', '311', '52.00', '24'], ['20261123', '17', '204', '118.00', '38']], hidden: true },
    { id: 'tQ', dock: 'br', w: 400, title: 'revenue by cuisine', cols: ['month', 'cuisine', 'SAR'], rows: [], empty: '…', hidden: true },
    { id: 'tPat', dock: 'br', w: 470, title: 'dimension patterns on fact_orders', cols: ['pattern', 'example', 'why'], hidden: true,
      rows: [['degenerate', 'order_no 88231 stored on the fact', 'an id people filter by, with nothing else to describe'], ['junk', 'dim_order_flags: scheduled, wallet, promo', 'one small dimension instead of three tiny ones'], ['role-playing', 'dim_date as order_date and delivery_date', 'one table, two keys on the fact'], ['unknown member', 'customer_key = -1, "Unknown"', 'never a NULL foreign key']] }
  ],
  steps: [
    { title: { en: 'Start with one business process' }, short: { en: 'Process' },
      say: { en: `Dimensional modeling, from Ralph Kimball, starts with one business process. For the delivery app, that's orders being delivered. In the middle sits a fact table. Facts are the verbs: things that happened and that we measure.` },
      do: [{ focus: ['fact'] }] },
    { title: { en: 'Declare the grain first' }, short: { en: 'Grain' },
      say: { en: `Before any column, declare the grain: what does one row mean? Here, one row is one delivered order. A classic mistake is mixing grains: if rows were order items but you also stored the delivery fee on each item, the fee gets counted three times for a three-item order.` },
      do: [{ show: ['tF'] }, { focus: ['fact', 'tF'] }, { metric: 'grain', v: { en: '1 row = 1 order' }, tone: 'ok' }, { note: 'fact', text: { en: 'grain: one delivered order' } }] },
    { title: { en: 'Measures you can add up' }, short: { en: 'Measures' },
      say: { en: `Fact tables hold measures: amount, delivery minutes, tip. Amount is additive, you can sum it across anything. Average delivery time is not: never store an average. Store the total minutes and the order count, and divide in the query.` },
      do: [{ show: ['tF'] }, { focus: ['tF'] }, { rows: 'tF', set: [{ c: ['20261122', '17', '204', '74.50', '31'], t: 'hot' }, { c: ['20261122', '4', '311', '52.00', '24'], t: 'hot' }, { c: ['20261123', '17', '204', '118.00', '38'], t: 'hot' }], mark: [0, 1, 2] }] },
    { title: { en: 'Dimensions are the nouns' }, short: { en: 'Dimensions' },
      say: { en: `Dimensions give context: who ordered, from which restaurant, delivered by whom, and when. They're the columns analysts filter and group by. The date dimension even knows things like whether a day was in Ramadan, which changes ordering patterns completely.` },
      do: [{ show: ['tF', 'dDate', 'dCust', 'dRest', 'dDrv', 'eDate', 'eCust', 'eRest', 'eDrv'] }, { flow: 'eDate', tone: 'read', reverse: true }, { flow: 'eCust', tone: 'read', reverse: true, delay: 200 }, { flow: 'eRest', tone: 'read', reverse: true, delay: 400 }, { flow: 'eDrv', tone: 'read', reverse: true, delay: 600 }] },
    { title: { en: 'Surrogate keys connect them' }, short: { en: 'Keys' },
      say: { en: `The fact points to each dimension with a surrogate key: a small number the warehouse generates. It stays stable even if the app changes its ids, and it lets one restaurant have several historical versions, which you'll need for slowly changing dimensions.` },
      do: [{ show: ['tF', 'dDate', 'dCust', 'dRest', 'dDrv', 'eDate', 'eCust', 'eRest', 'eDrv'] }, { focus: ['eRest', 'dRest', 'fact'] }, { label: 'dRest', text: 'dim_restaurant', sub: 'key 204 = app id R-88' }] },
    { title: { en: 'Degenerate, junk and role-playing dimensions' }, short: { en: 'Patterns' },
      say: { en: `Three patterns come up constantly. The order number sits on the fact with no dimension of its own, a degenerate dimension. Small flags share one junk dimension. And dim date plays two roles, order date and delivery date.` },
      do: [{ hide: ['tF'] }, { show: ['tPat'] }, { focus: ['fact', 'dDate', 'tPat'] }, { label: 'dDate', text: 'dim_date', sub: 'roles: order_date, delivery_date' },
        { rows: 'tPat', set: [{ c: ['degenerate', 'order_no 88231 stored on the fact', 'an id people filter by, with nothing else to describe'], t: 'hot' }, { c: ['junk', 'dim_order_flags: scheduled, wallet, promo', 'one small dimension instead of three tiny ones'], t: 'hot' }, { c: ['role-playing', 'dim_date as order_date and delivery_date', 'one table, two keys on the fact'], t: 'hot' }, ['unknown member', 'customer_key = -1, "Unknown"', 'never a NULL foreign key']], mark: [0, 1, 2] }] },
    { title: { en: 'This shape is a star' }, short: { en: 'Star' },
      say: { en: `One fact in the middle, denormalized dimensions around it: a star schema. Revenue by cuisine by month is just two joins: to the date and to the restaurant. Simple for analysts, fast for the engine.` },
      do: [{ show: ['tF', 'tQ', 'dDate', 'dCust', 'dRest', 'dDrv', 'eDate', 'eCust', 'eRest', 'eDrv'] }, { flow: 'eDate', tone: 'read', label: 'month' }, { flow: 'eRest', tone: 'read', label: 'cuisine', delay: 300 },
        { rows: 'tQ', set: [['2026-11', 'Burgers', '9.1M'], ['2026-11', 'Shawarma', '7.4M'], ['2026-11', 'Kabsa', '5.2M']], mark: [0, 1, 2] }, { metric: 'joins', v: '2', tone: 'ok' }, { metric: 'ux', v: { en: 'simple' }, tone: 'ok' }, { hide: ['tPat'] }] },
    { title: { en: 'Snowflake: normalize the dimensions' }, short: { en: 'Snowflake' },
      say: { en: `A snowflake schema normalizes dimensions further: city and cuisine move out of the restaurant dimension into their own tables. It saves a little space, but the same report now needs three joins: date, restaurant, then cuisine. More joins, more ways for an analyst to get it wrong.` },
      do: [{ show: ['tF', 'tQ', 'dDate', 'dCust', 'dRest', 'dDrv', 'eDate', 'eCust', 'eRest', 'eDrv', 'sCity', 'sCuis', 'eCity', 'eCuis'] }, { label: 'dRest', text: 'dim_restaurant', sub: 'city_key · cuisine_key' },
        { flow: 'eRest', tone: 'read' }, { flow: 'eCuis', tone: 'read', delay: 900 }, { flow: 'eCity', tone: 'read', delay: 900 }, { metric: 'joins', v: '3', tone: 'warn' }, { metric: 'ux', v: { en: 'harder' }, tone: 'warn' }] },
    { title: { en: 'Conformed dimensions' }, short: { en: 'Conformed' },
      say: { en: `When several facts share the same dimensions, like orders, ratings and driver payouts all using one dim restaurant and one dim date, those are conformed dimensions. They let you compare processes side by side, with one definition of a restaurant across the company.` },
      do: [{ show: ['tF', 'dDate', 'dCust', 'dRest', 'dDrv', 'eDate', 'eCust', 'eRest', 'eDrv'] }, { metric: 'joins', v: '2', tone: 'ok' },
        { show: ['fRate', 'fPay', 'eRateR', 'eRateD', 'ePayD', 'ePayDate'] }, { metric: 'ux', v: { en: 'simple' }, tone: 'ok' }, { hide: ['sCity', 'sCuis', 'eCity', 'eCuis', 'tQ'] }, { label: 'dRest', text: 'dim_restaurant', sub: 'shared: orders + ratings' },
        { label: 'dDate', text: 'dim_date', sub: 'shared: orders + ratings + payouts' }, { focus: ['fact', 'fRate', 'fPay', 'dDate', 'dRest'] }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Pick the process, declare the grain, choose the dimensions, then the facts. Facts are verbs, dimensions are nouns. Star by default, snowflake only with a real reason, and never store averages or ratios in a fact.` },
      do: [{ show: ['tF', 'dDate', 'dCust', 'dRest', 'dDrv', 'eDate', 'eCust', 'eRest', 'eDrv'] }, { state: 'fact', s: 'ok' }, { flow: 'eDate', tone: 'read' }, { flow: 'eRest', tone: 'read', delay: 400 }] }
  ],
  deep: [
    { h: "Kimball's four steps", body: `<ol><li><b>Select the business process</b> (orders delivered, payouts, ratings).</li><li><b>Declare the grain</b> — the most atomic level you can; you can aggregate up, never down.</li><li><b>Identify the dimensions</b> (who, what, where, when, why, how).</li><li><b>Identify the facts</b> (numeric measures true at that grain).</li></ol>` },
    { h: 'Measures: additive or not', body: `<ul><li><b>Additive:</b> sum across every dimension (amount, tip).</li><li><b>Semi-additive:</b> sum across some dimensions but not time (wallet balance).</li><li><b>Non-additive:</b> ratios and averages — store numerator and denominator.</li></ul>` },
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

/* ============ 2. Slowly changing dimensions ============ */
DE_LESSONS.push({
  id: 'scd', module: 'modeling', order: 2, icon: 'clock', view: 'iso',
  title: { en: 'Slowly changing dimensions' },
  level: 'Intermediate', minutes: 7, tags: ['scd2', 'history', 'valid_from', 'valid_to', 'type 1', 'type 2', 'snapshot'],
  metrics: [
    { id: 'type', label: { en: 'Strategy' }, v: '—' },
    { id: 'hist', label: { en: 'History' }, v: '—' },
    { id: 'rep', label: { en: 'October sales, Riyadh' }, v: '41,200 SAR' }
  ],
  nodes: [
    { id: 'crm', gx: 0, gy: 1, label: 'Restaurant admin', sub: 'moves branch to Jeddah', icon: 'app', tone: 'src' },
    { id: 'load', gx: 1.8, gy: 1, label: 'Dimension load', sub: 'daily MERGE', icon: 'gear', tone: 'proc' },
    { id: 'dim', gx: 3.6, gy: 1, label: 'dim_restaurant', sub: 'versions over time', icon: 'table', tone: 'serve', size: 1.15 },
    { id: 'fact', gx: 3.6, gy: 2.6, label: 'fact_orders', sub: 'restaurant_key', icon: 'table', tone: 'store' },
    { id: 'rep', gx: 5.4, gy: 1.8, label: 'Sales by city', sub: 'finance report', icon: 'chart', tone: 'user' }
  ],
  edges: [
    { id: 'e1', from: 'crm', to: 'load', tone: 'write' },
    { id: 'e2', from: 'load', to: 'dim', tone: 'write' },
    { id: 'e3', from: 'fact', to: 'dim', tone: 'read', dashed: true },
    { id: 'e4', from: 'dim', to: 'rep', tone: 'read' }
  ],
  tables: [
    { id: 'tD', dock: 'tr', w: 470, title: 'dim_restaurant', cols: ['key', 'id', 'city', 'valid_from', 'valid_to', 'current'], rows: [['204', 'R-88', 'Riyadh', '2024-01-01', '9999-12-31', 'Y']] }
  ],
  steps: [
    { title: { en: 'Dimensions change, slowly' }, short: { en: 'The problem' },
      say: { en: `A burger restaurant moves from Riyadh to Jeddah on November fifteenth. Restaurants move, customers change segment, drivers switch shifts. Rarely, but it happens. These are slowly changing dimensions. The question is: what should October's sales report say?` },
      do: [{ focus: ['crm', 'dim', 'tD'] }, { label: 'crm', text: 'Restaurant admin', sub: 'Riyadh → Jeddah, Nov 15' }] },
    { title: { en: 'Type 1: overwrite' }, short: { en: 'Type 1' },
      say: { en: `Type one simply overwrites the city. One row per restaurant, easy. But history is rewritten: October's Riyadh sales suddenly move to Jeddah, and finance's numbers for last month change by themselves. Use type one only for corrections, like fixing a typo.` },
      do: [{ flow: 'e1', label: 'city=Jeddah' }, { flow: 'e2', delay: 700 }, { rows: 'tD', set: [{ c: ['204', 'R-88', 'Jeddah', '2024-01-01', '9999-12-31', 'Y'], t: 'hot' }], mark: [0] },
        { metric: 'type', v: 'Type 1' }, { metric: 'hist', v: { en: 'lost' }, tone: 'err' }, { metric: 'rep', v: '0 SAR ✗', tone: 'err' }, { state: 'rep', s: 'err' }] },
    { title: { en: 'Type 2: add a version' }, short: { en: 'Type 2' },
      say: { en: `Type two keeps history. Instead of overwriting, we close the old row by setting valid to and current equals no, then insert a new row with a new surrogate key and the new city.` },
      do: [{ flow: 'e1', label: 'city=Jeddah' }, { flow: 'e2', delay: 700 }, { state: 'rep', s: '' },
        { rows: 'tD', set: [{ c: ['204', 'R-88', 'Riyadh', '2024-01-01', '2026-11-14', 'N'], t: 'old' }, { c: ['588', 'R-88', 'Jeddah', '2026-11-15', '9999-12-31', 'Y'], t: 'new' }], mark: [0, 1] },
        { metric: 'type', v: 'Type 2' }, { metric: 'hist', v: { en: 'full' }, tone: 'ok' }] },
    { title: { en: 'Facts point at the right version' }, short: { en: 'Right version' },
      say: { en: `Here's the magic. October orders were loaded with key two oh four, the Riyadh version. November orders use key five eight eight, the Jeddah version. So reports by city are correct for every month, with no special logic.` },
      do: [{ flow: 'e3', tone: 'read', label: 'Oct → key 204' }, { flow: 'e4', tone: 'read', delay: 900 }, { metric: 'rep', v: '41,200 SAR ✓', tone: 'ok' }, { state: 'rep', s: 'ok' }] },
    { title: { en: 'Current vs as-of' }, short: { en: 'Querying' },
      say: { en: `For today's state, filter current equals yes. For the state on a past date, filter where that date is between valid from and valid to. Give open rows a far-future end date, like nine nine nine nine, so between works without null checks.` },
      do: [{ rows: 'tD', set: [{ c: ['204', 'R-88', 'Riyadh', '2024-01-01', '2026-11-14', 'N'], t: 'read' }, { c: ['588', 'R-88', 'Jeddah', '2026-11-15', '9999-12-31', 'Y'], t: 'new' }] }, { label: 'dim', text: 'dim_restaurant', sub: "'2026-10-01' BETWEEN valid_from AND valid_to" }] },
    { title: { en: 'Type 3: a previous-value column' }, short: { en: 'Type 3' },
      say: { en: `Type three adds a previous city column. It keeps exactly one step of history in one row. It's handy for before and after comparisons around one reorganization, like a new regional structure, but it can't track many changes.` },
      do: [{ rows: 'tD', set: [{ c: ['204', 'R-88', 'Jeddah', 'prev: Riyadh', '—', 'Y'], t: 'hot' }], mark: [0] }, { metric: 'type', v: 'Type 3' }, { metric: 'hist', v: { en: 'one step' }, tone: 'warn' }] },
    { title: { en: 'Type 6: history and the current value on every row' }, short: { en: 'Type 6' },
      say: { en: `Finance wants both views at once: October under Riyadh, and also everything under the city it's in today. Type six does that. Each type two row keeps its historical city and gains a current city column, updated on every version.` },
      do: [{ rows: 'tD', set: [{ c: ['204', 'R-88', 'Riyadh · now Jeddah', '2024-01-01', '2026-11-14', 'N'], t: 'old' }, { c: ['588', 'R-88', 'Jeddah · now Jeddah', '2026-11-15', '9999-12-31', 'Y'], t: 'new' }], mark: [0, 1] },
        { metric: 'type', v: 'Type 6' }, { metric: 'hist', v: { en: 'as it was + as it is' }, tone: 'ok' }, { label: 'dim', text: 'dim_restaurant', sub: 'city (as it was) + current_city (as it is)' }] },
    { title: { en: 'How Type 2 is loaded' }, short: { en: 'Loading' },
      say: { en: `A type two load compares incoming rows with current rows, usually with a hash of the tracked columns. Unchanged rows are skipped; changed rows close the old version and insert a new one. dbt snapshots do this for you. One catch: dbt leaves valid to empty on current rows, unless you configure a far-future date.` },
      do: [{ metric: 'type', v: 'Type 2' }, { metric: 'hist', v: { en: 'full' }, tone: 'ok' }, { state: 'load', s: 'hot' }, { flow: 'e2', label: 'hash changed?', count: 2 },
        { rows: 'tD', set: [{ c: ['204', 'R-88', 'Riyadh', '2024-01-01', '2026-11-14', 'N'], t: 'old' }, { c: ['588', 'R-88', 'Jeddah', '2026-11-15', '9999-12-31', 'Y'], t: 'new' }] }, { label: 'dim', text: 'dim_restaurant', sub: 'versions over time' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Type one for corrections. Type two whenever reports must be right as of the event date. Never use type two on a fast-changing attribute, like a driver's live rating or last login: the dimension explodes. Model those as facts, or group them into bands in a small separate dimension. Kimball calls that a mini-dimension, Type 4.` },
      do: [{ state: 'load', s: 'ok' }, { flow: 'e3', tone: 'read' }, { flow: 'e4', tone: 'read', delay: 800 }] }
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

/* ============ 3. Types of fact tables ============ */
DE_LESSONS.push({
  id: 'fact-types', module: 'modeling', order: 3, icon: 'table', view: 'iso',
  title: { en: 'Types of fact tables' },
  level: 'Intermediate', minutes: 7, tags: ['transaction fact', 'periodic snapshot', 'accumulating snapshot', 'factless', 'semi-additive'],
  metrics: [
    { id: 'kind', label: { en: 'Fact type' }, v: '—' },
    { id: 'rowmeans', label: { en: 'One row means' }, v: '—' }
  ],
  nodes: [
    { id: 'ev', gx: 0, gy: 1, label: 'App events', sub: 'orders · wallet · stock', icon: 'stream', tone: 'src' },
    { id: 'tx', gx: 2, gy: -0.2, label: 'fact_order_lines', sub: 'transaction', icon: 'table', tone: 'store', hidden: true },
    { id: 'snap', gx: 2, gy: 1, label: 'fact_wallet_daily', sub: 'periodic snapshot', icon: 'clock', tone: 'proc', hidden: true },
    { id: 'acc', gx: 2, gy: 2.2, label: 'fact_order_journey', sub: 'accumulating snapshot', icon: 'log', tone: 'serve', hidden: true },
    { id: 'fl', gx: 4, gy: 1, label: 'fact_promo_exposure', sub: 'factless', icon: 'filter', tone: 'stream', hidden: true }
  ],
  edges: [
    { id: 'e1', from: 'ev', to: 'tx', tone: 'write', hidden: true },
    { id: 'e2', from: 'ev', to: 'snap', tone: 'write', hidden: true },
    { id: 'e3', from: 'ev', to: 'acc', tone: 'write', hidden: true },
    { id: 'e4', from: 'snap', to: 'fl', tone: 'muted', dashed: true, hidden: true }
  ],
  tables: [
    { id: 'tT', dock: 'tr', w: 440, title: 'example rows', cols: ['…'], rows: [], empty: '…' }
  ],
  steps: [
    { title: { en: 'Not every fact is an event' }, short: { en: 'Intro' },
      say: { en: `So far our fact table recorded events: one row per delivered order. But businesses also ask "how much was in every wallet each night" or "how long did each order take from placed to delivered". Those need different kinds of fact tables. There are four you should know.` },
      do: [{ focus: ['ev', 'tT'] }, { rows: 'tT', set: [{ c: ['finance asks', 'W-17 balance at midnight?', '540 SAR'], t: 'hot' }, { c: ['operations asks', 'order 101: placed → delivered?', '? min'], t: 'hot' }, { c: ['our fact table has', '1 row per delivered order', '✗'], t: 'bad' }] }] },
    { title: { en: 'Transaction facts' }, short: { en: 'Transaction' },
      say: { en: `The transaction fact is the most common: one row per event, at the finest grain, like each item in each order. It's append-only, it grows fast, and every measure is additive. Most of your facts will be this type.` },
      do: [{ show: ['tx', 'e1'] }, { flow: 'e1', count: 3, gap: 300 }, { metric: 'kind', v: 'transaction' }, { metric: 'rowmeans', v: { en: 'one order line' } },
        { rows: 'tT', set: [['order 101', '2× shawarma', '30 SAR'], ['order 101', '1× pepsi', '5 SAR'], ['order 102', '1× burger', '35 SAR']], mark: [0, 1, 2] }] },
    { title: { en: 'Periodic snapshots' }, short: { en: 'Snapshot' },
      say: { en: `A periodic snapshot records a state at regular intervals: each wallet's balance every night at midnight. One row per wallet per day, even if nothing happened. You can't get this by summing transactions on the fly for millions of wallets every time someone asks.` },
      do: [{ show: ['tx', 'e1', 'snap', 'e2'] }, { flow: 'e2', label: '00:00', count: 2 }, { metric: 'kind', v: 'periodic snapshot' }, { metric: 'rowmeans', v: { en: 'wallet × day' } },
        { rows: 'tT', set: [['W-17', '11-21', '540 SAR'], ['W-17', '11-22', '340 SAR'], ['W-17', '11-23', '340 SAR']], mark: [0, 1, 2] }] },
    { title: { en: 'Semi-additive measures' }, short: { en: 'Semi-additive' },
      say: { en: `Careful: a balance is semi-additive. Summing all wallets on one day is meaningful: total money held. But summing one wallet across three days, five forty plus three forty plus three forty, means nothing. Across time, use the last value or the average.` },
      do: [{ show: ['tx', 'e1', 'snap', 'e2'] }, { focus: ['snap', 'tT'] }, { rows: 'tT', set: [['W-17', '11-21', '540 SAR'], ['W-17', '11-22', '340 SAR'], ['W-17', '11-23', '340 SAR'], { c: ['SUM over days', '', '1,220 ✗'], t: 'bad' }, { c: ['LAST over days', '', '340 ✓'], t: 'new' }], mark: [3, 4] }] },
    { title: { en: 'Distinct counts and ratios never add up' }, short: { en: 'Non-additive' },
      say: { en: `Some numbers don't add. Twelve hundred, eleven hundred and a thousand daily customers sum to thirty three hundred, but only two thousand fifty different people ordered. Keep the customer ids, or a HyperLogLog sketch, and recount. Ratios work the same way.` },
      do: [{ show: ['tx', 'e1', 'snap', 'e2'] }, { focus: ['tT', 'tx'] }, { metric: 'kind', v: { en: 'non-additive measure' } }, { metric: 'rowmeans', v: { en: 'day' } },
        { rows: 'tT', set: [['11-21', 'unique customers', '1,200'], ['11-22', 'unique customers', '1,100'], ['11-23', 'unique customers', '1,000'], { c: ['SUM over 3 days', '', '3,300 ✗'], t: 'bad' }, { c: ['COUNT DISTINCT over 3 days', '', '2,050 ✓'], t: 'new' }, ['ratio over days', 'SUM(num) / SUM(den)', 'not AVG of daily ratios']], mark: [3, 4] }] },
    { title: { en: 'Accumulating snapshots' }, short: { en: 'Accumulating' },
      say: { en: `An accumulating snapshot tracks a process with clear milestones: placed, accepted, picked up, delivered. One row per order, and the row is updated as each milestone happens. It makes questions like "time from pickup to delivery" a simple subtraction.` },
      do: [{ show: ['tx', 'e1', 'snap', 'e2', 'acc', 'e3'] }, { flow: 'e3', label: 'picked_up', count: 2 }, { metric: 'kind', v: 'accumulating' }, { metric: 'rowmeans', v: { en: 'one order journey' } },
        { rows: 'tT', set: [{ c: ['order 101', 'placed 19:02', 'picked 19:21', 'delivered 19:40', '= 19 min'], t: 'hot' }, ['order 102', 'placed 19:05', 'picked —', 'delivered —', '']], mark: [0] }] },
    { title: { en: 'Factless facts' }, short: { en: 'Factless' },
      say: { en: `A factless fact has no numbers at all: just keys recording that something happened. Which customers saw which promo banner on which day. Then a simple count answers "who saw the promo but didn't order", which is how marketing measures campaigns.` },
      do: [{ show: ['tx', 'e1', 'snap', 'e2', 'acc', 'e3', 'fl', 'e4'] }, { flow: 'e4', tone: 'muted', count: 2 }, { metric: 'kind', v: 'factless' }, { metric: 'rowmeans', v: { en: 'customer saw promo' } },
        { rows: 'tT', set: [['C-17', 'PROMO-50', '11-22'], ['C-04', 'PROMO-50', '11-22'], ['C-22', 'PROMO-50', '11-22']], mark: [0, 1, 2] }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Events: transaction fact. State over time: periodic snapshot. A process with milestones: accumulating snapshot. Coverage or eligibility with no measure: factless fact. And never sum a balance across time.` },
      do: [{ show: ['tx', 'e1', 'snap', 'e2', 'acc', 'e3', 'fl', 'e4'] }, { flow: 'e1' }, { flow: 'e2', delay: 300 }, { flow: 'e3', delay: 600 }] }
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

/* ============ 4. Data Vault ============ */
DE_LESSONS.push({
  id: 'data-vault', module: 'modeling', order: 4, icon: 'lock', view: 'iso',
  title: { en: 'Data Vault: hubs, links, satellites' },
  level: 'Advanced', minutes: 8, tags: ['data vault', 'hub', 'link', 'satellite', 'hash key', 'enterprise', 'auditability'],
  metrics: [
    { id: 'sources', label: { en: 'Source systems' }, v: '1' },
    { id: 'change', label: { en: 'Impact of a new source' }, v: '—' }
  ],
  nodes: [
    { id: 'app', gx: 0, gy: 0.3, label: 'App DB', sub: 'customers', icon: 'db', tone: 'src' },
    { id: 'crm', gx: 0, gy: 2, label: 'Call-center CRM', sub: 'same customers', icon: 'users', tone: 'src', hidden: true },
    { id: 'hc', gx: 2.2, gy: 0.3, label: 'hub_customer', sub: 'business key: customer_no', icon: 'key', tone: 'serve', size: 1.1 },
    { id: 'ho', gx: 2.2, gy: 2, label: 'hub_order', sub: 'business key: order_no', icon: 'key', tone: 'serve', hidden: true },
    { id: 'lk', gx: 3.6, gy: 1.15, label: 'link_customer_order', sub: 'relationship', icon: 'dag', tone: 'proc', hidden: true },
    { id: 's1', gx: 2.2, gy: -1.1, label: 'sat_customer_app', sub: 'name · city · history', icon: 'log', tone: 'store', hidden: true },
    { id: 's2', gx: 3.6, gy: -0.3, label: 'sat_customer_crm', sub: 'complaints · tier', icon: 'log', tone: 'store', hidden: true },
    { id: 'mart', gx: 5.4, gy: 1.15, label: 'star schema mart', sub: 'for analysts', icon: 'star', tone: 'user', hidden: true }
  ],
  edges: [
    { id: 'a1', from: 'app', to: 'hc', tone: 'write' },
    { id: 'a2', from: 'hc', to: 's1', tone: 'write', hidden: true },
    { id: 'c1', from: 'crm', to: 'hc', tone: 'write', hidden: true, route: 'yx' },
    { id: 'c2', from: 'hc', to: 's2', tone: 'write', hidden: true },
    { id: 'o1', from: 'ho', to: 'lk', tone: 'muted', hidden: true },
    { id: 'o2', from: 'hc', to: 'lk', tone: 'muted', hidden: true },
    { id: 'm1', from: 'lk', to: 'mart', tone: 'read', hidden: true }
  ],
  tables: [
    { id: 'tH', dock: 'tr', w: 440, title: 'what each table holds', cols: ['table', 'columns'], rows: [], empty: '…' }
  ],
  steps: [
    { title: { en: 'Enterprise problem: many sources' }, short: { en: 'The problem' },
      say: { en: `Big companies, like banks and telecoms, have dozens of systems describing the same customer, and sources change all the time. Rebuilding a star schema every time a new system appears is painful. Data Vault is a modeling style built for this: it integrates many sources, keeps full history, and makes adding a source cheap.` },
      do: [{ focus: ['app', 'hc'] }] },
    { title: { en: 'Hubs: the business keys' }, short: { en: 'Hubs' },
      say: { en: `A hub holds only the business key of a core concept, plus when and where it was first seen. For customers, the business key is the customer number. Nothing else: phones change, so they belong in a satellite. Hubs almost never change, so they're a stable backbone.` },
      do: [{ flow: 'a1', label: 'CUST-10442' }, { state: 'hc', s: 'hot' }, { rows: 'tH', set: [{ c: ['hub_customer', 'hash_key = MD5(customer_no) · customer_no · load_ts · source'], t: 'new' }], mark: [0] }] },
    { title: { en: 'Satellites: the descriptive history' }, short: { en: 'Satellites' },
      say: { en: `Everything descriptive lives in satellites hanging off the hub: name, city, tier. Every change adds a new satellite row with a load timestamp, so history is kept automatically. Usually one satellite per source system.` },
      do: [{ state: 'hc', s: '' }, { show: ['s1', 'a2'] }, { flow: 'a2', label: 'city changed', count: 2 },
        { rows: 'tH', set: [['hub_customer', 'hash_key = MD5(customer_no) · customer_no · load_ts · source'], { c: ['sat_customer_app', 'hash_key · load_ts · name · phone · city · hashdiff'], t: 'new' }], mark: [1] }] },
    { title: { en: 'Links: relationships' }, short: { en: 'Links' },
      say: { en: `Relationships between hubs go in link tables: this customer placed this order. Links are many-to-many by design, so if the business rule changes later, say an order can be shared by two customers, the model doesn't break.` },
      do: [{ show: ['s1', 'a2', 'ho', 'lk', 'o1', 'o2'] }, { flow: 'o1', tone: 'muted' }, { flow: 'o2', tone: 'muted', delay: 300 },
        { rows: 'tH', set: [['hub_customer', 'hash_key · customer_no'], ['sat_customer_app', 'name · city · history'], { c: ['hub_order', 'hash_key · order_no'], t: 'new' }, { c: ['link_customer_order', 'link_hash · customer_hash · order_hash'], t: 'new' }], mark: [2, 3] }] },
    { title: { en: 'A new source costs little' }, short: { en: 'New source' },
      say: { en: `Now the call-center CRM arrives with the same customers. In a star schema you'd redesign the customer dimension. In Data Vault you just add a new satellite to the existing hub. Nothing existing changes, and the two sources line up on the same business key.` },
      do: [{ show: ['s1', 'a2', 'ho', 'lk', 'o1', 'o2', 'crm', 'c1', 's2', 'c2'] }, { flow: 'c1', label: 'CUST-10442' }, { flow: 'c2', delay: 900 }, { state: 's2', s: 'ok' },
        { metric: 'sources', v: '2' }, { metric: 'change', v: { en: 'add 1 satellite' }, tone: 'ok' }] },
    { title: { en: 'Analysts still get a star' }, short: { en: 'Marts' },
      say: { en: `Data Vault is hard to query directly: many joins. So it's the integration layer in the middle, and on top you build star schema marts for analysts. Think raw vault as silver, and stars as gold.` },
      do: [{ show: ['s1', 'a2', 'ho', 'lk', 'o1', 'o2', 'crm', 'c1', 's2', 'c2', 'mart', 'm1'] }, { flow: 'm1', tone: 'read', count: 2 }, { state: 'mart', s: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Hubs hold business keys, links hold relationships, satellites hold descriptive history. Use Data Vault when you integrate many changing sources and need auditability, typical in banks and government. For a single product team, a star schema is usually enough.` },
      do: [{ show: ['s1', 'a2', 'ho', 'lk', 'o1', 'o2', 'crm', 'c1', 's2', 'c2', 'mart', 'm1'] }, { flow: 'a1' }, { flow: 'c1', delay: 300 }, { flow: 'm1', tone: 'read', delay: 800 }] }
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

/* ============ 5. Marts, wide tables and the semantic layer ============ */
DE_LESSONS.push({
  id: 'semantic-layer', module: 'modeling', order: 5, icon: 'chart', view: 'iso',
  title: { en: 'Marts, wide tables and the semantic layer' },
  level: 'Intermediate', minutes: 7, tags: ['semantic layer', 'metrics', 'obt', 'one big table', 'dbt metrics', 'cube', 'single source of truth'],
  metrics: [
    { id: 'answers', label: { en: '"Active customers" answers' }, v: '—' },
    { id: 'trust', label: { en: 'Trust' }, v: '—' }
  ],
  nodes: [
    { id: 'star', gx: 0, gy: 1, label: 'star schema', sub: 'facts + dimensions', icon: 'star', tone: 'store', size: 1.1 },
    { id: 'bi1', gx: 3.5, gy: -0.3, label: 'Power BI', sub: 'marketing', icon: 'chart', tone: 'user' },
    { id: 'bi2', gx: 3.5, gy: 1, label: 'Excel', sub: 'finance', icon: 'table', tone: 'user' },
    { id: 'bi3', gx: 3.5, gy: 2.3, label: 'Notebook', sub: 'data science', icon: 'bot', tone: 'user' },
    { id: 'sem', gx: 1.8, gy: 1, label: 'Semantic layer', sub: 'metrics defined once', icon: 'layers', tone: 'proc', size: 1.15, hidden: true },
    { id: 'obt', gx: 1.8, gy: 2.8, label: 'obt_orders', sub: 'one big table', icon: 'table', tone: 'serve', hidden: true }
  ],
  edges: [
    { id: 'd1', from: 'star', to: 'bi1', tone: 'read', route: 'yx' },
    { id: 'd2', from: 'star', to: 'bi2', tone: 'read' },
    { id: 'd3', from: 'star', to: 'bi3', tone: 'read', route: 'yx' },
    { id: 's0', from: 'star', to: 'sem', tone: 'read', hidden: true },
    { id: 's1', from: 'sem', to: 'bi1', tone: 'ok', hidden: true },
    { id: 's2', from: 'sem', to: 'bi2', tone: 'ok', hidden: true },
    { id: 's3', from: 'sem', to: 'bi3', tone: 'ok', hidden: true },
    { id: 'o1', from: 'star', to: 'obt', tone: 'write', hidden: true, route: 'yx' }
  ],
  tables: [
    { id: 'tA', dock: 'tr', w: 420, title: '"active customers" this month', cols: ['team', 'definition', 'number'], rows: [] }
  ],
  steps: [
    { title: { en: 'Three teams, three numbers' }, short: { en: 'The problem' },
      say: { en: `In the monthly meeting, marketing says we have two hundred ten thousand active customers, finance says one hundred seventy thousand, and data science says one hundred ninety thousand. All from the same star schema. Each team wrote its own SQL with its own definition of active.` },
      do: [{ flow: 'd1', tone: 'read' }, { flow: 'd2', tone: 'read', delay: 200 }, { flow: 'd3', tone: 'read', delay: 400 },
        { rows: 'tA', set: [{ c: ['marketing', 'opened the app', '210,000'], t: 'bad' }, { c: ['finance', 'paid ≥ 1 order', '170,000'], t: 'bad' }, { c: ['data science', 'ordered in 30 days', '190,000'], t: 'bad' }], mark: [0, 1, 2] },
        { metric: 'answers', v: '3', tone: 'err' }, { metric: 'trust', v: { en: 'low' }, tone: 'err' }] },
    { title: { en: 'Metrics need one definition' }, short: { en: 'Definitions' },
      say: { en: `The meeting then spends an hour arguing about numbers instead of decisions. The fix is not better SQL. It's agreeing on one definition per metric, writing it down in one place, and making every tool use it.` },
      do: [{ focus: ['bi1', 'bi2', 'bi3', 'tA'] }] },
    { title: { en: 'The semantic layer' }, short: { en: 'Semantic layer' },
      say: { en: `A semantic layer sits between the warehouse and the tools. Metrics are defined once, in code: active customer equals at least one paid order in the last thirty days. Power BI, Excel and notebooks all ask the semantic layer, so they all get the same number. Examples are the dbt semantic layer, Cube, and LookML.` },
      do: [{ hide: ['d1', 'd2', 'd3'] }, { show: ['sem', 's0', 's1', 's2', 's3'] }, { flow: 's0', tone: 'read' }, { flow: 's1', tone: 'ok', delay: 900 }, { flow: 's2', tone: 'ok', delay: 1100 }, { flow: 's3', tone: 'ok', delay: 1300 },
        { rows: 'tA', set: [{ c: ['marketing', 'active_customers', '178,400'], t: 'new' }, { c: ['finance', 'active_customers', '178,400'], t: 'new' }, { c: ['data science', 'active_customers', '178,400'], t: 'new' }], mark: [0, 1, 2] },
        { metric: 'answers', v: '1', tone: 'ok' }, { metric: 'trust', v: { en: 'high' }, tone: 'ok' }] },
    { title: { en: 'Change it once, everywhere' }, short: { en: 'Change once' },
      say: { en: `When the business decides that cancelled orders don't count, you change the definition in one file, it gets reviewed like code, and every dashboard updates the same day. No hunting through fifty reports.` },
      do: [{ hide: ['d1', 'd2', 'd3'] }, { show: ['sem', 's0', 's1', 's2', 's3'] }, { state: 'sem', s: 'hot' }, { label: 'sem', text: 'Semantic layer', sub: 'active_customers v2: no cancelled' }, { flow: 's1', tone: 'ok' }, { flow: 's2', tone: 'ok', delay: 200 }, { flow: 's3', tone: 'ok', delay: 400 },
        { rows: 'tA', set: [{ c: ['marketing', 'active_customers v2', '171,900'], t: 'new' }, { c: ['finance', 'active_customers v2', '171,900'], t: 'new' }, { c: ['data science', 'active_customers v2', '171,900'], t: 'new' }], mark: [0, 1, 2] }] },
    { title: { en: 'Ratio metrics: divide the totals, never average the rates' }, short: { en: 'Ratios' },
      say: { en: `Ratios trip teams up. Monday converts forty of a hundred visits, Tuesday three hundred of a thousand. Averaging the two rates says thirty five percent. The semantic layer divides the totals, three forty over eleven hundred, about thirty one.` },
      do: [{ rows: 'tA', set: [['Mon', '40 orders / 100 visits', '40%'], ['Tue', '300 orders / 1,000 visits', '30%'], { c: ['AVG of daily rates', 'wrong at any grain', '35% ✗'], t: 'bad' }, { c: ['SUM(orders) / SUM(visits)', '340 / 1,100', '30.9% ✓'], t: 'new' }], mark: [2, 3] },
        { label: 'sem', text: 'Semantic layer', sub: 'ratio metric: SUM(num) / SUM(den) at any grain' }, { state: 'sem', s: 'ok' }] },
    { title: { en: 'One big table for speed' }, short: { en: 'Wide table' },
      say: { en: `Sometimes a dashboard needs raw speed and simplicity, so teams build one big table: the fact pre-joined with all its dimensions into one wide table. No joins at query time. It's fine as an output, built from the star schema, never as a replacement for it.` },
      do: [{ hide: ['d1', 'd2', 'd3'] }, { show: ['sem', 's0', 's1', 's2', 's3', 'obt', 'o1'] }, { flow: 'o1', label: 'pre-join', count: 2 }, { state: 'obt', s: 'ok' }] },
    { title: { en: 'Rule of thumb' }, short: { en: 'Rule' },
      say: { en: `Model in a star schema, define each metric once in a semantic layer, and let every tool read from it. Build wide tables for specific speed needs, from the star, and treat metric definitions as code, with reviews and tests.` },
      do: [{ hide: ['d1', 'd2', 'd3'] }, { show: ['sem', 's0', 's1', 's2', 's3', 'obt', 'o1'] }, { flow: 's0', tone: 'read' }, { flow: 's2', tone: 'ok', delay: 900 }] }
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
