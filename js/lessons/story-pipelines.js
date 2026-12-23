/* Module 03 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'etl-elt': [
    { en: `Somebody asks, are the couriers on motorbikes faster? To answer that, you need the orders from the app, and the couriers' contracts from another system. So you have to bring the data together.` },
    { en: `The old way goes like this. You take the data out, you clean it on a server in the middle, and you load only the clean result. Extract, transform, load. ETL.` },
    { en: `It looks tidy. But a year ago, nobody needed the vehicle type, so it was thrown away on that server in the middle. Now you have to change the job, and pull a whole year of data again.` },
    { en: `So people switched two steps. You take the data out, you load it exactly as it is, and you clean it later, inside the warehouse. Extract, load, transform. ELT.` },
    { en: `Now the same question is easy. The vehicle type is already there, in the raw data. You write one more piece of SQL, and you have the answer today. Motorbikes, twenty four minutes. Cars, thirty one.` },
    { en: `It also saves you when you make a mistake. If your SQL was wrong for a month, you fix it, and run it again, because the raw data never left.` },
    { en: `Why didn't we always do that? Because storage was expensive, and the warehouse was one busy machine. In the cloud, storage is cheap, and you rent the power when you need it.` },
    { en: `But there's one time to clean first. Some things should never land at all, like a card number, or a national ID. Remove or hide those on the way in.` },
    { en: `So load it raw, and transform it where the power is. And keep ETL for the data you're not allowed to keep.` }
  ],
  'api-ingestion': [
    { en: `Every hour, you need the new payments. But the payment company won't let you into its database. You get an API, which is like a door. You ask a question, and you get a hundred payments back at a time.` },
    { en: `The simple way is to ask for everything, every time. On the first day, that's fine. A year later, it's four million payments, so that's forty thousand calls, every hour. And the company blocks you.` },
    { en: `So remember where you stopped. You keep one small note: the last payment I have is from two o'clock. Next time, you only ask for what came after. That note is called a watermark, and now it's five calls.` },
    { en: `There's more than one page, so each answer also gives you a bookmark for the next one. You follow it until there isn't one. Don't count pages yourself, because when a new payment arrives, everything moves, and you skip one, or get one twice.` },
    { en: `Sometimes the answer is four twenty nine. That means, slow down. So you wait, and try again, and each time you wait a bit longer. But if it says four oh one, your key is wrong, and trying again won't help.` },
    { en: `And some payments show up late. So every time, you go back one extra hour. You'll get a few payments twice, and that's fine, because you keep only one row for each payment number.` },
    { en: `Save every answer exactly as it came, before you touch it. If something looks wrong next month, you can read it again, without asking the company.` },
    { en: `And here's the order that matters. First save the payments, and then move the note. If the job dies in the middle, the next one starts from the old note, and nothing is missing.` }
  ],
  'cdc': [
    { en: `You want a copy of the orders table in your warehouse, and you want it fresh. But the table keeps changing. New orders come in, their status changes, and some of them get deleted.` },
    { en: `The easy way is to ask once a night, what changed since yesterday? But order one oh two was deleted. It's not there anymore, so your question can't find it, and your copy keeps an order that doesn't exist.` },
    { en: `It misses other things too. An order was placed, picked up, and delivered, all before midnight. You only see the last one.` },
    { en: `But the database already writes everything down. Before it changes a table, it adds a line to its log, so it can recover after a crash. Every insert, every update, and every delete, in the right order.` },
    { en: `So read the log. That's change data capture, or CDC. A tool like Debezium follows the log, and turns every line into a message: what happened, and how the row looks now. And the table itself is hardly touched.` },
    { en: `Those messages go into Kafka. And all the messages about one order go to the same place, so nobody can read delivered before placed.` },
    { en: `On the other side, a job applies them to your copy. A new order is added, a change updates the row, and a delete removes it. Order one oh two is finally gone.` },
    { en: `How do you start? The log doesn't go back forever. So you take one full copy first, and then you follow the log from that exact moment.` },
    { en: `And one warning. If your reader stops, Postgres keeps the log for it, and keeps it, until the disk is full, and the app goes down. So always watch how far behind it is.` }
  ],
  'medallion': [
    { en: `Finance opens one number every morning: yesterday's sales. Behind it are messy rows from three different systems. So how do you get from that mess to one number you can trust?` },
    { en: `First, save everything exactly as it came. Don't fix anything. One order came twice, and one has letters where the price should be. Keep them both. That's bronze.` },
    { en: `Why keep the mess? Because one day, you will make a mistake. And if the original is still there, you can always start again from it.` },
    { en: `Next, clean it. The copy goes away, and the row with the broken price goes to the side, with a note that says why. Now there's one good row for each order. That's silver.` },
    { en: `And then you shape it for people. Sales for each day, in words that finance uses. That's gold, and it's the only layer that finance ever sees.` },
    { en: `Now the mistake happens. For all of November, silver counted cancelled orders as sales. So you fix the rule, run November again from bronze, and gold comes out right. Nobody had to call the app team.` },
    { en: `There's one exception to keeping everything. When a customer asks to be deleted, the law can say you have to. So that row goes from all three layers, even bronze.` },
    { en: `So bronze is what you got, silver is what's true, and gold is what people need. And when a number looks wrong, you walk back, from gold, to silver, to bronze, until you find the row.` }
  ],
  'idempotency': [
    { en: `Every night at two, a job loads yesterday's orders. Yesterday had three orders, so three hundred dollars. Tonight, the job dies in the middle, after two rows.` },
    { en: `No problem, the scheduler just runs it again. And the job adds all three rows. But the first two were still there. So now you have five rows, five hundred dollars, and no error anywhere.` },
    { en: `The job did what you told it: add these rows. What you meant was, make yesterday look like this. Run it once, or run it ten times, and the table ends up the same. The word for that is idempotent.` },
    { en: `So how do you do that? First delete yesterday, and then write yesterday, in one transaction. It doesn't matter what was there before. It's always three rows, and three hundred dollars.` },
    { en: `Sometimes you can't replace a whole day, because the changes are all over the table. Then you use the order number. If it's already there, update it. If it isn't, add it. That's a merge.` },
    { en: `There's one sneaky way to break it. If your job asks for yesterday, and you run it again on Friday, yesterday is a different day. So the scheduler gives the job a date, and the job only uses that date.` },
    { en: `And then something nice happens. You find a mistake in the last ninety days? Just run ninety days again, even all together. Each one only replaces itself. That's a backfill, and it isn't scary anymore.` },
    { en: `So before you trust a job, run it twice on the same day. If the number changes, it's not ready.` }
  ],
  'orchestration': [
    { en: `By eight in the morning, the dashboard has to be ready. To get there, you load the orders, load the couriers, build one table from both, check it, and publish. Five jobs, every night.` },
    { en: `The simple way is a clock. Orders at two, couriers at two, build at three. But tonight, the couriers are slow, and at three, the build starts without them. And nothing tells you that it used old data.` },
    { en: `What you really mean is, build after both are done. So you draw it like that. Each job is a box, and each arrow says, wait for me. That drawing is called a DAG, and a tool like Airflow runs it.` },
    { en: `Watch it run. The two loads don't need each other, so they start together. Orders is done first, but the build still waits. Then couriers is done, and only now it starts.` },
    { en: `Some nights, a system doesn't answer. So the job waits a bit, and tries again, and most of the time, that's enough. You're still asleep.` },
    { en: `Then comes the check. Tonight, sales are ninety percent lower than last week, and that can't be right. So it stops here. Publish never runs, people still see yesterday's numbers, and you get a message.` },
    { en: `You fix the data, and you press retry on that one job. It runs, and so does everything after it. You don't start the whole night again.` },
    { en: `But the tool should only give the signal. The heavy work belongs in the warehouse, or in Spark. Think of a conductor, who plays no instrument, but everybody starts at the right time.` }
  ],
  'dbt': [
    { en: `You have a hundred SQL files that build your reports. Somebody has to run them in the right order. And when one column changes its name, nobody knows what will break.` },
    { en: `dbt starts with a small rule. One file is one select, and it makes one table. You only write what you want, and dbt creates the table for you. That file is called a model.` },
    { en: `And when a model needs another one, you don't type the table's name. You write ref. That's how dbt knows who needs who, so it works out the order by itself, and draws you the whole map.` },
    { en: `Most projects have the same shape. Staging cleans up one source. Then a few models put things together. And at the end are the marts, the tables that people really open.` },
    { en: `You also write down what has to be true. The order number is never empty, and never there twice. dbt checks that every time it builds, and if it's not true, everything after it stops.` },
    { en: `So now somebody changes that column. The change is a pull request, like in any software team. dbt builds only what changed, and what comes after it, in a test area. So it breaks there, and not in the morning report.` },
    { en: `When a table gets really big, building all of it every night takes too long. So you tell dbt to add only the new rows. That's an incremental model, and you can still rebuild everything when you change the logic.` },
    { en: `So dbt doesn't bring in your data, and it doesn't replace SQL. It takes the SQL you already know, and gives it order, tests, and history.` }
  ]
});
