/* Module 01 narration, v3 storytelling style (docs/narration-style.md). English only.
   Loaded last, so it overrides every earlier narration file for these lessons. */
DE_NARRATE({
  'de-lifecycle': [
    { en: `Noura's shawarma order in Riyadh is one of a hundred twenty eight thousand today. Operations plans tomorrow's drivers from that count. Each order is a database row, GPS pings and a payment, and nothing adds them up yet.` },
    { en: `The obvious move is to query the app's database directly and start pulling. But {1}we don't own it. The app team can rename a column tomorrow without telling us, so first we learn who owns each source.` },
    { en: `Then we move the data out, each source its own way. Database changes {2}flow through CDC, GPS pings {3}stream into Kafka, and the payment API gets {4}pulled every hour. How {5}fresh the business needs it picks the method.` },
    { en: `Everything {1}lands in the lake as it arrived. In Noura's event, the amount is text and the city ends in a space. We leave it. When a bug turns up next month, we rebuild from this raw copy.` },
    { en: `Cleaning comes later, in {1}transformation. We fix types, drop duplicates and match each order to its payment. And we write the rule in code: {3}an order counts only if delivered and paid. Every report inherits that rule.` },
    { en: `By morning, the {5}gold table shows Riyadh at about sixty one thousand orders. Operations {2}reads it on the dashboard, the delivery time model learns from it, and customers who stopped ordering {4}go to the CRM for a coupon.` },
    { en: `Then comes a normal Tuesday. The payments team {4}renames amount to total amount and ships it. Our {2,6}job fails, and the dashboard keeps showing {5}yesterday. Nobody sees an error, and operations plans drivers on stale numbers.` },
    { en: `Our fix is a check that {1,2,3}alerts when data goes missing or looks odd. The same {4}layer under every stage masks phone numbers, runs each step in order, and traces any number back to its table.` },
    { en: `When we build something new, we start from the decision, like how many drivers operations needs tomorrow, and walk back to the sources. Starting at the sources is how weeks go into the wrong tables.` }
  ],
  'oltp-olap': [
    { en: `It's the dinner rush, and three thousand customers check out every minute on one Postgres database. A checkout that hangs is an order lost to another app. Tonight, finance also wants this database to answer a question.` },
    { en: `Look at one checkout. It {0}sends a single {1,2}new row, and it's done in about {5}three milliseconds. Tiny writes that must never get lost are what we call transaction processing, or OLTP.` },
    { en: `Postgres keeps each order's columns side by side on disk, so {1}reading or {2}updating one whole order is a single quick lookup. Transactions save an order and its payment together or not at all.` },
    { en: `But finance wants {0,1}monthly revenue for the last three years. That's about fifty million orders, and the question needs only two columns, the date and the amount. The analyst runs it straight on Postgres.` },
    { en: `That query {0}scans all fifty million rows, every column, to use two of them. It fights the live checkouts, so at dinner {1,4}checkout slows for everyone. The report still takes {3}ninety five seconds.` },
    { en: `The fix is to give analysis its own home. Every fifteen minutes we {1}copy the new rows {2}into a warehouse built for it, like Snowflake, BigQuery or ClickHouse. That side is OLAP, and Postgres goes back to {3}serving customers.` },
    { en: `The warehouse stores data by column and scans on many machines at once. It {1}reads only the date and the amount, so the same report takes about {3,6}one second instead of ninety five. Checkout never notices.` },
    { en: `Then why not send checkout straight to the warehouse too? Each {2,6}single insert there takes about half a second, and thousands a minute would {7}queue up. Warehouses are built to load big batches, not one order at a time.` },
    { en: `One more shape shows up constantly. Driver GPS pings only ever get added, each with a timestamp, and most questions ask about the {5}last ten minutes. Engines like ClickHouse and TimescaleDB {3}organize data by time for that.` },
    { en: `Before we pick a database, we ask whether the work is many tiny writes or a few huge reads. And heavy analytics never runs on the database taking orders.` }
  ],
  'row-vs-column': [
    { en: `One orders table serves two teams. Checkout {1}saves one order at a time, and that's instant. Every morning {2}finance asks for Riyadh's total sales, and the same database takes {4}thirty eight seconds to answer.` },
    { en: `The same five orders can sit on disk two ways. A row store {1}keeps each order whole, all five fields side by side on one page. A column store {2}puts each column in its own file.` },
    { en: `Finance only needs {1,3}two of the five columns, city and amount. Customer names and delivery notes like no onions play no part. Notes is free text, the widest column by far.` },
    { en: `A row store can't read half a row. Every page {0,2}comes in, notes and all, to pull out two values, and the query takes {4}thirty eight seconds. On a forty column table, most of that reading is wasted.` },
    { en: `The column store {0}opens the city file and the amount file, and stops. Bytes read drop to about {3}six percent, and the same query takes {4}under a second. Every analytics engine we use stores data this way.` },
    { en: `Values in one column look alike, so they also shrink. Look at city. {1}Riyadh is stored once as zero, and the rest are small numbers. Parquet files usually come out {2}several times smaller than the CSV.` },
    { en: `Open a Parquet file and it has a shape. Rows are cut into {4}row groups, each holding one chunk per column, split into pages. The {3}footer, with every group's statistics, is written last, and readers open it first.` },
    { en: `Each row group holds a million orders, and the footer records its smallest and largest amount. {2}Finance now wants orders above a thousand. Groups one and two {4}max out at three hundred and six hundred, so they're {5,6}skipped.` },
    { en: `Flip the job. Checkout saves {4}one new order. The row store {5,6,10}adds it to one page. The column store must {7,8,9,11}append to all five column files for one order, so warehouses load new rows in batches.` },
    { en: `Real companies run both. Orders, payments and logins live in a row store like {3}Postgres, read and written one record at a time. A pipeline {5}copies changes into {4}BigQuery or Snowflake, where finance scans millions of rows.` },
    { en: `For every new table we ask who reads it, and how. Lookups by key go to the row store. Scans over a few columns {1,2}go to Parquet, sorted by the column we filter on most, and we never select star.` }
  ],
  'normalization': [
    { en: `Sara's phone number is stored {1}three times in this table, once on every order she placed. The items are squeezed into one cell too. It feels easy, until tonight, when it costs Sara her dinner.` },
    { en: `She {0}changes her number in the app, and {3}two of her rows get updated. The third is missed. The driver {1}calls the old number, nobody answers, and the food goes cold. We call that an update anomaly.` },
    { en: `It gets worse. A new customer can't be saved until they order, because every row is an order. And {1}deleting Omar's only order {2}erases his phone number with it. Those are the insert and delete anomalies.` },
    { en: `The fix comes one rule at a time. First normal form says one value per cell. Two shawarma and a Pepsi in one cell breaks it, so the items {0,1}move to their own table, {2}one row each.` },
    { en: `Second normal form is about keys made of two columns. In order items the key is order plus item. But the item's name and price depend on the item alone, so they {1}move out to a menu table.` },
    { en: `Third normal form says a regular column can't depend on another regular column. Sara's phone depends on the customer, so customer details {0,1}move to a customers table. Orders keep only her customer ID, and the phone exists {2}once.` },
    { en: `One trap survives third normal form. {3}Each dispatcher runs one zone, so dispatcher decides zone, but it isn't a key. Boyce Codd normal form requires every deciding column to be a key, so dispatchers move to their own table.` },
    { en: `Sara changes her number again. This time it's {1}one row in the customers table. Every order {2}points to her by ID, so the driver {3}sees the new number straight away, and dinner arrives hot.` },
    { en: `Nothing comes free. Showing one order now {1,2}joins three or four tables. That's fine for an app reading a few rows, and expensive when analytics scans millions, so warehouses denormalize again on purpose.` },
    { en: `We normalize the database the app writes to, so every fact lives in one place. Then we build the wide tables analysts read from that clean source.` }
  ],
  'indexes': [
    { en: `A customer calls support about order eight eight two three one. The agent's screen {0}asks for that one row out of fifty million. The customer waits on hold while the database looks.` },
    { en: `Without an index, the database has one move. It {0}reads all fifty million rows and checks each one, about {4}twelve seconds. With a hundred agents doing that at once, the support screens freeze.` },
    { en: `Order IDs can be kept sorted, like the index at the back of a book. A {1}B-tree does that. The root picks a branch, the branch narrows the range, and the leaf points at the row.` },
    { en: `The query {1,2,3,4}walks down: root, branch, leaf, then one jump to the row. About {5,6}four reads instead of fifty million, so the agent has the answer in {7}two milliseconds. It stays that fast when the table grows tenfold.` },
    { en: `The busiest screen shows a customer's last ten orders. An index on customer, then time, {2,3,4,5}jumps to the customer and reads the newest ten. A {6}date-only search barely helps: the tree sorts by customer first.` },
    { en: `In MySQL InnoDB and SQL Server, the {5}rows sit inside the primary key tree, so the {1,4}leaf is the whole order. That's a clustered index, and a table gets one, because rows sort only one way.` },
    { en: `Support also {3}searches by phone. That secondary index can't hold the whole row, so it points back. InnoDB stores the primary key and {4}walks the main tree again, about {7,8}seven reads. Postgres {5}stores the page and slot, about four.` },
    { en: `That screen shows time, status and amount. {2}Include status and amount in the index, and the {6}leaf holds everything the screen needs. The {3}table is never read. Postgres calls it an {9,10}index only scan.` },
    { en: `Some queries {2}skip the index. {3}Wrap the column in a function, like lower of the email, or put a wildcard first, and the tree is no help. On status, where most rows match, a full read is cheaper.` },
    { en: `Two traps have a fix. {2}Index the expression itself, lower of the email, and the tree works again. Or index only the {1}pending orders, about forty thousand of fifty million, and the index stays tiny.` },
    { en: `Indexes have a price. Every new order is also {1,2}written into every index, so with eight indexes each checkout does {3}nine writes. The indexes can outgrow the table, so we add one only for a real, frequent query.` },
    { en: `When a query is slow, we {7}run explain first, then index the columns it filters on, with exact matches before the range column. And we run explain again afterwards to prove the index is used.` }
  ],
  'transactions-acid': [
    { en: `Sara {0}sends Omar two hundred riyals from her wallet. To the database that's two writes: take two hundred from Sara and add it to Omar. If the server dies between them, someone's money is gone.` },
    { en: `Watch it happen. The {0}first write goes through and Sara drops to three hundred. Then the {1,5}server crashes. Without a transaction, {4}two hundred riyals have vanished, Omar is still waiting, and finance can't balance the books.` },
    { en: `We wrap both writes in a transaction, between begin and commit. If anything fails before commit, the database {2}rolls it all back, and Sara has {3}five hundred again. Money never moves halfway, and that guarantee is atomicity.` },
    { en: `When {0,1}both updates succeed and we commit, the change appears all at once. Sara has three hundred, Omar has {3}three hundred, and the system still holds six hundred riyals, the same as before.` },
    { en: `Consistency means the database guards our rules. A check constraint says no balance goes below zero. Sara {0}tries to send six hundred, the database {2}refuses, and the whole transfer rolls back.` },
    { en: `Sara sends two hundred from {0,1,2}two phones at once. Both {6}read her three hundred and save one hundred, so {3,4,5}two hundred riyals appear from nowhere. We lock the row first, or use stricter isolation and retry the transfer that fails.` },
    { en: `Durability means once the app says done, it stays done, even if the power drops a second later. Before confirming, the database {1}writes the change to its write ahead log on disk, and replays that log after a restart.` },
    { en: `Our pipelines lean on the same machinery. When we reload a table, the delete and the insert go in one transaction, so a dashboard never shows half a day. And CDC tools {2}read that same write ahead log.` },
    { en: `Whenever two writes must succeed together, we put them in one transaction. And when code reads Sara's balance and then changes it, we lock the row first.` }
  ],
  'sql-joins': [
    { en: `Marketing wants each customer's total spend, and the same numbers feed the CEO's revenue dashboard. Customers and orders sit in two tables, linked by customer ID. Lina signed up last week and hasn't ordered yet.` },
    { en: `The join we reach for first is an inner join. It keeps rows that match on both sides, so every order finds its customer and we get {3}three rows. But {6}Lina is gone, and nobody gets told.` },
    { en: `A left join keeps every customer, match or not. {3}Lina comes back with empty order columns. Finding people who never ordered is now one filter, where the order ID is null.` },
    { en: `Marketing now wants orders over sixty riyals, but still every customer. Put that filter in WHERE and the {3}null rows fail it, so Lina vanishes and the left join quietly turns inner. In the {5}ON clause, Lina stays.` },
    { en: `Who never ordered? {1}NOT EXISTS returns Lina, once, with no fan-out. NOT IN looks the same, until one order has a null customer id. Then the comparison is unknown for everyone, and it {2}returns nothing.` },
    { en: `Then finance asks for the payment method, so someone {0,1}joins payments too. Order one oh one was paid in two parts, half by card and half from wallet credit. That's two payment rows for one order.` },
    { en: `Order one oh one {1}matches both payments, so it {4}appears twice and its seventy four riyals count twice. Revenue jumps from two hundred forty four to {6}three hundred eighteen. Nothing errors, and the CEO's dashboard is wrong.` },
    { en: `Before any join, we ask what one row means in each table. Payments can hold several rows per order, so we {2,3}group them to one row per order before joining. Revenue is back to {5,7}two hundred forty four.` },
    { en: `But the next person to touch this query may not know. So we {1}check row counts after every join, three orders in, three rows out, and a uniqueness test on order ID fails loudly the day it breaks.` },
    { en: `Before we join, we ask how many rows each key has on each side, and we shrink the many side to one row per key first.` }
  ],
  'window-functions': [
    { en: `Operations runs a screen of every order's current status, and it's showing order one oh one three times. In our app, each status change is a new row: placed, picked up, delivered.` },
    { en: `The obvious fix is to {0,1}group by order. That gives one row per order, but it {2}squashes the details. You get the latest time and lose the status that goes with it, unless you write another join.` },
    { en: `A window keeps every row and still looks at its neighbours. Partition by order {1,2}groups each order's events, order by time puts the newest first, and {3,4}row number counts one, two, three.` },
    { en: `Keep only the rows numbered one, and the screen {0}shows each order once with its real status. One oh one is {3}delivered, and one oh two is cancelled. We run this same pattern every week to remove duplicates.` },
    { en: `Lag reads the previous row in the same window. Subtract the times and you get each gap, {4}nineteen minutes until the restaurant handed it over and nineteen more on the road. Operations uses this to spot slow restaurants.` },
    { en: `Two more come up all the time. A sum over the days gives a running total, like revenue so far this month. And {3}rank, split by city, lists the top three restaurants in every city in one query.` },
    { en: `Running totals hide a trap. With order by and no frame, the default is range, so the two rows on the twenty first {3}both show one eighty. An explicit rows frame makes them climb, one fifty then one eighty.` },
    { en: `Whenever we need something from related rows and want to keep every row, we reach for a window. And we always add a tie breaker to its order by, so the same query picks the same row every run.` }
  ],
  'lake-warehouse': [
    { en: `Finance runs on the warehouse, Snowflake or BigQuery. The tables are clean, SQL comes back fast, and access control is built in. It's also the {2}most expensive place we keep data, and it's built for tables.` },
    { en: `Then the machine learning team asks for {0,1}food photos, review text and terabytes of GPS and app logs every day, all of it raw. Loading that into a warehouse would be slow and expensive, and photos aren't tables anyway.` },
    { en: `Raw data {1,2}goes to a lake instead, plain files in cloud object storage. It's {3,4}cheap, it takes any format at any size, and almost any tool can read it. Everything usually lands here first.` },
    { en: `But a lake is only a folder. A job that dies halfway leaves {3}half written files for someone else to read. Updates are hard and nothing checks the shape. A year on, nobody knows which {1,2}files are right.` },
    { en: `A table format on the same cheap files turns the lake into a lakehouse. Iceberg or Delta Lake {2}commits each write atomically, so readers see all of it or none. Updates, deletes and old versions {3,4}come with it.` },
    { en: `The format is open, so {1}Spark can write while Trino and DuckDB read, and even Snowflake and BigQuery can {2}read the same Iceberg tables. We keep one copy of the data, and no single vendor owns it.` },
    { en: `Most setups we build use both. Raw and big data sits in a lakehouse, and the clean gold tables are served from a warehouse for BI. A small team with mostly tables can start with a warehouse alone.` },
    { en: `We pick by the data in front of us, and wherever we keep files in a lake, we put a table format like Iceberg on top from day one.` }
  ],
  'distributed-processing': [
    { en: `Yesterday's GPS logs came to one terabyte, and operations wants kilometers driven per city by the morning meeting. On one machine that job takes about {1}five hours. We split it across many machines running at once.` },
    { en: `In Spark, your code runs on the {0}driver, and the driver doesn't process the data itself. It turns the code into a plan of {2}eight thousand tasks, then hands them to {1}executors, the machines that do the work.` },
    { en: `The data is split into partitions, roughly one per chunk of file. Each executor {2,3,4}reads its own partitions in parallel. More partitions and more cores means more work happening at the same moment.` },
    { en: `Some steps only need the row in front of them, like dropping bad GPS points. Each executor {1,2,3}does that alone, without talking to the others. These narrow steps are fast, and they {4}need no network.` },
    { en: `But a city total needs Riyadh's numbers from every executor. Spark adds up what each executor holds, then {1,2,3,4,5,6}sends those partial totals across the network. That move is the shuffle, and it's usually the most expensive step.` },
    { en: `Each reducer adds up the totals for its cities, and the results are tiny, so they're {1,2,3}written fast. With fifty executors, the five hour job finishes in about {5}six minutes, before the morning meeting.` },
    { en: `Trips also need city names from a five megabyte table. Rather than shuffle the terabyte, Spark {2,3,4}copies the small table to every executor, and each {5,6,7}joins locally. Under ten megabytes, it does this by default.` },
    { en: `Riyadh has far more trips than any other city. Join every trip to a big table by city, and {1,2,3}one task gets most of the rows. That imbalance is skew, and the job stretches to {6}twenty five minutes.` },
    { en: `We hunt for the steps that move data across the network and shrink what they move. When one task drags behind the rest, we salt the hot key or let adaptive execution split it.` }
  ]
});
