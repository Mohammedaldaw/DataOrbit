window.DE_LESSONS = window.DE_LESSONS || [];
/* The story so far: how data was kept, from files on tape to the lakehouse. One delivery company travels through the
   years. Four parts that follow each other. English only; dates come from the sources in extras-added.js. */

/* ============ Part 1: files to databases ============ */
DE_LESSONS.push({
  id: 'files-to-databases', module: 'history', order: 1, icon: 'file', view: 'board',
  title: { en: 'Part 1: from files to one database' },
  level: 'Beginner', minutes: 3, tags: ['history', 'file system', 'files', 'tape', 'punched cards', 'cobol', 'batch', 'ims', 'hierarchical database', 'codd', 'relational model', 'sql'],
  steps: [
    { title: { en: 'A room full of paper' }, short: { en: '1965' } },
    { title: { en: 'Cards and tape' }, short: { en: 'Tape' } },
    { title: { en: 'Work at night' }, short: { en: 'Batch' } },
    { title: { en: 'Two files, two addresses' }, short: { en: 'Copies' } },
    { title: { en: 'Change one field, change every program' }, short: { en: 'Tied up' } },
    { title: { en: 'One program in charge' }, short: { en: 'IMS' } },
    { title: { en: 'A tree has a top' }, short: { en: 'The tree' } },
    { title: { en: 'Just tables' }, short: { en: '1970' } },
    { title: { en: 'Say what you want' }, short: { en: 'SQL' } },
    { title: { en: 'All or nothing' }, short: { en: 'Careful' } },
    { title: { en: 'The report at noon' }, short: { en: 'What broke' } }
  ],
  deep: [
    { h: 'The years', body: `<table><tr><th>Year</th><th>What happened</th></tr><tr><td>1959 to 1960</td><td>COBOL is designed, a language for business programs that read and write files</td></tr><tr><td>1968</td><td>IBM's IMS runs for the Apollo program and is sold to companies: a hierarchical database, a tree of records</td></tr><tr><td>1970</td><td>Ted Codd publishes "A Relational Model of Data for Large Shared Data Banks"</td></tr><tr><td>1974</td><td>Chamberlin and Boyce at IBM describe SEQUEL, later called SQL</td></tr><tr><td>1979</td><td>Oracle sells a SQL database</td></tr><tr><td>1986</td><td>SQL becomes an ANSI standard</td></tr></table>` },
    { h: 'What files could not do', body: `<ul><li><b>Copies that disagree.</b> Each program had its own file, so one fact lived in many places.</li><li><b>Programs tied to the layout.</b> The position of every field was written into the code. This is what people mean by data independence: a database lets you change the storage without changing the programs.</li><li><b>One user at a time.</b> Two programs could not safely change the same file together.</li><li><b>No recovery.</b> When a run stopped in the middle, someone had to work out what was already written.</li></ul>` },
    { h: 'Where you still meet it', body: `<p>Nightly batch jobs, fixed-width files from banks, and COBOL programs are all still running today. When you load a CSV that a partner drops in a folder every night, you are doing a cleaner version of 1965. How tables fixed the copies is in <a href="#/lesson/normalization">Save each fact once</a>.</p>` }
  ],
  quiz: [
    { q: 'Why did early programs run at night over the whole file?', a: ['Electricity was cheaper', 'Tape is read from start to end, so one long run over everything was the practical way', 'SQL was slow', 'It was the law'], c: 1, why: 'With no way to jump to a record, you handle all of them in one pass.' },
    { q: 'Billing has Sara\'s new address and delivery has the old one. What caused it?', a: ['A slow computer', 'The same fact is stored in two files', 'A wrong SQL query', 'A lost tape'], c: 1, why: 'Copies drift apart when only one of them is changed.' },
    { q: 'What was the weak side of a tree-shaped database such as IMS?', a: ['It could not store names', 'It is only easy to ask from the top down', 'It needed the internet', 'It had no records'], c: 1, why: 'The way it was stored decided which questions were easy.' },
    { q: 'What was new in Codd\'s idea?', a: ['Faster disks', 'Tables connected by their values, so users need no knowledge of how they are stored', 'Storing data on many computers', 'Keeping three copies'], c: 1, why: 'The relational model separates what the data means from where it sits.' }
  ],
  rules: ['<b>One fact, one place.</b> Copies drift apart.', '<b>Say what you want, not how to get it.</b>', '<b>How you store it decides what is easy to ask.</b>'],
  interview: 'Before databases, each program owned its files. That caused copies that disagreed, and programs that broke whenever the file layout changed. Early databases such as IBM\'s IMS put one system in charge, but stored records as a tree, so only questions from the top down were easy. In 1970 Codd proposed the relational model: tables connected by values, independent of how they are stored. SQL followed, where you say what you want and the database finds the way. Together with transactions, that let a whole company share one set of data.'
});

/* ============ Part 2: the first warehouses ============ */
DE_LESSONS.push({
  id: 'first-warehouses', module: 'history', order: 2, icon: 'db', view: 'board',
  title: { en: 'Part 2: the first data warehouses' },
  level: 'Beginner', minutes: 3, tags: ['history', 'data warehouse', 'inmon', 'kimball', 'teradata', 'informatica', 'etl', 'business intelligence', 'cognos', 'schema on write', 'mpp'],
  steps: [
    { title: { en: 'A question that stops the shop' }, short: { en: '1980s' } },
    { title: { en: 'Three numbers in one meeting' }, short: { en: 'Many systems' } },
    { title: { en: 'A database only for questions' }, short: { en: 'Warehouse' } },
    { title: { en: 'Take out, clean, load' }, short: { en: 'ETL' } },
    { title: { en: 'Inmon or Kimball' }, short: { en: 'Two ways' } },
    { title: { en: 'Reports for everybody' }, short: { en: 'Reports' } },
    { title: { en: 'Cut the table in parts' }, short: { en: 'Teradata' } },
    { title: { en: 'One expensive box' }, short: { en: 'The price' } },
    { title: { en: 'Columns first' }, short: { en: 'Strict' } },
    { title: { en: 'Then came the web' }, short: { en: 'The web' } },
    { title: { en: 'What broke' }, short: { en: 'What broke' } }
  ],
  deep: [
    { h: 'The years', body: `<table><tr><th>Year</th><th>What happened</th></tr><tr><td>1984</td><td>Teradata ships its first database machine, many processors that share the work</td></tr><tr><td>1988</td><td>Barry Devlin and Paul Murphy at IBM describe the "business data warehouse"</td></tr><tr><td>1992</td><td>Bill Inmon publishes "Building the Data Warehouse"</td></tr><tr><td>1993</td><td>Informatica is founded, one of the companies that built tools for ETL</td></tr><tr><td>1996</td><td>Ralph Kimball publishes "The Data Warehouse Toolkit", the book behind the star schema</td></tr></table>` },
    { h: 'Inmon and Kimball, side by side', body: `<table><tr><th></th><th>Inmon</th><th>Kimball</th></tr><tr><td>Start with</td><td>One model of the whole company, in normalized tables</td><td>One business process, as a star</td></tr><tr><td>Then</td><td>Smaller sets for each department, taken from it</td><td>More stars that share the same dimensions</td></tr><tr><td>Good when</td><td>Many systems must agree, and there is time</td><td>A team needs useful reports soon</td></tr></table><p>Many teams mix them today: an integrated middle layer, with stars on top. See <a href="#/lesson/star-schema">Tables built for questions</a>.</p>` },
    { h: 'What is still true', body: `<ul><li>Reports do not run on the app's own database.</li><li>Someone has to decide that Riyadh is always written the same way.</li><li>A big table is cut into parts, and every machine works on its own part. This is called MPP, massively parallel processing, and it is how <a href="#/lesson/mpp-warehouse">cloud warehouses</a> work too.</li></ul>` }
  ],
  quiz: [
    { q: 'Why was the data copied into a separate database?', a: ['To save disk space', 'So that big questions do not slow down the system that takes the orders', 'Because SQL was new', 'To hide it from the boss'], c: 1, why: 'A report reads millions of rows, and the shop needs the same machine for quick payments.' },
    { q: 'What does the T in ETL do?', a: ['Moves files', 'Cleans and reshapes the data, so every source says the same thing', 'Tests the network', 'Trains a model'], c: 1, why: 'Transform: one spelling for Riyadh, one format for dates, one meaning for each column.' },
    { q: 'What made Teradata fast?', a: ['One very fast processor', 'Many machines, each with its own part of the table', 'Keeping everything in memory', 'Fewer columns'], c: 1, why: 'Each part is added up at the same time, and then the results are combined.' },
    { q: 'What does schema on write mean?', a: ['You decide on the columns before the data goes in', 'You decide when you read it', 'There are no columns', 'The schema is written by hand on paper'], c: 0, why: 'Strict on the way in, easy to use on the way out.' }
  ],
  rules: ['<b>Do not run big reports on the app\'s database.</b>', '<b>Agree on names and codes once</b>, on the way in.', '<b>Start from a business question</b>, not from the tables you have.'],
  interview: 'Data warehouses appeared because reports slowed down the systems that ran the business, and because each system told a different story. In the late eighties IBM researchers described a separate database only for analysis, filled every night by extract, transform and load. Inmon argued for one integrated model of the company first, and Kimball for a star schema built around one business process. Teradata made it scale by splitting tables over many machines. The limits were the price, because storage and compute came as one box, and schema on write, which did not suit the volume and shape of web data.'
});

/* ============ Part 3: the Hadoop years ============ */
DE_LESSONS.push({
  id: 'hadoop-years', module: 'history', order: 3, icon: 'server', view: 'board',
  title: { en: 'Part 3: big data on cheap computers' },
  level: 'Beginner', minutes: 3, tags: ['history', 'hadoop', 'hdfs', 'mapreduce', 'gfs', 'google', 'hive', 'spark', 'data lake', 'schema on read', 'data swamp', 'big data'],
  steps: [
    { title: { en: 'Too big for any machine' }, short: { en: '2003' } },
    { title: { en: 'Expect it to break' }, short: { en: 'Three copies' } },
    { title: { en: 'Send the program' }, short: { en: 'Move the code' } },
    { title: { en: 'Map, shuffle, reduce' }, short: { en: 'MapReduce' } },
    { title: { en: 'A toy elephant' }, short: { en: 'Hadoop' } },
    { title: { en: 'Files first, columns later' }, short: { en: 'Data lake' } },
    { title: { en: 'SQL comes back' }, short: { en: 'Hive' } },
    { title: { en: 'Stop writing to disk' }, short: { en: 'Spark' } },
    { title: { en: 'The swamp' }, short: { en: 'Swamp' } },
    { title: { en: 'Two of everything' }, short: { en: 'Both' } },
    { title: { en: 'What stayed' }, short: { en: 'What stayed' } }
  ],
  deep: [
    { h: 'The years', body: `<table><tr><th>Year</th><th>What happened</th></tr><tr><td>2003</td><td>Google publishes the paper on its file system, GFS</td></tr><tr><td>2004</td><td>Google publishes the MapReduce paper</td></tr><tr><td>2006</td><td>Hadoop, by Doug Cutting and Mike Cafarella, becomes its own Apache project, with HDFS and MapReduce</td></tr><tr><td>2008</td><td>Facebook makes Hive open source</td></tr><tr><td>2009 to 2010</td><td>Spark starts at UC Berkeley and is open sourced a year later</td></tr><tr><td>2010</td><td>James Dixon writes about a "data lake" on his blog</td></tr></table>` },
    { h: 'Hadoop, part by part', body: `<table><tr><th>Part</th><th>Job</th><th>What you use for it now</th></tr><tr><td>HDFS</td><td>Files cut into blocks, three copies by default</td><td>Cloud storage such as Amazon S3</td></tr><tr><td>MapReduce</td><td>Runs the work next to the blocks</td><td>Spark, or a cloud warehouse</td></tr><tr><td>YARN</td><td>Decides which job gets which machine</td><td>Kubernetes, or the cloud service itself</td></tr><tr><td>Hive</td><td>SQL over files, and a list of which folder is which table</td><td>Spark SQL, Trino, and a catalog</td></tr></table>` },
    { h: 'Why Spark was faster', body: `<p>MapReduce wrote its result to disk after every job, so a calculation with ten steps read and wrote ten times. Spark plans the steps together and can keep data in memory between them. The gain is large for work that goes over the same data repeatedly, such as training a model, and smaller for one simple pass. The shuffle still costs the most in both. See <a href="#/lesson/distributed-processing">Many computers, one job</a>.</p>` }
  ],
  quiz: [
    { q: 'Why keep three copies of every block?', a: ['To make reports prettier', 'Because with many cheap machines, some are always broken', 'Because disks were free', 'To run three versions of a program'], c: 1, why: 'Failure is normal at that size, so losing a machine must not lose data.' },
    { q: 'What does "send the program to the data" save?', a: ['Memory', 'Moving huge files over the network', 'Writing code', 'Electricity'], c: 1, why: 'The program is small and the data is not.' },
    { q: 'What happens in the shuffle?', a: ['Files are deleted', 'All notes with the same key travel to the same machine', 'Rows are put in random order', 'The result is written to a report'], c: 1, why: 'Riyadh\'s notes have to meet in one place before they can be added up.' },
    { q: 'Why did lakes turn into swamps?', a: ['Too little data', 'Nobody recorded what was in them, and changes were not safe', 'SQL was forbidden', 'The disks were too fast'], c: 1, why: 'Cheap storage without a catalog, checks or transactions fills up with files nobody trusts.' }
  ],
  rules: ['<b>Plan for machines to fail.</b> At scale, one always does.', '<b>Move the code, not the data.</b>', '<b>Cheap storage still needs an owner</b> and a list of what is inside.'],
  interview: 'Google needed to store and process the web on thousands of ordinary machines, and described how in the GFS and MapReduce papers. Hadoop was the open source version: HDFS cut files into blocks and kept three copies, and MapReduce sent the code to the data. It made storage cheap and allowed schema on read, which led to the data lake. Hive brought SQL back, and Spark replaced MapReduce by keeping data in memory between steps. The weak points were operations, no transactions on files and no catalog, so many companies ran a lake and a warehouse side by side.'
});

/* ============ Part 4: cloud to lakehouse ============ */
DE_LESSONS.push({
  id: 'cloud-to-lakehouse', module: 'history', order: 4, icon: 'bucket', view: 'board',
  title: { en: 'Part 4: from the cloud to the lakehouse' },
  level: 'Beginner', minutes: 3, tags: ['history', 's3', 'cloud', 'redshift', 'bigquery', 'snowflake', 'elt', 'dbt', 'iceberg', 'delta lake', 'hudi', 'lakehouse', 'time travel'],
  steps: [
    { title: { en: 'Rent the disk' }, short: { en: 'S3' } },
    { title: { en: 'Pull them apart' }, short: { en: 'Two parts' } },
    { title: { en: 'A warehouse without a box' }, short: { en: 'Snowflake' } },
    { title: { en: 'Load first, clean later' }, short: { en: 'ELT' } },
    { title: { en: 'Still two worlds' }, short: { en: 'Two worlds' } },
    { title: { en: 'A small list' }, short: { en: 'The list' } },
    { title: { en: 'Change it safely' }, short: { en: 'Safe change' } },
    { title: { en: 'Ask about yesterday' }, short: { en: 'Time travel' } },
    { title: { en: 'A lake with order' }, short: { en: 'Lakehouse' } },
    { title: { en: 'Is the warehouse dead?' }, short: { en: 'Which one' } },
    { title: { en: 'The whole road' }, short: { en: 'Remember' } }
  ],
  deep: [
    { h: 'The years', body: `<table><tr><th>Year</th><th>What happened</th></tr><tr><td>2006</td><td>Amazon announces S3</td></tr><tr><td>2010 to 2011</td><td>Google announces BigQuery, then opens it to everyone</td></tr><tr><td>2012 to 2013</td><td>Amazon announces Redshift and releases it</td></tr><tr><td>2014 to 2015</td><td>Snowflake comes out of stealth and launches its warehouse</td></tr><tr><td>2016 to 2019</td><td>Hudi (Uber), Iceberg (Netflix) and Delta Lake (Databricks) are built and opened</td></tr><tr><td>2021</td><td>The paper "Lakehouse: A New Generation of Open Platforms" is presented at CIDR</td></tr></table>` },
    { h: 'The same company, five times', body: `<table><tr><th>Time</th><th>Where the data lived</th><th>What hurt</th></tr><tr><td>Files</td><td>One file for each program</td><td>Copies that disagree</td></tr><tr><td>Database</td><td>One shared set of tables</td><td>Big questions stop daily work</td></tr><tr><td>Warehouse</td><td>A copy for questions, on one expensive machine</td><td>Price, and only data with a fixed shape</td></tr><tr><td>Lake</td><td>All files, on many cheap machines</td><td>No order, no safe changes</td></tr><tr><td>Lakehouse</td><td>Files in cloud storage, with a list that says what the table is</td><td>More parts to run than one warehouse</td></tr></table>` },
    { h: 'Where to go from here', body: `<p>How the list works, with snapshots and small files: <a href="#/lesson/lakehouse">Files that act like tables</a>. Which one to choose: <a href="#/lesson/lake-warehouse">Warehouse, lake or lakehouse?</a> What happens when you press Run: <a href="#/lesson/mpp-warehouse">Inside a cloud warehouse</a>.</p>` }
  ],
  quiz: [
    { q: 'What did cloud storage change about Hadoop\'s design?', a: ['Files became smaller', 'Storage and computers could grow separately', 'SQL was replaced', 'Copies were no longer needed'], c: 1, why: 'More space no longer means buying more processors, and the other way around.' },
    { q: 'Why did ETL turn into ELT?', a: ['Cleaning became unnecessary', 'Storage was cheap and the warehouse strong enough to clean the data inside', 'It is easier to say', 'Python became slower'], c: 1, why: 'Load the raw data first, then transform it with SQL, as often as you like.' },
    { q: 'What do Iceberg, Delta Lake and Hudi add to plain files?', a: ['Faster disks', 'A record of which files make up the table in each version', 'A new query language', 'More copies'], c: 1, why: 'With that list you get safe changes, and you can read an older version.' },
    { q: 'A small company has clean tables and one team of analysts. A sensible start?', a: ['A lakehouse with three engines', 'Only a cloud warehouse', 'A Hadoop cluster', 'Files on a laptop'], c: 1, why: 'Fewer parts to look after. A lakehouse pays off with a lot of data and many tools.' }
  ],
  rules: ['<b>Keep storage and computers apart</b>, and switch the computers off.', '<b>A table is a list of files</b> that everybody agrees on.', '<b>For every new tool, ask what hurt before it.</b>'],
  interview: 'Cloud storage such as S3 separated storage from compute, so each can grow and be paid for alone. Warehouses such as BigQuery, Redshift and Snowflake removed the hardware, and cheap storage turned ETL into ELT. Companies still kept a lake for open files and a warehouse for safe tables, with copies between them. Table formats, Iceberg, Delta Lake and Hudi, closed that gap by keeping a record of which files belong to each version of a table, which gives transactions and time travel on plain files. That is the lakehouse. A single warehouse is still the simpler choice for a small company with structured data.'
});
