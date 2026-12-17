/* Module 04 narration (EN + Saudi AR), per docs/narration-style.md. */
DE_NARRATE({
  'batch-stream': [
    { en: `Most data is born as a stream of events: an order placed, a GPS ping, a payment. The real choice is when you process them, all together later, or one by one as they arrive.` },
    { en: `Batch processing collects the events into files and processes a whole chunk on a schedule. Every night at two, a Spark job reads all of yesterday's files and writes the daily report.` },
    { en: `Batch is simple, cheap and easy to fix. The day's data is complete by the time the job runs, and reprocessing just means running it again. Finance, most dashboards and model training are perfectly happy with last night's data.` },
    { en: `Some decisions can't wait until tomorrow. When it rains in Riyadh, orders jump and drivers get scarce, and surge pricing has to react within seconds. So events go into Kafka, and a Flink job that never stops updates the result continuously.` },
    { en: `A streaming job never stops, so you run it like a service: someone on call, monitoring, upgrades that keep its state. You also have to deal with late and out-of-order events, and fixing a bug means replaying history. It's powerful, and it's a lot more work than batch.` },
    { en: `In between sits micro-batch, which processes whatever arrived every minute or so. Spark Structured Streaming works that way. Plenty of platforms run both: streaming for the few things that need seconds, and batch for the full, corrected history.` },
    { en: `Ask what a delay actually costs. Fraud, surge pricing and alerts need streaming. Reports, finance and model training are fine with batch. Start with batch, and stream only where fresh data is worth the extra complexity.` }
  ],
  'kafka': [
    { en: `Kafka is a distributed log that you only ever add to. Producers like checkout and payments write events to the end of the log, and consumers read at their own pace. They never talk to each other directly, so each team can change without breaking the others.` },
    { en: `A topic, like orders, is split into partitions spread across servers called brokers. Each partition is an ordered sequence that never changes, and every message in it gets an increasing number called the offset.` },
    { en: `When a producer sends a message with a key, like the order ID, Kafka uses that key to pick the partition. The same key always goes to the same partition, so all the events for one order stay in order.` },
    { en: `Kafka only guarantees order inside a partition, not across the whole topic. Events for order one oh two are in sequence, but nothing orders them against other orders. Getting a single global order would mean one partition, and you'd lose all your parallelism.` },
    { en: `Consumers join a group, and Kafka gives each partition to exactly one consumer in that group. A one reads partitions zero and one, A two reads partition two. The work is split, and nobody in the group reads the same message twice.` },
    { en: `Each group saves the offset it has processed in every partition. If a consumer restarts, it picks up from the last saved offset. Save after processing, and you'll never lose a message, though you might see one twice.` },
    { en: `Consumer A one crashes. Kafka notices it stopped checking in and hands its partitions to A two, which carries on from the saved offsets. Nothing is lost, a few messages may be processed twice, and the backlog grows while one consumer does all the work.` },
    { en: `Reading a message doesn't delete it. The fraud team runs its own group and reads the same topic with its own offsets. Messages stay for the retention period, say seven days, so a brand new team can even replay last week.` },
    { en: `Partitions set your parallelism: a group can't have more busy consumers than partitions. Key messages by whatever needs to stay in order, keep three copies of each partition, watch how far behind your consumers are, and make them safe against duplicates.` }
  ],
  'windows-watermarks': [
    { en: `Operations wants orders per minute, live, so they can spot problems like a payment outage. But a stream never ends, so counting the orders has no finish line. You cut the stream into windows of time and count each window.` },
    { en: `Tumbling windows have a fixed size and don't overlap: ten o'clock to ten oh one, then ten oh one to ten oh two. Each event belongs to exactly one window, which is exactly what orders per minute needs.` },
    { en: `Sliding windows overlap, like the last five minutes recalculated every minute, which smooths out the noise. Session windows have no fixed size: they group one user's activity and close after a quiet gap, like thirty minutes without opening the app.` },
    { en: `Here's the hard part. A customer orders at ten o'clock and fifty eight seconds, but their phone is in a tunnel, so the event arrives twenty seconds later. By arrival time it belongs to ten oh one. By the time written on the event, it belongs to ten o'clock. Always count by the event's own time.` },
    { en: `A watermark is the engine's guess that everything up to a certain time has arrived. With thirty seconds of allowed delay, the watermark trails the newest event by thirty seconds. So the ten o'clock window only closes once events from ten oh one and thirty seconds have shown up. The late order gets counted in time, then the window closes for good.` },
    { en: `Some events show up really late, like a phone that was switched off for an hour. Waiting forever would freeze every number. So events later than your limit go to a side output, where a batch job can correct the history later instead of dropping them silently.` },
    { en: `To count, Flink keeps a running total for every open window. It regularly saves that state together with the Kafka offsets. If a machine dies, it restores the last save and reads again from those offsets, so no event is lost and none is counted twice.` },
    { en: `Count by the event's own time, never arrival time, and pick the window type from the question. Set the allowed lateness to match real delays, send anything later to a side output, and save state together with your offsets.` }
  ],
  'delivery-semantics': [
    { en: `Every completed payment publishes an event, and a consumer adds ten riyals of cashback to the customer's wallet. Machines crash and networks drop, so the real question is: when something fails, does the customer get zero, ten, or twenty riyals?` },
    { en: `If the consumer saves its offset first and credits the wallet second, a crash in between marks the event as done when it never happened. The customer quietly loses their cashback. That's at most once: no duplicates, but you can lose data.` },
    { en: `So you flip it: credit the wallet, then save the offset. Now a crash after the credit but before the save means the consumer reads the same event again on restart and credits it again. Twenty riyals. That's at least once: nothing lost, but duplicates happen.` },
    { en: `The practical fix keeps at least once delivery but makes the credit safe to repeat. Every event has a unique ID, and the consumer records that ID in the same database transaction as the credit, with a unique constraint. When payment seventy seven shows up again, the insert fails and the credit is skipped.` },
    { en: `Duplicates can start at the producer too. If it sends an event, the acknowledgement gets lost, and it sends again, Kafka might store the event twice. Turning on the idempotent producer setting lets the broker drop those repeats.` },
    { en: `Engines like Kafka Streams and Flink can give you exactly once inside the pipeline, by saving the output and the offsets together in one transaction. But the moment you write to something outside, like the wallet database or an email service, you still need that unique ID check.` },
    { en: `Assume at least once, because duplicates will happen. Give every event a unique ID, process before you save the offset, and make every effect safe to repeat, ideally by recording the ID in the same transaction as the change. That's what people really mean by exactly once.` }
  ]
});
