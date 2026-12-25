/* DataOrbit outline: how the Learn page presents the course.

   DE_PARTS     the parts in order: [id, title, what it is about in one line]
   DE_OUTLINE   lesson id -> [group inside its part, the question it answers, tools you meet for it]
   DE_TOOLS     the same tools sorted by the job they do: [job, tools]. The page "Find by tool" shows them in this order
   Tools are examples people really use for the job; search finds a lesson by them too. Every lesson needs an entry
   (tools/validate.js checks it). Titles and order live in the lesson itself. */
(function () {
  'use strict';
  window.DE_PARTS = [
    ['foundations', 'Foundations', 'Where data lives, how a database works, and the SQL everyone asks about'],
    ['history', 'The story so far', 'From files on one computer to the lakehouse: what broke each time, and what people built next'],
    ['modeling', 'Data modeling', 'How to shape tables so that questions are easy and the answers agree'],
    ['pipelines', 'Pipelines', 'How data moves from the app to the warehouse, every day, without surprises'],
    ['streaming', 'Streaming', 'What to do when the answer cannot wait until tomorrow'],
    ['storage', 'Storage at scale', 'How to keep a lot of data fast, safe and affordable'],
    ['ai-foundations', 'AI and LLMs', 'How a language model works, and how to build something useful with one'],
    ['quality', 'Data you can trust', 'How to catch bad data, and who may see what'],
    ['interviews', 'Interview practice', 'How to answer well, with a full example of each kind of question']
  ];
  window.DE_TOOLS = [
    ['Databases', ['Postgres', 'MySQL', 'SQL Server', 'Oracle', 'MongoDB', 'Cassandra', 'DynamoDB', 'Redis', 'Neo4j']],
    ['Warehouses', ['Snowflake', 'BigQuery', 'Redshift', 'Databricks', 'ClickHouse', 'Teradata']],
    ['Lakes and file formats', ['Amazon S3', 'Parquet', 'ORC', 'Iceberg', 'Delta Lake', 'Hudi']],
    ['Working with data', ['SQL', 'SQL MERGE', 'EXPLAIN', 'Python', 'Spark']],
    ['Getting data in', ['Airbyte', 'Fivetran', 'dlt', 'REST', 'Debezium', 'Informatica']],
    ['Building tables and running jobs', ['dbt', 'dbt snapshots', 'AutomateDV', 'Airflow', 'Dagster', 'Prefect', 'Git']],
    ['Streaming', ['Kafka', 'Confluent', 'Redpanda', 'Kafka Streams', 'Flink', 'Spark Structured Streaming']],
    ['Reports and metrics', ['Power BI', 'Tableau', 'LookML', 'Cube', 'dbt Semantic Layer', 'Cognos']],
    ['Quality and access', ['dbt tests', 'Great Expectations', 'Soda', 'Unity Catalog', 'Apache Ranger']],
    ['AI you talk to', ['ChatGPT', 'Claude', 'Gemini', 'Llama', 'OpenAI API', 'Claude API', 'Claude Code', 'GitHub Copilot', 'Cursor']],
    ['Building with AI', ['LangChain', 'LlamaIndex', 'LangGraph', 'MCP', 'pgvector', 'FAISS', 'Qdrant', 'Pinecone']],
    ['Training and running models', ['PyTorch', 'scikit-learn', 'XGBoost', 'Hugging Face', 'Hugging Face Transformers', 'Hugging Face TRL', 'tiktoken', 'DeepSpeed', 'vLLM', 'Ollama', 'LM Studio', 'llama.cpp']],
    ['Testing and watching models', ['Langfuse', 'Promptfoo', 'Ragas', 'MLflow', 'Feast', 'Amazon SageMaker']],
    ['Where it started', ['COBOL', 'IMS', 'Hadoop', 'HDFS', 'MapReduce', 'Hadoop MapReduce', 'Hive']]
  ];
  window.DE_OUTLINE = {
    'de-lifecycle': ['The big picture', 'What happens to an order after the customer pays?', ['Postgres', 'Airbyte', 'Airflow', 'dbt', 'Snowflake']],
    'oltp-olap': ['The big picture', 'Why not run the reports on the app\'s own database?', ['Postgres', 'MySQL', 'Snowflake', 'BigQuery', 'ClickHouse']],
    'row-vs-column': ['The big picture', 'Why is adding up one column so much faster in a warehouse?', ['Parquet', 'ORC', 'Postgres', 'BigQuery']],
    'lake-warehouse': ['The big picture', 'Where should all this data be kept?', ['Amazon S3', 'Snowflake', 'Databricks', 'Iceberg']],
    'normalization': ['Inside a database', 'What goes wrong when the same phone number is stored in ten places?', ['Postgres', 'MySQL', 'SQL Server']],
    'indexes': ['Inside a database', 'How does it find one order among millions in a blink?', ['Postgres', 'MySQL', 'EXPLAIN']],
    'transactions-acid': ['Inside a database', 'What if the power goes out in the middle of a payment?', ['Postgres', 'MySQL', 'Oracle']],
    'isolation-mvcc': ['Inside a database', 'What if two people change the same row at the same moment?', ['Postgres', 'MySQL', 'Oracle']],
    'sql-joins': ['SQL', 'Why did my total double after I joined a table?', ['SQL']],
    'window-functions': ['SQL', 'How do I get the newest row for every customer?', ['SQL']],
    'sql-patterns': ['SQL', 'Which queries come up again and again in interviews?', ['SQL']],
    'join-algorithms': ['When it gets big', 'What does the plan say, and which kind of join did it pick?', ['EXPLAIN', 'Postgres', 'Spark']],
    'distributed-processing': ['When it gets big', 'What if the data does not fit on one computer?', ['Spark', 'Databricks', 'Hadoop MapReduce']],

    'files-to-databases': ['', 'How did people keep data before databases?', ['COBOL', 'IMS', 'Oracle', 'SQL']],
    'first-warehouses': ['', 'Why did companies start copying their data somewhere else?', ['Teradata', 'Informatica', 'Cognos', 'Oracle']],
    'hadoop-years': ['', 'What do you do when no single machine is big enough?', ['Hadoop', 'HDFS', 'MapReduce', 'Hive', 'Spark']],
    'cloud-to-lakehouse': ['', 'How did the lake and the warehouse become one thing?', ['Amazon S3', 'Redshift', 'BigQuery', 'Snowflake', 'Iceberg', 'Delta Lake']],

    'star-schema': ['Designing the tables', 'How do I lay out tables that analysts can use without me?', ['dbt', 'Power BI', 'Tableau']],
    'fact-types': ['Designing the tables', 'Should one row be an order, a day, or a whole journey?', ['dbt', 'SQL']],
    'scd': ['Designing the tables', 'A customer moved. Which city do last year\'s orders belong to?', ['dbt snapshots', 'SQL MERGE']],
    'data-vault': ['For the whole company', 'Three systems know the same customer. Which one is right?', ['dbt', 'AutomateDV', 'Snowflake']],
    'semantic-layer': ['For the whole company', 'Why do two dashboards show two different revenues?', ['dbt Semantic Layer', 'Cube', 'LookML', 'Power BI']],

    'etl-elt': ['Getting data in', 'Should I clean the data before I load it, or after?', ['Fivetran', 'Airbyte', 'dbt', 'Informatica']],
    'api-ingestion': ['Getting data in', 'How do I pull data from another company\'s system?', ['Python', 'REST', 'Airbyte', 'dlt']],
    'cdc': ['Getting data in', 'How do I copy only the rows that changed?', ['Debezium', 'Kafka', 'Postgres']],
    'medallion': ['Building and running it', 'Why keep the raw data once it has been cleaned?', ['Databricks', 'Delta Lake', 'Spark', 'dbt']],
    'idempotency': ['Building and running it', 'The job ran twice. Is the revenue doubled now?', ['Airflow', 'SQL MERGE', 'Spark']],
    'orchestration': ['Building and running it', 'What starts each job, and what happens when one fails?', ['Airflow', 'Dagster', 'Prefect']],
    'dbt': ['Building and running it', 'How do I keep a hundred SQL files in order?', ['dbt', 'Git', 'Snowflake', 'BigQuery']],

    'batch-stream': ['', 'Do I need this now, or is tomorrow morning fine?', ['Spark', 'Flink', 'Kafka', 'Airflow']],
    'kafka': ['', 'How can millions of events move between systems without getting lost?', ['Kafka', 'Confluent', 'Redpanda']],
    'windows-watermarks': ['', 'How do I count per minute when some events arrive late?', ['Flink', 'Spark Structured Streaming', 'Kafka Streams']],
    'delivery-semantics': ['', 'Can one payment be processed twice?', ['Kafka', 'Flink', 'Spark']],

    'partitioning': ['Tables made of files', 'I ask for one day. Why does it read the whole year?', ['Parquet', 'Spark', 'Hive', 'BigQuery']],
    'lakehouse': ['Tables made of files', 'How can a folder of files behave like a database table?', ['Iceberg', 'Delta Lake', 'Hudi']],
    'mpp-warehouse': ['Systems you will meet', 'What really happens when I press Run in Snowflake?', ['Snowflake', 'BigQuery', 'Redshift']],
    'nosql-models': ['Systems you will meet', 'When is a normal database the wrong choice?', ['MongoDB', 'Cassandra', 'DynamoDB', 'Redis', 'Neo4j']],
    'replication-cap': ['Keeping it alive and affordable', 'What happens to the data when a server dies?', ['Postgres', 'Cassandra', 'DynamoDB']],
    'cost-optimization': ['Keeping it alive and affordable', 'Why is the cloud bill so high, and what do I cut first?', ['Snowflake', 'BigQuery', 'Amazon S3']],

    'ml-basics': ['How a language model works', 'How can a computer learn a rule nobody wrote down?', ['scikit-learn', 'XGBoost', 'Python']],
    'what-is-llm': ['How a language model works', 'What is ChatGPT really doing when it answers?', ['ChatGPT', 'Claude', 'Gemini', 'Llama']],
    'transformers': ['How a language model works', 'How does it know what "it" means in a sentence?', ['Hugging Face Transformers', 'tiktoken', 'PyTorch']],
    'llm-training': ['How a language model works', 'How does a pile of text become an assistant?', ['PyTorch', 'Hugging Face TRL', 'DeepSpeed']],
    'llm-inference': ['How a language model works', 'What happens between pressing Enter and the first word?', ['vLLM', 'OpenAI API', 'Claude API']],
    'local-llm': ['Build with one', 'Can I run a model on my own laptop, with nothing leaving it?', ['Ollama', 'LM Studio', 'llama.cpp', 'Hugging Face']],
    'vector-search': ['Build with one', 'How do you search for a meaning instead of a word?', ['pgvector', 'FAISS', 'Qdrant', 'Pinecone']],
    'ai-data-pipelines': ['Build with one', 'How can a model answer from my own documents?', ['LangChain', 'LlamaIndex', 'pgvector']],
    'mcp-ai': ['Build with one', 'How can a model do something, not only talk?', ['MCP', 'Claude', 'LangGraph']],
    'llm-evals': ['Use it for real', 'It looks good in the demo. How do I know it is?', ['Langfuse', 'Promptfoo', 'Ragas']],
    'mlops': ['Use it for real', 'The model worked in March. Why is it wrong in June?', ['MLflow', 'Feast', 'Amazon SageMaker']],
    'ai-workflow': ['Use it for real', 'How do I use AI at work without shipping its mistakes?', ['Claude Code', 'GitHub Copilot', 'Cursor']],

    'data-quality': ['', 'How do I find bad data before the boss does?', ['dbt tests', 'Great Expectations', 'Soda']],
    'governance-security': ['', 'Who should be able to see a customer\'s phone number?', ['Snowflake', 'Unity Catalog', 'Apache Ranger']],

    'interview-answers': ['', 'I know this. Why does my answer come out as a mess?', []],
    'sql-out-loud': ['', 'What should I say while I write the query?', ['SQL']],
    'system-design': ['', '"Design a data platform for a delivery app." Where do I start?', ['Kafka', 'Flink', 'Iceberg', 'Airflow', 'dbt']]
  };
})();
