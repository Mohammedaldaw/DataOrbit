/* Module 03 narration (EN + Saudi AR), per docs/narration-style.md. */
DE_NARRATE({
  'etl-elt': [
    { en: `The delivery company's data lives in three very different places: orders in Postgres, driver contracts in an HR system, and menus that restaurants send as CSV files. To analyze them together, you extract, transform and load. The real question is the order you do those in.` },
    { en: `Classic ETL uses a separate server. It pulls from every source, does the joining, cleaning and summing on its own machines, and only then loads the finished rows into the warehouse.` },
    { en: `The catch is that only the results get loaded, and the detail is thrown away. When operations later asks something that needs a column you dropped, like each driver's vehicle type, you have to change the pipeline and pull from the sources all over again.` },
    { en: `Cloud warehouses made storage cheap and compute easy to scale, so ELT flips the order. Tools like Fivetran or Airbyte just copy the data, exactly as it is, into a raw area. No business logic on the way in.` },
    { en: `The transformation then runs inside the warehouse as SQL, usually with dbt. Each step is a select statement kept in Git, with tests, and dbt builds them in the right order. Analysts who know SQL can work on it too.` },
    { en: `Now the vehicle type question is easy. The raw data is already there, so you write one new model and rebuild. If you find a bug in the logic, you fix it and rerun it over the whole history, without touching the sources.` },
    { en: `ELT has a cost. Raw personal data, like national ID numbers from the HR system, now lands in the warehouse, so you need strict access and masking there, or you drop those columns before loading. And careless SQL can burn real money. Most platforms mix the two: a little filtering on the way in, the heavy work inside.` },
    { en: `On a cloud warehouse or lakehouse, default to ELT: land the raw data and transform it with tested SQL. Transform or mask before loading only when the data isn't allowed in, or when it's too big to land raw.` }
  ],
  'api-ingestion': [
    { en: `The payment provider won't give you database access. You get a REST API that returns payments as JSON, a hundred per page. Every hour, a job needs to pull the new payments into the lake, and it has to keep working when the API misbehaves.` },
    { en: `The first version asks for every payment, every hour. On day one that's fine. A year later it's four million payments and forty thousand calls per run, and the provider starts blocking you.` },
    { en: `So you keep a watermark: the newest update time you've already loaded. Each run asks only for payments updated after that, and saves the new watermark once everything has landed. Forty thousand calls become five.` },
    { en: `Four hundred seventy payments don't fit in one response. The API sends a hundred plus a cursor for the next page, and the job keeps following cursors until there isn't one. Cursors beat page numbers: if new payments arrive while you're paging, numbered pages skip or repeat rows.` },
    { en: `Page three comes back with error four twenty nine, too many requests. A good job doesn't crash. It waits as long as the API asks, or a little longer each time, and tries again. Server errors get retried too, but four oh one means your token is wrong, and retrying won't fix that.` },
    { en: `Real APIs are messy. A refund can change yesterday's payment, and some records show up a few minutes after their timestamp. So each run looks back one extra hour, and later you keep only the latest version of each payment ID. Nothing gets missed and nothing gets counted twice.` },
    { en: `Save each response as raw JSON, exactly as it came, in folders by load time. If the provider adds a field, nothing breaks, and you can always reprocess. And the API token lives in a secrets manager, never in the code and never in Git.` },
    { en: `Pull incrementally with a watermark you save only after success. Follow cursors, back off when you're rate limited, and only retry errors that can actually succeed. Overlap the time window, remove duplicates by ID, land raw JSON, and keep tokens out of code.` }
  ],
  'cdc': [
    { en: `You want the analytics platform to hold an up-to-date copy of the orders table. Orders are inserted, updated as they move between statuses, and sometimes deleted, all day long. The goal is to catch every change without slowing down production.` },
    { en: `The simple approach runs a query every night: give me the rows whose updated time is newer than last run. It's easy to build and it mostly works, but it has blind spots.` },
    { en: `A deleted row is simply gone, so the query never sees it. If an order changes four times between runs, you only see the last state, so you can't measure how long each status took. And it relies on every developer always updating that timestamp.` },
    { en: `Every serious database writes each change to a transaction log before applying it. In Postgres it's the write-ahead log, in MySQL the binlog. That log already holds every insert, update and delete, in the order they were committed.` },
    { en: `Log-based CDC reads that log the same way a replica does. Debezium turns each log entry into a change event with the operation, the row before and the row after. Deletes are caught, every status in between is caught, and the source barely notices.` },
    { en: `The events go to a Kafka topic, keyed by order ID. The same key always lands in the same partition, so every change to order one oh one is read in exactly the order it happened.` },
    { en: `A sink job applies the events to a lakehouse table with a merge: insert if it's new, update if it exists, delete when the event says delete. You can also keep the raw events as an append-only history in bronze.` },
    { en: `On day one the log doesn't have the old history, so Debezium first takes a consistent snapshot, then streams from the exact spot where that snapshot ended. Watch one thing closely: if the connector stops, Postgres keeps the log around for it, and the database disk can fill up.` },
    { en: `Use log-based CDC when you need deletes, every change in between, or low latency, without loading the source. Nightly queries are fine for small tables that only grow. Key events by primary key, make the sink safe to rerun, and monitor how far behind the connector is.` }
  ],
  'medallion': [
    { en: `The medallion architecture splits a lakehouse into three layers: bronze, silver and gold. Each layer is cleaner and more trusted than the one before it, and data only moves forward.` },
    { en: `Bronze stores data exactly as it arrived: CDC events, click JSON, partner files. You don't fix anything here. You add a little metadata, like load time and file name, and you keep the duplicates and the bad values on purpose.` },
    { en: `Bronze is append-only and never edited, and that's what makes it valuable. When you find a bug next month, or someone asks a new question, you replay everything from bronze. If you can replay it, you can fix it.` },
    { en: `Silver is where you clean: fix types, standardize values, drop duplicate events and validate. The order with amount A B C fails validation, so it goes to a quarantine table with the reason, instead of quietly breaking someone's report.` },
    { en: `Bronze has several events per order. Silver turns them into one row per order: the latest event for each ID wins, and deletes remove the row. Order one oh one shows as delivered, and order one oh two is gone.` },
    { en: `Gold holds tables that are ready for the business: star schemas, summaries, features for models, all named the way the business talks. Daily revenue for finance lives here, and dashboards and models read from gold. If nobody uses a gold table, it shouldn't exist.` },
    { en: `Say silver had a bug that counted cancelled orders as revenue for a whole month. You fix the logic, rebuild silver and gold from bronze for that month, and the numbers are exactly right again.` },
    { en: `There's one exception to never editing bronze: privacy law, like Saudi Arabia's personal data protection law. When a customer asks to be deleted, their data has to go from every layer, bronze included. You either delete and rewrite the files, or encrypt each person's data with their own key and destroy the key.` },
    { en: `Bronze is raw and you never edit it. Silver never trusts the source: it validates, removes duplicates and quarantines bad rows. Gold answers business questions, and every gold table has someone using it. Privacy deletes reach every layer.` }
  ],
  'idempotency': [
    { en: `Every pipeline fails halfway eventually: a network blip, a container killed for memory, a timeout. The scheduler retries it. What matters is whether the retry puts things right, or quietly makes them worse.` },
    { en: `The first version of this job reads yesterday's orders and inserts them. It writes two of the three rows, and then the container gets killed.` },
    { en: `The scheduler retries, and the job inserts all three rows again. Orders one thousand one and one thousand two are now in there twice, and revenue is inflated. No error shows up anywhere. The dashboard is just wrong.` },
    { en: `An idempotent job gives the same result whether it runs once or ten times. The way to get there is to give each run a clear slice of the output that it owns, and have it replace that whole slice instead of adding to it.` },
    { en: `The simplest version: each run owns one day. It deletes that day and inserts the fresh rows in one transaction, or overwrites just that partition. Run it twice, and the day gets replaced twice with the same three rows.` },
    { en: `When the output isn't split neatly by day, merge on a unique key like the order ID. Existing rows get updated and new ones get inserted, so replaying the same input leaves the table exactly as it was.` },
    { en: `The job also has to be predictable. It should process the run date the scheduler hands it, not today's date. A job that filters on now minus one day gives a different answer when it's retried tomorrow.` },
    { en: `Once every run owns its date and replaces it, backfills stop being scary. Need to recompute ninety days after a logic fix? Trigger ninety runs, in parallel if you want. Each one only replaces its own day.` },
    { en: `Every pipeline should be safe to run twice. Give each run a slice it owns, usually a date, then overwrite or merge instead of blindly inserting, and use the run date you're given, never the current time.` }
  ],
  'orchestration': [
    { en: `A real pipeline is a set of tasks that depend on each other. The fact table needs fresh orders and a fresh driver dimension, and the dashboard should only refresh after the quality checks pass. A plain cron job can't express any of that.` },
    { en: `Tools like Airflow, Dagster and Prefect describe a pipeline as a DAG, a directed graph with no loops. Arrows go from upstream to downstream, and because there are no loops, there's always a valid order to run things in.` },
    { en: `At two in the morning, the scheduler starts a run for yesterday's date. Tasks with nothing upstream start first, side by side, so both extracts run at the same time.` },
    { en: `Extracting orders finishes first, but the fact table can't start yet, because it also needs the driver dimension. The orchestrator only starts a task once all of its parents have succeeded.` },
    { en: `The HR system times out. Instead of failing the whole night, the task retries automatically and waits a little longer before each attempt. The second try works.` },
    { en: `The dimension and the fact build, then the quality checks run. Tonight revenue is down ninety two percent compared with last week, so the publish task doesn't run. The dashboard keeps showing yesterday's correct numbers, and the team gets an alert.` },
    { en: `Once it's fixed, the engineer clears the failed task, and the orchestrator reruns it along with everything after it. Because each task is safe to rerun, redoing only the broken part is fine.` },
    { en: `Build pipelines as graphs of small tasks that are safe to rerun and take the run date as input. Retry temporary errors with growing waits, alert on real failures, and put quality checks before anything people see. The orchestrator coordinates; the heavy work happens in the warehouse or in Spark.` }
  ],
  'dbt': [
    { en: `Plenty of teams start with hundreds of SQL scripts, run by hand in a set order, copied between files and never tested. Nobody knows what breaks when a column changes. dbt turns all of that into a proper software project.` },
    { en: `In dbt, each model is one file with one select statement, and dbt wraps it in the create table or create view for you. A staging model does very little: it renames and casts the raw columns, one to one with the source.` },
    { en: `Models point at each other with the ref function. From those references dbt builds the dependency graph and runs models in the right order: staging first, then the join, then the mart. You never write that order yourself.` },
    { en: `Good projects use layers. Staging models clean one source each. Intermediate models combine them. Marts, the fact and dimension tables, are what the business reads. It lines up nicely with bronze, silver and gold.` },
    { en: `Tests sit right next to the models: order ID is unique and never empty, status is one of the allowed values, and every driver key exists in the driver table. dbt build runs models and tests together, and a failing test stops everything that depends on it.` },
    { en: `Since it's all code, every change is a pull request. CI builds only the changed models and the ones after them, in a temporary schema, runs the tests, and blocks the merge if anything fails. Broken SQL doesn't reach the dashboards.` },
    { en: `For big tables, an incremental model only processes new rows on each run and merges them on a unique key. You can still rebuild everything with a full refresh when you need to. And the documentation and lineage come straight from the same code.` },
    { en: `One model, one select. Connect models with ref, never with hard-coded table names. Layer them as staging, intermediate and marts, test keys and allowed values, run every change through CI, and switch big tables to incremental.` }
  ]
});
