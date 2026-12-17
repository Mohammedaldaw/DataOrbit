# ML Foundations for Data Engineers: Concept Checklists and Best Learning Sources (as of Dec 2026)

Scope note: Foundation level for data engineers / ML-adjacent roles, not research scientists. Concept checklists combine (a) items confirmed by fetched course or doc pages (cited) and (b) standard textbook knowledge, which appears under "Inferences" because no single page was fetched to back each line. URLs marked [verified] were fetched or returned by search during this research (Dec 2026). URLs marked [unverified] are well-known canonical URLs that were not fetched in this session.

---

## Q0. Cross-cutting sources: which ones cover most of the six topics?

### Takeaway
Three free resources cover nearly the whole syllabus: Google's ML Crash Course (refreshed, now includes Embeddings, LLMs, Production ML), StatQuest (intuition videos for every algorithm and metric), and Chip Huyen's free ML Interviews Book (200+ interview questions). Two books are worth paying for: Géron's new *Hands-On ML with Scikit-Learn and PyTorch* (Oct 2025) and Huyen's *Designing Machine Learning Systems* (MLOps and data-centric). Andrew Ng's ML Specialization is the best structured course for intuition.

### Cited Findings
- **Google Machine Learning Crash Course (MLCC)** [verified] https://developers.google.com/machine-learning/crash-course. Modules: ML Models (Linear Regression, Logistic Regression, Classification); Data (Numerical Data, Categorical Data, Datasets/Generalization/Overfitting); Advanced (Neural Networks, Embeddings, Intro to LLMs, new); Real-world ML (Production ML Systems, AutoML, new; ML Fairness). It is described as a refreshed relaunch with more interactive learning, in use since 2018. — [Google MLCC](https://developers.google.com/machine-learning/crash-course). Free (Google Developers content, no paywall shown; the page itself does not state a price).
- **Machine Learning Specialization (Andrew Ng, DeepLearning.AI + Stanford Online)** [verified] https://www.deeplearning.ai/courses/machine-learning-specialization/. Three courses: (1) Supervised ML: Regression and Classification (linear/multiple regression, logistic regression, gradient descent, overfitting); (2) Advanced Learning Algorithms (neural networks, TensorFlow, activations, multiclass, bias/variance, decision trees, tree ensembles); (3) Unsupervised Learning, Recommenders, RL (clustering, anomaly detection, collaborative/content-based recommenders, PCA, RL). About 95 hours total, 151 videos, 42 graded assignments, around 10 weeks at 5 h/week. Free audit available; certificate requires paid Coursera or DeepLearning.AI Pro ($25/mo annual, $30/mo monthly). — [DeepLearning.AI](https://www.deeplearning.ai/courses/machine-learning-specialization/)
- **StatQuest (Josh Starmer)** [verified] https://statquest.org/video_index.html. Categories include Statistics Fundamentals, Machine Learning, Neural Networks/Deep Learning/AI, Optimization. Directly relevant videos: "Machine Learning Fundamentals: Bias and Variance", "Machine Learning Fundamentals: Cross Validation", "ROC and AUC", "Gradient Descent", "Decision and Classification Trees, Clearly Explained!!!", "Random Forests Part 1", "Gradient Boost Part 1", "XGBoost Part 1", "K-Means Clustering", "Neural Networks Part 1: The Essential Main Ideas", "Neural Networks Part 2: Backpropagation Main Ideas", "Neural Networks Part 11: Word Embedding and Word2Vec", "Neural Networks Part 14: Transformers". Paid companion books: *The StatQuest Illustrated Guide to Machine Learning* and *The StatQuest Illustrated Guide to Neural Networks and AI* (with PyTorch tutorials). Videos are free on YouTube. — [StatQuest video index](https://statquest.org/video_index.html)
- **Introduction to Machine Learning Interviews Book (Chip Huyen, 2021)** [verified] https://huyenchip.com/ml-interviews-book/. Part I covers ML roles, the interview process and preparation; Part II has 200+ knowledge questions labeled by difficulty. Relevant sections: Ch 7 "Machine learning workflows" (7.1 Basics; 7.3 Objective functions, metrics, and evaluation), Ch 8.1 "Classical machine learning". It has no MLOps chapter; for systems design it points to Stanford CS 329S. Free online, source on GitHub. — [ML Interviews Book](https://huyenchip.com/ml-interviews-book/)
- **Hands-On Machine Learning with Scikit-Learn and PyTorch (Aurélien Géron, O'Reilly, Oct 2025)** [verified] https://www.oreilly.com/library/view/-/9798341607972 ; notebooks and errata at https://ageron.github.io. This is a new PyTorch-based title, not a 4th edition of the Keras/TensorFlow book (that book's 3rd edition remains a related title). It covers classical ML through transformers and diffusion models, plus unsupervised learning and RL. About 830 to 878 pages. Paid; code notebooks are free. — [O'Reilly listing](https://www.oreilly.com/library/view/-/9798341607972); [ageron.github.io](https://ageron.github.io)
- **Designing Machine Learning Systems (Chip Huyen, O'Reilly, 2022)** [O'Reilly page returned 403; chapter URLs verified via search] https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/. Ch 8 "Data Distribution Shifts and Monitoring" (types of shifts, detection, addressing them, monitoring/observability) and Ch 9 "Continual Learning and Test in Production" (updating models continually to adapt to shifts). It defines covariate shift as P(X) changing while P(Y|X) stays the same, and label shift as P(Y) changing while P(X|Y) stays the same. Paid. — [Ch 8](https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/ch08.html); [Ch 9](https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/ch09.html); free community summary: [serodriguez68 summary](https://github.com/serodriguez68/designing-ml-systems-summary/blob/main/08-data-distribution-shifts-and%20monitoring-in-production.md)
- **Made With ML (Goku Mohandas, now part of Anyscale)** [verified] https://madewithml.com/. Two tracks: Foundations (NumPy, Pandas, PyTorch, linear/logistic regression, neural nets, data quality, CNNs, embeddings, RNNs, attention, transformers) and MLOps (design, data prep/distributed, training, tracking, tuning, evaluation, serving, testing code/data/models, versioning, CI/CD, monitoring, data engineering). Self-paced lessons and an active GitHub repo. The page has a 2025 copyright, but the citation example says 2023, so content updates may lag. — [Made With ML](https://madewithml.com/)
- **fast.ai Practical Deep Learning for Coders** [verified] https://course.fast.ai/. Free, 2022 edition of Part 1, 9 lessons of about 90 minutes: Getting started, Deployment, Neural net foundations, NLP, From-scratch model, Random forests, Collaborative filtering, CNNs, Data ethics. Uses PyTorch, fastai, Hugging Face. It is top-down and code-first. The latest Part 1 is still the 2022 recording, so it is older than other options. — [fast.ai](https://course.fast.ai/)
- **3Blue1Brown Neural Networks series** https://www.3blue1brown.com/topics/neural-networks [page reachable, but lesson titles were not rendered in the fetch]. — [3Blue1Brown](https://www.3blue1brown.com/topics/neural-networks)

### Inferences
- For a DE learner the best order is: StatQuest or MLCC for intuition, then the Ng Specialization (Courses 1 and 2) for depth, then Huyen's Interviews Book for drilling, then *Designing ML Systems* plus Made With ML for the platform/MLOps side, which is where DE interviews focus.
- fast.ai is optional for DEs: it is code-first and deep-learning-heavy, and the 2022 recording is dated.
- From general knowledge, the 3Blue1Brown series has chapters on what a neural network is, gradient descent, backpropagation intuition, backprop calculus, and (added 2024) transformers/attention chapters. Titles were not confirmed in this session; verify on the YouTube playlist before linking specific chapters.

### Gaps
- Could not fetch the O'Reilly page for *Designing ML Systems* (403), so the full chapter list and publication month were not confirmed (2022 from general knowledge).
- Exact 3Blue1Brown lesson titles not retrieved.
- Coursera audit-mode policy changes over time; the "free audit" claim is from the DeepLearning.AI page and should be rechecked before publishing.

---

## Q1. ML basics: what checklist do interviewers expect, and which sources?

### Takeaway
DEs must explain learning paradigms, regression vs classification, the intuition behind 5 or 6 core algorithms, loss functions, and gradient descent. Ng Course 1 and 2, MLCC's ML Models module, and StatQuest cover all of it.

### Cited Findings
- Ng Course 1 covers linear and multiple regression, logistic regression, gradient descent and overfitting. Course 2 covers decision trees and tree ensembles. Course 3 covers clustering and RL. — [DeepLearning.AI](https://www.deeplearning.ai/courses/machine-learning-specialization/)
- MLCC covers Linear Regression, Logistic Regression and Classification as its first section. — [Google MLCC](https://developers.google.com/machine-learning/crash-course)
- StatQuest has dedicated videos on gradient descent, decision trees, random forests, gradient boost, XGBoost and k-means. — [StatQuest](https://statquest.org/video_index.html)
- Huyen's Interviews Book Ch 8.1 "Classical machine learning" has question banks on these algorithms. — [ML Interviews Book](https://huyenchip.com/ml-interviews-book/)

### Inferences (concept checklist; standard textbook knowledge)
- **Paradigms**: supervised (labeled X→y), unsupervised (structure without labels: clustering, dimensionality reduction, anomaly detection), self-supervised (labels derived from the data itself; how LLMs and word2vec are trained), reinforcement learning (agent, reward, policy). Semi-supervised is a variant.
  - Follow-up: "Fraud detection with few labels: which paradigm?" Supervised if labels exist; anomaly detection (unsupervised) when they don't.
- **Regression vs classification**: continuous target vs discrete class. Logistic regression is a classifier despite its name, because it outputs a probability that is then thresholded.
- **Algorithms at intuition level**:
  - Linear regression: weighted sum of features, minimizes MSE, interpretable coefficients, assumes a roughly linear relationship.
  - Logistic regression: linear score passed through a sigmoid to get a probability, trained with log loss (cross-entropy). The baseline for binary classification.
  - Decision tree: recursive if/else splits chosen to maximize purity (Gini/entropy) or reduce variance. Interpretable, but overfits when deep.
  - Random forest: **bagging** of many deep trees on bootstrap samples plus random feature subsets, then averaging. Reduces variance; robust default; parallel training.
  - Gradient boosting (XGBoost, LightGBM, CatBoost): **boosting** of shallow trees built sequentially, each fitting the residual errors of the previous ones. Reduces bias; usually the strongest on tabular data; more hyperparameter-sensitive; sequential.
  - Follow-up: "Bagging vs boosting?" Parallel and variance-reducing vs sequential and bias-reducing.
  - k-means: choose k, assign points to the nearest centroid, recompute centroids, repeat. Needs scaled features; pick k with the elbow or silhouette method; assumes roughly spherical clusters.
  - Also worth a line: k-NN (lazy, distance-based), Naive Bayes, PCA (dimensionality reduction).
- **Loss functions**: MSE (penalizes large errors, sensitive to outliers), MAE (robust to outliers), Huber (a blend of the two), log loss / binary cross-entropy (classification), categorical cross-entropy (multiclass). Loss is what you optimize; a metric is what you report. They can differ.
- **Gradient descent**: iteratively step the parameters opposite the gradient of the loss. The learning rate is the step size: too high diverges, too low is slow. Variants: batch, stochastic (SGD), mini-batch (the default), plus optimizers such as Adam. Features need scaling for good convergence.
- **When to use which (DE-relevant)**: tabular business data, start with gradient boosting or a logistic regression baseline. Unstructured data (text, images), neural networks or pretrained embeddings. Interpretability or regulation, linear models or shallow trees.

### Gaps
- No single fetched source ranks "most asked" algorithms for DE interviews specifically; the checklist reflects consensus coverage across the cited courses.

---

## Q2. Generalization: checklist and sources

### Takeaway
This is the most-asked conceptual area. DEs are expected to own **data leakage** and **split strategy** because those are pipeline concerns.

### Cited Findings
- MLCC has a "Datasets, Generalization, and Overfitting" module. — [Google MLCC](https://developers.google.com/machine-learning/crash-course)
- Ng Course 2 covers bias and variance; Course 1 covers overfitting. — [DeepLearning.AI](https://www.deeplearning.ai/courses/machine-learning-specialization/)
- StatQuest: "Machine Learning Fundamentals: Bias and Variance" and "Machine Learning Fundamentals: Cross Validation". — [StatQuest](https://statquest.org/video_index.html)
- Feast's point-in-time joins with `filter_by_created_timestamp=True` exist explicitly "to keep backfilled values from leaking into training data". This links leakage to a DE-owned tool. — [Feast docs](https://docs.feast.dev/getting-started/concepts/point-in-time-joins)

### Inferences (concept checklist)
- **Overfitting vs underfitting**: overfitting means low training error and high validation error (memorizing noise). Underfitting means both errors are high (model too simple). Diagnose with learning curves.
- **Bias-variance tradeoff**: bias is error from wrong assumptions (underfit); variance is sensitivity to the particular training sample (overfit). More complexity lowers bias and raises variance.
- **Fixes for overfitting**: more data, regularization, simpler model, early stopping, dropout (neural nets), feature selection, ensembling (bagging). **Fixes for underfitting**: more features, a more complex model, less regularization.
- **Regularization**: L1/Lasso (pushes coefficients to exactly zero, so it also selects features), L2/Ridge (shrinks all coefficients, handles correlated features), Elastic Net (both). Follow-up: "L1 vs L2, when to use each?"
- **Splits**: train (fit), validation (tune hyperparameters and choose a model), test (one final unbiased estimate; never tune on it). Typical splits are 70/15/15 or 80/10/10.
  - **Time-based split** for temporal data: train on the past, test on the future. A random split here leaks future information. This is a top DE follow-up.
  - **Group split** keeps all rows for a user or customer on one side.
- **Cross-validation**: k-fold (average across k folds; good for small data), stratified k-fold (preserves class ratios), time-series CV (expanding or rolling window). It costs k times the compute.
- **Data leakage** (prime DE topic): target leakage (a feature only known after the outcome, such as "refund_issued" when predicting churn), train-test contamination (fitting the scaler or imputer on the full dataset before splitting), temporal leakage (future data in training rows), duplicate rows across splits. Fixes: point-in-time correct joins, split before preprocessing, pipelines fit on train only.
- **Class imbalance**: accuracy is misleading. Remedies: stratified splits, class weights, resampling (undersample the majority, oversample the minority, SMOTE), threshold tuning, and choosing PR-AUC, recall or F1 as the metric.

### Gaps
- No authoritative source fetched specifically ranking leakage questions in DE interviews; strong consensus but uncited here.

---

## Q3. Metrics: checklist and sources

### Takeaway
Know the confusion matrix cold, and be able to say which metric suits which business cost (false negatives vs false positives) and why accuracy fails under imbalance.

### Cited Findings
- From Google MLCC: use accuracy only as a rough indicator on balanced data. Prioritize recall when "false negatives are more expensive than false positives" (disease detection, early warning). Prioritize precision when the accuracy of positive predictions matters most. F1 is the harmonic mean, preferable to accuracy on imbalanced data, and tracks the worse of precision and recall. With 1% positives, always predicting negative gives about 99% accuracy. All these metrics depend on the decision threshold, and precision and recall trade off as it moves. — [MLCC: Accuracy, precision, recall](https://developers.google.com/machine-learning/crash-course/classification/precision-and-recall)
- StatQuest "ROC and AUC" video. — [StatQuest](https://statquest.org/video_index.html)
- Huyen Interviews Book §7.3 "Objective functions, metrics, and evaluation". — [ML Interviews Book](https://huyenchip.com/ml-interviews-book/)

### Inferences (concept checklist)
- **Confusion matrix**: TP, FP, TN, FN. Precision = TP/(TP+FP). Recall (TPR, sensitivity) = TP/(TP+FN). FPR = FP/(FP+TN). Specificity = TN/(TN+FP).
- **ROC-AUC**: area under the TPR-vs-FPR curve across all thresholds. Threshold-independent; equals the probability that a random positive is ranked above a random negative. It can look optimistic under heavy imbalance because the large TN count keeps FPR small.
- **PR-AUC (average precision)**: area under the precision-recall curve. Preferred when positives are rare (fraud, anomalies) because it ignores TN.
- **Follow-up "ROC-AUC vs PR-AUC?"** Balanced data, or you care about both classes: ROC-AUC. Rare positives you care about: PR-AUC.
- **Regression metrics**: MAE (average absolute error, robust to outliers, same units as the target), RMSE (penalizes large errors more, same units), R² (share of variance explained), MAPE (percentage error; breaks when actual values are near 0).
  - Follow-up: "RMSE vs MAE?" Use RMSE when large errors are disproportionately bad (for example inventory stockouts) and MAE when all errors cost the same or outliers are noise.
- **Business mapping examples**: spam filter, favor precision (don't lose real email). Cancer screening or fraud flagging, favor recall. Ranking or recommendation: precision@k, NDCG (mention only).
- Offline metrics vs online/business metrics (CTR, revenue, measured with A/B tests). This bridges into MLOps.

### Gaps
- The MLCC precision/recall page did not cover ROC/PR-AUC. MLCC has a separate "ROC and AUC" page [unverified URL: https://developers.google.com/machine-learning/crash-course/classification/roc-and-auc].

---

## Q4. Feature engineering and feature stores: checklist and sources

### Takeaway
This is the most DE-native ML topic. Interviewers expect point-in-time correctness, online vs offline stores, materialization, and training-serving skew. The vendor landscape changed in 2025: Databricks agreed to acquire Tecton's assets.

### Cited Findings
- Feast point-in-time joins: `get_historical_features(entity_df, features)` attaches to each entity row the feature values as of that row's timestamp, looking backward. TTL limits how far back it looks, and TTL is relative to each entity row's timestamp, not query time. `filter_by_created_timestamp=True` prevents backfilled values from leaking and reproduces "what the online store would have served at each event time". — [Feast: Point-in-time joins](https://docs.feast.dev/getting-started/concepts/point-in-time-joins)
- Feast concepts: project (top-level namespace), feature view (a group of features backed by a data source), data source (batch or streaming push), materialization (loading feature values from batch sources into the online store), registry (catalog of feature definitions), feature server for online serving, offline retrieval via a warehouse or compute engine. — [Feast: Overview](https://docs.feast.dev/getting-started/concepts/overview)
- Databricks announced on Aug 22, 2025 that Tecton, "the leading real-time enterprise feature store" (fraud, risk scoring, personalization), would join Databricks to power Agent Bricks. Fenwick describes it as an acquisition of Tecton's assets. Databricks Ventures had invested in Tecton in 2022. — [Databricks blog](https://databricks.com/blog/tecton-joining-databricks-power-real-time-data-personalized-ai-agents); [Fenwick](https://www.fenwick.com/insights/experience/fenwick-represents-databricks-in-acquisition-of-the-assets-of-tecton); [Reuters via Yahoo](https://finance.yahoo.com/news/exclusive-databricks-buy-sequoia-backed-231059015.html)
- MLCC covers "Working with Numerical Data" and "Working with Categorical Data" (feature engineering). — [Google MLCC](https://developers.google.com/machine-learning/crash-course)

### Inferences (concept checklist)
- **Feature engineering**: scaling (standardization vs min-max; needed for distance-based models and gradient descent, not for trees), encoding categoricals (one-hot for low cardinality; target/hash encoding or embeddings for high cardinality), handling missing values (impute plus a missing-indicator flag), binning, log transforms for skewed data, date/time features, aggregations over windows ("transactions in the last 7 days", the classic DE feature), feature crosses.
- **Feature store purpose**: a single definition of each feature used for both training and serving, reuse across teams, discovery/registry, point-in-time correct training sets, low-latency serving.
- **Offline store vs online store** (key follow-up): offline holds full history in a warehouse or lake (BigQuery, Snowflake, Delta/Iceberg) for training-set generation and batch scoring, optimized for throughput. Online holds only the latest value per entity in a key-value store (Redis, DynamoDB) for millisecond lookups at inference time. Materialization syncs offline to online.
- **Point-in-time correctness**: every training label joins only to feature values known at the label's timestamp. It is an "as-of" join, similar to SCD Type 2 lookups. Without it you get leakage, which inflates offline metrics while the model disappoints in production.
- **Training-serving skew**: the model sees different feature values or distributions in production than in training. Causes: separate code paths (SQL for training, Java for serving), freshness lag in the online store, different handling of nulls or defaults, time-travel bugs. Fixes: shared transformation logic (a feature store), logging served features and training on those logs, skew monitoring.
- **Batch vs streaming vs on-demand features**: daily aggregates (batch), last-5-minutes counts (streaming, e.g. Kafka/Flink to the online store), request-time features computed at inference (on-demand).
- **Landscape (late 2026)**: Feast (open source, self-managed), Databricks Feature Store / Feature Engineering in Unity Catalog (now plus Tecton technology), Tecton (now within Databricks), Hopsworks, Vertex AI Feature Store, SageMaker Feature Store. "Feature store vs just a warehouse table?" A warehouse table alone gives you no online serving, no point-in-time join helpers and no feature registry.

### Gaps
- Feast docs fetched did not define the online/offline store or "training-serving skew" verbatim. Recommend also citing the Feast "Online store" and "Offline store" concept pages [unverified URLs: https://docs.feast.dev/getting-started/components/online-store, https://docs.feast.dev/getting-started/components/offline-store] and Databricks feature engineering docs [unverified: https://docs.databricks.com/en/machine-learning/feature-store/index.html].
- Could not confirm whether the Databricks–Tecton deal has formally closed or what happened to the standalone Tecton product; recheck before publishing.
- Feast's current version and governance status were not shown on the fetched pages.

---

## Q5. Neural network basics and embeddings: checklist and sources

### Takeaway
DEs need intuition, not math derivations: what a neuron and an activation do, how backprop and gradient descent train weights, epochs vs batches, and especially **embeddings plus cosine similarity**, which underpin vector databases and RAG pipelines DEs now build.

### Cited Findings
- MLCC includes Neural Networks, Embeddings, and Intro to LLMs modules. — [Google MLCC](https://developers.google.com/machine-learning/crash-course)
- Ng Course 2: neural networks, TensorFlow, activation functions, multiclass classification. — [DeepLearning.AI](https://www.deeplearning.ai/courses/machine-learning-specialization/)
- StatQuest Neural Networks series: Part 1 (essential main ideas), Part 2 (backpropagation main ideas), Part 11 (word embedding and word2vec), Part 14 (transformers). — [StatQuest](https://statquest.org/video_index.html)
- Made With ML Foundations: neural networks, embeddings, RNNs, attention, transformers (PyTorch). — [Made With ML](https://madewithml.com/)
- fast.ai Lesson 3 "Neural net foundations" and Lesson 5 "From-scratch model". — [fast.ai](https://course.fast.ai/)
- Géron's 2025 book has a "Building Neural Networks with PyTorch" chapter and continues through transformers. — [O'Reilly](https://www.oreilly.com/library/view/-/9798341607972)

### Inferences (concept checklist)
- **Neuron**: a weighted sum of inputs plus a bias, passed through an activation. **Layers**: input, hidden, output. "Deep" means many hidden layers.
- **Activations**: ReLU (default for hidden layers; cheap; fixes vanishing gradients), sigmoid (binary output probability), softmax (multiclass probabilities summing to 1), tanh. Why nonlinearity? Without it, stacked layers collapse into a single linear model.
- **Forward pass, loss, backpropagation**: backprop applies the chain rule to compute the gradient of the loss with respect to every weight, and the optimizer (SGD or Adam) updates the weights.
- **Epoch vs batch vs iteration**: an epoch is one full pass over the training data; a batch is the subset used for one gradient update; iterations per epoch = N / batch size. Batch size trades GPU memory against gradient noise. Follow-up: "Why mini-batches?" They balance speed, memory and stable updates.
- **Overfitting controls for neural nets**: dropout, early stopping, weight decay (L2), data augmentation.
- **Embeddings**: dense, low-dimensional learned vectors in which similar items lie close together. They replace sparse one-hot encodings for words, users, products and documents.
  - **word2vec intuition**: "you know a word by the company it keeps". Skip-gram predicts context words from the center word; CBOW predicts the center word from its context. The classic illustration is king − man + woman ≈ queen.
  - **Vector similarity**: cosine similarity (angle only, ignores magnitude, range −1 to 1; standard for text embeddings), dot product (equals cosine when vectors are normalized), Euclidean/L2 distance. Follow-up: "Cosine vs Euclidean?" Use cosine when direction carries the meaning and lengths vary, as with text embeddings.
  - **DE link**: embeddings stored in vector DBs or indexes (pgvector, Pinecone, Databricks Vector Search) with approximate nearest neighbor (ANN) indexes (HNSW, IVF). This bridges to RAG, covered in another researcher's scope.
- CNNs, RNNs and transformers at one-line awareness only (images, sequences, attention-based models behind LLMs).

### Gaps
- 3Blue1Brown chapter titles not confirmed (see Q0).
- No fetched source specifically on vector similarity metrics; Google MLCC's Embeddings module and the Pinecone/Weaviate docs would be good citations [unverified].

---

## Q6. MLOps basics: checklist and sources

### Takeaway
For DE interviews, MLOps is the highest-value ML area: experiment tracking, model registry (MLflow 3 aliases), batch vs online inference, drift types and monitoring, retraining triggers, and CI/CD/CT for ML. *Designing ML Systems* Ch 8–9, Made With ML's MLOps track, and the MLflow docs are the core sources.

### Cited Findings
- MLflow Model Registry: a **registered model** is a named entry holding versions, aliases, tags and metadata. **Model versions** auto-increment from 1 on each registration. **Aliases** are movable named pointers to a version, such as `champion`, referenced as `models:/MyModel@champion`; reassigning the alias switches production to another version without code changes. **Tags** are key-value labels. The docs reference "MLflow 3" and an MLflow 3 Migration Guide, implying MLflow 3 is current. Stages (Staging/Production) are still mentioned, in the OSS section. — [MLflow Model Registry docs](https://mlflow.org/docs/latest/ml/model-registry/)
- *Designing ML Systems* Ch 8 covers data distribution shift types (covariate: P(X) changes, P(Y|X) stays the same; label: P(Y) changes, P(X|Y) stays the same), detection along spatial and temporal dimensions (treating inputs as time series), addressing shifts, and monitoring/observability. Ch 9 covers continual learning and testing in production. — [Search summary of O'Reilly Ch 8/9](https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/ch08.html); [serodriguez68 summary](https://github.com/serodriguez68/designing-ml-systems-summary/blob/main/08-data-distribution-shifts-and%20monitoring-in-production.md)
- Made With ML MLOps track: tracking, tuning, evaluation, serving, testing (code/data/models), versioning, jobs and services, CI/CD workflows, monitoring, data engineering. — [Made With ML](https://madewithml.com/)
- MLCC "Production ML Systems" module. — [Google MLCC](https://developers.google.com/machine-learning/crash-course)
- Huyen's Interviews Book points readers to Stanford CS 329S (ML Systems Design) for systems questions. — [ML Interviews Book](https://huyenchip.com/ml-interviews-book/)

### Inferences (concept checklist)
- **ML lifecycle**: problem framing, data, features, training, evaluation, registry, deployment, monitoring, retraining (a loop).
- **Experiment tracking**: log parameters, metrics, artifacts, code version, data version and environment per run, so results are reproducible and comparable. Tools: MLflow Tracking, Weights & Biases.
- **Model registry**: versioning, lineage (which run and data produced the model), aliases/stages for promotion, approval gates. Follow-up: "Why not just save a pickle to S3?" You lose lineage, governance, rollback and discoverability.
- **Deployment patterns, batch vs online inference** (key DE follow-up):
  - Batch: score everything on a schedule (Airflow/Databricks job) and write predictions to a table. Simple, cheap, high throughput, predictions can be stale. Examples: churn scores, nightly recommendations, lead scoring.
  - Online/real-time: a REST/gRPC endpoint serves each request in milliseconds and needs the online feature store. Examples: fraud at checkout, search ranking.
  - Streaming: score events from Kafka as they arrive (near real time).
  - Rollout strategies: shadow, canary, A/B test, blue-green.
- **Monitoring**: operational (latency, throughput, errors), data quality (nulls, schema changes, ranges; tools like Great Expectations), prediction distribution, model performance once labels arrive (often delayed).
- **Drift** (key follow-up "data drift vs concept drift"): data/covariate drift is P(X) changing (new user demographics). Label/prior shift is P(Y) changing. Concept drift is P(Y|X) changing, meaning the relationship itself moves (fraud patterns adapt, COVID-era buying behavior). Detection: PSI, KS test, KL/JS divergence, comparison against a training reference window. Tools: Evidently, WhyLabs, Databricks Lakehouse Monitoring.
- **Retraining**: scheduled (daily or weekly), triggered (drift or performance threshold), or continual/online learning. Must reuse the same pipeline and point-in-time features.
- **CI/CD for ML**: CI tests code, data (schema and expectation tests) and model (minimum metric thresholds, comparison against the champion). CD packages and deploys. **CT (continuous training)** automates retraining. Also version code, data and model together (Git, DVC or Delta/Iceberg time travel, the registry).
- **Training-serving skew** reappears here as a monitoring item (see Q4).
- **Maturity framing**: manual (level 0), automated training pipeline (level 1), automated CI/CD of the pipeline (level 2). This is Google's well-known MLOps levels framework [unverified URL: https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning].

### Gaps
- MLflow docs did not explicitly state whether stages are deprecated (from general knowledge, aliases replaced stages starting in MLflow 2.9; not confirmed in-session).
- Google's MLOps levels doc and the Evidently drift docs were not fetched.
- No authoritative 2026 survey found ranking the MLOps questions asked of DEs.

---

## Source table for the DE Academy site (summary)

| Source | URL | Covers | Cost | Why |
|---|---|---|---|---|
| Google ML Crash Course | https://developers.google.com/machine-learning/crash-course | Q1–Q6 (incl. Embeddings, LLMs, Production ML) | Free | Authoritative, interactive, refreshed |
| Andrew Ng ML Specialization | https://www.deeplearning.ai/courses/machine-learning-specialization/ | Q1, Q2, Q5 | Free audit / paid cert | Best structured intuition course, about 95 h |
| StatQuest | https://statquest.org/video_index.html | Q1, Q2, Q3, Q5 | Free videos; books paid | Clearest short visual explainers per concept |
| 3Blue1Brown Neural Networks | https://www.3blue1brown.com/topics/neural-networks | Q5 | Free | Best visual intuition for NNs and backprop |
| Huyen, ML Interviews Book | https://huyenchip.com/ml-interviews-book/ | Interview drilling, Q1–Q3 | Free | 200+ graded interview questions |
| Géron, Hands-On ML with Scikit-Learn and PyTorch (2025) | https://www.oreilly.com/library/view/-/9798341607972 ; https://ageron.github.io | Q1–Q5 | Paid (notebooks free) | Most complete practical book, current PyTorch |
| Huyen, Designing ML Systems | https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/ | Q4, Q6 | Paid | Best book on the data/platform side of ML |
| Made With ML | https://madewithml.com/ | Q5, Q6 | Free | End-to-end MLOps with code |
| fast.ai Part 1 | https://course.fast.ai/ | Q5 (optional) | Free | Code-first DL; 2022 recording |
| Feast docs | https://docs.feast.dev/getting-started/concepts/point-in-time-joins | Q4 | Free | Canonical point-in-time join explanation |
| MLflow docs | https://mlflow.org/docs/latest/ml/model-registry/ | Q6 | Free | De facto tracking/registry standard (MLflow 3) |
