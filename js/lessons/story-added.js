/* Narration for the lessons added in the 2026-12 upgrade (foundations3.js, storage NoSQL, AI foundations, interviews).
   docs/narration-style.md and docs/build-spec.md rules. English only. One line per step; {n} = cue for action n. */
DE_NARRATE({
  'sql-patterns': [
    { en: `In a SQL interview, the questions always sound new. But most of them are one of five shapes. See the shape, and half the query writes itself.` },
    { en: `The first one is the top few in each group, like the top two restaurants in every city. Rank them inside each city, by sales, and keep rank one and two.` },
    { en: `Then ask what to do with ties, because rank keeps both, and row number drops one.` },
    { en: `The second is removing copies. A load ran twice, so one order is here twice. Number the rows for each order, newest first, and keep number one. It's the same move as before.` },
    { en: `The third is streaks. How many days in a row did Omar order? Number his days, then take that number away from the date.` },
    { en: `Days in a row give the same answer, so group by it, and there are his streaks, three days, and then two.` },
    { en: `The fourth is sessions, where one visit ends and the next begins. Lag tells you how long since the last tap. If it's more than thirty minutes, write a one, and add up the ones as you go. Now every tap has its visit number.` },
    { en: `And the last one is, do people come back? Put everyone in the month of their first order. October brought a thousand new customers. A month later, four hundred and twenty ordered again, so forty two percent came back.` },
    { en: `Did you notice? Almost all of them start the same way. Put the rows that belong together, sort them, and then number them, rank them, or look one back. That's a window function every time.` },
    { en: `So in the interview, say the shape out loud, ask about ties and empty values, and then write.` }
  ],
  'join-algorithms': [
    { en: `When you write a join, you say what you want, not how to get it. The database picks the how, and the same join can take a second or an hour. It really has three ways to do it.` },
    { en: `The first is the simplest. Take an order, and look up its restaurant. Then the next order, and the next. That's a nested loop. For three orders, it's perfect. For ten million, that's ten million lookups.` },
    { en: `The second way gets ready first. It takes the small table, and puts every restaurant in a numbered box, in memory. Then the orders stream past, and each one goes straight to its box.` },
    { en: `That's a hash join, and it's great for big tables that aren't sorted.` },
    { en: `The third way needs both sides sorted. Put one finger on each list. If they match, keep the pair. If one is behind, move it forward. You read each list once, and that's a merge join.` },
    { en: `So how does the database choose? It guesses. It thinks fifty orders will come, so it picks the nested loop. But forty eight thousand show up, and now it's doing forty eight thousand lookups.` },
    { en: `The method wasn't wrong. The guess was.` },
    { en: `You can see that guess. Write explain analyze in front of your query, and it shows what it expected, next to what it really got. Find the line where those two are furthest apart, and refresh the statistics for that table. That's often the whole fix.` },
    { en: `So, a few rows and an index, that's a nested loop. Big and not sorted, that's a hash join. Already sorted, that's a merge join.` },
    { en: `And Spark does the same thing on many machines. A small table gets copied to everyone and hashed, and two big ones get shuffled, sorted, and merged.` }
  ],
  'isolation-mvcc': [
    { en: `You already know the I in ACID, isolation. Two people use the database at the same moment, and the question is, how much do they see of each other? It isn't on or off. It's a dial, and you choose where to set it.` },
    { en: `Here's what can go wrong. A refund changes Omar's balance from thirty dollars to fifty, but it isn't finished yet. A report reads fifty. Then the refund gets cancelled. The report saw money that never existed. That's a dirty read.` },
    { en: `Here's another one. You read the balance, and it's thirty. Somebody else spends ten. You read it again, in the same transaction, and now it's twenty. The answer changed while you were working. That's a non repeatable read.` },
    { en: `So how does Postgres stop that without making everybody wait? It never overwrites the row. It writes a new version, and keeps the old one. If you started earlier, you keep seeing the old one.` },
    { en: `That's called MVCC, and it means readers don't wait for writers.` },
    { en: `But there's one problem that versions can't catch. The city always needs one courier on shift, and right now there are two. Both ask to go home at the same moment. Each one checks, sees the other one working, and leaves.` },
    { en: `Now there's nobody. Two good decisions, one broken rule. That's write skew.` },
    { en: `For that, you turn the dial all the way up, to serializable. The database remembers what each one read, sees that they clash, and stops one of them. That one has to try again, so your code needs to be ready for it.` },
    { en: `So start with read committed. It's what Postgres gives you, and it already stops dirty reads. If one report needs the same answer from start to finish, use repeatable read. And if a rule depends on many rows, use serializable.` },
    { en: `The higher you go, the safer it gets, and the more often you'll have to try again.` }
  ],
  'nosql-models': [
    { en: `Omar taps add to cart. Behind that one tap, the app has to save a cart, show a menu, and follow a courier who sends a location every few seconds. That's three very different shapes of data.` },
    { en: `A cart is easy. You always know whose cart it is, so you store it under one key, Omar's number, and get it back with the same key. That's a key value store. It's very fast, but ask who has a shawarma in the cart, and it can't tell you.` },
    { en: `A menu has sections, items, and prices, and you always show all of it together. So you save it as one document, and the whole page is one read. That's a document store.` },
    { en: `The locations are a flood. That's too much for one machine, so you spread them over many. The courier and the day decide which machine, and inside, the locations stay sorted by time. That's a wide column store, like Cassandra.` },
    { en: `Notice what happened. We started from the question, and shaped the data to fit it. There are no joins to help you later, so a new question often means a second table with the same data.` },
    { en: `And when the question is about connections, like who invited who, you store the links themselves, and you just follow them. That's a graph database.` },
    { en: `So how does Cassandra take so many writes? It never goes looking for the old value. It notes the write in a log, keeps it sorted in memory, and when the memory is full, it saves a new file. That's called an LSM tree.` },
    { en: `The price comes when you read, because the answer could be in several files. So in the background, the files get merged, and only the newest value is kept. That's compaction.` },
    { en: `So which one do you pick? Start with Postgres, because it handles more than people think. Move to one of these when you have a question, or a flood, that it really can't keep up with.` }
  ],
  'system-design': [
    { en: `The interviewer says, design the data platform for our food app. That's it. And you have forty five minutes. Don't draw anything yet.` },
    { en: `Ask first. Who uses it? Finance, and a live map. How fresh does it have to be? Five minutes for the dashboards, and seconds for the map. And can it be wrong? No, sales have to match, to the dollar.` },
    { en: `Then do a little math, out loud. Two million orders a day is about twenty three every second, and maybe a hundred and twenty at dinner. Each order makes about twenty small events, so that's forty gigabytes a day. Big, but not scary.` },
    { en: `Now draw. Orders come out of the app's database, with CDC. Courier locations come from the phones. Both go into Kafka, one place where everybody can read.` },
    { en: `From there, two roads. A fast one goes to the live map. And a calm one goes to the lake, gets cleaned, and ends up in the warehouse, where finance opens its dashboard.` },
    { en: `Then go deeper in one place. Do the dashboards need streaming? Five minutes is not seconds. So a small batch every minute is enough, and it's cheaper. Say that out loud, because that's what they want to hear.` },
    { en: `How do you make sales match? Messages can come twice, so you merge on the order number. Some come late, so you rebuild the last three days every night. And then you compare the total with the app.` },
    { en: `Then break it yourself, before they do. A Kafka machine dies? There are three copies. The readers fall behind? You get a message. Bad code went live? Run it again from the raw data.` },
    { en: `So ask, count, draw, go deep, and break it. The boxes are the easy part. What they remember is that you said why.` }
  ],
  'ml-basics': [
    { en: `Will this order be late? You could write rules. If it's far, and it's raining, then yes. But there are too many rules. So instead, you show a computer thousands of old orders, and which ones were late, and it finds the pattern.` },
    { en: `What it looks at are the features: the distance, the hour, the weather. What you want to know is the label: late, or not late. And what it learns from them is the model.` },
    { en: `How does it learn? It guesses, it sees how wrong it was, and it changes its numbers a little. And then again, thousands of times, until the mistake stops getting smaller.` },
    { en: `But it can cheat. It can remember every old order by heart. Then it's perfect on the old ones, and useless on tomorrow's. That's called overfitting.` },
    { en: `So you hide some orders from it. It learns from January to September, and you test it on October. Not a random mix, because tomorrow is always after today.` },
    { en: `Here's where you come in. Somebody adds the delivery time as a feature, and suddenly the model is perfect. Of course it is, you just told it the answer. When the order comes in, that number doesn't exist yet. That's leakage.` },
    { en: `And don't trust ninety nine percent. If one order in a hundred is fraud, a model that always says no is right ninety nine times, and it never catches anything.` },
    { en: `So ask two better questions. When it says fraud, how often is it right? That's precision. And of all the fraud, how much did it catch? That's recall. When one goes up, the other usually goes down.` },
    { en: `So choose by what hurts more: bothering a good customer, or missing a thief.` }
  ],
  'vector-search': [
    { en: `Omar types, spicy chicken wrap. Your menu has a shawarma with hot sauce, and that's exactly what he wants. But not one word matches. So a normal search finds nothing.` },
    { en: `So you compare meaning, instead of words. A model turns every dish into a list of numbers. You can think of it as a place on a map, where similar things are close together. That's an embedding.` },
    { en: `His search gets a place on the same map. And right next to it is the shawarma. The ice cream is far away. So searching just means, who's closest?` },
    { en: `One thing to remember. The same model has to draw the map for both. Two models draw two different maps, and a place on one means nothing on the other.` },
    { en: `With a hundred dishes, you just check them all. With ten million, that's ten million comparisons for every single search. It's correct, but it's slow.` },
    { en: `So you cheat a little. You put the dishes into groups, and you only look inside the closest group. That's an IVF index. It's much faster, but if the best one is just across the border, you miss it.` },
    { en: `Or you connect every dish to its neighbors, and you walk. First big jumps, then small steps, until nobody is closer. That's HNSW. It's very fast, but it needs a lot of memory.` },
    { en: `So how much are you missing? Take some searches, check everything the slow way, and compare. If the fast one finds nine of the real ten, your recall is ninety percent.` },
    { en: `And save the name of the model next to the numbers. Because the day you change the model, you draw the whole map again.` }
  ],
  'transformers': [
    { en: `How does a chatbot understand a sentence? Take this one. The courier took the order because it was ready. What was ready? You know right away that it's the order. The computer has to work that out.` },
    { en: `First, it cuts the text into small pieces, called tokens. Common words stay whole, and rare ones get cut up. It's also how you pay, because models count tokens, not words.` },
    { en: `Then each token becomes a list of numbers, which stands for its meaning. And it also gets its place in the sentence, because the dog bites the man is not the same as the man bites the dog.` },
    { en: `Now the clever part. Every token looks at the others, and asks, who matters to me? The word it looks at courier, and at ready, and most of all at order. So it takes in some of that meaning. That's attention.` },
    { en: `And it doesn't look only once. Many of these looks happen side by side, and each one can notice something different. Then the whole thing is repeated, layer after layer, and each layer builds on the one before.` },
    { en: `A chatbot has one more rule. A token can only look back, never forward, because the job is to guess what comes next. The courier took the, what? Order. And then the next one, and the next one.` },
    { en: `But there's a price. Everybody looks at everybody. So if the text is twice as long, that's four times as many looks. That's why long texts are slow, and expensive.` },
    { en: `Why did this win? Older models read one word after the other. This one learns from all of them at the same time, so you can train it on thousands of chips. And the first word can talk directly to the last one.` },
    { en: `So that's a transformer. Cut the text into tokens, let them look at each other, and repeat.` }
  ],
  'llm-training': [
    { en: `Where does a chatbot come from? It goes to school three times. First it learns language, then it learns to answer, and then it learns what a good answer is.` },
    { en: `The first school is simple. Take a huge amount of text, hide the next word, and let it guess. Was it wrong? Change its numbers a little. Do that trillions of times. That's pretraining, and nobody has to write the answers, because the text is the answer.` },
    { en: `And a lot of this is a data job. The internet is full of copies, spam, and private things. You remove those, you mix in good books and code, and you keep the exam questions out, or you can't test it later.` },
    { en: `What comes out can write, but it doesn't help you. Ask it, how do I reset my password? And it might just write three more questions, because that's what often comes next on the internet.` },
    { en: `So in the second school, people show it thousands of good conversations. A question, and then a good answer. That's fine tuning, and now it answers you.` },
    { en: `In the third school, it writes two answers, and somebody picks the better one. After many of those, it learns what people prefer. That's preference tuning.` },
    { en: `Can you teach it something yourself? Yes, and you don't have to change all of it. You freeze the big model, and train a small extra piece next to it. That's called LoRA.` },
    { en: `But don't use that to teach it facts, like today's menu. For facts, look them up, and hand them over. Fine tuning is for how it answers: the style, and the format.` },
    { en: `So language, then answers, then taste. And at every step, what comes out is only as good as the data you put in.` }
  ],
  'llm-inference': [
    { en: `You ask a chatbot something, and the answer appears word by word. That's not for show. It really writes one token, looks at everything again, and writes the next one.` },
    { en: `So there are two parts. First it reads your question, all at once. That's the short wait at the beginning. Then it writes, one token at a time. That's why a long answer takes a while.` },
    { en: `Looking at everything again sounds slow, and it would be. So it keeps notes about every token it already read, and only works on the new one. That's the KV cache. But those notes fill up the memory of the graphics card.` },
    { en: `And there's a limit to how much fits. Your rules, the documents, the question, and the answer all share one window. Don't throw everything in, because things in the middle of a long text get overlooked more easily.` },
    { en: `How does it pick the next word? It has a list, with a chance for each one. With a low temperature, it takes the top one almost every time. With a high one, it takes more risks. For data work, keep it low.` },
    { en: `So say you want to sort a million reviews into happy and unhappy. Tell it exactly what you want, show it a few examples, and say what the answer has to look like.` },
    { en: `You pay for tokens, so keep the answers short. Put the part that never changes first, so it can be reused. And if it can wait, send it as a batch, which is often half the price.` },
    { en: `And then check it, like any data that comes from outside. Is it one of the words you allowed? Does the review number exist? If not, put it on the side.` },
    { en: `So it's just one more step in your pipeline. A clever one, but it still needs a gate behind it.` }
  ],
  'mlops': [
    { en: `Your model works great on your laptop. It knows which orders will be late. Now it has to do that in the app, for every order, in a few milliseconds. And that's mostly a data job.` },
    { en: `The model needs its numbers. This courier's average time, how busy the restaurant is right now, and the distance. The first one, you work out every night. The second has to be live. And the third, you work out when the order comes in.` },
    { en: `So you keep them in two places. One keeps every old value, and you use it for training. The other keeps only the newest, and answers in milliseconds. Together, that's a feature store.` },
    { en: `Training has a trap. For an order from March third, you need the courier's average as it was on March third, not today's. Otherwise, the model learns from the future. That's a point in time join.` },
    { en: `And here's one that hurts. In training, the average leaves out cancelled orders. In the app, somebody wrote it again, and counts them. No error, just a model that's quietly worse. So write it once, and use it in both.` },
    { en: `You also don't just swap a model. First, the new one runs in the shadow. It guesses, but nobody uses it. Then it gets five percent of the orders. And if that goes well, it gets all of them.` },
    { en: `Then the world changes. It's Ramadan, and everybody orders after sunset. The model has never seen that, so it gets worse. That's drift. So you watch what goes in, and how often it's right.` },
    { en: `And when it gets worse, you train it again, with new data. That's a pipeline too, with the same tests as the others.` },
    { en: `So the model is one small box. And everything around it is yours.` }
  ],
  'llm-evals': [
    { en: `You change one sentence in your chatbot's instructions, so that it's nicer to angry customers. It works. But now, it also tells people the wrong opening hours. And nobody notices for a week.` },
    { en: `With normal code, a test would catch that. But a chatbot can say the same thing in many ways, so you can't just compare the text. You need another way to ask, is this still good?` },
    { en: `Start by reading. Take forty real conversations, and write down what went wrong. You'll see the same few problems again and again. Those are the ones to measure.` },
    { en: `Then turn each one into a test. A real question, and a rule for what a good answer must have. Like, it has to say ten o'clock. That's your eval set. And every new mistake becomes a new test.` },
    { en: `Check what you can with plain code. Is the order number right? Does that page really exist? Does the SQL run? That's cheap, and it never gets tired.` },
    { en: `For things like, was it polite, you can ask another model. Give it one clear question, and only two answers: pass, or fail.` },
    { en: `But check the judge too. If ninety five of a hundred answers are good, a judge who always says pass is right ninety five times, and useless.` },
    { en: `Run all of it before every change goes live. And after that, keep watching real people: the thumbs down, and how often they ask for a human. Your tests find the mistakes you know. People find the others.` },
    { en: `So next time you change one sentence, you'll know in a few minutes what it broke, and not after a week.` }
  ]
});
