window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 06 · Quality and AI. Lessons on the board, English. */

/* ============ Data quality and contracts ============ */
DE_LESSONS.push({
  id: 'data-quality', module: 'quality', order: 1, icon: 'shield', view: 'board',
  title: { en: 'Catching bad data (quality checks and contracts)' },
  level: 'Intermediate', minutes: 2, tags: ['dbt tests', 'great expectations', 'soda', 'data contract', 'freshness', 'volume', 'lineage', 'observability'],
  steps: [
    { title: { en: 'Twice as much?' }, short: { en: 'The number' } },
    { title: { en: 'Wrong is worse than empty' }, short: { en: 'Trust' } },
    { title: { en: 'Put a gate in front' }, short: { en: 'The gate' } },
    { title: { en: 'Stop before the boss sees it' }, short: { en: 'Stop' } },
    { title: { en: 'Three bad rows' }, short: { en: 'Quarantine' } },
    { title: { en: 'Perfect rows, but too few' }, short: { en: 'Volume' } },
    { title: { en: 'Agree at the beginning' }, short: { en: 'The contract' } },
    { title: { en: 'Find it before your boss does' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Checks you should always have', body: `<ul><li>Primary key unique and not null.</li><li>Foreign keys exist in their dimensions.</li><li>Accepted values for enums.</li><li>Ranges (amount ≥ 0, no future dates).</li><li>Freshness: max(loaded_at) within SLA.</li><li>Volume vs recent history.</li><li>Reconciliation: totals match the source system.</li></ul>
      <pre><code>models:
  - name: fct_orders
    columns:
      - name: order_id
        data_tests: [unique, not_null]
      - name: status
        data_tests:
          - accepted_values: {values: ['placed', 'delivered', 'cancelled']}
      - name: driver_key
        data_tests:
          - relationships: {to: ref('dim_driver'), field: driver_key}</code></pre>` },
    { h: 'When to stop, warn or quarantine', body: `<table><tr><th>Failure</th><th>Response</th><th>Why</th></tr>
      <tr><td>Duplicate keys or broken joins on a finance table</td><td>Error: stop before gold</td><td>A wrong total is worse than yesterday's total</td></tr>
      <tr><td>A few rows with invalid values in a large load</td><td>Quarantine those rows, publish the rest, alert</td><td>One bad row shouldn't block everyone</td></tr>
      <tr><td>Volume or freshness looks odd but rows are valid</td><td>Warn and investigate; stop if it's a board-level number</td><td>Could be a real business change (a holiday)</td></tr>
      <tr><td>A new optional column appears</td><td>Warn only</td><td>Additive changes rarely break consumers</td></tr>
      <tr><td>A producer renames or drops a column</td><td>Fail in their CI via a data contract</td><td>Cheapest to fix before it ships</td></tr></table>` },
    { h: 'Tools', body: `<table><tr><th>Need</th><th>Tools</th></tr><tr><td>Rule tests</td><td>dbt tests, Great Expectations, Soda, Deequ</td></tr><tr><td>Anomaly / observability</td><td>Elementary, Monte Carlo, Bigeye</td></tr><tr><td>Lineage / catalog</td><td>OpenLineage, DataHub, OpenMetadata, Unity Catalog, Purview</td></tr><tr><td>Contracts</td><td>dbt model contracts, schema registry, Data Contract Specification</td></tr></table>
      <p>Great Expectations is now <b>GX Core</b> (1.x); the 0.18 line is legacy, so older tutorials use names that changed.</p>` },
    { h: 'Tests vs monitors, contracts and SLOs', body: `<table><tr><th></th><th>Tests</th><th>Monitors (observability)</th></tr>
      <tr><td>Catch</td><td>Known failures you wrote a rule for</td><td>Unknown failures: nobody predicted them</td></tr>
      <tr><td>Examples</td><td>unique, not_null, accepted values, reconciliation</td><td>Freshness, volume, schema changes, distribution shifts, lineage impact</td></tr>
      <tr><td>Run</td><td>In the pipeline, can block publishing</td><td>Continuously on the tables, alert with context</td></tr></table>
      <ul><li><b>The six dimensions</b> (DAMA UK): completeness, uniqueness, validity, consistency, timeliness, accuracy. Volume is not a dimension; it is a monitor signal.</li>
      <li><b>Where to test:</b> on arrival (schema, freshness), after each transformation (keys, joins), before publishing (business rules, reconciliation).</li>
      <li><b>Data contracts</b> are owned by the producer and checked in their CI. The Open Data Contract Standard (ODCS) is an emerging spec for writing them.</li>
      <li><b>Data SLOs:</b> agree targets such as "orders table fresh by 02:30 on 99% of days" and track them like service SLOs.</li></ul>` }
  ],
  quiz: [
    { q: 'Every row is valid but only 10% of usual rows arrived. Which check catches it?', a: ['not_null', 'accepted_values', 'Volume vs history', 'unique'], c: 2, why: 'Row rules pass; only volume comparison reveals it.' },
    { q: 'A critical uniqueness test fails. What protects the CFO dashboard?', a: ['Publish anyway', 'Block publish (or quarantine) and alert', 'Delete the dashboard', 'Ignore'], c: 1, why: 'Severity-based gating.' },
    { q: 'Main idea of a data contract?', a: ['A legal NDA', 'An agreed, versioned schema and meaning enforced in the producer\'s CI', 'A backup', 'A dashboard SLA'], c: 1, why: 'Shift quality left.' },
    { q: 'Which is NOT one of the six data quality dimensions?', a: ['Accuracy', 'Timeliness', 'Volume', 'Uniqueness'], c: 2, why: 'The six are completeness, uniqueness, validity, consistency, timeliness and accuracy; volume is a monitor signal.' },
    { q: 'Test vs monitor in one line?', a: ['They are the same', 'Tests catch failures you predicted; monitors catch the ones you didn\'t', 'Monitors only run in CI', 'Tests only run in production'], c: 1, why: 'Known-unknowns vs unknown-unknowns.' }
  ],
  rules: ['<b>Never trust source data.</b>', '<b>Block on critical, warn on the rest.</b>', '<b>Quarantine bad rows with the reason.</b>', '<b>Monitor volume and freshness.</b>', '<b>Shift left with data contracts.</b>'],
  interview: 'I test every load for completeness, uniqueness, validity, consistency, timeliness and accuracy, and monitor volume and freshness for the failures no rule predicts. Critical failures block publishing, bad rows go to quarantine with a reason, alerts carry lineage context, and data contracts in the producer\'s CI catch breaking changes upstream.'
});

/* ============ Governance, security and privacy ============ */
DE_LESSONS.push({
  id: 'governance-security', module: 'quality', order: 2, icon: 'lock', view: 'board',
  title: { en: 'Who may see what (governance and privacy)' },
  level: 'Intermediate', minutes: 2, tags: ['pii', 'pdpl', 'masking', 'rbac', 'row level security', 'catalog', 'audit', 'data residency', 'encryption'],
  steps: [
    { title: { en: 'Everything is open' }, short: { en: 'Open table' } },
    { title: { en: 'Know what you have' }, short: { en: 'The catalog' } },
    { title: { en: 'Roles, not people' }, short: { en: 'Roles' } },
    { title: { en: 'One table, two views' }, short: { en: 'Masking' } },
    { title: { en: 'Hide rows too' }, short: { en: 'Row security' } },
    { title: { en: 'A code instead of a phone' }, short: { en: 'A code' } },
    { title: { en: 'Who looked at what?' }, short: { en: 'The log' } },
    { title: { en: 'Keep less' }, short: { en: 'Delete' } }
  ],
  deep: [
    { h: 'Controls at a glance', body: `<table><tr><th>Control</th><th>Protects against</th><th>Example</th></tr><tr><td>Classification + tags</td><td>Unknown sensitive data</td><td>Purview / Unity Catalog scanners</td></tr><tr><td>RBAC, least privilege</td><td>Over-broad access</td><td>analyst, support, finance roles</td></tr><tr><td>Column masking</td><td>Exposure of PII fields</td><td>Snowflake masking policies, Databricks column masks</td></tr><tr><td>Row-level security</td><td>Seeing other teams' rows</td><td>Row access policies, Power BI RLS</td></tr><tr><td>Encryption + key vault</td><td>Stolen disks/backups</td><td>Customer-managed keys</td></tr><tr><td>Audit logs</td><td>Undetected misuse</td><td>Access history review</td></tr><tr><td>Retention / deletion</td><td>Keeping data too long</td><td>Lifecycle + deletion workflows</td></tr></table>` },
    { h: 'A masking policy (Snowflake)', body: `<pre><code>CREATE MASKING POLICY phone_mask AS (val STRING) RETURNS STRING -&gt;
  CASE WHEN IS_ROLE_IN_SESSION('SUPPORT') THEN val
       ELSE CONCAT(LEFT(val, 3), '*****', RIGHT(val, 2)) END;

ALTER TAG pii_phone SET MASKING POLICY phone_mask;   -- every column tagged pii_phone is masked</code></pre>` },
    { h: 'RBAC vs ABAC, and privacy engineering', body: `<ul><li><b>RBAC vs ABAC:</b> role-based access grants by role; attribute-based access decides from tags on the data and attributes of the user. Databricks recommends ABAC policies on governed tags at scale (row filters and column masks are SQL UDFs), and table owners can't override them.</li>
      <li><b>Pseudonymized data is still personal data:</b> an unsalted SHA-256 of an email or phone can be reversed by hashing a list of candidates. Use HMAC with a secret key, or tokenization.</li>
      <li><b>Static vs dynamic masking:</b> static masking writes a masked copy (for dev and test); dynamic masking hides values at query time from the real table.</li>
      <li><b>Envelope encryption:</b> data keys encrypt the data; a master key in a KMS encrypts the data keys.</li>
      <li><b>Crypto-shredding:</b> encrypt each person's data with their own key and delete the key to make every copy unreadable, including backups.</li>
      <li><b>Right to be forgotten in a lake:</b> GDPR Article 17 asks for erasure "without undue delay". Delete in every layer, then physically remove old files: Delta keeps deleted rows in old files until VACUUM (7-day default retention, not automatic; with deletion vectors run REORG … APPLY (PURGE) first); Iceberg needs snapshot expiry.</li>
      <li><b>Lineage:</b> OpenLineage models datasets, jobs and runs with facets (Marquez is the reference implementation). Column-level lineage tells you which dashboards a PII column reaches.</li></ul>` }
  ],
  quiz: [
    { q: 'Analysts need order trends but not phone numbers. Best approach?', a: ['Make a copy without the column', 'A masking policy on the PII tag for the analyst role', 'Trust analysts', 'Delete phones'], c: 1, why: 'One table, policy-driven views, no copies to keep in sync.' },
    { q: 'Grant access to…', a: ['Individual people', 'Roles with least privilege', 'Everyone, then revoke', 'Only admins'], c: 1, why: 'Roles are auditable and maintainable.' },
    { q: 'What should drive which columns get masked?', a: ['Column names guessed by hand', 'Classification tags from the catalog', 'Table size', 'Random'], c: 1, why: 'Tags scale and apply automatically.' },
    { q: 'Is SHA-256 of a customer\'s email anonymous?', a: ['Yes', 'No: anyone with a list of emails can hash and match; use HMAC or tokenization', 'Only if stored in Parquet', 'Only in the EU'], c: 1, why: 'Unsalted hashes are pseudonymous at best and reversible by guessing.' },
    { q: 'You ran DELETE for a customer on a Delta table. Are they gone from storage?', a: ['Yes', 'Not until old files are removed by VACUUM after the retention period', 'Only after OPTIMIZE', 'Only in the catalog'], c: 1, why: 'Old table versions still hold the rows until VACUUM.' }
  ],
  rules: ['<b>Classify and tag first.</b>', '<b>Roles + least privilege.</b>', '<b>Mask columns, filter rows — don\'t copy.</b>', '<b>Encrypt, audit, keep regulated data in-region.</b>', '<b>Retention and deletion by design.</b>'],
  interview: 'I start by classifying data in a catalog and tagging PII, then attach masking and row-access policies to those tags, grant access to roles with least privilege, encrypt with managed keys, audit sensitive access, keep regulated data in the required region, and enforce retention and deletion — in line with PDPL.'
});

/* ============ MCP and AI agents ============ */
DE_LESSONS.push({
  id: 'mcp-ai', module: 'ai-foundations', order: 9, icon: 'bot', view: 'board',
  title: { en: 'Give an LLM tools (MCP and agents)' },
  level: 'Intermediate', minutes: 2, tags: ['mcp', 'model context protocol', 'claude', 'agent', 'tools', 'guardrails'],
  steps: [
    { title: { en: 'An empty dashboard' }, short: { en: 'The question' } },
    { title: { en: 'One standard plug' }, short: { en: 'MCP' } },
    { title: { en: 'Here is what I can do' }, short: { en: 'The tools' } },
    { title: { en: 'Look at the jobs' }, short: { en: 'The jobs' } },
    { title: { en: 'Look at the data' }, short: { en: 'The data' } },
    { title: { en: 'Look at the code' }, short: { en: 'The code' } },
    { title: { en: 'A person presses the button' }, short: { en: 'The limits' } },
    { title: { en: 'Data is not an order' }, short: { en: 'Be careful' } },
    { title: { en: 'You decide' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'MCP building blocks', body: `<table><tr><th>Concept</th><th>What</th><th>Example</th></tr><tr><td>Host / client</td><td>The AI app</td><td>Claude Desktop, Claude Code, an IDE</td></tr><tr><td>Server</td><td>Exposes one system</td><td>Postgres, Snowflake, BigQuery, Airflow, GitHub, dbt</td></tr><tr><td>Tools</td><td>Callable functions with JSON schemas</td><td>run_query, get_task_logs</td></tr><tr><td>Resources</td><td>Readable context</td><td>Schemas, dbt docs, runbooks</td></tr><tr><td>Prompts</td><td>Reusable templates</td><td>"Investigate failed run"</td></tr></table>` },
    { h: 'When to use MCP, and when not', body: `<table><tr><th>Situation</th><th>Pick</th></tr>
      <tr><td>Investigating an incident across the warehouse, Airflow and Git</td><td>An AI agent with read-only MCP servers</td></tr>
      <tr><td>A repeatable, well-defined job (the nightly load)</td><td>A normal pipeline, not an agent: deterministic and cheaper</td></tr>
      <tr><td>Changes to production data or code</td><td>The agent drafts a pull request; a person approves and CI tests</td></tr>
      <tr><td>Tables with personal data</td><td>Masked views behind the MCP server, or no access at all</td></tr></table>` },
    { h: 'Risks to mention', body: `<ul><li>Confident but wrong SQL → tests, semantic layer, review.</li><li>PII sent to a model → masking, approved providers.</li><li>Prompt injection from data/logs → content never grants permissions.</li><li>Over-privileged agents → read-only roles, human approval.</li><li>Runaway cost → quotas and query limits.</li></ul>` },
    { h: 'Tool calling vs MCP, workflows vs agents', body: `<table><tr><th>Pair</th><th>Difference</th></tr>
      <tr><td>Tool calling vs MCP</td><td>Tool calling is a model API feature: the model asks to call a function you described. MCP is a client-server protocol that serves tools, resources and prompts from any system to any MCP host.</td></tr>
      <tr><td>Workflow vs agent</td><td>A workflow follows code paths you wrote (step 1, then step 2). An agent lets the model choose the next step. Anthropic's advice: start with the simplest thing that works, and add agency only when it pays.</td></tr></table>` },
    { h: 'What changed in MCP 2026-07-28', body: `<ul><li><b>Stateless core:</b> the <code>initialize</code> handshake and the session id are gone. Each request carries its protocol version and client capabilities in <code>_meta</code>, so servers scale like ordinary HTTP services.</li>
      <li><b>Cacheable lists:</b> results of <code>tools/list</code>, <code>resources/list</code> and <code>prompts/list</code> carry cache hints (<code>ttlMs</code>, <code>cacheScope</code>).</li>
      <li><b>Deprecated:</b> Roots, Sampling and Logging, under a new deprecation policy.</li>
      <li><b>Security:</b> issuer validation against OAuth mix-up attacks. Prompt injection is still the main risk for data agents (OWASP Top 10 for LLM applications): content an agent reads must never grant it permissions.</li></ul>` }
  ],
  quiz: [
    { q: 'What does an MCP server expose?', a: ['A chat window', 'Tools, resources and prompts for one system', 'Model weights', 'A replica'], c: 1, why: 'A standard interface to one system.' },
    { q: 'Credentials for an investigation agent?', a: ['Admin', 'Read-only with masked PII and limits', 'Your password', 'None'], c: 1, why: 'Least privilege.' },
    { q: 'An agent found a fix. How does it reach production?', a: ['Agent deploys', 'Pull request through review and CI', 'Paste in console', 'Email'], c: 1, why: 'Humans and CI stay in the loop.' },
    { q: 'Does the MCP 2026-07-28 spec still need an initialize handshake per session?', a: ['Yes', 'No: the core is stateless; each request carries its version and capabilities', 'Only for resources', 'Only over stdio'], c: 1, why: 'The handshake and session id were removed.' },
    { q: 'Tool calling vs MCP?', a: ['Same thing', 'Tool calling is the model asking to call a function; MCP is the protocol that serves tools from systems to hosts', 'MCP is a model', 'Tool calling needs MCP'], c: 1, why: 'One is a model API feature, the other a client-server protocol.' }
  ],
  rules: ['<b>Connect AI through MCP servers.</b>', '<b>Least privilege, masked PII, limits, audit.</b>', '<b>Agents read and draft; humans approve.</b>', '<b>Data never grants permissions.</b>'],
  interview: 'MCP is an open protocol that lets AI clients call tools and read context through small servers. I use it so an agent can query the warehouse with a read-only role, read orchestrator runs and search code, then draft fixes as pull requests that humans review — with masking, limits and audit logs.'
});

/* ============ Using AI well as a data engineer ============ */
DE_LESSONS.push({
  id: 'ai-workflow', module: 'ai-foundations', order: 12, icon: 'bot', view: 'board',
  title: { en: 'Using AI in your daily work' },
  level: 'Beginner', minutes: 2, tags: ['ai', 'claude code', 'copilot', 'prompting', 'context', 'tests', 'review', 'productivity'],
  steps: [
    { title: { en: 'Fast, and wrong' }, short: { en: 'The problem' } },
    { title: { en: 'It never saw your tables' }, short: { en: 'Why' } },
    { title: { en: 'Show it first' }, short: { en: 'Context' } },
    { title: { en: 'A plan before any code' }, short: { en: 'A plan' } },
    { title: { en: 'Let tests decide' }, short: { en: 'Tests' } },
    { title: { en: 'Read it yourself' }, short: { en: 'Review' } },
    { title: { en: 'What it\'s good at' }, short: { en: 'Good at' } },
    { title: { en: 'What never changes' }, short: { en: 'The rules' } },
    { title: { en: 'The part that\'s yours' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'A good prompt for a new model', body: `<pre><code>Context: dbt project in ./models (Snowflake). Read models/staging/stg_orders.sql and
stg_payments.sql and follow conventions in CLAUDE.md.

Goal: fct_orders — one row per delivered order (grain!), with amount, paid_amount,
delivery_minutes, driver_key. Payments can have several rows per order: aggregate first.

First: propose a plan (sources, joins, grain, tests). Don't write code yet.
Then: write the model + schema tests (unique/not_null order_id, relationships to dim_driver,
accepted_values status) + a reconciliation test against raw.orders for yesterday.</code></pre>` },
    { h: 'Review checklist for AI-written SQL', body: `<ul><li>Does every column actually exist? Run it.</li><li>Is the grain what you asked for? Row count vs source.</li><li>Any join to a many-side table (fan-out)?</li><li>Filters: time zone (Asia/Riyadh vs UTC), inclusive/exclusive dates, NULL handling.</li><li>Cost: partitions pruned? SELECT *? Bytes scanned?</li><li>Business definitions match the semantic layer?</li></ul>` },
    { h: 'Where AI helps most', body: `<table><tr><th>Task</th><th>Why it works</th></tr><tr><td>Explaining legacy code</td><td>Reading is low risk, saves hours</td></tr><tr><td>Dialect migration</td><td>Mechanical, testable by comparing outputs</td></tr><tr><td>Docs and column descriptions</td><td>Tedious, easy to review</td></tr><tr><td>Tests and edge cases</td><td>AI is good at thinking of what could break</td></tr><tr><td>Debugging from logs</td><td>Pattern matching across long logs</td></tr></table>` },
    { h: 'When an LLM runs inside a pipeline', body: `<ul><li><b>Reproducibility:</b> use temperature 0 and a JSON schema for structured output, pin the model version, and still validate every row against the schema; temperature 0 makes output far more stable but not guaranteed identical.</li>
      <li><b>Cost is tokens:</b> estimate input plus output tokens per row times rows; use the provider's batch API for offline enrichment (cheaper, slower) and prompt caching for a long shared instruction.</li>
      <li><b>Prefer rules when they work:</b> a regex, a lookup table or SQL is cheaper, faster and deterministic. Use the LLM for genuinely fuzzy text.</li>
      <li><b>Validating AI-written SQL:</b> run EXPLAIN, compare row counts with the source, reconcile totals, and diff results against the old query on a sample day.</li></ul>` }
  ],
  quiz: [
    { q: 'AI-written SQL runs and returns numbers. Before shipping you should…', a: ['Ship it', 'Run tests, check grain/joins/cost, reconcile with source', 'Ask the AI if it is sure', 'Add comments'], c: 1, why: 'Tests and review decide, not confidence.' },
    { q: 'Best way to stop the AI inventing column names?', a: ['Ask it to be careful', 'Give it real schemas and an example model', 'Use a bigger model', 'Shorter prompts'], c: 1, why: 'Context removes guessing.' },
    { q: 'Which is a poor use of an AI agent?', a: ['Explaining a legacy procedure', 'Writing tests', 'Writing directly to production tables unsupervised', 'Drafting documentation'], c: 2, why: 'Production changes need review and CI.' },
    { q: 'A pipeline classifies 2 million reviews with an LLM overnight. What lowers cost most?', a: ['A bigger model', 'The provider\'s batch API, and short prompts with cached shared instructions', 'Higher temperature', 'Running it twice'], c: 1, why: 'Cost scales with tokens; batch and caching cut the price per token.' },
    { q: 'Does temperature 0 guarantee identical LLM output every run?', a: ['Yes', 'No: far more stable, not guaranteed; validate with a schema', 'Only for short prompts', 'Only on Fridays'], c: 1, why: 'Pin the model and validate every row.' }
  ],
  rules: ['<b>Context in:</b> real schemas, conventions, examples.', '<b>Plan first, small steps.</b>', '<b>Tests decide; reconcile with the source.</b>', '<b>Review like a junior\'s PR — you own it.</b>', '<b>No PII in unapproved tools; no direct prod writes.</b>'],
  interview: 'I use AI heavily but deliberately: I give it real schemas and conventions, ask for a plan before code, build in small steps, let dbt tests and reconciliation decide correctness, and review grain, joins and cost myself. It shines at explaining legacy code, migrations, documentation, tests and debugging; personal data and production writes stay behind guardrails.'
});

/* ============ Data pipelines for AI (RAG) ============ */
DE_LESSONS.push({
  id: 'ai-data-pipelines', module: 'ai-foundations', order: 8, icon: 'layers', view: 'board',
  title: { en: 'Let an LLM answer from your documents (RAG)' },
  level: 'Intermediate', minutes: 2, tags: ['rag', 'embeddings', 'vector database', 'chunking', 'llm', 'feature store', 'retrieval', 'evaluation'],
  steps: [
    { title: { en: 'It just sounded sure' }, short: { en: 'The problem' } },
    { title: { en: 'Hand it the right page' }, short: { en: 'RAG' } },
    { title: { en: 'Collect the pages' }, short: { en: 'Collect' } },
    { title: { en: 'Cut them into pieces' }, short: { en: 'Chunks' } },
    { title: { en: 'Turn meaning into numbers' }, short: { en: 'Embeddings' } },
    { title: { en: 'The three closest pieces' }, short: { en: 'The answer' } },
    { title: { en: 'Exact words too' }, short: { en: 'Word search' } },
    { title: { en: 'The rule changes' }, short: { en: 'Keep it fresh' } },
    { title: { en: 'Fifty real questions' }, short: { en: 'Check it' } }
  ],
  deep: [
    { h: 'The RAG pipeline', body: `<table><tr><th>Stage</th><th>Decisions</th></tr><tr><td>Ingest</td><td>Sources, incremental sync, deletions</td></tr><tr><td>Clean</td><td>Dedupe, drop stale versions, remove PII, normalize text</td></tr><tr><td>Chunk</td><td>Size (~200–800 tokens), overlap, keep headings/structure</td></tr><tr><td>Embed</td><td>Model choice (a multilingual model if the documents are multilingual), batch, re-embed into a new index when the model changes</td></tr><tr><td>Index</td><td>Vector store + metadata (source, updated_at, language, access level)</td></tr><tr><td>Retrieve</td><td>Top-k, hybrid (keyword + vector), permission filters, reranking</td></tr><tr><td>Evaluate</td><td>Golden questions, retrieval hit rate, answer correctness</td></tr></table>` },
    { h: 'When to use which', body: `<table><tr><th>Need</th><th>Pick</th><th>Why</th></tr>
      <tr><td>Answers from your own policies, docs or tickets that change often</td><td>RAG</td><td>Update the index, not the model; answers can cite sources</td></tr>
      <tr><td>A few short documents per question</td><td>Put them directly in the prompt (long context)</td><td>No index to build or keep fresh</td></tr>
      <tr><td>A fixed style or format the model keeps getting wrong</td><td>Fine-tuning (often with RAG for the facts)</td><td>Teaches behaviour, not up-to-date knowledge</td></tr>
      <tr><td>Exact numbers: order status, wallet balance</td><td>A tool call or SQL against the database, not RAG</td><td>Vector search finds similar text, not exact current values</td></tr></table>` },
    { h: 'Retrieval in depth: indexes, hybrid search, metrics', body: `<table><tr><th>Vector index</th><th>How</th><th>Trade-off</th></tr>
      <tr><td>HNSW</td><td>A layered graph of near neighbours</td><td>Fast, high recall, memory-heavy; supports incremental inserts</td></tr>
      <tr><td>IVF</td><td>Cluster vectors, search only the nearest clusters</td><td>Cheaper memory; needs training and periodic rebuilds as data drifts</td></tr>
      <tr><td>PQ (product quantization)</td><td>Compress vectors into short codes</td><td>Large memory savings at some recall cost</td></tr></table>
      <ul><li><b>pgvector:</b> HNSW needs no training step; IVFFlat builds faster but should be rebuilt as the data changes.</li>
      <li><b>Hybrid search:</b> BM25 keyword search finds exact SKUs, error codes and names that embeddings blur; combine both result lists.</li>
      <li><b>Reranking:</b> a cross-encoder scores each (question, chunk) pair together; slower than the bi-encoder embedding search, so rerank only the top 20 to 100.</li>
      <li><b>Contextual Retrieval (Anthropic):</b> prepend a short chunk-specific context before embedding. Top-20 retrieval failures fell 35% with contextual embeddings, 49% adding contextual BM25, 67% adding reranking.</li>
      <li><b>Permissions:</b> enforce access in the retrieval filter (pre-filter on metadata), never by asking the model to hide things. Post-filtering after top-k can return too few results.</li>
      <li><b>Model change:</b> vectors from two embedding models aren't comparable; re-embed into a new index and switch (blue-green).</li>
      <li><b>Metrics:</b> retrieval quality with recall@k, MRR and nDCG; answer quality with faithfulness and context precision and recall (RAGAS-style metrics).</li></ul>` },
    { h: 'Other "data for AI" work', body: `<ul><li><b>Feature stores</b> (Feast, Databricks): the same feature definitions for training and real-time serving, point-in-time correct.</li><li><b>Training datasets:</b> versioned, deduplicated, with lineage and consent.</li><li><b>LLM observability:</b> logging prompts/responses (with PII care) to monitor quality and cost.</li></ul>` }
  ],
  quiz: [
    { q: 'An assistant invents a refund policy. Best fix?', a: ['A bigger model', 'RAG over the real policy documents', 'Longer prompts', 'Disable the bot'], c: 1, why: 'Ground answers in retrieved company content.' },
    { q: 'The policy changed yesterday. What should the pipeline do?', a: ['Rebuild everything monthly', 'Re-chunk and re-embed only changed docs, delete removed ones', 'Nothing', 'Retrain the LLM'], c: 1, why: 'Incremental freshness, like CDC for documents.' },
    { q: 'Support tickets contain phone numbers. Before embedding…', a: ['Keep them', 'Strip PII', 'Encrypt the vectors only', 'Translate them'], c: 1, why: 'PII must not leak into AI indexes.' },
    { q: 'Vector search keeps missing exact error codes like E-4012. Fix?', a: ['A bigger embedding model', 'Hybrid search: add BM25 keyword retrieval, then rerank', 'Longer chunks', 'Lower temperature'], c: 1, why: 'Embeddings capture meaning and blur exact tokens; keyword search catches them.' },
    { q: 'Where should document permissions be enforced in RAG?', a: ['In the system prompt', 'In the retrieval filter, before chunks reach the model', 'After the answer is written', 'Nowhere'], c: 1, why: 'The model can\'t leak what it never received.' }
  ],
  rules: ['<b>RAG is a data pipeline.</b>', '<b>Clean and remove PII before embedding.</b>', '<b>Store metadata: source, freshness, access level.</b>', '<b>Incremental re-embed; delete removed docs.</b>', '<b>Evaluate with real questions.</b>'],
  interview: 'I treat RAG as a data pipeline: ingest documents incrementally, clean and strip PII, chunk with overlap, embed with a suitable multilingual model, and index vectors with metadata like source, freshness and access level. I keep it fresh by re-embedding changed and deleting removed documents, filter retrieval by permissions, and evaluate with a golden question set.'
});
