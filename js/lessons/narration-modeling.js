/* Module 02 narration (EN + Saudi AR), per docs/narration-style.md. */
DE_NARRATE({
  'star-schema': [
    { en: `Dimensional modeling starts with one business process, not with tables. For the delivery app, the process is orders getting delivered. In the middle you put a fact table, which records things that happened and can be measured.` },
    { en: `Before you add a single column, decide what one row means. Here, one row is one delivered order. Teams skip this and pay for it: if rows were order items and you also stored the delivery fee on each item, a three-item order would count the fee three times.` },
    { en: `The fact table holds the numbers you add up: amount, delivery minutes, tip. Amount adds up across anything. Average delivery time doesn't, so never store an average. Store total minutes and the number of orders, and divide when you query.` },
    { en: `Around the fact sit the dimensions, the context people filter by: who ordered, from which restaurant, which driver, and when. The date dimension even knows which days fall in Ramadan, which matters because ordering patterns change completely.` },
    { en: `The fact points to each dimension with a surrogate key, a small number the warehouse generates. It stays stable even when the app changes its own IDs, and it lets one restaurant have several versions over time, which you'll need when restaurants move.` },
    { en: `A fact in the middle with flat dimensions around it is a star schema. Revenue by cuisine by month is two joins: one to the date, one to the restaurant. Analysts can write it correctly on the first try, and the engine runs it fast.` },
    { en: `A snowflake schema splits the dimensions further. City and cuisine move out of the restaurant table into their own tables. You save a little space, but the same report now needs four joins, and every extra join is one more chance to get the numbers wrong.` },
    { en: `When orders, ratings and driver payouts all use the same restaurant and date dimensions, those are called conformed dimensions. That's what lets you put two processes side by side and trust that a restaurant means the same thing in both.` },
    { en: `Pick the process, decide what a row means, then add the dimensions and the measures. Use a star by default, and only snowflake when you have a real reason. And keep averages and ratios out of fact tables.` }
  ],
  'scd': [
    { en: `On November fifteenth, a burger restaurant moves its branch from Riyadh to Jeddah. Restaurants move, customers change segments, drivers switch shifts. It's rare, but it keeps happening. So what should October's sales report say about that restaurant's city?` },
    { en: `The simplest option, type one, overwrites the city. It's one row per restaurant and easy to load. But October's Riyadh sales now show up under Jeddah, and last month's finance numbers change by themselves. Use it for corrections, like a typo in a name.` },
    { en: `Type two keeps the history. Instead of overwriting, you close the old row by giving it an end date and marking it as not current, then add a new row with a new key and the new city.` },
    { en: `This is why it works. October's orders were loaded with key two oh four, the Riyadh version. November's orders use key five eight eight, the Jeddah version. Every month reports the right city without any special logic in the report.` },
    { en: `To get today's version, filter on the current flag. To get the version on a past date, check that the date falls between the start and end dates. Open rows use a far-future end date, like nine nine nine nine, so you never have to handle empty values.` },
    { en: `Type three adds a previous city column to the same row. It keeps exactly one step of history. It's handy for a one-off comparison, like before and after a new regional structure, but it can't follow a restaurant that moves twice.` },
    { en: `Loading type two means comparing incoming rows with the current ones, usually through a hash of the columns you track. Unchanged rows are skipped, and changed ones close the old version and insert a new one. dbt snapshots do this for you.` },
    { en: `Use type one for corrections and type two whenever a report has to be right as of the day things happened. Never put something that changes several times a day, like a driver's live rating, into type two. The table would explode. Track that as a fact instead.` }
  ],
  'fact-types': [
    { en: `So far every fact table recorded events, one row per delivered order. But the business also asks how much money sat in every wallet each night, or how long each order spent between placed and delivered. Those need different kinds of fact tables, and there are four worth knowing.` },
    { en: `A transaction fact is the common one: one row per event at the finest level, like each item in each order. Rows only get added, the table grows fast, and every number in it adds up. Most of your fact tables will look like this.` },
    { en: `A periodic snapshot records a state at fixed times, like every wallet's balance at midnight. One row per wallet per day, even on days when nothing happened. You can't rebuild that by adding up millions of transactions every time someone asks.` },
    { en: `Careful with balances. Adding up every wallet on one day makes sense, that's total money held. Adding up one wallet across three days, five forty plus three forty plus three forty, means nothing. Over time, take the last value or the average.` },
    { en: `An accumulating snapshot follows a process with clear milestones: placed, accepted, picked up, delivered. There's one row per order, and that row gets updated as each milestone happens. Time from pickup to delivery becomes a simple subtraction.` },
    { en: `A factless fact has no numbers at all, only keys saying something happened: this customer saw this promo banner on this day. Counting those rows tells marketing who saw the offer but never ordered, which is how campaigns get measured.` },
    { en: `Events get a transaction fact, states over time get a periodic snapshot, processes with milestones get an accumulating snapshot, and coverage with nothing to measure gets a factless fact. And whatever you do, don't add a balance up across days.` }
  ],
  'data-vault': [
    { en: `Big organizations, banks and telecoms especially, have dozens of systems describing the same customer, and those systems keep changing. Redesigning a star schema every time a new one shows up gets painful fast. Data Vault is a modeling style built for that situation.` },
    { en: `A hub holds only the business key of something important, plus when and where it was first seen. For customers, that key might be the phone number, and nothing else. Hubs almost never change, so they're the stable backbone of the model.` },
    { en: `Everything descriptive, like name, city and tier, lives in satellites hanging off the hub. Every change adds a new satellite row with the time it was loaded, so history is kept automatically. You usually have one satellite per source system.` },
    { en: `Relationships between hubs go in link tables, like this customer placed this order. Links allow many to many from the start, so if the business later decides an order can be shared between two customers, nothing in the model breaks.` },
    { en: `Now the call center's CRM arrives with the same customers. In a star schema you'd redesign the customer dimension. Here you add one satellite to the existing hub. Nothing that already exists changes, and both sources line up on the same business key.` },
    { en: `Querying a data vault directly takes a lot of joins, so analysts rarely do. It works as the integration layer in the middle, and you build star schema marts on top for reporting. Think of the vault as silver and the stars as gold.` },
    { en: `Hubs hold business keys, links hold relationships, and satellites hold descriptive history. Reach for Data Vault when you're integrating many changing sources and need a full audit trail. A single product team with a few sources is usually fine with a star schema.` }
  ],
  'semantic-layer': [
    { en: `In the monthly meeting, marketing says two hundred ten thousand active customers, finance says one hundred seventy thousand, and data science says one hundred ninety thousand. All three queried the same star schema. Each team just wrote its own idea of what active means.` },
    { en: `So the meeting spends an hour arguing about numbers instead of making decisions. Better SQL won't fix this. What fixes it is agreeing on one definition per metric, writing it in one place, and making every tool use that place.` },
    { en: `That place is the semantic layer, between the warehouse and the tools. Active customer is defined once in code: at least one paid order in the last thirty days. Power BI, Excel and notebooks all ask the semantic layer, so they all get the same answer. dbt's semantic layer and Cube are common choices.` },
    { en: `When the business decides cancelled orders shouldn't count, you change the definition in one file. It goes through review like any other code, and every dashboard updates the same day. Nobody hunts through fifty reports.` },
    { en: `Some dashboards need raw speed, so teams build one big table: the fact already joined with all its dimensions, with no joins left at query time. That's fine as an output generated from the star schema. It's a problem when it replaces the model.` },
    { en: `Model in a star schema, define every metric once in a semantic layer, and let all the tools read from it. Build wide tables only where speed requires them, and treat metric definitions like code, with review and tests.` }
  ]
});
