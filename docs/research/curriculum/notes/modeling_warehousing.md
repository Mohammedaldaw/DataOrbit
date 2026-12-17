# Data Modeling, Warehousing and Storage at Scale: Interview Concepts and Best Sources

Scope: what interviewers at strong tech companies expect on modeling, warehousing, lakehouse formats and MPP internals, plus the 3-6 best sources for each topic. Researched December 2026. Every "Cited Findings" bullet links to a source. Checklist items that come from standard practice, without a specific page found this session, are marked "(practitioner standard)" and should be checked against the cited book or doc before they go into a lesson. Chapter numbers for Kimball and Reis & Housley come from memory of the books and are flagged in Gaps.

---

## 1. Data engineering lifecycle and undercurrents (Reis & Housley)

### Takeaway
Interviewers use the Reis & Housley framing to see whether a candidate thinks end to end. The lifecycle stages are generation, storage, ingestion, transformation and serving. Six "undercurrents" run across all stages: security, data management, DataOps, data architecture, orchestration and software engineering.

### Cited Findings
- Six undercurrents: security, data management, DataOps, data architecture, orchestration and software engineering. Some secondary summaries list only four, which is incomplete. — [Xebia summary](https://xebia.com/blog/fundamentals-of-data-engineering/); [DeepLearning.AI specialization notes](https://guyardon.github.io/data-engineering-specialization/notes/course-1-introduction-to-data-engineering/week-2-the-data-engineering-lifecycle-undercurrents/22-introduction-to-the-undercurrents/); incomplete list in [Medium](https://medium.com/@abdibrokhim/data-engineering-lifecycle-undercurrents-d22ca4933a72)
- Security in this framing means least privilege, and also least *duration*: access only for the people and systems that need it, and only for as long as needed. It covers IAM, network security and encryption. — [Redpanda guide](https://redpanda.com/guides/fundamentals-of-data-engineering)
- Data management covers governance, lineage, modeling, storage, integration and lifecycle. DataOps borrows from Agile, DevOps and statistical process control. Orchestration means coordinating dependent tasks on a schedule; Airflow is the usual example. — [Xebia](https://xebia.com/blog/fundamentals-of-data-engineering/); [manish-chet notes](https://manish-chet.github.io/Data-Engineering-Notes/DataEngineering/DEundercurrent)
- Primary book: *Fundamentals of Data Engineering*, Reis & Housley, O'Reilly, 2022. — [O'Reilly](https://oreilly.com/library/view/~/9781098108298)

**Interview checklist (practitioner standard):**
- Name the 5 stages and give one technology and one failure mode for each.
- Where does modeling sit? (Transformation, with serving-layer concerns.) How does the source system (generation) constrain ingestion (CDC vs batch extract)?
- Undercurrent questions: "How do you handle PII in this pipeline?" (security), "How do you know the data is correct?" (DataOps, data quality tests, observability), "How would you backfill?" (orchestration, idempotency).
- Reversible vs irreversible decisions (Bezos "two-way doors"), which the book uses for architecture choices. Also build vs buy, and TCO / opportunity cost.

**Best sources**
| Source | URL | Why | Cost |
|---|---|---|---|
| *Fundamentals of Data Engineering* (Reis & Housley). Ch 2 is the lifecycle and undercurrents; Ch 3 good architecture; Ch 4 choosing technologies; Ch 6-9 storage, ingestion, queries/modeling/transformation, serving | https://oreilly.com/library/view/~/9781098108298 | The framing interviewers reference | Paid (O'Reilly subscription or purchase) |
| DeepLearning.AI / AWS Data Engineering Specialization (taught by Joe Reis) | https://www.coursera.org/professional-certificates/data-engineering | Course version of the book; free to audit | Freemium |
| Community notes on the undercurrents | https://guyardon.github.io/data-engineering-specialization/ | Free, quick review | Free |

### Inferences
- In a lesson, map each undercurrent to a concrete interview question. Candidates do badly when they list the undercurrents but cannot apply them.

### Gaps
- Chapter numbers are from memory of the book. I did not verify them against the table of contents this session.

---

## 2. Warehouse vs data lake vs lakehouse; data mesh; data fabric

### Takeaway
The expected answer is the evolution story: a warehouse gives schema-on-write, governed SQL; a lake gives cheap object storage with schema-on-read but tends to become a "swamp"; a lakehouse adds a transactional metadata layer over open files. Data mesh is an organizational and ownership model, not a technology. Data fabric is a metadata- and automation-driven integration approach. Interviewers often check that candidates do not confuse mesh with fabric.

### Cited Findings
- The Lakehouse paper (Armbrust, Ghodsi, Xin, Zaharia, CIDR 2021) argues that warehouses will be replaced by platforms built on open direct-access formats (Parquet/ORC), with first-class ML support. Its components are an object store, an open file format, a transactional metadata layer, and performance features (caching, indexes/statistics, data layout). A Parquet-based prototype was competitive with cloud warehouses on TPC-DS. — [CIDR 2021 paper PDF](https://www.databricks.com/wp-content/uploads/2020/12/cidr_lakehouse.pdf); [CIDR proceedings page](https://vldb.org/cidrdb/2021/lakehouse-a-new-generation-of-open-platforms-that-unify-data-warehousing-and-advanced-analytics.html)
- Data mesh has four principles: domain-oriented decentralized ownership and architecture; data as a product; self-serve data infrastructure as a platform; federated computational governance. — [Martin Fowler / Dehghani, "Data Mesh Principles and Logical Architecture"](https://martinfowler.com/articles/data-mesh-principles.html)
- Data products should be discoverable, addressable, trustworthy, self-describing, interoperable and secure. — [Wikipedia: Data mesh](https://en.wikipedia.org/wiki/Data_mesh)
- In federated governance, global standards are set centrally and enforced by domain teams. — [Google Cloud: What is data mesh](https://cloud.google.com/discover/what-is-data-mesh)
- Adoption problem: companies struggle to federate governance for activities that used to be centrally owned, especially security, privacy and regulatory work. — [NAV case study, arXiv](https://arxiv.org/pdf/2204.09979)

**Interview checklist (practitioner standard):**
- Schema-on-write vs schema-on-read; storage/compute coupling; ACID on object storage; who the users are (BI vs DS/ML); cost profile.
- "Why did lakes become swamps?" No ACID, no schema enforcement, small files, no governance or catalog.
- "What makes a lake a lakehouse?" A table format (Delta/Iceberg/Hudi) plus a catalog plus a governance layer.
- Medallion architecture (bronze/silver/gold): what belongs in each layer. Trick question: medallion is not a modeling method, and you still model the gold layer (Kimball, OBT and so on).
- Mesh vs fabric: mesh means decentralized ownership by domain teams (sociotechnical). Fabric means centralized, metadata- and AI-driven integration and virtualization (technology). They can coexist.
- When mesh is wrong: small organizations, low data maturity, no platform team.
- Inmon CIF (normalized 3NF EDW, then data marts) vs Kimball bus architecture (conformed dimensional marts).

**Best sources**
| Source | URL | Why | Cost |
|---|---|---|---|
| Lakehouse CIDR 2021 paper | https://www.databricks.com/wp-content/uploads/2020/12/cidr_lakehouse.pdf | Primary definition of lakehouse | Free |
| Dehghani, "Data Mesh Principles and Logical Architecture" | https://martinfowler.com/articles/data-mesh-principles.html | Primary statement of the four principles | Free |
| Dehghani, *Data Mesh* (O'Reilly, 2022) | https://www.oreilly.com/library/view/data-mesh/9781492092384/ | Full treatment | Paid |
| *Fundamentals of Data Engineering* Ch 3 (architecture: warehouse, lake, lakehouse, mesh) | https://oreilly.com/library/view/~/9781098108298 | Balanced comparison | Paid |

### Inferences
- A common senior-level follow-up is "you are a 50-person startup; would you build a mesh?" A good answer weighs organizational size and platform maturity.

### Gaps
- I found no authoritative vendor-neutral primary definition of "data fabric". The term is mostly from Gartner and vendors. Present it as an industry term, not a standard.

---

## 3. Dimensional modeling (Kimball)

### Takeaway
Kimball's four-step process is the backbone of most modeling interviews: pick the business process, declare the grain, identify the dimensions, identify the facts. The Kimball Group techniques page lists 81 named techniques in 9 groups. It is the most authoritative free checklist.

### Cited Findings
- The Kimball techniques page groups 81 techniques into: Fundamental Concepts (9; including the four-step process, business processes, grain, star schemas and OLAP cubes, graceful extensions); Basic Fact Table (10); Basic Dimension Table (14); Integration via Conformed Dimensions (7; including shrunken rollup dimensions, drilling across, the bus architecture, the bus matrix, and the opportunity/stakeholder matrix); SCD (8); Dimension Hierarchies (3; fixed-depth, slightly ragged, ragged); Advanced Fact Table (13); Advanced Dimension Table (14); Special Purpose Schemas (3). — [Kimball Group Dimensional Modeling Techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)
- Basic dimension techniques include surrogate keys; natural, durable and supernatural keys; degenerate dimensions; denormalized flattened dimensions; multiple hierarchies; flags and indicators; null attributes; the calendar date dimension; role-playing, junk, snowflaked and outrigger dimensions. — [Kimball Group](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)
- Advanced fact techniques include fact table surrogate keys, centipede fact tables, header/line facts, allocated facts, multiple currencies and units of measure, year-to-date facts, avoiding fact-to-fact joins with multipass SQL, timespan tracking, and late-arriving facts. Advanced dimension techniques include multivalued dimensions and bridge tables, step dimensions, audit dimensions, late-arriving dimensions, and hot-swappable dimensions. — [Kimball Group](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)
- Individual technique pages follow the pattern `.../dimensional-modeling-techniques/<slug>` (for example `/type-2`, `/grain/`). Some slugs on the page are malformed. — [Kimball Group](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)
- A practical heuristic: if you would aggregate a column, it is a fact; if you would filter or group by it, it is a dimension. — [dev.to interview guide](https://dev.to/datadriven/top-12-data-modeling-interview-questions-with-answers-9ja)
- Star vs snowflake, Kimball vs Inmon, conformed dimensions and bridge tables come up again and again in interview question banks. — [DataCamp DW interview questions](https://www.datacamp.com/blog/data-warehouse-interview-questions); [Exponent DE data modeling course](https://www.tryexponent.com/courses/data-engineering/data-modeling-interviews/answer-data-modeling-questions)

**Exhaustive interview checklist (definition, then when to use / trick):**
- **Grain**: declare it *before* choosing dimensions and facts. The atomic grain is the most flexible. Trick: mixing grains in one fact table (for example order header totals on line-level rows) causes double counting.
- **Facts vs dimensions**: verbs and measurements vs nouns and context. Wide, descriptive dimensions; narrow, deep facts.
- **Star vs snowflake**: star is denormalized dimensions with simpler, faster joins. Snowflake normalizes dimension hierarchies, which saves a little storage but adds joins. Kimball recommends star. Columnar storage makes the storage argument for snowflaking mostly irrelevant.
- **Surrogate keys**: why not use the natural key? Natural keys can change, collide across sources, or be reused, and SCD2 needs a separate key per version. Also: an "unknown member" row (-1) for late or missing dimension values; a durable or supernatural key to track an entity across versions. In modern warehouses, hash keys vs integer sequences.
- **Conformed dimensions**: shared, identical (or shrunken-subset) dimensions across fact tables. They make "drilling across" possible. Use the **bus matrix** (business processes x dimensions) to plan them.
- **Degenerate dimension**: a dimension key with no dimension table, such as an order number or invoice number stored on the fact.
- **Junk dimension**: combines low-cardinality flags and indicators into one dimension, so the fact table does not need many tiny FKs.
- **Role-playing dimension**: one physical dimension used in several roles (order_date, ship_date, delivery_date), through views or aliases.
- **Outrigger**: a dimension that references another dimension, for example customer referencing first_purchase_date. Use sparingly.
- **Mini-dimension**: splits rapidly changing attributes (age band, income band, credit score band) out of a large dimension. This is SCD Type 4.
- **Bridge table**: for multivalued dimensions (one account with many customers, one patient with many diagnoses) and ragged hierarchies. Know about weighting factors, which allocate a measure so it is not double counted.
- **Factless fact table**: events with no measure (student attendance), or coverage tables that answer "what did NOT happen" (products on promotion that did not sell).
- **Aggregate and consolidated facts**: when to pre-aggregate, and how to keep aggregates consistent.
- **Late-arriving facts**: look up the dimension version that was effective at the event time, not the current one. **Late-arriving dimensions**: insert an inferred or placeholder row, then update it when the dimension arrives. — late-arriving lookup confirmed by [PracHub](https://prachub.com/resources/data-modeling-interview-questions-for-data-engineers-facts-dimensions-and-slowly-changing-dimensions)
- **Header/line**: push header-level attributes down to the line grain. Allocate header-level measures such as freight cost, or keep them in a separate fact table.
- **Nulls**: null measures in facts are fine (they aggregate correctly). Null FKs are not; use the unknown-member row instead. Null attributes in dimensions: replace with "Unknown" or "N/A".
- Common design prompts: "Model Uber trips / Spotify plays / Airbnb bookings / an e-commerce funnel." Expect to state grain, facts, dimensions, SCD choices and example queries.

**Best sources**
| Source | URL | Why | Cost |
|---|---|---|---|
| Kimball Group Dimensional Modeling Techniques page (81 techniques, each with a short official definition) | https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/ | Authoritative and free; the best checklist | Free |
| *The Data Warehouse Toolkit*, 3rd ed. (Kimball & Ross, Wiley 2013). Ch 1-2 primer and techniques overview; Ch 3 retail (four-step process, degenerate dimensions, factless promotion coverage); Ch 4 inventory (periodic and accumulating snapshots, semi-additive measures, bus matrix); Ch 5 procurement (SCD types); Ch 6 order management (role-playing, junk dimensions, header/line, accumulating snapshot); Ch 8 CRM; Ch 10 financial services (mini-dimensions, supertype/subtype); Ch 14 healthcare (bridge tables, multivalued dimensions); Ch 18 the modeling process | https://www.wiley.com/en-us/The+Data+Warehouse+Toolkit%3A+The+Definitive+Guide+to+Dimensional+Modeling%2C+3rd+Edition-p-9781118530801 | The canonical text; most interview vocabulary comes from it | Paid |
| Exponent data modeling interview course | https://www.tryexponent.com/courses/data-engineering/data-modeling-interviews/data-modeling-intro | Interview-format walkthroughs | Paid (some free previews) |
| DataExpert.io free community bootcamp (Zach Wilson): data modeling weeks, including cumulative tables and dimensional modeling homework on GitHub | https://www.dataexpert.io/program/free-community-boot-camp ; https://github.com/DataExpert-io/data-engineer-handbook | Big-tech practitioner view (Meta/Airbnb style) | Free (paid tiers exist) |
| DataCamp DW interview questions | https://www.datacamp.com/blog/data-warehouse-interview-questions | Quick question bank | Free |

### Inferences
- The most effective way to teach this is one running example (such as e-commerce orders) that introduces every dimension type, so learners see where each one fits.

### Gaps
- DWT chapter mapping is from memory; verify against the Wiley table of contents.
- The DataExpert search did not confirm the exact module names for "cumulative table design". Check the handbook repo.
- One source says the data modeling round appears in 55% of DE loops. That is a vendor claim ([DataDriven](https://datadriven.io/data-modeling-interview-questions)) and unverified; do not use it as fact.

---

## 4. Slowly changing dimensions (Types 0-7)

### Takeaway
Know all eight Kimball types. Types 1 and 2 are the ones you must be able to implement in SQL or dbt (MERGE, snapshots). Types 6 and 7 are the senior-level "current and historical view" answers.

### Cited Findings
- Kimball's official definitions: 0 retain original; 1 overwrite; 2 add new row; 3 add new attribute (prior value column); 4 add mini-dimension; 5 mini-dimension plus Type 1 outrigger; 6 Type 1 attributes in a Type 2 dimension; 7 dual Type 1 and Type 2 dimensions. — [Kimball Group techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) (Type 2 page: [/type-2](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/))
- SCD2 separates candidates by level: juniors recite the definition, while seniors bring up row explosion (storage grows with every change to any tracked column) and placeholder handling for late-arriving dimensions. — [dev.to SCD interview guide](https://dev.to/gowthampotureddi/slowly-changing-dimensions-scd-for-data-engineering-interviews-type-1-2-3-6-with-sql-dbt-b91)

**When to use each (practitioner standard, consistent with Kimball definitions):**
| Type | Use when | Example | Trap |
|---|---|---|---|
| 0 | The value must never change | original credit score, date of first purchase | none |
| 1 | Corrections, or history does not matter | typo fix in a name | Rewrites history; past reports change; aggregates must be rebuilt |
| 2 | History must be preserved for point-in-time analysis | customer region, product category | Row explosion on fast-changing columns; needs surrogate key, effective_from/effective_to, is_current; facts must join on the surrogate key valid at event time |
| 3 | Limited "before/after" comparison (one prior value) | sales territory reorganization | Only one level of history |
| 4 | Fast-changing attributes in a huge dimension | demographic bands split into a mini-dimension | Fact needs an FK to the mini-dimension too |
| 5 | Type 4 plus reporting on the *current* mini-dimension profile | current demographic band of the customer | Complexity |
| 6 | Report by historical value *and* current value on the same row | current_region column overwritten on all SCD2 rows | Type 1 update hits many rows |
| 7 | Same as 6, but through two FKs (surrogate key for history, durable key joined to a current-only view) | flexible as-was / as-is reporting | Two join paths can confuse users |

- Implementation follow-ups: dbt snapshots (timestamp vs check strategy); MERGE-based SCD2; hash-diff change detection; open-ended `effective_to = '9999-12-31'` vs NULL; handling deletes (soft-delete flag); backfilling SCD2; "as-of" joins (`event_ts BETWEEN effective_from AND effective_to`). Also Zach Wilson's alternatives: daily snapshot dimensions (date-partitioned full copies) and cumulative tables with arrays, as a big-tech alternative to SCD2 (see DataExpert bootcamp).

**Best sources**: Kimball technique pages for each type (above, free); DWT 3rd ed. Ch 5 (paid); dbt snapshots docs https://docs.getdbt.com/docs/build/snapshots (free); [dev.to SCD guide](https://dev.to/gowthampotureddi/slowly-changing-dimensions-scd-for-data-engineering-interviews-type-1-2-3-6-with-sql-dbt-b91) (free, interview-oriented).

### Inferences
- The question most likely to come up is "Type 1 vs Type 2, and how would you implement Type 2 incrementally?" Lessons should include working MERGE SQL.

### Gaps
- I did not fetch the dbt snapshots page this session. Verify the current snapshot config syntax (dbt changed snapshot YAML config in recent versions).

---

## 5. Fact table types and measure additivity

### Takeaway
The three core types are transaction, periodic snapshot and accumulating snapshot. Factless facts are a fourth pattern. Additivity is a favorite trick area: balances are semi-additive, and ratios and percentages are non-additive.

### Cited Findings
- Kimball lists transaction, periodic snapshot, accumulating snapshot, factless, aggregated and consolidated fact tables, and additive / semi-additive / non-additive facts, as basic fact table techniques. — [Kimball Group](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/)

**Checklist (practitioner standard):**
- **Transaction**: one row per event at the atomic grain; insert-only; sparse. Example: order line.
- **Periodic snapshot**: one row per entity per period (daily account balance, daily inventory); dense, with predictable growth. Measures are often semi-additive.
- **Accumulating snapshot**: one row per process instance (order, claim, application), with several date FKs (ordered, shipped, delivered) and lag facts. Rows are *updated* as milestones complete. Good for pipeline and funnel analysis. Trick: in a lakehouse, the updates mean MERGE and rewrite cost.
- **Additive**: can be summed across all dimensions (revenue, quantity). **Semi-additive**: can be summed across some dimensions but not time (balances, inventory levels); across time use AVG, or the last value of the period. **Non-additive**: ratios, percentages, unit prices, distinct counts. Store the numerator and denominator and compute the ratio at query time.
- Trick: "Can you SUM COUNT(DISTINCT users) across days?" No. Distinct counts are non-additive; use HLL sketches or recompute.
- Fact-to-fact joins: avoid them. Drill across through conformed dimensions instead (aggregate each fact separately, then join).

**Best sources**: Kimball pages (free); DWT 3rd ed. Ch 4 (inventory: all three types, semi-additive) and Ch 6 (accumulating snapshot) (paid).

### Inferences
- Pair each fact type with the business question it answers. That fits the project's lesson standard (when-to-use plus business cases).

### Gaps
- None material.

---

## 6. Data Vault 2.0 and choosing among Kimball, Inmon, Data Vault and OBT

### Takeaway
Data Vault is an integration and history layer (hubs, links, satellites; insert-only; hash keys for parallel loads). It almost always needs a Kimball-style presentation layer on top. Choose it when you have many volatile sources, strong audit requirements, or frequently changing business rules. It is over-engineering for a single-source analytics team.

### Cited Findings
- Hubs hold business keys, links hold relationships, and satellites hold descriptive attributes with full history. — [Teradata](https://www.teradata.com/insights/data-architecture/what-is-data-vault-modeling); [Red Gate DV series](https://www.red-gate.com/blog/data-vault-series-data-vault-2-0-modeling-basics/)
- DV 2.0 replaces sequence surrogate keys with hashes of the business key, so hubs, links and satellites can load in parallel without lookups. — [Microsoft Tech Community: DV 2.0 on Synapse](https://techcommunity.microsoft.com/t5/analytics-on-azure-blog/data-vault-2-0-modelling-on-synapse-data-warehouse/ba-p/4003349); [Snowflake Medium: Advantage Data Vault 2.0](https://medium.com/snowflake/advantage-data-vault-2-0-c1513f933bd8)
- The raw vault is insert-only and loaded from staging, which keeps auditable history. The business vault holds derived structures that apply soft business rules, so business views can be rebuilt without losing raw history. — [PuppyGraph](https://www.puppygraph.com/learn/what-is-data-vault); [Packt: designing business vaults](https://subscription.packtpub.com/book/data/9781801077347/11/ch11lvl1sec81/designing-business-vaults)
- Hubs plus satellites map roughly to dimensions, and links plus satellites map to facts, so information marts (stars) can be generated from the vault. Teams that skip the presentation layer then blame the architecture for slow queries. — [dbt blog: Data Vault with dbt Cloud](https://docs.getdbt.com/blog/data-vault-with-dbt-cloud); [WhereScape](https://www.wherescape.com/blog/data-vault-2-0/)

**Checklist (practitioner standard):**
- Hash key vs hash diff (a hash of the satellite payload, used for change detection); load_date and record_source columns; satellites attach to exactly one hub or link; multi-active satellites; effectivity satellites; PIT (point-in-time) and bridge tables in the business vault for query performance; same-as links; hash collisions (MD5 vs SHA-1/256 tradeoff).
- **Decision framework**:
  - Kimball: query-friendly and business-process-centric; fastest time to value for BI.
  - Inmon: top-down, 3NF enterprise warehouse feeding marts; strong integration, slower delivery.
  - Data Vault: agile integration across many sources with full auditability and parallel loading; many more tables and joins; needs automation (dbt packages such as AutomateDV/datavault4dbt, WhereScape).
  - OBT / wide tables: one denormalized table per use case. Cheap joins-at-write, great for columnar engines and BI tools, but duplication, harder governance, and painful SCD and backfills.
- Trick: "Is Data Vault a replacement for star schemas?" No. It sits underneath them.

**Best sources**
| Source | URL | Why | Cost |
|---|---|---|---|
| *Building a Scalable Data Warehouse with Data Vault 2.0* (Linstedt & Olschimke, Morgan Kaufmann 2015) | https://www.oreilly.com/library/view/building-a-scalable/9780128025109/ | The canonical DV 2.0 text | Paid |
| dbt blog: Data Vault with dbt Cloud | https://docs.getdbt.com/blog/data-vault-with-dbt-cloud | Modern implementation pattern | Free |
| Red Gate Data Vault series | https://www.red-gate.com/blog/data-vault-series-data-vault-2-0-modeling-basics/ | Clear basics | Free |
| Microsoft Tech Community DV 2.0 on Synapse | https://techcommunity.microsoft.com/t5/analytics-on-azure-blog/data-vault-2-0-modelling-on-synapse-data-warehouse/ba-p/4003349 | Worked example | Free |

### Inferences
- At big-tech companies (Meta, Airbnb, Netflix), DV comes up less than Kimball or OBT. It shows up more in finance, insurance and consulting interviews. Teach it at "when and why" depth, not in exhaustive detail.

### Gaps
- I found no primary source with a quantified Kimball vs DV comparison (build effort, query performance). The decision framework above is practitioner consensus, not a cited study.
- Linstedt book chapter pointers were not verified.

---

## 7. Semantic layer / metrics layer and wide tables (OBT)

### Takeaway
A semantic layer defines metrics once (measures, dimensions, entities, joins) and compiles them to SQL for every consumer: BI tools, notebooks, and now AI agents. Main options: dbt Semantic Layer (MetricFlow), Cube, LookML (Looker), plus warehouse-native semantic views. In October 2025, dbt open-sourced MetricFlow under Apache 2.0, aligned with the Open Semantic Interchange (OSI) initiative.

### Cited Findings
- At Coalesce 2025, dbt Labs announced it is open-sourcing MetricFlow under Apache 2.0. — [dbt Labs blog](https://www.getdbt.com/blog/dbt-labs-affirms-commitment-to-open-semantic-interchange-by-open-sourcing-metricflow); [dbt: Open-source MetricFlow, governed metrics](https://www.getdbt.com/blog/open-source-metricflow-governed-metrics); [GitHub: dbt-labs/metricflow](https://github.com/dbt-labs/metricflow)
- The OSI working group uses MetricFlow as an initial reference implementation, and the first OSI spec is published in an Apache 2.0 repo. — [Snowflake: OSI initiative expands partners](https://www.snowflake.com/en/blog/osi-initiative-expands-partners/?lang=fr); [dbt: OSI spec updates](https://www.getdbt.com/blog/the-osi-spec-updates)
- The hosted Semantic Layer service and APIs (GraphQL, JDBC) reportedly remain proprietary and need a paid dbt plan, and dbt FAQ wording ("source-available") conflicts with the open-source framing. Treat this as unconfirmed third-party reporting. — [Atlan](https://atlan.com/know/ai-agent/semantic-layer/metricflow-apache-2-license-dbt-semantic-layer/)

**Checklist (practitioner standard):**
- Why a semantic layer: one definition of "active user" or "revenue"; stops metric drift across dashboards; access control; caching; a governed interface for LLM text-to-SQL.
- MetricFlow concepts: semantic models (entities, dimensions, measures); metric types (simple, ratio, cumulative, derived, conversion); time spines; join path inference from entities.
- LookML: views, explores, derived tables, PDTs. Cube: data models, pre-aggregations, an API layer.
- Semantic layer vs OBT: OBT materializes the joins in advance (fast, simple, but duplicated logic per table). A semantic layer computes metrics at query time from normalized or star models (flexible, a single source of truth). Many teams do both: star schema, then semantic layer, with OBT or cached aggregates for heavy dashboards.
- Trick: ratio metrics must be computed as sum(num)/sum(den) at the requested grain, never as an average of precomputed ratios. This ties back to non-additive measures.

**Best sources**
| Source | URL | Why | Cost |
|---|---|---|---|
| dbt Semantic Layer / MetricFlow docs | https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl | Primary docs | Free |
| MetricFlow GitHub | https://github.com/dbt-labs/metricflow | Open-source engine | Free |
| Cube docs | https://cube.dev/docs | Alternative with a pre-aggregation model | Free |
| Looker LookML docs | https://cloud.google.com/looker/docs/what-is-lookml | Most common in enterprises | Free |

### Inferences
- The "semantic layer for AI agents" framing (OSI) is the 2026 talking point. Include it as a senior-level discussion item.

### Gaps
- I did not fetch the dbt, Cube and LookML doc pages this session; URLs are canonical but unverified today.

---

## 8. Partitioning, bucketing, clustering / Z-order / liquid clustering, file sizing, compaction

### Takeaway
All of these exist to skip data (pruning) and to keep file counts sane. Partition on low-cardinality, commonly filtered columns (usually date). Cluster or sort within partitions on high-cardinality filter columns. Avoid over-partitioning, which produces small files. On Databricks, liquid clustering replaces both partitioning and Z-order for new tables.

### Cited Findings
- Databricks liquid clustering replaces partitioning and ZORDER and is recommended for all new tables, including streaming tables and materialized views. It is incompatible with partitioning and ZORDER. Clustering keys can change without rewriting existing data. — [Databricks docs: liquid clustering](https://docs.databricks.com/aws/en/delta/clustering)
- Use liquid clustering for high-cardinality filters, skewed data, fast-growing tables, concurrent writes, changing access patterns, or when a partition key would give too many or too few partitions. Limit: up to 4 clustering keys, and keys need collected statistics (first 32 columns by default). — [Databricks docs](https://docs.databricks.com/aws/en/delta/clustering)
- `OPTIMIZE` is incremental for clustered tables. `OPTIMIZE ... FULL` reclusters everything and can take hours; run it when first enabling clustering or changing keys. Without predictive optimization, schedule OPTIMIZE every 1-2 hours for tables with frequent writes. Automatic liquid clustering picks keys from the query workload and requires predictive optimization. — [Databricks docs](https://docs.databricks.com/aws/en/delta/clustering)
- BigQuery: partitioning divides data into large segments; clustering sorts data within them. Partition on date and cluster on frequently filtered high-cardinality columns. Partition filters cut bytes scanned, and so cost under on-demand billing. — [BigQuery docs: estimate and control costs](https://docs.cloud.google.com/bigquery/docs/best-practices); [BigQuery cost whitepaper](https://services.google.com/fh/files/misc/19092_bigquery_best_practices_and_cost_optimization_whitepaper_v3_ca.pdf)
- Snowflake micro-partitions are automatic (50-500 MB uncompressed, columnar, with per-column min/max and distinct-count metadata used for pruning). Clustering depth measures how much micro-partitions overlap (lower is better). — [Snowflake docs: micro-partitions and clustering](https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions)

**Checklist (practitioner standard):**
- Partitioning vs bucketing (Hive/Spark): partitions are directories by column value; buckets hash a column into a fixed number of files, which enables bucketed (shuffle-free) joins when both sides are bucketed on the join key with compatible bucket counts.
- Over-partitioning (for example by user_id or by hour on a small table) leads to millions of tiny files, metadata or listing overhead, and slow planning. Under-partitioning leads to full scans.
- Z-order (a multi-dimensional space-filling curve that co-locates rows across several columns) vs linear sort; Hilbert curves (used by liquid clustering per Databricks materials); why Z-order effectiveness drops beyond about 3-4 columns.
- Small-files problem: causes (streaming micro-batches, high-cardinality partitions, many writers). Effects (NameNode or object-store listing cost, per-file open overhead, poor compression, too many tasks). Fixes: compaction (OPTIMIZE, Iceberg `rewrite_data_files`, Hudi clustering/compaction), optimized writes / auto-compact, coalescing before write, target file size around 128 MB-1 GB depending on engine.
- Data skipping via column stats (min/max) in Parquet footers and table-format manifests; Bloom filters.
- Hidden partitioning (Iceberg): queries filter on the raw column and the engine derives the partition through a transform, so users do not need to know the partition layout.
- Trick: "We partition by date but queries filter by customer_id. What now?" Cluster, sort or Z-order on customer_id within the date partitions, or use liquid clustering.

**Best sources**
| Source | URL | Why | Cost |
|---|---|---|---|
| Databricks liquid clustering docs | https://docs.databricks.com/aws/en/delta/clustering | Current state of the art | Free |
| BigQuery partitioned and clustered tables, plus cost best practices | https://docs.cloud.google.com/bigquery/docs/best-practices | Official guidance | Free |
| Snowflake micro-partitions and clustering | https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions | Official guidance | Free |
| *Designing Data-Intensive Applications* (Kleppmann). Ch 3 storage and retrieval (column storage), Ch 6 partitioning (2nd ed. 2025/26 renumbers chapters) | https://dataintensive.net/ | Conceptual foundation | Paid |

### Inferences
- The best lesson structure is the progression partition, then cluster/sort, then Z-order, then liquid clustering, all framed as "how many bytes and files do I skip."

### Gaps
- The Databricks page gave no recommended file sizes. The 128 MB-1 GB guidance above is practitioner standard and not cited.

---

## 9. Lakehouse table formats: Delta Lake, Apache Iceberg, Apache Hudi

### Takeaway
All three put an ACID metadata layer over Parquet on object storage. Delta uses an ordered JSON transaction log with Parquet checkpoints. Iceberg uses a tree: metadata.json, then a manifest list per snapshot, then manifests, then data and delete files. Hudi uses a timeline with copy-on-write (CoW) and merge-on-read (MoR) table types. Interoperability is converging (Delta UniForm, Iceberg v3 deletion vectors, Iceberg REST catalog).

### Cited Findings
- **Iceberg**: spec versions 1, 2 and 3 are complete and adopted; v4 is in development. — [Iceberg spec](https://iceberg.apache.org/spec/)
- **Iceberg v3** adds binary deletion vectors (a Roaring bitmap per data file, stored in Puffin files, replacing v2 positional delete files), row lineage (row-level tracking of when rows were created and last modified, enabled automatically on v3 tables), the variant type for semi-structured data, and also geography types, nanosecond timestamps and default values. Engine support varies: for example, Redshift does not support complex types in v3 tables, and Google's Lakehouse runtime catalog does not support row lineage or the new types. — [Google Open Source blog: What's new in Iceberg v3](https://opensource.googleblog.com/2025/08/whats-new-in-iceberg-v3.html); [AWS Big Data blog: Iceberg v3 deletion vectors and row lineage](https://aws.amazon.com/blogs/big-data/accelerate-data-lake-operations-with-apache-iceberg-v3-deletion-vectors-and-row-lineage); [Redshift Iceberg v3 features](https://docs.aws.amazon.com/redshift/latest/dg/iceberg-v3-features.html); [Google Cloud v3 DVs](https://docs.cloud.google.com/lakehouse/docs/use-iceberg-v3-binary-deletion-vectors)
- **Delta**: the protocol defines checkpoints at any committed version; readers use the latest complete checkpoint; log cleanup must keep a checkpoint for the oldest retained version. — [Delta PROTOCOL.md](https://www.github.com/delta-io/delta/blob/master/PROTOCOL.md)
- With Delta deletion vectors enabled, DELETE, UPDATE and MERGE mark rows as removed without rewriting Parquet files. Reads must apply the vectors, so periodic compaction is needed. Delta 3.0 added DVs for UPDATE (up to 10x faster point updates, per Delta). — [Databricks community blog](https://community.databricks.com/t5/blogs/blogarticleprintpage/blog-id/technical-blog/article-id/1050); [Delta 3.0 blog](https://delta.io/blog/delta-lake-3-0/)
- UniForm writes Iceberg (and, since Delta 3.2, Hudi) metadata over the same Parquet files. Delta 4.3 (June 2026) adds experimental IcebergCompatV3, so DV-enabled Delta tables can use UniForm. — [Delta 4.3 release blog](https://delta.io/blog/2026-06-22-delta-4-3-release); [Delta 4.0 blog](https://delta.io/blog/delta-lake-4-0/)
- **Hudi**: CoW stores columnar Parquet and rewrites files on update (slower writes, faster reads). MoR appends updates to row-based log files that are later compacted into base files (faster writes, reads must merge). CoW supports snapshot and incremental queries; MoR supports snapshot, incremental and read-optimized queries (base files only: lower latency, less fresh). — [Hudi docs: table and query types](https://hudi.apache.org/docs/table_types)

**Exhaustive checklist (practitioner standard unless cited above):**
- How ACID works on object storage: optimistic concurrency, an atomic commit (put-if-absent of the next log entry in Delta; atomic swap of the metadata pointer in the catalog for Iceberg), conflict detection and retry. Why S3 historically needed a coordination service (DynamoDB LogStore) for multi-cluster Delta writes.
- Snapshots and time travel (`VERSION AS OF`, `TIMESTAMP AS OF`); retention, and VACUUM / expire_snapshots (time travel breaks once files are vacuumed).
- Schema evolution (add, rename, drop, widen types). Iceberg uses column IDs, so renames are safe; Delta column mapping mode enables rename and drop. Schema enforcement vs evolution (`mergeSchema`).
- Partition evolution (Iceberg: change the spec without rewriting; old data keeps the old spec). Hidden partitioning transforms (year/month/day/hour/bucket/truncate).
- CoW vs MoR across all three formats: Delta DVs and Iceberg v2 delete files / v3 DVs are forms of MoR. Choose CoW for read-heavy, rarely updated tables; MoR for CDC or upsert-heavy, frequently updated tables, with compaction.
- Iceberg delete files: positional (file plus row position) vs equality (by column values; used by Flink streaming upserts).
- Metadata maintenance: rewrite manifests, compact data files, expire snapshots, remove orphan files, checkpoint intervals.
- Catalogs: Hive Metastore, AWS Glue, Iceberg REST catalog spec, Apache Polaris, Unity Catalog (open-sourced), Nessie (git-like branching). Why a catalog is required for Iceberg atomicity.
- Change data feed / incremental reads: Delta CDF, Iceberg incremental scans / changelog views, Hudi incremental queries (Hudi's original strength).
- Format selection: Delta for the Databricks/Spark ecosystem; Iceberg for multi-engine work (Trino, Flink, Snowflake, BigQuery, Athena) and the vendor-neutral REST catalog; Hudi for upsert- and CDC-heavy ingestion with built-in table services. Interop: UniForm, Apache XTable.
- Trick: "Does time travel replace backups?" No. Vacuum and expiration delete history, and the metadata is in the same bucket.

**Best sources**
| Source | URL | Why | Cost |
|---|---|---|---|
| Apache Iceberg table spec | https://iceberg.apache.org/spec/ | Primary spec (long; read the Overview, Snapshots, Manifests and Delete formats sections) | Free |
| Delta Lake PROTOCOL.md | https://github.com/delta-io/delta/blob/master/PROTOCOL.md | Primary protocol | Free |
| Delta Lake VLDB 2020 paper ("Delta Lake: High-Performance ACID Table Storage over Cloud Object Stores") | https://www.vldb.org/pvldb/vol13/p3411-armbrust.pdf | Design rationale | Free |
| Hudi docs: table and query types, concepts | https://hudi.apache.org/docs/table_types | Primary CoW/MoR docs | Free |
| Google Open Source blog on Iceberg v3 | https://opensource.googleblog.com/2025/08/whats-new-in-iceberg-v3.html | Clear v3 summary | Free |
| *Apache Iceberg: The Definitive Guide* (Shiran, Hughes, Merced, O'Reilly 2024); Dremio offered a free copy | https://www.oreilly.com/library/view/apache-iceberg-the/9781098148614/ | Book-length treatment | Paid (free via Dremio promotion) |

### Inferences
- Interviewers increasingly ask "Delta vs Iceberg; which would you pick and why?" With UniForm and Iceberg v3 DVs, the 2026 answer is "catalog and engine ecosystem matter more than the format."

### Gaps
- I could not read the Iceberg spec body this session (370k characters; only navigation was returned). v3 details come from Google and AWS secondary sources.
- The Delta VLDB 2020 paper URL is canonical but was not fetched this session.
- No current fetched source on Polaris / Unity Catalog / REST catalog status. The search returned nothing on them, so verify before teaching (for example, Polaris's Apache graduation status).

---

## 10. MPP warehouse internals: Snowflake, BigQuery, Redshift; caching and pruning

### Takeaway
All three separate storage from compute to some degree. Snowflake: multi-cluster shared-data, with micro-partitions in object storage and independent virtual warehouses. BigQuery: serverless Dremel execution with slots, Capacitor columnar storage on Colossus, and an in-memory shuffle tier. Redshift: MPP with explicit distribution (AUTO/EVEN/KEY/ALL) and sort keys, plus RA3 managed storage. Pruning plus caching is the performance core of all three.

### Cited Findings
- Snowflake SIGMOD 2016: "The Snowflake Elastic Data Warehouse" (Dageville, Cruanes et al.) describes the multi-cluster, shared-data architecture. Implementation began in late 2012, with GA in June 2015. — [Paper PDF (CMU mirror)](https://www.cs.cmu.edu/~15721-f24/papers/Snowflake.pdf); [Purdue mirror](https://www.cs.purdue.edu/homes/csjgwang/CloudNativeDB/SnowflakeSIGMOD16.pdf)
- Snowflake micro-partitions: 50-500 MB uncompressed, columnar, automatic. Per-partition column value ranges and distinct counts drive pruning. Subquery predicates do not prune. Deleting all rows is a metadata-only operation. `SYSTEM$CLUSTERING_DEPTH` and `SYSTEM$CLUSTERING_INFORMATION` monitor clustering. — [Snowflake docs](https://docs.snowflake.com/en/user-guide/tables-clustering-micropartitions)
- Dremel retrospective (VLDB 2020, PVLDB 13(12)): explains how the Dremel ideas (columnar encoding of nested data, serving trees, disaggregation) became the foundation of BigQuery. — [Dremel: A Decade of Interactive SQL Analysis at Web Scale](https://www.vldb.org/pvldb/vol13/p3461-melnik.pdf); [Google Research page](https://research.google/pubs/dremel-a-decade-of-interactive-sql-analysis-at-web-scale/)
- BigQuery stores tables in Capacitor (a columnar successor to ColumnIO with nested and repeated field encoding) on Colossus. Dremel builds execution trees: leaf slots read and compute, mixers aggregate. Shuffle is a separate in-memory tier over the Jupiter network. — [Google Cloud blog: Inside Capacitor](https://cloud.google.com/blog/products/bigquery/inside-capacitor-bigquerys-next-generation-columnar-storage-format); [BigQuery explained: architecture](https://cloud.google.com/blog/products/data-analytics/new-blog-series-bigquery-explained-overview); [Separation of storage and compute in BigQuery](https://cloud.google.com/blog/products/bigquery/separation-of-storage-and-compute-in-bigquery); [BigQuery storage overview](https://docs.cloud.google.com/bigquery/docs/storage_overview)
- Redshift distribution: AUTO (the default; starts ALL for small tables and changes to EVEN as they grow if no good key exists); EVEN (round-robin); KEY (hash on a column to co-locate join rows); ALL (full copy on every node, for small dimensions). A fact table has only one distribution key. Check KEY distribution for skew. — [Redshift docs: distribution styles](https://docs.aws.amazon.com/redshift/latest/dg/c_choosing_dist_sort.html); [Choose the best distribution style](https://docs.aws.amazon.com/redshift/latest/dg/c_best-practices-best-dist-key.html)
- Redshift sort keys: data is stored on disk in sort-key order and the optimizer uses it (zone maps). Compound vs interleaved keys. Do not compress the first sort-key column. Automatic Table Optimization (on by default) can choose sort and dist keys. — [AWS Prescriptive Guidance: Redshift table best practices](https://docs.aws.amazon.com/prescriptive-guidance/latest/query-best-practices-redshift/best-practices-tables.html); [AWS blog: ATO](https://aws.amazon.com/blogs/big-data/automate-your-amazon-redshift-performance-tuning-with-automatic-table-optimization)

**Checklist (practitioner standard unless cited):**
- Shared-nothing vs shared-disk vs Snowflake's hybrid (shared data in S3, shared-nothing local SSD caches per warehouse).
- Snowflake's three layers: storage, compute (virtual warehouses), cloud services (metadata, optimizer, security). Three caches: result cache (24h, cloud services layer, exact same query and unchanged data), local disk / warehouse cache (lost on suspend), metadata cache (COUNT/MIN/MAX answered without a warehouse). Scale up (warehouse size, for complex queries and spilling) vs scale out (multi-cluster, for concurrency). Zero-copy cloning and Time Travel / Fail-safe. Search optimization service; materialized views.
- BigQuery: slots as units of compute; on-demand vs editions (reservations); BI Engine; partition pruning plus clustering block pruning; columnar billing (`SELECT *` costs money; LIMIT does not reduce bytes scanned on on-demand); materialized views; query cache (24h).
- Redshift: leader node and compute nodes and slices; RA3 managed storage; Spectrum (external tables); concurrency scaling; VACUUM / ANALYZE; WLM queues; data skew and broadcast vs redistribution in EXPLAIN (DS_DIST_NONE, DS_BCAST_INNER, DS_DIST_BOTH).
- Generic MPP: data skew, shuffle and broadcast joins, spilling to disk, predicate pushdown, projection pruning, zone maps / min-max indexes vs B-tree indexes (OLAP engines generally lack secondary B-trees). Columnar compression (dictionary, RLE, delta encodings).
- Trick: "Why doesn't LIMIT 10 make my BigQuery query cheaper?" Bytes scanned are determined by the columns read and the partitions pruned, not by rows returned.

**Best sources**
| Source | URL | Why | Cost |
|---|---|---|---|
| Snowflake SIGMOD 2016 paper | https://www.cs.cmu.edu/~15721-f24/papers/Snowflake.pdf | Primary architecture source | Free |
| Dremel VLDB 2020 retrospective | https://www.vldb.org/pvldb/vol13/p3461-melnik.pdf | Primary BigQuery lineage | Free |
| CMU 15-721 Advanced Database Systems (Andy Pavlo): lectures on Snowflake, Dremel/BigQuery, Redshift, Databricks | https://15721.courses.cs.cmu.edu/ | Best free deep-dive course; slides at https://www.cs.cmu.edu/~15721-f24/slides/15-Dremel_and_BQ.pdf | Free |
| Snowflake, BigQuery and Redshift official docs (linked above) | see above | Current behavior | Free |
| AWS "Advanced table design playbook" | https://aws.amazon.com/blogs/big-data/amazon-redshift-engineerings-advanced-table-design-playbook-distribution-styles-and-distribution-keys | Redshift distribution deep dive | Free |

### Inferences
- CMU 15-721 is the most underused high-quality free resource for "internals" questions. Recommend it as optional depth.

### Gaps
- Details of Snowflake's caches (24h result cache and so on) were not fetched from Snowflake docs this session; verify at https://docs.snowflake.com/en/user-guide/querying-persisted-results.
- No 2026 primary source was fetched on Redshift Serverless RPU behavior.

---

## 11. Cost optimization / FinOps for data

### Takeaway
Interviewers want cost levers tied to each pricing model. Snowflake: credits per warehouse-second, so control them with auto-suspend, right-sizing, multi-cluster policies and resource monitors. BigQuery: bytes scanned (on-demand) or slot-hours (editions), so control them with partition/cluster pruning, column selection, and reservation choice. Lakehouse: compute clusters plus storage, so control them with compaction, vacuum and spot instances. They also want a FinOps culture: attribution, tagging, chargeback, unit economics.

### Cited Findings
- BigQuery on-demand bills per byte processed (first 1 TiB per month free); a project scales up to 2,000 slots on-demand. Editions bill slot-hours, with autoscaling and 1- or 3-year commitments. Google suggests a proof of concept on a high-consumption project before switching. — [BigQuery docs: estimate and control costs](https://docs.cloud.google.com/bigquery/docs/estimate-costs); [Google Cloud blog: optimizing costs with editions](https://cloud.google.com/blog/products/data-analytics/optimizing-computational-analysis-costs-with-bigquery-editions)
- Sources disagree on whether on-demand or editions is cheaper in general. It depends on workload steadiness. — [DoiT](https://www.doit.com/blog/transitioning-from-bigquery-flat-rate-commitments-a-guide-to-editions-on-demand) vs [dev.to analysis](https://dev.to/amarrella/bigquery-editions-vs-on-demand-1c1)
- Snowflake: a warehouse created with CREATE WAREHOUSE auto-suspends after 10 minutes by default. Setting auto-suspend shorter than typical query gaps can raise cost (repeated resume minimums) and lose the warehouse cache. Dashboard warehouses should keep at least about 10 minutes. — [Datadog: Snowflake cost optimization](https://www.datadoghq.com/knowledge-center/snowflake-cost-optimization/); a 60-second minimum is recommended by [Flexera](https://www.flexera.com/blog/finops/reduce-snowflake-costs/), a conflicting view
- Multi-cluster warehouses multiply credit use. The Standard scaling policy minimizes queuing; Economy conserves credits. — [Red Gate](https://www.red-gate.com/simple-talk/databases/snowflake/essential-strategies-for-optimizing-snowflake-performance-and-reducing-costs/); [Snowflake Medium: best practices to optimize spend](https://medium.com/snowflake/best-practices-to-optimize-snowflake-spend-73b8f66d16c1)
- Cloud services (which include the result cache) are billed only when they exceed 10% of daily warehouse compute. — [Snowflake Medium](https://medium.com/snowflake/best-practices-to-optimize-snowflake-spend-73b8f66d16c1)
- Snowflake's Well-Architected Framework separates cost optimization (efficiency) from FinOps (aligning spend with business outcomes). — [Snowflake WAF: Cost Optimization and FinOps](https://www.snowflake.com/en/developers/guides/well-architected-framework-cost-optimization-and-finops/); [Definitive Guide to Managing Spend in Snowflake (PDF)](https://www.snowflake.com/wp-content/uploads/2023/10/Definitive-Guide-to-Managing-Spend-in-Snowflake.pdf)

**Checklist (practitioner standard):**
- Levers: prune (partition/cluster), project (no SELECT *), pre-aggregate (materialized views, incremental models instead of full refresh), right-size compute, auto-suspend/scale, isolate workloads (separate warehouses or reservations per team for attribution), resource monitors and budgets, query tags and labels, storage lifecycle (Time Travel retention, long-term storage tiers, VACUUM, expire snapshots), spot instances and autoscaling for Spark, photon/serverless tradeoffs.
- Incremental processing vs full refresh: the biggest modeling-related cost lever.
- Attribution: tags/labels, a chargeback/showback model, cost per query, unit economics (cost per dashboard or per 1k events).
- Trick: "Bigger warehouse = more expensive?" Not necessarily. Doubling the size doubles credits per second, but if runtime halves (no spilling), the cost is the same and the result arrives faster.
- FinOps Foundation framework phases: Inform, Optimize, Operate.

**Best sources**
| Source | URL | Why | Cost |
|---|---|---|---|
| Snowflake WAF: Cost Optimization & FinOps | https://www.snowflake.com/en/developers/guides/well-architected-framework-cost-optimization-and-finops/ | Official | Free |
| Snowflake Definitive Guide to Managing Spend | https://www.snowflake.com/wp-content/uploads/2023/10/Definitive-Guide-to-Managing-Spend-in-Snowflake.pdf | Official, detailed | Free |
| BigQuery cost best practices plus whitepaper | https://docs.cloud.google.com/bigquery/docs/best-practices ; https://services.google.com/fh/files/misc/19092_bigquery_best_practices_and_cost_optimization_whitepaper_v3_ca.pdf | Official | Free |
| FinOps Foundation framework | https://www.finops.org/framework/ | Vendor-neutral FinOps vocabulary | Free |
| Datadog Snowflake cost guide | https://www.datadoghq.com/knowledge-center/snowflake-cost-optimization/ | Practical tuning | Free |

### Inferences
- Pricing figures (for example $/credit, $/slot-hour) change and vary by edition and region. Lessons should teach the *mechanics* and link to the pricing pages, not hard-code prices.

### Gaps
- The FinOps Foundation page was not fetched; the Inform/Optimize/Operate phases are from my knowledge and should be verified.
- The BigQuery Standard edition price of about $0.04/slot-hour appears only in a third-party source; not verified.

---

## Cross-topic: best general interview-prep sources for this area

### Takeaway
Combine the free Kimball techniques page with DWT for modeling vocabulary, the official docs and papers for internals, and one interview-format resource for practice.

### Cited Findings
- DataExpert.io (Zach Wilson) offers a free community bootcamp covering Spark, Flink and data modeling, with homework in the open-source Data Engineer Handbook repo. — [DataExpert free community bootcamp](https://www.dataexpert.io/program/free-community-boot-camp); [Data Engineer Handbook (GitHub)](https://github.com/DataExpert-io/data-engineer-handbook); [DataExpert blog](https://blog.dataexpert.io/p/how-to-join-the-free-6-week-data)
- Exponent runs a dedicated DE data modeling interview course. — [Exponent](https://www.tryexponent.com/courses/data-engineering/data-modeling-interviews/data-modeling-intro)
- The Pipeline2Insights Substack has a multi-week data modeling interview series. — [Pipeline2Insights](https://pipeline2insights.substack.com/p/week3-data-modelling-interview-questions)

### Inferences
- Start Data Engineering (Joseph Machado, https://www.startdataengineering.com) and Seattle Data Guy (Ben Rogojan, https://seattledataguy.substack.com) are widely recommended practitioner blogs. They are useful for "how it's done in practice" posts on SCD2, dbt and data modeling, but I did not retrieve specific articles from either this session.

### Gaps
- No Start Data Engineering or Seattle Data Guy articles appeared in the searches this session, so I cannot cite specific posts. Search those sites directly for "SCD2", "data modeling" and "facts dimensions".
- Interview-frequency statistics (how often each topic is asked) come only from vendor sites and are unverified.
