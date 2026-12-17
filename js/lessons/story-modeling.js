/* Module 02 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'star-schema': [
    { en: `The CEO wants revenue by cuisine by month for the board, and one wrong total costs us her trust. We start from one process, orders getting delivered. In the middle goes a {0}fact table, a record of what happened.` },
    { en: `The tempting move is to start adding columns. Instead we {2,3}declare the grain, meaning what one row is. Here, one delivered order. Skip it, put the fee on every item, and a three item order counts it three times.` },
    { en: `Look at the {2}three rows. Each carries numbers we add up, like amount and tip. Amount sums across anything. An average never does, so we store total minutes and the order count, and divide in the query.` },
    { en: `Around the fact sit the {0,1,2,3,4}dimensions, the things people filter by. Each answers a plain question, like who ordered or when. The date dimension even marks the days in Ramadan, because ordering patterns change completely that month.` },
    { en: `The fact points at each dimension with a {1}surrogate key, the warehouse's own number. Key {2}two oh four stands for the app's R eighty eight. If the app renumbers, ours stays, and a moved restaurant can get a second key.` },
    { en: `Three patterns come up constantly. The {4}order number sits on the fact with no dimension of its own, a degenerate dimension. Small flags share one junk dimension. And {3}dim date plays two roles, order date and delivery date.` },
    { en: `Back to the CEO's question. Revenue by cuisine by month takes {1,2,4}two joins, date and restaurant, and {3}burgers lead November with nine point one million riyals. That shape is called a star, and analysts get it right first time.` },
    { en: `Some teams split the restaurant dimension further, moving {0,1}city and cuisine into their own tables. That's a snowflake. It saves a little space, but the same {2,3,4,5,6}report now needs three joins instead of two.` },
    { en: `Ratings and payouts {2}get facts too. When they share the same restaurant and {6}date dimensions as orders, we call those dimensions conformed. A restaurant then means one thing everywhere, so we can set two processes side by side.` },
    { en: `On a new model, we name the process and declare the grain before anyone writes a column. We {1}start with a star, snowflake only for a real reason, and averages or ratios never go in the fact.` }
  ],
  'scd': [
    { en: `On November fifteenth, a burger place {1}moves its branch from Riyadh to Jeddah. October's finance report shows forty one thousand two hundred riyals of Riyadh sales. What should it say once the restaurant lives in Jeddah?` },
    { en: `The easy fix is type one, {0}overwrite the city. One row per restaurant, simple to load. But October's Riyadh sales now show under {2}Jeddah, and Riyadh {3,4,5,6}drops to zero. We keep type one for corrections, like a typo.` },
    { en: `Type two keeps the history instead. The {3}old Riyadh row gets an end date of November fourteenth and stops being current. A new row appears beside it, with a new key, five eight eight, and the city Jeddah.` },
    { en: `The fact table does the work. October's orders {0,1}carry key two oh four, the Riyadh version, and November's carry five eight eight. Riyadh's October total {2,3}reads forty one thousand two hundred riyals, with no special logic in the report.` },
    { en: `For today's version, filter on the current flag. For a past date, check it {1}falls between the start and end dates. Open rows get a far future end, nine nine nine nine, so that check never meets an empty value.` },
    { en: `Type three takes another route and adds a {0}previous city column to the same row. That's {1,2}one step of history. It's handy for one before and after comparison, but a restaurant that moves twice loses its first city.` },
    { en: `Finance wants both views at once: October under Riyadh, and also everything under the city it's in today. Type six does that. Each type two row {0}keeps its historical city and gains a {3}current city column, updated on every version.` },
    { en: `The daily {2,3}load compares each incoming row's hash to the current one. A changed row {4}closes the old version and adds a new one. dbt snapshots do this, but leave the current row's end date empty unless configured.` },
    { en: `We keep type one for corrections and type two wherever a {1,2}report must be right as of the day. Fast movers like a driver's live rating go in a fact or a banded mini-dimension, Kimball's type four, never type two.` }
  ],
  'fact-types': [
    { en: `Finance wants every wallet's balance at midnight, like wallet seventeen's five hundred forty riyals. Our only fact table holds one row per delivered order. Operations also wants minutes from placed to delivered, and that table can't answer either.` },
    { en: `The fact we know best is the {2}transaction fact. One {1}row per event at the finest level, like {3,4}each item in each order. It only grows, and every number adds up. Most of our facts look like this.` },
    { en: `Summing millions of transactions each time finance asks is far too slow. A {0}periodic snapshot writes the state {1,2}at midnight instead. One row per wallet per day, so {3,4}wallet seventeen gets a row even on quiet days.` },
    { en: `A balance is semi-additive. Adding every wallet on one day gives total money held. Adding wallet seventeen across three days gives {2}one thousand two hundred twenty, which means nothing. Over time we take the last value or the average.` },
    { en: `Some numbers don't add. Twelve hundred, eleven hundred and a thousand daily customers {4}sum to thirty three hundred, but only two thousand fifty different people ordered. Keep the ids, or a HyperLogLog sketch, and recount. Ratios work the same way.` },
    { en: `Operations gets an {0,2,3}accumulating snapshot, one row per order that updates as each milestone lands. Order one oh one is {1,4}picked up, the row fills in, and pickup to delivery becomes one subtraction, nineteen minutes.` },
    { en: `Marketing asks who saw a promo banner, a question with no measure at all. A {0,2,3}factless fact holds only keys, like {4}customer seventeen saw promo fifty. Match those rows against orders to find who saw it and never ordered.` },
    { en: `Before building a fact table, we say out loud what one row is, then pick the type that matches it. And we never sum a balance across days.` }
  ],
  'data-vault': [
    { en: `A bank keeps the same customer in dozens of systems, and the systems keep changing. Redesign the star every time one shows up, and that's all the team ever does. Data Vault was built for that mess.` },
    { en: `Its backbone is the hub. A hub holds only the business key, like the {0,1}customer number, plus {2}when and where we first saw it. Nothing descriptive goes in, so hubs almost never change.` },
    { en: `Name, city and tier go in {1}satellites hanging off the hub. When the customer's {2,3}city changes, the satellite gets a new row with its load time, so history builds up. Usually there's one satellite per source system.` },
    { en: `Relationships go in {0}links, like this customer placed {1,2,3}this order. A link is many to many from day one. If the business later lets two customers share an order, nothing in the model breaks.` },
    { en: `Then the call center's CRM {0,1,4}arrives with the same customers, matched on the same customer number. In a star we'd redesign the customer dimension. Here we hang {2,3,5}one more satellite on the existing hub, and nothing that exists changes.` },
    { en: `The catch is joins. Even a simple question needs many, so analysts rarely query the vault directly. It's the integration layer, with {0,1,2}star marts on top, the vault as silver and the marts as gold.` },
    { en: `We reach for Data Vault when many changing sources must fit together with a full audit trail, as in banks and telecoms. A product team with a handful of sources does fine with a star.` }
  ],
  'semantic-layer': [
    { en: `Monthly meeting. Marketing says {3}two hundred ten thousand active customers, finance says one hundred seventy thousand, data science says one hundred ninety. Same star schema underneath. Each team wrote its own SQL with its {4,5}own idea of active.` },
    { en: `The meeting burns an hour arguing about numbers and decides nothing. The obvious fix is to ask analysts for more careful SQL. All three queries are already correct for their own definition, so careful SQL changes nothing.` },
    { en: `We write active down once, in a {0,1,2}semantic layer between the warehouse and the tools. Active means a paid order in the last thirty days. Every tool {3,4,5}asks it, and all three {6,7,8}get about one hundred seventy eight thousand.` },
    { en: `Then the business decides cancelled orders shouldn't count. We {2,3}change one file, it goes through review like any code, and every dashboard {4,5,6,7}updates the same day. Nobody hunts through fifty reports.` },
    { en: `Ratios trip teams up. Monday converts forty of a hundred visits, Tuesday three hundred of a thousand. {0}Averaging the two rates says thirty five percent. The {1}semantic layer divides the totals, three forty over eleven hundred, about thirty one.` },
    { en: `Some dashboards need raw speed, so teams join the fact with every dimension ahead of time, into {1,2,3}one big table. That's fine as an output built from the star. Trouble starts when it replaces the model.` },
    { en: `We model the star first and give each metric one definition in the semantic layer for every tool to read. Those definitions get reviewed and tested like any other code.` }
  ]
});
