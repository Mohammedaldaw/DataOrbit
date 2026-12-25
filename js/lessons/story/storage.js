/* Module 05 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'partitioning': [
    { en: `Noura asks a small question. How far did our couriers drive yesterday? But the table holds three years of locations, all in one big pile. Thirty terabytes.` },
    { en: `The database doesn't know where yesterday is, so it has to open everything. And in some warehouses, you pay for every byte you read, so this one question costs more than a hundred dollars.` },
    { en: `So you sort the pile into folders, one for each day. That's called partitioning. For Noura, nothing changes, it's still one table. But now, yesterday has its own folder.` },
    { en: `She asks again. The database goes straight to that folder, and skips all the others. Instead of thirty terabytes, it reads about thirty gigabytes, and it costs less than a dollar.` },
    { en: `But it only works if your question talks about the day. Ask for one customer, with no date, and you're back to opening every folder.` },
    { en: `So can you make a folder for every customer too? Please don't. You'd get millions of tiny folders, with a tiny file in each. Just opening them takes longer than reading them.` },
    { en: `The same thing happens when data arrives every minute. After one day, you have over a thousand little files. So a job in the background joins them into a few big ones. That's compaction.` },
    { en: `And inside each folder, you can keep the rows sorted, say by customer. Then every file holds a small range, and the database can skip files too. That's clustering.` },
    { en: `So look at how people ask. Make folders from what they always filter on, usually the date. Sort by the next thing. And keep the files big.` }
  ],
  'lakehouse': [
    { en: `It's two in the morning. A job is saving four files into your lake, and it dies after two. In the morning, Faisal opens the report. It reads whatever is in the folder, and the total is wrong.` },
    { en: `The files are fine. The problem is that a folder can't tell you which files belong to the table. So you keep a list next to them. That's what a table format is, like Iceberg or Delta Lake.` },
    { en: `Now watch the same job again. It writes its files first, and nobody looks at them, because they're not on the list. Only when all four are ready, it writes a new list, and switches the table to it, in one step.` },
    { en: `So if the job dies halfway, nothing happens. The table still points to the old list, and Faisal sees yesterday's total, which is complete, and correct.` },
    { en: `And the old lists don't go away. So you can ask what the table looked like last week. And if somebody loads bad data, you just go back. That's time travel.` },
    { en: `What about deleting one row? You can't edit these files. So you write a small note that says, skip row seven. Readers skip it, and later, a cleanup job writes the file again without it.` },
    { en: `But that means the deleted row is still on the disk. If a customer asks you to forget them, you also have to remove the old versions. Only then is it really gone.` },
    { en: `And because the files and the list are open, Spark can write, and Trino or Snowflake can read the same table. So you get cheap files, like a lake, and safe tables, like a warehouse. That's why it's called a lakehouse.` }
  ],
  'mpp-warehouse': [
    { en: `It's the end of the month. A big job is loading data, and at the same time, three hundred people open their dashboards. They all share one database, so everybody waits. Forty five seconds for one chart.` },
    { en: `You could buy a bigger machine. But it's still one machine, and on the next busy day, they fight again.` },
    { en: `So cloud warehouses split it in two. The data sits once, in cheap storage. And the computers that do the work are separate. You can start as many groups of them as you like, all reading the same data.` },
    { en: `Now the loading job gets its own computers, and the dashboards get theirs. Nobody takes anything from anybody, and that chart is back to two seconds.` },
    { en: `Inside one group, the work is split too. Each machine takes a part of the table, adds up its own part, and at the end, they put the answers together. That's called massively parallel processing, or MPP.` },
    { en: `And they skip most of the data. The table is cut into small pieces, and every piece remembers its smallest and biggest date. If you ask about November, a piece that ends in October is never opened.` },
    { en: `So when it's slow, ask why. One heavy question? Use bigger computers. Too many people at nine in the morning? Add more groups. And when nobody is asking, switch them off, because then you stop paying for them.` },
    { en: `And one surprise. In BigQuery, adding limit ten doesn't make a question cheaper. It can still read the whole table, and then show you ten rows. So ask only for the columns, and the days, that you need.` }
  ],
  'replication-cap': [
    { en: `Huda adds a hundred dollars to her wallet. It's saved on one server. And if that server dies tonight, so does her hundred dollars.` },
    { en: `So you keep copies. One server takes every write. That's the primary. It sends each change to the others, the replicas. And they can answer questions too, so you also get more speed.` },
    { en: `But the copy arrives a moment later. Huda adds her money, the app reads her balance from a replica, and it still shows the old number. So she thinks it failed, and pays again.` },
    { en: `The fix is small. For a few seconds after Huda writes, read her data from the primary. Everyone else can keep using the replicas.` },
    { en: `Now the primary really dies. One of the replicas takes over, and the app is back in about thirty seconds. That's failover. But the last second of changes was never copied, so it's gone.` },
    { en: `If you can't lose anything, make the primary wait. It says done only after a second server has the change too. That's safer, but every single write is a little slower.` },
    { en: `And then there's the worst case. Both servers are fine, but the cable between them is cut. You have to choose. Stop taking writes on one side, and stay correct. Or keep taking them, and fix the differences later. That's the CAP theorem.` },
    { en: `There's no one answer for everything. For Huda's money, stop, and be correct. For likes on a photo, keep going. So ask the business one question first. What hurts more, being wrong, or being closed?` }
  ],
  'cost-optimization': [
    { en: `The cloud bill came in. Last month it was fifty thousand dollars, and this month it's seventy thousand. Finance wants to know why, and nobody on your team can answer.` },
    { en: `The first idea is to make everything smaller. But then you're only guessing. So put a name on everything first: which team, and which job. Now the bill is a list, and two lines stand out.` },
    { en: `The first one is a test warehouse. Somebody started it on Thursday, and it ran all weekend with nobody there. So you tell it to switch itself off after one quiet minute. That's eleven thousand dollars saved.` },
    { en: `The second one is a dashboard. It reads the whole orders table every five minutes, but the data only changes once an hour. So you build a small summary, once an hour, and the dashboard reads that. Another fifteen thousand.` },
    { en: `Then there's storage. Logs from three years ago, that nobody ever opens, sit in the most expensive place. So you add a rule. After thirty days, move them to cheaper storage, and after a year, archive or delete them. Two thousand more.` },
    { en: `So now you're at forty two thousand, and nobody noticed a thing. The reports are the same. You just stopped paying for work that nobody needed.` },
    { en: `And it will creep back, because it always does. So every week, look at the ten most expensive queries, and give each team a budget with a warning. That way, you hear about it on Tuesday, and not at the end of the month.` }
  ]
});
