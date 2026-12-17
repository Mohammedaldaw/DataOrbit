/* Module 06 narration, v3 storytelling style (docs/narration-style.md). English only. */
DE_NARRATE({
  'data-quality': [
    { en: `Every morning the CFO opens this revenue dashboard. An empty dashboard is annoying. A wrong number is worse, because the CFO acts on it, and after one bad number they doubt every report we send.` },
    { en: `It's tempting to trust the source, since the team that owns it tests their own app. Those tests guard their app and never look at our table. The checks on the right do, one for each of six quality dimensions.` },
    { en: `Our checks run after every load, as dbt tests, Great Expectations or Soda checks. Tonight's batch {0,1}arrives, the checks {2}run, and {3,4}one fails with two hundred fourteen duplicate order IDs. The source retried and sent that batch twice.` },
    { en: `Every check has a severity. Duplicate orders inflate revenue, so this one is an error. The pipeline {0,3,4}stops before gold and {1,2}alerts the team, and the CFO {5}keeps yesterday's correct numbers. A warning lets data through and tells us.` },
    { en: `But stopping everything for a few bad rows can be too harsh. We {1}send them to a quarantine table with the rule they broke, and {2}clean rows carry on. The first copy of each duplicate stays, and gold {3,4,5}updates.` },
    { en: `Some failures pass every rule. A new app release broke order tracking, and only a tenth of the usual orders arrived. Each row is valid. A {1,2,3}volume monitor catches it by comparing today with the same weekday in past weeks.` },
    { en: `We fix the cause upstream with a data contract, an agreement in code between the producing team and us. It pins the schema, each field's meaning and the promised quality. When a developer renames status, {2,3,4}their CI fails before production.` },
    { en: `Before any dashboard reads a new table, we put tests on it and agree a contract with its producer. Then every load {1,2,3,4}runs through the checks, and we hear about bad data before the CFO does.` }
  ],
  'governance-security': [
    { en: `A new analyst {0}runs select star on the customers table and {1}gets everything. Sara's phone number, Omar's national ID, every customer we have. Under Saudi Arabia's Personal Data Protection Law, that access is a real problem.` },
    { en: `Hiding the columns we know about sounds like enough. But new tables land every week, and nobody reads them all. A {0}catalog like Purview or DataHub {2}scans each one and {3,4}tags three columns here as personal data.` },
    { en: `Access goes to roles, never to individual people, and each role gets the minimum it needs. {3}Analysts study trends and never need a phone number. {4}Support agents do, to call a customer about a late order.` },
    { en: `A masking policy sits on the personal data tag. The analyst {2,3}runs select star again, and {4}Sara's phone comes back partly starred, with her national ID fully hidden. {5}Support sees the real number from the same table.` },
    { en: `Masking isn't the only way to hide a phone. {3}Encryption scrambles it at rest, for key holders only. Tokenization swaps it for a token a vault can reverse. And an unsalted hash is guessable, so we use a keyed HMAC.` },
    { en: `Masking hides columns. Row level security hides rows. The Jeddah operations team sees only Jeddah orders, and the Riyadh team sees only Riyadh. Our analyst in Riyadh {2,3}loses Omar's Jeddah row. One policy does it, with no copy per city.` },
    { en: `We encrypt data on disk and in transit, with keys in a vault. An audit log {2}records who read sensitive columns, and we {3}review it. Regulated data stays in a cloud region inside the Kingdom, as many Saudi organizations require.` },
    { en: `But the longer we keep personal data, the more there is to leak. The law wants it deleted once we no longer need it. This table {2}keeps rows for two years. A customer's deletion request reaches every layer and backup.` },
    { en: `When a new table lands, we tag its personal data in the catalog before anyone gets access. Then every grant {2}goes to a role, and the masking policies {3,4}follow the tags on their own.` }
  ],
  'mcp-ai': [
    { en: `The revenue dashboard is empty for yesterday, and you {0}ask Claude why. It writes good SQL and can explain a Spark error. But on its own it can't see our tables, pipeline runs or code, so it guesses.` },
    { en: `Pasting logs into a chat goes stale by the next run. The Model Context Protocol, MCP, is an open standard for connecting AI apps to tools and data. Each system {0}gets an MCP server that any client can use.` },
    { en: `Claude {1,2,3}asks each server for its tools, each with a name, a description and an input schema. The current spec needs no session, so the list can be cached. {4}Six come back, enough to query, read runs and search code.` },
    { en: `First, Claude {1,2}reads last night's DAG run through the Airflow server, the same run history an engineer would check. The answer {3,4,5}comes back red. The quality check failed, and zero rows loaded for yesterday.` },
    { en: `Next it {2,3}queries the warehouse through a {6}read only role and {4,5}counts rows by day. Bronze got yesterday's rows as usual. Silver has none. The break sits in the transformation between them.` },
    { en: `The dbt repo {1,2}holds the cause. Yesterday's commit renamed the order status column to status, and silver still filters on the old name. It {3}drafts a pull request with the fix, and you {4,5,6,7}review and merge once CI passes.` },
    { en: `But this agent is a new hire holding keys to production. It gets {1,2}read only roles, masked personal data and row limits, with every call logged. A person approves each write, and text inside the data never grants permissions.` },
    { en: `We hook up read only servers first, and the agent {1,2,3,4}investigates and drafts while people approve the changes. The time we save goes into docs and clear models, because that's the context the agent works from.` }
  ],
  'ai-workflow': [
    { en: `Ask an AI for an orders pipeline and you'll {0,3}have one in two minutes. You {1}ship it, and it runs. But it invented a column called order total and joined payments without checking the grain. Revenue {2,4}comes out doubled.` },
    { en: `It guessed because it couldn't see anything. We {2,3}hand it the {4}real table schemas through MCP or the dbt project, a conventions file with our naming rules, and one existing model as an example. Most invented columns disappear.` },
    { en: `Before any code, we {2}ask for a plan. Which sources, what {4}grain, which joins, which tests. Fixing a plan is cheap. Then it builds {3}one model at a time, each run and checked before the next.` },
    { en: `A confident answer can be wrong, so {2,3}tests decide. We ask the AI to write the dbt tests too. Unique order IDs, no null keys, known statuses, revenue that {4}matches the source. Fail one, and it doesn't ship.` },
    { en: `Then we review it like a smart junior's pull request. We check the grain, joins that multiply rows, time zones and nulls, and the {3}query plan's cost. Twenty five minutes instead of two, and {4,5,6,7}revenue is right.` },
    { en: `Some jobs suit AI and save us hours. It {2,3}explains an old stored procedure nobody understands, or moves SQL between dialects. It writes column docs and edge case tests, and reads a failed run's logs to find the cause.` },
    { en: `But some lines never move. Customer personal data and secrets never go into a tool the company hasn't approved. An agent never {2}writes to production directly. And no number reaches management until we've checked it against the source.` },
    { en: `As AI writes more of the code, {2}your part of the work moves up. You pick the architecture and the grain, agree what each business number means, and notice when a result is subtly wrong.` },
    { en: `Before we ask for any code, we {2}load the real context and {3}agree a plan. After that, the {4}tests and our own review decide what {5}reaches production, and personal data stays inside approved tools.` }
  ],
  'ai-data-pipelines': [
    { en: `A customer's order arrives fifty minutes late, and they {0}ask our new support assistant for a refund. The general model behind it has never seen our refund policy, so it {1,2,3}promises a full refund the policy never offers.` },
    { en: `A bigger model won't help, since no model has read our policy. Retrieval augmented generation, RAG, first {1,2}finds the relevant parts of our own documents, and the model answers from those. Building that retrieval side is our job.` },
    { en: `It starts like any pipeline. We {1}pull help articles and policies, and {2}resolved tickets as real examples. {3}Duplicates and old versions go, and names and phone numbers are stripped from tickets before anything reaches an AI index.` },
    { en: `Long articles are {1,2}cut into chunks of about four hundred words, each with its heading. Neighboring chunks share fifty words, so no sentence is split. Too big, and search turns vague. Too small, and a chunk loses its meaning.` },
    { en: `An {1}embedding model turns each chunk into a vector, numbers where similar meanings sit close together. Each lands in a {2}store like pgvector with its source, update date, language and access level. {3}Eight thousand four hundred chunks are in.` },
    { en: `The customer's question {1}becomes a vector too, and the store {2,4}returns the three closest chunks. The model {3,5}answers from those alone, with a link. Late by over forty five minutes, the delivery fee returns as wallet credit.` },
    { en: `Vectors blur exact words, so a search for error code E four zero one two can miss. We add keyword search alongside, then a {3}reranker. In Anthropic's tests with contextual chunks, that {0}cut retrieval failures by two thirds.` },
    { en: `But the refund policy {1}changes. Only changed articles are {2,3}chunked and embedded again, and {4}deleted ones leave the index, like CDC for documents. Each search filters by permission, so internal chunks never reach a customer.` },
    { en: `How do we know a change helped? We keep {1,2}fifty real questions with known answers, and after every change we check the right chunks come back. Today {3}forty six of the answers hold.` },
    { en: `When the assistant gives a bad answer, we {4}open the retrieved chunks before we touch the model. Most RAG failures we see start in the {1,2,3}data, with a stale, missing or badly cut chunk.` }
  ]
});
