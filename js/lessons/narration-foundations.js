/* Module 01 narration, rewritten per docs/narration-style.md.
   Replaces each step's `say` text (index-aligned with the lesson's steps). */
(function () {
  const N = {
    'de-lifecycle': [
      { en: `Open a food delivery app in Riyadh and order dinner. In those few seconds you created three kinds of data: a row in the orders database, GPS pings from the driver's phone every few seconds, and a payment record. None of it is ready for analysis yet. Getting it there reliably, every single day, is what a data engineer does.` },
      { en: `It starts at the source systems, and the first thing to accept is that you don't own them. The app team owns the orders database, and they can rename a column tomorrow without telling you. So before you pull anything, find out who owns the source, how often it changes, and who to call when it breaks.` },
      { en: `Next, you move the data out, and each source gets the method that fits it. Database changes are read with change data capture, GPS pings stream into Kafka as they happen, and the payment provider's API gets pulled once an hour. What decides this is one question: how fresh does the business actually need it?` },
      { en: `Everything lands first in the lake, exactly as it arrived. Look at this event: the amount came in as text, and the city has a space at the end. You don't fix it here. Raw data stays untouched, because when you find a bug next month, this copy is how you rebuild the right numbers.` },
      { en: `Transformation is where raw data becomes useful. You fix the types, drop duplicates, and join each order to its payment. You also write the business rules in code. Here, an order only counts as completed if it was delivered and the payment went through. Get that definition wrong, and every report built on it inherits the mistake.` },
      { en: `Serving is where people finally see your work. Operations watches orders by city on a dashboard, the data science team trains the delivery time model on real trips, and customers who stopped ordering are pushed back into the CRM so marketing can send them an offer. Same data, very different users.` },
      { en: `Now a normal Tuesday. The payments team renames amount to total amount and ships it. Your transformation fails, and the dashboard quietly keeps showing yesterday's numbers. Nobody sees an error. This is why you add checks that notice when data stops arriving or stops making sense, before your manager notices it for you.` },
      { en: `Some work sits underneath every stage. Customers' phone numbers are hidden from people who don't need them. An orchestrator runs the steps in the right order and retries the ones that fail. And a catalog with lineage lets anyone trace a number on a dashboard back to the table it came from.` },
      { en: `Keep the whole path in your head: source, ingestion, storage, transformation, serving. When you design something new, start from the end. Ask what decision the business needs to make, then work backwards to the data that supports it.` }
    ],
    'oltp-olap': [
      { en: `Every company asks its databases to do two very different jobs. One is taking orders right now, while customers wait. The other is answering questions about the business, like how did last month go. These two jobs pull a database in opposite directions.` },
      { en: `At dinner time, about three thousand people check out every minute. Each checkout touches one or two rows: insert this order, update that status. It has to finish in a few milliseconds, and it can never be lost. That's OLTP, online transaction processing, and Postgres is built exactly for it.` },
      { en: `Postgres keeps each order's columns together on disk, so reading or writing one whole order is a single quick lookup. Transactions make sure the order and its payment are saved together or not at all. And the tables are normalized, so every fact is stored in one place and can't contradict itself.` },
      { en: `Now finance asks how much revenue you made each month for the last three years. That's about fifty million orders, but the question only needs two columns: the date and the amount.` },
      { en: `Run that on the production database and you'll feel it. A row store has to read every column of every row just to use two of them. The scan competes with live checkouts, and at dinner time the app slows down for everyone. This is the classic reason teams separate the two workloads.` },
      { en: `So you copy the new rows out every fifteen minutes into a warehouse built for analysis, like Snowflake, BigQuery or ClickHouse. That side is called OLAP, online analytical processing. The app database goes back to doing one job: serving customers.` },
      { en: `The warehouse stores data by column, compresses it, and scans in parallel across many machines. It reads only the date and amount, so three years of revenue comes back in about a second, and production never felt a thing.` },
      { en: `There's a third shape you'll meet often: time series. Those GPS pings only ever get added, each with a timestamp, and nearly every question is about a time window, like the last ten minutes. Engines like ClickHouse or TimescaleDB organize data by time for exactly that reason.` },
      { en: `So before you pick a database, look at the work. Lots of small writes, use a row store. A few huge reads, use a column store. Data that only grows over time, use a time series design. And never run heavy analytics on the database that's taking orders.` }
    ],
    'row-vs-column': [
      { en: `Here's the same orders table stored two ways. On the left, a row store keeps each complete order together on a page. On the right, a column store keeps all the values of one column together, in their own file. Same data, very different behavior.` },
      { en: `The query asks for total order value in Riyadh. Out of five columns, it needs two: city and amount. The notes column, with things like no onions and ring the bell, is the biggest one, and it's useless for this question.` },
      { en: `A row store can't read half a row. To get city and amount, it loads every page, names and long notes included, and throws most of it away. On a real table with forty columns, almost everything it reads is wasted work.` },
      { en: `The column store opens just the city file and the amount file. Names and notes are never touched. On wide tables, that alone cuts the data read by ninety percent or more, which is why analytics engines are columnar.` },
      { en: `Values in the same column look alike, so they compress really well. The city column stores Riyadh once as the number zero, then just a list of small numbers. If the data is sorted, the engine can even write Riyadh three times as one entry instead of three copies.` },
      { en: `Column files also keep the smallest and largest value for each block. Ask for orders above a thousand riyals, and a block whose largest value is three hundred gets skipped without being read. In Parquet these blocks are called row groups.` },
      { en: `The price is writes. Changing one order's status in a column store means touching every column file, so these engines batch writes or rewrite whole files. That's why the app stays on a row store and the warehouse is columnar.` },
      { en: `Use rows for transactions and columns for analytics. When you save files in a lake, save Parquet, not CSV or JSON. And on big tables, don't write select star. Name the columns you actually need.` }
    ],
    'normalization': [
      { en: `A lot of systems start like this: one big table with everything in it. Every order repeats the customer's name and phone number, and the items are squeezed into one cell as a list. It feels convenient. Watch what happens when something changes.` },
      { en: `Sara changes her phone number. It's stored on three orders, so three rows need updating, and one gets missed. Tonight a driver calls her old number, nobody picks up, and the food goes cold. That's an update anomaly, and it happens in real apps.` },
      { en: `There are two more problems. You can't save a new customer until they order something, because every row is an order. And if Omar's only order gets deleted, his phone number disappears with it. Those are the insert and delete anomalies.` },
      { en: `First normal form says one value per cell. Two shawarma and one pepsi in a single cell breaks it, and you can't even count how many pepsis you sold. So the items move into their own table, one row per item.` },
      { en: `Second normal form is about tables whose key is made of two columns. In order items, the key is the order plus the item. An item's name and menu price depend only on the item, not on the order, so they belong in a menu table.` },
      { en: `Third normal form says a regular column shouldn't depend on another regular column. The phone number describes the customer, not the order. So customer details move to a customers table, and each order just keeps the customer's ID.` },
      { en: `Sara changes her number again. This time it's one row in the customers table. Every order points to her by ID, so the driver app sees the right number immediately. The data can't contradict itself anymore.` },
      { en: `The cost is joins. To show one order with the customer's phone and the item names, you now join three or four tables. That's fine for an app reading a few rows, but expensive when analytics scans millions. That's why warehouses denormalize again, on purpose.` },
      { en: `Normalize where you write, so every fact lives in exactly one place. Denormalize where you read, and build those wide tables from the clean normalized source. People remember it like this: the key, the whole key, and nothing but the key.` }
    ],
    'indexes': [
      { en: `A customer calls support asking where order eight eight two three one is. The agent's screen runs a query for one row, in a table of fifty million orders. How the database finds that row decides whether the answer takes milliseconds or seconds.` },
      { en: `Without an index, the database has one option: read the whole table and check every row. That takes around twelve seconds. Now picture a hundred agents doing this at the same time, and you can see why support screens freeze.` },
      { en: `An index works like the index at the back of a book. A B-tree keeps the order IDs sorted in a tree. The root tells you which branch holds your range, the branch narrows it down, and the leaf has the exact ID with a pointer to where the row lives.` },
      { en: `Now the same query walks down the tree: root, branch, leaf, then one jump to the row. About four reads instead of fifty million, so the answer comes back in two milliseconds. And it stays that fast even when the table grows ten times bigger.` },
      { en: `The most common screen in the app shows a customer's last ten orders. An index on customer ID, then created at, is perfect for it: jump to the customer, read the newest ten. The same index can't help a search by date alone, because it's sorted by customer first. Order the columns the way you filter.` },
      { en: `Indexes aren't free. Every new order also has to be written into every index on the table. With eight indexes, each checkout does nine writes, and the indexes can end up bigger than the table. Add an index for a real, frequent query, not just in case.` },
      { en: `Three habits quietly stop the database from using your index. Wrapping the column in a function, like lower of email. Starting a search with a wildcard, like a phone number ending in five five. And filtering on a column like status, where most rows match anyway. When in doubt, run explain and look.` },
      { en: `Index the columns you filter and join on most. In a combined index, put the exact-match columns first and the range or sort column last. Keep the number of indexes small, and check the query plan before and after you add one.` }
    ],
    'transactions-acid': [
      { en: `Sara sends Omar two hundred riyals from her wallet. For the database, that's two separate writes: take two hundred from Sara, add two hundred to Omar. The interesting part is what happens if something breaks between them.` },
      { en: `The first write goes through, and Sara now has three hundred. Then the server crashes before Omar gets anything. Without a transaction, two hundred riyals just vanished. Sara is angry, Omar is waiting, and finance can't make the numbers add up.` },
      { en: `A transaction wraps both writes between begin and commit. If anything fails before the commit, the database rolls everything back, and Sara still has five hundred. Money is never half moved. That's atomicity: all of it, or none of it.` },
      { en: `When both updates succeed and you commit, the change becomes visible all at once. Sara has three hundred, Omar has three hundred, and the total money in the system is still six hundred, exactly what it was before.` },
      { en: `The database also enforces your rules. A check says no balance can go below zero. If Sara tries to send six hundred, the database refuses, and the whole transfer rolls back. That's consistency: every transaction leaves the data valid.` },
      { en: `Now a bug you'll actually see. Sara taps send on two phones at the same moment, two hundred each, with only three hundred in her wallet. Both read three hundred, both think it's enough, and her balance ends at minus one hundred. Locking the row with select for update makes the second transfer wait and see the real balance. That's isolation.` },
      { en: `Once the app says transfer complete, it has to stay complete, even if the power goes out a second later. The database writes the change to its write-ahead log on disk before it confirms, and replays that log after a restart. That's durability.` },
      { en: `This matters for your pipelines too. When you reload a table, put the delete and the insert in one transaction, so a dashboard never shows half a day. And that write-ahead log you just saw is exactly what CDC tools read to copy changes into your platform.` },
      { en: `Atomic means all or nothing. Consistent means your rules always hold. Isolated means two people at once can't corrupt the data. Durable means committed stays committed. Group related writes in one transaction, and lock the row whenever you read something and then update it.` }
    ],
    'sql-joins': [
      { en: `Marketing wants to know how much each customer has spent. Customers are in one table, orders in another, linked by customer ID. Sara has two orders, Omar has one, and Lina signed up last week but hasn't ordered yet.` },
      { en: `An inner join keeps only rows that match on both sides. Every order finds its customer, so you get three rows. But look, Lina is gone. If marketing wanted customers who never ordered, an inner join just hid them without a word.` },
      { en: `A left join keeps every row from the left table, the customers, even when there's no match. Lina comes back, with empty order columns. Now finding customers who never ordered is easy: look for the rows where the order ID is empty.` },
      { en: `Then finance asks for the payment method too, so someone joins the payments table. But order one oh one was paid in two parts: half by card and half with wallet credit. That's two payment rows for a single order.` },
      { en: `Watch what happens. Order one oh one matches two payment rows, so it appears twice, and its seventy four riyals get counted twice. Revenue now says three hundred eighteen instead of two hundred forty four. No error, no warning, just a wrong number on the CEO's dashboard. This is the most common SQL bug in analytics.` },
      { en: `The fix is to know what one row means in every table before you join. Payments can have several rows per order, so group it down to one row per order first, then join. Each order appears once again, and revenue is back to two hundred forty four.` },
      { en: `Make this a habit. After every join, check the row count against what you expect. If you start with three orders and only add details to them, you should still have three rows. A uniqueness test on order ID will catch the next mistake loudly.` },
      { en: `An inner join keeps matches only, and a left join keeps every row on the left. Before any join, know how many rows each key has on each side. Aggregate the many side first, and check your row counts after every join.` }
    ],
    'window-functions': [
      { en: `In the delivery app, every status change is a new row: placed, picked up, delivered. Order one oh one has three of them. The question everyone asks is simple: what's the latest status of each order? Window functions are built for questions like this.` },
      { en: `Grouping by order gives you one row per order, but it squashes everything together. You can get the latest time, but not the status that goes with it, unless you write another join. The details of the row are lost.` },
      { en: `A window function looks at a group of related rows but keeps every row. Partition by order puts each order's events together, and order by time, newest first, sorts them. Then row number counts one, two, three inside each order.` },
      { en: `Now keep only the rows numbered one. You get one row per order with its real latest status: one oh one delivered, one oh two cancelled. You'll use this exact pattern to remove duplicates and to build current state from change events.` },
      { en: `LAG looks at the previous row in the same window. Subtract the previous time from the current one, and you see how long each step took: nineteen minutes until the restaurant handed it over, then nineteen more on the road. Operations uses this every day to spot slow restaurants.` },
      { en: `Two more you'll use constantly. A sum over the days gives a running total, like revenue so far this month. And rank, split by city and ordered by number of orders, gives you the top three restaurants in every city in one query.` },
      { en: `Whenever you need something from related rows but want to keep every row, reach for a window. Partition by defines the group, order by defines the sequence. Row number for the latest row or for duplicates, LAG for time between events, a running sum for totals, and rank for top N.` }
    ],
    'lake-warehouse': [
      { en: `A warehouse like Snowflake or BigQuery holds clean, modeled tables and answers SQL fast. It's managed for you, with transactions and access control built in, which is why finance and BI teams love it. The trade-off is cost, and it's built for tables, not for photos or raw logs.` },
      { en: `But the delivery app also has food photos, review text, and terabytes of GPS and app logs every day. The machine learning team wants all of it, raw, to train models. Loading that into a warehouse would be expensive and awkward.` },
      { en: `A data lake is simply files in cloud storage, like S3 or Azure Data Lake. It's very cheap, it holds any format at any size, and almost any tool can read it. Raw data usually lands here first.` },
      { en: `The catch is that a lake is just a folder of files. If a job dies halfway, it leaves half-written files that someone else reads. There's no easy way to update or delete a row, and nothing checks the structure of the data. A year later, nobody knows which files are correct. People call that a data swamp.` },
      { en: `A lakehouse fixes this by adding an open table format, Apache Iceberg or Delta Lake, on top of the same cheap files. You get transactions, updates and deletes, schema changes, and the ability to query older versions. Warehouse reliability, at lake prices.` },
      { en: `Because the format is open, Spark can write the tables while Trino and DuckDB query them, and even Snowflake and BigQuery can read the same Iceberg tables directly. One copy of the data, and you're not locked into one vendor.` },
      { en: `In real companies it's rarely one or the other. A common setup keeps raw and big data in a lakehouse on cloud storage, and serves the clean gold tables from a warehouse for BI. A small team whose data is mostly tables can start with just a warehouse.` },
      { en: `A warehouse gives you structured data and fast SQL, managed, at a higher price. A lake holds anything cheaply, with no guarantees. A lakehouse is lake files plus a table format, so you get reliability without lock-in. Whatever you do, don't build a lake without a table format.` }
    ],
    'distributed-processing': [
      { en: `Yesterday's GPS logs come to one terabyte, and operations wants total kilometers driven in each city. One laptop would spend hours just reading the files. Distributed processing splits that work across many machines running at the same time.` },
      { en: `In Spark, your code runs on the driver, and the driver doesn't process data itself. It turns your code into a plan made of stages and tasks, then hands the tasks to executors, which are the worker machines.` },
      { en: `The data is split into partitions, roughly one per chunk of a file, and each executor reads its own partitions in parallel. Partitions are the unit of parallel work. More partitions and more cores means more work happening at once.` },
      { en: `Some steps only need the row in front of them, like dropping bad GPS points or measuring the distance between two pings. Each executor does that on its own, without talking to the others. These are called narrow steps, and they're fast.` },
      { en: `Grouping by city is different. Riyadh rows are spread across every executor, so the results have to meet on one machine. Spark first adds up what each executor has, then sends those partial totals over the network by city, from every executor to every reducer. That's the shuffle, and it's the most expensive part of almost any distributed job.` },
      { en: `Each reducer now has all the rows for its cities and adds them up. The results are tiny, so they're written out quickly. With fifty executors, a job that would take five hours on one machine finishes in about six minutes.` },
      { en: `Here's a problem you'll hit sooner or later. Riyadh has far more trips than any other city. A plain sum copes, but when every Riyadh row has to travel, like joining trips to another big table by city, one task gets most of the data. Everyone else finishes in a minute and waits on it. That's data skew. Spark's adaptive execution can split the big partition for a join, or you can salt the hot key.` },
      { en: `Spark splits data into partitions and works on them in parallel. Steps that look at one row are cheap. Grouping and joining move data across the network, so filter early, keep only the columns you need, and broadcast small tables instead of shuffling big ones. And keep an eye out for skew.` }
    ]
  };

  (window.DE_LESSONS || []).forEach(l => {
    const lines = N[l.id];
    if (!lines) return;
    if (lines.length !== l.steps.length) { console.warn(`narration-foundations: ${l.id} has ${l.steps.length} steps but ${lines.length} narration lines`); return; }
    l.steps.forEach((s, i) => {
      const old = s.say || {};
      s.say = { en: lines[i].en || old.en };
    });
  });
})();
