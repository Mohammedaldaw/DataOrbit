window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 08 · Interview practice (added in the 2026-12 upgrade). English only.
   Same running example: the food delivery app in Riyadh. */

/* ============ Data system design ============ */
DE_LESSONS.push({
  id: 'system-design', module: 'interviews', order: 3, icon: 'dag', view: 'board',
  title: { en: 'Design a whole data system' },
  level: 'Advanced', minutes: 4, tags: ['system design', 'interview', 'requirements', 'back of the envelope', 'architecture', 'kafka', 'lakehouse', 'streaming', 'trade-offs', 'failure modes'],
  steps: [
    { title: { en: 'A vague question' }, short: { en: 'The question' } },
    { title: { en: 'Split your time' }, short: { en: 'Your time' } },
    { title: { en: 'Who uses it?' }, short: { en: 'Ask who' } },
    { title: { en: 'How fresh, how exact?' }, short: { en: 'Ask how' } },
    { title: { en: 'Count the orders' }, short: { en: 'Count' } },
    { title: { en: 'Count the couriers' }, short: { en: 'The big part' } },
    { title: { en: 'Draw the sources' }, short: { en: 'Draw' } },
    { title: { en: 'Two roads' }, short: { en: 'Two roads' } },
    { title: { en: 'The night job' }, short: { en: 'The slow road' } },
    { title: { en: 'Go deep in one place' }, short: { en: 'Go deep' } },
    { title: { en: 'Break it yourself' }, short: { en: 'Break it' } },
    { title: { en: 'Say because' }, short: { en: 'Because' } },
    { title: { en: 'The same five steps' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'Common data design prompts and their twist', body: `<table><tr><th>Prompt</th><th>The part they really want to discuss</th></tr>
      <tr><td>Clickstream analytics for a website or app</td><td>Volume and late events: event time vs processing time, sessionization, partitioning by event date</td></tr>
      <tr><td>Replicate the production database into the warehouse</td><td>CDC vs batch extracts, deletes, schema changes, initial snapshot, ordering per key</td></tr>
      <tr><td>Real-time fraud or alerting</td><td>Stateful streaming, windows and watermarks, exactly-once vs idempotent sinks, latency budget</td></tr>
      <tr><td>A metrics platform everyone trusts</td><td>A semantic layer, conformed dimensions, data quality gates, ownership</td></tr>
      <tr><td>Features for machine learning</td><td>Point-in-time correctness, offline and online stores, training-serving skew</td></tr>
      <tr><td>Data for an AI assistant (RAG)</td><td>Chunking, embeddings, freshness of the index, permissions at retrieval, evaluation</td></tr></table>` },
    { h: 'Back-of-the-envelope cheat sheet', body: `<ul><li>A day has 86,400 seconds: 1 million a day ≈ 12 per second; 1 billion a day ≈ 11,600 per second.</li>
      <li>Plan for peaks of 2× to 5× the average, and say which you assumed.</li>
      <li>Bytes: 1 KB × 1 billion = 1 TB. Multiply by retention and replication factor for raw storage.</li>
      <li>Columnar formats often shrink JSON several times over; how much depends on the data, so state the ratio as an assumption.</li>
      <li>Round hard and keep moving: the goal is the order of magnitude, which decides whether one machine, a cluster, or a streaming system is needed.</li></ul>` },
    { h: 'What a strong answer shows', body: `<table><tr><th>Signal</th><th>What it looks like</th></tr>
      <tr><td>Scoping</td><td>Asks about users, freshness, correctness, scale and what is out of scope before drawing</td></tr>
      <tr><td>Numbers</td><td>Estimates throughput and storage, and lets the numbers drive the choices</td></tr>
      <tr><td>Data model</td><td>Says the grain first: one row per order, partitioned by order date, status changes in their own event fact, restaurants as a slowly changing dimension</td></tr>
      <tr><td>End-to-end design</td><td>Sources to consumers, including orchestration, quality checks and access control</td></tr>
      <tr><td>Depth</td><td>Goes deep on two or three parts: partitioning, idempotency, late data, schema evolution</td></tr>
      <tr><td>Operations</td><td>Monitoring, alerting, backfills, cost, and who owns what</td></tr>
      <tr><td>Trade-offs</td><td>Names an alternative for each choice and why it lost</td></tr></table>` },
    { h: 'Mistakes that sink the round', body: `<ul><li>Drawing boxes before asking a single question.</li><li>"Real-time" everywhere, without asking how fresh is fresh enough.</li><li>Naming tools instead of explaining what each box does and why.</li><li>No numbers, so no way to justify a cluster, a partition count or a cost.</li><li>Ignoring the boring parts: backfills, schema changes, data quality, and access control.</li><li>Not saying what breaks first.</li></ul>` }
  ],
  quiz: [
    { q: 'The interviewer says the dashboard must be "real-time". Your first move?', a: ['Propose Flink', 'Ask how fresh, for whom, and what it costs to be late', 'Propose Kafka', 'Draw the warehouse'], c: 1, why: 'Seconds vs minutes vs hours changes the design and its cost by a lot.' },
    { q: 'About how many events per second is 1 billion events a day, on average?', a: ['1,200', '11,600', '116,000', '1 million'], c: 1, why: '1,000,000,000 ÷ 86,400 ≈ 11,574.' },
    { q: 'Dashboards must be at most 5 minutes old. The usual best fit?', a: ['Nightly batch', 'Micro-batch every minute or so', 'Flink for everything', 'A cron job every hour'], c: 1, why: 'It meets the target at a fraction of the cost and operational load of full streaming.' },
    { q: 'Which design choice makes a bad transform deploy recoverable?', a: ['More dashboards', 'Keeping raw data replayable (bronze or the log) and idempotent rebuilds', 'Bigger warehouse', 'Turning off tests'], c: 1, why: 'If raw data is kept and writes are idempotent, you fix the code and backfill.' },
    { q: 'You do not know the average event size. What do you do?', a: ['Refuse to estimate', 'State an assumption (say 1 KB), compute, and move on', 'Ask for a week to measure', 'Skip the numbers'], c: 1, why: 'Interviewers want reasoning with stated assumptions, not exact figures.' }
  ],
  rules: ['<b>Five beats:</b> requirements, numbers, design, deep dives, failure modes.', '<b>Ask "how fresh, for whom"</b> before saying streaming.', '<b>Let the numbers pick the tools.</b>', '<b>Every box gets a "because"</b> and an alternative that lost.', '<b>Keep raw data replayable</b> and writes idempotent, so every failure has a recovery.'],
  interview: 'I follow five beats. First I clarify requirements: who uses the data, how fresh and how correct it must be, the scale, and what is out of scope. Then I estimate throughput and storage, because the numbers decide the tools. Then a high-level design end to end, usually CDC and events into a log like Kafka, a streaming path only where seconds matter, and a batch or micro-batch path into a lakehouse and warehouse with a dimensional model. I go deep on two or three areas such as freshness, idempotency and late data, and I finish with failure modes: what breaks, how we detect it, and how we recover, which is why raw data stays replayable. Throughout, I name each trade-off and the alternative I rejected.'
});

/* ============ How to answer ============ */
DE_LESSONS.push({
  id: 'interview-answers', module: 'interviews', order: 1, icon: 'user', view: 'board',
  title: { en: 'How to answer so they understand you' },
  level: 'Beginner', minutes: 3, tags: ['interview', 'answer', 'explain', 'behavioral', 'star method', 'x vs y', 'trade-off', 'nervous', 'preparation'],
  steps: [
    { title: { en: 'Everything at once' }, short: { en: 'The mess' } },
    { title: { en: 'An order that works' }, short: { en: 'Five parts' } },
    { title: { en: 'One sentence' }, short: { en: 'What' } },
    { title: { en: 'The pain' }, short: { en: 'Why' } },
    { title: { en: 'Something real' }, short: { en: 'Example' } },
    { title: { en: 'The price' }, short: { en: 'Price' } },
    { title: { en: 'Then stop' }, short: { en: 'Stop' } },
    { title: { en: 'This or that' }, short: { en: 'X or Y' } },
    { title: { en: 'If you do not know' }, short: { en: 'Not sure' } },
    { title: { en: 'A story about you' }, short: { en: 'About you' } },
    { title: { en: 'Take a moment' }, short: { en: 'Think' } },
    { title: { en: 'Practise the order' }, short: { en: 'Practise' } }
  ],
  deep: [
    { h: 'The same answer, before and after', body: `<p><b>Before:</b> "Partitioning, yes, we used it with Hive, and there was a small files problem, and Iceberg does it differently, it is for performance."</p><p><b>After:</b> "Partitioning means you split a table into folders, for example one for every day. Without it, a question about yesterday reads the whole year. We partitioned orders by day, because nearly every report asks for days. I would not partition by customer, because that makes a million tiny folders."</p><p>The second one is about sixty words. It takes less than half a minute.</p>` },
    { h: 'A frame for each kind of question', body: `<table><tr><th>They ask</th><th>Your order</th></tr><tr><td>What is X?</td><td>One sentence, the pain, an example, when it is wrong, stop</td></tr><tr><td>X or Y?</td><td>What it depends on, when X, when Y, what you would start with</td></tr><tr><td>How would you fix this?</td><td>What you check first, what it would tell you, the fix, how you stop it from coming back</td></tr><tr><td>Tell me about a time when</td><td>What was going on, your job, what you did, how it ended</td></tr><tr><td>Design this</td><td>Ask, count, draw, go deep, break it. See <a href="#/lesson/system-design">Design a whole data system</a></td></tr></table>` },
    { h: 'Three stories to have ready', body: `<ul><li>Something broke, and you found out why.</li><li>You disagreed with someone, and it ended well.</li><li>You made something faster, cheaper or simpler, with one number.</li></ul><p>Write four short lines for each. One story often answers several questions.</p>` },
    { h: 'Questions to ask them', body: `<ul><li>What does a normal week look like for this team?</li><li>What breaks most often today?</li><li>What would you want this person to have done after three months?</li></ul>` }
  ],
  quiz: [
    { q: 'They ask what a partition is. What comes first?', a: ['A project from two years ago', 'One sentence that says what it is', 'The history of Hive', 'The disadvantages'], c: 1, why: 'If they remember only one thing, it should be the definition.' },
    { q: '"Kafka or a nightly batch?" The best way to start?', a: ['"Kafka, always."', '"It depends on how fast the answer is needed."', '"Batch is old."', '"I prefer Kafka."'], c: 1, why: 'The deciding question is what they want to hear, and then a clear choice for each case.' },
    { q: 'You have never used the tool they ask about. What do you say?', a: ['Something that sounds right', 'That you have not used it, what it reminds you of, and how you would find out', 'Nothing', 'That it is a bad tool'], c: 1, why: 'Honest and useful. Made-up answers fall apart at the next question.' },
    { q: 'Why add when it is the wrong choice?', a: ['To make the answer longer', 'It shows that you know the price, not only the definition', 'To sound negative', 'Because they always ask'], c: 1, why: 'Anyone can learn a definition. The price comes from understanding.' }
  ],
  rules: ['<b>What, why, example, price, stop.</b>', '<b>One sentence first</b>, always.', '<b>Say what it depends on</b>, and then choose.', '<b>Say I, not we.</b>', '<b>Forty seconds</b>, then let them ask.'],
  interview: 'For a concept question I answer in a fixed order: what it is in one sentence, which problem it solves, a short example, when I would not use it, and then I stop so they can ask for more. For a this-or-that question I first name what the choice depends on, then I choose for each case. If I do not know something I say so, connect it to something I do know, and say how I would find out. For questions about my experience I give the situation, my task, what I did and the result.'
});

/* ============ A SQL question, out loud ============ */
DE_LESSONS.push({
  id: 'sql-out-loud', module: 'interviews', order: 2, icon: 'table', view: 'board',
  title: { en: 'Solve a SQL question out loud' },
  level: 'Intermediate', minutes: 3, tags: ['interview', 'sql', 'live coding', 'top n per group', 'rank', 'row_number', 'cte', 'ties', 'whiteboard', 'grain'],
  steps: [
    { title: { en: 'Do not type yet' }, short: { en: 'The question' } },
    { title: { en: 'Three questions back' }, short: { en: 'Ask' } },
    { title: { en: 'What is one row?' }, short: { en: 'One row' } },
    { title: { en: 'Say the plan' }, short: { en: 'Plan' } },
    { title: { en: 'Piece one: add up' }, short: { en: 'Add up' } },
    { title: { en: 'Piece two: rank' }, short: { en: 'Rank' } },
    { title: { en: 'Which rank?' }, short: { en: 'Equal' } },
    { title: { en: 'Piece three: keep two' }, short: { en: 'Keep' } },
    { title: { en: 'Check one city by hand' }, short: { en: 'Check' } },
    { title: { en: 'What could go wrong' }, short: { en: 'Edges' } },
    { title: { en: 'When you get stuck' }, short: { en: 'Stuck' } },
    { title: { en: 'Do it with the lab' }, short: { en: 'Practise' } }
  ],
  deep: [
    { h: 'The whole query', body: `<pre><code>WITH sales AS (              -- one row per restaurant
  SELECT r.city, r.name, SUM(o.amount) AS total
  FROM orders o
  JOIN restaurants r ON r.id = o.restaurant_id
  WHERE o.status = 'delivered'
  GROUP BY r.city, r.id, r.name
), ranked AS (               -- the same rows, with their place in the city
  SELECT city, name, total,
         RANK() OVER (PARTITION BY city ORDER BY total DESC) AS place
  FROM sales
)
SELECT city, name, total, place
FROM ranked
WHERE place <= 2
ORDER BY city, place, name;</code></pre><p>It groups by <code>r.id</code> as well as the name, because two restaurants in one city can share a name.</p>` },
    { h: 'What to say when the numbers are equal', body: `<table><tr><th>Function</th><th>200, 150, 150, 100</th><th>Use it when</th></tr><tr><td><code>ROW_NUMBER()</code></td><td>1, 2, 3, 4</td><td>You need exactly n rows. Add a second column to the order, or the choice is random</td></tr><tr><td><code>RANK()</code></td><td>1, 2, 2, 4</td><td>Equal rows should all count</td></tr><tr><td><code>DENSE_RANK()</code></td><td>1, 2, 2, 3</td><td>You want the n highest different values</td></tr></table>` },
    { h: 'Questions worth asking first', body: `<ul><li>Is there one row for each order, or one for each dish?</li><li>Can an amount be empty, or negative for a refund?</li><li>Which date counts, ordered or delivered, and in which time zone?</li><li>What should happen when two are equal?</li><li>Should a city without orders appear?</li></ul>` },
    { h: 'If a window function is not allowed', body: `<p>Count how many restaurants in the same city sold more, and keep those with fewer than two above them:</p><pre><code>SELECT s.city, s.name, s.total
FROM sales s
WHERE (SELECT COUNT(*) FROM sales x
       WHERE x.city = s.city AND x.total &gt; s.total) &lt; 2;</code></pre><p>It gives the same rows as <code>RANK()</code>, and it is slower on a large table.</p>` }
  ],
  quiz: [
    { q: 'What do you do before you write the first word of SQL?', a: ['Open the documentation', 'Ask what is unclear, and say what one row is', 'Write SELECT *', 'Create an index'], c: 1, why: 'A right query for the wrong question is still wrong.' },
    { q: 'Two restaurants are equal in second place, and both should show. Which function?', a: ['ROW_NUMBER', 'RANK', 'COUNT', 'LAG'], c: 1, why: 'RANK gives both the same place. ROW_NUMBER would drop one of them.' },
    { q: 'Why can the rank not be tested in the WHERE of the same query?', a: ['Ranks are text', 'WHERE runs before window functions are computed', 'WHERE only takes dates', 'It can'], c: 1, why: 'So the ranking goes into its own step, and the next step filters it.' },
    { q: 'What do you do when you forget the exact syntax?', a: ['Stay silent', 'Say what you need and what it should do', 'Start over', 'Change the question'], c: 1, why: 'They are testing how you think. Most interviewers will give you the word.' }
  ],
  rules: ['<b>Ask, then say what one row is.</b>', '<b>Say the plan</b> before the query.', '<b>One step, one name:</b> build it with <code>WITH</code>.', '<b>Check one group by hand.</b>', '<b>Name the edge cases</b>: equal values, empty values, missing matches.'],
  interview: 'I start by asking what is unclear: best by what, which orders count, and what happens when two are equal. Then I say what one row is in each table, so a join cannot double the money. I say my plan in one sentence and build the query in named steps: add up the sales per restaurant, rank inside each city, keep the first two. I run each step and check one city by hand. At the end I name the edge cases: orders without a restaurant, empty amounts, and cities with a single restaurant.'
});
