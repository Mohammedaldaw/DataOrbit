/* Narration for the lessons added in the 2026-12 upgrade (foundations3.js, storage NoSQL, AI foundations, interviews).
   docs/narration-style.md and docs/build-spec.md rules. English only. One line per step; {n} = cue for action n. */
DE_NARRATE({
  'sql-patterns': [
    { en: `In a SQL interview you get an {1}orders table and forty five minutes. The questions sound new, but most are one of {2}five shapes. Spot the shape first, and half the query writes itself.` },
    { en: `Find the top three restaurants in Riyadh. {1}Rank them by sales, then {2}keep rank three or less. Two of them {3}tie for third, and rank keeps both. Row number would {4}drop one. Ask which they want.` },
    { en: `A load ran twice, and one row is {1}here twice. {2}Number each order's rows, newest first, and {3}keep number one. When two rows have the {4}same time, add a tie breaker, or the answer can change every run.` },
    { en: `How long is each login streak? {1}Number the days, then {2}subtract that number from the date. Days in a row give the {3}same answer. Group by it, and out come the streaks: {4}three days, then two.` },
    { en: `{1}Lag gives the gap since the last tap. A gap of more than {2}thirty minutes starts a new visit, and we {3}mark it with a one. {4}Add up the ones as you go, and every row gets its visit number.` },
    { en: `Put each customer in the month of their {1}first order. October had {2}one thousand new customers. A month later, {3}four hundred twenty of them ordered again. Divide the two: {4}forty two percent came back.` },
    { en: `Small things lose interviews. Count star counts {1}every row, but count phone {2}skips the empty ones. In Postgres, seven divided by two is {3}three. And null if {4}turns a divide by zero into an empty answer, not an error.` },
    { en: `In the interview, we {1}name the shape out loud before typing. Then we {2}ask about ties and empty values. And before we say done, we {3}check one row by hand.` }
  ],
  'join-algorithms': [
    { en: `You write a join, and you say {1}what you want, not how to do it. The {2}planner looks at how big the tables are, {3}prices a few ways to run it, and picks the cheapest. Know these {4}three.` },
    { en: `Way one: take {1}each order and {2}look up its restaurant. With three orders, that's {3}three quick lookups. Perfect. With ten million orders, it's {4}ten million lookups. That's a nested loop.` },
    { en: `Way two: put the {1}small table in memory, in numbered boxes. Two thousand restaurants fit easily. Then {2}stream ten million orders past, and each one {3}goes straight to its box. That's a {4}hash join. It only works with equals.` },
    { en: `Way three: when both lists are {1}sorted by restaurant, put a finger on each. When they {2}match, keep the pair. When one is {3}behind, move it forward. You read each list just once. That's a {4}merge join.` },
    { en: `{1}Nested loop wins when one side is tiny and the other has an index. {2}Hash join wins when both are big and unsorted. {3}Merge join wins when both are already sorted. For {4}between, Postgres can only use the loop.` },
    { en: `Explain shows the plan the database chose. Read it from the {1}inside out: scan the restaurants, {2}build the hash, scan the orders, {3}join. Add {4}analyze, and it really runs, and shows what it got next to what it guessed.` },
    { en: `The planner {1}guessed fifty orders and picked nested loop. {2}Forty eight thousand came, and it had to do {3}forty eight thousand lookups. The method is fine. The {4}guess was wrong. Refresh the table's statistics first.` },
    { en: `Sometimes the hash table doesn't fit in memory. It's {1}cut into eight batches on {2}disk, and that's slow. A big sort can {3}spill the same way. Give that query more memory, or {4}send it fewer rows.` },
    { en: `Spark uses the same three ideas on many machines. A {1}small table is copied to everyone for a hash join. Two {2}big tables are shuffled, sorted and merged. And a {3}range condition goes back to loops.` },
    { en: `Before we tune a slow join, we {1}run explain analyze. We look for the line where the {2}guess and the real count are furthest apart, and we {3}start there.` }
  ],
  'isolation-mvcc': [
    { en: `Two people use the database at the {1}same moment. How much should one see of the other's {2}unfinished work? Isolation is a {3}dial. Turn it up and you get fewer surprises, but more {4}waiting and trying again.` },
    { en: `A refund {1}sets a balance to five hundred, but isn't finished. A report {2}reads five hundred. Then the refund is {3}cancelled. The report saw money that never existed. That's a {4}dirty read, and Postgres never allows it.` },
    { en: `We read a balance: {1}three hundred. Someone else {2}takes out two hundred. We read it again, in the same transaction, and it says {3}one hundred. The answer changed while we were working. That's a {4}non repeatable read.` },
    { en: `The same thing can happen to a count. We count {1}ten orders today. Someone {2}adds one. We count again and get {3}eleven. No row changed, but a new one {4}appeared. We call it a phantom.` },
    { en: `Two top ups land together. Both {1}read three hundred, both add two hundred, and both {2}write five hundred. It should be {3}seven hundred, and one top up is lost. {4}Let the database do the adding, or lock the row first.` },
    { en: `Olaya always needs one courier. Two dispatchers {1}check at once, and both see two. Each one {2}sends a different courier home. Both checks passed, and {3}nobody is left. That's {4}write skew: two good decisions, one broken rule.` },
    { en: `Postgres has {1}three levels. Read committed {2}stops only dirty reads. Repeatable read {3}stops everything here except write skew. Serializable {4}stops them all.` },
    { en: `How can people read and write without waiting? Postgres doesn't overwrite the row. It {1}writes a new version and {2}keeps the old one. Whoever started earlier {3}still sees the old one. {4}Readers don't wait for writers.` },
    { en: `Old versions pile up. A cleaner called {1}vacuum removes the ones nobody can still see. But if someone leaves a transaction {2}open for six hours, it has to {3}keep them, and the table {4}grows to three times its size.` },
    { en: `Serializable adds a {1}referee, who notes what everyone {2}read. When both dispatchers try to {3}finish, the referee sees the clash and {4}stops one. That one tries again, sees one courier, and {5}says no.` },
    { en: `We start with {1}read committed. For counters, we let the database {2}do the adding. And when a rule covers several rows, we use {3}serializable, with code that tries again.` }
  ],
  'nosql-models': [
    { en: `Our app stores four shapes of data. {1}Carts are looked up by key. {2}Menus are nested documents. {3}Courier pings are a firehose of writes. {4}Referrals form a graph. NoSQL is a family of models, each built for one shape.` },
    { en: `A key value store does one thing: {2}get and put by key. {3}A session or a cart comes back in under a millisecond, often from memory. Ask which carts contain shawarma, though, and it has no answer.` },
    { en: `A document store keeps the whole menu as one nested document, so {3}the restaurant page is one fetch. {4}Fields can differ between documents. Embed what you read together, and reference what changes on its own.` },
    { en: `A wide column store like Cassandra splits a table by its partition key. {3}Courier and day pick the node. Inside the partition, {5}the clustering key keeps pings sorted newest first, so today's track is one sequential read.` },
    { en: `There are no joins, so we model from the queries. Each question gets its own table, keyed for that question, and {3}we write the data twice. {4}A filter on any other column needs allow filtering, which scans every node.` },
    { en: `The partition key also sets partition size. Courier alone grows forever. City puts all of Riyadh on one node, a hot spot. {3}Courier plus day stays bounded, about eight thousand pings, then starts fresh.` },
    { en: `Referrals are a graph. Who did my referrals refer? In SQL every extra hop is another self join, or a recursive query. {4}A graph database stores the edges directly and follows them, {5}so depth is one pattern.` },
    { en: `Why does Cassandra swallow writes so fast? {1}It uses an LSM tree. {2}A write is appended to a commit log, {3}then put in a sorted memtable. When that fills, {4}it is flushed as an immutable file.` },
    { en: `Reads pay for it. To find courier seventeen, {2}check the memtable, {3}then files from newest to oldest. {4}A bloom filter per file says definitely not here, so most files are skipped without a disk read.` },
    { en: `In the background, {2}compaction merges files. {3}Three versions of a courier's status become one, and deleted rows, marked by tombstones, finally disappear. It rewrites data again and again, which is the price of fast writes.` },
    { en: `{3}A B tree, as in Postgres, {4}updates pages in place: steady reads, slower random writes. An LSM tree turns writes into sequential appends and pays later in compaction and reads. Write heavy workloads favour LSM.` },
    { en: `Before picking a database, {6}we write down the queries and their volumes. If Postgres with a JSON column covers them, we stop there. A NoSQL store earns its place with a pattern Postgres cannot serve.` }
  ],
  'system-design': [
    { en: `A system design round {2}gives you one vague prompt, like design the data platform for our orders, and forty five minutes. {3}A fixed shape keeps you on track: requirements, numbers, design, deep dives, then failure modes.` },
    { en: `First, {2}ask questions and write the answers down. Who uses the data, how fresh must it be, how correct, and how much is there? {3}Here, dashboards within five minutes, and revenue that matches the orders database exactly.` },
    { en: `Then, numbers. {3}Two million orders a day is about twenty three a second, perhaps a hundred and twenty at peak. Twenty events per order at a kilobyte each is forty gigabytes a day, about fifteen terabytes a year raw.` },
    { en: `Now the boxes. {1}Change data capture and an event collector {2}feed Kafka, one log for everything. {3}A stream path serves the live map in seconds. {4}A batch path lands in a lakehouse, then dbt builds the warehouse.` },
    { en: `Then the model. {4}The order fact has one row per order, partitioned by order date. Status changes get their own event fact. Restaurants are a slowly changing dimension, so old reports keep their old names.` },
    { en: `Deep dive one: is five minutes a streaming problem? Not really. {5}A micro batch every minute {6}meets it at a fraction of the cost. We keep true streaming for the live map, where seconds matter.` },
    { en: `Deep dive two: revenue to the riyal. Retries create duplicates, so {3}writes merge on order id. {5}Late events land in their real date, and the last three days are rebuilt. A daily check compares totals with the source.` },
    { en: `Last, say what breaks. {4}A broker dies, and three replicas keep the data. Consumer lag grows, and an alert fires before dashboards go stale. A bad deploy corrupts a table, and {5}we replay it from bronze.` },
    { en: `Through all of it, name the trade offs. {4}Kafka over direct reads, for replay and many consumers. Micro batch over streaming everywhere, because five minutes allows it. The reasons count for more than the boxes.` },
    { en: `We spend the first five minutes on questions and numbers, say every trade off out loud, and {5}save the last five for what breaks first.` }
  ],
  'ml-basics': [
    { en: `Machine learning learns a function from examples. {1}Feed it past orders with features like distance and hour, {3}plus the answer, late or not. {4}Without labels it can only find groups, and language models make labels from text itself.` },
    { en: `{2}Two shapes of question. {3}How many minutes will it take is regression, scored by average error in minutes. Will it be late is classification: the model gives a probability, and a threshold turns it into yes or no.` },
    { en: `Training means lowering a loss. {3}Each pass, gradient descent nudges every weight in the direction that reduces the error. {4}The learning rate sets the step size: too big and it overshoots, too small and it crawls.` },
    { en: `A model that memorizes looks perfect on training data and fails on new data. {2}Two percent training error but twenty seven on validation is overfitting. {3}More data, a simpler model or regularization close the gap.` },
    { en: `Split by time, not at random. {2}Train on January to September, tune on October, test once on November. {3}A random split lets future orders leak into training, and the score looks better than it will ever be.` },
    { en: `Leakage is the data engineer's job. {2}A feature must exist at prediction time. {3}Delivered at is the answer itself. A rating given after delivery is from the future. Even a scaler fitted on all rows leaks.` },
    { en: `Accuracy lies when one class is rare. {2}One order in a hundred is fraud, so {4}always saying not fraud scores ninety nine percent and catches nothing. Our model scores slightly lower and catches eighty of a hundred.` },
    { en: `{2}Precision asks how many flagged orders were fraud: forty percent. {3}Recall asks how much fraud we caught: eighty percent. Raising the threshold trades recall for precision, so pick it by what a miss costs.` },
    { en: `Before training anything, {5}we list what is known at prediction time, {6}split by time, and choose the metric from the cost of each mistake.` }
  ],
  'vector-search': [
    { en: `An embedding turns text into a long list of numbers, {3}where similar meaning points in a similar direction. {4}Spicy chicken wrap and shawarma land close together. Vanilla ice cream lands far away.` },
    { en: `To compare two vectors {2}we usually take the cosine of the angle between them. {4}Shawarma scores close to one, ice cream near zero. On normalized vectors, cosine, dot product and distance all give the same ranking.` },
    { en: `An embedding model is trained so related texts land close. {3}Use the same model for documents and queries, because vectors from two models cannot be compared. And chunk long documents first.` },
    { en: `Exact search compares the query with every vector. {3}Ten million items with a thousand dimensions each {4}is about ten billion multiply adds per query, and forty gigabytes in memory. {5}That does not scale.` },
    { en: `Approximate search trades a little recall for a lot of speed. {2}An IVF index groups vectors into clusters, {4}then searches only the few clusters nearest the query. {5}A match hiding in a skipped cluster is missed.` },
    { en: `{2}HNSW builds a layered graph. {3}The search enters at the sparse top layer, makes long jumps, then drops down layer by layer, {4}taking shorter hops until it reaches the nearest neighbours. It is fast, and memory hungry.` },
    { en: `Choosing an index is a trade. {3}Flat is exact but slow. IVF builds cheaply but needs retraining as data drifts. HNSW is fastest but heavy. Compression shrinks memory and costs some recall.` },
    { en: `Measure it. {2}Run sample queries through exact and approximate search, and {3}compute recall at ten. Watch tail latency. And filter by permissions inside the search, or post filtering can leave too few results.` },
    { en: `{4}We store the embedding model name next to every vector. Changing models means re embedding everything into a fresh index, testing recall, then switching over.` }
  ],
  'transformers': [
    { en: `A model never sees letters. {2}A tokenizer cuts text into tokens, {3}common words whole and rare words in pieces. Byte level tokenizers start from every possible byte, so no input is ever unknown. Limits and prices count tokens.` },
    { en: `{2}Each token becomes a vector from a learned table, {3}and its position is mixed in, since attention alone ignores word order. Most open models use rotary position encoding for this.` },
    { en: `Attention lets every token look at the others. {3}The word it builds a query, compares it with each word's key, and mixes their values by those scores. {4}Here, it attends mostly to order.` },
    { en: `One attention pattern is a head. {2}Many heads run side by side, each tracking a different relation. {3}A layer is attention plus a small feed forward network, and models stack dozens of layers.` },
    { en: `{2}Chat models are decoders with a causal mask. {4}Each token may look only at tokens before it, never the future. Trained to predict the next token everywhere at once, the model learns to continue text.` },
    { en: `There are three families. {3}Encoders see the whole input both ways and make embeddings and classifiers. Decoders generate text. Encoder decoder models read an input and write an output, as in translation.` },
    { en: `Attention compares every pair of tokens, so cost grows with the square of the context. {3}Four times the tokens means sixteen times the pairs. {4}Flash attention speeds this up by cutting memory traffic, not the pair count.` },
    { en: `Transformers beat recurrent networks for two reasons. {3}Training runs over all positions in parallel instead of one token at a time. And any token links directly to any other, so long range meaning survives.` },
    { en: `When sizing chunks or budgets, {2}we count tokens with the model's own tokenizer, never words, because every tokenizer splits text differently.` }
  ],
  'llm-training': [
    { en: `An assistant model is built in three stages. {3}Pretraining on huge amounts of text makes a base model. {4}Supervised fine tuning teaches it to follow instructions. Preference tuning makes its answers more helpful.` },
    { en: `Pretraining is next token prediction. {2}The model reads a phrase, guesses the next word, and is corrected, trillions of times. {3}No human labels are needed, which is why it scales. {4}The result only continues text.` },
    { en: `{3}Much of that work is data engineering. {5}Deduplicate, filter out spam, strip personal data, balance the mix of code and languages, and keep test benchmarks out. A model is only as good as its corpus.` },
    { en: `How much data for a given size? {4}The Chinchilla study found about twenty tokens per parameter is compute optimal. Seventy billion parameters wants about one point four trillion tokens. Many newer models train far longer.` },
    { en: `A base model asked a question may just write more questions. {3}Supervised fine tuning shows it curated conversations in a chat template, {4}and it learns to answer as an assistant.` },
    { en: `Preference tuning uses pairs, a better and a worse answer. {3}Reinforcement learning from human feedback trains a reward model, then optimizes against it. Direct preference optimization skips both and learns from the pairs directly.` },
    { en: `To adapt a model ourselves, full fine tuning updates every weight and needs a lot of memory. {2}Low rank adapters {3}freeze the base and train small extra matrices. Quantizing the frozen base to four bits shrinks it further.` },
    { en: `Fine tuning shapes behaviour better than it adds facts. {3}Missing facts like today's menus call for retrieval. Wrong format or tone calls for a better prompt first, then fine tuning. And a big model can teach a small, cheaper one.` },
    { en: `{2}We treat every training set like a production table, with a version and an owner, and we hold back a test slice the model never trains on.` }
  ],
  'llm-inference': [
    { en: `An answer is written one token at a time. {3}The model predicts a token, appends it to the input, and runs again, {4}until it emits a stop token. Long answers take longer because of this loop.` },
    { en: `{2}The first phase, prefill, reads the whole prompt in parallel and is limited by compute. It sets the time to the first token. {3}Decode then makes one token per step, limited by memory bandwidth.` },
    { en: `Each step would redo the keys and values for every earlier token. {2}The KV cache keeps them, so each step computes only the new token. {4}The cache grows with context and batch size, and fills GPU memory.` },
    { en: `{2}The context window counts everything: instructions, retrieved documents, the question and the answer. {3}Long contexts cost more, and models recall facts in the middle of a long prompt less reliably than at the start or end.` },
    { en: `The model outputs probabilities, and sampling picks one. {3}Temperature reshapes them: low makes the top choice dominate, high flattens the field. Temperature zero takes the top token, which is what extraction jobs want.` },
    { en: `Good prompts are specific. {2}Give a role and rules, a few labelled examples, and {3}an exact output schema. Letting the model reason before it answers often helps on harder tasks.` },
    { en: `For a pipeline enriching a million reviews, {3}cost is tokens. {4}Batch interfaces trade speed for a lower price. Prompt caching reuses a shared prefix. Keep outputs short, and try a smaller model first.` },
    { en: `Models still make things up. {3}Treat output like any untrusted input: {4}validate the schema, check values against allowed lists, sample some for human review, and log the prompt version with every row.` },
    { en: `For enrichment jobs {5}we use temperature zero, a strict schema, a cached shared prefix and the batch interface, and {7}we validate every row before it lands.` }
  ],
  'mlops': [
    { en: `A model in production is mostly data plumbing. {2}Pipelines compute features, {3}stores serve them, {4}a model predicts, and monitors watch it all. {5}The model code is a small box in the middle.` },
    { en: `Features come in three speeds. {3}A courier's seven day average is computed nightly. Open orders at a restaurant come from a stream. Distance is computed on demand, when the request arrives.` },
    { en: `Training rows must use feature values as they were at the order time. {3}A point in time join looks back from each order, {4}like an as of join on a type two dimension. Otherwise the future leaks in.` },
    { en: `{1}One feature, two stores. The offline store keeps every past value for building training sets. The online store keeps only the latest value per courier, served in milliseconds. {3}A materialization job copies offline to online.` },
    { en: `{2}Training serving skew fails quietly. {4}Training SQL skips cancelled orders, the serving code counts them, and the model sees different inputs in production. Define each feature once and log what was served.` },
    { en: `{1}A registry versions each model with its metrics, data snapshot and code. {3}A new version first runs in shadow, then takes a small canary share, and only then does the champion alias move to it.` },
    { en: `The world changes under the model. {2}In Ramadan, orders peak after iftar: inputs drift. {4}Traffic makes the same distance slower: the relationship itself drifts. {5}Monitor input distributions, and model error once labels arrive.` },
    { en: `{3}Retrain on a schedule, {4}or when a trigger fires: a drift alert, an error jump once true delivery times arrive, or a new city. Retraining is a pipeline too, tested and versioned like any other.` },
    { en: `{5}Every feature we build gets one definition, an event timestamp and an owner, and every training set is built with point in time joins.` }
  ],
  'llm-evals': [
    { en: `{2}A prompt tweak improved replies to angry customers {3}and broke restaurant hours, and nobody noticed for a week. Language model output varies, so exact match tests do not work. Evals measure quality before users find out.` },
    { en: `Start by reading. {2}Take forty real conversations, write down what went wrong in each, and group the notes. {3}Invented opening hours lead the list. That list, not a generic metric, tells you what to measure.` },
    { en: `{2}Turn failures into a golden set: real inputs with a clear pass rule each, versioned like code. {3}Every new production failure becomes a new case, so the set grows where the system is weak.` },
    { en: `Use code wherever you can. {2}Is the JSON valid? Did it repeat the order id? {4}Does the cited document exist? Does the generated SQL run? {5}These checks are cheap, exact and never get tired.` },
    { en: `For judgement calls, {2}another model can grade against a rubric. Keep one criterion per judge, and ask for pass or fail with a reason. {3}Judges have biases: they favour one position, longer answers, and their own model.` },
    { en: `{2}A judge needs grading too. {3}When five in a hundred outputs are bad, an always pass judge agrees ninety five percent of the time and catches nothing. {4}Check bad outputs caught and good ones passed.` },
    { en: `{2}Offline evals run the golden set in continuous integration before every deploy. {3}Online signals come after: thumbs down, escalations to a human, and experiments. {4}Offline catches the failures you foresaw, online the ones you did not.` },
    { en: `Public benchmarks measure general skill, and {2}their questions may have leaked into training data. They also saturate as models improve. Your own eval set measures your task and grows with your failures.` },
    { en: `{4}No prompt or model change ships without running the eval set, and every failure a user reports becomes a new test case.` }
  ]
});
