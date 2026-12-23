/* Module 02 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'star-schema': [
    { en: `Your boss asks one question. How much did we sell in each city, each month? The answer is in the app's database, but it's spread over ten tables, and everybody joins them a little differently.` },
    { en: `So you build a shape made for questions. In the middle goes what happened: an order was delivered. That's the fact table, and it holds the numbers you want to add up, like twenty dollars.` },
    { en: `But first, say out loud what one row is. Here, one row is one order. If you use one row for each item instead, the delivery fee gets repeated, and an order with three items counts it three times. That choice is called the grain.` },
    { en: `Around it go the things you slice by: who, where, and when. The customer, the restaurant, and the date. Those are the dimensions, and together it looks like a star.` },
    { en: `The fact doesn't repeat the restaurant's name and city. It only keeps a small number that points to them. And that number is ours, not the app's, so if the app changes its numbers, nothing breaks. That's a surrogate key.` },
    { en: `Now the question is easy. Take the orders, follow one line to the city, one line to the month, and add up. Two joins, and everybody gets the same answer.` },
    { en: `Some people split it further, and move the city into its own table. That's a snowflake. It saves a little space, but every question about cities needs one more join. So most of the time, stay with the star.` },
    { en: `Later, ratings get a fact table too, and it uses the same restaurants and the same dates. So you can put sales and ratings side by side, because a restaurant means the same thing in both.` },
    { en: `So that's the whole habit. Pick what happened, say what one row is, and put the who, the where, and the when around it.` }
  ],
  'scd': [
    { en: `A burger place moves from Riyadh to Jeddah in November. In October, it sold forty thousand dollars in Riyadh. So what should October's report say now?` },
    { en: `The easy way is to just change the city. One row, one city, done. But now October's sales show up in Jeddah, where nobody sold a single burger. You just changed the past. That's type one, and it's only good for fixing mistakes, like a typo.` },
    { en: `So keep the old row. Give it an end date, and add a new row next to it, with the new city and a new key. Now the restaurant has two versions. That's type two.` },
    { en: `And here's why it works. October's orders point to the first version, so they stay in Riyadh. November's orders point to the second one. The report is right, and nobody had to write anything special.` },
    { en: `Want to know how it looks today? Take the row marked current. Want to know how it looked on October tenth? Take the row where that day is between the start and the end.` },
    { en: `There's a smaller way too. Add one more column, the city before. That's type three. It remembers one step back, so if the place moves twice, Riyadh is gone.` },
    { en: `Who does all this work? Every night, a job compares the new data with the current rows. Is it the same? Leave it. Is it different? Close the old row, and add a new one. In dbt, that's called a snapshot.` },
    { en: `But don't use it for things that change every minute, like a courier's location, or you'll drown in versions. Keep history for the things a report will ask about later.` }
  ],
  'fact-types': [
    { en: `Omar has a wallet in the app. He adds money, he spends it, and every time, you save one row. That's a transaction fact. One row for each thing that happened, and it only grows.` },
    { en: `Then finance asks, how much was in every wallet at midnight? You could add up every payment since the beginning, but that gets slower every day. So once a day, you take a picture. One row for each wallet, each day. That's a snapshot fact.` },
    { en: `Be careful with that one. Omar had twenty dollars on Monday, twenty on Tuesday, and twenty on Wednesday. He doesn't have sixty. You can add up the wallets, but you can't add up the days.` },
    { en: `Operations has a different question. Where do orders get stuck? So you keep one row for each order, and you fill it in as the order moves. Placed, picked up, delivered. Now the time between two steps is one subtraction. That's an accumulating snapshot.` },
    { en: `And sometimes there's no number at all. Marketing wants to know who saw a banner. So the row only says who, which banner, and when. That's a factless fact, and just counting the rows gives you an answer.` },
    { en: `One more trap. If a hundred people ordered on Monday, and a hundred on Tuesday, that's not two hundred people, because some of them came back. So you have to count the people again.` },
    { en: `So how do you choose? If you ask what happened, keep every event. If you ask how much is there, take a picture. And if you ask how long it takes, follow one thing from start to end.` }
  ],
  'data-vault': [
    { en: `You work at a bank. The same customer, Sara, is in the app, in the call center, and in the card system. And every few months, somebody adds another system, and you rebuild your customer table again.` },
    { en: `So what never changes about Sara? Not her city, and not her phone. Only her customer number. So you put that number in a table by itself. That's a hub, and it almost never changes.` },
    { en: `Everything that can change hangs next to it. Her name, her city, and the time you learned it. That's a satellite. When she moves, you don't edit anything, you add a row, so the history is always there.` },
    { en: `And when Sara opens an account, the account has its own hub, and a link connects the two. A link only says, these two belong together.` },
    { en: `Now watch what happens when a new system shows up. It knows Sara by the same number. So you hang one more satellite on her hub, and that's it. Nothing you built before has to change.` },
    { en: `The price is joins. A simple question, like accounts in each city, now goes through hubs, links, and satellites. So people don't ask the vault directly. You build a star on top of it, and they use that.` },
    { en: `So is it worth it? With many systems that keep changing, and rules that say you must show where every value came from, yes. If you have three calm sources, a star by itself is simpler.` }
  ],
  'semantic-layer': [
    { en: `Monday meeting. How many active customers do we have? Marketing says two hundred and ten thousand. Finance says one hundred and seventy thousand. Same data, same morning, and two different answers.` },
    { en: `Nobody made a mistake. Marketing counts everyone who opened the app. Finance counts only people who paid. Each team wrote its own query, with its own idea of active.` },
    { en: `So you write it down one time. Active means a paid order in the last thirty days. That definition lives in one place, between the data and the tools. That's the semantic layer.` },
    { en: `Now the dashboard, the spreadsheet, and even the chatbot don't do the math themselves. They ask for active customers, and they all get the same number.` },
    { en: `Then somebody decides that cancelled orders shouldn't count. You change one line, someone reviews it, and every report is right at the same time. Nobody has to hunt through fifty dashboards.` },
    { en: `It also saves you from a classic mistake. On Monday, forty of a hundred visitors ordered. On Tuesday, three hundred of a thousand. So forty percent, and thirty percent. The average says thirty five. But really, it's three hundred and forty of eleven hundred, which is thirty one.` },
    { en: `For speed, you can also join everything ahead of time, into one wide table. That's fine, as long as you build it from the same model, and nobody starts inventing new definitions in it.` },
    { en: `So the star holds the facts, and the semantic layer holds the meaning. And next Monday, the meeting is about what to do, and not about whose number is right.` }
  ]
});
