/* Interview tab: Data modeling. Trick questions from docs/lesson-audit.md; comparison tables arrive with each lesson's Phase 3 upgrade.
   Trick questions are FSRS cards keyed by position: append new ones, never reorder or delete. */
DE_INTERVIEW({
  'star-schema': {
    tricks: [
      { q: 'The order header has a delivery fee, but the fact table is at line grain. Where does the fee go?', a: 'Allocate it across the lines, or keep a separate header-grain fact. Never repeat it on every line, or sums double-count it.' },
      { q: 'Why does Kimball prefer a star over a snowflake?', a: 'Fewer joins and easier for users. Columnar storage removes most of the space that snowflaking would save.' },
      { q: 'A fact row arrives with no matching customer. Which key does it get?', a: 'The unknown-member row (for example key -1), never NULL, so inner joins don\'t drop the fact.' },
      { q: 'Two fact tables share customer and date. How do you report on both together?', a: 'Aggregate each fact to the shared grain separately, then join the results on the conformed dimensions. Never join fact to fact row by row.' }
    ]
  },
  'scd': {
    tricks: [
      { q: 'Does `dbt run --full-refresh` rebuild snapshots?', a: 'No. Snapshots ignore it, because history can\'t be rebuilt from the current state of the source.' },
      { q: 'You join facts to the current dimension version only. What breaks?', a: 'History: last year\'s sales move to the customer\'s new city.' },
      { q: 'A fact arrives before the new dimension version it belongs to. What do you load?', a: 'An inferred member row, updated in place when the real dimension row lands.' },
      { q: 'An attribute changes daily and Type 2 makes the dimension explode. Fix?', a: 'Move the fast-changing attributes into a mini-dimension (Type 4) referenced from the fact.' }
    ]
  },
  'fact-types': {
    tricks: [
      { q: 'Can you sum daily active users to get weekly active users?', a: 'No. Distinct counts are non-additive; recount over the week or use HyperLogLog sketches.' },
      { q: 'Conversion rate for the month: average of daily rates, or something else?', a: 'Ratio of totals: sum of conversions divided by sum of visits for the month.' },
      { q: 'Why is an accumulating snapshot expensive in a lakehouse?', a: 'Each milestone updates an existing row, so data files get rewritten or merged.' },
      { q: 'Can you sum account balances across days?', a: 'No. Balances are semi-additive: sum across accounts, but take the last or average value across time.' }
    ]
  },
  'data-vault': {
    tricks: [
      { q: 'Does Data Vault replace star schemas?', a: 'No. It sits underneath them; analysts read star-schema information marts built on top.' },
      { q: 'Hash key vs hash diff?', a: 'The hash key identifies the business entity; the hash diff tells you whether its descriptive attributes changed.' },
      { q: 'Why do teams say Data Vault is slow to query?', a: 'They skipped the information marts (and point-in-time tables) and queried the raw vault directly.' },
      { q: 'Why does Data Vault use hash keys instead of sequences?', a: 'Every table can compute its keys from the business key, so hubs, links and satellites load in parallel with no lookups.' }
    ]
  },
  'semantic-layer': {
    tricks: [
      { q: 'How do you compute conversion rate by month?', a: 'Sum of conversions over sum of visits per month, not the average of daily rates.' },
      { q: 'Semantic layer vs one big table?', a: 'One metric definition computed at query time vs joins materialized ahead of time, with the logic copied into each table.' },
      { q: 'Why give an AI agent a semantic layer instead of raw tables?', a: 'It asks for governed metrics by name instead of writing joins it can get wrong.' }
    ]
  }
});
