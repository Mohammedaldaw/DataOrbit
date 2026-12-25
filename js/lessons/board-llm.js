/* Board lessons about language models, written with js/lessons/board-kit.js: what one is, how it is trained, and how to
   run one yourself. */
DE_BOARDS({
  'llm-training': DEKit.lesson({
    poster: [2, 9],
    titles: [['It starts', 'with noise', 'RED'], ['Hide', 'the last word', 'BLUE'], ['How wrong', 'was it?', 'RED'], ['One tiny', 'push', 'GREEN'], ['Stage one:', 'the internet', 'BLUE'], ['Why guessing', 'teaches so much', 'TEAL'], ['Clean the', 'text first', 'ORANGE'], ['It writes,', 'but it does not help', 'RED'], ['Stage two:', 'good answers', 'GREEN'], ['Stage three:', 'which is better?', 'PURPLE'], ['Test it,', 'then freeze it', 'YELLOW'], ['Your own', 'small extra', 'TEAL'], ['Three stages,', 'one trick', 'GREEN']],
    notes: [
      [2, 'The loss, in one line', ['For each word, the loss is minus the logarithm of the chance the model gave the right token. Two percent costs about 3.9, thirty percent about 1.2, a sure and right guess costs nothing.', 'The sentence is an example. Real models see tokens, which are often parts of words.']],
      [3, 'The names', ['Working out which way to push every number is backpropagation. Making the push is one step of gradient descent, usually with an optimizer called AdamW. A step uses a whole batch of texts, not one sentence.']],
      [4, 'How much text', ['Llama 3 was pretrained on about 15 trillion tokens (Meta, 2024).']],
      [6, 'More on the text', ['Near-copies are removed too, not only exact ones, and a small classifier often scores the quality of each page.']],
      [9, 'Two ways to do it', ['RLHF trains a second model that scores answers, and then pushes the first one towards high scores. DPO learns from the pairs directly. Newer models also practise on tasks where a program can check the answer, such as maths and code.']],
      [11, 'Why it is cheap', ['The extra piece is often around one percent of the numbers or less, so one graphics card can be enough. Try a better prompt first, then looking things up, and train only when you have hundreds of good examples and a way to test the result.']]
    ],
    scenes: [
      { line: 0, items: [
        ['m', 'frame', [330, 230], [330, 300], '', 'YELLOW', '', { w: [560, 600], h: [360, 400] }],
        ...[...Array(24).keys()].map(i => [`n${i}`, 'label', [105 + (i % 6) * 90, 110 + Math.floor(i / 6) * 80], [85 + (i % 6) * 98, 170 + Math.floor(i / 6) * 88], ['0.7', '-1.2', '0.1', '2.4', '-0.3', '0.9', '-2.0'][i * 5 % 7], 'GREY', ['numbers', i * 0.03], { f: [30, 32] }]),
        ['ask', 'box', [930, 90], [330, 580], 'Where is my order?', 'BLUE', 'ask'],
        ['out', 'box', [930, 330], [330, 800], 'gx road the 7 of', 'RED', 'noise'],
        ], links: [['ask', 'out', 'noise', 'RED', { side: 'down' }]],
        then: k => { const all = [...Array(24).keys()]; k.hot(all.map(i => 'n' + i), 'random', 'RED', 0.02); k.cool(all.map(i => 'n' + i), 'training'); all.forEach(i => k.flip('n' + i, ['changing', i * 0.04], ['0.2', '1.1', '-0.6', '0.8', '-1.4', '0.3', '1.9'][i * 3 % 7])); k.hot(all.map(i => 'n' + i), 'good', 'GREEN', 0.02); k.flip('out', 'answers', 'Two streets away'); k.hot('out', 'good', 'GREEN'); } },
      { line: 1, items: [
        ...['The', 'courier', 'took', 'the', 'order'].map((x, i) => [`w${i}`, 'box', [[60, 270, 490, 670, 860][i], 80], [[90, 330, 580, 200, 430][i], i < 3 ? 60 : 180], x, 'BLUE', ['sentence', 0.3 + i * 0.12], { f: [36, 38], h: 84, w: [[140, 230, 160, 140, 200][i], [140, 230, 170, 140, 210][i]] }]),
        ['mo', 'brain', [330, 330], [200, 470], 'the model', 'YELLOW', 'model'], ['g', 'box', [690, 330], [430, 700], 'guess: road', 'ORANGE', ['guess', 0.1], { f: [34, 36] }], ['ans', 'label', [860, 175], [430, 270], 'the answer was here all along', 'GREEN', 'already', { f: [26, 28] }]
        ], links: [['mo', 'g', 'guess', 'ORANGE', { side: ['auto', 'down'] }]],
        then: k => { k.hot('w4', 'hide', 'YELLOW'); k.flip('w4', 'hide', '?'); k.flip('w4', 'already', 'order'); k.hot('w4', 'already', 'GREEN'); } },
      { line: 2, items: [
        ['q', 'label', [480, 0], [330, 0], ['The courier took the ...', 'The courier took the ...'], 'INK', '', { f: [36, 36] }],
        ['b0', 'bar', [230, 110], [170, 120], 'road', 'RED', 'road', { v: 0.41, say: '41%', len: [560, 330] }], ['b1', 'bar', [230, 190], [170, 210], 'bus', 'GREY', ['road', 0.4], { v: 0.2, say: '20%', len: [560, 330] }], ['b2', 'bar', [230, 270], [170, 300], 'order', 'GREEN', 'chance', { v: 0.02, say: '2%', len: [560, 330] }],
        ['goal', 'label', [610, 340], [360, 385], 'should be close to 100%', 'GREEN', 'close', { f: [28, 30] }],
        ['loss', 'box', [480, 450], [330, 560], 'loss: 3.9', 'RED', 'gap', { f: [40, 42] }]],
        then: k => { k.glow('b2b', 'two', 'GREEN'); k.glow('loss', 'loss', 'RED', 1.6); } },
      { line: 3, items: [
        ...[...Array(12).keys()].map(i => [`n${i}`, 'box', [40 + (i % 4) * 125, 60 + Math.floor(i / 4) * 105], [90 + (i % 4) * 160, 40 + Math.floor(i / 4) * 110], ['0.20', '1.10', '-0.60', '0.80', '-1.40', '0.30', '1.90'][i * 3 % 7], 'YELLOW', ['', i * 0.03], { w: [112, 146], h: 82, f: [28, 31] }]),
        ['b', 'bar', [780, 120], [180, 500], 'order', 'GREEN', 'likely', { v: 0.02, say: '2%', len: [380, 330], nameW: 120 }], ['l', 'box', [920, 270], [330, 650], 'loss: 3.9', 'RED', 'next', { f: [36, 38], w: 280 }], ['add', 'label', [920, 380], [330, 770], 'small pushes, many times', 'GREY', 'add', { f: [28, 30] }]],
        then: k => { [...Array(12).keys()].forEach(i => { k.glow('n' + i, ['push', i * 0.05], 'GREEN', 0.8); k.flip('n' + i, ['push', 0.1 + i * 0.05], ['0.21', '1.09', '-0.59', '0.81', '-1.41', '0.31', '1.89'][i * 3 % 7]); }); k.bar('b', 'five', 0.05, '5%'); k.flip('l', 'five', 'loss: 3.0'); k.bar('b', 'thirty', 0.3, '30%'); k.flip('l', 'thirty', 'loss: 1.2'); k.hot('l', 'thirty', 'GREEN'); } },
      { line: 4, items: [
        ['a', 'photo', [60, 60], [120, 60], 'web pages', 'BLUE', 'web'], ['b', 'book', [60, 250], [330, 60], 'books', 'GREEN', 'books'], ['c', 'code', [60, 440], [540, 60], 'code', 'TEAL', 'code'],
        ['mo', 'brain', [480, 250], [330, 370], 'the model', 'YELLOW', '', { size: [170, 170] }], ['n', 'label', [480, 60], [330, 535], 'trillions of words', 'YELLOW', 'trillions', { f: [36, 38] }],
        ['g', 'server', [900, 130], [160, 660], 'thousands of cards', 'PURPLE', 'thousands'], ['t', 'clock', [900, 370], [510, 660], 'weeks', 'ORANGE', 'weeks'], ['p', 'box', [480, 450], [330, 840], 'pretraining', 'BLUE', 'pretraining', { f: [38, 40] }]],
        links: [['a', 'mo', 'web', 'BLUE', { side: ['auto', 'down'], pa: 40 }], ['b', 'mo', 'books', 'GREEN', { side: ['auto', 'down'], pa: 40, only: 'wide' }], ['c', 'mo', 'code', 'TEAL', { side: ['auto', 'down'], pa: 40 }]],
        then: k => { k.hot('p', 'bill', 'BLUE'); } },
      { line: 5, items: [
        ['s1', 'box', [430, 40], [330, 0], ['The capital of Saudi Arabia is ...', 'The capital of\nSaudi Arabia is ...'], 'BLUE', 'capital'], ['a1', 'box', [430, 160], [330, 160], 'Riyadh', 'GREEN', 'know', { f: [36, 38] }],
        ['s2', 'box', [430, 320], [330, 360], ['for order in orders: total += ...', 'for order in orders:\n  total += ...'], 'TEAL', 'code'], ['a2', 'box', [430, 440], [330, 520], 'order.price', 'GREEN', 'rules', { f: [36, 38] }],
        ['f', 'label', [760, 160], [330, 235], 'a fact', 'YELLOW', 'facts', { f: [34, 36] }], ['r', 'label', [760, 440], [330, 595], 'some logic', 'YELLOW', 'logic', { f: [34, 36] }]],
        links: [['s1', 'a1', 'know', 'GREY', { side: 'down' }], ['s2', 'a2', 'rules', 'GREY', { side: 'down' }]] },
      { line: 6, items: [
        ...[['copy', 'RED', 'copies'], ['spam', 'RED', 'spam'], ['private', 'RED', 'private'], ['page', 'BLUE', 'raw'], ['book', 'GREEN', 'raw'], ['code', 'TEAL', 'raw'], ['exam', 'PURPLE', 'exam'], ['page', 'BLUE', 'raw']].map(([x, c], i) => [`f${i}`, 'file', [60 + (i % 4) * 200, 70 + Math.floor(i / 4) * 220], [80 + (i % 4) * 165, 60 + Math.floor(i / 4) * 220], x, c, ['raw', i * 0.08], { size: [100, 104] }]),
        ['mo', 'brain', [1050, 180], [330, 560], 'the model', 'YELLOW', '', { size: 150 }], ['x', 'box', [1050, 400], [330, 740], 'a fair test', 'PURPLE', 'proves', { f: [34, 36] }]],
        then: k => { k.hot('f0', 'copies', 'RED'); k.hot('f1', 'spam', 'RED'); k.hot('f2', 'private', 'RED'); k.dim(['f0', 'f1', 'f2'], ['private', 0.9], 0.12); k.hot('f6', 'exam', 'PURPLE'); k.dim('f6', ['exam', 1.4], 0.12); k.glow('mo', 'proves', 'YELLOW'); } },
      { line: 7, items: [
        ['q', 'box', [200, 190], [330, 0], ['How do I cancel\nmy order?', 'How do I cancel\nmy order?'], 'YELLOW', 'cancel'], ['mo', 'brain', [560, 190], [330, 200], 'base model', 'GREY', '', { size: 140 }],
        ...['How do I change my email?', 'How do I log out?', 'How do I get a refund?'].map((x, i) => [`a${i}`, 'box', [960, 70 + i * 120], [330, 430 + i * 120], x, 'RED', ['questions', i * 0.35], { w: [500, 560] }]), ['no', 'label', [960, 440], [330, 790], 'a list of questions, not an answer', 'GREY', 'lists', { f: [26, 29] }]],
        links: [['q', 'mo', 'cancel', 'GREY', { side: ['auto', 'down'] }], ['mo', 'a1', 'questions', 'RED', { only: 'wide' }], ['mo', 'a0', 'questions', 'RED', { side: 'down', only: 'phone' }]] },
      { line: 8, items: [
        ...[['How do I cancel?', 'Open the order, then ...'], ['Where is my food?', 'Two streets away ...'], ['Can I add a drink?', 'Yes, until it is cooked']].flatMap(([a, b], i) => [[`q${i}`, 'box', [190, 60 + i * 130], [330, i * 240], a, 'YELLOW', ['thousands', i * 0.3], { w: [390, 560] }], [`a${i}`, 'box', [720, 60 + i * 130], [330, 100 + i * 240], b, 'GREEN', ['helpful', i * 0.3], { w: [500, 560] }]]),
        ['pe', 'person', [1120, 170], [330, 730], 'by people', 'PURPLE', 'write'], ['ft', 'box', [450, 460], [330, 890], 'fine tuning', 'GREEN', 'fine', { f: [38, 40] }]],
        links: [0, 1, 2].map(i => [`q${i}`, `a${i}`, ['helpful', i * 0.3], 'GREY', { only: 'wide' }]), then: k => { k.hot(['a0', 'a1', 'a2'], 'behave', 'GREEN'); k.hot('ft', 'fine', 'GREEN'); } },
      { line: 9, items: [
        ['q', 'box', [480, 0], [330, 0], 'My order is late!', 'YELLOW', ''], ['v0', 'box', [180, 170], [330, 170], 'Orders can be late.', 'GREY', 'two', { w: [400, 560] }], ['v1', 'box', [780, 170], [330, 300], ['Sorry! It is 5 minutes away.', 'Sorry! It is 5 minutes away.'], 'GREEN', 'two', { w: [560, 560] }],
        ['pe', 'person', [780, 350], [330, 500], 'a person picks', 'PURPLE', 'person'], ['r', 'box', [300, 370], [330, 710], 'RLHF', 'PURPLE', 'rlhf', { f: [36, 38], w: 170 }], ['d', 'box', [500, 370], [530, 710], 'DPO', 'PURPLE', 'dpo', { f: [36, 38], w: 150 }]],
        links: [['pe', 'v1', 'better', 'PURPLE', { side: 'down' }]], then: k => { k.hot('v1', 'better', 'GREEN'); k.dim('v0', 'better', 0.35); } },
      { line: 10, items: [
        ['t', 'list', [120, 180], [120, 60], 'new questions', 'PURPLE', ''], ['mo', 'brain', [520, 180], [480, 60], 'the model', 'YELLOW', '', { size: 160 }], ['w', 'file', [900, 180], [330, 340], 'what it got wrong', 'RED', 'wrong'],
        ['lk', 'lock', [520, 400], [150, 600], 'frozen', 'TEAL', 'frozen'], ['c', 'chat', [900, 400], [500, 600], 'your chat changes nothing', 'BLUE', 'chat']],
        links: [['t', 'mo', '', 'PURPLE'], ['mo', 'w', 'wrong', 'RED', { side: ['auto', 'down'] }]], then: k => { k.hot('mo', 'frozen', 'TEAL'); } },
      { line: 11, items: [
        ...[...Array(35).keys()].map(i => [`g${i}`, 'box', [40 + (i % 7) * 62, 60 + Math.floor(i / 7) * 62], [100 + (i % 7) * 76, 30 + Math.floor(i / 7) * 70], '', 'BLUE', ['', i * 0.01], { w: [52, 64], h: [52, 58] }]), ['gl', 'label', [226, 385], [330, 380], 'a finished model', 'BLUE', '', { f: [30, 32] }],
        ['f', 'box', [820, 60], [330, 500], ['your facts: look them up', 'your facts: look them up'], 'YELLOW', 'facts', { w: [520, 560] }], ['s', 'box', [820, 180], [330, 610], ['your style: train a little', 'your style: train a little'], 'GREEN', 'style', { w: [520, 560] }],
        ...[0, 1, 2, 3].map(i => [`e${i}`, 'box', [720 + i * 66, 290], [230 + i * 66, 730], '', 'GREEN', ['small', i * 0.1], { w: 54, h: 54 }]), ['el', 'label', [820, 385], [330, 810], ['LoRA: about 1% extra', 'LoRA: about 1% extra'], 'GREEN', 'small', { f: [30, 32] }]],
        then: k => { k.dim([...Array(35).keys()].map(i => 'g' + i), 'alone', 0.35); k.hot([0, 1, 2, 3].map(i => 'e' + i), 'train', 'GREEN'); k.glow('el', 'lora', 'YELLOW'); } },
      { line: 12, items: [
        ['a', 'box', [200, 60], [330, 0], ['the whole internet', 'the whole internet'], 'BLUE', 'internet', { w: [420, 520], f: [34, 36] }], ['a2', 'box', [760, 60], [330, 110], 'it can write', 'BLUE', ['internet', 0.4], { w: [380, 420] }],
        ['b', 'box', [200, 210], [330, 290], 'good conversations', 'GREEN', 'conversations', { w: [420, 520], f: [34, 36] }], ['b2', 'box', [760, 210], [330, 400], 'it can answer', 'GREEN', ['conversations', 0.4], { w: [380, 420] }],
        ['c', 'box', [200, 360], [330, 580], 'what people prefer', 'PURPLE', 'answers', { w: [420, 520], f: [34, 36] }], ['c2', 'box', [760, 360], [330, 690], 'it answers well', 'PURPLE', ['prefer', 0.1], { w: [380, 420] }]],
        links: [['a', 'a2', ['internet', 0.3], 'GREY', { side: ['auto', 'down'] }], ['b', 'b2', ['conversations', 0.3], 'GREY', { side: ['auto', 'down'] }], ['c', 'c2', 'prefer', 'GREY', { side: ['auto', 'down'] }]], then: k => { k.hot(['a2', 'b2', 'c2'], 'remember', 'GREEN', 0.2); } }
    ]
  }),
  'what-is-llm': DEKit.lesson({
    poster: [1, 11],
    titles: [['What is', 'in there?', 'YELLOW'], ['It guesses', 'the next word', 'BLUE'], ['One word,', 'then one more', 'GREEN'], ['It read', 'a lot', 'TEAL'], ['Large.', 'Language. Model.', 'YELLOW'], ['Likely', 'is not true', 'RED'], ['What it', 'cannot know', 'ORANGE'], ['Give it', 'the facts', 'GREEN'], ['It has', 'no memory', 'PURPLE'], ['Where to', 'use it', 'TEAL'], ['One', 'sentence', 'GREEN']],
    notes: [
      [1, 'Words or tokens?', ['The model really works with tokens, which are words or parts of words. The shares on the board are an example, not from a real model.']],
      [2, 'Why it does not always say the same', ['It does not have to take the top word every time. A setting called temperature decides how often a less likely word gets a chance.']],
      [3, 'How much is a thousand lives', ['Large models read around fifteen trillion tokens. A person who reads eight hours a day for sixty years gets to a few billion words.']],
      [8, 'Apps with a memory', ['Some chat apps do remember you. The app saves notes and adds them to the text that is sent. The model itself is unchanged.']]
    ],
    scenes: [
      { line: 0, items: [
        ['q', 'box', [240, 60], [330, 0], ['What can I cook\nwith rice and eggs?', 'What can I cook\nwith rice and eggs?'], 'BLUE', 'cook'], ['m', 'brain', [600, 210], [330, 230], 'the chatbot', 'YELLOW', '', { size: 170 }], ['a', 'box', [980, 60], [330, 440], 'Try fried rice with ...', 'GREEN', 'answers'],
        ['p', 'person', [100, 360], [140, 640], 'a person?', 'GREY', ['person#2', -0.3]], ['s', 'server', [1100, 360], [520, 640], 'a search engine?', 'GREY', 'search'], ['o', 'box', [600, 470], [330, 830], 'one small thing, again and again', 'YELLOW', 'small', { w: [660, 660] }]],
        links: [['q', 'm', 'cook', 'BLUE', { side: ['auto', 'down'] }], ['m', 'a', 'answers', 'GREEN', { side: ['auto', 'down'] }]], then: k => { k.dim('p', ['person#2', 0.8], 0.25); k.dim('s', ['either', 0.2], 0.25); } },
      { line: 1, items: [
        ['t', 'box', [330, 60], [240, 0], 'Fried rice with', 'BLUE', 'fried', { f: [38, 40] }], ['n', 'box', [640, 60], [530, 0], '?', 'YELLOW', 'what', { f: [38, 40], w: [160, 140] }],
        ...[['eggs', 0.6, '60%', 'GREEN', 'eggs'], ['chicken', 0.2, '20%', 'BLUE', 'chicken'], ['shoes', 0.005, 'almost 0%', 'RED', 'shoes']].map(([x, v, say, c, on], i) => [`b${i}`, 'bar', [300, 210 + i * 100], [190, 200 + i * 130], x, c, on, { v, say, len: [560, 330], nameW: 190, f: [34, 34] }])],
        links: [], then: k => k.hot('n', 'comes', 'YELLOW') },
      { line: 2, items: [
        ['t', 'box', [220, 60], [330, 0], 'Fried rice with', 'BLUE', '', { f: [34, 38] }], ...['eggs', 'and', 'some', 'onion'].map((x, i) => [`w${i}`, 'box', [[470, 610, 760, 930][i], 60], [[150, 330, 500, 330][i], i < 3 ? 120 : 240], x, 'GREEN', ['adds', 0.3 + i * 1.7], { f: [34, 38] }]),
        ['m', 'brain', [560, 320], [330, 480], 'what comes after that?', 'YELLOW', '', { size: 160 }]],
        links: [['m', 't', 'adds', 'GREY', { side: ['left', 'left'], bend: [260, 130] }]], then: k => { [0, 1, 2, 3].forEach(i => { k.glow('m', ['adds', i * 1.7 - 0.2], 'YELLOW', 0.6); }); k.hot(['w0', 'w1', 'w2', 'w3'], 'typing', 'GREEN', 0.2); } },
      { line: 3, items: [
        ['a', 'photo', [60, 40], [100, 40], 'web pages', 'BLUE', 'reading'], ['b', 'book', [60, 220], [330, 40], 'books', 'GREEN', 'reading'], ['c', 'code', [60, 400], [560, 40], 'code', 'TEAL', 'reading'], ['l', 'label', [380, 440], [330, 420], ['more than a\nthousand lives of reading', 'more than a thousand\nlives of reading'], 'GREY', 'thousand', { f: [28, 30] }],
        ['m', 'frame', [850, 200], [330, 680], '', 'YELLOW', 'kept', { w: [520, 560], h: [330, 330] }], ...[...Array(15).keys()].map(i => [`n${i}`, 'label', [660 + (i % 5) * 95, 90 + Math.floor(i / 5) * 105], [120 + (i % 5) * 105, 580 + Math.floor(i / 5) * 100], ['0.2', '1.1', '-0.6', '0.8', '-1.4', '0.3', '1.9'][i * 3 % 7], 'YELLOW', ['patterns', i * 0.04], { f: [30, 32] }]), ['bn', 'label', [850, 410], [330, 890], 'billions of numbers = the model', 'YELLOW', 'billions', { f: [28, 30] }]],
        links: [['b', 'm', 'kept', 'GREY', { side: ['auto', 'down'], pa: 40, only: 'wide' }]], then: k => k.dim(['a', 'b', 'c'], 'pages', 0.35) },
      { line: 4, items: [
        ['a', 'box', [180, 80], [180, 60], 'Large', 'YELLOW', 'large', { f: [42, 42], w: 280 }], ['a2', 'label', [720, 80], [330, 150], 'billions of numbers', 'GREY', 'numbers', { f: [32, 34] }],
        ['b', 'box', [180, 230], [180, 320], 'Language', 'BLUE', 'language', { f: [42, 42], w: 280 }], ['b2', 'label', [720, 230], [330, 410], 'text in, text out', 'GREY', 'in', { f: [32, 34] }],
        ['c', 'box', [180, 380], [180, 580], 'Model', 'GREEN', 'model', { f: [42, 42], w: 280 }], ['c2', 'label', [720, 380], [330, 690], ['a picture of how people write,\nnot the truth', 'a picture of how people\nwrite, not the truth'], 'GREY', 'picture', { f: [32, 34] }]] },
      { line: 5, items: [
        ['q', 'box', [260, 60], [330, 0], ['When does Cafe Zumra open?', 'When does Cafe Zumra open?'], 'BLUE', 'ask', { w: [500, 560] }], ['no', 'cross', [160, 300], [150, 210], 'does not exist', 'RED', 'exist'], ['m', 'brain', [600, 300], [480, 210], 'the model', 'YELLOW', 'tell'],
        ['a', 'box', [960, 60], [330, 440], 'Every day, 7 to 11', 'GREEN', 'hours', { w: [420, 480] }], ['l', 'label', [960, 220], [330, 560], 'sounds likely', 'GREEN', 'sounds', { f: [32, 34] }], ['n', 'label', [960, 290], [330, 620], 'is not true', 'RED', 'true', { f: [32, 34] }], ['h', 'box', [960, 410], [330, 760], 'hallucination', 'RED', 'hallucination', { f: [38, 40] }]],
        links: [['m', 'a', 'hours', 'GREY', { side: ['auto', 'down'] }]], then: k => k.hot('a', 'true', 'RED') },
      { line: 6, items: [
        ['r', 'frame', [300, 200], [330, 120], 'what it read', 'BLUE', '', { w: [560, 640], h: [300, 330] }], ...['books', 'pages', 'code'].map((x, i) => [`f${i}`, 'file', [130 + i * 170, 200], [130 + i * 200, 110], x, 'BLUE', ['', 0.2 + i * 0.1]]),
        ['d', 'label', [300, 420], [330, 330], 'stopped reading here', 'ORANGE', 'day', { f: [30, 32] }], ['n', 'photo', [840, 100], [150, 540], 'yesterday\'s news', 'ORANGE', 'news'], ['o', 'db', [840, 340], [510, 540], 'your orders', 'RED', 'orders']],
        then: k => { k.dim('n', ['news', 1], 0.35); k.dim('o', ['showed', 0.8], 0.35); } },
      { line: 7, items: [
        ['f', 'db', [120, 80], [140, 60], 'today\'s orders', 'GREEN', 'facts'], ['q', 'box', [120, 330], [140, 340], 'question', 'BLUE', 'question', { f: [32, 32] }], ['m', 'brain', [600, 200], [500, 200], 'writes the answer', 'YELLOW', '', { size: 160 }],
        ['t', 'code', [600, 440], [500, 500], 'a tool: search, SQL', 'PURPLE', 'tool'], ['a', 'box', [1020, 200], [330, 760], ['412 orders today', '412 orders today'], 'GREEN', 'writing', { f: [34, 38] }]],
        links: [['f', 'm', 'facts', 'GREEN'], ['q', 'm', 'question', 'BLUE'], ['m', 't', 'tool', 'PURPLE', { side: 'down' }], ['m', 'a', 'writing', 'GREEN', { only: 'wide' }]], then: k => { k.glow('f', 'come', 'GREEN', 1.6); } },
      { line: 8, items: [
        ['w', 'frame', [330, 195], [330, 315], 'context window', 'PURPLE', 'context', { w: [620, 640], h: [550, 730] }], ...['Hi, I am Omar.', 'Hello Omar!', 'Is my order late?', 'It is 5 minutes away.', 'And what is my name?'].map((x, i) => [`c${i}`, 'box', [330, 30 + i * 92], [330, 70 + i * 122], x, i % 2 ? 'GREEN' : 'BLUE', ['', i * 0.25], { w: [540, 560], h: [74, 92] }]), ['m', 'brain', [930, 210], [330, 830], 'reads all of it again', 'YELLOW', 'reads', { size: 150 }]],
        links: [['w', 'm', 'sent', 'YELLOW', { side: ['auto', 'down'], pa: 0 }]], then: k => { k.glow(['c0', 'c1', 'c2', 'c3', 'c4'], 'everything', 'YELLOW', 2); } },
      { line: 9, items: [
        ['y', 'tick', [180, 30], [180, 20], '', 'GREEN', 'use', { size: 80 }], ...['summarize', 'translate', 'sort messages', 'draft code'].map((x, i) => [`y${i}`, 'box', [180, 120 + i * 95], [180, 120 + i * 110], x, 'GREEN', ['summarize', 'translate', 'sort', 'draft'][i], { w: [330, 300], f: [32, 32] }]),
        ['n', 'cross', [800, 30], [510, 20], '', 'RED', "don't", { size: 80 }], ['n0', 'box', [800, 120], [510, 120], 'add up sales', 'RED', 'digit', { w: [330, 290], f: [32, 32] }], ['s', 'db', [800, 350], [510, 380], 'SQL does that', 'TEAL', 'sql']], links: [['n0', 's', 'sql', 'TEAL', { side: 'down' }]] },
      { line: 10, items: [
        ['t', 'book', [140, 180], [330, 40], 'a lot of text', 'BLUE', 'lot'], ['m', 'brain', [520, 180], [330, 290], 'a machine', 'YELLOW', '', { size: 160 }], ['g', 'box', [960, 180], [330, 520], 'guesses what comes next', 'GREEN', 'guess', { w: [480, 520] }], ['c', 'person', [520, 410], [330, 700], 'you check the facts', 'RED', 'facts']],
        links: [['t', 'm', 'lot', 'BLUE', { side: ['auto', 'down'] }], ['m', 'g', 'guess', 'GREEN', { side: ['auto', 'down'] }]], then: k => k.hot('c', 'job', 'RED') }
    ]
  }),
  'local-llm': DEKit.lesson({
    poster: [3, 11],
    titles: [['Nothing leaves', 'the building', 'RED'], ['One file,', 'one program', 'BLUE'], ['Does', 'it fit?', 'YELLOW'], ['Round', 'the numbers', 'GREEN'], ['Which', 'memory?', 'PURPLE'], ['One', 'line', 'GREEN'], ['It is also', 'an API', 'BLUE'], ['A real', 'job for it', 'TEAL'], ['The first', 'surprise', 'RED'], ['The second', 'surprise', 'ORANGE'], ['When is it', 'worth it?', 'YELLOW'], ['Three', 'questions', 'GREEN']],
    notes: [
      [2, 'The rule of thumb', ['Memory for the model is the number of parameters times the bytes for each one. Add room for the context and for the program itself.', 'Most models are published with two bytes per number (16-bit).']],
      [3, 'Real sizes', ['Llama 3.1 with 8 billion parameters is a 4.9 GB download in Ollama, at a 4-bit setting called Q4_K_M. The version with 70 billion is 43 GB.', 'Fewer bits save more memory and cost more quality. Four bits is the usual middle.']],
      [4, 'Why memory decides the speed', ['For every new token the machine reads the whole model from memory once. So a rough limit is the memory speed divided by the size of the model.']],
      [5, 'Commands you will use', ['ollama run llama3.1 starts a chat, ollama pull only downloads, ollama ls lists what you have, ollama ps shows whether the model runs on the graphics card.']],
      [6, 'The address', ['Ollama listens on http://localhost:11434, and its OpenAI-compatible routes start with /v1. The API key can be any text. It covers the common routes, not all of them.']],
      [8, 'The limit in Ollama', ['With less than 24 GB of graphics memory, the default context is 4k tokens (Ollama docs, December 2026). You can raise it with the num_ctx setting, and it costs memory.']]
    ],
    scenes: [
      { line: 0, items: [
        ['b', 'frame', [330, 210], [330, 270], 'our building', 'YELLOW', '', { w: [640, 640], h: [420, 560] }], ['c', 'chat', [120, 170], [160, 190], 'complaints', 'BLUE', 'complaints', { f: [26, 29] }], ['p', 'phone', [340, 170], [480, 190], 'names, numbers', 'RED', 'names', { f: [26, 29] }], ['l', 'server', [540, 170], [330, 420], 'a laptop', 'GREEN', 'laptop'],
        ['w', 'brain', [960, 170], [330, 730], 'AI in the cloud', 'GREY', 'ai'], ['x', 'cross', [760, 170], [560, 640], '', 'RED', 'nothing', { size: 90 }]], then: k => { k.dim('w', 'nothing', 0.35); k.hot('l', 'yes', 'GREEN'); } },
      { line: 1, items: [
        ['f', 'file', [180, 180], [160, 100], 'the model: one file', 'YELLOW', 'file', { size: 150 }], ['n', 'label', [180, 380], [330, 290], '0.2  -1.1  0.7  ...', 'GREY', 'numbers', { f: [32, 34] }], ['p', 'code', [620, 180], [500, 100], 'the program', 'BLUE', 'program', { size: 150 }],
        ['o', 'box', [1000, 120], [330, 450], 'Ollama', 'BLUE', 'ollama', { f: [38, 40], w: 280 }], ['s', 'box', [1000, 250], [330, 580], 'LM Studio', 'BLUE', 'studio', { f: [38, 40], w: 280 }]], links: [['f', 'p', 'program', 'GREY']] },
      { line: 2, items: [
        ['a', 'box', [180, 60], [330, 0], '8 billion numbers', 'YELLOW', 'billion', { f: [34, 38], w: [380, 460] }], ['x', 'label', [180, 150], [330, 100], 'x 2 bytes each', 'GREY', 'bytes', { f: [34, 36] }], ['s', 'box', [180, 250], [330, 210], '= 16 GB', 'RED', 'sixteen', { f: [44, 46], w: [380, 460] }],
        ['mf', 'frame', [840, 180], [330, 590], 'a laptop: 16 GB of memory', 'BLUE', 'memory', { w: [560, 620], h: [330, 380] }], ['m', 'box', [840, 200], [330, 620], ['the model wants all of it', 'the model wants all of it'], 'RED', ['memory', 0.5], { w: [500, 560], h: [200, 230] }]] },
      { line: 3, items: [
        ['a', 'box', [180, 60], [330, 0], '0.73519287', 'YELLOW', 'round', { f: [40, 42], w: 340 }], ['al', 'label', [280, 175], [440, 130], '2 bytes', 'GREY', 'bytes', { f: [30, 32] }], ['b', 'box', [180, 290], [330, 260], '0.7', 'GREEN', 'more', { f: [40, 42], w: 340 }], ['bl', 'label', [180, 370], [330, 340], 'about 0.6 bytes', 'GREEN', 'half', { f: [30, 32] }],
        ['b0', 'bar', [600, 100], [170, 500], 'before', 'RED', '', { v: 1, say: '16 GB', len: [400, 300], nameW: 130 }], ['b1', 'bar', [600, 220], [170, 620], 'after', 'GREEN', 'five', { v: 0.31, say: '5 GB', len: [400, 300], nameW: 130 }], ['q', 'box', [800, 380], [330, 780], 'quantization', 'TEAL', 'quantization', { f: [38, 40] }]],
        links: [['a', 'b', 'more', 'GREEN', { side: 'down', pa: 40 }]] },
      { line: 4, items: [
        ['g', 'frame', [260, 110], [330, 60], 'graphics card', 'GREEN', 'graphics', { w: [520, 620], h: [230, 250] }], ['r', 'frame', [260, 390], [330, 390], 'normal memory', 'ORANGE', 'normal', { w: [520, 620], h: [230, 250] }], ['m', 'box', [260, 130], [330, 80], 'the model', 'YELLOW', 'fits', { w: [380, 420], h: [110, 110] }],
        ['f', 'bolt', [700, 110], [160, 680], 'fast', 'GREEN', 'quickly'], ['p', 'box', [260, 410], [330, 410], 'the rest of it', 'YELLOW', 'part', { w: [380, 420], h: [110, 110] }], ['s', 'clock', [700, 390], [340, 680], 'slow', 'RED', 'slow'], ['a', 'box', [1010, 250], [540, 700], ['Mac: one memory\nfor both', 'Mac: one\nmemory'], 'BLUE', 'mac']] },
      { line: 5, max: 1.1, items: [
        ['t', 'frame', [420, 180], [330, 220], 'terminal', 'GREY', '', { w: [780, 660], h: [330, 460] }], ['c', 'label', [70, 130], [40, 130], '> ollama run llama3.1', 'GREEN', 'line', { al: 'left', f: [36, 38] }], ['d', 'label', [70, 210], [40, 230], 'downloading 4.9 GB ...', 'GREY', 'downloads', { al: 'left', f: [32, 34] }], ['h', 'label', [70, 290], [40, 330], ['>>> Hello! How can I help?', '>>> Hello!'], 'YELLOW', 'answers', { al: 'left', f: [32, 34] }],
        ['n', 'cross', [1020, 170], [330, 610], 'no network', 'RED', 'pull', { size: 130 }]], then: k => k.flip('d', ['once', 0.6], 'saved on this machine') },
      { line: 6, items: [
        ['c', 'code', [130, 180], [330, 40], 'your code', 'BLUE', '', { size: 130 }], ['l', 'server', [900, 80], [160, 660], 'Ollama, here', 'GREEN', 'listens', { size: 120 }], ['o', 'brain', [900, 350], [520, 660], 'OpenAI, cloud', 'GREY', 'openai', { size: 120 }], ['r', 'box', [500, 10], [330, 260], 'localhost:11434', 'GREEN', 'localhost', { f: [32, 36] }], ['s', 'box', [500, 350], [330, 400], 'the same requests', 'YELLOW', 'requests', { f: [30, 34] }]],
        links: [['c', 'l', 'address#2', 'GREEN', { side: ['auto', 'left'], bend: [0, 120], only: 'wide' }]], then: k => { k.glow('r', 'address#2', 'GREEN', 2); k.hot('l', 'address#2', 'GREEN'); k.dim('o', 'address#2', 0.35); } },
      { line: 7, items: [
        ...['cold pizza', 'courier was rude', 'paid twice'].map((x, i) => [`c${i}`, 'box', [170, 60 + i * 120], [170, i * 120], x, 'BLUE', ['complaints', i * 0.2], { w: [330, 330], f: [30, 29] }]), ['m', 'brain', [560, 180], [510, 120], 'local model', 'YELLOW', 'model', { size: 140 }],
        ['t', 'table', [980, 180], [330, 590], 'complaints_by_topic', 'GREEN', 'food', { cols: [[['complaint', 190, 'BLUE'], ['topic', 180, 'GREEN']], [['complaint', 260, 'BLUE'], ['topic', 220, 'GREEN']]], rows: [['1', 'food'], ['2', 'courier'], ['3', 'payment']], gap: 0.7 }], ['l', 'lock', [560, 420], [330, 830], 'stays in the building', 'GREEN', 'left']],
        links: [['c0', 'm', 'reads', 'BLUE'], ['c1', 'm', 'reads', 'BLUE'], ['c2', 'm', 'reads', 'BLUE'], ['m', 't1.0', 'food', 'GREEN', { only: 'wide' }]] },
      { line: 8, items: [
        ['w', 'frame', [330, 262], [330, 400], 'context: what fits at once', 'PURPLE', 'context', { w: [620, 640], h: [356, 480] }], ...['page 1', 'page 2', 'page 3', 'page 4', 'page 5'].map((x, i) => [`p${i}`, 'box', [330, i < 2 ? -100 + i * 80 : 180 + (i - 2) * 88], [330, i < 2 ? -60 + i * 100 : 280 + (i - 2) * 115], x, 'BLUE', ['long', i * 0.15], { w: [500, 540], h: [68, 88] }]), ['g', 'label', [960, -40], [330, 690], 'gone, and no warning', 'RED', 'cut', { f: [32, 34] }], ['m', 'box', [960, 270], [330, 790], 'a bigger limit\nneeds more memory', 'YELLOW', 'memory']],
        then: k => { k.hot(['p0', 'p1'], 'beginning', 'RED'); k.dim(['p0', 'p1'], ['cut', 0.6], 0.3); } },
      { line: 9, items: [
        ['s', 'label', [250, 0], [330, -20], 'a small local model', 'GREEN', 'small', { f: [34, 36] }], ...['sorting', 'short answers', 'summaries'].map((x, i) => [`s${i}`, 'box', [250, 90 + i * 95], [330, 60 + i * 95], x, 'GREEN', ['sorting', 'short', 'summaries'][i], { w: [380, 420] }]),
        ['b', 'label', [860, 0], [330, 390], 'a big one in the cloud', 'BLUE', 'big', { f: [34, 36] }], ['b0', 'box', [860, 90], [330, 470], 'hard questions', 'BLUE', 'hard', { w: [380, 420] }], ['t', 'list', [860, 310], [330, 640], '50 of your own examples', 'YELLOW', 'fifty']], then: k => k.hot('t', 'test', 'YELLOW') },
      { line: 10, items: [
        ['l', 'lock', [130, 80], [100, 60], 'data stays', 'GREEN', 'data', { f: [27, 25] }], ['n', 'cross', [430, 80], [300, 60], 'no internet', 'GREEN', 'internet', { f: [27, 25] }], ['j', 'list', [730, 80], [550, 60], 'many small jobs', 'GREEN', 'lot', { f: [27, 25] }], ['y', 'box', [430, 260], [330, 260], 'run it yourself', 'GREEN', ['jobs', 0.3], { w: [420, 480], f: [36, 38] }],
        ['q', 'chat', [1050, 80], [330, 460], 'now and then', 'BLUE', 'then'], ['m', 'box', [1050, 260], [330, 660], 'pay per question', 'BLUE', 'paying', { f: [32, 36] }]], links: [['l', 'y', ['jobs', 0.3], 'GREEN', { side: 'down' }], ['n', 'y', ['jobs', 0.3], 'GREEN', { side: 'down' }], ['j', 'y', ['jobs', 0.3], 'GREEN', { side: 'down' }], ['q', 'm', 'paying', 'BLUE', { side: 'down' }]] },
      { line: 11, items: [
        ...[['1  Does it fit?', 'fit'], ['2  Is it fast enough?', 'fast'], ['3  Is it good enough?', 'good']].flatMap(([x, on], i) => [[`q${i}`, 'box', [300, 50 + i * 130], [270, i * 170], x, 'YELLOW', on, { w: [560, 500], f: [36, 36] }], [`t${i}`, 'tick', [680, 50 + i * 130], [600, i * 170], '', 'GREEN', ['three', i * 0.3], { size: 90 }]]), ['l', 'lock', [980, 180], [330, 600], 'the data stays home', 'GREEN', 'stay', { size: 150 }]] }
    ]
  })
});
