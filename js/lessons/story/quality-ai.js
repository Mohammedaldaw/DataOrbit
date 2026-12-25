/* Module 06 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'data-quality': [
    { en: `Every morning, your boss opens the sales number. Today it says two million dollars, twice as much as yesterday. Everyone is happy for ten minutes, and then someone looks closer. The orders are all in there twice.` },
    { en: `An empty dashboard is annoying. But a wrong one is worse, because people believe it. And after that, they don't believe the next one either.` },
    { en: `So between loading and showing, you put a gate, with a few simple questions. Is the order number unique? Is anything empty? Is the status one we know? Does every order have a real customer?` },
    { en: `Tonight, two hundred orders came twice, so the first question fails. What now? If it makes the number wrong, stop. The boss sees yesterday's number, and you get a message.` },
    { en: `But don't stop everything for three bad rows. Put those on the side, with the reason, and let the good ones through. You can fix them in the morning.` },
    { en: `Some problems have no bad rows at all. Today, only a tenth of the orders arrived, and every one of them is perfect. So also compare with a normal day. Is it on time? Is it about as many as last Tuesday?` },
    { en: `And the best fix is at the beginning. You agree with the app team on what the data looks like. That's a data contract. If they rename a column, their own test fails, before it ever reaches you.` },
    { en: `So check it where it's made, check it again before people see it, and make sure you find the mistake before your boss does.` }
  ],
  'governance-security': [
    { en: `A new analyst joins the team. On the first day, they open the customers table, and there's everything. Sara's phone number, Omar's national ID. They only wanted to count orders by city.` },
    { en: `So first, find out what you have. A catalog is a list of all your tables, what's in them, and who owns them. It can also look through new tables, and put a tag on anything personal.` },
    { en: `Then decide who sees what. Not for every single person, because that never ends. You make roles. Analysts get this, support gets that. When somebody changes jobs, you change their role, and that's all.` },
    { en: `Now the same table looks different. The analyst sees Sara's phone as stars. Support sees the real number, because they have to call her. One table, one rule, and no copies. That's masking.` },
    { en: `You can hide rows too. The Jeddah team sees orders from Jeddah, and the Riyadh team sees Riyadh. That's row level security.` },
    { en: `Sometimes you don't need the phone at all, only something that's always the same for one person, so you can still join. Then you replace it with a code, made with a secret key. Without the secret, anyone could try every phone number, and find the match.` },
    { en: `And write down who looked at what. That's the audit log. If something leaks, it's the first thing everybody will ask for.` },
    { en: `But the safest data is the data you don't have. So delete it when you don't need it anymore. And when Sara asks you to forget her, find her in every copy, and the backups too.` }
  ],
  'mcp-ai': [
    { en: `It's eight in the morning, and the sales dashboard is empty. You ask an AI assistant why. It's smart, but it can't see your data, or your jobs. So it guesses.` },
    { en: `You could copy and paste things into the chat all morning. Or you give it a way to look for itself. That's what MCP is for. The Model Context Protocol, one standard plug between AI and your tools.` },
    { en: `Each tool gets a small server. One for Airflow, one for the warehouse, and one for your code. And each server says, here's what I can do. List the jobs, run a query, read a file.` },
    { en: `Now ask again. First, it looks at last night's jobs. One of them is red. The check on the silver table found zero rows.` },
    { en: `So it runs a query. Bronze has yesterday's orders, and silver has none. The problem is between those two.` },
    { en: `Then it reads the code. Yesterday, somebody renamed a column. Order status is now just status, and silver still asks for the old name. That's it. It writes the fix, and sends it to you.` },
    { en: `It doesn't put it live by itself. It can only read the data, it can't see anything personal, everything it does is written down, and a person presses the button. Think of a new colleague, on the first day.` },
    { en: `And be careful with what it reads. A text inside your data can say, delete everything. For the assistant, that has to stay data, and never become an order.` },
    { en: `So it did the searching, and you made the decision. And it works best when your tables have clear names, and good descriptions.` }
  ],
  'ai-workflow': [
    { en: `You ask an AI for a query, revenue for each day. Two minutes later, you have it. It runs, it looks good, and it says forty thousand dollars. The real number is twenty thousand.` },
    { en: `What went wrong? It never saw your tables. So it didn't know that one order can have two payments, and when it joined them, every order was counted twice.` },
    { en: `So show it first. Give it the real tables and columns, the rules your team follows, and one good example from your own project. Most of the guessing stops right there.` },
    { en: `Then ask for a plan before any code. Which tables, what is one row, which joins, which tests. Reading a plan takes a minute. Finding the mistake later takes a day.` },
    { en: `Build it in small steps, and let tests decide, not how sure it sounds. Is every order there once? Does the total match the source? If not, it's not done.` },
    { en: `And read it yourself, the way you'd read a colleague's work. Look at the joins, the time zones, the empty values, and the price of the query. It took twenty minutes, not two, but now it says twenty thousand.` },
    { en: `Some things it's really good at. It explains an old query that nobody understands, it moves SQL from one database to another, and it writes the descriptions you never had time for.` },
    { en: `And some rules never change. Customer data only goes into tools your company has approved. And nothing goes live, until a person has checked it.` },
    { en: `So the typing is faster now. The part that's left is yours: knowing what the number should mean, and noticing when it's wrong.` }
  ],
  'ai-data-pipelines': [
    { en: `Omar's dinner is fifty minutes late. He asks the support chatbot for his money back, and it says, sure, you get a full refund. But that's not your rule. The bot never read your rules. It just sounded sure.` },
    { en: `A bigger model won't know your rules either. So before it answers, you look up the right page, and hand it over. That's retrieval augmented generation, or RAG. And finding the right page is a data job.` },
    { en: `First, collect the pages: the help articles, the rules, the old questions. Throw away the outdated ones, and take out the names and phone numbers.` },
    { en: `Then cut them into pieces, a few paragraphs each. If a piece is too big, the answer gets lost in it. If it's too small, it doesn't mean anything by itself. And keep the title on every piece.` },
    { en: `How do you find the right piece? Each one is turned into a list of numbers, so that texts with a similar meaning end up close to each other. That's an embedding, and you save them in a vector store.` },
    { en: `Now Omar asks again. His question gets numbers too, and you take the three closest pieces. One of them says, over forty five minutes late, the delivery fee comes back. And that's what the bot tells him, with a link.` },
    { en: `But numbers like this are bad with exact words, like an error code. So you also do a normal word search, and put both results together.` },
    { en: `And then the rule changes. So the pipeline has to notice, cut that page again, replace the old pieces, and remove what was deleted. It's the same work as any other pipeline.` },
    { en: `How do you know it's good? Keep fifty real questions, with the right answers, and run them after every change. And when the bot is wrong, look at the pieces it got, before you blame the model.` }
  ]
});
