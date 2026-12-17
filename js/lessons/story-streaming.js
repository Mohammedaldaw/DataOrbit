/* Module 04 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'batch-stream': [
    { en: `A customer in Riyadh {0}taps order, and an event is born. GPS pings and payments pour in beside it. Process them too late and the prices are hours stale. Process them too eagerly and we pay for speed nobody uses.` },
    { en: `The obvious answer is batch. Events {0}collect in files all day, and every night at two a Spark job {1}reads all of yesterday's files and {2}writes the daily report. Latency is hours, and complexity is low.` },
    { en: `And for most work, batch wins on cost. The day's data is {1}complete when the job runs, and fixing a bug means running it again. Finance, most dashboards and model training are happy with last night's numbers.` },
    { en: `But surge pricing can't wait a night. When it rains in Riyadh, orders jump and drivers get scarce. Events {2}stream into Kafka, and a {3}Flink job that never stops {4}updates the price every ten seconds.` },
    { en: `That speed has a price. A job that never stops is a {1}service, with someone on call and upgrades that must keep its state. {3}Late and out of order events need handling, and fixing a bug means replaying history.` },
    { en: `Between the two sits micro batch, processing whatever arrived every few seconds. Spark Structured Streaming works that way by default. Many platforms {2,3,4}run both paths, streaming for the few numbers that need seconds and batch for the corrected history.` },
    { en: `Before building anything, we ask what an hour of delay would cost. For fraud and surge pricing, real money, so we {2,3}stream. For reports and training, nothing, so {1}batch stays the default.` }
  ],
  'kafka': [
    { en: `Checkout {0}writes an order, payments {1}writes a charge, and the fraud team needs both. If every service called every other directly, one slow team would stall every order. Kafka sits between them, a log you only add to.` },
    { en: `The orders topic is split into three partitions, spread across servers called brokers. Each partition is an ordered sequence that never changes. Every message gets the next number, called the offset, and partition zero is up to {1}twelve oh four.` },
    { en: `Which partition? The producer hashes the message key, here the order ID. Order one oh two always lands in {4}partition one, whether {1}checkout or {2}payments sends it, so its events stay in sequence.` },
    { en: `You'd expect the whole topic to keep order. It doesn't. Kafka orders messages within a partition only, so nothing ranks order one oh two against order one oh one. A single global order needs one partition, which kills parallelism.` },
    { en: `To read in parallel, consumers join a group, and Kafka gives each partition to one consumer in it. A one {1}takes partitions zero and one, A two {3}takes partition two. The work splits, and no message goes to both.` },
    { en: `Each group commits the offset it has finished in every partition. A one's bookmark on partition zero is {1}eleven ninety eight, and a restart resumes there. Commit after processing, and nothing is lost, though a message may arrive twice.` },
    { en: `Then A one {1}crashes. Its heartbeats stop, so Kafka rebalances and hands its partitions to A two, which {3}picks up from the saved offsets. Nothing is lost, but lag {6}climbs to forty two hundred while A two works alone.` },
    { en: `Reading a message doesn't delete it. The fraud team {1}runs its own group on the same topic, with its own offsets. Messages stay for the retention period, seven days here, so a brand new team can replay last week.` },
    { en: `How safe is a confirmed write? Each partition lives on three brokers. With {2}acks all and min in sync replicas of two, one broker can die and {3}writes continue. Lose two, and producers get an error instead of silent loss.` },
    { en: `We pick partition counts for peak load, since a classic group never keeps more consumers busy than it has partitions. We {1}key by whatever must stay in order, keep the producer defaults of acks all and idempotence, and {2}watch lag.` }
  ],
  'windows-watermarks': [
    { en: `Operations wants orders per minute on a live dashboard, so a payment outage shows up as a sudden drop. But the {1}stream never ends, so there's no moment to stop and count. We cut it into windows of time.` },
    { en: `The simplest cut is a tumbling window, one minute wide with no overlap. Ten o'clock to ten oh one {1,3}closes at four hundred twelve orders, and the next one opens. Each order lands in one window only.` },
    { en: `Other questions need other shapes. A {1}sliding window counts the last five minutes, again every minute, which smooths the noise. A session window follows one user and closes after a quiet gap, say thirty minutes.` },
    { en: `Then a {1}phone in a tunnel delivers an order from ten o'clock and fifty eight seconds, twenty seconds late. By arrival it falls in the next minute. By event time, when it happened, it belongs to {3}ten o'clock.` },
    { en: `A watermark is the engine's guess that everything up to some time has arrived. Ours trails the newest event by {2}thirty seconds, so the window stays open longer. The late order {1}lands, and the count {3}reaches four hundred thirteen.` },
    { en: `Watermarks have a trap. Flink takes the lowest watermark across the Kafka partitions it reads. If one partition {0,1}goes quiet, its watermark stops moving, and every window {3}waits. An idle timeout lets Flink skip that partition.` },
    { en: `But how long is long enough? A phone switched off for an hour would freeze every number if we waited for it. Anything past our limit {1}goes to a side output, and a batch job fixes the history later.` },
    { en: `Counting needs memory. Flink keeps a total per open window and checkpoints it with the Kafka offsets. When a machine {1}dies, it {2}restores the checkpoint and rereads from there, so inside Flink nothing is lost or counted twice.` },
    { en: `We {2,3}count by event time and choose the window from the question being asked. We set the allowed lateness from delays we have measured, and anything later goes to the side output for batch to fix.` }
  ],
  'delivery-semantics': [
    { en: `Payment seventy seven {0}completes, and a {1}consumer {2}credits ten riyals of cashback to the customer's wallet. Machines crash and networks drop. When one fails midway, does the customer end up with zero riyals, ten, or twenty?` },
    { en: `The tempting order is to {1}save the offset first and credit second. But a {2}crash in between marks the event done though the credit never happened. The customer gets {4}zero, and nobody notices. We call that at most once.` },
    { en: `Flip it. Credit first, save the offset second. A crash between the two means the consumer {3}rereads the payment on restart and {4}credits it again. The wallet {6}shows twenty riyals. At least once loses nothing, but anything can repeat.` },
    { en: `We keep at least once and make the credit safe to repeat. Each event's ID goes into a unique column, in the same transaction as the credit. When seventy seven {0}returns, the insert {1}fails and the wallet {4}stays at ten.` },
    { en: `Duplicates can start at the producer too. Payments {0}sends the event, the acknowledgement gets lost, and it sends again. Current Kafka turns on the idempotent producer by default, so the broker {1}keeps one copy. We leave it on.` },
    { en: `Kafka Streams and Flink offer exactly once inside the pipeline. They {1}commit the output and offsets in one transaction. But that ends at the pipeline's edge. Writes to the wallet database or an email service still need the ID check.` },
    { en: `Put together, exactly once has three parts. A source we can replay, like Kafka. State checkpointed with the offsets. And a sink that is {0}idempotent or transactional. Miss any one, and duplicates or losses come back.` },
    { en: `We assume every event will arrive twice one day. Each carries a unique ID, we process before saving the offset, and the ID check sits in the same transaction as the {2,3}change.` }
  ]
});
