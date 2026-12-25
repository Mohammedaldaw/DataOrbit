/* Module 01 narration, v3 storytelling style (docs/narration-style.md). English only.
   Loaded last, so it overrides every earlier narration file for these lessons. */
DE_NARRATE({
  'de-lifecycle': [
    { en: `Omar orders a shawarma. For him, it's one tap. For you, it just became three pieces of data: an order, a payment, and a trail of dots from the courier's phone. And tomorrow somebody will ask, how many couriers do we need on Friday?` },
    { en: `To answer that, the data has to travel, and the trip always looks the same. It starts in systems other people own. The app team has the orders, and a payment company has the payments. They can change things any time, and that will matter later.` },
    { en: `First, you copy the data out. That's ingestion. The orders come every few minutes, the payments once an hour, and the dots never stop.` },
    { en: `You save it all exactly as it arrived. That's your raw copy, so if you ever make a mistake, you can start over.` },
    { en: `The raw data is messy, though. The amount is saved as text, and one order is here twice. So you clean it up, and match each order with its payment. That's transformation, and what comes out is one clean table that everybody can trust.` },
    { en: `Now people can use it. Operations plans the couriers for Friday, finance counts the money, and a model learns how long each delivery takes. That's serving, and it's the reason you did all of this.` },
    { en: `Then one night, the payment company renames a column. Your copy job fails. The dashboard still opens, but it's showing yesterday's numbers, and nobody notices.` },
    { en: `That's why there's work under every step: checks that warn you, jobs that run in the right order, and control over who sees what.` },
    { en: `So the whole job is one line. Collect it, keep it, clean it, and serve it. But when you build one yourself, start from the other end. Ask what Friday's question is, then walk back to the data you need.` }
  ],
  'oltp-olap': [
    { en: `It's dinner time, and three thousand people are checking out every minute. At the same moment, finance opens a report. And suddenly, checkout gets slow for everybody. Nothing is broken. So what happened?` },
    { en: `Look at what a checkout really does. It adds one order and one payment, and it's done in a few milliseconds. If anything goes wrong, both of them are cancelled, so nobody pays for an order that doesn't exist.` },
    { en: `Small, fast, and safe. That's OLTP, online transaction processing.` },
    { en: `Now look at the report. How much did we earn each month, for three years? That's fifty million orders, and it needs two things from each one, the date and the amount.` },
    { en: `That's OLAP, online analytical processing. It doesn't change anything. It just reads a lot.` },
    { en: `Both of them are fine on their own. The trouble is putting them on the same database. The report keeps the disk busy for minutes, and the checkouts wait behind it.` },
    { en: `So you give the report its own place. Every fifteen minutes, a pipeline copies the new orders into a warehouse, like BigQuery or Snowflake.` },
    { en: `The warehouse saves each column on its own, so it opens the date and the amount, and skips the rest. Checkout doesn't feel a thing.` },
    { en: `Could you just use the warehouse for everything? Not really. It likes big loads, thousands of rows at a time. Saving one order at a time, three thousand times a minute, is exactly what it's bad at.` },
    { en: `So it comes down to one question. What does the work look like? Lots of tiny reads and writes, that's OLTP, and you want a row store, like Postgres. A few huge reads, that's OLAP, and you want a column store.` },
    { en: `And when you need both, which is almost always, you connect them with a pipeline.` }
  ],
  'row-vs-column': [
    { en: `Say you run a food delivery app with two million orders. When Omar wants to see his order, you can find it right away. But when finance asks how much Riyadh sold, the database reads every order you have. It's the same data, so what's going on?` },
    { en: `It comes down to how the orders are saved. When Omar orders dinner, his order number, name, city, amount, and note are all written next to each other, as one row.` },
    { en: `The next order goes right after his, and so on, in one long line. That's a row store, and it works great for Omar, because everything he needs is in one spot.` },
    { en: `But finance doesn't care about names or notes. They just want the city and the amount, and those are spread out across the whole line. So the database has to read past everything else, two hundred and seventy six megabytes, just to give you one number.` },
    { en: `So what if we kept the same values, but saved them in a different order? All the order numbers together, then the names, the cities, the amounts, and the notes. That's a column store.` },
    { en: `Now when finance asks again, we open just the cities, and find Riyadh in places one, two, four, and six. We take the same four amounts, add them up, and get eighty two dollars.` },
    { en: `We never touched the rest. On the full two million orders, that's less than three megabytes, about a hundred times less.` },
    { en: `So why not save everything this way? Because when Omar opens his order again, it's spread across five different places, and every new order has to be written in five places too. We fixed it for finance, but made it worse for Omar.` },
    { en: `That's why a lot of companies keep both. The app runs on a row store. All day, people place orders and check them, one at a time. That's called online transaction processing, or OLTP.` },
    { en: `Finance gets a column store. One question can read millions of orders, but only a column or two. That's online analytical processing, or OLAP.` },
    { en: `And between them, there's a pipeline. It keeps copying new orders from one side to the other, so finance never slows Omar down.` },
    { en: `So when you hear OLTP, think of Omar and his one order. When you hear OLAP, think of finance adding up the whole city. And the pipeline in the middle? That's what you build.` }
  ],
  'normalization': [
    { en: `This is a table of food orders. Omar ordered three times, so his phone number is saved three times.` },
    { en: `Then Omar gets a new number. You change it here, you change it here, and you forget this one. Now the same table gives you two different numbers for Omar.` },
    { en: `So let's keep it in one place. We move the customers into their own table. Omar is there once, and his number is there once. Each order just keeps his ID, number seven.` },
    { en: `Now when he changes his number, you change it once, and every order is right.` },
    { en: `That's normalization. Save each fact in one place, so you only change it in one place.` },
    { en: `People do this in three steps, called normal forms. First normal form: one value in each box. This box has a burger and a cola, so each one gets its own row.` },
    { en: `Second normal form. Here, a row is one item in one order. But the price only depends on the item, so it moves to an items table.` },
    { en: `Third normal form. The phone number depends on the customer, not on the order. And we already fixed that one, when we moved Omar.` },
    { en: `So the whole idea is just this. Every fact has one home, and the tables point to each other. When you need the full order, a join puts it back together.` }
  ],
  'indexes': [
    { en: `Omar calls support about order eight eight two. There are fifty million orders in the table, and exactly one of them is his. How do you find it while he's still on the phone?` },
    { en: `Without any help, the database starts at the top and checks every single row. That's a full scan. It works, but Omar is waiting, and so is everybody else who's asking at the same time.` },
    { en: `So you build an index. It's a sorted list of order numbers, and next to each one is where the row lives, just like the index at the back of a book.` },
    { en: `And on top of that list, the database adds signs that point the way. That shape is called a B tree.` },
    { en: `Let's find his order. At the top, eight eight two is on the right. One level down, it's in the middle. Here's the number, and it points straight to the row. That's four steps, instead of fifty million.` },
    { en: `You can also sort by more than one thing. Support wants Omar's latest orders, so you sort by customer first, and then by time. Now his orders sit right next to each other.` },
    { en: `But if you ask for a time and no customer, they're scattered everywhere, so the order matters.` },
    { en: `So why not index every column? Because every new order has to go into every index too. With five indexes, one order becomes six writes, and checkout is the place you can't slow down.` },
    { en: `So add an index for the questions people really ask. It's perfect when you want a few rows, which is most of OLTP. If you need most of the table, like finance does, just read the table, and that's where a column store wins.` },
    { en: `And when you're not sure, ask the database for its plan, and see if it used your index.` }
  ],
  'transactions-acid': [
    { en: `Omar sends Sara twenty dollars. For him, it's one tap. For the database, it's two writes: take twenty from Omar, and give twenty to Sara. Now, what if the power goes out right between them?` },
    { en: `Omar had fifty, and now he has thirty. Sara never got hers. Twenty dollars just disappeared, and nobody took it.` },
    { en: `So you put both writes in one transaction, and the database makes you a promise: either both happen, or neither does. The power goes out, the first write is undone, and Omar has his fifty back. That's atomicity, the A in ACID.` },
    { en: `The C is consistency. You give the database a rule, like a balance can never go below zero. Omar tries to send eighty, and the database says no. The rule is never broken.` },
    { en: `The I is isolation. Omar taps send on two phones at the same moment. Both of them see fifty dollars, and both think forty is fine.` },
    { en: `So the second one has to wait. When its turn comes, there's only ten left, and it gets refused.` },
    { en: `And the D is durability. Once the app says done, it's done, even if the power goes out a second later. That works because every change is written to a log on disk first, and after a restart, the database reads that log and catches up.` },
    { en: `That's ACID, four promises that let you treat many steps as one. It's why money lives in an OLTP database.` },
    { en: `And you'll use it in your pipelines too. When you reload a table, delete and insert in one transaction, so nobody ever opens a half empty dashboard.` }
  ],
  'sql-joins': [
    { en: `Marketing asks a simple question. How much did each customer spend? The names are in one table, and the orders are in another. The customer number connects them. And keep an eye on Lina. She signed up, but hasn't ordered yet.` },
    { en: `An inner join keeps only the rows that match on both sides. Sara has two orders, so she's here twice. Omar has one. And Lina? She's gone, and nothing warned you.` },
    { en: `A left join keeps everybody on the left. Lina comes back, with an empty order. And that empty spot is useful. Keep only the empty ones, and you've got a list of people who never ordered.` },
    { en: `Then finance wants to see how people paid, so you join one more table. Sara's first order was split, half on her card and half from her wallet. So that order matches two payments, and the join writes it twice.` },
    { en: `Now add up the orders. It should be sixty dollars, but you get eighty, because that twenty dollar order was counted twice.` },
    { en: `There's no error. It's just wrong. That's called a fan out, and it's how a lot of reports go wrong.` },
    { en: `The fix is to shrink before you join. Add up the payments first, so there's one row for each order. Now every order matches once, and you're back to sixty.` },
    { en: `So before any join, ask how many rows each side has for one key. One and one is safe. One and many repeats the one side, and many and many can blow up.` },
    { en: `And leave a check behind you: three orders went in, so three orders should come out.` }
  ],
  'window-functions': [
    { en: `Omar's order changes a few times before it gets to him. It's placed, then picked up, then delivered, and the app saves a new row every time. But operations wants one line for each order, with the latest status.` },
    { en: `Your first idea might be group by. Group by order, and take the latest time. You get one row, and the time is right, but the status is gone, because group by squeezes three rows into one, and can't tell you which row won.` },
    { en: `A window function doesn't squeeze anything. It puts each order's rows together, sorts them, newest first, and gives each one a number. Every row is still there, it just knows its place now.` },
    { en: `So you keep the rows with number one, and there's your answer, the latest status for each order. That's row number, and it's also how you remove duplicates.` },
    { en: `The same idea does more. Lag looks at the row before, so you can see it took nineteen minutes to pick up the food, and twelve more to deliver it.` },
    { en: `And sum gives you a running total, how much you've sold so far today.` },
    { en: `It always comes down to three parts. Partition by says which rows belong together. Order by says how to sort them, and the function says what to work out.` },
    { en: `So here's how to choose. If you want fewer rows, use group by. If you want to keep every row, and add something from the rows around it, use a window.` },
    { en: `And when two rows can tie, add one more column to the sort, so you get the same answer every time.` }
  ],
  'lake-warehouse': [
    { en: `Finance is happy with the warehouse. The tables are clean, the answers are quick, and everybody has the right access. Then the machine learning team shows up, and they want food photos, customer reviews, and every dot from every courier's phone.` },
    { en: `A photo isn't a row, and a terabyte of dots every day gets expensive in a warehouse. So you put it somewhere simpler: files, in cheap cloud storage. That's a data lake. It takes anything, at any size.` },
    { en: `But a lake is only a folder, and nobody's watching it. One night, a job crashes and leaves half a file behind. In the morning, somebody reads it, and gets the wrong number.` },
    { en: `A year later, there are three copies of orders, and nobody knows which one is right.` },
    { en: `What's missing is a list, one that says which files really count. A new file only goes on the list when it's completely written, so nobody ever reads half of it.` },
    { en: `That's what Iceberg and Delta Lake do. And a lake with that list is called a lakehouse.` },
    { en: `And because the list is open, everybody can use the same files. Spark writes them, finance reads them with SQL, and the machine learning team trains on them. One copy, many tools.` },
    { en: `So which one do you need? If you only have tables, and a small team, a warehouse is enough. If you have photos, logs, and huge files, you need a lake, and put a table format on it from the first day, so it never turns into a mess.` },
    { en: `And it fits what you already know. The app saves orders in its row store, a pipeline carries them over, and they land in a warehouse or a lakehouse, saved as columns, ready for the big questions.` }
  ],
  'distributed-processing': [
    { en: `Yesterday, your couriers' phones sent a terabyte of dots. Operations wants one thing by the morning, the kilometers driven in each city. One machine would need about five hours. So what if you had fifty?` },
    { en: `That's what Spark does. One machine is in charge. It's called the driver, and it only plans. It cuts the data into small pieces, called partitions, and hands them out to the others, the executors. When one finishes a piece, it takes the next one.` },
    { en: `Some work is easy to share. Want to throw away the broken dots? Each executor looks at its own pieces, and doesn't need to ask anybody. That's narrow work, and it's quick.` },
    { en: `But Riyadh's kilometers are spread over every machine. So each one adds up its own part first, and then all the Riyadh parts travel over the network to the same place.` },
    { en: `That's called a shuffle, and it's usually the slowest part of the job.` },
    { en: `Now the last sum is easy, and it takes about six minutes, instead of five hours.` },
    { en: `If you need city names too, and that table is tiny, don't shuffle for it. Just give every machine its own copy. That's a broadcast join.` },
    { en: `There's one thing that ruins it. Riyadh has far more trips than any other city, so one machine gets a mountain of work, and the other forty nine are done and waiting. That's called skew.` },
    { en: `So when a Spark job is slow, look at two things. Where does data cross the network? Send less of it. Is one task much longer than the rest? Split the big city into smaller pieces.` },
    { en: `And if the data fits on one machine, use one machine. It's simpler, and often faster.` }
  ]
});
