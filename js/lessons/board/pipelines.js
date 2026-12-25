/* Module 03 storyboards. Each lesson is one board: the same things move from place to place while the voice explains them.
   js/app/board.js plays them; the format is in docs/build-spec.md, section 2b. */
DE_BOARDS({
  // ETL and ELT: the same three steps, and what happens when the cleaning moves behind the loading.
  'etl-elt': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0]],
    notes: [
      [1, 'What ran in the middle', ['A separate server with a tool such as Informatica or SSIS. Only the finished rows reached the warehouse.']],
      [3, 'Who does the copying', ['Tools like Fivetran and Airbyte copy each source into a raw schema without business logic. dbt is a common choice for the SQL after it.']],
      [4, 'Loading only what is new', ['Copy rows changed since the last run, start an hour early to catch late ones, and keep one row for each order number. Deleted rows need change data capture.']],
      [7, 'Masking counts too', ['You can also store a keyed code instead of the real value, so rows still join without showing it.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 8, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['Bring the','data together',YELLOW],['ETL: clean it','on the way',ORANGE],['What was','thrown away',RED],['ELT: clean it','later',TEAL],['One more','piece of SQL',GREEN],['Fix it and','run it again',BLUE],['Why not','always?',PURPLE],['When to','clean first',RED],['Load it raw,','then transform',GREEN]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py);icon('or','phone',...A(0,40,150,-240),'orders',BLUE);icon('co','file',...A(0,290,510,-240),'contracts',ORANGE);icon('md','server',...A(430,165,330,120),'server',GREY,{w:P(130,130)});icon('wh','db',...A(880,165,330,520),'warehouse',TEAL,{w:P(150,140)});
box('mo',...A(330,350,90,-60),P(330,480),P(80,92),'motorbikes faster?',YELLOW,{f:P(28,34)});if(WIDE)s.I.mo.y=s.I.mo.from.y=s.I.mo.end.y=20;
fit(0,['or','co','wh','mo'],{max:1.15,pad:P(20,20)});show('mo',w(0,'motorbikes')-.3);show('or',w(0,'orders')-.2);show('co',w(0,'contracts')-.2);show('wh',w(0,'together')-.4);
// ETL
hide('mo',T(1)-.3);show('md',w(1,'clean')-.4);['or','co'].forEach((x,i)=>link(x,'md',{side:P('auto','down'),on:w(1,'take')-.1+i*.1,col:[BLUE,ORANGE][i],arrow:1,gap:12,dots:[[w(1,'take')+.4+i*.1,[BLUE,ORANGE][i]]],off:T(3)-.3}));link('md','wh',{side:P('auto','down'),on:w(1,'load')-.2,col:GREEN,arrow:1,gap:12,dots:[[w(1,'load')+.3,GREEN]],off:T(3)-.3});glow('md',w(1,'server')-.1,1.2);
const st=['Extract','Transform','Load'],sx=i=>A([170,430+0,640][i],0,0,0)[0];st.forEach((n,i)=>label('e'+i,...A([190,430,660][i],[330,330,330][i],[60,110,60][i],[-60,120,330][i]),n,[BLUE,ORANGE,GREEN][i],{f:P(30,30)}));if(!WIDE)[[110,-40],[120,60],[190,330]].forEach(([x,y],i)=>{const o=s.I['e'+i];o.x=o.from.x=o.end.x=x;o.y=o.from.y=o.end.y=y});['extract','transform','load'].forEach((n,i)=>show('e'+i,w(1,n,n=='load'?1:0)-.1,{up:0}));fit(T(1)-.2,['or','co','md','wh','e1'],{max:1.15});
// the vehicle type is dropped in the middle
box('vt',...A(300,300,320,-20),P(260,300),P(72,84),'vehicle type',RED,{f:P(28,32),z:5});hide(['e0','e1','e2'],T(2)-.3);const v0=A(70,254,360,-150);s.I.vt.x=s.I.vt.from.x=s.I.vt.end.x=v0[0];s.I.vt.y=s.I.vt.from.y=s.I.vt.end.y=v0[1]+P(0,0);show('vt',w(2,'vehicle')-.3);move('vt',w(2,'type')+.1,1,WIDE?{x:300,y:290}:{x:180,y:215});move('vt',w(2,'thrown')-.1,.9,{...(WIDE?{y:420}:{x:420,y:330}),a:.0});glow('md',w(2,'away')-.1,1.4,RED);glow(['or','co'],w(2,'pull')-.1,2,RED);
// ELT: the middle goes, a raw copy lands in the warehouse
const T3=T(3);frame('w2',...A(560,-30,20,60),P(560,640),P(400,560),'warehouse',TEAL,{f:P(30,33)});hide('md',T3+.1);hide('wh',T3+.2);const raw=[['orders',BLUE],['contracts',ORANGE],['vehicle type',ORANGE]];raw.forEach(([n,c],i)=>box('ra'+i,...A(585,50+i*96,44,150+i*104),P(236,280),P(78,88),n,c,{f:P(27,31)}));box('cl',...A(880,96,370,204),P(216,270),P(100,110),'clean',GREEN,{f:P(32,36)});
label('rl',...A(703,346,184,490),'raw',GREY,{f:P(27,30)});label('ll',...A(988,226,505,346),'with SQL',GREEN,{f:P(27,30)});fit(T3-.1,['or','co','w2'],{max:1.15});show('w2',T3+.4,{up:0});
[['or','ra0'],['co','ra1'],['co','ra2']].forEach(([a,b],i)=>link(a,b,{side:P('auto','down'),on:w(3,'load')-.3+i*.12,col:raw[i][1],arrow:1,gap:8,pb:0,off:T(5)-.3}));show(['ra0','ra1','ra2'],w(3,'exactly')-.4,{gap:.15});show('rl',w(3,'exactly'),{up:0});range(3).forEach(i=>link('ra'+i,'cl',{on:w(3,'later')-.4+i*.08,col:GREEN,gap:5}));show(['cl','ll'],w(3,'later')-.2,{up:0});
// the new question
const T4=T(4);hot('ra2',w(4,'vehicle')-.1,YELLOW);box('an',...A(880,270,370,390),P(216,270),P(70,84),'24 min',YELLOW,{f:P(32,34)});flip('cl',w(4,'one')-.1,'+ 1 SQL');glow('cl',w(4,'sql')-.4,1.2);label('b1',...A(988,266,505,406),'motorbike 24',GREEN,{f:P(26,29)});label('b2',...A(988,310,505,456),'car 31 min',ORANGE,{f:P(26,29)});s.I.an.a=0;show('b1',w(4,'motorbikes')-.1,{up:0});show('b2',w(4,'cars')-.1,{up:0});cool('ra2',T(5)-.4);
// fix and rerun
hide(['b1','b2'],T(5)-.3);flip('cl',T(5)-.2,'clean');flip('cl',w(5,'wrong')-.1,'wrong');glow('cl',w(5,'wrong')-.1,1.6,RED);range(3).forEach(i=>link('ra'+i,'cl',{on:0,d:.01,col:GREEN,gap:5,dots:[[w(5,'run')-.1+i*.1,GREEN]]}));flip('cl',w(5,'again'),'right');glow(['ra0','ra1','ra2'],w(5,'raw')-.2,1.6);
// then and now
const c=s.cases('y',...spot(1,0,0,0,0),[[w(6,'storage')-.2,'before','storage expensive',RED],[w(6,'busy')-.8,'before','one busy machine',RED],[w(6,'cloud')-.2,'the cloud','storage is cheap',GREEN,w(6,'cheap')-.3],[w(6,'rent')-.3,'the cloud','rent the power',GREEN]],{v:P(108,136)});fit(T(6)-.3,c,{d:1.6,max:1.1});
// some things never land
const D=(x,y,px,py)=>spot(2,x,y,px,py);[['card number',PURPLE],['national ID',ORANGE],['amount',GREEN]].forEach(([n,co],i)=>box('k'+i,...D(0,i*120,0,i*125-130),P(280,300),P(90,96),n,co,{f:P(30,32)}));frame('ga',...D(360,-60,0,300),P(320,640),P(410,164),'remove or hide',RED,{f:P(28,32)});icon('w3','db',...D(900,165,330,610),'warehouse',TEAL,{w:P(150,140)});fit(T(7)-.3,['k0','k2','ga','w3'],{d:1.6,max:1.15});show(['k2','w3'],T(7)+.1);show('k0',w(7,'card')-.2);show('k1',w(7,'national')-.2);show('ga',w(7,'remove')-.2,{up:0});
if(WIDE){range(3).forEach(i=>move('k'+i,w(7,'remove')+.1+i*.1,1,{x:D(380,0,0,0)[0]}))}else range(3).forEach(i=>move('k'+i,w(7,'remove')+.1+i*.1,1,{x:D(0,0,14+i*208,0)[0],y:D(0,0,0,352)[1],w:196}));if(!WIDE)range(3).forEach(i=>{s.I['k'+i].f=27});flip('k0',w(7,'hide'),'* * *');flip('k1',w(7,'hide')+.1,'* * *');link('ga','w3',{side:P('auto','down'),on:w(7,'way')-.4,col:GREEN,arrow:1,gap:10});
const z=s.cases('z',...spot(3,0,0,0,0),[[w(8,'load')-.1,'most data',P('ELT: load it raw first','ELT: load first'),TEAL,w(8,'raw')-.1],[w(8,'keep')-.2,P('data you may not keep','may not keep it'),P('ETL: clean it first','ETL: clean first'),RED,w(8,'keep')+.5]]);fit(T(8)-.3,z,{d:1.6,max:1.15});
      } };
    }
  },

  // Reading an API: payments come through a door a hundred at a time, and a small note remembers where you stopped.
  'api-ingestion': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [0, 'What comes back', ['Most APIs answer in JSON, one page at a time.']],
      [2, 'Which time to use', ['Use the time a payment was last updated, not the time it was made, or you miss changes to old payments.']],
      [3, 'Two kinds of paging', ['The bookmark is called a cursor or next token. Counting pages is offset paging.']],
      [4, 'Waiting politely', ['If the answer has a Retry-After header, wait that long. Otherwise double the wait each time and add a little randomness. Errors that start with 5 can be tried again too.']],
      [6, 'Keep the key out of the code', ['The API key belongs in a secrets manager, never in the code or in Git.']],
      [7, 'Test it', ['Stop the job halfway and run it again. If the totals match, it is ready.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(2, 0) + 8, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['A door,','not a database',YELLOW],['Ask for','everything?',RED],['Remember where','you stopped',TEAL],['Follow the','bookmark',BLUE],['When the door','says no',RED],['Some payments','are late',ORANGE],['Save it','as it came',PURPLE],['Save first,','then move the note',GREEN]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py);icon('me','server',...A(0,170,330,500),'your job',TEAL,{w:P(130,120)});box('ap',...A(470,60,225,170),P(170,210),P(220,170),'API',YELLOW,{f:P(44,46)});icon('db','lock',...A(1080,170,330,-140),'their database',GREY,{w:P(130,120)});
fit(0,['me','ap','db'],{max:1.15,pad:20});show('me',.2);show('db',w(0,'database')-.3);hot('db',w(0,'database'),RED);cool('db',w(0,'get')-.2);show('ap',w(0,'api')-.2,{up:0});const go=(t,back,off,n)=>link('me','ap',{side:P('auto','down'),on:t-.3,col:TEAL,gap:12,dots:[[t,YELLOW]],off});link('me','ap',{side:P('auto','down'),on:w(0,'ask')-.4,col:GREY,gap:12,dots:[[w(0,'ask')-.1,YELLOW,0,.8],[w(0,'get',1)-.1,GREEN,1,1]],off:T(4)-.4});
label('hu',...A(270,96,150,340),'100 back',GREEN,{f:P(28,30)});show('hu',w(0,'hundred')-.2,{up:0});
// forty thousand calls
const T1=T(1);hide('hu',T1-.2);box('cn',...A(-120,320,30,650),P(560,600),P(90,100),'day 1: a few calls',GREY,{f:P(32,36),hc:RED});fit(T1-.2,['me','ap','db','cn'],{max:1.1});show('cn',w(1,'first')-.3);flip('cn',w(1,'four')-.1,'4,000,000 payments');flip('cn',w(1,'forty')-.1,'40,000 calls an hour');hot('cn',w(1,'forty'),RED);link('me','ap',{side:P('auto','down'),on:w(1,'forty')-.2,d:.3,col:RED,gap:12,flow:[{on:w(1,'forty')-.1,off:w(1,'blocks')-.5,col:RED,n:8,v:.8}],off:T(2)-.4});hot('ap',w(1,'blocks')-.1,RED);flip('ap',w(1,'blocks')-.1,'NO');
// the note
const T2=T(2);cool(['ap','cn'],T2-.3);flip('ap',T2-.3,'API');box('nt',...A(-120,-60,20,700),P(330,300),P(84,96),'note: 13:00',YELLOW,{f:P(32,36)});move('cn',T2-.3,.4,{a:0});box('c5',...A(300,330,360,700),P(330,290),P(84,96),'5 calls',GREEN,{f:P(34,38)});fit(T2-.1,['me','ap','db','nt','c5'],{max:1.1});show('nt',w(2,'note')-.2);flip('nt',w(2,'two')-.2,'note: 14:00');glow('nt',w(2,'two')-.1,1.4);link('me','ap',{side:P('auto','down'),on:w(2,'ask')-.3,col:TEAL,gap:12,dots:[[w(2,'ask')-.1,YELLOW,0,.8],[w(2,'after')-.1,GREEN,1,.8]],off:T(3)-.3});show('c5',w(2,'five')-.2);hot('c5',w(2,'five'));
// pages with a bookmark
const B=(x,y,px,py)=>spot(1,x,y,px,py),pg=[['1 - 100','next: a7'],['101 - 200','next: k2'],['201 - 260','no next']];pg.forEach(([a,b],i)=>{frame('g'+i,...B(i*390,60,40,i*250-90),P(300,590),P(230,200),'answer '+(i+1),BLUE,{f:P(27,30)});box('ga'+i,...B(i*390+20,120,60,i*250-20),P(260,270),P(66,90),a,TEAL,{f:P(28,31)});box('gb'+i,...B(i*390+20,200,346,i*250-20),P(260,266),P(66,90),b,i<2?YELLOW:GREEN,{f:P(28,31)})});
fit(T(3)-.3,['g0','g2'],{d:1.6,max:1.1,pad:P(10,10)});range(3).forEach(i=>{const k=i?w(3,'follow')-.2+(i-1)*1.1:w(3,'page')-.2;show(['g'+i,'ga'+i],k,{up:0});show('gb'+i,i?k+.3:w(3,'bookmark')-.2);if(i)link('gb'+(i-1),'g'+i,{side:P('auto','down'),on:k-.4,col:YELLOW,arrow:1,gap:4,d:.5})});hot('gb2',w(3,'isnt')-.2,GREEN);box('nw',...B(0,-60,40,-240),P(300,590),P(80,90),'new payment',RED,{f:P(30,32)});fit(w(3,'dont')-.3,['g0','g2','nw'],{max:1.1});show('nw',w(3,'new')-.2);flip('ga0',w(3,'moves')-.1,'0 - 99');flip('ga1',w(3,'moves')+.1,'100 - 199');flip('ga2',w(3,'moves')+.3,'200 - 260');hot(['ga0','ga1','ga2'],w(3,'moves'),RED);
// 429 and 401
const C=(x,y,px,py)=>spot(2,x,y,px,py);box('r4',...C(0,0,0,0),P(220,220),P(100,110),'429',YELLOW,{f:P(40,42)});[['wait 1 s',90],['wait 2 s',150],['wait 4 s',260]].forEach(([n,W],i)=>box('wa'+i,...C([260,440,650][i],0,250,[0,125,250][i]),P([170,200,250][i],[200,280,390][i]),P(100,110),n,ORANGE,{f:P(28,31)}));icon('ok','tick',...C(980,50,560,180),'',GREEN,{w:P(110,100)});if(!WIDE){const o=s.I.ok,z=C(0,0,100,305);o.x=o.from.x=o.end.x=z[0];o.y=o.from.y=o.end.y=z[1]}box('r1',...C(0,220,0,460),P(220,220),P(100,110),'401',RED,{f:P(40,42)});box('kw',...C(260,220,250,460),P(410,390),P(100,110),'wrong key: stop',RED,{f:P(32,31)});
fit(T(4)-.3,['r4','wa2','ok','r1','kw'],{d:1.6,max:1.15});show('r4',w(4,'four')-.2);show('wa0',w(4,'wait')-.2);show('wa1',w(4,'again')-.2);show('wa2',w(4,'longer')-.5);show('ok',w(4,'longer')+.4,{up:0});show('r1',w(4,'four',1)-.2);show('kw',w(4,'key')-.2);hot('kw',w(4,'wont')-.2);
// late payments: an hour of overlap
const D=(x,y,px,py)=>spot(3,x,y,px,py),hs=['12:00','13:00','14:00','15:00'],hx=i=>WIDE?i*270:0,hy=i=>WIDE?0:i*150;hs.forEach((h,i)=>box('h'+i,...D(i*270,0,0,i*150),P(256,240),P(90,130),h,i<3?GREY:TEAL,{f:P(30,32)}));frame('ex',...D(526,-20,-16,284),P(540,680),P(290,362),'',YELLOW);const pay=[['#71',2],['#72',2],['#73',3]];pay.forEach(([n,h],i)=>box('y'+i,...D([544,672,800][i]+(i==2?14:0),120,[260,380,260][i]+(i==1?10:0),[312,312,462][i]+10),P(118,120),P(70,84),n,[GREEN,ORANGE,TEAL][i],{f:P(28,30)}));box('dd',...D(544,204,260,570),P(250,250),P(56,60),'#71 twice: keep 1',GREEN,{f:P(22,24)});if(!WIDE){s.I.dd.s='#71 twice';}
fit(T(5)-.3,['h0','h3','ex'],{d:1.6,max:1.1});show(hs.map((_,i)=>'h'+i),T(5)+.1);show('y0',T(5)+.4);show('y1',w(5,'late')-.2);glow('y1',w(5,'late'),1.4);show('y2',w(5,'back')-.7);show('ex',w(5,'back')-.2,{up:0});hot('h2',w(5,'extra')-.1,YELLOW);show('dd',w(5,'twice')-.2);hot('dd',w(5,'one',1)-.2);
// raw copy first
const E=(x,y,px,py)=>spot(4,x,y,px,py);box('an',...E(0,100,150,-140),P(260,360),P(100,110),'the answer',YELLOW,{f:P(32,36)});icon('rw','folder',...E(560,150,330,190),'raw, untouched',PURPLE,{w:P(150,150)});box('tb',...E(850,100,150,430),P(260,360),P(100,110),'your table',TEAL,{f:P(32,36)});fit(T(6)-.3,['an','rw','tb'],{d:1.6,max:1.15,pad:20});show('an',T(6)+.1);link('an','rw',{side:P('auto','down'),on:w(6,'came')-.4,col:PURPLE,arrow:1,gap:10});show('rw',w(6,'came')-.2,{up:0});link('rw','tb',{side:P('auto','down'),on:w(6,'before')-.2,col:TEAL,arrow:1,gap:10,dots:[[w(6,'again')-.3,PURPLE]]});show('tb',w(6,'before'),{up:0});glow('tb',w(6,'wrong')-.1,1.2,RED);glow('rw',w(6,'read')-.1,1.8);
// the order that matters
const G=(x,y,px,py)=>spot(5,x,y,px,py);[['1  save the payments',GREEN],['2  move the note',YELLOW]].forEach(([n,co],i)=>box('o'+i,...G(i*600,0,40,i*250-60),P(480,560),P(110,120),n,co,{f:P(32,36)}));link('o0','o1',{side:P('auto','down'),on:w(7,'then')-.2,arrow:1,col:GREY,gap:8});icon('di','cross',...G(540,55,330,125),'',RED,{w:P(84,80),z:6});box('n2',...G(300,230,40,400),P(480,560),P(100,110),'note: still 14:00',TEAL,{f:P(32,36)});fit(T(7)-.3,['o0','o1','n2'],{d:1.6,max:1.1});show('o0',w(7,'first')-.1);show('o1',w(7,'then')-.1);show('di',w(7,'dies')-.1,{up:0});dim('o1',w(7,'dies'),.25);show('n2',w(7,'old')-.4);hot('n2',w(7,'nothing')-.2,GREEN);
      } };
    }
  },

  // Change data capture: the database already writes every change in a log, so the copy follows the log.
  'cdc': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0]],
    notes: [
      [1, 'It also leans on the app', ['A nightly query needs an updated_at column that every piece of code really updates.']],
      [3, 'The name of the log', ['Postgres calls it the write-ahead log (WAL), and MySQL calls it the binlog.']],
      [4, 'What a message holds', ['The kind of change, the row after it, and the row before it if the table is set up for that (REPLICA IDENTITY FULL in Postgres).']],
      [5, 'Why the order holds', ['The messages use the order number as their key, and the same key always goes to the same partition. After a delete, Debezium also sends an empty message (a tombstone) so Kafka can clean up older ones.']],
      [6, 'Keep the messages too', ['Many teams also keep the raw messages as they came, so the copy can be built again.']],
      [8, 'What to watch', ['The size of the replication slot in Postgres. You can cap it with max_slot_wal_keep_size, but then a slow reader has to start over with a full copy.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(4, 0) + 7, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,icon,box,label,frame,glow,table}=s, T=i=>q(i,0);
titles(s,[['A copy that','stays fresh',YELLOW],['Ask once','a night?',RED],['You only see','the last one',ORANGE],['The database','writes it down',TEAL],['Read','the log',GREEN],['One order,','one place',BLUE],['Apply it','to the copy',GREEN],['How do','you start?',PURPLE],['Watch how far','behind it is',RED]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py),H=P(66,76),cols=[['order',P(120,120),BLUE],['status',P(210,200),ORANGE]],R=[['101','placed'],['102','placed'],['103','placed']],t=table('t',{x:A(0,0,0,0)[0],y:A(0,40,0,0)[1],title:'orders',cols,rows:R,h:H,f:P(29,29),hf:P(23,25)}),c=table('c',{x:A(820,0,340,0)[0],y:A(0,40,0,0)[1],title:'your copy',cols,rows:R,h:H,f:P(29,29),hf:P(23,25),tc:GREEN});
fit(0,[...t.all,...c.all],{max:1.15,pad:P(10,0)});t.show(.3);c.show(w(0,'copy')-.3);glow(t.row(2),w(0,'new'),1);flip('t0.1',w(0,'status'),'picked up');glow('t0.1',w(0,'status'),1);hot(t.row(1),w(0,'deleted')-.2,RED);hide(t.row(1),w(0,'deleted')+.3);cool(t.row(1),T(1)-.3);
// once a night
flip('c0.1',w(1,'yesterday'),'picked up');link('t0.1','c0.0',{on:w(1,'changed')-.3,col:YELLOW,arrow:1,gap:8,off:T(2)-.3,...(WIDE?{}:{side:'down',pa:4,pb:4})});glow(['c0.0','c0.1'],w(1,'yesterday'),1.2);hot(c.row(1),w(1,'keeps')-.1,RED);
// missed steps
const B=(x,y,px,py)=>spot(1,x,y,px,py),st=[['placed','19:02',YELLOW],['picked up','19:21',ORANGE],['delivered','19:33',GREEN]];st.forEach(([n,h,co],i)=>{box('s'+i,...B(i*330,0,0,i*150),P(300,320),P(90,104),n,co,{f:P(32,34)});label('h'+i,...B(i*330+150,120,400,i*150+52),h,GREY)});icon('mn','clock',...B(1120,45,480,470),'midnight',PURPLE,{w:P(110,110)});
if(!WIDE){const o=s.I.mn,z=B(0,0,160,540);o.x=o.from.x=o.end.x=z[0];o.y=o.from.y=o.end.y=z[1]}fit(T(2)-.3,['s0','s2','h0','h2','mn'],{d:1.6,max:1.15});['placed','picked','delivered'].forEach((n,i)=>show(['s'+i,'h'+i],w(2,n)-.2));show('mn',w(2,'midnight')-.2);dim(['s0','h0','s1','h1'],w(2,'only')-.1,.2);hot('s2',w(2,'last')-.2);
// the log
const C=(x,y,px,py)=>spot(2,x,y,px,py),L=[['insert 101','placed',GREEN],['update 101','picked up',ORANGE],['insert 102','placed',GREEN],['delete 102','',RED],['update 101','delivered',ORANGE]];const u=table('u',{x:C(0,0,170,0)[0],y:C(0,70,0,-60)[1],title:'orders',cols,rows:[['101','placed'],['102','placed']],h:H,f:P(29,29),hf:P(23,25)});
frame('lg',...C(460,-20,60,220),P(420,560),P(440,470),'the log',TEAL,{f:P(29,32)});L.forEach(([a,b,co],i)=>box('l'+i,...C(480,44+i*76,80,290+i*78),P(380,520),P(66,68),a+(b?': '+b:''),co,{f:P(25,29),al:'left',pad:18}));const ls=range(5).map(i=>'l'+i);
fit(T(3)-.3,[...u.all,'lg'],{d:1.6,max:1.15});u.show(T(3)+.1);show('lg',w(3,'writes')-.3,{up:0});show('l0',w(3,'line')-.3);link('lg','u0.1',{side:P('auto','down'),on:w(3,'before')+.6,col:TEAL,arrow:1,gap:8,off:T(4)-.3});show('l1',w(3,'log')+.3);flip('u0.1',w(3,'log')+.7,'picked up');glow('l0',w(3,'insert'),1);show('l2',w(3,'insert')-.4);glow('l1',w(3,'update'),1);show('l3',w(3,'delete')-.2);glow('l3',w(3,'delete'),1);hide(u.row(1),w(3,'delete')+.3);show('l4',w(3,'right')-.2);flip('u0.1',w(3,'right')+.2,'delivered');
// a reader follows it and makes messages
const T4=T(4);icon('db','box',...C(1010,200,330,800),'Debezium',PURPLE,{w:P(120,110)});fit(T4-.2,['lg','db','u0.0'],{max:1.15});show('db',w(4,'debezium')-.2);link('lg','db',{side:P('auto','down'),on:w(4,'follows')-.3,col:PURPLE,arrow:1,gap:10,flow:[{on:w(4,'follows')+.2,off:T(5)-.6,col:PURPLE}]});ls.forEach((l,i)=>glow(l,w(4,'line')-.3+i*.25,.5));dim(u.all.filter(x=>!x.startsWith('u1')),w(4,'hardly')-.2,.35);
// kafka keeps the order for each key
const D=(x,y,px,py)=>spot(3,x,y,px,py);[['order 101',[0,1,4],BLUE],['order 102',[2,3],ORANGE]].forEach(([n,ix,co],r)=>{frame('k'+r,...D(0,r*200,20,r*470-120),P(1100,600),P(176,430),n,co,{f:P(28,31)});ix.forEach((x,j)=>{const id=`m${r}${j}`;box(id,...D(24+j*354,70+r*200,50,r*470-50+j*114),P(340,540),P(80,96),L[x][0].split(' ')[0]+(L[x][1]?': '+L[x][1]:''),L[x][2],{f:P(28,31)});show(id,w(5,'messages',1)-.3+x*.2);})});fit(T(5)-.3,['k0','k1'],{d:1.6,max:1.1});show(['k0','k1'],T(5)+.1,{up:0});glow(['m00','m01','m02'],w(5,'delivered')-.5,2);
// the copy gets it
const E=(x,y,px,py)=>spot(4,x,y,px,py),e=table('e',{x:E(700,0,170,0)[0],y:E(0,60,0,420)[1],title:'your copy',cols,rows:R.map((r,i)=>i?r:[r[0],'placed']),h:H,f:P(29,29),hf:P(23,25),tc:GREEN});[['insert 103',GREEN],['update 101',ORANGE],['delete 102',RED]].forEach(([n,co],i)=>{box('a'+i,...E(0,60+i*110,160,-160+i*110),P(330,360),P(84,90),n,co,{f:P(31,33)})});
fit(T(6)-.3,['a0','a2',...e.all],{d:1.6,max:1.15});e.show(T(6)+.1);hide(e.row(2),0);['new','updates','delete'].forEach((n,i)=>show('a'+i,w(6,n)-.3));const e2=e.row(2);show(e2,w(6,'added')-.1);glow(e2,w(6,'added'),1);link('a1','e0.0',{side:P('auto','left'),bend:60,on:w(6,'updates')-.1,col:ORANGE,arrow:1,gap:8});flip('e0.1',w(6,'row')-.1,'delivered');glow('e0.1',w(6,'row'),1.1);link('a2','e1.0',{side:P('auto','left'),bend:50,on:w(6,'delete')-.1,col:RED,arrow:1,gap:8,off:w(6,'gone')});hot(e.row(1),w(6,'removes')-.1,RED);hide(e.row(1),w(6,'gone')-.3);
// first a full copy, then the log from there
const F=(x,y,px,py)=>spot(5,x,y,px,py);box('fc',...F(0,60,40,-60),P(420,560),P(130,140),'1  one full copy',PURPLE,{f:P(34,38)});box('fl',...F(640,60,40,260),P(480,560),P(130,140),'2  follow the log',TEAL,{f:P(34,38)});label('mo',...F(530,250,330,170),'the same moment',YELLOW,{f:P(30,32)});if(!WIDE){const o=s.I.mo,z=F(0,0,330,470);o.y=o.from.y=o.end.y=z[1]}fit(T(7)-.3,['fc','fl','mo'],{d:1.6,max:1.15});show('fc',w(7,'full')-.3);link('fc','fl',{side:P('auto','down'),on:w(7,'then')-.1,col:YELLOW,arrow:1,gap:8});show('fl',w(7,'follow')-.2);show('mo',w(7,'moment')-.4,{up:0});
// the disk fills up
const G=(x,y,px,py)=>spot(6,x,y,px,py),gx=G(400,0,190,0);frame('dk',gx[0],gx[1]-30,P(300,300),P(430,500),"the app's disk",TEAL,{f:P(27,29),hc:RED});range(5).forEach(i=>{box('z'+i,gx[0]+20,gx[1]+P(322,380)-i*P(66,80),P(260,260),P(58,70),'log',ORANGE,{hc:RED});show('z'+i,(i<4?w(8,'keeps')+i*.7:w(8,'full')-.4))});icon('rd','box',...G(980,180,330,720),'reader',PURPLE,{w:P(120,110),hc:RED});icon('ap','phone',...G(120,180,60,220),'app',YELLOW,{w:P(120,90),hc:RED});label('wa',...G(550,440,330,560),'watch the lag',GREEN,{f:P(32,36)});fit(T(8)-.3,['dk','rd','ap',...(WIDE?['wa']:[])],{d:1.6,max:1.1});show(['dk','rd','ap'],T(8)+.1,{up:0});link('dk','rd',{side:P('auto','down'),on:T(8)+.4,col:PURPLE,gap:10,arrow:1,off:w(8,'stops')});hot('rd',w(8,'stops')-.1,RED);flip('rd',w(8,'stops'),'stopped');hot(['dk'],w(8,'full')-.1,RED);hot('ap',w(8,'down')-.2,RED);flip('ap',w(8,'down')-.1,'down');show('wa',w(8,'watch')-.1,{up:0});
      } };
    }
  },

  // Medallion: the same four rows go through bronze, silver and gold, until one number is left.
  'medallion': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [1, 'What you may add', ['The load time and the name of the file it came from. Nothing else.']],
      [3, 'Merging changes', ['If bronze holds several events for one order, silver keeps the newest one, and a delete removes the row.']],
      [3, 'The side has a name', ['Quarantine: a table for rejected rows, with the rule they broke.']],
      [4, 'What gold looks like', ['Star schemas, daily summaries, features for a model. A gold table that nobody reads should not exist.']],
      [6, 'How it is really deleted', ['Rewrite the files without that person and expire the old versions, or keep one encryption key per customer and destroy it.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      const BRONZE = '#e0935c', SILVER = '#c4cbd4', GOLD = YELLOW;
      return { poster: q(4, 0) + 6, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['From a mess','to one number',YELLOW],['Bronze:','as it came',BRONZE],['Why keep','the mess?',RED],['Silver:','clean',SILVER],['Gold:','for people',GOLD],['Run November','again',GREEN],['One','exception',RED],['When it looks','wrong, walk back',TEAL]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py),h=P(62,70),L=[['br','bronze',BRONZE,0,P(0,-200)],['si','silver',SILVER,430,170],['go','gold',GOLD,860,480]];L.forEach(([id,n,co,x,py],i)=>frame(id,...A(x,0,20,py),P(390,620),P([420,300,300][i],[350,290,200][i]),n,co,{f:P(32,33)}));
const R=[['101','$20'],['102','$14'],['102','$14'],['103','abc']],cx=k=>P(k?170:20,k?210:20),row=(id,F,i,ry,a,b,co,o)=>{box(id+'0',F[0]+P(20,20),ry,P(140,180),h,a,co,{f:P(28,30),...o});box(id+'1',F[0]+P(168,208),ry,P(202,390),h,b,co,{f:P(28,30),...o})};
const bp=A(0,0,20,-200),sp=A(430,0,20,170),gp=A(860,0,20,480);if(WIDE)R.forEach((r,i)=>row('b'+i,bp,i,70+i*82,...r,BRONZE));else R.forEach((r,i)=>{const X=bp[0]+20+(i%2)*295,Y=bp[1]+76+Math.floor(i/2)*130;box(`b${i}0`,X,Y,110,h,r[0],BRONZE,{f:29});box(`b${i}1`,X+118,Y,160,h,r[1],BRONZE,{f:29})});
const br=range(4).flatMap(i=>[`b${i}0`,`b${i}1`]);
// one number, three systems
box('nu',...A(870,90,150,520),P(370,360),P(110,110),'sales: $34',GOLD,{f:P(40,44)});[['app','phone',BLUE],['cards','card',PURPLE],['kitchen','book',ORANGE]].forEach(([n,ic,co],i)=>icon('sy'+i,ic,...A(-170,40+i*170,110+i*220,-320),n,co,{w:P(90,90)}));fit(0,['sy0','sy2','nu',...br],{max:1.1});show('nu',.4);range(3).forEach(i=>show('sy'+i,w(0,'three')-.2+i*.15));show(br,w(0,'messy')-.2,{gap:.06});
// bronze
show('br',w(1,'save')-.2,{up:0});range(3).forEach(i=>link('sy'+i,'br',{side:P('auto','down'),on:w(1,'save')+i*.1,col:BRONZE,gap:8,arrow:1,pa:P(0,46),off:T(2)-.3}));hide('nu',T(1)-.2);fit(T(1)-.2,['br','sy0','sy2'],{max:1.15});glow(['b10','b11','b20','b21'],w(1,'twice')-.2,1.5,YELLOW);glow('b31',w(1,'letters')-.2,1.6,RED);glow('br',w(1,'bronze')-.2,1.3);
// why
glow('br',w(2,'mistake')-.2,1.4,RED);glow(['br',...br],w(2,'start')-.1,1.6,GREEN);
// silver
const T3=T(3);hide(['sy0','sy1','sy2'],T3-.3);const S=[['101','$20'],['102','$14']];S.forEach((r,i)=>row('s'+i,sp,i,sp[1]+P(70,78)+i*P(82,90),...r,SILVER));frame('qu',...A(430,330,20,-330),P(390,620),P(150,110),'on the side',RED,{f:P(26,28)});box('q0',...A(450,390,250,-312),P(350,370),P(66,72),'103: not a price',RED,{f:P(27,30)});fit(T3-.2,['br','si','qu'],{max:1.15});show('si',T3+.2,{up:0});
[[0,0],[1,1]].forEach(([b,i])=>[0,1].forEach(k=>{copy(`y${i}${k}`,`b${b}${k}`,w(3,'clean')+.1,{z:6});const e=s.I[`s${i}${k}`].end;move(`y${i}${k}`,w(3,'clean')+.15+i*.15,1.1,{x:e.x,y:e.y,w:e.w});hide(`y${i}${k}`,w(3,'clean')+1.4+i*.15,.2);show(`s${i}${k}`,w(3,'clean')+1.25+i*.15,{up:0})}));dim(['b20','b21'],w(3,'copy')-.1,.2);hot(['b30','b31'],w(3,'broken')-.1,RED);show('qu',w(3,'side')-.4,{up:0});show('q0',w(3,'note')-.3);glow(['s00','s01','s10','s11'],w(3,'one')-.1,1.4,GREEN);cool(['b30','b31'],T(4)-.3);
// gold
const T4=T(4);label('gd',...A(1055,95,330,565),'Nov 21',GREY,{f:P(30,30)});if(!WIDE){const o=s.I.gd;o.x=o.from.x=o.end.x=130;o.y=o.from.y=o.end.y=gp[1]+130}box('gn',...A(885,130,230,565),P(340,390),P(110,100),'$34',GOLD,{f:P(48,50)});hide(['qu','q0'],P(1e3,T4-.3));fit(T4-.2,['br','si','go'],{max:1.15});show('go',w(4,'shape')-.2,{up:0});link('br','si',{side:P('auto','down'),on:T4,col:SILVER,gap:4,arrow:1,d:.5});link('si','go',{side:P('auto','down'),on:w(4,'shape'),col:GOLD,gap:4,arrow:1,d:.5});show(['gd','gn'],w(4,'sales')-.2);icon('fi','chart',...A(1000,350,590,440),'finance',GOLD,{w:P(100,84)});if(WIDE){show('fi',w(4,'finance')-.2)}glow('go',w(4,'gold')-.1,1.3);
// November again
hot(['si'],w(5,'silver')-.1,RED);flip('gn',w(5,'counted')-.1,'$48');hot('gn',w(5,'counted')-.1,RED);cool('si',w(5,'fix')+.2);glow('si',w(5,'fix')+.3,1,GREEN);link('br','si',{side:P('auto','down'),on:0,d:.01,col:SILVER,gap:4,dots:[[w(5,'again')-.2,GREEN,0,.7]],off:0});glow('br',w(5,'again')-.2,1.2,GREEN);flip('gn',w(5,'right')-.3,'$34');cool('gn',w(5,'right')-.4);glow('gn',w(5,'right')-.1,1.6,GREEN);
// delete one customer everywhere
hot(['b10','b11','b20','b21','s10','s11'],w(6,'customer')-.2,RED);undim(['b20','b21'],w(6,'customer')-.3);hide(['s10','s11'],w(6,'all')-.1);hide(['b10','b11','b20','b21'],w(6,'bronze')-.3);flip('gn',w(6,'all')+.2,'$20');
// walk back
const wr=w(7,'wrong')-.2;glow('br',w(7,'bronze')-.1,1);glow('si',w(7,'silver')-.1,1);glow('go',w(7,'gold')-.1,1);hot('gn',wr,RED);hot('go',w(7,'gold',1)-.1,TEAL);cool('gn',w(7,'gold',1));hot('si',w(7,'silver',1)-.1,TEAL);hot('br',w(7,'bronze',1)-.1,TEAL);hot(['b30','b31'],w(7,'row')-.1,RED);
      } };
    }
  },

  // Idempotency: the same day is loaded again and again, and the table has to end up the same.
  'idempotency': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [2, 'What does not count', ['The rows may be written again with a new load time. What matters is that the answers are the same.']],
      [3, 'Partitions make it easy', ['Overwrite the partition of that day. In Spark, set partition overwrite to dynamic, because the static mode can wipe every other day.']],
      [4, 'It needs a unique key', ['If the new data holds the same order number twice, remove the copies first, or the merge fails or picks one of them.']],
      [5, 'Where the date comes from', ['Airflow passes the date of the run to the job. Never use now() inside the query.']],
      [6, 'Side by side', ['Runs can go at the same time because no two of them touch the same day. Limit how many, so the warehouse is not flooded.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(1, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['The job dies','in the middle',RED],['Run it','again?',ORANGE],['What you','really meant',TEAL],['Delete,','then write',GREEN],['Match by','order number',BLUE],['Which','yesterday?',YELLOW],['Ninety days,','again',PURPLE],['The test:','run it twice',GREEN]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py),V=P(76,88),h=V-10;frame('tb',...A(560,-20,60,130),P(420,560),P(460,530),'yesterday',TEAL,{f:P(30,32)});icon('jb','server',...A(130,160,160,-60),'job, 2:00',GREY,{w:P(130,120)});box('su',...A(1020,150,320,-115),P(260,300),P(110,110),'$0',GREEN,{f:P(44,46)});const ry=i=>A(0,46+i*V,0,206+i*V)[1],rx=A(584,0,90,0)[0];
const mk=(id,i,n,co)=>{box(id+'a',rx,ry(i),P(180,250),h,n,co,{f:P(29,31)});box(id+'b',rx+P(188,258),ry(i),P(184,242),h,'$100',co,{f:P(29,31)});return [id+'a',id+'b']};const a=[0,1].map(i=>mk('o'+i,i,'100'+(i+1),TEAL)),b=[0,1,2].map(i=>mk('n'+i,i+2,'100'+(i+1),ORANGE)),d=[0,1,2].map(i=>mk('d'+i,i,'100'+(i+1),GREEN));
fit(0,['tb','jb','su'],{max:1.15});show(['tb','jb'],.3,{up:0});label('ex',...A(1150,300,470,40),'should be $300',GREY,{f:P(26,28)});show('su',w(0,'three')-.2);show('ex',w(0,'three',1)-.2,{up:0});link('jb','tb',{side:P('auto','down'),on:w(0,'tonight')-.2,col:TEAL,arrow:1,gap:10,off:T(1)-.3});a.forEach((r,i)=>show(r,w(0,'tonight')+.3+i*.4));flip('su',w(0,'tonight')+.5,'$100');flip('su',w(0,'tonight')+.9,'$200');hot('jb',w(0,'dies')-.1,RED);flip('jb',w(0,'dies'),'job died');
// run again: five rows
cool('jb',T(1)-.2);flip('jb',T(1)-.1,'run again');link('jb','tb',{side:P('auto','down'),on:w(1,'adds')-.3,col:ORANGE,arrow:1,gap:10,off:T(2)-.3});b.forEach((r,i)=>show(r,w(1,'adds')+i*.25));glow(a.flat(),w(1,'still')-.2,1.6,YELLOW);flip('su',w(1,'five')-.1,'$500');hot('su',w(1,'five',1)-.2,RED);hot([...a[0],...b[0]],w(1,'error')-.6,RED);
// add these, or look like this
const B=(x,y,px,py)=>spot(1,x,y,px,py);box('t1',...B(0,0,20,-60),P(500,600),P(110,120),'add these rows',RED,{f:P(34,38)});box('t2',...B(560,0,20,110),P(500,600),P(110,120),'make it look like this',GREEN,{f:P(32,38)});range(4).forEach(i=>box('rr'+i,...B(i*270,200,20+(i%2)*306,330+Math.floor(i/2)*130),P(250,294),P(90,110),['run 1','run 2','run 3','run 10'][i]+': $300',TEAL,{f:P(28,30)}));fit(T(2)-.3,['t1','t2','rr0','rr3'],{d:1.6,max:1.1});show('t1',w(2,'add')-.2);show('t2',w(2,'make')-.2);dim('t1',w(2,'look')-.1,.3);show('rr0',w(2,'once')-.2);show(['rr1','rr2','rr3'],w(2,'ten')-.2);glow(range(4).map(i=>'rr'+i),w(2,'same')-.2,1.8,GREEN);
// delete yesterday, write yesterday
const T3=T(3);cool(['su',...a[0],...b[0]],T3-.8);hide('ex',T3-.5);fit(T3-.2,['tb','jb','su'],{max:1.15,d:1.6});flip('jb',T3-.3,'job');hot([...a,...b].flat(),w(3,'delete')-.1,RED);hide([...a,...b].flat(),w(3,'delete')+.4);flip('su',w(3,'delete')+.5,'$0');d.forEach((r,i)=>show(r,w(3,'write')-.1+i*.15));link('jb','tb',{side:P('auto','down'),on:w(3,'write')-.4,col:GREEN,arrow:1,gap:10,off:T(4)-.4});flip('su',w(3,'write')+.4,'$300');glow('tb',w(3,'transaction')-.3,1.2);glow(['su',...d.flat()],w(3,'always')-.1,2,GREEN);
// merge
const C=(x,y,px,py)=>spot(2,x,y,px,py),lf=[['1002','$90',ORANGE],['1004','$60',ORANGE]],rt=[['1001','$100'],['1002','$100'],['1003','$100'],['1004','$60']];label('ml',...C(170,-26,170,-216),'new data',ORANGE);label('mr',...C(870,-26,330,154),'the table',TEAL);if(!WIDE){const o=s.I.ml;o.x=o.from.x=o.end.x=330}lf.forEach(([x,y,co],i)=>{box(`l${i}a`,...C(0,90+i*160,150,-190+i*100),P(160,180),P(80,86),x,co,{f:31});box(`l${i}b`,...C(168,90+i*160,338,-190+i*100),P(180,190),P(80,86),y,co,{f:31})});rt.forEach(([x,y],i)=>{box(`r${i}a`,...C(700,i*100,150,180+i*98),P(160,180),P(86,86),x,i==3?GREEN:TEAL,{f:31});box(`r${i}b`,...C(868,i*100,338,180+i*98),P(180,190),P(86,86),y,i==3?GREEN:TEAL,{f:31})});
fit(T(4)-.3,['l0a','r3b','r0a','ml','mr'],{d:1.6,max:1.15});show(['mr',...range(3).flatMap(i=>[`r${i}a`,`r${i}b`])],T(4)+.1,{gap:.04});show(['ml','l0a','l0b','l1a','l1b'],w(4,'order')-.3);link('l0b','r1a',{side:P('auto','left'),bend:80,on:w(4,'already')-.2,col:YELLOW,arrow:1,gap:6,...(WIDE?{}:{})});flip('r1b',w(4,'update')-.1,'$90');hot('r1b',w(4,'update')-.1,ORANGE);link('l1b','r3a',{side:P('auto','wrap'),bend:80,on:w(4,'isnt')-.1,col:GREEN,arrow:1,gap:6});show(['r3a','r3b'],w(4,'add')-.2);hot(['r3a','r3b'],w(4,'add'),GREEN);
// which yesterday
const D=(x,y,px,py)=>spot(3,x,y,px,py),dn=['Mon 21','Tue 22','Wed 23','Thu 24','Fri 25'];dn.forEach((n,i)=>box('w'+i,...D(i*226,160,0,i*120-150),P(212,260),P(90,100),n,GREY,{f:P(30,33)}));box('ye',...D(0,0,330,-150),P(320,330),P(84,100),'"yesterday"',RED,{f:P(31,33)});box('gi',...D(0,330,330,90),P(400,330),P(84,100),WIDE?'date: Mon 21':'date: Mon 21',GREEN,{f:P(31,33)});fit(T(5)-.3,['w0','w4','ye','gi'],{d:1.6,max:1.1});show(range(5).map(i=>'w'+i),T(5)+.1);show('ye',w(5,'yesterday')-.2);hot('w0',w(5,'yesterday'),TEAL);hot('w4',w(5,'friday')-.2,YELLOW);move('ye',w(5,'yesterday',1)-.2,1,WIDE?{x:D(624,0,0,0)[0]}:{y:D(0,0,0,210)[1]});hot('w3',w(5,'different')-.1,RED);show('gi',w(5,'gives')-.1);cool(['w3','w4'],w(5,'gives'));dim('ye',w(5,'gives'),.25);glow(['gi','w0'],w(5,'only')-.1,2,GREEN);
// ninety days
const E=(x,y,px,py)=>spot(4,x,y,px,py),nx=P(18,9),N=range(90),dd=N.map(i=>'x'+i);N.forEach(i=>add('x'+i,{x:E((i%nx)*62,0,(i%nx)*72,0)[0],y:E(0,Math.floor(i/nx)*62,0,Math.floor(i/nx)*62-60)[1],w:P(54,64),h:54,s:'',col:RED,hc:GREEN}));label('nd',...E(555,350,320,600),'90 days',PURPLE,{f:P(36,40)});fit(T(6)-.3,['x0','x89','nd'],{d:1.6,max:1.1});show(dd,w(6,'mistake')-.3,{gap:.008,up:0});show('nd',w(6,'ninety')-.1,{up:0});N.forEach(i=>hot('x'+i,w(6,'run')+(i*37%90)*.03,GREEN,0,.4));glow('x40',w(6,'itself')-.2,1.4,YELLOW);
const c=s.cases('z',...spot(5,0,0,0,0),[[w(7,'twice')-.5,'run it once','$300',TEAL,w(7,'twice')-.1],[w(7,'twice')+.2,'run it again','$300',GREEN,w(7,'day')]],{f:P(34,32)});fit(T(7)-.3,c,{d:1.6,max:1.2});flip('z1b',w(7,'changes')-.2,'$500?');hot('z1b',w(7,'changes')-.2,RED);
      } };
    }
  },

  // Orchestration: five jobs before eight. First by the clock, then as a drawing of who waits for who.
  'orchestration': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [2, 'The words', ['DAG stands for directed acyclic graph: arrows with a direction, and no circles. Dagster and Prefect are other tools for the same job.']],
      [4, 'Retry the right things', ['Wait longer each time, and stop after a few tries. A retry is safe only if the job can run twice. A wrong password or broken SQL will fail every time, so let it stop.']],
      [5, 'Who gets the message', ['Alert once, and only about work that needs a person. Say which job, which day, and what depends on it.']],
      [6, 'A date for every run', ['Each run belongs to one day, so running last Tuesday again reads last Tuesday and nothing else.']],
      [7, 'More than a clock', ['Airflow can also start a DAG when a table it depends on has been updated.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['Five jobs','before eight',YELLOW],['A clock',"can't wait",RED],['Draw who','waits for who',TEAL],['Watch','it run',GREEN],['Try','again',ORANGE],['Stop before','people see it',RED],['Continue','from there',GREEN],['A conductor,','not a player',PURPLE]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py),J=[['lo','orders',BLUE,0,40,20,-200],['lc','couriers',ORANGE,0,280,350,-200],['bu','build',TEAL,330,160,185,-20],['ch','check',PURPLE,620,160,185,150],['pu','publish',GREEN,910,160,185,320]],W=P(220,270),H=P(100,110),all=J.map(j=>j[0]);
// as a plain list first, then as a drawing
J.forEach(([id,n,co,x,y,px,py],i)=>{box(id,...A(...(WIDE?[i*232,160,0,0]:[0,0,185,-200+i*136])),W-P(0,0),H,n,co,{f:P(31,34)})});label('ei',...A(570,40,320,520),'ready by 8:00',YELLOW,{f:P(34,38)});
fit(0,[...all,'ei'],{max:1.15});show('ei',w(0,'eight')-.2,{up:0});[['lo','orders'],['lc','couriers'],['bu','build'],['ch','check'],['pu','publish']].forEach(([id,n])=>show(id,w(0,n)-.2));glow(all,w(0,'every')-.2,1.4);
// the clock
const C=(x,y,px,py)=>spot(1,x,y,px,py),hx=P(260,130),k=h=>h*hx;['2:00','3:00','4:00'].forEach((n,i)=>label('t'+i,...C(200+k(i)+P(0,0),-30,200+k(i),-90),n,GREY,{f:P(27,29)}));const bars=[['x0','orders',BLUE,0,.6],['x1','couriers',ORANGE,0,.6],['x2','build',TEAL,1,.7]];bars.forEach(([id,n,co,a,b],i)=>{label(id+'n',...C(60,60+i*130,70,0+i*150),n,co,{f:P(29,28)});box(id,...C(200+k(a),14+i*130,200+k(a),-46+i*150),k(b),92,'',co)});label('od',...C(520,420,330,440),"built with yesterday's couriers",RED,{f:P(30,30)});
fit(T(1)-.3,['x0n','x2n','t0','t2','x2','od',],{d:1.6,max:1.15});show(['t0','t1','t2'],T(1)+.1,{up:0});show(['x0','x0n'],w(1,'orders')-.2);show(['x1','x1n'],w(1,'couriers')-.2);show(['x2','x2n'],w(1,'build')-.2);move('x1',w(1,'slow')-.2,1.4,{w:k(1.8)});hot('x1',w(1,'slow'),RED);hot('x2',w(1,'starts')-.1,RED);show('od',w(1,'old')-.5,{up:0});
// the drawing
const T2=T(2);all.forEach((id,i)=>{const [, , ,x,y,px,py]=J[i];move(id,T2-1.2,.1,to(0,x,y,px,py))});hide('ei',T2-1.3);fit(T2-.3,all.map(x=>x),{d:1.6,max:1.15});const L=[['lo','bu'],['lc','bu'],['bu','ch'],['ch','pu']];L.forEach(([a,b],i)=>link(a,b,{side:P('auto','down'),on:i<2?w(2,'both')-.3+i*.1:w(2,'arrow')-.2+(i-2)*.2,col:GREY,arrow:1,gap:6}));glow('bu',w(2,'after')-.3,1.2);glow(all,w(2,'box')-.2,1.1);glow(all,w(2,'dag')-.2,1.6,TEAL);
// run it
const run=(id,a,b)=>{hot(id,a,YELLOW,0,.35);cool(id,b-.05);hot(id,b,GREEN,0,.35)};run('lo',w(3,'start')-.2,w(3,'done')-.1);run('lc',w(3,'start')-.2,w(3,'done',1)-.1);glow('bu',w(3,'waits')-.2,1.2,ORANGE);hot('bu',w(3,'starts')-.3,YELLOW);cool(all,T(4)-.5);
// a retry
hot('lc',w(4,'answer')-.3,RED);flip('lc',w(4,'answer')-.2,'no answer');flip('lc',w(4,'waits')-.1,'wait 1 min');cool('lc',w(4,'waits')-.1);hot('lc',w(4,'tries')-.1,YELLOW);flip('lc',w(4,'tries')-.1,'couriers');cool('lc',w(4,'enough')-.35);hot(['lc'],w(4,'enough')-.2,GREEN);
// the check stops it
const T5=T(5);cool('lc',T5-.4);hot(['lo','lc','bu'],T5-.2,GREEN);label('ni',...A(730,310,330,460),'- 90%',RED,{f:P(38,42)});if(!WIDE){const o=s.I.ni;o.x=o.from.x=o.end.x=90;o.y=o.from.y=o.end.y=205}hot('ch',w(5,'check')-.1,YELLOW);show('ni',w(5,'ninety')-.2,{up:0});cool('ch',w(5,'stops')-.2);hot('ch',w(5,'stops')-.1,RED);flip('ch',w(5,'stops')-.1,'stopped');dim('pu',w(5,'never')-.2,.25);icon('be','bell',...A(1020,370,570,205),'',YELLOW,{w:P(90,84)});show('be',w(5,'message')-.2,{up:0});
// retry only that one
hide(['ni'],w(6,'fix')-.1);hide('be',w(6,'fix')-.1);flip('ch',w(6,'retry')-.1,'check');cool('ch',w(6,'retry')-.1);hot('ch',w(6,'runs')-.2,GREEN);undim('pu',w(6,'everything')-.2);hot('pu',w(6,'after')-.1,GREEN);glow(['lo','lc','bu'],w(6,'whole')-.3,1.6);
// the conductor
const D=(x,y,px,py)=>spot(2,x,y,px,py);icon('co','person',...D(520,40,330,-160),'the tool: gives the signal',PURPLE,{w:P(130,130)});[['wh','db','warehouse',TEAL,240,140],['sp','bolt','Spark',ORANGE,800,520]].forEach(([id,ic,n,co,x,px])=>icon(id,ic,...D(x,340,px,250),n+': heavy work',co,{w:P(140,130),f:P(27,25)}));if(!WIDE){s.I.wh.name='warehouse';}fit(T(7)-.3,['co','wh','sp'],{d:1.6,max:1.15,pad:P(60,60)});show('co',w(7,'signal')-.3);show('wh',w(7,'warehouse')-.2);show('sp',w(7,'spark')-.2);['wh','sp'].forEach((x,i)=>link('co',x,{side:P('down','down'),on:w(7,'conductor')-.2,col:PURPLE,arrow:1,gap:12,pa:P(50,50),dots:[[w(7,'starts')-.3,YELLOW]]}));glow(['wh','sp'],w(7,'starts')+.3,1.6);
      } };
    }
  },

  // dbt: a pile of SQL files becomes a map, the map gets rules, and a change breaks before the report does.
  'dbt': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [1, 'How it is stored', ['A model can be a view, a table, an incremental table, or an ephemeral piece that is only pasted into others.']],
      [2, 'Source and ref', ['Raw tables that dbt did not build are named with source(). Everything else uses ref(), which also points to the right schema for development or production.']],
      [4, 'Tests that come with it', ['unique, not_null, accepted_values and relationships. dbt build runs each model and its tests in order.']],
      [5, 'Only what changed', ['The selector state:modified+ builds the changed models and everything after them.']],
      [6, 'Late rows', ['Go back a few days on every run and use a unique key, so late rows are added without copies. A full refresh rebuilds it all.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 7, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['A hundred','SQL files',RED],['One file,','one table',TEAL],['Ref draws','the map',BLUE],['Staging,','then marts',PURPLE],['What has','to be true',GREEN],['Break it here,','not there',ORANGE],['Only the','new rows',YELLOW],['What dbt','gives you',GREEN]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py),nx=P(20,10),ny=100/nx,F=range(100).map(i=>'f'+i);F.forEach(i=>{const n=+i.slice(1);icon(i,'file',...A((n%nx)*62,Math.floor(n/nx)*84,(n%nx)*66,Math.floor(n/nx)*78-160),'',GREY,{w:46,hc:RED,lw:2.4})});fit(0,['f0','f99'],{max:1.15,pad:10});show(F,.2,{gap:.012,up:0});glow(range(10).map(i=>'f'+(i*9+4)),w(0,'order')-.4,1.4,YELLOW);hot('f33',w(0,'column')-.1,RED);[41,56,62,78,87,14].forEach((n,i)=>hot('f'+n,w(0,'break')-.5+i*.12,RED));
// one file, one table
const B=(x,y,px,py)=>spot(1,x,y,px,py);frame('mo',...B(0,0,20,-120),P(560,620),P(320,320),'courier_times.sql',TEAL,{f:P(28,32)});['select courier,','  avg(minutes)','from deliveries','group by courier'].forEach((l,i)=>label('sq'+i,...B(28,84+i*58,50,-32+i*60),l,'#fff',{f:P(30,34),al:'left',w:P(500,560),bold:500}));const t=s.table('t',{x:B(790,0,170,0)[0],y:B(0,70,0,400)[1],title:'courier_times',cols:[['courier',P(180,170),BLUE],['minutes',P(150,160),GREEN]],rows:[['Sara','24'],['Omar','31'],['Lina','27']],h:P(68,72),f:30,hf:P(23,25)});
fit(T(1)-.3,['mo',...t.all],{d:1.6,max:1.15});show('mo',w(1,'file')-.3,{up:0});show(range(4).map(i=>'sq'+i),w(1,'select')-.2,{gap:.12});link('mo',P('t1.0','t0.0'),{side:P('auto','down'),on:w(1,'makes')-.2,col:TEAL,arrow:1,gap:10,pb:P(0,92),off:1e4});t.show(w(1,'table')-.3);glow('mo',w(1,'model')-.2,1.4);
// the map
const N=[['ro','orders',GREY,0,0,0,0],['rc','couriers',GREY,0,0,0,1],['so','stg_orders',BLUE,1,0,1,0],['sc','stg_couriers',BLUE,1,0,1,1],['dl','deliveries',PURPLE,2,0,2,.5],['ct','courier_times',GREEN,3,0,3,0],['da','daily_sales',GREEN,3,0,3,1]],C=(x,y,px,py)=>spot(2,x,y,px,py),bw=P(260,300),bh=P(92,96);N.forEach(([id,n,co,c, ,r,k])=>{const row={ro:0,rc:1,so:0,sc:1,dl:.5,ct:0,da:1}[id];box(id,...C(c*340,60+row*210,10+row*330,-190+c*200),bw,bh,n,co,{f:P(29,32),hc:co})});const E=[['ro','so'],['rc','sc'],['so','dl'],['sc','dl'],['dl','ct'],['dl','da']],ids=N.map(n=>n[0]);
const T2=T(2);box('rf',...C(P(560,0),-110,160,560),P(400,340),P(74,84),"ref('stg_orders')",YELLOW,{f:P(29,29)});fit(T2-.3,[...ids,'rf'],{d:1.6,max:1.1});show(['dl','so'],T2+.1);show('rf',w(2,'ref')-.2);hot('rf',w(2,'ref'),YELLOW);show(ids.filter(x=>!['dl','so'].includes(x)),w(2,'knows')-.4,{gap:.1});E.forEach(([a,b],i)=>link(a,b,{side:P('auto','down'),on:a=='so'?w(2,'ref')+.3:w(2,'needs')-.2+i*.1,col:GREY,arrow:1,gap:6}));cool('rf',w(2,'whole')-1);['ro','rc','so','sc','dl','ct','da'].forEach((x,i)=>glow(x,w(2,'order')-.2+i*.18,.7,YELLOW));
// layers
hide('rf',T(3)-.4);[['1 staging',BLUE,1],['2 put together',PURPLE,2],['3 marts',GREEN,3]].forEach(([n,co,c],i)=>{label('la'+i,...C(c*340+130,-10,0,0),n,co,{f:P(28,28)});});if(WIDE){fit(T(3)-.3,[...ids,'la0'],{max:1.1});show('la0',w(3,'staging')-.2);show('la1',w(3,'together')-.4);show('la2',w(3,'marts')-.2)}glow(['so','sc'],w(3,'staging')-.2,1.5);glow('dl',w(3,'together')-.4,1.5);glow(['ct','da'],w(3,'marts')-.2,2);
// tests
[['r1','never empty',400],['r2','never twice',720]].forEach(([id,n,x],i)=>{box(id,...C(x-20,400,10+i*330,560),P(300,300),P(74,84),n,GREEN,{f:P(29,31)});});fit(T(4)-.2,[...ids,'r1','r2',...(WIDE?['la0']:[])],{max:1.08});show('r1',w(4,'empty')-.2);show('r2',w(4,'twice')-.2);hot('so',w(4,'checks')-.1,GREEN);cool('so',w(4,'true',1)-.4);hot(['so','r2'],w(4,'true',1)-.3,RED);dim(['dl','ct','da'],w(4,'after')-.2,.2);
// a pull request
const T5=T(5);cool(['so','r2'],T5-.5);undim(['dl','ct','da'],T5-.4);hide(['r1','r2'],T5-.4);flip('ro',T5,'orders');hot('sc',w(5,'column')-.2,ORANGE);dim(['ro','rc','so'],w(5,'only')-.1,.25);box('te',...C(400,400,40,560),P(520,570),P(80,90),'test area',ORANGE,{f:P(32,36)});show('te',w(5,'test')-.2);glow(['sc','dl','ct','da'],w(5,'after')-.3,1.3,ORANGE);hot('ct',w(5,'breaks')-.1,RED);flip('te',w(5,'breaks')-.1,'breaks in the test area');hot('te',w(5,'breaks'),RED);
// only new rows
const D=(x,y,px,py)=>spot(3,x,y,px,py);const rr=range(8);rr.forEach(i=>box('i'+i,...D(420,i*46,180,-180+i*62),P(420,420),P(40,54),'',i<7?BLUE:YELLOW));label('mi',...D(300,160,90,30),P('300 million','300 M'),GREY,{f:P(30,32)});if(WIDE){const o=s.I.mi;o.x=o.from.x=o.end.x=D(240,0,0,0)[0]}label('nw',...D(1000,348,390,370),P("+ today's rows","+ today's rows"),YELLOW,{f:P(32,36)});if(!WIDE){const o=s.I.nw;o.y=o.from.y=o.end.y=D(0,0,0,360)[1]}fit(T(6)-.3,['i0','i7','mi','nw'],{d:1.6,max:1.15});show([...rr.slice(0,7).map(i=>'i'+i),'mi'],T(6)+.1,{gap:.05});hot(rr.slice(0,7).map(i=>'i'+i),w(6,'every')-.2,RED,.06);cool(rr.slice(0,7).map(i=>'i'+i),w(6,'only')-.4);dim(rr.slice(0,7).map(i=>'i'+i),w(6,'only')-.1,.35);show(['i7','nw'],w(6,'new')-.2);hot('i7',w(6,'new'),YELLOW);undim(rr.slice(0,7).map(i=>'i'+i),w(6,'rebuild')-.3);glow(rr.map(i=>'i'+i),w(6,'everything')-.2,1.6,GREEN);
// what it gives
const G=(x,y,px,py)=>spot(4,x,y,px,py);box('sl',...G(0,150,150,-160),P(300,360),P(120,120),'your SQL',GREY,{f:P(36,40)});[['order',BLUE],['tests',GREEN],['history',PURPLE]].forEach(([n,co],i)=>{box('g'+i,...G(600,20+i*140,150,60+i*140),P(340,360),P(110,110),n,co,{f:P(36,40)});show('g'+i,w(7,n)-.2);link('sl','g'+i,{side:P('auto',i?'left':'down'),bend:50+i*20,on:w(7,n)-.3,col:co,arrow:1,gap:8})});fit(T(7)-.3,['sl','g0','g2'],{d:1.6,max:1.15,pad:P(20,40)});show('sl',w(7,'sql')-.2);glow('sl',w(7,'takes')-.1,1.3);
      } };
    }
  }
});
