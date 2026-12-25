/* Module 04 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'batch-stream': [
    { en: `Omar orders dinner. Right now, that order is news. Tonight, it's one line in a report. So how fast do you really need it?` },
    { en: `The calm way is to collect. Orders pile up all day, and at night, one job reads them all at once, and writes the report. That's batch.` },
    { en: `And batch is good. The day is finished, so almost nothing is missing. If there's a mistake, you run it again. And you only pay for the computer while it's working.` },
    { en: `But then it starts to rain. Everybody orders, there aren't enough couriers, and the price should go up now, not tomorrow. So each order is handled the moment it arrives, and the price changes in seconds. That's streaming.` },
    { en: `It's fast, but it never sleeps. The job runs all day and all night, so somebody has to look after it. Events come late, or in the wrong order. And fixing a mistake is harder, because the data already went by.` },
    { en: `There's something in between. Collect for one minute, work on it, and collect again. That's micro batch. It's how Spark does it by default, and for many live dashboards, one minute is plenty.` },
    { en: `So before you build, ask one question. What happens if this is one hour late? If the answer is nothing, use batch. If you lose money, or a thief gets away, use streaming.` },
    { en: `Most companies use both. Streaming for the few numbers that can't wait, and batch for everything else.` }
  ],
  'kafka': [
    { en: `Omar pays for his order. The kitchen needs to know, the courier app needs to know, and so does the fraud team. If checkout has to call each one, then one slow team makes everybody wait.` },
    { en: `So checkout writes it down in one place, and moves on. Everyone else reads it when they're ready. That place is Kafka. It's a long list, where you only add to the end.` },
    { en: `A list for one subject is called a topic. And one list is too slow for millions of orders, so a topic is cut into parts, on different machines. Those are partitions.` },
    { en: `Which partition does an order go to? Kafka looks at its key, here the order number. The same key goes to the same partition, so placed, paid, and delivered stay in the right order. Between partitions, there's no order at all.` },
    { en: `On the other side, the readers work as a group. With three partitions and three readers, each one takes one. A fourth reader would just sit there, because a partition has only one reader in a group.` },
    { en: `Every reader keeps a bookmark, so it knows which message is next. That's the offset. Now one reader crashes. Another one takes over its partition, opens at the bookmark, and continues.` },
    { en: `But the bookmark may be a little old, so a message can be read twice. That's why the work after it should be safe to repeat.` },
    { en: `And reading doesn't delete anything. The fraud team is its own group, with its own bookmarks. They can even go back, and read last week again, as long as Kafka still keeps it. The default is seven days.` },
    { en: `What if a machine dies? Every partition has copies, usually three. So checkout can wait until the message is safe on at least two of them, and only then it says done.` },
    { en: `So that's Kafka. Write it once, keep the order inside a partition, and let everybody read at their own speed. And if you watch only one number, watch the lag, which is how far behind your readers are.` }
  ],
  'windows-watermarks': [
    { en: `You want to see orders per minute on a screen. But orders never stop coming. So when do you stop counting, and say, that's the number?` },
    { en: `First, you cut time into boxes. Everything from seven oh one to seven oh two goes into one box. That's a window. Each order falls into one box, and when the box closes, you have your number.` },
    { en: `There are other boxes too. The last five minutes, counted again every minute, so they overlap. Or one box for each visit, which closes when Omar stops tapping for half an hour.` },
    { en: `But here's the real problem. Sara orders in a tunnel, at seven oh one. Her phone gets a signal later, and the order arrives at seven oh three. Which box does it belong to?` },
    { en: `It belongs to seven oh one, because that's when it happened. That's event time. The time it arrived only tells you how good her signal was.` },
    { en: `So the box can't close right at seven oh two. It has to wait a little. You decide how long, say two minutes. That line, which follows two minutes behind the newest order, is called a watermark. When it passes the end of the box, the box closes.` },
    { en: `Wait longer, and you catch more late orders, but everybody sees the number later. Wait less, and it's quick, but a few are missing. That's the trade, and there's no way around it.` },
    { en: `And if something comes even later, like an hour, don't throw it away. Put it on the side, and let tonight's batch job fix the total.` },
    { en: `So count by when it happened, not when it arrived. And measure how late your data really is, before you choose how long to wait.` }
  ],
  'delivery-semantics': [
    { en: `Omar finishes an order, and he gets two dollars back in his wallet. One message, one small job. But the job can crash at any moment. So does he get two dollars, nothing, or four?` },
    { en: `The job has two things to do. Add the money, and move its bookmark, so it knows this message is done. And it can crash right between the two.` },
    { en: `Let's say it moves the bookmark first, and then it crashes. When it comes back, the bookmark says done. So Omar gets nothing, and nobody ever notices. That's at most once.` },
    { en: `Now turn it around. It adds the money first, and then it crashes. It comes back, the bookmark is still old, so it adds the money again. Omar has four dollars. That's at least once.` },
    { en: `Losing a message is usually worse than seeing it twice, because once it's lost, you can't fix it. So let it repeat, and make that safe. Every message has its own number. You save that number together with the money, in one transaction.` },
    { en: `The message comes back. Is seventy seven already in the list? Yes. So skip it. Omar has two dollars, no matter how often it comes.` },
    { en: `What about exactly once? Kafka and Flink can do that, but only inside their own walls. The moment you touch something outside, like a wallet, or an email, you need that list again.` },
    { en: `So expect every message to arrive twice one day. Do the work first, then move the bookmark, and check the number before you pay.` }
  ]
});
