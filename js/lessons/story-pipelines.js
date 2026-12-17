/* Module 03 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'etl-elt': [
    { en: `Operations wants to know if motorbike drivers deliver faster, and they want it this week. The answer needs orders from Postgres, driver contracts from the HR system, and menus that restaurants email as CSV files.` },
    { en: `The classic way is ETL. A separate server {0}pulls from all three sources, {3}joins and cleans the data on its own machines, and only then {4}loads the finished rows into the warehouse. It looks tidy. Only clean data lands.` },
    { en: `Then the vehicle type question hits. That column was dropped on the way in, because no report needed it back then. {2}Nothing raw is left in the warehouse, so we {3}rewrite the pipeline and pull from every source again.` },
    { en: `Cloud warehouses changed the math. Storage got cheap and compute scales on demand, so {7}ELT flips the order. Fivetran or Airbyte {3}copy each source as it is into a {6}raw schema, with no business logic on the way in.` },
    { en: `The transforming happens afterwards, inside the warehouse, as SQL. With dbt, each step is a {3}select kept in Git with tests, and dbt {4}builds them in dependency order. An analyst who knows SQL can help write them.` },
    { en: `The motorbike question now costs {4}one model. Vehicle type is sitting in the raw schema, so we {3}write a new select and rebuild. A logic bug works the same way, fixed once and {5}replayed over all of history.` },
    { en: `Landing raw nightly doesn't mean copying everything. We {4}pull rows updated since the last watermark, starting an hour early to catch late commits, and {2}dedupe on order id. The watermark moves only after the load commits. Hard deletes stay invisible.` },
    { en: `The catch is in the HR data. National ID numbers now {3}land raw in the warehouse, so they need strict access and masking, or we {4}drop them before loading. Careless SQL also burns real warehouse money.` },
    { en: `On a cloud warehouse or lakehouse, we {3}land raw and {4}transform with tested SQL. We transform before loading only when the data is not allowed in, or is too big to land raw.` }
  ],
  'api-ingestion': [
    { en: `{0}Every hour, a job asks the payment provider for new payments. We get no database access, only a REST API returning JSON, a hundred payments per page. If that job falls over, finance closes the day with payments missing.` },
    { en: `The first version asks for every payment, every hour. Day one, fine. A year later it's {3}four million payments. That's {2}forty thousand calls a run, and the provider {1}starts blocking us.` },
    { en: `What we need is a memory of where we stopped. That's a watermark, the newest update time already {2}loaded. Each run {3}asks only for newer payments, and {5}forty thousand calls become five. The watermark moves only after everything lands.` },
    { en: `Four hundred seventy payments won't fit one page. The API returns a hundred and a cursor, and we {1}follow cursors until {2}none comes back. We avoid page numbers, because rows that arrive mid paging make them skip or repeat.` },
    { en: `Page three comes back {1}four twenty nine. Too many requests. We {3}wait as long as the API says, then {4}retry. Server errors get backoff with random jitter. But a four oh one means a bad token that retrying never fixes.` },
    { en: `Some records show up minutes after their timestamp, so a strict watermark would miss them. Each run {2}reaches back one extra hour, and later we {4}keep the latest version of each payment ID. Dedupe makes the repeats harmless.` },
    { en: `Every response {2}lands as raw JSON in folders by load time. When the provider adds a field, nothing breaks, and we can reprocess any hour. The API token {1}comes from a secrets manager, never from code or Git.` },
    { en: `Before any API job goes live, we kill it halfway through a run and {1}start it again. If the watermark only moved after landing, and dedupe catches the overlap, the second run {2}fills the gap with no doubles.` }
  ],
  'cdc': [
    { en: `Analytics wants a fresh copy of the orders table without slowing production. All day, rows get {0}inserted, {1}updated as orders move through statuses, and sometimes {2}deleted. Miss a delete, and a vanished order stays in the revenue report.` },
    { en: `The obvious move is a {0}nightly query for rows updated since the last run. It's easy to build, and it mostly works. But the copy is up to a {2}day old, and every run {3}reads the source table.` },
    { en: `Order one oh two gets {0}deleted, so there's no row left for the query to {1}find. An order that changes four times between runs {2}shows only its last state. And everything depends on developers always updating that timestamp.` },
    { en: `The database already knows every change. Before Postgres {3}applies a write, it records it in the {4}write ahead log, and MySQL does the same in its binlog. Every insert, update and delete is there, in commit order.` },
    { en: `Log based CDC reads that log the way a replica does. Debezium {2}turns each entry into an event with the operation, the row before and after. {5}Deletes show up, every status in between too, and the source {6}barely notices.` },
    { en: `The events go to a Kafka topic, keyed by order ID. The same key always lands in the same partition, so the {2}two changes to order one oh one are read in the order they happened.` },
    { en: `Deletes need one more message. Debezium sends the delete event, then a {2,3}tombstone with the same key and an empty value. When Kafka compacts the topic, that tombstone lets it {4}drop every older message for order one oh two.` },
    { en: `A sink job {2}merges the events into a lakehouse table. New IDs insert, existing ones update, and a delete removes the row, so order one oh two {3}leaves the revenue report. Bronze keeps raw events as append only history.` },
    { en: `On day one the log has no old history, so Debezium takes a snapshot first, then streams from where it ended. If the connector {2}stops, Postgres {3}keeps the log for it, and the {4}disk can fill up.` },
    { en: `For tables with deletes or busy status changes, we use {2}log based CDC and alert on replication slot lag. A small table that only grows still gets a nightly query.` }
  ],
  'medallion': [
    { en: `Every morning finance opens one number, yesterday's revenue. Behind it sit {0}three sources and a lot of messy rows, and one bad row can bend the number. Our lakehouse keeps those rows in three layers, bronze, silver and gold.` },
    { en: `Bronze {0}keeps everything as it arrives. We add load time and file name, and fix nothing. One delivered event for order one oh one {3}lands twice, and order one oh three has amount A B C. Both stay, on purpose.` },
    { en: `Why keep junk? Because bronze is {0}append only and never edited, so next month we can {1}replay it. When we find a bug or get a new question, everything downstream can be rebuilt from here.` },
    { en: `Silver trusts nothing. It fixes types, standardizes values, and {1}drops the duplicate event. Order one oh three fails validation, so it {2,5}goes to quarantine with the reason, instead of breaking finance's report.` },
    { en: `Bronze holds several events per order. Silver {1}folds them into one row per order. The {3}latest event wins, and a delete removes the row. Order one oh one shows delivered, and one oh two is {2}gone.` },
    { en: `Gold holds what the business reads, star schemas, summaries and model features, named the way finance talks. Daily revenue {1}is built here, and the dashboards {2}read it. A gold table with no reader should not exist.` },
    { en: `Then a bug surfaces. For all of November, {1}silver counted cancelled orders as revenue. We fix the logic and {2}replay the month from bronze. Gold {3}rebuilds, and finance's numbers are right again, to the riyal.` },
    { en: `Bronze has one exception. Under Saudi Arabia's personal data protection law, a customer can ask to be deleted, and their data must {1}leave every layer, bronze too. We delete and rewrite the files, or destroy their own encryption key.` },
    { en: `When a number looks wrong, our first move is to trace it back through {3}gold and {2}silver to the {1}bronze rows that made it. If those rows are still there, untouched, the fix is a replay.` }
  ],
  'idempotency': [
    { en: `{0}At two in the morning, the daily sales job loads November twenty second for finance. That day had three orders worth three hundred riyals. If the job dies halfway, the scheduler runs it again, and that rerun decides finance's number.` },
    { en: `Our first version reads the day's orders and inserts them. It {1}writes two of the three rows, and then the container is {2}killed. {5}Two hundred riyals sit in the table, and nothing says the day is half done.` },
    { en: `The scheduler {1}retries, and the job {2}inserts all three rows again. Orders one thousand one and one thousand two are now in there twice, and revenue {5}reads five hundred. No error fires anywhere. The dashboard is wrong.` },
    { en: `The fix is a job that gives the same table whether it runs once or ten times. We call that {1}idempotent. Each run {0}owns a clear slice of the output and replaces the whole slice, instead of adding to it.` },
    { en: `The easiest slice is one day. The run deletes November twenty second and inserts fresh rows in one transaction, or {1}overwrites just that partition. Run it twice, and the day holds the same three rows, {3}three hundred riyals.` },
    { en: `In Spark, one setting decides how much an overwrite replaces. In static mode, writing just the twenty second can {0}wipe the twenty first and every other day. With dynamic partition overwrite, only days in the new data are replaced.` },
    { en: `Some outputs aren't split neatly by day. Then we {0}merge on a unique key like order ID, updating rows that exist and inserting new ones. A {1}third run with the same input leaves revenue at {2}three hundred.` },
    { en: `One more trap. The job must {0}process the run date the scheduler hands it, never today's date. A filter on {1}now minus one day picks a different day when the retry happens tomorrow, and the twenty second stays broken.` },
    { en: `Once every run owns its date, backfills stop being scary. A logic fix that touches ninety days means {1,2,3}ninety runs, in parallel if we like. Each one {4}replaces only its own day.` },
    { en: `Every new pipeline gets the same test from us. We {1}run one date twice and compare the totals, and if the second run changes anything, it does not ship.` }
  ],
  'orchestration': [
    { en: `By morning, the business expects yesterday's numbers on the dashboard. {0}Six tasks stand behind it. The fact table needs fresh orders and a fresh driver dimension, and the dashboard waits for quality checks. A cron job cannot express that.` },
    { en: `Cron only knows times, so we'd guess how long each task takes. Airflow, Dagster and Prefect describe it as a DAG, a graph whose {0,1}arrows run upstream to downstream with no loops. No loops means there's always a valid order.` },
    { en: `At two in the morning, the scheduler {2}starts a run for yesterday's date. Tasks with nothing upstream go first, side by side, so {0,1}both extracts run at once.` },
    { en: `Orders {0,2}finish first, but the fact table can't start yet. It also needs the driver dimension, and that extract is still running. The orchestrator starts a task only when {3}every parent has succeeded.` },
    { en: `Then the HR system {1}times out. Plain cron would lose the whole night. The task {2}retries instead, waiting longer each time, and the second try works. We see this most weeks.` },
    { en: `The dimension and fact build, then the quality {7}checks run. Tonight revenue is {10}down ninety two percent against last week, so {8}publish never starts. The dashboard keeps yesterday's correct numbers, and the team gets an alert.` },
    { en: `Once the data is fixed, the engineer clears the failed check. The orchestrator {4}reruns it and everything after it, and the {5,6}dashboard refreshes. Every task is safe to rerun, so redoing only the broken part is fine.` },
    { en: `Airflow three changed answers many blogs still give. {2}SubDAGs, SLAs and execution date are gone, datasets became assets, and catch up is off by default. A bare cron now stamps each run with its trigger time.` },
    { en: `We keep the orchestrator as a coordinator. Each task is small, takes the run date as input, and sends the heavy work to the warehouse or Spark. Quality checks always sit before anything {4}people see.` }
  ],
  'dbt': [
    { en: `A column in the orders source gets renamed. Behind the reports sit hundreds of untested SQL scripts, run by hand in a set order, and nobody knows which ones break. dbt turns that pile into a real project.` },
    { en: `In dbt, each model is one file holding one select, and dbt wraps it in the create statement for you. The {0}staging model {2}renames and casts the raw columns, one to one with the source. Nothing clever happens here.` },
    { en: `Models point at each other with ref. From those references dbt {1,2}builds the graph you see and runs it in order, staging, then the join, then the {3}mart. Nobody writes that order by hand.` },
    { en: `Staging models start with s t g and clean one source each. Intermediate models combine them, and {2}marts, the facts and dimensions, are what the business reads. It lines up roughly with bronze, silver and gold.` },
    { en: `Tests sit next to the models. {3}Order ID is unique and never empty, status is one of the allowed values, and every driver key exists. dbt build {1}runs models and tests together, and a failing test stops everything downstream.` },
    { en: `That column rename now arrives as a {1}pull request. CI builds {3}only the changed models and what follows them, in a temporary schema, and runs the tests. If a downstream model breaks, the merge is blocked.` },
    { en: `Big tables bring a cost. Rebuilding a huge fact every run gets slow and expensive, so an {2}incremental model {1}processes only new rows and merges them on a unique key. When logic changes, a full refresh still rebuilds everything.` },
    { en: `Incremental has five strategies. Append only inserts. Merge updates or inserts on the unique key. Delete plus insert swaps matching keys. Insert overwrite replaces whole partitions, and {0}microbatch processes event time batches in parallel, with a lookback for late rows.` },
    { en: `In code review, we send back any table name typed by hand instead of a ref. And no model change merges until CI has {1,2,3}built it and run its {4}tests.` }
  ]
});
