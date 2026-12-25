/* DataOrbit modeling lab content: one flat table per exercise, and the tables it should become (js/labs/model-lab.js shows
   them, js/labs/model-check.js judges them from the rows themselves).

   exercise { id, title, story, grain, cols, rows, tables, place, hints: [3], report, explain, say, lesson }
     grain    { q, options, right, why: [one reason per option] }   asked before anything else
     cols     { column: type } of the flat table; a type ending in + marks a number people will add up
     tables   [{ id, per, key: [columns], fks: [columns] }]   key and fks are already in place for the learner
     place    { column: the table it belongs to }   what the learner decides
     report   { q, flat, star }   one question, as SQL on the flat table (called flat) and on the finished tables
   A sorting exercise has cards: [[text, table, why]] instead of cols, rows, place and report. */
(function () {
  window.DE_MODELS = [
    { id: 'first-star', title: 'One big table to a star', story: 'The app exports one wide table of orders. Analysts want to slice revenue by customer, restaurant and day without carrying every detail on every row.',
      grain: { q: 'First the grain: what is one row of the fact table?', options: ['One order', 'One customer', 'One customer per day'], right: 0,
        why: ['Every row of the export is one order, and it is the finest detail you have. You can always add orders up later.', 'Then you could never ask about a single order, a restaurant or a day.', 'That already adds orders up. Once they are summed, you cannot split them by restaurant again.'] },
      cols: { order_id: 'int', ordered_on: 'date', customer_id: 'int', customer: 'text', area: 'text', restaurant_id: 'int', restaurant: 'text', cuisine: 'text', weekday: 'text', is_weekend: 'bool', amount: 'int+' },
      rows: [[501, '2026-12-17', 1, 'Sara', 'Olaya', 10, 'Najd Grill', 'Saudi', 'Thursday', false, 80], [502, '2026-12-17', 2, 'Omar', 'Malqa', 11, 'Pasta Lab', 'Italian', 'Thursday', false, 60],
        [503, '2026-12-18', 1, 'Sara', 'Olaya', 11, 'Pasta Lab', 'Italian', 'Friday', true, 95], [504, '2026-12-18', 3, 'Lina', 'Narjis', 10, 'Najd Grill', 'Saudi', 'Friday', true, 120],
        [505, '2026-12-18', 2, 'Omar', 'Malqa', 12, 'Sakura', 'Japanese', 'Friday', true, 150], [506, '2026-12-19', 1, 'Sara', 'Olaya', 10, 'Najd Grill', 'Saudi', 'Saturday', true, 70],
        [507, '2026-12-19', 3, 'Lina', 'Narjis', 12, 'Sakura', 'Japanese', 'Saturday', true, 110], [508, '2026-12-19', 2, 'Omar', 'Malqa', 10, 'Najd Grill', 'Saudi', 'Saturday', true, 45]],
      tables: [{ id: 'fact_orders', per: 'order', key: ['order_id'], fks: ['ordered_on', 'customer_id', 'restaurant_id'] }, { id: 'dim_customer', per: 'customer', key: ['customer_id'] }, { id: 'dim_restaurant', per: 'restaurant', key: ['restaurant_id'] }, { id: 'dim_date', per: 'day', key: ['ordered_on'] }],
      place: { customer: 'dim_customer', area: 'dim_customer', restaurant: 'dim_restaurant', cuisine: 'dim_restaurant', weekday: 'dim_date', is_weekend: 'dim_date', amount: 'fact_orders' },
      hints: ['Ask of each column: what does it describe? The order, the customer, the restaurant or the day?', 'Numbers you add up belong to the event, so they go in the fact. Words you group by go in a dimension.', 'Only one of these columns is a number you add up. Everything else describes someone, some place or some day.'],
      report: { q: 'Weekend revenue by cuisine', flat: 'SELECT cuisine, SUM(amount) AS revenue\nFROM flat\nWHERE is_weekend\nGROUP BY cuisine\nORDER BY cuisine', star: 'SELECT r.cuisine, SUM(f.amount) AS revenue\nFROM fact_orders f\nJOIN dim_restaurant r ON r.restaurant_id = f.restaurant_id\nJOIN dim_date d ON d.ordered_on = f.ordered_on\nWHERE d.is_weekend\nGROUP BY r.cuisine\nORDER BY r.cuisine' },
      explain: 'The fact keeps what happened: keys and numbers, one row per order. Each dimension keeps what something is, written once. Change a restaurant\'s cuisine and you change one row.',
      say: 'I start with the grain, put the measures at that grain in the fact, and move every descriptive column to the dimension it depends on.', lesson: 'star-schema' },

    { id: 'two-grains', title: 'The delivery fee counted twice', story: 'This export has one row per item in an order. Someone summed the delivery fee and got far more than the riders were ever paid.',
      grain: { q: 'The export has one row per item in an order. How many fact tables does it need?', options: ['Two: one per order line, one per order', 'One, with a row per order line', 'One, with a row per order'], right: 0,
        why: ['Some numbers belong to a line and some to the whole order. Each gets a table at its own level.', 'The fee belongs to the whole order. On every line it is repeated, and a sum counts it again and again.', 'Then you lose which items were sold and how many.'] },
      cols: { order_id: 'int', item_id: 'int', customer_id: 'int', customer: 'text', item: 'text', category: 'text', qty: 'int+', line_amount: 'int+', delivery_fee: 'int+', delivery_minutes: 'int+' },
      rows: [[601, 1, 1, 'Sara', 'Kabsa', 'Mains', 2, 60, 15, 32], [601, 2, 1, 'Sara', 'Laban', 'Drinks', 2, 10, 15, 32], [601, 3, 1, 'Sara', 'Kunafa', 'Desserts', 1, 25, 15, 32],
        [602, 1, 2, 'Omar', 'Kabsa', 'Mains', 1, 30, 10, 21], [602, 2, 2, 'Omar', 'Laban', 'Drinks', 1, 5, 10, 21], [603, 4, 1, 'Sara', 'Mandi', 'Mains', 1, 40, 12, 45], [604, 4, 3, 'Lina', 'Mandi', 'Mains', 3, 120, 18, 27], [604, 3, 3, 'Lina', 'Kunafa', 'Desserts', 2, 50, 18, 27]],
      tables: [{ id: 'fact_order_lines', per: 'item in an order', key: ['order_id', 'item_id'] }, { id: 'fact_orders', per: 'order', key: ['order_id'], fks: ['customer_id'] }, { id: 'dim_item', per: 'item', key: ['item_id'] }, { id: 'dim_customer', per: 'customer', key: ['customer_id'] }],
      place: { customer: 'dim_customer', item: 'dim_item', category: 'dim_item', qty: 'fact_order_lines', line_amount: 'fact_order_lines', delivery_fee: 'fact_orders', delivery_minutes: 'fact_orders' },
      hints: ['Look at order 601 in the table. Which numbers change from line to line, and which repeat?', 'A number that repeats on every line of an order belongs to the order.', 'The rider makes one trip per order, with one fee and one duration.'],
      report: { q: 'Delivery fees in total', flat: 'SELECT SUM(fee) AS fees\nFROM (SELECT DISTINCT order_id, delivery_fee AS fee FROM flat) o', star: 'SELECT SUM(delivery_fee) AS fees\nFROM fact_orders' },
      explain: 'Two levels of detail in one table is how totals go wrong quietly. Keep each number at the level where it happens once. The other common answer is to split the fee across the lines, so that the parts add up to the whole.',
      say: 'I never mix grains in one fact. An order-level fee goes in an order fact, or gets allocated to the lines so it sums correctly.', lesson: 'fact-types' },

    { id: 'customer-moved', title: 'Sara moved house', story: 'Sara moved from Narjis to Olaya in December. The old design overwrote her area, and last month\'s revenue for Narjis changed overnight.',
      grain: { q: 'Past orders must keep the area the customer lived in then. What is one row of dim_customer?', options: ['One customer, for as long as they lived in one area', 'One customer', 'One area'], right: 0,
        why: ['A move closes the old row and opens a new one. Each order points at the row that was true on that day.', 'One row holds one area, so a move overwrites the past. That is the bug in the story.', 'Then there is nowhere to keep the customer\'s name.'] },
      cols: { order_id: 'int', ordered_on: 'date', customer_key: 'int', customer_id: 'int', customer: 'text', area: 'text', valid_from: 'date', valid_to: 'date', restaurant_id: 'int', restaurant: 'text', amount: 'int+' },
      rows: [[701, '2026-11-20', 1, 1, 'Sara', 'Narjis', '2026-01-05', '2026-12-10', 10, 'Najd Grill', 80], [702, '2026-11-25', 2, 2, 'Omar', 'Malqa', '2026-01-19', null, 11, 'Pasta Lab', 60], [703, '2026-12-02', 1, 1, 'Sara', 'Narjis', '2026-01-05', '2026-12-10', 11, 'Pasta Lab', 95],
        [704, '2026-12-12', 3, 1, 'Sara', 'Olaya', '2026-12-10', null, 10, 'Najd Grill', 70], [705, '2026-12-14', 2, 2, 'Omar', 'Malqa', '2026-01-19', null, 10, 'Najd Grill', 45], [706, '2026-12-18', 3, 1, 'Sara', 'Olaya', '2026-12-10', null, 11, 'Pasta Lab', 110]],
      tables: [{ id: 'fact_orders', per: 'order', key: ['order_id'], fks: ['ordered_on', 'customer_key', 'restaurant_id'] }, { id: 'dim_customer', per: 'customer and period', key: ['customer_key'], fks: ['customer_id'] }, { id: 'dim_restaurant', per: 'restaurant', key: ['restaurant_id'] }],
      place: { customer: 'dim_customer', area: 'dim_customer', valid_from: 'dim_customer', valid_to: 'dim_customer', restaurant: 'dim_restaurant', amount: 'fact_orders' },
      hints: ['customer_key and customer_id are different columns. Which one changes when Sara moves?', 'The dates say from when until when an area was true. What are they describing?', 'Everything that describes one version of a customer sits next to that version\'s key.'],
      report: { q: 'Revenue by the area customers lived in at the time', flat: 'SELECT area, SUM(amount) AS revenue\nFROM flat\nGROUP BY area\nORDER BY area', star: 'SELECT c.area, SUM(f.amount) AS revenue\nFROM fact_orders f\nJOIN dim_customer c ON c.customer_key = f.customer_key\nGROUP BY c.area\nORDER BY c.area' },
      explain: 'This is a slowly changing dimension, type 2. customer_id says who; customer_key says which version of them. The fact stores customer_key, so old orders stay with the old area and no report changes behind your back.',
      say: 'For attributes whose history matters I use SCD type 2: a surrogate key per version, with valid-from and valid-to dates, and the fact points at the version that was true then.', lesson: 'scd' },

    { id: 'normal-form', title: 'Normalize the app database', story: 'Now the other direction. The app itself writes thousands of small changes, so each fact should live in exactly one place. Split this table to third normal form.',
      grain: { q: 'Why does the app database want many small tables?', options: ['So a change is made in one row', 'So reports run faster', 'So it takes no joins to read an order'], right: 0,
        why: ['If a phone number is stored once, it cannot disagree with itself.', 'Reports usually get slower, because they need more joins. That is why warehouses use stars.', 'It is the opposite: reading an order now takes several joins.'] },
      cols: { order_id: 'int', item_id: 'int', customer_id: 'int', area_id: 'int', ordered_at: 'text', customer: 'text', phone: 'text', area: 'text', hub: 'text', item: 'text', list_price: 'int', qty: 'int+', price_paid: 'int' },
      rows: [[801, 1, 1, 91, '18:05', 'Sara', '555-0101', 'Olaya', 'North hub', 'Kabsa', 30, 2, 30], [801, 2, 1, 91, '18:05', 'Sara', '555-0101', 'Olaya', 'North hub', 'Laban', 5, 1, 5], [802, 1, 2, 92, '18:40', 'Omar', '555-0102', 'Malqa', 'West hub', 'Kabsa', 30, 1, 24],
        [803, 3, 1, 91, '19:10', 'Sara', '555-0101', 'Olaya', 'North hub', 'Mandi', 40, 1, 40], [804, 2, 3, 91, '19:15', 'Lina', '555-0103', 'Olaya', 'North hub', 'Laban', 5, 3, 4], [804, 3, 3, 91, '19:15', 'Lina', '555-0103', 'Olaya', 'North hub', 'Mandi', 40, 2, 36]],
      tables: [{ id: 'orders', per: 'order', key: ['order_id'], fks: ['customer_id'] }, { id: 'order_lines', per: 'item in an order', key: ['order_id', 'item_id'] }, { id: 'customers', per: 'customer', key: ['customer_id'], fks: ['area_id'] }, { id: 'areas', per: 'area', key: ['area_id'] }, { id: 'items', per: 'item', key: ['item_id'] }],
      place: { ordered_at: 'orders', customer: 'customers', phone: 'customers', area: 'areas', hub: 'areas', item: 'items', list_price: 'items', qty: 'order_lines', price_paid: 'order_lines' },
      hints: ['For each column, ask which key you need to know to look it up.', 'The delivery hub serves an area, whoever lives there. So which key decides it?', 'The list price belongs to the item. The price paid can differ per order, because of discounts.'],
      report: { q: 'What each order came to', flat: 'SELECT order_id, SUM(qty * price_paid) AS total\nFROM flat\nGROUP BY order_id\nORDER BY order_id', star: 'SELECT o.order_id, SUM(l.qty * l.price_paid) AS total\nFROM orders o\nJOIN order_lines l ON l.order_id = o.order_id\nGROUP BY o.order_id\nORDER BY o.order_id' },
      explain: 'Second normal form: nothing depends on only part of a key, so item names leave order_lines. Third: nothing depends on a column that is not a key, so the hub leaves customers, because the area decides it.',
      say: 'In third normal form every non-key column depends on the key, the whole key, and nothing but the key. I use it for systems that write, and a star for systems that read.', lesson: 'normalization' },

    { id: 'layers', title: 'Bronze, silver or gold?', story: 'Same orders, three layers. Put each piece where it belongs, and you have the answer to "what does raw mean?"',
      grain: { q: 'A bug in your cleaning code corrupted last week. Why can you recover?', options: ['Bronze still has the data as it arrived', 'Gold has the totals', 'The app can send everything again'], right: 0,
        why: ['That is the job of the raw layer: keep what came in, so everything after it can be rebuilt.', 'The totals were built from the corrupted rows, and you cannot get orders back out of a sum.', 'Sometimes it can, but many sources keep only the latest state. Do not count on it.'] },
      tables: [{ id: 'bronze', per: 'As it arrived' }, { id: 'silver', per: 'Cleaned and trusted' }, { id: 'gold', per: 'Ready for a decision' }],
      cards: [['The order message exactly as the app sent it', 'bronze', 'Raw means unchanged. If you fix it here, you can no longer prove what arrived.'], ['The same message a second time, because the app retried', 'bronze', 'Bronze keeps repeats. Removing them is a decision, and decisions come later.'], ['The name of the source file and the time it was loaded', 'bronze', 'You add this on arrival, next to the raw data, so you can trace any row back.'],
        ['One row per order, repeats removed', 'silver', 'Removing repeats is cleaning, and everyone downstream needs it done once.'], ['amount turned from text into a number', 'silver', 'Fixing types is cleaning. It does not answer any business question yet.'], ['Orders with a missing id moved aside for checking', 'silver', 'Quality rules run on the way into silver, so silver can be trusted.'],
        ['Revenue per area per day', 'gold', 'Already added up for one question: gold.'], ['A star schema for the finance dashboard', 'gold', 'Shaped for the people who read it, so it belongs in gold.'], ['The list of customers at risk of leaving, for marketing', 'gold', 'Business rules for one team\'s decision: gold.']],
      hints: ['Ask what was done to the data: nothing, cleaning, or shaping it for a question?', 'Anything you would want back after a bug belongs in bronze.', 'If one team asked for it by name, it is gold. If every team needs it, it is silver.'],
      explain: 'Bronze is what arrived, silver is what you trust, gold is what someone asked for. Each layer can be rebuilt from the one before it, which is why bronze is never edited.',
      say: 'Bronze is raw and append-only so I can always replay. Silver is deduplicated, typed and tested. Gold is modeled for a business question.', lesson: 'medallion' }
  ];
})();
