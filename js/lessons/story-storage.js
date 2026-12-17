/* Module 05 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'partitioning': [
    { en: `Noura wants yesterday's delivery totals, and her query is about to read three years of driver pings. That's thirty terabytes in one pile, because the GPS events table has no layout at all.` },
    { en: `You'd think the engine knows where yesterday's rows live. It has no idea, so it {0,1}opens all {3}two hundred forty thousand files. BigQuery bills by bytes scanned, and one innocent question {2,4}costs the full thirty terabytes.` },
    { en: `Look at the questions people ask. Nearly every one filters on day, so partitioning writes the table as {0,1}one folder per day. SQL still sees a single table, but on disk each day sits apart.` },
    { en: `Noura's filter on day now points the engine at {3,4}one folder, and it skips the rest without reading a byte. Thirty terabytes shrink to {5,6,7}forty gigabytes, and her query {8}costs almost nothing.` },
    { en: `But pruning needs the filter on the partition column itself. {2}Wrap it in a function, or filter on another timestamp, and the full scan comes back without a warning. We check bytes scanned on every new dashboard.` },
    { en: `Driver ID is the other trap. Partition by it and you get {2,3,4,5,6,7,8}millions of tiny folders, and {9,10}listing them becomes the slow part. We want at least a gigabyte per partition, and use months when days are too small.` },
    { en: `Streaming adds a file every minute, so one day collects over a thousand small files, and each costs time to open. {4}Compaction rewrites them in the background into {2,3,5}far fewer files of up to about a gigabyte.` },
    { en: `Then support asks for one customer's orders, with no date in the query. Every day folder could hold that customer, so all {12,13}thirty terabytes get scanned again. Partitions only help the filter they were built for.` },
    { en: `Inside each day, {3}sorting by a second column like amount gives every file a narrow range. A query for orders above five thousand riyals now {4}opens one file. Delta now uses liquid clustering for this, and BigQuery calls it clustering.` },
    { en: `When a new table lands, we ask how people filter it and {2}partition on that, usually date. Then we schedule compaction, and sort inside each partition by the next filter people reach for.` }
  ],
  'lakehouse': [
    { en: `Faisal's report reads two million rows of Parquet in our lake, and one morning its total is wrong. Any engine reads a folder of files, but a folder has no transactions and no record of which files belong together.` },
    { en: `Overnight, a Spark job {0}died halfway through its write. Trino {1,3}read the half written file and {2}reported a wrong total. Two writers can overwrite each other too, and deleting one customer means rewriting files by hand.` },
    { en: `Parquet itself is fine. What's missing is a record of which files make up each version of the table. Iceberg, Delta Lake and Hudi {2,3,4,5}write that record as metadata over the same files, with the schema and column stats.` },
    { en: `Watch a commit. Spark writes the new data file first, and no reader can see it yet. Then it writes new metadata and {2,3,4,5}swaps the catalog pointer from version one to {6,7,8,9}version two in a single step.` },
    { en: `Faisal's report runs on Trino, and Trino {3,4,5}asks the catalog for the current version. It reads exactly those files, so a commit landing mid query never changes its answer. Half written files stay invisible, and the total {6}is right.` },
    { en: `Files never change, so a delete either rewrites the file without the row, or writes a delete file merged at read time. Old {3,4}versions stay listed, so we can {5,6}query last week's table or roll back a bad write.` },
    { en: `Iceberg version three, like Delta, adds deletion vectors. Deleting one customer's row writes a {1}tiny bitmap of deleted positions instead of rewriting a million row file. Readers skip those rows, and compaction folds them in later.` },
    { en: `The same tables are open to every engine. Spark writes, Flink streams in, and {2,4}Snowflake and {3}Trino read one copy through a shared catalog. No single vendor owns our storage.` },
    { en: `But those old versions cost something. They keep their files, deleted rows and all, so a privacy delete only finishes once we {2,3,4}expire them. We also compact small files and clear orphans left by failed writes.` },
    { en: `Every lake table we create {2,3,4}starts as Iceberg or Delta, never a plain folder. Snapshot expiry and compaction go on the schedule the same day, before anyone depends on the data.` }
  ],
  'mpp-warehouse': [
    { en: `It's month end. The {0}ETL jobs load a whole month while {1}three hundred finance users open their dashboards, all on one database server. The load takes {2,3}three hours, and each dashboard waits {4}forty five seconds.` },
    { en: `A bigger server feels like the fix, but it's still one box, so load and dashboards share its CPU. Snowflake {0,1}splits storage from compute. Data sits once in cheap storage, and compute comes as separate clusters called virtual warehouses.` },
    { en: `The ETL gets its own large warehouse, and finance gets a separate one for BI. Both {2,3,4}use the same data on different CPUs. The month end load drops to {5}forty minutes, and dashboards answer in {6}two seconds.` },
    { en: `Inside, Snowflake cuts each table into small compressed micro partitions and {2}keeps each column's smallest and largest value per chunk. A November query {3,4}reads only chunks that could hold November, here {5}one hundred twenty out of nine thousand.` },
    { en: `Growing comes in two shapes. One heavy ETL job needs a {2}bigger warehouse, and that's scaling up. Three hundred people at nine in the morning need {3,4}more clusters of the same size, and that's scaling out.` },
    { en: `Idle compute still bills, so warehouses {2,3}suspend when nobody queries and wake on the next one. Billing is {5}per second after the first minute, and repeat queries {4}come from the result cache free. BigQuery skips clusters entirely.` },
    { en: `An analyst previews a table with select star, limit ten, on BigQuery on demand. Limit only trims the output. Billing counts the {2}bytes in every column read and every partition not pruned, so name two columns and filter by day.` },
    { en: `Every new workload {2,3,4}gets its own warehouse, with auto suspend set short. When one slows down, we first ask whether a single query is heavy or many people are waiting, and grow up or out to match.` }
  ],
  'replication-cap': [
    { en: `Huda tops up her wallet with a hundred riyals, and it {0}lands on our only database. If that server dies, every payment stops. And as we grow, every read and write fights over that one machine.` },
    { en: `Copies fix both. The primary takes every write and {1,2,3}ships its write ahead log to replicas that replay it. One nearby replica {4}serves reads like the history screen, and one in a second data center waits for disaster.` },
    { en: `But replicas usually copy asynchronously, so they trail a little. At peak the lag {4,5}hits two seconds. Huda {1}tops up, the app {2}reads her balance from a replica, and it {3}still shows the old amount. She tops up again.` },
    { en: `The fix is called read your own writes. Right after Huda {2}tops up, we {3}read her data from the primary for a short while, or wait for the replica to catch up. Everyone else keeps reading replicas.` },
    { en: `Then data center A {1,2}loses power. The standby in B is {3,4}promoted, and the app {5}moves its writes there, down for about {7}thirty seconds. With async copies, though, the last {6}second of payments may be gone.` },
    { en: `To lose nothing, we make the copy synchronous, and a payment is confirmed only once the standby {2,3}has it too. Each write then waits about {4}eight milliseconds longer. Banks usually pay that price. A food app might not.` },
    { en: `Suppose the link between data centers {1,2}breaks while both stay up. CAP says we must choose. Refuse writes on the cut off side to stay consistent, or accept them to stay available and {3}reconcile later.` },
    { en: `Leaderless stores like Cassandra have no primary. Each key lives on three nodes. {4,5}Write to two, read from two, and every read reaches a node with the latest write. {7}Races can still return stale data, so it isn't linearizable.` },
    { en: `For Huda's wallet we pick consistency, so the same riyal is never spent twice. And before choosing sync or async, we ask the business how much data loss and downtime it can live with.` }
  ],
  'cost-optimization': [
    { en: `Finance is asking about our cloud bill. It {0,1,2}jumped forty percent this month, and it now reads two hundred fifty two thousand riyals. Nobody on the team can say where the extra money went.` },
    { en: `The reflex is to shrink every warehouse and hope. Instead we tag each warehouse, job and bucket with a team, then cost every query from its history. The {1}table fills in, and {0}two rows stand out.` },
    { en: `One is the dev warehouse. Auto suspend was off, and it ran all weekend doing nothing. We {1,2}set auto suspend to one minute everywhere and add a budget alert. That saves {3}thirty eight thousand riyals a month.` },
    { en: `The other is the executive dashboard. It refreshed every five minutes with select star over all orders, yet the data changes hourly. We {2,3,4}refresh hourly from a small summary table, and {5}fifty five thousand more comes off.` },
    { en: `Logs from two thousand twenty three are never read, yet they sit in the priciest tier. A lifecycle rule {4,5,6}moves data to cool after thirty days and archive after a year, and deletes what we aren't required to keep.` },
    { en: `Costs creep back, so every week we pull up the ten most expensive queries. Each team gets a budget with alerts, and steady work moves to cheaper committed capacity. The bill {4,5,6}settles at one hundred thirty seven thousand riyals.` },
    { en: `The first thing we build on any new platform is the cost by team table. Then the weekly review has numbers to argue about, and {1,2}nobody waits for a forty percent surprise.` }
  ]
});
