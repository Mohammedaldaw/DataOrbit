/* Module 02 knobs and sources (docs/build-spec.md). */
DE_EXTRAS({
  'star-schema': {
    knob: {
      label: { en: 'How you build it' },
      from: 5,
      options: [
        { label: { en: 'One row per order' }, caption: { en: 'The fee is there once, so the total is right.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'A star' }, caption: { en: 'Two joins take you from the orders to the city and the month.' }, play: [[5, 0], [6, 0]] },
        { label: { en: 'A snowflake' }, caption: { en: 'The city moves to its own table, and the same question needs one more join.' }, play: [[6, 0], [7, 0]] },
        { label: { en: 'Shared dimensions' }, caption: { en: 'Sales and ratings use the same restaurants and dates.' }, play: [[7, 0], [8, 0]] }
      ]
    },
    sources: [
      { title: 'Kimball and Ross: The Data Warehouse Toolkit, 3rd ed. (Wiley, 2013)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/data-warehouse-dw-toolkit/', kind: 'book' },
      { title: 'Kimball Group: Dimensional Modeling Techniques', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/', kind: 'docs' }
    ]
  },

  'scd': {
    knob: {
      label: { en: 'When the city changes' },
      from: 5,
      options: [
        { label: { en: 'Overwrite it' }, caption: { en: 'October\'s sales move to Jeddah, where nothing was sold.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'Add a new row' }, caption: { en: 'Each order keeps pointing to the version it belongs to.' }, play: [[2, 0], [4, 0]] },
        { label: { en: 'Add a column' }, caption: { en: 'One step back is remembered, and a second move loses Riyadh.' }, play: [[5, 0], [6, 0]] }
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
      label: { en: 'What you keep' },
      from: 6,
      options: [
        { label: { en: 'Every event' }, caption: { en: 'One row for each thing that happened.' }, play: [[0, 0], [1, 0]] },
        { label: { en: 'A nightly picture' }, caption: { en: 'One row for each wallet, each day.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'One row that fills in' }, caption: { en: 'The order gets its times one by one.' }, play: [[3, 0], [4, 0]] },
        { label: { en: 'Only who and when' }, caption: { en: 'No number in the row, so you count the rows.' }, play: [[4, 0], [5, 0]] }
      ]
    },
    sources: [
      { title: 'Kimball Group: Dimensional Modeling Techniques (fact table types)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/', kind: 'docs' },
      { title: 'Kimball and Ross: The Data Warehouse Toolkit, 3rd ed. (Wiley, 2013)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/data-warehouse-dw-toolkit/', kind: 'book' }
    ]
  },

  'data-vault': {
    knob: {
      label: { en: 'What happens' },
      from: 5,
      options: [
        { label: { en: 'Sara moves' }, caption: { en: 'A new row goes into the satellite, and nothing is edited.' }, play: [[2, 0], [3, 0]] },
        { label: { en: 'A new system arrives' }, caption: { en: 'One more satellite hangs on the same hub.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'You ask a question' }, caption: { en: 'A star on top of the vault answers it.' }, play: [[5, 0], [6, 0]] }
      ]
    },
    sources: [
      { title: 'Linstedt and Olschimke: Building a Scalable Data Warehouse with Data Vault 2.0 (Morgan Kaufmann, 2015)', kind: 'book' },
      { title: 'Reis and Housley: Fundamentals of Data Engineering (O\'Reilly, 2022)', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' }
    ]
  },

  'semantic-layer': {
    knob: {
      label: { en: 'Who decides what active means' },
      from: 6,
      options: [
        { label: { en: 'Each team' }, caption: { en: 'Two queries, two ideas of active, two numbers.' }, play: [[1, 0], [2, 0]] },
        { label: { en: 'One definition' }, caption: { en: 'Every tool asks the same place and gets the same number.' }, play: [[2, 0], [4, 0]] },
        { label: { en: 'A new rule' }, caption: { en: 'One line changes, and every report follows.' }, play: [[4, 0], [5, 0]] },
        { label: { en: 'An average of averages' }, caption: { en: '35 looks right, but the real rate is 31 percent.' }, play: [[5, 0], [6, 0]] }
      ]
    },
    sources: [
      { title: 'dbt docs: Semantic Layer (MetricFlow)', url: 'https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl', kind: 'docs' },
      { title: 'Reis and Housley: Fundamentals of Data Engineering (O\'Reilly, 2022)', url: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/', kind: 'book' },
      { title: 'Kimball and Ross: The Data Warehouse Toolkit, 3rd ed. (Wiley, 2013)', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/books/data-warehouse-dw-toolkit/', kind: 'book' }
    ]
  }
});
