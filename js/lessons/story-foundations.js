/* Module 01 narration, v3 storytelling style (docs/narration-style.md). English only.
   Loaded last, so it overrides every earlier narration file for these lessons. */
DE_NARRATE({
  'de-lifecycle': [
    { en: `Noura orders a shawarma in Riyadh. That one order leaves {1}a row in a database, {2}a trail of GPS points from the driver, and {3}a payment. Tomorrow's question is simple: how many {4}drivers do we need?` },
    { en: `The data starts in systems {1}other teams own. The app team can {2}rename a column tonight, and nobody has to tell us. Before we read anything, we find out {3}who owns it and what they plan to change.` },
    { en: `Next we copy the data out, and each source moves its own way. The database sends {1}each change as it happens. GPS points {2}stream in all day. Payments we {3}fetch once an hour. How {4}fresh the business needs it decides.` },
    { en: `It all lands in a {1}data lake, exactly as it came. In Noura's order, the {2}amount is text and the {3}city ends with a space. We leave it. If our code has a bug, we {4}start again from this copy.` },
    { en: `Cleaning is its own step. We {1}turn text into numbers, {2}drop copies, and {3}match each order to its payment. We also write down one rule: an order {4}counts only if it was delivered and paid. Every report uses that rule.` },
    { en: `Then people use it. Riyadh had about {1}sixty one thousand orders, and operations {2}plans the drivers from that. A model {3}learns delivery times from the same table, and marketing gets a {4}list of customers who stopped ordering.` },
    { en: `One Tuesday, the payments team {1}renames amount to total amount. Our job {2}fails that night. The dashboard still opens, but it {3}shows yesterday's numbers, and {4}nobody knows. A loud failure is annoying. A quiet one is dangerous.` },
    { en: `A simple check would have caught it: {1}warn us when new data doesn't arrive. Work like that runs {2}under every stage, and so do security, architecture and {3}running jobs in the right order. People call these the {4}undercurrents.` },
    { en: `When we build something new, we start at the {1}end. Which decision will this help? Then we walk {2}back to the data it needs. Teams that start from the {3}sources often spend weeks on tables nobody opens.` }
  ],
  'oltp-olap': [
    { en: `It's dinner time. {1}Three thousand people check out every minute, and each one waits for the same {2}database to say yes. Then finance {3}asks it a big question about money. Can one database do both jobs well?` },
    { en: `Look at one checkout. It {1}adds one row, and it's done in about {2}three milliseconds. The work is small and fast, and it must never get lost. That's called {3}OLTP, online transaction processing.` },
    { en: `How is it that fast? Postgres keeps a whole order {1}together on disk. To {2}read or change one order, it goes to one place. And the order and its payment are {3}saved together, or not at all.` },
    { en: `Finance asks: how much did we earn {1}each month, for three years? That's {2}fifty million orders. But from each order, the question needs only {3}two things: the date and the amount.` },
    { en: `Ask Postgres, and it {1}reads all fifty million orders, every column, to use two. That takes {2}ninety five seconds. Meanwhile, checkouts {3}wait in line behind it. One report slows down dinner for the whole city.` },
    { en: `The fix is a second database. Every {1}fifteen minutes we {2}copy the new orders into a {3}warehouse, like Snowflake or BigQuery. Big questions go there. That kind of work is called {4}OLAP, online analytical processing.` },
    { en: `The warehouse keeps each {1}column on its own. For this question it {2}opens the date and the amount, skips the rest, and shares the work between many machines. Same answer, in about {3}one second. Checkout {4}never feels it.` },
    { en: `Could checkout use the warehouse too? Saving {1}one order there takes about {2}half a second, and three thousand a minute would {3}pile up. A warehouse likes {4}big loads, many rows at a time.` },
    { en: `GPS points from drivers are different again. They only ever get {1}added, and we mostly ask about the {2}last ten minutes. A time series database {3}cuts the table by time, and opens only the newest piece.` },
    { en: `When we choose a database, we ask what the work looks like. {1}Many tiny writes, or a {2}few huge reads? And we never run {3}big reports on the database that takes the orders.` }
  ],
  'row-vs-column': [
    { en: `Two teams use one orders table. The app {1}saves an order, and that's instant. Finance {2}adds up Riyadh's sales, and waits {3}thirty eight seconds. Same table, same machine. The difference is how it's {4}laid out on disk.` },
    { en: `Here are five orders. A row store {1}writes one whole order, then the next one. A column store {2}writes all the ids together, then all the names, then all the cities. Same data, two different shapes.` },
    { en: `To add up Riyadh's sales, finance needs {1}two columns, city and amount. It doesn't need the names, and it doesn't need the {2}notes. Remember the notes. People write whatever they want there, and it's the {3}biggest column.` },
    { en: `In a row store, those two values sit {1}inside every order. To get them, the database has to bring in {2}everything around them, notes included. It reads {3}all of it, and that's where the {4}thirty eight seconds go.` },
    { en: `The column store {1}opens city, {2}opens amount, and leaves the other files {3}closed. It reads about {4}six percent of the data, and finishes in {5}under a second. Databases built for analysis store columns for this reason.` },
    { en: `Columns also pack well, because their values look alike. Instead of writing {1}Riyadh again and again, we write it {2}once and call it zero. After that, each city is {3}just a small number. Files often end up {4}several times smaller.` },
    { en: `Parquet is the usual file for this. It cuts the rows into big {1}groups. Inside a group, each {2}column sits on its own. At the end comes the {3}footer, which says where everything is. Readers {4}open the footer first.` },
    { en: `The footer also notes the {1}smallest and largest amount in each group. Finance wants orders {2}above one thousand. Group one {3}stops at three hundred, and group two at six hundred. We {4}skip both without opening them.` },
    { en: `Are columns always better? Save {1}one new order and see. The row store {2}writes in one place. The column store has to {3}touch five files. That's why we load it in {4}big batches, not one order at a time.` },
    { en: `Real companies keep both. The {1}app reads and writes single orders in a row store, like Postgres. A pipeline {2}copies the data into a {3}column store, like BigQuery or Snowflake, and finance reads millions of rows there.` },
    { en: `For every new table, we ask {1}who reads it. One order at a time? {2}Rows. A few columns of everything? {3}Columns, sorted by what we filter on most. And we never {4}select star there, because it opens every file.` }
  ],
  'normalization': [
    { en: `This table feels easy: one row per order, with everything in it. But look at Sara's {1}phone number. She ordered three times, and it's written {2}three times. And {3}two items share one box. Tonight, that costs her dinner.` },
    { en: `Sara gets a new number. The app {1}updates two of her rows and {2}misses the third. The driver {3}calls the old number, nobody answers, and the food goes cold. We call that an {4}update anomaly.` },
    { en: `It gets worse. Huda signs up but hasn't ordered yet, and there's {1}nowhere to put her. Then we {2}delete Omar's only order, and his {3}phone number goes with it. We lost a customer by deleting a meal.` },
    { en: `We fix it one rule at a time. First, {1}one value in each box. Two shawarmas and a Pepsi in one box can't be counted. The items {2}move to their own table, one row each. That's {3}first normal form.` },
    { en: `Each item row is found by {1}two things together, the order and the item. But the {2}price depends only on the item. It {3}moves to a menu table, where shawarma costs eighteen, once. That's {4}second normal form.` },
    { en: `Sara's phone sits on every order, but it {1}belongs to Sara, not to the order. Customers {2}get their own table, and each order just {3}points to C one. Her phone is written {4}once. That's third normal form.` },
    { en: `One rare trap is left. Each dispatcher runs one zone, so {1}Khalid always means North, and we {2}repeat it on every row. If a column {3}decides another, it must be a key. Dispatchers {4}get their own table. That's Boyce Codd.` },
    { en: `Sara changes her number again. This time we update {1}one row. Every order {2}points to that row, so the driver {3}sees the new number right away. Dinner arrives hot.` },
    { en: `It isn't free. To {1}show one order, the database {2}joins four tables. For one order, that's nothing. For a report over {3}millions of orders, it's slow. Warehouses often {4}put some of it back together on purpose.` },
    { en: `Where the app writes, we {1}normalize, and each fact lives in one place. Where analysts read, we {2}build wide tables from that clean copy. And when a fact changes, we {3}change it in the clean one.` }
  ],
  'indexes': [
    { en: `A customer calls support about order {1}eight eight two three one. The agent types the number. Somewhere in {2}fifty million rows, one row matches, and the customer {3}waits on the line.` },
    { en: `With no help, the database can only {1}read every row and check it. That takes about {2}twelve seconds. Now put a {3}hundred agents on it at the same time, and every screen freezes.` },
    { en: `An index is a second, {1}sorted copy of the order numbers. It's shaped like a {2}tree. The top says which way to go, and the {3}bottom holds the {4}address of the row, like the index in a book.` },
    { en: `Watch it find our order. Start at the {1}top, take the {2}branch that fits, land on the {3}leaf, and {4}jump to the row. That's four reads instead of fifty million, and it takes about {5}two milliseconds.` },
    { en: `Support's busiest screen shows one customer's latest orders. This index sorts by {1}customer first, then by {2}time, and those orders sit {3}side by side. Ask for a date alone, and they're {4}scattered all over the index.` },
    { en: `Some databases go further. In MySQL, the {1}whole row lives in the leaf. The table itself {2}is the tree. That's a {3}clustered index, and you only get {4}one, because rows can be sorted only one way.` },
    { en: `Search by {1}phone, and you need a {2}second index, which only points to the row. MySQL points to the {3}order number, then walks the main tree: about seven reads. Postgres points to the {4}exact place: about four.` },
    { en: `The support screen shows {1}time, status and amount. Put all three {2}in the index, and the whole answer is right there in the leaf. The table is {3}never opened. That's a {4}covering index.` },
    { en: `Three searches can't use a normal index well. {1}Changing the column, like lower of email. {2}Starting with a wildcard. And asking for {3}what most rows have, like delivered. For that one, reading the whole table is cheaper.` },
    { en: `Two of those have a fix. If you always search lower of email, {1}index exactly that. And if you only look for {2}pending orders, index only those: {3}forty thousand entries instead of fifty million.` },
    { en: `Indexes aren't free. Every new order is also {1}written into each index. With {2}eight indexes, one checkout becomes {3}nine writes. We add an index when a {4}real query needs it, not just in case.` },
    { en: `When a query is slow, we ask the database for its {1}plan first. Then we {2}index the columns it filters on. And we {3}look at the plan again, to check the index is really used.` }
  ],
  'transactions-acid': [
    { en: `Sara sends Omar {1}two hundred riyals. For her, it's one tap. For the database, it's two writes: {2}take it from Sara, then {3}give it to Omar. What happens if something {4}breaks in between?` },
    { en: `The first write goes through, and Sara {1}drops to three hundred. Then the server {2}crashes. Omar still has {3}one hundred. Two hundred riyals have {4}disappeared, and nobody stole them.` },
    { en: `We wrap both writes in a {1}transaction. The database promises to do both, or neither. When it crashes in the middle, the first write is {2}undone, and Sara has {3}five hundred again. That promise is called {4}atomicity.` },
    { en: `When both writes work, we say {1}commit. Both changes appear {2}at the same moment: Sara has three hundred, and Omar has three hundred. Add them up and it's still {3}six hundred, the same as before.` },
    { en: `We can give the database rules. Here's one: a wallet {1}never goes below zero. Sara tries to {2}send six hundred, and the database {3}says no. Nothing changes. Keeping the rules true is called {4}consistency.` },
    { en: `Sara taps send on {1}two phones at once. Both read {2}three hundred, and both think it's fine. Both write {3}one hundred, and one payment was free. Isolation fixes it: the second one {4}waits its turn.` },
    { en: `When the app says done, it stays done, even if the {1}power goes out a second later. The database first {2}writes the change to a log on disk. After a restart, it {3}reads the log and catches up. That's {4}durability.` },
    { en: `Our pipelines use the same promises. To {1}reload a table, we delete and insert in {2}one transaction, and a dashboard {3}never sees it half empty. And tools that copy changes {4}read that same log.` },
    { en: `If two writes belong together, we put them in {1}one transaction. And if our code reads a number and then changes it, we {2}lock the row first.` }
  ],
  'sql-joins': [
    { en: `Marketing asks how much each customer has spent. The names are in {1}one table, the orders are in {2}another, and the {3}customer number connects them. Notice {4}Lina. She signed up last week and hasn't ordered yet.` },
    { en: `An inner join keeps a row only when {1}both sides match. Sara matches twice, and Omar {2}once. That's {3}three rows. But {4}Lina matches nothing. She's gone, and nothing tells you.` },
    { en: `A left join keeps {1}everyone on the left. Lina {2}comes back, with her order left {3}empty. And that empty box is useful. Filter on it, and you get everyone who {4}never ordered.` },
    { en: `Now show everyone, but only orders above {1}sixty riyals. Put the filter in {2}WHERE, and Lina's empty order fails the test, so she {3}vanishes. Put it in {4}ON, and she stays.` },
    { en: `There are two ways to ask who never ordered. {1}Not exists gives us Lina. {2}Not in looks the same, until {3}one order has no customer number. Then it returns {4}nobody at all. We use not exists.` },
    { en: `Then finance wants the payment method, and someone {1}joins a third table. Order one oh one was {2}paid in two parts: half by card, half from the wallet. It's one order with {3}two payment rows. Remember that.` },
    { en: `The join {1}repeats order one oh one, once for each payment. Its {2}seventy four riyals now count twice. Revenue goes from {3}two hundred forty four to {4}three hundred eighteen. There's no error, just a wrong number.` },
    { en: `The fix is to squeeze payments into {1}one row per order before the join. Each order matches {2}once, and revenue is {3}two hundred forty four again. Always ask what one row means in each table.` },
    { en: `The next person won't know this story, and we leave them a test. {1}Three orders go in, {2}three rows must come out. If an order ever {3}appears twice, the test fails, and we hear about it first.` },
    { en: `Before we write a join, we ask how many rows each key has {1}on each side. If one side has many, we {2}shrink it to one row per key, and only then {3}join.` }
  ],
  'window-functions': [
    { en: `Operations wants one line per order, with its latest status. But the app {1}adds a row at every change. Order one oh one is here {2}three times: placed, picked up, delivered. We only want the {3}last one.` },
    { en: `First idea: {1}group by order and take the latest time. We get one row, and the {2}time is right. But the {3}status is gone. Group by squeezes three rows into one, and it can't keep the rest.` },
    { en: `A window function doesn't squeeze anything. It {1}puts each order's rows together, {2}sorts them, newest first, and {3}numbers them: one, two, three. Every row is still there, and each one knows its place.` },
    { en: `Then we {1}keep only the rows numbered one. Order one oh one is {2}delivered, and one oh two is {3}cancelled. The same trick removes duplicates, and you'll use it all the time.` },
    { en: `Lag looks at the {1}row before. The restaurant took {2}nineteen minutes to hand the order over. The road took {3}nineteen more. Now operations can see where the time goes, and which restaurants are slow.` },
    { en: `Two more you'll use a lot. {1}Sum, day after day, gives a running total: how much so far. And {2}rank gives a top three {3}inside each city, all in one query.` },
    { en: `Running totals have one trap. Two payments share the {1}twenty first, and both rows {2}show one hundred eighty, because ties are added together. Ask for {3}rows, and it climbs one at a time: {4}one fifty, then one eighty.` },
    { en: `When we need something from nearby rows but want to {1}keep every row, we use a window. And we always add a {2}tie breaker, to get the same answer tomorrow.` }
  ],
  'lake-warehouse': [
    { en: `Finance keeps its numbers in a {1}warehouse. The tables are {2}clean, the answers come {3}fast, and you control who sees what. But it's the {4}most expensive place we store data, and it's built for tables.` },
    { en: `Then the machine learning team asks for {1}food photos, {2}reviews, and {3}terabytes of GPS logs every day. A photo isn't a row. And loading all those logs here would be {4}slow and expensive.` },
    { en: `A data lake is just {1}files in cheap cloud storage. It takes {2}anything, at any size, and almost any tool can {3}read it. New data usually {4}lands here first.` },
    { en: `But it's only a folder, and nobody is watching it. A job {1}dies halfway and leaves half a file. Someone {2}reads it anyway. A year later there are {3}three copies of orders, and nobody knows {4}which one is right.` },
    { en: `What's missing is a list of which files {1}count. {2}Iceberg and Delta Lake add that list. A new file joins it only when the write is {3}finished, and nobody ever sees half. A lake with that list is a {4}lakehouse.` },
    { en: `The list is open, and {1}many tools can share it. Spark {2}writes the table. {3}Trino and DuckDB read it, and Snowflake and BigQuery can read Iceberg too. We keep {4}one copy, and no single company holds it.` },
    { en: `Many teams use both. Raw and huge data stays in the {1}lakehouse, and the {2}clean tables people look at go to a {3}warehouse. A {4}small team that only has tables can start with just a warehouse.` },
    { en: `We look at the data first. {1}Only tables? A warehouse is enough. {2}Photos, logs or huge files? A lake. And when we build a lake, we put a {3}table format like Iceberg on it from day one.` }
  ],
  'distributed-processing': [
    { en: `Yesterday the drivers' phones sent {1}one terabyte of GPS points. Operations wants the {2}kilometers per city by morning. {3}One machine needs about five hours. We need {4}many machines, each with a small piece.` },
    { en: `In Spark, one machine is the {1}driver. It doesn't work on the data itself. It {2}cuts the job into eight thousand small tasks and {3}hands them out. The machines that do the work are called {4}executors.` },
    { en: `The data is cut into {1}pieces, called partitions. Each executor {2}takes a few and works on them, {3}all at the same time. When one piece is done, it takes the next.` },
    { en: `Some work is easy to share. {1}Throwing away bad GPS points? Each executor looks only at {2}its own rows and asks nobody. That's {3}narrow work. It's fast, because nothing crosses the network.` },
    { en: `But Riyadh's kilometers are {1}spread over every executor. Each one {2}adds up its own part. Then they {3}send the parts across the network, and each city meets in one place. That's the {4}shuffle, usually the most expensive step.` },
    { en: `Once each city is in {1}one place, the last sum is easy: {2}two point one million kilometers for Riyadh. Fifty executors finish in about {3}six minutes, instead of {4}five hours.` },
    { en: `Next we add city names, from a {1}tiny table of five megabytes. Why move the terabyte for that? We {2}give every executor its own copy, and each one {3}joins alone. That's a {4}broadcast join.` },
    { en: `Riyadh has far more trips than any other city. {1}Send the trips by city, and one executor gets {2}most of the work while the others {3}wait. That's {4}skew, and six minutes become {5}twenty five.` },
    { en: `When a job is slow, we look for the step where data {1}crosses the network, and send less. If one task {2}runs long after the others, we {3}split the heavy city into smaller pieces.` }
  ]
});
