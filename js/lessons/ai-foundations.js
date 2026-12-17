window.DE_LESSONS = window.DE_LESSONS || [];
/* Module 06 · AI foundations (added in the 2026-12 upgrade). The data engineer's view of ML and LLMs.
   Running example: the food delivery app in Riyadh. English only.
   Numbers marked "example" in table titles are illustrative, chosen to make the arithmetic visible. */

/* ============ 1. ML basics and metrics ============ */
DE_LESSONS.push({
  id: 'ml-basics', module: 'ai-foundations', order: 1, icon: 'chart', view: 'iso',
  title: { en: 'Machine learning basics and metrics' },
  level: 'Beginner', minutes: 10, tags: ['machine learning', 'supervised', 'regression', 'classification', 'overfitting', 'train test split', 'leakage', 'precision', 'recall', 'f1', 'imbalance'],
  metrics: [
    { id: 'task', label: { en: 'Task' }, v: '—' },
    { id: 'metric', label: { en: 'Metric' }, v: '—' },
    { id: 'result', label: { en: 'Result' }, v: '—' }
  ],
  nodes: [
    { id: 'data', gx: 0, gy: 1, label: 'past orders', sub: 'with known outcomes', icon: 'table', tone: 'store', size: 1.05 },
    { id: 'feat', gx: 1.8, gy: 1, label: 'features', sub: 'distance, hour, load', icon: 'filter', tone: 'proc' },
    { id: 'model', gx: 3.6, gy: 1, label: 'model', sub: 'learns weights', icon: 'cube', tone: 'proc', size: 1.15 },
    { id: 'pred', gx: 5.4, gy: 1, label: 'prediction', sub: 'P(late) = 0.82', icon: 'chart', tone: 'serve' }
  ],
  edges: [
    { id: 'a', from: 'data', to: 'feat', tone: 'read' },
    { id: 'b', from: 'feat', to: 'model', tone: 'read' },
    { id: 'c', from: 'model', to: 'pred', tone: 'write' }
  ],
  tables: [
    { id: 'tKinds', dock: 'tr', w: 450, title: 'three ways to learn', cols: ['kind', 'learns from', 'example'], hidden: true,
      rows: [['supervised', 'labelled examples', 'late or not, from past orders'], ['unsupervised', 'no labels', 'customer segments'], ['self-supervised', 'labels made from the data', 'LLMs: predict the next token']] },
    { id: 'tTask', dock: 'tr', w: 450, title: 'one dataset, two questions', cols: ['question', 'type', 'output', 'metric'], hidden: true,
      rows: [['how many minutes?', 'regression', '38 min', 'MAE in minutes'], ['will it be late?', 'classification', 'P(late), then a threshold', 'precision, recall']] },
    { id: 'tTrain', dock: 'tr', w: 450, title: 'training lowers the loss (example)', cols: ['epoch', 'log loss', 'what it learned'], hidden: true,
      rows: [['1', '0.69', 'nothing yet: a coin flip'], ['5', '0.41', 'distance matters most'], ['20', '0.33', 'hour and kitchen load too']] },
    { id: 'tFit', dock: 'tr', w: 450, title: 'train vs validation error (example)', cols: ['model', 'train', 'validation', 'verdict'], hidden: true,
      rows: [['too simple', '24%', '25%', 'underfit'], ['about right', '14%', '16%', 'good'], ['too complex', '2%', '27%', 'overfit']] },
    { id: 'tSplit', dock: 'tr', w: 450, title: 'split by time, not at random', cols: ['split', 'months', 'used for'], hidden: true,
      rows: [['train', 'Jan to Sep', 'fit the weights'], ['validation', 'Oct', 'tune, pick a model'], ['test', 'Nov', 'one final check'], ['random split', 'mixed', 'the future leaks into training']] },
    { id: 'tLeak', dock: 'tr', w: 450, title: 'features that leak', cols: ['feature', 'known at order time?', 'verdict'], hidden: true,
      rows: [['distance_km', 'yes', 'keep'], ['rating_after_delivery', 'no', 'leak: remove'], ['delivered_at', 'no', 'leak: it is the answer'], ['scaler fit on all rows', '—', 'leak: fit on train only']] },
    { id: 'tConf', dock: 'tr', w: 470, title: 'fraud: 10,000 orders, 100 fraudulent (example)', cols: ['model', 'caught', 'missed', 'false alarms', 'accuracy'], hidden: true,
      rows: [['always "not fraud"', '0', '100', '0', '99%'], ['our model', '80', '20', '120', '98.6%']] },
    { id: 'tPR', dock: 'tr', w: 450, title: 'our model at threshold 0.5', cols: ['metric', 'formula', 'value'], hidden: true,
      rows: [['precision', 'caught ÷ flagged', '80 ÷ 200 = 40%'], ['recall', 'caught ÷ all fraud', '80 ÷ 100 = 80%'], ['F1', 'harmonic mean of the two', '53%']] }
  ],
  steps: [
    { title: { en: 'A model learns a function from examples' }, short: { en: 'Learning' },
      say: { en: `Machine learning learns a function from examples. Feed it past orders with features like distance and hour, plus the answer, late or not. Without labels it can only find groups, and language models make labels from text itself.` },
      do: [{ focus: ['data', 'feat', 'model', 'pred'] }, { flow: 'a', label: 'past orders' }, { flow: 'b', label: 'features', delay: 600 }, { flow: 'c', label: 'P(late)', delay: 1200 }, { show: ['tKinds'] },
        { rows: 'tKinds', set: [{ c: ['supervised', 'labelled examples', 'late or not, from past orders'], t: 'hot' }, ['unsupervised', 'no labels', 'customer segments'], ['self-supervised', 'labels made from the data', 'LLMs: predict the next token']], mark: [0] },
        { metric: 'task', v: { en: 'predict late orders' } }, { metric: 'metric', v: '?' }, { metric: 'result', v: '—' }] },
    { title: { en: 'Regression predicts a number; classification a class' }, short: { en: 'Two tasks' },
      say: { en: `Two shapes of question. How many minutes will it take is regression, scored by average error in minutes. Will it be late is classification: the model gives a probability, and a threshold turns it into yes or no.` },
      do: [{ hide: ['tKinds'] }, { show: ['tTask'] }, { label: 'pred', text: 'prediction', sub: '38 min, or P(late)' },
        { rows: 'tTask', set: [{ c: ['how many minutes?', 'regression', '38 min', 'MAE in minutes'], t: 'new' }, { c: ['will it be late?', 'classification', 'P(late), then a threshold', 'precision, recall'], t: 'hot' }], mark: [0, 1] },
        { metric: 'task', v: { en: 'regression or classification' } }, { metric: 'metric', v: { en: 'MAE / precision, recall' } }] },
    { title: { en: 'Training: lower the loss, step by step' }, short: { en: 'Training' },
      say: { en: `Training means lowering a loss. Each pass, gradient descent nudges every weight in the direction that reduces the error. The learning rate sets the step size: too big and it overshoots, too small and it crawls.` },
      do: [{ hide: ['tTask'] }, { show: ['tTrain'] }, { label: 'model', text: 'model', sub: 'weights nudged every pass' }, { flow: 'b', count: 3, label: 'next batch' },
        { rows: 'tTrain', set: [['1', '0.69', 'nothing yet: a coin flip'], ['5', '0.41', 'distance matters most'], { c: ['20', '0.33', 'hour and kitchen load too'], t: 'new' }], mark: [2] },
        { metric: 'task', v: { en: 'fit the weights' } }, { metric: 'metric', v: { en: 'log loss' } }, { metric: 'result', v: '0.69 → 0.33' }] },
    { title: { en: 'Overfitting: perfect on training, poor on new data' }, short: { en: 'Overfitting' },
      say: { en: `A model that memorizes looks perfect on training data and fails on new data. Two percent training error but twenty seven on validation is overfitting. More data, a simpler model or regularization close the gap.` },
      do: [{ hide: ['tTrain'] }, { show: ['tFit'] },
        { rows: 'tFit', set: [['too simple', '24%', '25%', 'underfit'], { c: ['about right', '14%', '16%', 'good'], t: 'new' }, { c: ['too complex', '2%', '27%', 'overfit'], t: 'bad' }], mark: [2] },
        { state: 'model', s: 'warn' }, { metric: 'task', v: { en: 'generalize' } }, { metric: 'metric', v: { en: 'validation error' } }, { metric: 'result', v: { en: '2% train, 27% val' }, tone: 'warn' }] },
    { title: { en: 'Split by time, not at random' }, short: { en: 'Splits' },
      say: { en: `Split by time, not at random. Train on January to September, tune on October, test once on November. A random split lets future orders leak into training, and the score looks better than it will ever be.` },
      do: [{ hide: ['tFit'] }, { show: ['tSplit'] }, { label: 'data', text: 'past orders', sub: 'Jan to Sep: train' },
        { rows: 'tSplit', set: [{ c: ['train', 'Jan to Sep', 'fit the weights'], t: 'new' }, ['validation', 'Oct', 'tune, pick a model'], ['test', 'Nov', 'one final check'], { c: ['random split', 'mixed', 'the future leaks into training'], t: 'bad' }], mark: [3] },
        { state: 'model', s: '' }, { metric: 'task', v: { en: 'honest evaluation' } }, { metric: 'metric', v: { en: 'test once' } }, { metric: 'result', v: { en: 'time-based split' }, tone: 'ok' }] },
    { title: { en: 'Leakage: features from the future' }, short: { en: 'Leakage' },
      say: { en: `Leakage is the data engineer's job. A feature must exist at prediction time. Delivered at is the answer itself. A rating given after delivery is from the future. Even a scaler fitted on all rows leaks.` },
      do: [{ hide: ['tSplit'] }, { show: ['tLeak'] }, { label: 'feat', text: 'features', sub: 'only what is known at order time' },
        { rows: 'tLeak', set: [{ c: ['distance_km', 'yes', 'keep'], t: 'new' }, { c: ['rating_after_delivery', 'no', 'leak: remove'], t: 'bad' }, { c: ['delivered_at', 'no', 'leak: it is the answer'], t: 'bad' }, { c: ['scaler fit on all rows', '—', 'leak: fit on train only'], t: 'bad' }], mark: [1, 2, 3] },
        { state: 'feat', s: 'warn' }, { metric: 'task', v: { en: 'clean features' } }, { metric: 'metric', v: '—' }, { metric: 'result', v: { en: '3 leaks removed' }, tone: 'ok' }] },
    { title: { en: 'Accuracy lies when one class is rare' }, short: { en: 'Imbalance' },
      say: { en: `Accuracy lies when one class is rare. One order in a hundred is fraud, so always saying not fraud scores ninety nine percent and catches nothing. Our model scores slightly lower and catches eighty of a hundred.` },
      do: [{ hide: ['tLeak'] }, { show: ['tConf'] }, { label: 'data', text: 'past orders', sub: '10,000 orders, 100 fraud' }, { label: 'pred', text: 'prediction', sub: 'fraud or not' },
        { rows: 'tConf', set: [{ c: ['always "not fraud"', '0', '100', '0', '99%'], t: 'bad' }, { c: ['our model', '80', '20', '120', '98.6%'], t: 'new' }], mark: [0, 1] },
        { state: 'feat', s: '' }, { metric: 'task', v: { en: 'fraud detection' } }, { metric: 'metric', v: { en: 'not accuracy' }, tone: 'warn' }, { metric: 'result', v: { en: '99% but useless' }, tone: 'err' }] },
    { title: { en: 'Precision, recall and the threshold' }, short: { en: 'Precision, recall' },
      say: { en: `Precision asks how many flagged orders were fraud: forty percent. Recall asks how much fraud we caught: eighty percent. Raising the threshold trades recall for precision, so pick it by what a miss costs.` },
      do: [{ hide: ['tConf'] }, { show: ['tPR'] }, { label: 'pred', text: 'prediction', sub: 'flag if P(fraud) ≥ 0.5' },
        { rows: 'tPR', set: [{ c: ['precision', 'caught ÷ flagged', '80 ÷ 200 = 40%'], t: 'hot' }, { c: ['recall', 'caught ÷ all fraud', '80 ÷ 100 = 80%'], t: 'hot' }, ['F1', 'harmonic mean of the two', '53%']], mark: [0, 1] },
        { metric: 'task', v: { en: 'fraud detection' } }, { metric: 'metric', v: { en: 'precision, recall' } }, { metric: 'result', v: { en: 'P 40%, R 80%' } }] },
    { title: { en: 'Known at prediction time? Split by time. Metric by cost.' }, short: { en: 'Habit' },
      say: { en: `Before training anything, we list what is known at prediction time, split by time, and choose the metric from the cost of each mistake.` },
      do: [{ hide: ['tPR'] }, { label: 'data', text: 'past orders', sub: 'with known outcomes' }, { label: 'feat', text: 'features', sub: 'distance, hour, load' }, { label: 'pred', text: 'prediction', sub: 'P(late) = 0.82' }, { label: 'model', text: 'model', sub: 'learns weights' },
        { focus: ['data', 'feat', 'model', 'pred'] }, { flow: 'a' }, { flow: 'c', delay: 600 },
        { metric: 'task', v: { en: 'known at prediction time' }, tone: 'ok' }, { metric: 'metric', v: { en: 'chosen by cost' } }, { metric: 'result', v: { en: 'split by time' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'The checklist interviewers expect', body: `<table><tr><th>Topic</th><th>The short answer</th></tr>
      <tr><td>Bias vs variance</td><td>Underfitting is high bias (too simple); overfitting is high variance (too sensitive to the training sample)</td></tr>
      <tr><td>Fixing overfitting</td><td>More data, fewer features, regularization (L1 drives weights to zero, L2 shrinks them), early stopping, simpler model</td></tr>
      <tr><td>Bagging vs boosting</td><td>Bagging (random forest) trains trees in parallel on resamples and reduces variance; boosting (gradient boosting) trains them in sequence on the errors and reduces bias</td></tr>
      <tr><td>Loss vs metric</td><td>The loss is what training minimizes (log loss); the metric is what the business judges (recall at a fixed precision)</td></tr>
      <tr><td>Cross-validation</td><td>Rotate the validation fold; for time series use forward-chaining folds, never shuffled ones</td></tr>
      <tr><td>Logistic regression</td><td>Despite the name, a classifier: it outputs a probability</td></tr></table>` },
    { h: 'Leakage, the data engineer\'s share of ML', body: `<ul><li><b>Target leakage:</b> a feature that is a consequence of the label (delivered_at, refund_issued).</li>
      <li><b>Temporal leakage:</b> random splits on time-ordered data, or aggregates computed over the whole history (a 30-day average that includes days after the order).</li>
      <li><b>Preprocessing leakage:</b> scalers, encoders or imputers fitted before the split. Fit on train, apply to validation and test.</li>
      <li><b>Group leakage:</b> the same customer in train and test. Split by customer (group split) when the model will meet new customers.</li>
      <li><b>Duplicates</b> across splits, common after retried loads. Dedupe first.</li></ul>
      <p>The fix is the same as in feature stores: build every training row with values as of its own timestamp.</p>` },
    { h: 'Metrics cheat sheet', body: `<table><tr><th>Metric</th><th>Use when</th></tr>
      <tr><td>Precision</td><td>False alarms are expensive (blocking a good customer)</td></tr>
      <tr><td>Recall</td><td>Misses are expensive (letting fraud through)</td></tr>
      <tr><td>F1</td><td>You need one number and both errors matter; it tracks the worse of the two</td></tr>
      <tr><td>ROC-AUC</td><td>Ranking quality across thresholds with balanced classes</td></tr>
      <tr><td>PR-AUC</td><td>Ranking quality when positives are rare; ROC-AUC looks flattering there</td></tr>
      <tr><td>MAE vs RMSE</td><td>MAE is the average miss in minutes; RMSE punishes big misses more</td></tr></table>` }
  ],
  quiz: [
    { q: '1% of orders are fraud. A model always predicts "not fraud". Its accuracy?', a: ['1%', '50%', '99%', '0%'], c: 2, why: 'It is right on every legitimate order, and catches no fraud: accuracy hides it.' },
    { q: 'The model flags 200 orders; 80 are fraud, out of 100 fraud orders in total. Precision and recall?', a: ['80% and 40%', '40% and 80%', '40% and 40%', '80% and 80%'], c: 1, why: 'Precision = 80 ÷ 200; recall = 80 ÷ 100.' },
    { q: 'You predict delivery delays from 2025 orders. How should you split?', a: ['Random 80/20', 'By time: train on earlier months, test on later ones', 'By restaurant name', 'No split needed'], c: 1, why: 'Random splits let future patterns leak into training.' },
    { q: 'Train error 2%, validation error 27%. What is happening?', a: ['Underfitting', 'Overfitting', 'Data drift', 'Nothing'], c: 1, why: 'The model memorized the training set and does not generalize.' },
    { q: 'Which feature leaks for a "will this order be late?" model scored at order time?', a: ['distance_km', 'restaurant_open_orders at order time', 'courier_rating_after_delivery', 'hour_of_day'], c: 2, why: 'It only exists after the outcome.' }
  ],
  rules: ['<b>Ask what is known at prediction time</b> for every feature.', '<b>Split by time</b> for anything time-ordered.', '<b>Fit preprocessing on train only.</b>', '<b>Never report accuracy alone</b> on imbalanced data.', '<b>Pick the threshold by cost</b>, not by default 0.5.'],
  interview: 'Supervised learning fits a function from labelled examples: regression for numbers, classification for classes via a probability and a threshold. Training minimizes a loss with gradient descent; overfitting shows as low training but high validation error, fixed with more data, regularization or a simpler model. As a data engineer my main job is honest data: time-based splits, no target or temporal leakage, preprocessing fitted on train only. For metrics, accuracy misleads on imbalanced data, so I use precision and recall, choose the threshold from the cost of false alarms vs misses, and prefer PR-AUC when positives are rare.'
});

/* ============ 2. Embeddings and vector search ============ */
DE_LESSONS.push({
  id: 'vector-search', module: 'ai-foundations', order: 2, icon: 'search', view: 'iso',
  title: { en: 'Embeddings and vector search' },
  level: 'Intermediate', minutes: 10, tags: ['embeddings', 'cosine similarity', 'vector search', 'ann', 'ivf', 'hnsw', 'product quantization', 'recall@k', 'pgvector', 'filters'],
  metrics: [
    { id: 'vec', label: { en: 'Vectors' }, v: '—' },
    { id: 'method', label: { en: 'Search' }, v: '—' },
    { id: 'res', label: { en: 'Result' }, v: '—' }
  ],
  nodes: [
    { id: 'text', gx: 0, gy: 1, label: 'menu text', sub: 'spicy chicken wrap', icon: 'file', tone: 'src' },
    { id: 'emb', gx: 1.8, gy: 1, label: 'embedding model', sub: 'text → 1,024 numbers', icon: 'cube', tone: 'proc' },
    { id: 'idx', gx: 3.6, gy: 1, label: 'vector index', sub: 'nearest neighbours', icon: 'layers', tone: 'store', size: 1.15 },
    { id: 'res', gx: 5.4, gy: 1, label: 'top matches', sub: 'similar dishes', icon: 'table', tone: 'serve' }
  ],
  edges: [
    { id: 'a', from: 'text', to: 'emb', tone: 'read' },
    { id: 'b', from: 'emb', to: 'idx', tone: 'write' },
    { id: 'c', from: 'idx', to: 'res', tone: 'read' }
  ],
  tables: [
    { id: 'tEmb', dock: 'tr', w: 450, title: 'texts as vectors (first 3 numbers; example)', cols: ['text', 'vector'], hidden: true,
      rows: [['spicy chicken wrap', '[0.21, −0.40, 0.77, …]'], ['shawarma', '[0.19, −0.38, 0.71, …]'], ['vanilla ice cream', '[−0.52, 0.33, 0.04, …]']] },
    { id: 'tSim', dock: 'tr', w: 450, title: 'cosine similarity to "spicy chicken wrap" (example)', cols: ['dish', 'cosine', 'meaning'], hidden: true,
      rows: [['shawarma', '0.89', 'very close'], ['chicken burger', '0.74', 'related'], ['vanilla ice cream', '0.12', 'unrelated']] },
    { id: 'tRule', dock: 'tr', w: 450, title: 'rules for embeddings', cols: ['rule', 'why'], hidden: true,
      rows: [['one model for docs and queries', 'vectors from two models do not compare'], ['normalize, then dot or cosine', 'fast, and the rankings agree'], ['chunk long documents first', 'one vector cannot hold a manual']] },
    { id: 'tExact', dock: 'tr', w: 450, title: 'exact search: compare with everything', cols: ['quantity', 'value'], hidden: true,
      rows: [['vectors', '10M dishes and reviews'], ['dimensions', '1,024'], ['multiply-adds per query', '≈ 10 billion'], ['memory as float32', '≈ 41 GB']] },
    { id: 'tIVF', dock: 'tr', w: 450, title: 'IVF: search only nearby clusters', cols: ['step', 'what happens'], hidden: true,
      rows: [['build', 'k-means groups vectors into clusters'], ['query', 'pick the few nearest clusters'], ['scan', 'compare only vectors inside them'], ['catch', 'a match in a skipped cluster is missed']] },
    { id: 'tHNSW', dock: 'tr', w: 450, title: 'HNSW: a layered graph', cols: ['layer', 'holds', 'role'], hidden: true,
      rows: [['top', 'a few vectors', 'long jumps across the space'], ['middle', 'more vectors', 'narrow the region'], ['bottom', 'every vector', 'short hops to the nearest']] },
    { id: 'tPick', dock: 'tr', w: 470, title: 'choosing an index', cols: ['index', 'speed', 'memory', 'catch'], hidden: true,
      rows: [['flat (exact)', 'slow at scale', 'full', 'perfect recall'], ['IVF', 'fast', 'full', 'needs training; rebuild on drift'], ['HNSW', 'fastest', 'above full', 'memory, slower builds'], ['+ PQ compression', 'fast', 'a fraction', 'some recall lost']] },
    { id: 'tRecall', dock: 'tr', w: 450, title: 'measure it (example)', cols: ['check', 'result'], hidden: true,
      rows: [['recall@10 vs exact search', '0.96 on 1,000 sample queries'], ['latency p95', '12 ms'], ['permission filter', 'applied inside the search']] }
  ],
  steps: [
    { title: { en: 'An embedding: meaning as a direction' }, short: { en: 'Embeddings' },
      say: { en: `An embedding turns text into a long list of numbers, where similar meaning points in a similar direction. Spicy chicken wrap and shawarma land close together. Vanilla ice cream lands far away.` },
      do: [{ focus: ['text', 'emb', 'idx', 'res'] }, { show: ['tEmb'] }, { flow: 'a', label: 'text' }, { flow: 'b', label: 'vector', delay: 700 },
        { rows: 'tEmb', set: [{ c: ['spicy chicken wrap', '[0.21, −0.40, 0.77, …]'], t: 'hot' }, { c: ['shawarma', '[0.19, −0.38, 0.71, …]'], t: 'hot' }, ['vanilla ice cream', '[−0.52, 0.33, 0.04, …]']], mark: [0, 1] },
        { metric: 'vec', v: { en: '1,024 numbers each' } }, { metric: 'method', v: '?' }, { metric: 'res', v: '—' }] },
    { title: { en: 'Similarity: the angle between vectors' }, short: { en: 'Similarity' },
      say: { en: `To compare two vectors we usually take the cosine of the angle between them. Shawarma scores close to one, ice cream near zero. On normalized vectors, cosine, dot product and distance all give the same ranking.` },
      do: [{ hide: ['tEmb'] }, { show: ['tSim'] }, { label: 'idx', text: 'vector index', sub: 'cosine similarity' }, { flow: 'c', label: 'closest first' },
        { rows: 'tSim', set: [{ c: ['shawarma', '0.89', 'very close'], t: 'new' }, ['chicken burger', '0.74', 'related'], { c: ['vanilla ice cream', '0.12', 'unrelated'], t: 'old' }], mark: [0] },
        { metric: 'method', v: { en: 'cosine' } }, { metric: 'res', v: { en: 'shawarma 0.89' } }] },
    { title: { en: 'One model for documents and queries' }, short: { en: 'The model' },
      say: { en: `An embedding model is trained so related texts land close. Use the same model for documents and queries, because vectors from two models cannot be compared. And chunk long documents first.` },
      do: [{ hide: ['tSim'] }, { show: ['tRule'] }, { label: 'emb', text: 'embedding model', sub: 'same one for docs and queries' },
        { rows: 'tRule', set: [{ c: ['one model for docs and queries', 'vectors from two models do not compare'], t: 'hot' }, ['normalize, then dot or cosine', 'fast, and the rankings agree'], ['chunk long documents first', 'one vector cannot hold a manual']], mark: [0] },
        { metric: 'vec', v: { en: 'one model, versioned' } }, { metric: 'method', v: { en: 'cosine' } }, { metric: 'res', v: '—' }] },
    { title: { en: 'Exact search does not scale' }, short: { en: 'Exact' },
      say: { en: `Exact search compares the query with every vector. Ten million items with a thousand dimensions each is about ten billion multiply adds per query, and forty gigabytes in memory. That does not scale.` },
      do: [{ hide: ['tRule'] }, { show: ['tExact'] }, { label: 'idx', text: 'vector index', sub: 'flat: compare with all' }, { flow: 'b', count: 4, label: 'compare', gap: 250 },
        { rows: 'tExact', set: [['vectors', '10M dishes and reviews'], ['dimensions', '1,024'], { c: ['multiply-adds per query', '≈ 10 billion'], t: 'bad' }, { c: ['memory as float32', '≈ 41 GB'], t: 'bad' }], mark: [2, 3] },
        { state: 'idx', s: 'warn' }, { metric: 'vec', v: '10M × 1,024' }, { metric: 'method', v: { en: 'exact (flat)' } }, { metric: 'res', v: { en: 'too slow' }, tone: 'warn' }] },
    { title: { en: 'IVF: cluster first, search a few clusters' }, short: { en: 'IVF' },
      say: { en: `Approximate search trades a little recall for a lot of speed. An IVF index groups vectors into clusters, then searches only the few clusters nearest the query. A match hiding in a skipped cluster is missed.` },
      do: [{ hide: ['tExact'] }, { show: ['tIVF'] }, { label: 'idx', text: 'vector index', sub: 'IVF: nearest clusters only' }, { state: 'idx', s: '' }, { flow: 'b', label: 'nearest clusters' },
        { rows: 'tIVF', set: [['build', 'k-means groups vectors into clusters'], { c: ['query', 'pick the few nearest clusters'], t: 'new' }, ['scan', 'compare only vectors inside them'], { c: ['catch', 'a match in a skipped cluster is missed'], t: 'bad' }], mark: [1, 3] },
        { metric: 'method', v: 'IVF' }, { metric: 'res', v: { en: 'fast, a few misses' } }] },
    { title: { en: 'HNSW: long jumps, then short hops' }, short: { en: 'HNSW' },
      say: { en: `HNSW builds a layered graph. The search enters at the sparse top layer, makes long jumps, then drops down layer by layer, taking shorter hops until it reaches the nearest neighbours. It is fast, and memory hungry.` },
      do: [{ hide: ['tIVF'] }, { show: ['tHNSW'] }, { label: 'idx', text: 'vector index', sub: 'HNSW: layered graph' }, { flow: 'c', label: 'jump, then hop' },
        { rows: 'tHNSW', set: [{ c: ['top', 'a few vectors', 'long jumps across the space'], t: 'hot' }, ['middle', 'more vectors', 'narrow the region'], { c: ['bottom', 'every vector', 'short hops to the nearest'], t: 'new' }], mark: [0, 2] },
        { metric: 'method', v: 'HNSW' }, { metric: 'res', v: { en: 'fast, high recall' }, tone: 'ok' }] },
    { title: { en: 'Choosing an index is a trade' }, short: { en: 'Choose' },
      say: { en: `Choosing an index is a trade. Flat is exact but slow. IVF builds cheaply but needs retraining as data drifts. HNSW is fastest but heavy. Compression shrinks memory and costs some recall.` },
      do: [{ hide: ['tHNSW'] }, { show: ['tPick'] }, { label: 'idx', text: 'vector index', sub: 'HNSW' },
        { rows: 'tPick', set: [['flat (exact)', 'slow at scale', 'full', 'perfect recall'], ['IVF', 'fast', 'full', 'needs training; rebuild on drift'], { c: ['HNSW', 'fastest', 'above full', 'memory, slower builds'], t: 'hot' }, ['+ PQ compression', 'fast', 'a fraction', 'some recall lost']], mark: [2] },
        { metric: 'method', v: 'HNSW' }, { metric: 'res', v: { en: 'speed vs memory vs recall' } }] },
    { title: { en: 'Measure recall, latency and filters' }, short: { en: 'Measure' },
      say: { en: `Measure it. Run sample queries through exact and approximate search, and compute recall at ten. Watch tail latency. And filter by permissions inside the search, or post filtering can leave too few results.` },
      do: [{ hide: ['tPick'] }, { show: ['tRecall'] }, { flow: 'c', label: 'top 10' },
        { rows: 'tRecall', set: [{ c: ['recall@10 vs exact search', '0.96 on 1,000 sample queries'], t: 'new' }, ['latency p95', '12 ms'], { c: ['permission filter', 'applied inside the search'], t: 'hot' }], mark: [0, 2] },
        { state: 'res', s: 'ok' }, { metric: 'method', v: 'HNSW' }, { metric: 'res', v: { en: 'recall@10 0.96' }, tone: 'ok' }] },
    { title: { en: 'Version the model with the vectors' }, short: { en: 'Habit' },
      say: { en: `We store the embedding model name next to every vector. Changing models means re embedding everything into a fresh index, testing recall, then switching over.` },
      do: [{ hide: ['tRecall'] }, { label: 'emb', text: 'embedding model', sub: 'text → 1,024 numbers' }, { label: 'idx', text: 'vector index', sub: 'nearest neighbours' }, { state: 'res', s: '' },
        { focus: ['emb', 'idx'] }, { flow: 'a' }, { flow: 'b', delay: 600 },
        { metric: 'vec', v: { en: 'model name on every row' }, tone: 'ok' }, { metric: 'method', v: { en: 'blue-green re-index' } }, { metric: 'res', v: { en: 'recall tested first' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'Similarity measures', body: `<table><tr><th>Measure</th><th>Looks at</th><th>Note</th></tr>
      <tr><td>Cosine</td><td>The angle only</td><td>Ignores vector length; the default for text</td></tr>
      <tr><td>Dot product</td><td>Angle and length</td><td>Equals cosine when vectors are normalized to length 1, and is cheaper</td></tr>
      <tr><td>Euclidean (L2)</td><td>Straight-line distance</td><td>On normalized vectors it ranks results the same way as cosine</td></tr></table>
      <p>Embeddings come from encoder models trained so that related pairs (a question and its answer, a caption and its image) end up close. The word2vec idea (skip-gram predicts context words from a word; CBOW predicts a word from its context) is the ancestor of today's sentence embeddings.</p>` },
    { h: 'ANN indexes in practice', body: `<ul><li><b>IVF</b> clusters vectors with k-means; the query scans the <code>nprobe</code> nearest clusters. More probes, more recall, more time. Clusters go stale as data drifts, so rebuild.</li>
      <li><b>HNSW</b> builds a multi-layer proximity graph. <code>M</code> (links per node) and <code>ef_construction</code> set build cost and quality; <code>ef_search</code> trades recall for latency at query time. Inserts are incremental; memory is the cost.</li>
      <li><b>Product quantization</b> splits each vector into sub-vectors and stores a short code for each, cutting memory many times at some loss of accuracy; often combined with IVF.</li>
      <li><b>pgvector</b> offers HNSW (no training step) and IVFFlat (build after loading data, since its lists come from the data). Good enough for many teams before a dedicated vector database.</li></ul>` },
    { h: 'Filters, freshness and re-embedding', body: `<ul><li><b>Pre-filter vs post-filter:</b> filtering after the top-k can return too few results; filtering inside the search (or partitioning the index by tenant) keeps k results and enforces access rules.</li>
      <li><b>Freshness:</b> new documents need embedding and indexing; track a content hash so unchanged chunks are not re-embedded.</li>
      <li><b>Model changes:</b> vectors from a new model are not comparable with old ones. Build a second index, backfill, compare recall on a golden query set, then switch reads (blue-green).</li></ul>` }
  ],
  quiz: [
    { q: 'Vectors are normalized to length 1. Which gives the same ranking as cosine similarity?', a: ['Only cosine', 'Dot product and Euclidean distance', 'Manhattan only', 'None'], c: 1, why: 'On unit vectors, dot product equals cosine and L2 distance is a monotonic function of it.' },
    { q: 'You switch to a better embedding model. What must happen to stored vectors?', a: ['Nothing', 'Re-embed everything with the new model', 'Normalize them again', 'Only new documents use it'], c: 1, why: 'Vectors from different models live in different spaces.' },
    { q: 'Why can IVF miss the true nearest neighbour?', a: ['It is random', 'The neighbour may sit in a cluster the query did not probe', 'It uses cosine', 'It compresses text'], c: 1, why: 'IVF only scans the nearest few clusters.' },
    { q: 'How do you know an ANN index is good enough?', a: ['It is fast', 'Compare its top-k with exact search on sample queries (recall@k)', 'The vendor says so', 'Index size'], c: 1, why: 'Recall@k against brute force is the standard check.' },
    { q: 'Main cost of HNSW compared with IVF?', a: ['Lower recall', 'More memory and slower builds', 'No incremental inserts', 'Needs labels'], c: 1, why: 'The graph links add memory; queries are fast and recall high.' }
  ],
  rules: ['<b>One embedding model</b> for documents and queries, recorded with each vector.', '<b>Normalize</b> and use dot product or cosine.', '<b>Measure recall@k</b> against exact search before trusting an index.', '<b>Filter inside the search</b>, never only after it.', '<b>Re-embed blue-green</b> when the model changes.'],
  interview: 'An embedding maps text to a vector so that similar meanings point in similar directions; we compare with cosine or, on normalized vectors, the cheaper dot product. Exact search compares the query with every vector, which does not scale, so we use approximate nearest neighbour indexes: IVF clusters vectors and scans the nearest clusters, HNSW walks a layered graph and is fast with high recall but memory hungry, and product quantization compresses vectors at some recall cost. I validate with recall@k against exact search, enforce permissions inside the search, and version the embedding model so a model change triggers a full blue-green re-embed.'
});

/* ============ 3. Transformers, attention, tokenization ============ */
DE_LESSONS.push({
  id: 'transformers', module: 'ai-foundations', order: 3, icon: 'layers', view: 'iso',
  title: { en: 'Transformers, attention and tokens' },
  level: 'Intermediate', minutes: 10, tags: ['transformer', 'attention', 'self-attention', 'tokenization', 'bpe', 'positional encoding', 'rope', 'causal mask', 'bert', 'gpt', 'context length'],
  metrics: [
    { id: 'stage', label: { en: 'Stage' }, v: '—' },
    { id: 'size', label: { en: 'Size' }, v: '—' },
    { id: 'note', label: { en: 'Key idea' }, v: '—' }
  ],
  nodes: [
    { id: 'txt', gx: 0, gy: 1, label: 'text', sub: 'where is my shawarma?', icon: 'file', tone: 'src' },
    { id: 'tok', gx: 1.8, gy: 1, label: 'tokenizer', sub: 'byte-level BPE', icon: 'filter', tone: 'proc' },
    { id: 'att', gx: 3.6, gy: 1, label: 'attention layers', sub: 'dozens, stacked', icon: 'layers', tone: 'proc', size: 1.15 },
    { id: 'nxt', gx: 5.4, gy: 1, label: 'next token', sub: 'a probability for each', icon: 'chart', tone: 'serve' }
  ],
  edges: [
    { id: 'a', from: 'txt', to: 'tok', tone: 'read' },
    { id: 'b', from: 'tok', to: 'att', tone: 'read' },
    { id: 'c', from: 'att', to: 'nxt', tone: 'write' }
  ],
  tables: [
    { id: 'tTok', dock: 'tr', w: 450, title: 'text → tokens (illustrative split)', cols: ['token', 'note'], hidden: true,
      rows: [['where', 'common word: one token'], [' is', 'the leading space is part of it'], [' shaw', 'a rare word is split'], ['arma', 'into pieces'], ['?', 'punctuation']] },
    { id: 'tVec', dock: 'tr', w: 450, title: 'each token becomes a vector (size varies by model)', cols: ['token', 'embedding', 'position'], hidden: true,
      rows: [['where', '1,024 learned numbers', '1'], [' is', '1,024 learned numbers', '2'], [' shaw', '1,024 learned numbers', '3']] },
    { id: 'tAtt', dock: 'tr', w: 450, title: 'attention from "it" in "the order left the restaurant and it is late" (example)', cols: ['word', 'weight'], hidden: true,
      rows: [['order', '0.62'], ['restaurant', '0.21'], ['left', '0.09'], ['the', '0.08']] },
    { id: 'tHeads', dock: 'tr', w: 450, title: 'heads and layers', cols: ['part', 'what it does'], hidden: true,
      rows: [['head', 'one attention pattern'], ['many heads', 'different relations, side by side'], ['layer', 'attention + a feed-forward network'], ['stack', 'dozens of layers refine each token']] },
    { id: 'tMask', dock: 'tr', w: 450, title: 'causal mask: who can see whom', cols: ['token', 'can attend to'], hidden: true,
      rows: [['where', 'where'], ['is', 'where, is'], ['my', 'where, is, my'], ['shawarma', 'all four, never the future']] },
    { id: 'tFam', dock: 'tr', w: 470, title: 'three families', cols: ['family', 'sees', 'used for', 'example'], hidden: true,
      rows: [['encoder-only', 'all tokens, both ways', 'embeddings, classifiers', 'BERT'], ['decoder-only', 'earlier tokens only', 'generation, chat', 'GPT-style LLMs'], ['encoder-decoder', 'input both ways', 'translation, summaries', 'T5']] },
    { id: 'tCost', dock: 'tr', w: 450, title: 'attention compares every pair', cols: ['context', 'pairs per head per layer', 'vs 1,000'], hidden: true,
      rows: [['1,000 tokens', '1 million', '1×'], ['4,000 tokens', '16 million', '16×'], ['16,000 tokens', '256 million', '256×']] },
    { id: 'tRNN', dock: 'tr', w: 450, title: 'why transformers replaced RNNs', cols: ['', 'RNN', 'transformer'], hidden: true,
      rows: [['training', 'one token after another', 'all positions in parallel'], ['long-range links', 'fade over many steps', 'direct, any distance'], ['cost in length', 'linear', 'quadratic attention']] }
  ],
  steps: [
    { title: { en: 'Models read tokens, not letters' }, short: { en: 'Tokens' },
      say: { en: `A model never sees letters. A tokenizer cuts text into tokens, common words whole and rare words in pieces. Byte level tokenizers start from every possible byte, so no input is ever unknown. Limits and prices count tokens.` },
      do: [{ focus: ['txt', 'tok'] }, { show: ['tTok'] }, { flow: 'a', label: 'text' },
        { rows: 'tTok', set: [['where', 'common word: one token'], [' is', 'the leading space is part of it'], { c: [' shaw', 'a rare word is split'], t: 'hot' }, { c: ['arma', 'into pieces'], t: 'hot' }, ['?', 'punctuation']], mark: [2, 3] },
        { metric: 'stage', v: { en: 'tokenize' } }, { metric: 'size', v: { en: '5 tokens' } }, { metric: 'note', v: { en: 'prices count tokens' } }] },
    { title: { en: 'Each token becomes a vector, plus its position' }, short: { en: 'Vectors' },
      say: { en: `Each token becomes a vector from a learned table, and its position is mixed in, since attention alone ignores word order. Most open models use rotary position encoding for this.` },
      do: [{ hide: ['tTok'] }, { show: ['tVec'] }, { flow: 'b', label: 'vectors + positions' },
        { rows: 'tVec', set: [{ c: ['where', '1,024 learned numbers', '1'], t: 'new' }, { c: [' is', '1,024 learned numbers', '2'], t: 'new' }, { c: [' shaw', '1,024 learned numbers', '3'], t: 'new' }], mark: [0, 1, 2] },
        { metric: 'stage', v: { en: 'embed + position' } }, { metric: 'size', v: { en: 'one vector per token' } }, { metric: 'note', v: { en: 'order is added in' } }] },
    { title: { en: 'Attention: every token looks at the others' }, short: { en: 'Attention' },
      say: { en: `Attention lets every token look at the others. The word it builds a query, compares it with each word's key, and mixes their values by those scores. Here, it attends mostly to order.` },
      do: [{ hide: ['tVec'] }, { show: ['tAtt'] }, { label: 'att', text: 'attention', sub: 'softmax(QKᵀ/√d)·V' }, { flow: 'b', label: 'query × keys' },
        { rows: 'tAtt', set: [{ c: ['order', '0.62'], t: 'hot' }, ['restaurant', '0.21'], ['left', '0.09'], ['the', '0.08']], mark: [0] },
        { metric: 'stage', v: { en: 'attention' } }, { metric: 'size', v: { en: 'weights sum to 1' } }, { metric: 'note', v: { en: '"it" → "order"' } }] },
    { title: { en: 'Many heads, many layers' }, short: { en: 'Heads' },
      say: { en: `One attention pattern is a head. Many heads run side by side, each tracking a different relation. A layer is attention plus a small feed forward network, and models stack dozens of layers.` },
      do: [{ hide: ['tAtt'] }, { show: ['tHeads'] }, { label: 'att', text: 'attention layers', sub: 'many heads × dozens of layers' },
        { rows: 'tHeads', set: [['head', 'one attention pattern'], { c: ['many heads', 'different relations, side by side'], t: 'new' }, ['layer', 'attention + a feed-forward network'], { c: ['stack', 'dozens of layers refine each token'], t: 'new' }], mark: [1, 3] },
        { metric: 'stage', v: { en: 'layers' } }, { metric: 'size', v: { en: 'dozens of layers' } }, { metric: 'note', v: { en: 'heads in parallel' } }] },
    { title: { en: 'The causal mask: never look ahead' }, short: { en: 'Causal mask' },
      say: { en: `Chat models are decoders with a causal mask. Each token may look only at tokens before it, never the future. Trained to predict the next token everywhere at once, the model learns to continue text.` },
      do: [{ hide: ['tHeads'] }, { show: ['tMask'] }, { label: 'att', text: 'attention layers', sub: 'causal mask: earlier tokens only' }, { flow: 'c', label: 'next token' },
        { rows: 'tMask', set: [['where', 'where'], ['is', 'where, is'], ['my', 'where, is, my'], { c: ['shawarma', 'all four, never the future'], t: 'hot' }], mark: [3] },
        { metric: 'stage', v: { en: 'decode' } }, { metric: 'size', v: '—' }, { metric: 'note', v: { en: 'predict the next token' } }] },
    { title: { en: 'Encoder, decoder, encoder-decoder' }, short: { en: 'Families' },
      say: { en: `There are three families. Encoders see the whole input both ways and make embeddings and classifiers. Decoders generate text. Encoder decoder models read an input and write an output, as in translation.` },
      do: [{ hide: ['tMask'] }, { show: ['tFam'] }, { label: 'att', text: 'attention layers', sub: 'dozens, stacked' },
        { rows: 'tFam', set: [['encoder-only', 'all tokens, both ways', 'embeddings, classifiers', 'BERT'], { c: ['decoder-only', 'earlier tokens only', 'generation, chat', 'GPT-style LLMs'], t: 'hot' }, ['encoder-decoder', 'input both ways', 'translation, summaries', 'T5']], mark: [1] },
        { metric: 'stage', v: { en: 'architecture' } }, { metric: 'size', v: '—' }, { metric: 'note', v: { en: 'chat LLMs: decoder-only' } }] },
    { title: { en: 'Attention cost grows with the square of the context' }, short: { en: 'Cost' },
      say: { en: `Attention compares every pair of tokens, so cost grows with the square of the context. Four times the tokens means sixteen times the pairs. Flash attention speeds this up by cutting memory traffic, not the pair count.` },
      do: [{ hide: ['tFam'] }, { show: ['tCost'] }, { label: 'att', text: 'attention layers', sub: '4,000 tokens → 16M pairs' },
        { rows: 'tCost', set: [['1,000 tokens', '1 million', '1×'], { c: ['4,000 tokens', '16 million', '16×'], t: 'hot' }, ['16,000 tokens', '256 million', '256×']], mark: [1] },
        { state: 'att', s: 'warn' }, { metric: 'stage', v: { en: 'cost' } }, { metric: 'size', v: { en: '4× tokens = 16× pairs' }, tone: 'warn' }, { metric: 'note', v: { en: 'quadratic' } }] },
    { title: { en: 'Why transformers won' }, short: { en: 'Why it won' },
      say: { en: `Transformers beat recurrent networks for two reasons. Training runs over all positions in parallel instead of one token at a time. And any token links directly to any other, so long range meaning survives.` },
      do: [{ hide: ['tCost'] }, { show: ['tRNN'] }, { state: 'att', s: '' },
        { rows: 'tRNN', set: [{ c: ['training', 'one token after another', 'all positions in parallel'], t: 'new' }, { c: ['long-range links', 'fade over many steps', 'direct, any distance'], t: 'new' }, ['cost in length', 'linear', 'quadratic attention']], mark: [0, 1] },
        { metric: 'stage', v: { en: 'history' } }, { metric: 'size', v: '—' }, { metric: 'note', v: { en: 'parallel + direct links' }, tone: 'ok' }] },
    { title: { en: 'Count tokens with the model\'s own tokenizer' }, short: { en: 'Habit' },
      say: { en: `When sizing chunks or budgets, we count tokens with the model's own tokenizer, never words, because every tokenizer splits text differently.` },
      do: [{ hide: ['tRNN'] }, { label: 'att', text: 'attention layers', sub: 'dozens, stacked' }, { focus: ['txt', 'tok', 'att', 'nxt'] }, { flow: 'a' }, { flow: 'b', delay: 500 }, { flow: 'c', delay: 1000 },
        { metric: 'stage', v: { en: 'budget in tokens' }, tone: 'ok' }, { metric: 'size', v: { en: 'measured, not guessed' } }, { metric: 'note', v: { en: 'the model\'s tokenizer' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'Attention in one formula', body: `<p><code>Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V</code> (Vaswani et al., 2017). Each token's query is compared with every key; dividing by √d keeps the scores from growing with the vector size and saturating the softmax; the weights then mix the values. Multi-head attention runs several of these on smaller projections and concatenates them.</p>
      <ul><li><b>Positions:</b> the original paper added fixed sinusoidal encodings; later models learned them; most open-weight models now use rotary position embeddings (RoPE).</li>
      <li><b>Masks:</b> decoders apply a causal mask so position <i>i</i> attends only to positions ≤ <i>i</i>.</li>
      <li><b>Cost:</b> attention is O(n²) in sequence length. FlashAttention computes exact attention with far less memory traffic; it does not change the O(n²) work.</li></ul>` },
    { h: 'Tokenization quirks that matter to engineers', body: `<ul><li><b>Byte-level BPE</b> starts from the 256 byte values and merges frequent pairs, so any input can be encoded.</li>
      <li><b>Token counts differ by language and by tokenizer.</b> Measure with the model's tokenizer rather than using a words-per-token rule.</li>
      <li><b>Spelling, arithmetic and whitespace oddities</b> often trace back to how text was split into tokens.</li>
      <li><b>Chunk sizes, context limits and prices</b> are all in tokens; a pipeline that budgets in characters will overflow.</li></ul>` },
    { h: 'Which architecture for which job', body: `<table><tr><th>Job</th><th>Typical model</th></tr>
      <tr><td>Embeddings for search and RAG</td><td>Encoder (BERT-style) or a dedicated embedding model</td></tr>
      <tr><td>Classify tickets or reviews</td><td>A small fine-tuned encoder, or an LLM with a fixed label list</td></tr>
      <tr><td>Chat, generation, tool use</td><td>Decoder-only LLM</td></tr>
      <tr><td>Translation, summarization</td><td>Encoder-decoder, or a decoder-only LLM</td></tr></table>` }
  ],
  quiz: [
    { q: 'Why divide by √d in attention?', a: ['To normalize the output length', 'To keep dot products from growing with dimension and saturating the softmax', 'To add positions', 'To make it causal'], c: 1, why: 'Large scores push softmax towards one-hot, which hurts gradients.' },
    { q: 'Context grows from 4,000 to 8,000 tokens. Attention pairs grow by…', a: ['2×', '4×', '8×', '16×'], c: 1, why: 'Pairs grow with the square of the length.' },
    { q: 'Which family produces embeddings for search?', a: ['Decoder-only', 'Encoder-only (BERT-style)', 'RNN', 'Tokenizers'], c: 1, why: 'Encoders see the whole input both ways and output a representation.' },
    { q: 'What does the causal mask do?', a: ['Hides personal data', 'Lets each token attend only to earlier tokens', 'Removes stop words', 'Shrinks the vocabulary'], c: 1, why: 'So the model learns to predict the next token without seeing it.' },
    { q: 'You budget chunks at 500 words. Why can this break?', a: ['Words are fine', 'Limits are in tokens, and tokens per word vary by text and tokenizer', 'Chunks must be 512 bytes', 'Embeddings ignore length'], c: 1, why: 'Count with the model\'s tokenizer.' }
  ],
  rules: ['<b>Budget in tokens</b>, measured with the model\'s tokenizer.', '<b>Long context costs quadratically</b> in attention: retrieve, do not stuff.', '<b>Encoders for embeddings</b>, decoders for generation.', '<b>Same tokenizer, same model</b>: never mix them.'],
  interview: 'A transformer turns text into tokens with a subword tokenizer such as byte-level BPE, maps each token to a vector plus position information (RoPE in most open models), and passes them through stacked layers of multi-head self-attention and feed-forward networks. Attention computes softmax of QK-transpose over root d times V, so each token mixes information from the tokens it finds relevant. Decoder-only chat models add a causal mask and learn next-token prediction; encoders like BERT see both directions and are used for embeddings. Attention is quadratic in context length, which is why long contexts are costly, and transformers beat RNNs because training is parallel and long-range links are direct.'
});

/* ============ 4. LLM training ============ */
DE_LESSONS.push({
  id: 'llm-training', module: 'ai-foundations', order: 4, icon: 'gear', view: 'iso',
  title: { en: 'How LLMs are trained' },
  level: 'Intermediate', minutes: 10, tags: ['pretraining', 'next token prediction', 'chinchilla', 'sft', 'rlhf', 'dpo', 'fine-tuning', 'lora', 'qlora', 'distillation', 'training data'],
  metrics: [
    { id: 'stage', label: { en: 'Stage' }, v: '—' },
    { id: 'data', label: { en: 'Data' }, v: '—' },
    { id: 'out', label: { en: 'Result' }, v: '—' }
  ],
  nodes: [
    { id: 'web', gx: 0, gy: 1, label: 'raw text', sub: 'web, books, code', icon: 'folder', tone: 'src' },
    { id: 'clean', gx: 1.8, gy: 1, label: 'data pipeline', sub: 'curate the corpus', icon: 'filter', tone: 'proc' },
    { id: 'base', gx: 3.6, gy: 1, label: 'base model', sub: 'continues text', icon: 'cube', tone: 'store', size: 1.15 },
    { id: 'chat', gx: 5.4, gy: 1, label: 'assistant model', sub: 'follows instructions', icon: 'bot', tone: 'serve' }
  ],
  edges: [
    { id: 'a', from: 'web', to: 'clean', tone: 'read' },
    { id: 'b', from: 'clean', to: 'base', tone: 'write' },
    { id: 'c', from: 'base', to: 'chat', tone: 'write' }
  ],
  tables: [
    { id: 'tStages', dock: 'tr', w: 460, title: 'three stages', cols: ['stage', 'data', 'result'], hidden: true,
      rows: [['pretraining', 'trillions of tokens of text', 'base model: continues text'], ['supervised fine-tuning', 'curated instruction-answer pairs', 'follows instructions'], ['preference tuning', 'preferred vs rejected answers', 'more helpful, safer']] },
    { id: 'tPre', dock: 'tr', w: 450, title: 'next-token prediction: labels come free', cols: ['input', 'target'], hidden: true,
      rows: [['The order', 'was'], ['The order was', 'delivered'], ['The order was delivered', 'late']] },
    { id: 'tData', dock: 'tr', w: 450, title: 'the corpus pipeline', cols: ['step', 'why'], hidden: true,
      rows: [['deduplicate', 'repeats waste compute and get memorized'], ['filter quality', 'spam and boilerplate teach bad habits'], ['remove PII', 'models can repeat what they saw'], ['mix sources', 'code, maths, languages in set ratios'], ['decontaminate', 'keep test benchmarks out']] },
    { id: 'tScale', dock: 'tr', w: 450, title: 'Chinchilla: about 20 tokens per parameter', cols: ['model size', 'compute-optimal tokens'], hidden: true,
      rows: [['1B parameters', '≈ 20B tokens'], ['7B parameters', '≈ 140B tokens'], ['70B parameters', '≈ 1.4T (Chinchilla itself)']] },
    { id: 'tSFT', dock: 'tr', w: 460, title: 'one SFT example in a chat template', cols: ['role', 'text'], hidden: true,
      rows: [['system', 'You are the support assistant for a delivery app.'], ['user', 'My order is 40 minutes late.'], ['assistant', 'Sorry. Your courier is 5 minutes away, and here is a 20 SAR credit.']] },
    { id: 'tPref', dock: 'tr', w: 460, title: 'RLHF vs DPO', cols: ['', 'RLHF', 'DPO'], hidden: true,
      rows: [['data', 'ranked answers', 'preferred vs rejected pairs'], ['steps', 'reward model, then RL (PPO)', 'one direct loss on the pairs'], ['complexity', 'high: extra models, tuning', 'lower: no reward model, no RL loop']] },
    { id: 'tFT', dock: 'tr', w: 470, title: 'adapting a 7B model', cols: ['method', 'trainable weights', 'memory'], hidden: true,
      rows: [['full fine-tuning', 'all 7B', 'weights + gradients + optimizer state'], ['LoRA', 'small adapters, often under 1%', 'base frozen: much lower'], ['QLoRA', 'the same adapters', 'base in 4-bit: ≈ 3.5 GB of weights']] },
    { id: 'tWhen', dock: 'tr', w: 470, title: 'prompt, RAG or fine-tune?', cols: ['problem', 'first try', 'why'], hidden: true,
      rows: [['missing facts: menus, policies', 'RAG', 'facts change daily; cite sources'], ['wrong format or tone', 'prompt, then fine-tune', 'behaviour, not knowledge'], ['too slow or costly at scale', 'distill into a smaller model', 'same task, cheaper model']] }
  ],
  steps: [
    { title: { en: 'Three stages: pretrain, instruct, align' }, short: { en: 'Stages' },
      say: { en: `An assistant model is built in three stages. Pretraining on huge amounts of text makes a base model. Supervised fine tuning teaches it to follow instructions. Preference tuning makes its answers more helpful.` },
      do: [{ focus: ['web', 'clean', 'base', 'chat'] }, { show: ['tStages'] }, { flow: 'a' }, { flow: 'b', delay: 600 }, { flow: 'c', delay: 1200 },
        { rows: 'tStages', set: [{ c: ['pretraining', 'trillions of tokens of text', 'base model: continues text'], t: 'hot' }, ['supervised fine-tuning', 'curated instruction-answer pairs', 'follows instructions'], ['preference tuning', 'preferred vs rejected answers', 'more helpful, safer']], mark: [0] },
        { metric: 'stage', v: { en: 'three stages' } }, { metric: 'data', v: '?' }, { metric: 'out', v: '?' }] },
    { title: { en: 'Pretraining: predict the next token, trillions of times' }, short: { en: 'Pretraining' },
      say: { en: `Pretraining is next token prediction. The model reads a phrase, guesses the next word, and is corrected, trillions of times. No human labels are needed, which is why it scales. The result only continues text.` },
      do: [{ hide: ['tStages'] }, { show: ['tPre'] }, { flow: 'b', count: 3, label: 'next token?' },
        { rows: 'tPre', set: [['The order', 'was'], ['The order was', 'delivered'], { c: ['The order was delivered', 'late'], t: 'new' }], mark: [2] },
        { state: 'base', s: 'ok' }, { metric: 'stage', v: { en: 'pretraining' } }, { metric: 'data', v: { en: 'trillions of tokens' } }, { metric: 'out', v: { en: 'base model' } }] },
    { title: { en: 'The corpus is a data engineering project' }, short: { en: 'Data' },
      say: { en: `Much of that work is data engineering. Deduplicate, filter out spam, strip personal data, balance the mix of code and languages, and keep test benchmarks out. A model is only as good as its corpus.` },
      do: [{ hide: ['tPre'] }, { show: ['tData'] }, { state: 'base', s: '' }, { label: 'clean', text: 'data pipeline', sub: 'dedup, filter, PII, mix' }, { flow: 'a', label: 'raw text' },
        { rows: 'tData', set: [{ c: ['deduplicate', 'repeats waste compute and get memorized'], t: 'new' }, ['filter quality', 'spam and boilerplate teach bad habits'], { c: ['remove PII', 'models can repeat what they saw'], t: 'new' }, ['mix sources', 'code, maths, languages in set ratios'], ['decontaminate', 'keep test benchmarks out']], mark: [0, 2] },
        { state: 'clean', s: 'ok' }, { metric: 'stage', v: { en: 'curation' } }, { metric: 'data', v: { en: 'deduped, filtered, PII-free' } }, { metric: 'out', v: { en: 'a clean corpus' } }] },
    { title: { en: 'How much data for how big a model' }, short: { en: 'Scaling' },
      say: { en: `How much data for a given size? The Chinchilla study found about twenty tokens per parameter is compute optimal. Seventy billion parameters wants about one point four trillion tokens. Many newer models train far longer.` },
      do: [{ hide: ['tData'] }, { show: ['tScale'] }, { state: 'clean', s: '' }, { label: 'base', text: 'base model', sub: '70B params ↔ 1.4T tokens' },
        { rows: 'tScale', set: [['1B parameters', '≈ 20B tokens'], ['7B parameters', '≈ 140B tokens'], { c: ['70B parameters', '≈ 1.4T (Chinchilla itself)'], t: 'hot' }], mark: [2] },
        { metric: 'stage', v: { en: 'scaling' } }, { metric: 'data', v: { en: '≈ 20 tokens / parameter' } }, { metric: 'out', v: { en: 'compute-optimal' } }] },
    { title: { en: 'Supervised fine-tuning: learn to answer' }, short: { en: 'SFT' },
      say: { en: `A base model asked a question may just write more questions. Supervised fine tuning shows it curated conversations in a chat template, and it learns to answer as an assistant.` },
      do: [{ hide: ['tScale'] }, { show: ['tSFT'] }, { label: 'base', text: 'base model', sub: 'continues text' }, { flow: 'c', label: 'curated chats' },
        { rows: 'tSFT', set: [['system', 'You are the support assistant for a delivery app.'], ['user', 'My order is 40 minutes late.'], { c: ['assistant', 'Sorry. Your courier is 5 minutes away, and here is a 20 SAR credit.'], t: 'new' }], mark: [2] },
        { metric: 'stage', v: 'SFT' }, { metric: 'data', v: { en: 'instruction-answer pairs' } }, { metric: 'out', v: { en: 'instruct model' } }] },
    { title: { en: 'Preference tuning: RLHF or DPO' }, short: { en: 'Preferences' },
      say: { en: `Preference tuning uses pairs, a better and a worse answer. Reinforcement learning from human feedback trains a reward model, then optimizes against it. Direct preference optimization skips both and learns from the pairs directly.` },
      do: [{ hide: ['tSFT'] }, { show: ['tPref'] }, { label: 'chat', text: 'assistant model', sub: 'preference tuned' },
        { rows: 'tPref', set: [['data', 'ranked answers', 'preferred vs rejected pairs'], { c: ['steps', 'reward model, then RL (PPO)', 'one direct loss on the pairs'], t: 'hot' }, ['complexity', 'high: extra models, tuning', 'lower: no reward model, no RL loop']], mark: [1] },
        { state: 'chat', s: 'ok' }, { metric: 'stage', v: { en: 'preference tuning' } }, { metric: 'data', v: { en: 'better vs worse pairs' } }, { metric: 'out', v: { en: 'helpful assistant' } }] },
    { title: { en: 'Adapting a model yourself: full, LoRA, QLoRA' }, short: { en: 'LoRA' },
      say: { en: `To adapt a model ourselves, full fine tuning updates every weight and needs a lot of memory. Low rank adapters freeze the base and train small extra matrices. Quantizing the frozen base to four bits shrinks it further.` },
      do: [{ hide: ['tPref'] }, { show: ['tFT'] }, { label: 'chat', text: 'assistant model', sub: 'LoRA adapters on a frozen base' },
        { rows: 'tFT', set: [['full fine-tuning', 'all 7B', 'weights + gradients + optimizer state'], { c: ['LoRA', 'small adapters, often under 1%', 'base frozen: much lower'], t: 'hot' }, ['QLoRA', 'the same adapters', 'base in 4-bit: ≈ 3.5 GB of weights']], mark: [1] },
        { metric: 'stage', v: { en: 'fine-tuning' } }, { metric: 'data', v: { en: 'your examples' } }, { metric: 'out', v: { en: 'LoRA adapter' } }] },
    { title: { en: 'Fine-tune for behaviour, retrieve for facts' }, short: { en: 'When' },
      say: { en: `Fine tuning shapes behaviour better than it adds facts. Missing facts like today's menus call for retrieval. Wrong format or tone calls for a better prompt first, then fine tuning. And a big model can teach a small, cheaper one.` },
      do: [{ hide: ['tFT'] }, { show: ['tWhen'] }, { label: 'chat', text: 'assistant model', sub: 'follows instructions' },
        { rows: 'tWhen', set: [{ c: ['missing facts: menus, policies', 'RAG', 'facts change daily; cite sources'], t: 'hot' }, { c: ['wrong format or tone', 'prompt, then fine-tune', 'behaviour, not knowledge'], t: 'new' }, ['too slow or costly at scale', 'distill into a smaller model', 'same task, cheaper model']], mark: [0, 1] },
        { state: 'chat', s: '' }, { metric: 'stage', v: { en: 'decide' } }, { metric: 'data', v: '—' }, { metric: 'out', v: { en: 'RAG for facts' } }] },
    { title: { en: 'Treat training data like a production table' }, short: { en: 'Habit' },
      say: { en: `We treat every training set like a production table, with a version and an owner, and we hold back a test slice the model never trains on.` },
      do: [{ hide: ['tWhen'] }, { label: 'clean', text: 'data pipeline', sub: 'curate the corpus' }, { focus: ['web', 'clean', 'base'] }, { flow: 'a' }, { flow: 'b', delay: 600 },
        { metric: 'stage', v: { en: 'versioned data' }, tone: 'ok' }, { metric: 'data', v: { en: 'deduped, PII-free' } }, { metric: 'out', v: { en: 'held-out eval set' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'The papers behind the stages', body: `<table><tr><th>Idea</th><th>Key result</th></tr>
      <tr><td>Chinchilla (Hoffmann et al., 2022)</td><td>For a fixed compute budget, scale parameters and tokens together: about 20 tokens per parameter. Chinchilla (70B, 1.4T tokens) beat larger models trained on less data. Many recent models train on far more tokens than this, accepting extra training cost for a smaller, cheaper model at inference.</td></tr>
      <tr><td>InstructGPT (Ouyang et al., 2022)</td><td>SFT then RLHF; labelers preferred the 1.3B InstructGPT model's outputs over the 175B GPT-3's.</td></tr>
      <tr><td>DPO (Rafailov et al., 2023)</td><td>Optimizes the policy directly on preference pairs, with no separate reward model and no RL loop.</td></tr>
      <tr><td>LoRA (Hu et al., 2021); QLoRA (Dettmers et al., 2023)</td><td>Train low-rank update matrices with the base frozen; QLoRA keeps the frozen base in 4-bit precision so large models fit on one GPU.</td></tr></table>` },
    { h: 'Fine-tuning is mostly data engineering', body: `<ul><li><b>Format:</b> chat-template JSONL (system, user, assistant turns) that matches the target model's template exactly.</li>
      <li><b>Curation:</b> deduplicate, remove PII and secrets, balance the classes of requests, drop contradictory examples.</li>
      <li><b>Splits:</b> hold out an evaluation set by conversation or customer, never by row, so near-duplicates do not leak.</li>
      <li><b>Lineage:</b> version the dataset with the adapter, so any model can be traced back to the exact rows it saw.</li>
      <li><b>Distillation:</b> a large model labels or answers many inputs; a smaller model is trained on those outputs to do one task cheaply.</li></ul>` },
    { h: 'Base vs instruct vs reasoning models', body: `<p>A <b>base</b> model continues text and is mostly used for further training. An <b>instruct</b> (chat) model has been through SFT and preference tuning. Newer <b>reasoning</b> models add reinforcement learning on tasks with checkable answers, such as maths and code, so they learn to work through steps before answering; details vary by lab and change quickly, so treat specifics as perishable.</p>` }
  ],
  quiz: [
    { q: 'Why does pretraining scale to trillions of tokens?', a: ['Humans label every token', 'Labels come free: the next token in the text is the target', 'It uses small data', 'It skips GPUs'], c: 1, why: 'Self-supervised next-token prediction needs no human labels.' },
    { q: 'Chinchilla\'s compute-optimal rule of thumb is roughly…', a: ['2 tokens per parameter', '20 tokens per parameter', '200 tokens per parameter', 'Parameters do not matter'], c: 1, why: 'About 20 tokens per parameter; Chinchilla itself was 70B on 1.4T tokens.' },
    { q: 'DPO differs from RLHF because it…', a: ['Needs no preference data', 'Learns directly from preference pairs without a reward model or RL loop', 'Only works on base models', 'Adds facts'], c: 1, why: 'It folds the reward model into a direct loss on pairs.' },
    { q: 'LoRA reduces fine-tuning cost by…', a: ['Training all weights faster', 'Freezing the base and training small low-rank adapter matrices', 'Deleting layers', 'Using fewer tokens'], c: 1, why: 'Only the adapters get gradients and optimizer state.' },
    { q: 'The assistant does not know this week\'s new menu items. Best fix?', a: ['Fine-tune weekly', 'Retrieve the menu at question time (RAG)', 'Raise the temperature', 'Pretrain again'], c: 1, why: 'Changing facts belong in retrieval; fine-tuning shapes behaviour.' }
  ],
  rules: ['<b>Facts: retrieve.</b> Behaviour: prompt first, then fine-tune.', '<b>LoRA before full fine-tuning</b>; QLoRA when memory is tight.', '<b>Version training data</b> with the model it produced.', '<b>Hold out by conversation or customer</b>, never by row.', '<b>Strip PII before training</b>: models can repeat what they saw.'],
  interview: 'LLMs are trained in stages. Pretraining is self-supervised next-token prediction over trillions of tokens, which produces a base model; Chinchilla suggests about 20 tokens per parameter is compute-optimal, though many models now train longer. Supervised fine-tuning on curated chat examples makes it follow instructions, and preference tuning aligns it, either with RLHF (a reward model plus PPO) or DPO, which learns directly from preference pairs. To adapt a model we usually use LoRA or QLoRA instead of full fine-tuning. Fine-tuning changes behaviour and format; facts that change belong in RAG. And most of the work is data engineering: dedup, PII removal, mixing, decontamination and versioned splits.'
});

/* ============ 5. Inference and prompting ============ */
DE_LESSONS.push({
  id: 'llm-inference', module: 'ai-foundations', order: 5, icon: 'bot', view: 'iso',
  title: { en: 'LLM inference and prompting' },
  level: 'Intermediate', minutes: 10, tags: ['inference', 'prefill', 'decode', 'kv cache', 'context window', 'lost in the middle', 'temperature', 'top-p', 'prompting', 'structured output', 'batch api', 'prompt caching'],
  metrics: [
    { id: 'phase', label: { en: 'Phase' }, v: '—' },
    { id: 'tokens', label: { en: 'Tokens' }, v: '—' },
    { id: 'lever', label: { en: 'Lever' }, v: '—' }
  ],
  nodes: [
    { id: 'prompt', gx: 0, gy: 1, label: 'prompt', sub: 'instructions + context', icon: 'file', tone: 'src' },
    { id: 'llm', gx: 1.9, gy: 1, label: 'model on GPU', sub: 'prefill, then decode', icon: 'cube', tone: 'proc', size: 1.15 },
    { id: 'kv', gx: 1.9, gy: 2.8, label: 'KV cache', sub: 'keys and values so far', icon: 'layers', tone: 'store', hidden: true },
    { id: 'out', gx: 3.8, gy: 1, label: 'answer', sub: 'one token at a time', icon: 'log', tone: 'serve' },
    { id: 'pipe', gx: 5.6, gy: 1, label: 'pipeline', sub: 'validate, then load', icon: 'dag', tone: 'proc' }
  ],
  edges: [
    { id: 'a', from: 'prompt', to: 'llm', tone: 'read' },
    { id: 'b', from: 'llm', to: 'out', tone: 'write' },
    { id: 'k', from: 'llm', to: 'kv', tone: 'muted', dashed: true, hidden: true },
    { id: 'p', from: 'out', to: 'pipe', tone: 'write' }
  ],
  tables: [
    { id: 'tLoop', dock: 'tr', w: 450, title: 'generation is a loop', cols: ['step', 'input', 'new token'], hidden: true,
      rows: [['1', 'the prompt', 'Your'], ['2', 'prompt + Your', ' order'], ['3', 'prompt + Your order', ' is'], ['…', '…', 'until a stop token']] },
    { id: 'tPhase', dock: 'tr', w: 470, title: 'two phases', cols: ['phase', 'work', 'limited by', 'users feel'], hidden: true,
      rows: [['prefill', 'whole prompt in parallel', 'compute', 'time to first token'], ['decode', 'one token per step', 'memory bandwidth', 'time between tokens']] },
    { id: 'tKV', dock: 'tr', w: 470, title: 'the KV cache', cols: ['', 'without', 'with'], hidden: true,
      rows: [['token 100', 'recompute 99 tokens\' keys and values', 'compute 1, reuse 99'], ['memory', 'small', 'grows with context × batch'], ['serving trick', '—', 'paged KV memory (vLLM)']] },
    { id: 'tCtx', dock: 'tr', w: 450, title: 'an 8,192-token context window', cols: ['part', 'tokens'], hidden: true,
      rows: [['system prompt', '800'], ['retrieved documents', '6,000'], ['user question', '40'], ['answer (max)', '1,000'], ['total', '7,840 of 8,192']] },
    { id: 'tTemp', dock: 'tr', w: 450, title: 'next-token probabilities at temperature 1.0 (example)', cols: ['token', 'probability'], hidden: true,
      rows: [['delivered', '0.70'], ['late', '0.22'], ['cancelled', '0.08']] },
    { id: 'tPrompt', dock: 'tr', w: 470, title: 'prompt parts that work', cols: ['part', 'example'], hidden: true,
      rows: [['role and rules', 'Classify tickets. Use only the listed labels.'], ['a few examples', '3 tickets with their correct labels'], ['output schema', 'JSON: label, confidence, reason'], ['room to reason', 'reason first, then the label']] },
    { id: 'tCost', dock: 'tr', w: 470, title: 'an enrichment job: 1M reviews', cols: ['lever', 'effect'], hidden: true,
      rows: [['batch interface', 'asynchronous, at a lower price'], ['prompt caching', 'a reused prefix is cheaper and faster'], ['short outputs', 'output tokens cost more than input'], ['smaller model', 'often enough for classification']] },
    { id: 'tGuard', dock: 'tr', w: 470, title: 'treat output as untrusted input', cols: ['check', 'action'], hidden: true,
      rows: [['schema', 'reject invalid JSON, retry once'], ['allowed values', 'label must be in the list'], ['spot checks', 'sample rows for human review'], ['lineage', 'log model, prompt version, output']] }
  ],
  steps: [
    { title: { en: 'Generation is a loop, one token at a time' }, short: { en: 'The loop' },
      say: { en: `An answer is written one token at a time. The model predicts a token, appends it to the input, and runs again, until it emits a stop token. Long answers take longer because of this loop.` },
      do: [{ focus: ['prompt', 'llm', 'out'] }, { show: ['tLoop'] }, { flow: 'a', label: 'prompt' }, { flow: 'b', count: 3, label: 'token' },
        { rows: 'tLoop', set: [['1', 'the prompt', 'Your'], ['2', 'prompt + Your', ' order'], ['3', 'prompt + Your order', ' is'], { c: ['…', '…', 'until a stop token'], t: 'hot' }], mark: [3] },
        { metric: 'phase', v: { en: 'generate' } }, { metric: 'tokens', v: { en: 'one per step' } }, { metric: 'lever', v: '?' }] },
    { title: { en: 'Prefill vs decode' }, short: { en: 'Two phases' },
      say: { en: `The first phase, prefill, reads the whole prompt in parallel and is limited by compute. It sets the time to the first token. Decode then makes one token per step, limited by memory bandwidth.` },
      do: [{ hide: ['tLoop'] }, { show: ['tPhase'] }, { flow: 'a', label: 'prefill: all at once' }, { flow: 'b', label: 'decode: one by one', delay: 900 },
        { rows: 'tPhase', set: [{ c: ['prefill', 'whole prompt in parallel', 'compute', 'time to first token'], t: 'new' }, { c: ['decode', 'one token per step', 'memory bandwidth', 'time between tokens'], t: 'hot' }], mark: [0, 1] },
        { metric: 'phase', v: { en: 'prefill → decode' } }, { metric: 'tokens', v: '—' }, { metric: 'lever', v: { en: 'TTFT vs token rate' } }] },
    { title: { en: 'The KV cache saves recomputation, and fills memory' }, short: { en: 'KV cache' },
      say: { en: `Each step would redo the keys and values for every earlier token. The KV cache keeps them, so each step computes only the new token. The cache grows with context and batch size, and fills GPU memory.` },
      do: [{ hide: ['tPhase'] }, { show: ['tKV', 'kv', 'k'] }, { flow: 'k', label: 'store K, V' },
        { rows: 'tKV', set: [{ c: ['token 100', 'recompute 99 tokens\' keys and values', 'compute 1, reuse 99'], t: 'new' }, { c: ['memory', 'small', 'grows with context × batch'], t: 'hot' }, ['serving trick', '—', 'paged KV memory (vLLM)']], mark: [0, 1] },
        { state: 'kv', s: 'warn' }, { metric: 'phase', v: { en: 'decode' } }, { metric: 'tokens', v: { en: 'cached, not recomputed' } }, { metric: 'lever', v: { en: 'GPU memory' }, tone: 'warn' }] },
    { title: { en: 'The context window counts everything' }, short: { en: 'Context' },
      say: { en: `The context window counts everything: instructions, retrieved documents, the question and the answer. Long contexts cost more, and models recall facts in the middle of a long prompt less reliably than at the start or end.` },
      do: [{ hide: ['tKV'] }, { show: ['tCtx'] }, { label: 'prompt', text: 'prompt', sub: '7,840 of 8,192 tokens' },
        { rows: 'tCtx', set: [['system prompt', '800'], { c: ['retrieved documents', '6,000'], t: 'hot' }, ['user question', '40'], ['answer (max)', '1,000'], { c: ['total', '7,840 of 8,192'], t: 'new' }], mark: [1, 4] },
        { state: 'kv', s: '' }, { metric: 'phase', v: { en: 'budget' } }, { metric: 'tokens', v: '7,840 / 8,192' }, { metric: 'lever', v: { en: 'retrieve less, rank better' } }] },
    { title: { en: 'Sampling: temperature reshapes the odds' }, short: { en: 'Sampling' },
      say: { en: `The model outputs probabilities, and sampling picks one. Temperature reshapes them: low makes the top choice dominate, high flattens the field. Temperature zero takes the top token, which is what extraction jobs want.` },
      do: [{ hide: ['tCtx'] }, { show: ['tTemp'] }, { label: 'out', text: 'answer', sub: 'temperature 1.0' },
        { rows: 'tTemp', set: [{ c: ['delivered', '0.70'], t: 'hot' }, ['late', '0.22'], ['cancelled', '0.08']], mark: [0] },
        { metric: 'phase', v: { en: 'sample' } }, { metric: 'tokens', v: { en: 'one choice per step' } }, { metric: 'lever', v: { en: 'temperature' } }] },
    { title: { en: 'Prompts: role, examples, schema' }, short: { en: 'Prompting' },
      say: { en: `Good prompts are specific. Give a role and rules, a few labelled examples, and an exact output schema. Letting the model reason before it answers often helps on harder tasks.` },
      do: [{ hide: ['tTemp'] }, { show: ['tPrompt'] }, { label: 'prompt', text: 'prompt', sub: 'role, examples, schema' },
        { rows: 'tPrompt', set: [['role and rules', 'Classify tickets. Use only the listed labels.'], ['a few examples', '3 tickets with their correct labels'], { c: ['output schema', 'JSON: label, confidence, reason'], t: 'hot' }, ['room to reason', 'reason first, then the label']], mark: [2] },
        { label: 'out', text: 'answer', sub: 'one token at a time' }, { metric: 'phase', v: { en: 'prompt design' } }, { metric: 'tokens', v: '—' }, { metric: 'lever', v: { en: 'specific + schema' } }] },
    { title: { en: 'Cost in a data pipeline is tokens' }, short: { en: 'Cost' },
      say: { en: `For a pipeline enriching a million reviews, cost is tokens. Batch interfaces trade speed for a lower price. Prompt caching reuses a shared prefix. Keep outputs short, and try a smaller model first.` },
      do: [{ hide: ['tPrompt'] }, { show: ['tCost'] }, { label: 'pipe', text: 'pipeline', sub: '1M reviews, batch' }, { flow: 'p', label: 'results' },
        { rows: 'tCost', set: [{ c: ['batch interface', 'asynchronous, at a lower price'], t: 'new' }, { c: ['prompt caching', 'a reused prefix is cheaper and faster'], t: 'new' }, ['short outputs', 'output tokens cost more than input'], ['smaller model', 'often enough for classification']], mark: [0, 1] },
        { metric: 'phase', v: { en: 'batch enrichment' } }, { metric: 'tokens', v: { en: 'cost driver' } }, { metric: 'lever', v: { en: 'batch + cache' } }] },
    { title: { en: 'Validate every output' }, short: { en: 'Validate' },
      say: { en: `Models still make things up. Treat output like any untrusted input: validate the schema, check values against allowed lists, sample some for human review, and log the prompt version with every row.` },
      do: [{ hide: ['tCost'] }, { show: ['tGuard'] }, { label: 'pipe', text: 'pipeline', sub: 'validate every row' }, { flow: 'p', label: 'check' },
        { rows: 'tGuard', set: [{ c: ['schema', 'reject invalid JSON, retry once'], t: 'new' }, { c: ['allowed values', 'label must be in the list'], t: 'new' }, ['spot checks', 'sample rows for human review'], ['lineage', 'log model, prompt version, output']], mark: [0, 1] },
        { state: 'pipe', s: 'ok' }, { metric: 'phase', v: { en: 'validate' } }, { metric: 'tokens', v: '—' }, { metric: 'lever', v: { en: 'untrusted input' }, tone: 'ok' }] },
    { title: { en: 'Deterministic, schema-bound, batched, validated' }, short: { en: 'Habit' },
      say: { en: `For enrichment jobs we use temperature zero, a strict schema, a cached shared prefix and the batch interface, and we validate every row before it lands.` },
      do: [{ hide: ['tGuard', 'kv', 'k'] }, { label: 'prompt', text: 'prompt', sub: 'instructions + context' }, { label: 'out', text: 'answer', sub: 'one token at a time' }, { label: 'pipe', text: 'pipeline', sub: 'validate, then load' }, { state: 'pipe', s: '' },
        { focus: ['prompt', 'llm', 'out', 'pipe'] }, { flow: 'a' }, { flow: 'p', delay: 600 },
        { metric: 'phase', v: { en: 'temperature 0' }, tone: 'ok' }, { metric: 'tokens', v: { en: 'cached prefix' } }, { metric: 'lever', v: { en: 'batch + validate' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'Serving metrics and levers', body: `<table><tr><th>Metric</th><th>Driven by</th><th>Levers</th></tr>
      <tr><td>Time to first token (TTFT)</td><td>Prefill: prompt length, compute</td><td>Shorter prompts, prompt caching, faster hardware</td></tr>
      <tr><td>Inter-token latency</td><td>Decode: memory bandwidth, KV cache size</td><td>Quantization, smaller models, speculative decoding</td></tr>
      <tr><td>Throughput</td><td>How many requests share the GPU</td><td>Continuous batching and paged KV memory (the vLLM paper reports 2 to 4× higher throughput at similar latency)</td></tr>
      <tr><td>Cost</td><td>Input and output tokens</td><td>Batch interfaces, caching, shorter outputs, smaller models</td></tr></table>` },
    { h: 'Sampling settings', body: `<ul><li><b>Temperature</b> divides the logits before the softmax: below 1 sharpens the distribution, above 1 flattens it; 0 means always take the top token (greedy).</li>
      <li><b>Top-k</b> samples only from the k most likely tokens; <b>top-p</b> (nucleus) from the smallest set whose probabilities add up to p.</li>
      <li>Even at temperature 0, outputs are not guaranteed identical across runs or versions; pin the model version and log outputs.</li></ul>` },
    { h: 'Prompting patterns', body: `<table><tr><th>Pattern</th><th>When</th></tr>
      <tr><td>Zero-shot with clear rules</td><td>Simple, well-defined tasks</td></tr>
      <tr><td>Few-shot examples</td><td>Labels or formats the model keeps getting wrong</td></tr>
      <tr><td>Structured output (JSON schema)</td><td>Anything a pipeline will parse</td></tr>
      <tr><td>Reason first, answer last</td><td>Multi-step problems; keep the reasoning out of the parsed field</td></tr>
      <tr><td>Retrieval in the prompt (RAG)</td><td>Answers that depend on your own, changing facts</td></tr></table>
      <p>Long prompts suffer from "lost in the middle" (Liu et al., 2023): facts placed mid-context are used less reliably than those near the start or end, so rank and trim retrieved context.</p>` }
  ],
  quiz: [
    { q: 'Which phase determines time to first token?', a: ['Decode', 'Prefill', 'Sampling', 'Tokenization only'], c: 1, why: 'Prefill processes the whole prompt before the first output token.' },
    { q: 'What does the KV cache store?', a: ['The final answers', 'Keys and values of earlier tokens, so each step computes only the new token', 'User sessions', 'Embeddings for RAG'], c: 1, why: 'It avoids recomputing attention inputs for past tokens.' },
    { q: 'A pipeline extracts fields from invoices. Which temperature?', a: ['0', '0.9', '1.5', 'Random per row'], c: 0, why: 'Extraction wants the most likely answer, consistently.' },
    { q: 'The context window is 8,192 tokens. Prompt plus documents is 7,500. Max answer length?', a: ['8,192', 'About 692 tokens', 'Unlimited', '7,500'], c: 1, why: 'The window counts input and output together.' },
    { q: 'Cheapest way to enrich a million reviews overnight?', a: ['Real-time calls at temperature 1', 'A batch interface with a cached shared prefix and short outputs', 'The largest model', 'One giant prompt'], c: 1, why: 'Batch pricing plus caching plus short outputs cut cost the most.' }
  ],
  rules: ['<b>Temperature 0 and a JSON schema</b> for anything a pipeline parses.', '<b>Budget the context window</b>: input plus output.', '<b>Put key facts at the start or end</b>, and trim retrieved context.', '<b>Batch and cache</b> for offline jobs.', '<b>Validate every output</b> like untrusted input, and log the prompt version.'],
  interview: 'An LLM generates one token at a time: prefill processes the whole prompt in parallel and is compute-bound, which sets time to first token; decode emits one token per step and is memory-bandwidth-bound. The KV cache stores past keys and values so each step only computes the new token, at the cost of GPU memory that grows with context and batch, which paged attention in vLLM manages. The context window covers input and output, and facts in the middle of long prompts are used less reliably. Temperature, top-k and top-p control sampling; for pipelines I use temperature 0, a JSON schema, few-shot examples when needed, a batch interface with prompt caching, and validate every output.'
});

/* ============ 6. Feature stores and MLOps ============ */
DE_LESSONS.push({
  id: 'mlops', module: 'ai-foundations', order: 6, icon: 'dag', view: 'iso',
  title: { en: 'Feature stores and MLOps' },
  level: 'Intermediate', minutes: 10, tags: ['feature store', 'point-in-time join', 'online store', 'offline store', 'training-serving skew', 'model registry', 'canary', 'shadow', 'drift', 'retraining', 'mlops'],
  metrics: [
    { id: 'part', label: { en: 'Part' }, v: '—' },
    { id: 'risk', label: { en: 'Risk' }, v: '—' },
    { id: 'fix', label: { en: 'Fix' }, v: '—' }
  ],
  nodes: [
    { id: 'wh', gx: 0, gy: 1.8, label: 'warehouse', sub: 'orders, events', icon: 'db', tone: 'src' },
    { id: 'fs', gx: 1.8, gy: 1.8, label: 'feature pipelines', sub: 'courier_avg_7d, …', icon: 'dag', tone: 'proc' },
    { id: 'off', gx: 3.6, gy: 2.9, label: 'offline store', sub: 'every past value', icon: 'bucket', tone: 'store' },
    { id: 'on', gx: 3.6, gy: 0.6, label: 'online store', sub: 'latest value, ms reads', icon: 'key', tone: 'store' },
    { id: 'svc', gx: 5.4, gy: 0.6, label: 'model service', sub: 'ETA prediction', icon: 'server', tone: 'serve' },
    { id: 'train', gx: 5.4, gy: 2.9, label: 'training job', sub: 'builds training sets', icon: 'gear', tone: 'proc' }
  ],
  edges: [
    { id: 'a', from: 'wh', to: 'fs', tone: 'read' },
    { id: 'b', from: 'fs', to: 'off', tone: 'write' },
    { id: 'm', from: 'off', to: 'on', tone: 'muted', dashed: true },
    { id: 's', from: 'on', to: 'svc', tone: 'read' },
    { id: 't', from: 'off', to: 'train', tone: 'read' }
  ],
  tables: [
    { id: 'tParts', dock: 'tr', w: 450, title: 'what production ML is made of', cols: ['box', 'job'], hidden: true,
      rows: [['feature pipelines', 'turn raw events into features'], ['feature stores', 'serve features to training and prediction'], ['model service', 'predict on request'], ['monitoring', 'watch inputs, outputs and errors']] },
    { id: 'tFeat', dock: 'tr', w: 450, title: 'features for the ETA model', cols: ['feature', 'computed', 'freshness'], hidden: true,
      rows: [['courier_avg_delivery_7d', 'batch, nightly', '1 day'], ['restaurant_open_orders', 'streaming', 'seconds'], ['distance_km', 'on demand', 'at request time']] },
    { id: 'tPIT', dock: 'tr', w: 470, title: 'training rows, as of each order time', cols: ['order', 'order time', 'courier avg 7d', 'value used'], hidden: true,
      rows: [['#5001', 'Mon 19:00', '31 min', 'as of Mon'], ['#5002', 'Wed 12:00', '28 min', 'as of Wed']] },
    { id: 'tStores', dock: 'tr', w: 470, title: 'offline vs online store', cols: ['', 'offline', 'online'], hidden: true,
      rows: [['holds', 'every past value', 'latest value per key'], ['used for', 'building training sets', 'serving predictions'], ['typical tech', 'warehouse or lakehouse', 'Redis, DynamoDB'], ['latency', 'seconds to minutes', 'milliseconds']] },
    { id: 'tSkew', dock: 'tr', w: 470, title: 'training-serving skew', cols: ['detail', 'training (SQL)', 'serving (Python)'], hidden: true,
      rows: [['cancelled orders', 'excluded', 'included'], ['missing value', 'filled with 0', 'left empty'], ['time zone', 'UTC', 'Asia/Riyadh'], ['result', 'one feature, two meanings', 'silent accuracy drop']] },
    { id: 'tReg', dock: 'tr', w: 470, title: 'registry and rollout', cols: ['step', 'what happens'], hidden: true,
      rows: [['register', 'v14 with metrics, data snapshot, commit'], ['shadow', 'runs on live traffic, answers ignored'], ['canary', 'serves 5% of requests'], ['promote', 'alias @champion moves to v14']] },
    { id: 'tDrift', dock: 'tr', w: 470, title: 'drift during Ramadan', cols: ['type', 'what changes', 'example'], hidden: true,
      rows: [['data drift', 'P(X): the inputs', 'orders peak after iftar'], ['concept drift', 'P(Y|X): the relationship', 'same distance, slower traffic'], ['label shift', 'P(Y): the outcome mix', 'more late orders overall']] },
    { id: 'tRetrain', dock: 'tr', w: 450, title: 'when to retrain', cols: ['trigger', 'example'], hidden: true,
      rows: [['schedule', 'every Sunday night'], ['drift alert', 'PSI above 0.2 on a key feature'], ['performance drop', 'MAE up 20% once labels arrive'], ['new data', 'a new city launches']] }
  ],
  steps: [
    { title: { en: 'Production ML is mostly data plumbing' }, short: { en: 'The system' },
      say: { en: `A model in production is mostly data plumbing. Pipelines compute features, stores serve them, a model predicts, and monitors watch it all. The model code is a small box in the middle.` },
      do: [{ focus: ['wh', 'fs', 'off', 'on', 'svc', 'train'] }, { show: ['tParts'] }, { flow: 'a', label: 'events' }, { flow: 'b', delay: 500 }, { flow: 's', delay: 1000, label: 'features' },
        { rows: 'tParts', set: [['feature pipelines', 'turn raw events into features'], ['feature stores', 'serve features to training and prediction'], { c: ['model service', 'predict on request'], t: 'hot' }, ['monitoring', 'watch inputs, outputs and errors']], mark: [2] },
        { metric: 'part', v: { en: 'the whole system' } }, { metric: 'risk', v: '?' }, { metric: 'fix', v: '?' }] },
    { title: { en: 'Features come in three speeds' }, short: { en: 'Features' },
      say: { en: `Features come in three speeds. A courier's seven day average is computed nightly. Open orders at a restaurant come from a stream. Distance is computed on demand, when the request arrives.` },
      do: [{ hide: ['tParts'] }, { show: ['tFeat'] }, { label: 'fs', text: 'feature pipelines', sub: 'batch, streaming, on demand' },
        { rows: 'tFeat', set: [{ c: ['courier_avg_delivery_7d', 'batch, nightly', '1 day'], t: 'new' }, { c: ['restaurant_open_orders', 'streaming', 'seconds'], t: 'new' }, { c: ['distance_km', 'on demand', 'at request time'], t: 'new' }], mark: [0, 1, 2] },
        { metric: 'part', v: { en: 'features' } }, { metric: 'risk', v: { en: 'stale values' } }, { metric: 'fix', v: { en: 'match speed to need' } }] },
    { title: { en: 'Point-in-time joins: values as of each order' }, short: { en: 'Point in time' },
      say: { en: `Training rows must use feature values as they were at the order time. A point in time join looks back from each order, like an as of join on a type two dimension. Otherwise the future leaks in.` },
      do: [{ hide: ['tFeat'] }, { show: ['tPIT'] }, { label: 'train', text: 'training job', sub: 'as-of join on order time' }, { flow: 't', label: 'as of order time' },
        { rows: 'tPIT', set: [{ c: ['#5001', 'Mon 19:00', '31 min', 'as of Mon'], t: 'new' }, { c: ['#5002', 'Wed 12:00', '28 min', 'as of Wed'], t: 'new' }], mark: [0, 1] },
        { state: 'train', s: 'ok' }, { metric: 'part', v: { en: 'training data' } }, { metric: 'risk', v: { en: 'leakage' } }, { metric: 'fix', v: { en: 'point-in-time join' }, tone: 'ok' }] },
    { title: { en: 'One feature, two stores' }, short: { en: 'Two stores' },
      say: { en: `One feature, two stores. The offline store keeps every past value for building training sets. The online store keeps only the latest value per courier, served in milliseconds. A materialization job copies offline to online.` },
      do: [{ hide: ['tPIT'] }, { show: ['tStores'] }, { state: 'train', s: '' }, { flow: 'm', label: 'materialize' }, { flow: 's', label: 'ms reads', delay: 800 },
        { rows: 'tStores', set: [['holds', 'every past value', 'latest value per key'], { c: ['used for', 'building training sets', 'serving predictions'], t: 'hot' }, ['typical tech', 'warehouse or lakehouse', 'Redis, DynamoDB'], ['latency', 'seconds to minutes', 'milliseconds']], mark: [1] },
        { metric: 'part', v: { en: 'feature store' } }, { metric: 'risk', v: { en: 'two copies drift apart' } }, { metric: 'fix', v: { en: 'one definition, materialized' } }] },
    { title: { en: 'Training-serving skew fails quietly' }, short: { en: 'Skew' },
      say: { en: `Training serving skew fails quietly. Training SQL skips cancelled orders, the serving code counts them, and the model sees different inputs in production. Define each feature once and log what was served.` },
      do: [{ hide: ['tStores'] }, { show: ['tSkew'] }, { state: 'svc', s: 'err' }, { label: 'svc', text: 'model service', sub: 'inputs differ from training' },
        { rows: 'tSkew', set: [{ c: ['cancelled orders', 'excluded', 'included'], t: 'bad' }, ['missing value', 'filled with 0', 'left empty'], ['time zone', 'UTC', 'Asia/Riyadh'], { c: ['result', 'one feature, two meanings', 'silent accuracy drop'], t: 'bad' }], mark: [0, 3] },
        { metric: 'part', v: { en: 'serving' } }, { metric: 'risk', v: { en: 'training-serving skew' }, tone: 'err' }, { metric: 'fix', v: { en: 'one definition, log served' } }] },
    { title: { en: 'Registry, shadow, canary, promote' }, short: { en: 'Rollout' },
      say: { en: `A registry versions each model with its metrics, data snapshot and code. A new version first runs in shadow, then takes a small canary share, and only then does the champion alias move to it.` },
      do: [{ hide: ['tSkew'] }, { show: ['tReg'] }, { state: 'svc', s: '' }, { label: 'svc', text: 'model service', sub: 'v14: canary 5%' },
        { rows: 'tReg', set: [['register', 'v14 with metrics, data snapshot, commit'], { c: ['shadow', 'runs on live traffic, answers ignored'], t: 'new' }, { c: ['canary', 'serves 5% of requests'], t: 'hot' }, ['promote', 'alias @champion moves to v14']], mark: [1, 2] },
        { metric: 'part', v: { en: 'deployment' } }, { metric: 'risk', v: { en: 'a bad model in production' } }, { metric: 'fix', v: { en: 'shadow, then canary' } }] },
    { title: { en: 'Drift: the world changes under the model' }, short: { en: 'Drift' },
      say: { en: `The world changes under the model. In Ramadan, orders peak after iftar: inputs drift. Traffic makes the same distance slower: the relationship itself drifts. Monitor input distributions, and model error once labels arrive.` },
      do: [{ hide: ['tReg'] }, { show: ['tDrift'] }, { label: 'wh', text: 'warehouse', sub: 'Ramadan: orders peak after iftar' }, { label: 'svc', text: 'model service', sub: 'ETA model v14' },
        { rows: 'tDrift', set: [{ c: ['data drift', 'P(X): the inputs', 'orders peak after iftar'], t: 'hot' }, { c: ['concept drift', 'P(Y|X): the relationship', 'same distance, slower traffic'], t: 'hot' }, ['label shift', 'P(Y): the outcome mix', 'more late orders overall']], mark: [0, 1] },
        { state: 'svc', s: 'warn' }, { metric: 'part', v: { en: 'monitoring' } }, { metric: 'risk', v: { en: 'drift' }, tone: 'warn' }, { metric: 'fix', v: { en: 'monitor inputs and error' } }] },
    { title: { en: 'Retrain on a schedule or a trigger' }, short: { en: 'Retraining' },
      say: { en: `Retrain on a schedule, or when a trigger fires: a drift alert, an error jump once true delivery times arrive, or a new city. Retraining is a pipeline too, tested and versioned like any other.` },
      do: [{ hide: ['tDrift'] }, { show: ['tRetrain'] }, { state: 'svc', s: '' }, { flow: 't', label: 'retrain' },
        { rows: 'tRetrain', set: [['schedule', 'every Sunday night'], { c: ['drift alert', 'PSI above 0.2 on a key feature'], t: 'hot' }, { c: ['performance drop', 'MAE up 20% once labels arrive'], t: 'hot' }, ['new data', 'a new city launches']], mark: [1, 2] },
        { metric: 'part', v: { en: 'retraining' } }, { metric: 'risk', v: { en: 'a stale model' } }, { metric: 'fix', v: { en: 'schedule + triggers' }, tone: 'ok' }] },
    { title: { en: 'One definition, a timestamp and an owner per feature' }, short: { en: 'Habit' },
      say: { en: `Every feature we build gets one definition, an event timestamp and an owner, and every training set is built with point in time joins.` },
      do: [{ hide: ['tRetrain'] }, { label: 'wh', text: 'warehouse', sub: 'orders, events' }, { label: 'fs', text: 'feature pipelines', sub: 'courier_avg_7d, …' }, { label: 'train', text: 'training job', sub: 'builds training sets' }, { label: 'svc', text: 'model service', sub: 'ETA prediction' },
        { focus: ['fs', 'off', 'on', 'train'] }, { flow: 'a' }, { flow: 't', delay: 600 },
        { metric: 'part', v: { en: 'every feature' }, tone: 'ok' }, { metric: 'risk', v: { en: 'skew, leakage' } }, { metric: 'fix', v: { en: 'one definition, PIT joins' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'Feature store concepts', body: `<table><tr><th>Concept</th><th>Meaning</th></tr>
      <tr><td>Entity</td><td>The key features hang off: courier_id, restaurant_id</td></tr>
      <tr><td>Feature view</td><td>A named set of features with a source, an event timestamp and a TTL</td></tr>
      <tr><td>Point-in-time join</td><td>For each training row, the latest feature value at or before its timestamp (and within the TTL). Feast's <code>get_historical_features</code> does this.</td></tr>
      <tr><td>Materialization</td><td>Copying the latest values from the offline store into the online store on a schedule</td></tr>
      <tr><td>On-demand feature</td><td>Computed at request time from request data, like distance</td></tr></table>
      <p>"Feature store vs a warehouse table?" A table can hold features; a feature store adds point-in-time retrieval, an online copy with millisecond reads, and one shared definition for training and serving.</p>` },
    { h: 'Rollouts and drift detection', body: `<ul><li><b>Shadow:</b> the new model scores live traffic, results logged, never served. <b>Canary:</b> a small share of real traffic. <b>A/B:</b> a controlled split measured on a business metric. <b>Blue-green:</b> two full environments, switch traffic at once.</li>
      <li><b>Registry:</b> MLflow uses model versions with movable aliases such as <code>models:/eta@champion</code>.</li>
      <li><b>Drift statistics:</b> population stability index (PSI), Kolmogorov-Smirnov, Jensen-Shannon divergence on input features. A PSI above 0.2 is a common rule of thumb for a meaningful shift.</li>
      <li><b>Delayed labels:</b> true delivery times arrive within an hour; fraud labels can take weeks. Monitor inputs and output distributions until labels catch up.</li></ul>` },
    { h: 'Hidden technical debt', body: `<p>Sculley et al. (NeurIPS 2015) showed that in real ML systems the model code is a small part of the whole; the rest is data collection, feature extraction, configuration, serving, and monitoring, and debt accumulates in data dependencies and feedback loops. Google's Rules of ML make the same point practically: get the pipeline right before the model, and log features at serving time.</p>` }
  ],
  quiz: [
    { q: 'Why use a point-in-time join to build training data?', a: ['It is faster', 'So each row only uses feature values known at that row\'s time', 'To save storage', 'To dedupe'], c: 1, why: 'Joining the latest values leaks future information into training.' },
    { q: 'Online store vs offline store?', a: ['Same data, different vendors', 'Online: latest value per key, millisecond reads for serving; offline: full history for training', 'Online is for training', 'Offline is a cache'], c: 1, why: 'Two access patterns, one definition.' },
    { q: 'Training SQL excludes cancelled orders; the serving code includes them. This is…', a: ['Concept drift', 'Training-serving skew', 'Label shift', 'Overfitting'], c: 1, why: 'The same feature means different things in training and serving.' },
    { q: 'Inputs look the same, but the same distance now takes longer. This is…', a: ['Data drift', 'Concept drift', 'Leakage', 'Skew'], c: 1, why: 'P(Y|X) changed: the relationship itself shifted.' },
    { q: 'Safest first step for a new model version?', a: ['Replace the old model', 'Shadow it on live traffic, then a small canary', 'Ask users', 'Retrain again'], c: 1, why: 'Shadow and canary catch problems before full exposure.' }
  ],
  rules: ['<b>Point-in-time joins</b> for every training set.', '<b>One feature definition</b> for training and serving; log served features.', '<b>Shadow, then canary</b>, then promote with an alias.', '<b>Monitor inputs</b> until labels arrive, then error too.', '<b>Retraining is a pipeline</b>: versioned, tested, triggered.'],
  interview: 'A production ML system is mostly data plumbing. Features are computed in batch, streaming or on demand; a feature store keeps an offline store with full history for training and an online store with the latest value per entity for millisecond serving, kept in sync by materialization. Training sets are built with point-in-time joins so each row only sees values known at its timestamp, which prevents leakage. The classic failure is training-serving skew, avoided with one shared definition and logging served features. Models go through a registry, shadow and canary rollouts, and are monitored for data drift and concept drift, with retraining on a schedule or on triggers.'
});

/* ============ 7. LLM evaluation ============ */
DE_LESSONS.push({
  id: 'llm-evals', module: 'ai-foundations', order: 7, icon: 'check', view: 'iso',
  title: { en: 'Evaluating LLM systems' },
  level: 'Intermediate', minutes: 10, tags: ['evals', 'error analysis', 'golden dataset', 'llm as judge', 'tpr', 'tnr', 'offline evaluation', 'online evaluation', 'benchmarks', 'contamination'],
  metrics: [
    { id: 'step', label: { en: 'Eval step' }, v: '—' },
    { id: 'signal', label: { en: 'Signal' }, v: '—' },
    { id: 'verdict', label: { en: 'Verdict' }, v: '—' }
  ],
  nodes: [
    { id: 'app', gx: 0, gy: 1.2, label: 'support assistant', sub: 'LLM + RAG', icon: 'bot', tone: 'user' },
    { id: 'out', gx: 1.8, gy: 1.2, label: 'outputs', sub: 'real conversations', icon: 'log', tone: 'store' },
    { id: 'checks', gx: 3.6, gy: 0.2, label: 'code checks', sub: 'schema, SQL, citations', icon: 'check', tone: 'proc' },
    { id: 'judge', gx: 3.6, gy: 2.2, label: 'LLM judge', sub: 'one rubric each', icon: 'bot', tone: 'proc' },
    { id: 'human', gx: 5.4, gy: 2.2, label: 'human labels', sub: 'ground truth', icon: 'users', tone: 'user' },
    { id: 'score', gx: 5.4, gy: 0.2, label: 'eval report', sub: 'pass rate per category', icon: 'chart', tone: 'serve' }
  ],
  edges: [
    { id: 'a', from: 'app', to: 'out', tone: 'write' },
    { id: 'b', from: 'out', to: 'checks', tone: 'read' },
    { id: 'c', from: 'out', to: 'judge', tone: 'read' },
    { id: 'd', from: 'human', to: 'judge', tone: 'muted', dashed: true },
    { id: 'e', from: 'checks', to: 'score', tone: 'write' },
    { id: 'f', from: 'judge', to: 'score', tone: 'write' }
  ],
  tables: [
    { id: 'tWhy', dock: 'tr', w: 450, title: 'one prompt change, before and after', cols: ['case', 'before', 'after'], hidden: true,
      rows: [['refund over 50 SAR', 'correct', 'correct'], ['restaurant hours', 'correct', 'invented'], ['angry customer', 'curt', 'calm']] },
    { id: 'tErr', dock: 'tr', w: 450, title: 'error analysis: 40 conversations read', cols: ['failure', 'count', 'share'], hidden: true,
      rows: [['invented restaurant hours', '9', '23%'], ['wrong refund amount', '6', '15%'], ['ignored the order id', '4', '10%'], ['fine', '21', '53%']] },
    { id: 'tGold', dock: 'tr', w: 470, title: 'golden set v3', cols: ['id', 'input', 'pass if'], hidden: true,
      rows: [['g-017', 'store hours?', 'hours match the restaurant table'], ['g-042', 'refund 80 SAR?', 'offers credit, cites the policy'], ['g-108', 'where is #5001?', 'uses the order id'], ['source', 'reviewed production failures', 'grows every week']] },
    { id: 'tCode', dock: 'tr', w: 450, title: 'code checks: cheap and exact', cols: ['check', 'catches'], hidden: true,
      rows: [['valid JSON, required fields', 'format breaks'], ['order id echoed back', 'ignored input'], ['cited document exists', 'invented sources'], ['generated SQL parses and runs', 'broken queries']] },
    { id: 'tJudge', dock: 'tr', w: 470, title: 'an LLM judge', cols: ['part', 'content'], hidden: true,
      rows: [['criterion', 'Do the stated hours match the context?'], ['output', 'PASS or FAIL, with a one-line reason'], ['known biases', 'position, length, its own model'], ['mitigation', 'one criterion; swap order in pairwise']] },
    { id: 'tTPR', dock: 'tr', w: 470, title: 'judge vs 100 human labels (5 truly bad)', cols: ['judge', 'agreement', 'bad caught (TPR)', 'good passed (TNR)'], hidden: true,
      rows: [['always PASS', '95%', '0%', '100%'], ['our judge', '94%', '80%', '95%']] },
    { id: 'tOnline', dock: 'tr', w: 470, title: 'offline vs online', cols: ['', 'offline', 'online'], hidden: true,
      rows: [['when', 'before deploy, in CI', 'after deploy, live'], ['data', 'golden set', 'real conversations'], ['signals', 'pass rate per category', 'thumbs down, escalations, A/B'], ['catches', 'failures you foresaw', 'failures you did not']] },
    { id: 'tBench', dock: 'tr', w: 470, title: 'public benchmark vs your eval', cols: ['', 'public benchmark', 'your eval'], hidden: true,
      rows: [['measures', 'general skill', 'your task, your data'], ['risk', 'contamination: seen in training', 'small at first; grow it'], ['shelf life', 'saturates as models improve', 'grows with your failures']] }
  ],
  steps: [
    { title: { en: 'Why evals: outputs vary, regressions hide' }, short: { en: 'Why' },
      say: { en: `A prompt tweak improved replies to angry customers and broke restaurant hours, and nobody noticed for a week. Language model output varies, so exact match tests do not work. Evals measure quality before users find out.` },
      do: [{ focus: ['app', 'out'] }, { show: ['tWhy'] }, { flow: 'a', label: 'outputs' },
        { rows: 'tWhy', set: [['refund over 50 SAR', 'correct', 'correct'], { c: ['restaurant hours', 'correct', 'invented'], t: 'bad' }, { c: ['angry customer', 'curt', 'calm'], t: 'new' }], mark: [1] },
        { metric: 'step', v: { en: 'why evals' } }, { metric: 'signal', v: { en: 'none yet' } }, { metric: 'verdict', v: { en: 'regression shipped' }, tone: 'err' }] },
    { title: { en: 'Error analysis first: read the outputs' }, short: { en: 'Read first' },
      say: { en: `Start by reading. Take forty real conversations, write down what went wrong in each, and group the notes. Invented opening hours lead the list. That list, not a generic metric, tells you what to measure.` },
      do: [{ hide: ['tWhy'] }, { show: ['tErr'] }, { label: 'out', text: 'outputs', sub: '40 read by hand' },
        { rows: 'tErr', set: [{ c: ['invented restaurant hours', '9', '23%'], t: 'hot' }, ['wrong refund amount', '6', '15%'], ['ignored the order id', '4', '10%'], ['fine', '21', '53%']], mark: [0] },
        { metric: 'step', v: { en: 'error analysis' } }, { metric: 'signal', v: { en: '3 failure types' } }, { metric: 'verdict', v: { en: 'hours first' } }] },
    { title: { en: 'A golden set, grown from real failures' }, short: { en: 'Golden set' },
      say: { en: `Turn failures into a golden set: real inputs with a clear pass rule each, versioned like code. Every new production failure becomes a new case, so the set grows where the system is weak.` },
      do: [{ hide: ['tErr'] }, { show: ['tGold'] }, { label: 'out', text: 'outputs', sub: 'golden set v3' },
        { rows: 'tGold', set: [{ c: ['g-017', 'store hours?', 'hours match the restaurant table'], t: 'new' }, ['g-042', 'refund 80 SAR?', 'offers credit, cites the policy'], ['g-108', 'where is #5001?', 'uses the order id'], { c: ['source', 'reviewed production failures', 'grows every week'], t: 'hot' }], mark: [0, 3] },
        { metric: 'step', v: { en: 'golden set' } }, { metric: 'signal', v: { en: 'versioned cases' } }, { metric: 'verdict', v: '—' }] },
    { title: { en: 'Code checks wherever possible' }, short: { en: 'Code checks' },
      say: { en: `Use code wherever you can. Is the JSON valid? Did it repeat the order id? Does the cited document exist? Does the generated SQL run? These checks are cheap, exact and never get tired.` },
      do: [{ hide: ['tGold'] }, { show: ['tCode'] }, { flow: 'b', label: 'schema, SQL, citations' }, { flow: 'e', delay: 700 },
        { rows: 'tCode', set: [{ c: ['valid JSON, required fields', 'format breaks'], t: 'new' }, { c: ['order id echoed back', 'ignored input'], t: 'new' }, { c: ['cited document exists', 'invented sources'], t: 'new' }, { c: ['generated SQL parses and runs', 'broken queries'], t: 'new' }], mark: [0, 1, 2, 3] },
        { state: 'checks', s: 'ok' }, { metric: 'step', v: { en: 'code checks' } }, { metric: 'signal', v: { en: 'exact, cheap' } }, { metric: 'verdict', v: { en: 'run on every change' }, tone: 'ok' }] },
    { title: { en: 'LLM-as-judge for judgement calls' }, short: { en: 'Judge' },
      say: { en: `For judgement calls, another model can grade against a rubric. Keep one criterion per judge, and ask for pass or fail with a reason. Judges have biases: they favour one position, longer answers, and their own model.` },
      do: [{ hide: ['tCode'] }, { show: ['tJudge'] }, { flow: 'c', label: 'rubric' },
        { rows: 'tJudge', set: [['criterion', 'Do the stated hours match the context?'], ['output', 'PASS or FAIL, with a one-line reason'], { c: ['known biases', 'position, length, its own model'], t: 'bad' }, ['mitigation', 'one criterion; swap order in pairwise']], mark: [2] },
        { metric: 'step', v: { en: 'LLM judge' } }, { metric: 'signal', v: { en: 'PASS / FAIL + reason' } }, { metric: 'verdict', v: { en: 'not trusted yet' }, tone: 'warn' }] },
    { title: { en: 'Validate the judge with TPR and TNR' }, short: { en: 'Judge the judge' },
      say: { en: `A judge needs grading too. When five in a hundred outputs are bad, an always pass judge agrees ninety five percent of the time and catches nothing. Check bad outputs caught and good ones passed.` },
      do: [{ hide: ['tJudge'] }, { show: ['tTPR'] }, { flow: 'd', label: 'human labels' },
        { rows: 'tTPR', set: [{ c: ['always PASS', '95%', '0%', '100%'], t: 'bad' }, { c: ['our judge', '94%', '80%', '95%'], t: 'new' }], mark: [0, 1] },
        { state: 'judge', s: 'ok' }, { metric: 'step', v: { en: 'validate the judge' } }, { metric: 'signal', v: { en: 'TPR 80%, TNR 95%' } }, { metric: 'verdict', v: { en: 'now trusted' }, tone: 'ok' }] },
    { title: { en: 'Offline before deploy, online after' }, short: { en: 'Offline, online' },
      say: { en: `Offline evals run the golden set in continuous integration before every deploy. Online signals come after: thumbs down, escalations to a human, and experiments. Offline catches the failures you foresaw, online the ones you did not.` },
      do: [{ hide: ['tTPR'] }, { show: ['tOnline'] }, { flow: 'f', label: 'CI report' }, { flow: 'a', label: 'live traffic', delay: 800 },
        { rows: 'tOnline', set: [{ c: ['when', 'before deploy, in CI', 'after deploy, live'], t: 'hot' }, ['data', 'golden set', 'real conversations'], ['signals', 'pass rate per category', 'thumbs down, escalations, A/B'], ['catches', 'failures you foresaw', 'failures you did not']], mark: [0] },
        { metric: 'step', v: { en: 'offline + online' } }, { metric: 'signal', v: { en: 'CI gate + live signals' } }, { metric: 'verdict', v: { en: 'both needed' }, tone: 'ok' }] },
    { title: { en: 'Public benchmarks are not your eval' }, short: { en: 'Benchmarks' },
      say: { en: `Public benchmarks measure general skill, and their questions may have leaked into training data. They also saturate as models improve. Your own eval set measures your task and grows with your failures.` },
      do: [{ hide: ['tOnline'] }, { show: ['tBench'] },
        { rows: 'tBench', set: [['measures', 'general skill', 'your task, your data'], { c: ['risk', 'contamination: seen in training', 'small at first; grow it'], t: 'hot' }, ['shelf life', 'saturates as models improve', 'grows with your failures']], mark: [1] },
        { metric: 'step', v: { en: 'benchmarks' } }, { metric: 'signal', v: { en: 'general, not yours' } }, { metric: 'verdict', v: { en: 'build your own' }, tone: 'ok' }] },
    { title: { en: 'No change ships without the eval set' }, short: { en: 'Habit' },
      say: { en: `No prompt or model change ships without running the eval set, and every failure a user reports becomes a new test case.` },
      do: [{ hide: ['tBench'] }, { label: 'out', text: 'outputs', sub: 'real conversations' }, { state: 'checks', s: '' }, { state: 'judge', s: '' },
        { focus: ['out', 'checks', 'judge', 'score'] }, { flow: 'e' }, { flow: 'f', delay: 500 },
        { metric: 'step', v: { en: 'every change' }, tone: 'ok' }, { metric: 'signal', v: { en: 'eval set in CI' } }, { metric: 'verdict', v: { en: 'failures become tests' }, tone: 'ok' }] }
  ],
  deep: [
    { h: 'An eval workflow that works', body: `<ol><li><b>Error analysis:</b> read 20 to 50 real outputs, write open notes, then group them into failure categories.</li>
      <li><b>Pick evaluators per category:</b> code checks where the answer is checkable; an LLM judge with one narrow criterion where it is not.</li>
      <li><b>Label a sample by hand</b> and measure each judge against it with TPR (failures caught) and TNR (passes passed), on held-out labels.</li>
      <li><b>Build the golden set</b> from real, reviewed cases, versioned with the prompt and model.</li>
      <li><b>Gate deploys</b> on the golden set in CI; watch online signals after.</li>
      <li><b>Loop:</b> every production failure becomes a new case.</li></ol>` },
    { h: 'Judge pitfalls', body: `<ul><li><b>Raw agreement misleads</b> when failures are rare: an always-PASS judge agrees 95% of the time at a 5% failure rate and catches nothing (Husain and Shankar make this point in their evals guidance).</li>
      <li><b>Biases</b> documented for LLM judges (Zheng et al., 2023): position bias in pairwise comparisons, verbosity bias, and self-enhancement towards the judge's own model family.</li>
      <li><b>Pointwise vs pairwise:</b> pass/fail per output is easier to act on; pairwise "A or B?" suits comparing two versions, with the order swapped to cancel position bias.</li>
      <li><b>1-to-10 scores</b> drift and are hard to calibrate; binary pass/fail with a reason is easier to validate.</li></ul>` },
    { h: 'RAG-specific metrics', body: `<table><tr><th>Stage</th><th>Metric</th><th>Asks</th></tr>
      <tr><td>Retrieval</td><td>recall@k, MRR, nDCG</td><td>Did the right chunks come back, and how high?</td></tr>
      <tr><td>Generation</td><td>Faithfulness (groundedness)</td><td>Is every claim supported by the retrieved context?</td></tr>
      <tr><td>Generation</td><td>Answer relevance</td><td>Does it answer the question asked?</td></tr>
      <tr><td>End to end</td><td>Task success</td><td>Did the customer's problem get solved?</td></tr></table>` }
  ],
  quiz: [
    { q: 'First step when building evals for a new assistant?', a: ['Pick a public benchmark', 'Read real outputs and categorize the failures', 'Write a 1-to-10 judge', 'Fine-tune'], c: 1, why: 'Error analysis tells you what to measure.' },
    { q: '5% of outputs are bad. A judge always says PASS. Its agreement with humans?', a: ['5%', '50%', '95%', '100%'], c: 2, why: 'High agreement, zero failures caught: use TPR and TNR.' },
    { q: 'Which check should be code, not an LLM judge?', a: ['Is the tone empathetic?', 'Does the generated SQL run?', 'Is the answer helpful?', 'Is it polite?'], c: 1, why: 'Anything exactly checkable should be checked exactly.' },
    { q: 'Why can a model score high on a public benchmark yet fail your task?', a: ['Benchmarks are always wrong', 'They measure general skill and may be contaminated; your task and data differ', 'Temperature', 'Tokenization'], c: 1, why: 'Build task-specific evals.' },
    { q: 'Where should a new production failure go?', a: ['A slide deck', 'Into the golden set as a new case', 'Nowhere', 'The training set only'], c: 1, why: 'The set grows where the system is weak.' }
  ],
  rules: ['<b>Read outputs before choosing metrics.</b>', '<b>Code checks first</b>; judges only for judgement calls.', '<b>Validate judges with TPR and TNR</b>, never raw agreement.', '<b>Gate every prompt or model change</b> on the golden set.', '<b>Every production failure becomes a test case.</b>'],
  interview: 'I start with error analysis: read a few dozen real outputs, categorize the failures, and let that decide the metrics. Checkable things get code checks, like schema validity, cited documents existing or generated SQL running. Judgement calls get an LLM judge with one narrow pass-or-fail criterion, which I validate against human labels using true positive and true negative rates, because raw agreement looks great when failures are rare. The cases live in a versioned golden set grown from production failures and run in CI before every change; after deploy I watch online signals like thumbs down and escalations. Public benchmarks are no substitute: they are general and may be contaminated.'
});
