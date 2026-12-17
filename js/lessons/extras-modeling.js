/* Module 02 knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'star-schema': {
    knob: {
      label: { en: 'Model shape' },
      from: 6,
      start: 0,
      options: [
        { label: { en: 'Star' }, caption: { en: 'Cuisine sits inside dim_restaurant, so the report joins date and restaurant: 2 joins.' }, do: [
          { show: ['dDate', 'dCust', 'dRest', 'dDrv', 'eDate', 'eCust', 'eRest', 'eDrv'] }, { hide: ['sCity', 'sCuis', 'eCity', 'eCuis'] },
          { label: 'fact', text: 'fact_orders', sub: 'amount · minutes · tip' }, { label: 'dRest', text: 'dim_restaurant', sub: 'cuisine · city · region' },
          { flow: 'eDate', tone: 'read' }, { flow: 'eRest', tone: 'read', delay: 300 },
          { metric: 'joins', v: '2', tone: 'ok' }, { metric: 'ux', v: { en: 'simple' }, tone: 'ok' }] },
        { label: { en: 'Snowflake' }, caption: { en: 'City and cuisine move to their own tables, so the report needs 3 joins instead of 2.' }, do: [
          { show: ['dDate', 'dCust', 'dRest', 'dDrv', 'eDate', 'eCust', 'eRest', 'eDrv', 'sCity', 'sCuis', 'eCity', 'eCuis'] },
          { label: 'fact', text: 'fact_orders', sub: 'amount · minutes · tip' }, { label: 'dRest', text: 'dim_restaurant', sub: 'city_key · cuisine_key' },
          { flow: 'eRest', tone: 'read' }, { flow: 'eCuis', tone: 'read', delay: 900 }, { flow: 'eCity', tone: 'read', delay: 900 },
          { metric: 'joins', v: '3', tone: 'warn' }, { metric: 'ux', v: { en: 'harder' }, tone: 'warn' }] },
        { label: { en: 'One big table' }, caption: { en: 'Every dimension column is copied into one wide table: 0 joins, but any change means a rebuild.' }, do: [
          { hide: ['dDate', 'dCust', 'dRest', 'dDrv', 'eDate', 'eCust', 'eRest', 'eDrv', 'sCity', 'sCuis', 'eCity', 'eCuis'] },
          { label: 'fact', text: 'obt_orders', sub: 'every dimension column copied in' }, { label: 'dRest', text: 'dim_restaurant', sub: 'cuisine · city · region' },
          { state: 'fact', s: 'hot' },
          { metric: 'joins', v: '0', tone: 'ok' }, { metric: 'ux', v: { en: 'simple, costly to change' }, tone: 'warn' }] }
      ]
    },
    sources: [
      { title: 'Kimball and Ross: The Data Warehouse Toolkit, 3rd ed. (Wiley, 2013)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/data-warehouse-dw-toolkit/', kind: 'book' },
      { title: 'Kimball Group: Dimensional Modeling Techniques', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/', kind: 'docs' }
    ]
  },

  'scd': {
    knob: {
      label: { en: 'SCD type' },
      from: 1,
      start: 2,
      options: [
        { label: { en: 'Type 0' }, caption: { en: 'The original city is kept forever: October is right, but November\'s Jeddah sales show as Riyadh.' }, do: [
          { rows: 'tD', set: [{ c: ['204', 'R-88', 'Riyadh', '2024-01-01', '9999-12-31', 'Y'], t: 'read' }], mark: [0] },
          { metric: 'type', v: 'Type 0' }, { metric: 'hist', v: { en: 'original only' }, tone: 'warn' },
          { metric: 'rep', v: '41,200 SAR ✓', tone: 'ok' }, { state: 'rep', s: '' }] },
        { label: { en: 'Type 1' }, caption: { en: 'The city is overwritten, so October\'s 41,200 SAR of Riyadh sales now report under Jeddah.' }, do: [
          { flow: 'e2', label: 'city=Jeddah' },
          { rows: 'tD', set: [{ c: ['204', 'R-88', 'Jeddah', '2024-01-01', '9999-12-31', 'Y'], t: 'hot' }], mark: [0] },
          { metric: 'type', v: 'Type 1' }, { metric: 'hist', v: { en: 'lost' }, tone: 'err' },
          { metric: 'rep', v: '0 SAR ✗', tone: 'err' }, { state: 'rep', s: 'err' }] },
        { label: { en: 'Type 2' }, caption: { en: 'Old row closed, key 588 added; October orders keep key 204, so Riyadh keeps 41,200 SAR.' }, do: [
          { rows: 'tD', set: [{ c: ['204', 'R-88', 'Riyadh', '2024-01-01', '2026-11-14', 'N'], t: 'old' }, { c: ['588', 'R-88', 'Jeddah', '2026-11-15', '9999-12-31', 'Y'], t: 'new' }], mark: [0, 1] },
          { flow: 'e3', tone: 'read', label: 'Oct → key 204' },
          { metric: 'type', v: 'Type 2' }, { metric: 'hist', v: { en: 'full' }, tone: 'ok' },
          { metric: 'rep', v: '41,200 SAR ✓', tone: 'ok' }, { state: 'rep', s: 'ok' }] },
        { label: { en: 'Type 3' }, caption: { en: 'One row holds current and previous city; a report picks one column, and a second move loses Riyadh.' }, do: [
          { rows: 'tD', set: [{ c: ['204', 'R-88', 'Jeddah', 'prev: Riyadh', '—', 'Y'], t: 'hot' }], mark: [0] },
          { metric: 'type', v: 'Type 3' }, { metric: 'hist', v: { en: 'one step' }, tone: 'warn' },
          { metric: 'rep', v: { en: 'depends on the column' }, tone: 'warn' }, { state: 'rep', s: '' }] }
      ]
    },
    sources: [
      { title: 'Kimball Group: Dimensional Modeling Techniques (SCD types 0 to 7)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/', kind: 'docs' },
      { title: 'Kimball Group: Type 4, add mini-dimension', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-4/', kind: 'docs' },
      { title: 'Kimball and Ross: The Data Warehouse Toolkit, 3rd ed. (Wiley, 2013)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/data-warehouse-dw-toolkit/', kind: 'book' },
      { title: 'dbt docs: Snapshots (v1.9+ YAML, dbt_valid_to_current)', url: 'https://docs.getdbt.com/docs/build/snapshots', kind: 'docs' }
    ]
  },

  'fact-types': {
    knob: {
      label: { en: 'The question' },
      from: 1,
      start: 0,
      options: [
        { label: { en: 'What was sold?' }, caption: { en: 'Events: a transaction fact, one row per order line, and every measure adds up.' }, do: [
          { show: ['tx', 'e1'] }, { focus: ['tx', 'tT'] }, { flow: 'e1', count: 3, gap: 300 },
          { metric: 'kind', v: 'transaction' }, { metric: 'rowmeans', v: { en: 'one order line' } },
          { rows: 'tT', set: [['order 101', '2× shawarma', '30 SAR'], ['order 101', '1× pepsi', '5 SAR'], ['order 102', '1× burger', '35 SAR']], mark: [0, 1, 2] }] },
        { label: { en: 'Balance each night?' }, caption: { en: 'A state over time: a periodic snapshot, one row per wallet per day, summed only across wallets.' }, do: [
          { show: ['snap', 'e2'] }, { focus: ['snap', 'tT'] }, { flow: 'e2', label: '00:00', count: 2 },
          { metric: 'kind', v: 'periodic snapshot' }, { metric: 'rowmeans', v: { en: 'wallet × day' } },
          { rows: 'tT', set: [['W-17', '11-21', '540 SAR'], ['W-17', '11-22', '340 SAR'], ['W-17', '11-23', '340 SAR'], { c: ['LAST over days', '', '340 ✓'], t: 'new' }], mark: [3] }] },
        { label: { en: 'Pickup to delivery?' }, caption: { en: 'Milestones: an accumulating snapshot, one row per order, updated as each milestone lands.' }, do: [
          { show: ['acc', 'e3'] }, { focus: ['acc', 'tT'] }, { flow: 'e3', label: 'picked_up', count: 2 },
          { metric: 'kind', v: 'accumulating' }, { metric: 'rowmeans', v: { en: 'one order journey' } },
          { rows: 'tT', set: [{ c: ['order 101', 'placed 19:02', 'picked 19:21', 'delivered 19:40'], t: 'hot' }, ['order 102', 'placed 19:05', 'picked —', 'delivered —']], mark: [0] }] },
        { label: { en: 'Who saw the promo?' }, caption: { en: 'Coverage with no measure: a factless fact, keys only, counted against orders.' }, do: [
          { show: ['snap', 'e2', 'fl', 'e4'] }, { focus: ['fl', 'tT'] }, { flow: 'e4', tone: 'muted', count: 2 },
          { metric: 'kind', v: 'factless' }, { metric: 'rowmeans', v: { en: 'customer saw promo' } },
          { rows: 'tT', set: [['C-17', 'PROMO-50', '11-22'], ['C-04', 'PROMO-50', '11-22'], ['C-22', 'PROMO-50', '11-22']], mark: [0, 1, 2] }] }
      ]
    },
    sources: [
      { title: 'Kimball Group: Dimensional Modeling Techniques (fact table types)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/', kind: 'docs' },
      { title: 'Kimball and Ross: The Data Warehouse Toolkit, 3rd ed. (Wiley, 2013)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/data-warehouse-dw-toolkit/', kind: 'book' }
    ]
  },

  'data-vault': {
    knob: {
      label: { en: 'Where the CRM data goes' },
      from: 4,
      start: 0,
      options: [
        { label: { en: 'New satellite' }, caption: { en: 'Same customer number, same hub: the CRM gets its own satellite and nothing existing changes.' }, do: [
          { show: ['crm', 'c1', 's2', 'c2'] }, { label: 's1', text: 'sat_customer_app', sub: 'name · city · history' },
          { state: 'hc', s: '' }, { state: 's1', s: '' }, { state: 's2', s: 'ok' },
          { flow: 'c1', label: 'CUST-10442' }, { flow: 'c2', delay: 900 },
          { metric: 'sources', v: '2' }, { metric: 'change', v: { en: 'add 1 satellite' }, tone: 'ok' }] },
        { label: { en: 'Widen old satellite' }, caption: { en: 'CRM columns squeezed into sat_customer_app: an existing table and its loader both have to change.' }, do: [
          { show: ['crm', 'c1'] }, { hide: ['s2', 'c2'] }, { label: 's1', text: 'sat_customer_app', sub: 'name · city · complaints · tier' },
          { state: 'hc', s: '' }, { state: 's1', s: 'hot' },
          { flow: 'c1', label: 'CUST-10442' }, { flow: 'a2', delay: 900 },
          { metric: 'sources', v: '2' }, { metric: 'change', v: { en: 'alter existing satellite' }, tone: 'warn' }] },
        { label: { en: 'Star schema' }, caption: { en: 'Without a vault, a second source means redesigning and reloading dim_customer.' }, do: [
          { show: ['crm', 'c1'] }, { hide: ['s2', 'c2'] }, { label: 's1', text: 'sat_customer_app', sub: 'name · city · history' },
          { state: 'hc', s: 'err' }, { state: 's1', s: '' },
          { flow: 'c1', label: 'CUST-10442' },
          { metric: 'sources', v: '2' }, { metric: 'change', v: { en: 'redesign dim_customer' }, tone: 'err' }] }
      ]
    },
    sources: [
      { title: 'Linstedt and Olschimke: Building a Scalable Data Warehouse with Data Vault 2.0 (Morgan Kaufmann, 2015)', kind: 'book' },
      { title: 'Reis and Housley: Fundamentals of Data Engineering (O\'Reilly, 2022)', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' }
    ]
  },

  'semantic-layer': {
    knob: {
      label: { en: 'Where "active" is defined' },
      from: 2,
      start: 1,
      options: [
        { label: { en: 'In each tool' }, caption: { en: 'Every team writes its own SQL, so the meeting sees 210,000, 170,000 and 190,000.' }, do: [
          { hide: ['sem', 's0', 's1', 's2', 's3'] }, { show: ['d1', 'd2', 'd3'] },
          { flow: 'd1', tone: 'read' }, { flow: 'd2', tone: 'read', delay: 200 }, { flow: 'd3', tone: 'read', delay: 400 },
          { rows: 'tA', set: [{ c: ['marketing', 'opened the app', '210,000'], t: 'bad' }, { c: ['finance', 'paid ≥ 1 order', '170,000'], t: 'bad' }, { c: ['data science', 'ordered in 30 days', '190,000'], t: 'bad' }], mark: [0, 1, 2] },
          { metric: 'answers', v: '3', tone: 'err' }, { metric: 'trust', v: { en: 'low' }, tone: 'err' }] },
        { label: { en: 'Semantic layer' }, caption: { en: 'One definition in code, read by all three tools: everyone gets 178,400.' }, do: [
          { hide: ['d1', 'd2', 'd3'] }, { show: ['sem', 's0', 's1', 's2', 's3'] },
          { flow: 's0', tone: 'read' }, { flow: 's1', tone: 'ok', delay: 900 }, { flow: 's2', tone: 'ok', delay: 1100 }, { flow: 's3', tone: 'ok', delay: 1300 },
          { rows: 'tA', set: [{ c: ['marketing', 'active_customers', '178,400'], t: 'new' }, { c: ['finance', 'active_customers', '178,400'], t: 'new' }, { c: ['data science', 'active_customers', '178,400'], t: 'new' }], mark: [0, 1, 2] },
          { metric: 'answers', v: '1', tone: 'ok' }, { metric: 'trust', v: { en: 'high' }, tone: 'ok' }] },
        { label: { en: 'One tool bypasses it' }, caption: { en: 'The notebook still queries the star with its own SQL, so a second number creeps back.' }, do: [
          { hide: ['d1', 'd2', 's3'] }, { show: ['sem', 's0', 's1', 's2', 'd3'] },
          { flow: 's0', tone: 'read' }, { flow: 's1', tone: 'ok', delay: 900 }, { flow: 's2', tone: 'ok', delay: 1100 }, { flow: 'd3', tone: 'read', delay: 1300 },
          { rows: 'tA', set: [{ c: ['marketing', 'active_customers', '178,400'], t: 'new' }, { c: ['finance', 'active_customers', '178,400'], t: 'new' }, { c: ['data science', 'ordered in 30 days', '190,000'], t: 'bad' }], mark: [2] },
          { metric: 'answers', v: '2', tone: 'warn' }, { metric: 'trust', v: { en: 'shaky' }, tone: 'warn' }] }
      ]
    },
    sources: [
      { title: 'dbt docs: Semantic Layer (MetricFlow)', url: 'https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl', kind: 'docs' },
      { title: 'Reis and Housley: Fundamentals of Data Engineering (O\'Reilly, 2022)', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' },
      { title: 'Kimball and Ross: The Data Warehouse Toolkit, 3rd ed. (Wiley, 2013)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/data-warehouse-dw-toolkit/', kind: 'book' }
    ]
  }
});
