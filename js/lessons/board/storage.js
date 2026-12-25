/* Module 05 storyboards. Each lesson is one board: the same things move from place to place while the voice explains them.
   js/app/board.js plays them; the format is in docs/build-spec.md, section 2b. */
DE_BOARDS({
  // Partitioning: one big pile of locations becomes one folder per day, and a question opens only the folder it needs.
  'partitioning': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0]],
    notes: [
      [1, 'What it costs', ['BigQuery on-demand charges $6.25 for each TiB read, so 30 terabytes is roughly $170 to $190. Other warehouses charge for the time the computers run.']],
      [3, 'Write the filter plainly', ['Filter on the partition column itself. Wrapping it in a function can stop some engines from skipping folders.']],
      [5, 'How big is good', ['A common rule for Delta tables is at least 1 GB in each partition. If a day is smaller than that, use months.']],
      [6, 'What to aim for', ['A few hundred megabytes up to about 1 GB per file works well for most engines.']],
      [7, 'Other names', ['Delta has liquid clustering and Z-order, Iceberg has sort orders, BigQuery and Snowflake have clustering keys. All of them give each file a narrow range.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(2, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['One small','question',YELLOW],['Read','everything',RED],['One folder','for each day',TEAL],['Skip','the rest',GREEN],['Only if you','ask by day',ORANGE],['A folder for','every customer?',RED],['Join the','little files',PURPLE],['Keep it','sorted inside',BLUE],['Look at how','people ask',GREEN]]);
// the pile: 24 files that later move into six folders
const A=(x,y,px,py)=>spot(0,x,y,px,py),F=range(24),f=F.map(i=>'f'+i),rnd=i=>[(i*37%24)/24,(i*53%23)/23];
icon('no','person',...A(-230,130,120,-200),'Noura',YELLOW,{w:P(110,110)});box('qu',...A(-330,280,230,-240),P(210,390),P(72,90),'yesterday?',YELLOW,{f:P(28,34)});
F.forEach(i=>{const [a,b]=rnd(i),p=A(40+a*560,30+b*330,40+a*580,20+b*560);icon(f[i],'file',p[0],p[1],'',GREY,{w:P(58,66),hc:RED,z:1+i%5})});label('tb',...A(320,430,330,680),'30 terabytes',RED,{f:P(34,38)});
fit(0,['no','qu',...f,'tb'],{max:1.15});show('no',.2);show('qu',w(0,'yesterday')-.4);show(f,w(0,'three')-.3,{gap:.03});show('tb',w(0,'thirty')-.2,{up:0});
hot(f,w(1,'open')-.4,RED,.07,.3);label('$',...A(-230,410,460,-95),'> $100',RED,{f:P(38,42)});show('$',w(1,'more')-.1,{up:0});
// folders
const D=['Mon','Tue','Wed','Thu','Fri','Sat'],fx=k=>WIDE?A(20+(k%3)*250,0,0,0)[0]:[0,350][k%2],fy=k=>WIDE?Math.floor(k/3)*225-10:Math.floor(k/2)*250-90,FW=P(236,330),FH=P(206,226);D.forEach((d,k)=>frame('d'+k,fx(k),fy(k),FW,FH,d,TEAL,{f:P(27,31)}));const ds=range(6).map(k=>'d'+k),g=k=>range(4).map(j=>f[k*4+j]);
const T2=T(2);cool(f,T2-.3);hide(['$','tb'],T2-.3);fit(w(2,'folders')-.6,['no','qu',...ds],{max:1.1,pad:10});show(ds,w(2,'folders')-.2,{gap:.08,up:0});range(6).forEach(k=>g(k).forEach((x,j)=>move(x,w(2,'folders')-.1+k*.1,1.1,{x:fx(k)+P(38,60)+j*P(53,70),y:fy(k)+P(120,136)})));glow(ds,w(2,'partitioning')-.1,1.2);glow('d5',w(2,'yesterday')-.1,1.6,YELLOW);
// go straight to one folder
link('qu','d5',{side:P('auto','down'),on:w(3,'straight')-.3,col:GREEN,arrow:1,gap:6,off:T(4)-.4});hot('d5',w(3,'folder')-.2,GREEN);dim([...range(5).flatMap(k=>[...g(k),'d'+k])],w(3,'skips')-.2,.18);label('gb',...A(-225,410,565,-125),'30 GB, < $1',GREEN,{f:P(32,36)});show('gb',w(3,'gigabytes')-.4,{up:0});
// no day in the question
const T4=T(4);cool('d5',T4-.3);undim([...range(5).flatMap(k=>[...g(k),'d'+k])],T4-.3);hide('gb',T4-.3);flip('qu',w(4,'customer')-.4,'Omar?');hot(ds,w(4,'opening')-.2,RED,.12);hot(f,w(4,'opening')-.1,RED,.04,.3);
// a folder for every customer
const B=(x,y,px,py)=>spot(1,x,y,px,py),nx=P(12,7),ny=P(5,8);range(nx*ny).forEach(i=>icon('t'+i,'folder',...B((i%nx)*96,Math.floor(i/nx)*84,40+(i%nx)*102,Math.floor(i/nx)*92),'',ORANGE,{w:P(58,62),hc:RED}));const ts=range(nx*ny).map(i=>'t'+i);label('mi',...B(528,410,345,760),'millions of folders',RED,{f:P(34,38)});
fit(T(5)-.3,[ts[0],ts[ts.length-1],'mi'],{d:1.6,max:1.1,pad:20});show(ts.slice(0,3),w(5,'folder')-.3);show(ts.slice(3),w(5,'millions')-.3,{gap:.012,up:0});show('mi',w(5,'millions')+.3,{up:0});hot(ts,w(5,'opening')-.2,RED,.025,.25);
// little files become a few big ones
const C=(x,y,px,py)=>spot(2,x,y,px,py),sm=range(36);sm.forEach(i=>icon('s'+i,'file',...C((i%6)*70,Math.floor(i/6)*74,150+(i%6)*78,Math.floor(i/6)*80),'',PURPLE,{w:P(48,54),z:1}));const ss=sm.map(i=>'s'+i),bg=[0,1,2];bg.forEach(k=>icon('b'+k,'file',...C(660+k*200,180,130+k*210,700),['8:00','16:00','24:00'][k],GREEN,{w:P(140,150),z:3}));label('mn',...C(175,450,345,480),'over 1,000 files a day',PURPLE,{f:P(30,34)});
fit(T(6)-.3,['s0','s35','b0','b2','mn'],{d:1.6,max:1.1});show(ss,w(6,'arrives')-.3,{gap:.05,up:0});show('mn',w(6,'thousand')-.3,{up:0});ss.forEach((x,i)=>{const k=Math.floor(i/12);move(x,w(6,'joins')-.2+(i%12)*.03+k*.2,1,WIDE?to(2,660+k*200,180,0,0):to(2,0,0,130+k*210,700));move(x,w(6,'joins')+.9+k*.2,.3,{a:0})});show(bg.map(k=>'b'+k),w(6,'joins')+.8,{gap:.2,up:0});flip('mn',w(6,'few')-.1,'3 big files');move('mn',w(6,'few')-.1,.5,WIDE?{x:C(860,0,0,0)[0],y:330}:{});fit(w(6,'few')-.3,['b0','b2','mn'],{max:1.2});glow(bg.map(k=>'b'+k),w(6,'compaction')-.1,1.4);
// sorted inside: each file is a small range
const E=(x,y,px,py)=>spot(3,x,y,px,py);frame('fo',...E(0,60,0,60),P(1080,640),P(300,690),'Saturday',TEAL,{f:P(30,33)});const rg=['1 - 99','100 - 199','200 - 299','300 - 399'];rg.forEach((r,i)=>{box('r'+i,...E(24+i*262,140,40,140+i*142),P(250,560),P(190,124),'?',BLUE,{f:P(32,36)});flip('r'+i,w(7,'sorted')+i*.15,r)});box('cq',...E(380,-90,120,-100),P(320,400),P(84,96),'customer 215?',YELLOW,{f:P(32,36)});fit(T(7)-.3,['fo','cq'],{d:1.6,max:1.1});show(['fo',...range(4).map(i=>'r'+i)],T(7)+.1,{up:0});show('cq',w(7,'range')-.2);dim(['r0','r1','r3'],w(7,'skip')-.2,.18);hot('r2',w(7,'skip')-.1,GREEN);link('cq','r2',{side:P('down','wrap'),bend:50,on:w(7,'skip')-.4,col:GREEN,arrow:1,gap:6});
const c=s.cases('z',...spot(4,0,0,0,0),[[w(8,'always')-.2,P('what they always filter on','always filter on'),'folders: the date',TEAL,w(8,'date')-.4],[w(8,'sort')-.2,'the next thing',P('sort inside','sort inside'),BLUE],[w(8,'keep')-.2,'little files','join into big ones',GREEN]],{a:P(480,300),f:P(28,25)});fit(T(8)-.3,c,{d:1.6,max:1.15});
      } };
    }
  },

  // Lakehouse: files in a folder, and the list that says which of them are the table right now.
  'lakehouse': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [1, 'What the list holds', ['The files of this version, the columns, and the smallest and biggest value of each column in each file, so files can be skipped. Apache Hudi is a third format of this kind.']],
      [2, 'One switch', ['In Iceberg a catalog points at the current metadata file, and a commit changes that pointer in one step. Two writers at once: the second one has to check and try again.']],
      [4, 'Snapshots', ['Each list is a snapshot. You can read an old one by time or by its number.']],
      [5, 'Deletion vectors', ['Iceberg version 3 and Delta store the skipped rows as a tiny bitmap for each file.']],
      [6, 'Set the schedule', ['Expire old snapshots, join small files, and remove files that no list mentions. Do it on a schedule from the first day.']],
      [7, 'Shared by many tools', ['A shared catalog tells every engine which list is the current one.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(2, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['A job dies','in the middle',RED],['A folder','needs a list',TEAL],['All at once,','in one step',GREEN],['If it dies,','nothing happens',GREEN],['Go back','in time',PURPLE],['Delete','one row',ORANGE],['Is it','really gone?',RED],['Lake +','warehouse',TEAL]]);
// the folder, the job that writes, Faisal who reads
const A=(x,y,px,py)=>spot(0,x,y,px,py),fx=i=>WIDE?A(300+i*125,0,0,0)[0]:120+i*160;frame('fo',...A(230,170,30,170),P(510,640),P(200,230),'folder',BLUE);icon('jb','server',...A(20,270,130,560),'job, 2:00',GREY,{w:P(100,100)});icon('fa','person',...A(950,270,540,560),'Faisal',YELLOW,{w:P(100,100)});
range(4).forEach(i=>icon('n'+i,'file',fx(i),A(0,278,0,290)[1],'new '+(i+1),i<2?ORANGE:GREY,{w:P(80,88),f:P(23,25)}));fit(0,['fo','jb','fa'],{max:1.2,pad:10});show(['fo','jb'],.3,{up:0});
link('jb','fo',{side:P('auto','down'),on:w(0,'saving')-.2,col:ORANGE,arrow:1,gap:10,off:T(1)-.4});show('n0',w(0,'four')-.1);show('n1',w(0,'four')+.7);hot('jb',w(0,'dies')-.1,RED);flip('jb',w(0,'dies'),'job died');show('fa',w(0,'faisal')-.3);link('fo','fa',{side:P('auto','down'),on:w(0,'reads')-.2,col:YELLOW,arrow:1,gap:10,off:T(1)-.4});label('wr',...A(950,410,540,690),'wrong total',RED,{f:P(28,30)});show('wr',w(0,'wrong')-.2,{up:0});
// a list next to them
const L=(id,x,y,px,py,name,rows,co)=>{const p=A(x,y,px,py);frame(id,p[0],p[1],P(250,310),P(176,200),name,co,{f:P(26,28)});rows.forEach((r,i)=>label(id+i,p[0]+22,p[1]+P(74,84)+i*P(42,48),r,INKY,{al:'left',f:P(26,28)}));return [id,...rows.map((_,i)=>id+i)]},INKY='#f2f2f0';
range(2).forEach(i=>icon('o'+i,'file',fx(i),A(0,278,0,290)[1],'old '+(i+1),TEAL,{w:P(80,88),f:P(23,25)}));const l1=L('l1',230,-90,30,-110,'list 1',['old 1','old 2'],TEAL),l2=L('l2',490,-90,360,-110,'list 2',['old 1, old 2','new 1 to 4'],GREEN);
hide(['n0','n1','wr','fa','jb'],T(1)-.3);show(['o0','o1'],T(1)+.1);fit(T(1)-.3,['fo',...l1,...l2],{max:1.2,pad:10});hot(['o0','o1'],w(1,'fine')-.2,GREEN);cool(['o0','o1'],w(1,'fine')+1);show(l1,w(1,'list')-.2,{up:0});link('l1','fo',{side:'down',on:w(1,'next')-.1,col:TEAL,arrow:1,gap:4,d:.6});glow('l1',w(1,'format')-.2,1.6);
// the same job: files first, then a new list, then the switch
const T2=T(2);cool('jb',T2-.6);flip('jb',T2-.6,'job');box('tb',...A(-60,-50,190,-290),P(200,310),P(80,84),'the table',YELLOW,{f:P(30,32)});fit(T2-.2,['fo',...l1,...l2,'jb','fa','tb'],{max:1.1});show('jb',T2+.1);show('fa',T2+.3);show('tb',T2+.4);link('tb','l1',{side:P('auto','down'),on:T2+.6,col:YELLOW,arrow:1,gap:4,off:w(2,'switches')-.1});
if(WIDE)range(2).forEach(i=>move('o'+i,T2,.6,{x:fx(0)-20+i*78,w:62}));else range(2).forEach(i=>move('o'+i,T2,.6,{x:80+i*96,w:70}));range(4).forEach(i=>{const id='m'+i;icon(id,'file',WIDE?fx(0)+145+i*78:275+i*96,A(0,278,0,290)[1],'new '+(i+1),GREEN,{w:P(62,70),f:P(19,21)});show(id,w(2,'writes')-.1+i*.35)});['o0','o1'].forEach(o=>s.I[o].f=P(19,21));
dim(range(4).map(i=>'m'+i),w(2,'nobody')-.1,.35);undim(range(4).map(i=>'m'+i),w(2,'four')-.2);show(l2,w(2,'new')-.2,{up:0});link('l2','fo',{side:'down',on:w(2,'new'),col:GREEN,arrow:1,gap:4,d:.6});link('tb','l2',{side:P('auto','down'),on:w(2,'switches'),col:YELLOW,arrow:1,gap:4,off:T(3)-.3});dim(l1,w(2,'switches')+.1,.35);hot('l2',w(2,'switches')+.2,GREEN);
// it dies halfway: the table still points at the old list
const T3=T(3),nw=range(4).map(i=>'m'+i);cool('l2',T3-.3);hide(l2,T3-.3);hide(['m2','m3'],T3-.2);undim(l1,T3-.3);dim(['m0','m1'],T3,.3);hot('jb',w(3,'dies')-.1,RED);flip('jb',w(3,'dies'),'job died');link('tb','l1',{side:P('auto','down'),on:T3-.2,col:YELLOW,arrow:1,gap:4,off:T(5)-.4});glow('l1',w(3,'points')-.1,1.4,TEAL);link('tb','fa',{side:P('down','wrap'),bend:60,on:w(3,'faisal')-.3,col:YELLOW,gap:10,arrow:1,off:T(4)-.4});glow('fa',w(3,'sees'),1.4,GREEN);glow(['o0','o1'],w(3,'complete')-.3,1.4,GREEN);
// old lists stay
const T4=T(4);cool('jb',T4-.3);hide(['jb','fa'],T4-.3);show(l2,T4,{up:0});undim(nw,T4);const wk=[['last week',P(355,96),TEAL],['today',P(615,614),GREEN]];wk.forEach(([n,x,co],i)=>{label('wk'+i,WIDE?A(x,0,0,0)[0]:x,A(0,-116,0,-136)[1],n,co,{f:P(26,28)})});fit(T4-.2,['fo',...l1,...l2,'tb','wk0'],{max:1.15});show('wk1',T4+.2,{up:0});show('wk0',w(4,'last')-.2,{up:0});glow(['l1','o0','o1'],w(4,'last'),1.8,PURPLE);hot(['l2',...nw],w(4,'bad')-.1,RED);cool(['l2',...nw],w(4,'travel')+.6);glow('l1',w(4,'back',0)-.1,1.6,GREEN);
// skip row seven
const B=(x,y,px,py)=>spot(1,x,y,px,py);frame('ff',...B(0,0,40,-60),P(420,440),P(470,540),'file',BLUE,{f:P(28,32)});const rw=[['5','Lina'],['6','Fahad'],['7','Omar'],['8','Huda']];rw.forEach(([a,b],i)=>{box('ra'+i,...B(24,64+i*98,66,16+i*112),P(100,110),P(84,96),a,BLUE,{f:32});box('rb'+i,...B(132,64+i*98,184,16+i*112),P(262,270),P(84,96),b,ORANGE,{f:32})});box('no',...B(560,240,130,530),P(280,440),P(100,110),'skip row 7',RED,{f:P(32,36)});icon('cl','file',...B(1010,250,330,790),'new file',GREEN,{w:P(140,130)});
const rs=range(4).flatMap(i=>['ra'+i,'rb'+i]);fit(T(5)-.3,['ff','no','cl'],{d:1.6,max:1.1});show(['ff',...rs],T(5)+.1,{up:0,gap:.04});glow(['ra2','rb2'],w(5,'one')-.2,1.6,RED);show('no',w(5,'note')-.2);link('no','rb2',{side:P('auto','wrap'),bend:50,on:w(5,'says')-.2,col:RED,arrow:1,gap:4});dim(['ra2','rb2'],w(5,'readers')-.1,.25);link('no','cl',{side:P('auto','down'),on:w(5,'cleanup')-.3,col:GREEN,arrow:1,gap:10});show('cl',w(5,'writes')-.2,{up:0});
// still on the disk
undim(['ra2','rb2'],w(6,'still')-.3);hot(['ra2','rb2'],w(6,'still')-.1,RED);flip('no',w(6,'still')-.1,WIDE?'still on disk':'still on the disk');hide(['ff',...rs],w(6,'remove')-.1,.9);fit(w(6,'only')-.4,['no','cl'],{max:1.25});flip('no',w(6,'gone')-.3,'really gone');glow(['no','cl'],w(6,'gone'),2,GREEN);
// one table, many tools
const C=(x,y,px,py)=>spot(2,x,y,px,py);frame('ho',...C(380,60,150,140),P(360,360),P(330,330),'lakehouse',TEAL,{f:P(30,32)});box('hl',...C(410,130,180,216),P(300,300),P(90,94),'the list',GREEN,{f:P(30,32)});range(3).forEach(i=>icon('hf'+i,'file',...C(460+i*100,300,230+i*100,390),'',BLUE,{w:P(76,78)}));[['Spark','bolt',ORANGE,0,225,330,-60],['Trino','chart',PURPLE,1090,110,170,650],['Snowflake','chart',BLUE,1090,350,490,650]].forEach(([n,ic,co,x,y,px,py],i)=>{icon('e'+i,ic,...C(x+20,y,px,py),n,co);const k=w(7,n.toLowerCase());show('e'+i,k-.2);link(i?'ho':'e0',i?'e'+i:'ho',{side:P('auto','down'),on:k,col:co,arrow:1,gap:10})});
fit(T(7)-.3,['ho','e0','e1','e2'],{d:1.6,max:1.1,pad:20});show(['ho','hl','hf0','hf1','hf2'],T(7)+.1,{up:0});glow(['hf0','hf1','hf2'],w(7,'files',1)-.1,1.3);glow('hl',w(7,'tables')-.2,1.3);glow('ho',w(7,'lakehouse')-.1,2);
      } };
    }
  },

  // Inside a cloud warehouse: one busy machine is split into storage and groups of computers, and the groups share the work.
  'mpp-warehouse': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [2, 'What they are called', ['Snowflake calls a group of computers a virtual warehouse. Redshift and Databricks have clusters. BigQuery hides them and gives you slots.']],
      [4, 'When parts must meet', ['A join or a group by may need rows that sit on different machines, so they travel over the network first. That is the shuffle.']],
      [5, 'The pieces', ['Snowflake calls them micro-partitions, 50 to 500 MB before compression, and keeps the smallest and biggest value of every column.']],
      [6, 'Up or out', ['A bigger size makes one heavy query faster (up). More clusters of the same size let more people in at once (out). Snowflake bills per second, with a minimum of 60 seconds each time it starts.']],
      [7, 'What is charged', ['On-demand BigQuery charges for the bytes in every column and partition the query touches. Snowflake charges for time instead, and there a limit can finish early.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 7, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['One database,','everybody waits',RED],['A bigger','machine?',ORANGE],['Split it','in two',TEAL],['Everyone gets','their own',GREEN],['Many machines,','one answer',PURPLE],['Skip','most of it',BLUE],['Bigger, more,','or off',YELLOW],['Limit ten','is not cheap',RED]]);
// one machine between the load and the people
const A=(x,y,px,py)=>spot(0,x,y,px,py);icon('jb','file',...A(20,190,130,-60),'loading',ORANGE);icon('pp','person',...A(980,190,530,-60),'300 people',YELLOW);icon('sv','server',...A(500,190,330,270),'one database',RED,{w:P(170,170),col:TEAL,hc:RED});box('se',...A(870,340,190,440),P(220,280),P(74,84),'45 seconds',RED,{f:P(28,32)});
fit(0,['jb','pp','sv','se'],{max:1.15,pad:20});show(['sv'],.2);show('jb',w(0,'loading')-.3);link('jb','sv',{side:P('auto','down'),on:w(0,'loading'),col:ORANGE,gap:12,flow:[{on:w(0,'loading')+.4,col:ORANGE,v:.6}],off:T(2)-.4});show('pp',w(0,'three')-.2);link('pp','sv',{side:P('auto','down'),on:w(0,'open')-.2,col:YELLOW,gap:12,flow:[{on:w(0,'open'),col:YELLOW,n:5,v:.3}],off:T(2)-.4});hot('sv',w(0,'waits')-.3,RED);show('se',w(0,'forty')-.2,{up:0});
cool('sv',T(1)-.2);move('sv',w(1,'bigger')-.1,.8,{w:P(240,230)});hot('sv',w(1,'fight')-.4,RED);
// the data stays, the computers move out
const T2=T(2);move('sv',T2,.5,{a:0});hide('se',T2);icon('db','db',...A(500,400,330,560),'storage',BLUE,{w:P(140,140)});frame('g0',...A(210,80,20,170),P(250,300),P(180,180),'group 1',ORANGE,{f:P(26,29)});frame('g1',...A(540,80,370,170),P(250,300),P(180,180),'group 2',YELLOW,{f:P(26,29)});range(2).forEach(k=>range(2).forEach(j=>icon(`c${k}${j}`,'server',...A(275+k*330+j*120,176,95+k*350+j*140,276),'',k?YELLOW:ORANGE,{w:P(76,84)})));const gs=k=>['g'+k,`c${k}0`,`c${k}1`];
fit(T2-.2,['jb','pp','db','g0','g1'],{max:1.15,pad:10});show('db',w(2,'data')-.3);show(gs(0),w(2,'computers')-.2,{up:0});link('g0','db',{side:'down',on:w(2,'separate')-.1,col:BLUE,gap:8});show(gs(1),w(2,'many')-.1,{up:0});link('g1','db',{side:'down',on:w(2,'same')-.4,col:BLUE,gap:8});glow('db',w(2,'same')-.1,1.4);
link('jb','g0',{side:P('auto','down'),on:w(3,'loading')-.1,col:ORANGE,gap:8,flow:[{on:w(3,'loading')+.5,col:ORANGE,v:.6,off:T(4)-1}],off:T(4)-.3});link('pp','g1',{side:P('auto','down'),on:w(3,'dashboards')-.2,col:YELLOW,gap:8,flow:[{on:w(3,'dashboards')+.4,col:YELLOW,v:.8,off:T(4)-1}],off:T(4)-.3});box('s2',...A(870,340,430,500),P(220,250),P(74,84),'2 seconds',GREEN,{f:P(28,32)});show('s2',w(3,'two')-.4,{up:0});hot('s2',w(3,'two'),GREEN);
// one group: every machine adds up its part
const B=(x,y,px,py)=>spot(1,x,y,px,py),n=[['$210',BLUE],['$180',ORANGE],['$240',PURPLE],['$170',TEAL]];n.forEach(([v,co],i)=>{icon('w'+i,'server',...B(i*230+90,190,90+i*180,240),'',co,{w:P(110,100)});range(3).forEach(j=>box(`p${i}${j}`,...B(i*230+10,-60+j*46,20+i*180,-30+j*54),P(160,140),P(38,44),'',co));box('v'+i,...B(i*230+10,280,20+i*180,340),P(160,140),P(66,72),v,co,{f:P(30,31)})});box('to',...B(265,440,150,560),P(320,360),P(90,100),'total: $800',GREEN,{f:P(34,38)});const ps=n.flatMap((_,i)=>range(3).map(j=>`p${i}${j}`));
fit(T(4)-.3,['p00','v3','to','w0'],{d:1.6,max:1.1});show(range(4).map(i=>'w'+i),T(4)+.1);show(ps,w(4,'part')-.4,{gap:.05});range(4).forEach(i=>{range(3).forEach(j=>move(`p${i}${j}`,w(4,'adds')+.1+i*.1+j*.1,.6,{y:B(0,170,0,220)[1],a:0}));show('v'+i,w(4,'own')+.2+i*.1);link('v'+i,'to',{side:'down',on:w(4,'put')-.2+i*.08,col:n[i][1],gap:6})});show('to',w(4,'answers')-.1,{up:0});glow(['to',...range(4).map(i=>'w'+i)],w(4,'parallel')-.6,1.6);
// pieces that remember their dates
const C=(x,y,px,py)=>spot(2,x,y,px,py),mo=[['Aug 1','Aug 31'],['Sep 1','Sep 30'],['Oct 1','Oct 31'],['Nov 1','Nov 30']];mo.forEach(([a,b],i)=>{frame('m'+i,...C(i*270,60,(i%2)*340,40+Math.floor(i/2)*300),P(256,322),P(240,270),'piece '+(i+1),BLUE,{f:P(26,29)});box('ma'+i,...C(i*270+20,120,(i%2)*340+22,112+Math.floor(i/2)*300),P(216,278),P(70,78),a,TEAL,{f:P(28,32)});box('mb'+i,...C(i*270+20,204,(i%2)*340+22,204+Math.floor(i/2)*300),P(216,278),P(70,78),b,ORANGE,{f:P(28,32)})});box('nq',...C(368,-80,150,-110),P(330,360),P(84,96),'November?',YELLOW,{f:P(32,36)});
fit(T(5)-.3,['m0','m3','nq'],{d:1.6,max:1.1});show(range(4).map(i=>'m'+i),w(5,'cut')-.2,{up:0});show(range(4).map(i=>'ma'+i),w(5,'smallest')-.2);show(range(4).map(i=>'mb'+i),w(5,'biggest')-.2);show('nq',w(5,'november')-.3);dim(range(3).flatMap(i=>['m'+i,'ma'+i,'mb'+i]),w(5,'ends')-.1,.18);hot('m3',w(5,'never')-.3,GREEN);
const c=s.cases('z',...spot(3,0,0,0,0),[[w(6,'heavy')-.4,'one heavy question','bigger computers',ORANGE,w(6,'bigger')-.2],[w(6,'many')-.2,'too many people','more groups',YELLOW,w(6,'groups')-.4],[w(6,'nobody')-.1,'nobody is asking','switch it off',GREEN,w(6,'switch')-.1]]);fit(T(6)-.3,c,{d:1.6,max:1.15});
// limit ten still reads it all
const D=(x,y,px,py)=>spot(4,x,y,px,py),cl=[['id',GREY],['name',GREY],['city',GREY],['date',YELLOW],['amount',GREEN]];cl.forEach(([n,co],i)=>{label('ch'+i,...D(i*160+72,-24,i*132+62,-24),n,co,{f:P(26,28)});range(5).forEach(r=>box(`q${i}${r}`,...D(i*160,r*62,i*132,r*80),P(148,122),P(54,70),'',co))});const all=cl.flatMap((_,i)=>range(5).map(r=>`q${i}${r}`));box('li',...D(860,40,170,450),P(260,320),P(84,96),'limit 10',YELLOW,{f:P(32,36)});label('rb',...D(990,190,330,600),'reads everything',RED,{f:P(28,34)});
fit(T(7)-.3,['ch0','q04','q44','li','rb'],{d:1.6,max:1.15});show([...cl.map((_,i)=>'ch'+i),...all],T(7)+.1,{gap:.02,up:0});show('li',w(7,'limit')-.2);hot(all,w(7,'whole')-.4,RED,.02);show('rb',w(7,'read')-.1,{up:0});cool(all,w(7,'ask')-.4);dim([...range(3).flatMap(i=>['ch'+i,...range(5).map(r=>`q${i}${r}`)]),...[3,4].flatMap(i=>[0,1,2].map(r=>`q${i}${r}`))],w(7,'columns')-.1,.15);hot([3,4].flatMap(i=>[3,4].map(r=>`q${i}${r}`)),w(7,'days')-.2,GREEN);flip('rb',w(7,'need')-.4,'reads only this');hot('rb',w(7,'need')-.4,GREEN);flip('li',w(7,'columns')-.1,'2 columns');
      } };
    }
  },

  // Replication: Huda's hundred dollars on one server, then on copies, and what happens when the copies disagree.
  'replication-cap': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [1, 'What is sent', ['Usually the write-ahead log: the replicas replay the same changes in the same order.']],
      [2, 'The name for it', ['This is replication lag. Watch it, because it grows under load.']],
      [3, 'Read your own writes', ['You can also remember the position of the last write and use a replica only when it has caught up.']],
      [4, 'Two numbers to agree on', ['RPO is how much data you may lose, RTO is how long you may be down. Here that is about 1 second and 30 seconds.']],
      [6, 'Without a primary', ['Cassandra and others keep each key on several machines. With 3 copies, write to 2 and read from 2, and every read meets at least one fresh copy.']],
      [7, 'Even without a cut', ['On a normal day you still trade speed against consistency. That longer version of the idea is called PACELC.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(2, 0) + 7, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['One server,','one risk',RED],['Keep','copies',TEAL],['The copy is','a moment late',ORANGE],['Read your','own writes',GREEN],['A replica','takes over',PURPLE],['Wait for','the copy',BLUE],['The cable','is cut',RED],['What hurts','more?',YELLOW]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py),bal=(id,x,y,px,py,v,co)=>box(id,...A(x,y,px,py),P(170,190),P(72,80),v,co,{f:P(32,34)});
icon('hu','person',...A(0,190,330,-230),'Huda',YELLOW,{w:P(120,116)});icon('s0','server',...A(480,190,330,110),'server',TEAL,{w:P(140,136)});bal('b0',395,300,440,70,'$0',TEAL);
fit(0,['hu','s0','b0'],{max:1.2,pad:P(30,60)});show('hu',.2);show(['s0','b0'],.6);link('hu','s0',{side:P('auto','down'),on:w(0,'adds')-.2,col:YELLOW,arrow:1,gap:12,dots:[[w(0,'hundred')-.2,YELLOW]],off:T(2)-.3});flip('b0',w(0,'saved')-.2,'$100');glow('b0',w(0,'saved')-.2,1.2);hot(['s0','b0'],w(0,'dies')-.1,RED);flip('b0',w(0,'dollars',1)-.4,'gone');
// two replicas
const T1=T(1);cool(['s0','b0'],T1-.3);flip('b0',T1-.3,'$100');flip('s0',w(1,'primary')-.2,'primary');[['r0',50],['r1',330]].forEach(([r,y],i)=>{icon(r,'server',...A(980,y,110+i*440,480),'replica',BLUE,{w:P(110,120)});bal('b'+(i+1),1060,y-36,15+i*440,590,'$100',BLUE);link('s0',r,{side:P('auto','down'),on:w(1,'sends')-.3+i*.1,col:TEAL,arrow:1,gap:12,dots:[[w(1,'sends')+.4+i*.1,TEAL]],pa:P(0,50),off:T(6)-.5})});
fit(T1-.2,['hu','s0','r0','r1','b0','b1','b2'],{max:1.15});show(['r0','r1'],w(1,'copies')-.2,{gap:.15});show(['b1','b2'],w(1,'change')-.1,{gap:.1,up:0});glow('s0',w(1,'primary')-.1,1.2);glow(['r0','r1'],w(1,'answer')-.1,1.6);
// the copy is late
const T2=T(2);['b0','b1','b2'].forEach(b=>flip(b,T2-.2,'$0'));link('hu','s0',{side:P('auto','down'),on:w(2,'adds')-.3,col:YELLOW,arrow:1,gap:12,dots:[[w(2,'adds'),YELLOW,0,.8]],off:w(2,'reads')-.3});flip('b0',w(2,'money')-.1,'$100');link('hu','r0',{side:P('auto','left'),bend:60,on:w(2,'reads')-.1,col:RED,gap:12,dots:[[w(2,'replica')-.1,RED,1]],off:T(3)-.3,arrow:0});hot('b1',w(2,'old')-.1,RED);icon('th','ask',...A(0,30,470,-240),'',RED,{w:P(80,80)});show('th',w(2,'failed')-.3,{up:0});
// read from the primary for a moment
const T3=T(3);hide('th',T3-.2);link('hu','s0',{side:P('auto','down'),on:w(3,'read')-.2,col:GREEN,gap:12,dots:[[w(3,'data')-.1,GREEN,1]],off:T(4)-.3});hot('b0',w(3,'primary')-.2,GREEN);icon('ot','person',...A(640,430,330,760),'others',ORANGE,{w:P(90,100)});fit(T3+.1,['hu','s0','r0','r1','b0','b1','b2','ot'],{max:1.15});show('ot',w(3,'everyone')-.2);['r0','r1'].forEach((r,i)=>link('ot',r,{side:P('auto','down'),on:w(3,'replicas')-.4,col:ORANGE,gap:10,off:T(4)-.3,pb:P(0,130)}));flip('b1',w(3,'everyone'),'$100');flip('b2',w(3,'everyone')+.1,'$100');cool('b1',w(3,'everyone'));
// failover
const T4=T(4);hide('ot',T4-.2);cool('b0',T4-.3);flip('b0',T4-.2,'$130');hot(['s0','b0'],w(4,'dies')-.1,RED);dim(['s0','b0'],w(4,'one')-.1,.25);hot(['r0','b1'],w(4,'takes')-.1,PURPLE);flip('r0',w(4,'takes'),'primary');link('hu','r0',{side:P('auto','left'),bend:60,on:w(4,'back')-.4,col:GREEN,arrow:1,gap:12,off:T(5)-.3});label('se',...A(740,125,330,300),'30 seconds',YELLOW,{f:P(30,34)});if(!WIDE){s.I.se.x=s.I.se.from.x=s.I.se.end.x=330;s.I.se.y=s.I.se.from.y=s.I.se.end.y=460}show('se',w(4,'thirty')-.2,{up:0});label('lo',...A(690,430,330,340),'last $30: lost',RED,{f:P(30,34)});if(!WIDE){s.I.lo.x=s.I.lo.from.x=s.I.lo.end.x=330;s.I.lo.y=s.I.lo.from.y=s.I.lo.end.y=530;s.I.lo.s='lost: $30'}show('lo',w(4,'last')-.2,{up:0});
// wait for the copy
const T5=T(5);hide(['se','lo'],T5-.3);cool(['s0','b0','r0','b1'],T5-.4);undim(['s0','b0'],T5-.3);flip('r0',T5-.3,'replica');['b0','b1','b2'].forEach(b=>flip(b,T5-.2,'$130'));dim(['r1','b2'],T5,.3);link('hu','s0',{side:P('auto','down'),on:T5,col:YELLOW,gap:12,arrow:1,off:T(6)-.5,dots:[[w(5,'primary')-.1,YELLOW,0,.8],[w(5,'has')+.2,GREEN,1,.8]]});flip('b0',w(5,'primary')+.5,'$180');glow('b0',w(5,'wait'),1.8,ORANGE);flip('b1',w(5,'second')+.1,'$180');glow('b1',w(5,'second')+.1,1.4,GREEN);label('dn',...A(230,120,200,-90),'done',GREEN,{f:P(32,36)});show('dn',w(5,'has')+.8,{up:0});label('sl',...A(480,420,330,280),'a little slower',ORANGE,{f:P(30,34)});if(!WIDE){s.I.sl.x=s.I.sl.from.x=s.I.sl.end.x=120;s.I.sl.y=s.I.sl.from.y=s.I.sl.end.y=110;s.I.sl.s='a little\nslower'}show('sl',w(5,'slower')-.4,{up:0});
// the cable
const B=(x,y,px,py)=>spot(1,x,y,px,py);[['L','data center A',150,150,-130],['R','data center B',950,150,290]].forEach(([k,n,x,y,py],i)=>{icon('c'+k,'server',...B(x,y,330,py),n,[TEAL,PURPLE][i],{w:P(150,140)});});box('m1',...B(20,300,100,40-40+40),P(260,460),P(76,84),'takes writes',TEAL,{f:P(28,32)});box('m2',...B(820,300,100,460),P(260,460),P(76,84),'takes writes',PURPLE,{f:P(28,32)});if(!WIDE)['m1'].forEach(m=>{const y=B(0,0,0,20)[1];s.I[m].y=s.I[m].from.y=s.I[m].end.y=y});icon('cu','cross',...B(550,150,560,150),'',RED,{w:P(110,90)});
box('o1',...B(20,420,20,620),P(520,620),P(84,92),'stop one side: correct',GREEN,{f:P(29,33)});box('o2',...B(560,420,20,730),P(520,620),P(84,92),'keep both: fix later',ORANGE,{f:P(29,33)});fit(T(6)-.3,['cL','cR','m1','m2','o1','o2'],{d:1.6,max:1.1});show(['cL','cR','m1','m2'],w(6,'servers')-.3);link('cL','cR',{side:P('auto','wrap'),bend:P(0,90),on:w(6,'fine')-.2,col:TEAL,gap:10,d:.6,off:w(6,'cut')+.1});show('cu',w(6,'cut')-.1,{up:0});
flip('m2',w(6,'stop')-.1,'stopped');hot('m2',w(6,'stop'),RED);show('o1',w(6,'correct')-.4);flip('m2',w(6,'keep')-.1,'takes writes');cool('m2',w(6,'keep')-.1);show('o2',w(6,'fix')-.4);glow('cu',w(6,'cap')-.2,1.5);
const c=s.cases('z',...spot(2,0,0,0,0),[[w(7,'hudas')-.2,"Huda's money",'stop, be correct',GREEN,w(7,'stop')-.1],[w(7,'likes')-.2,'likes on a photo','keep going',ORANGE,w(7,'keep')-.1]]);label('zz',spot(2,495,0,335,0)[0],spot(2,0,300,0,340)[1],'wrong, or closed?',YELLOW,{f:P(36,38)});fit(T(7)-.3,[...c,'zz'],{d:1.6,max:1.15});show('zz',w(7,'wrong')-.2,{up:0});
      } };
    }
  },

  // Cloud cost: a seventy thousand dollar bill gets names, and then loses the parts nobody needed.
  'cost-optimization': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0]],
    notes: [
      [1, 'Tags', ['Tag every warehouse, job and bucket with a team and an environment. Then cost each query from the query history.']],
      [2, 'Switching off', ['Snowflake has auto-suspend, Databricks has auto-termination. Add an alert on the budget as well.']],
      [3, 'Match the refresh to the data', ['Refreshing more often than the data changes only repeats the same answer. An incremental summary table reads just the new rows.']],
      [4, 'Before you archive', ['Archive storage is cheap to keep and slow or costly to read back. Keep what the law asks for, and delete the rest.']],
      [6, 'Steady work', ['For work that runs all day, committed capacity is cheaper than paying on demand.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(1, 0) + 8, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['The bill','went up',RED],['Put a name','on everything',TEAL],['Running','for nobody',ORANGE],['The same question,','all day',BLUE],['Old files,','expensive place',PURPLE],['Nobody','noticed',GREEN],['It creeps','back',YELLOW]]);
// two bars; the second one is made of named parts
const A=(x,y,px,py)=>spot(0,x,y,px,py),U=P(6,8.4),B0=P(420,500);box('la',...A(0,B0-50*U,60,B0-50*U),P(230,230),50*U,'$50,000',TEAL,{f:P(34,36)});box('th',...A(340,B0-70*U,370,B0-70*U),P(230,230),70*U,'$70,000',RED,{f:P(34,36)});label('l0',...A(115,B0+34,175,B0+40),'last month',GREY);label('l1',...A(455,B0+34,485,B0+40),'this month',GREY);
show(['la','l0'],w(0,'last')-.2);show(['th','l1'],w(0,'this')-.2);icon('fa','ask',...A(700,200,330,-190),'why?',YELLOW,{w:P(110,90)});fit(0,['la','th','l0','l1','fa'],{max:1.15});show('fa',w(0,'why')-.2,{up:0});
// the parts
const pt=[['etl','loading',22,TEAL],['oth','other',18,GREY],['sto','old logs',4,PURPLE],['das','dashboard',15,BLUE],['tst','test warehouse',11,ORANGE]];const PX=A(P(340,0),0,60,0)[0],PW=P(560,540);let y=A(0,B0,0,B0)[1];const h=n=>Math.max(n*U,P(44,52));let tot=0;const ids=[];pt.forEach(([id,n,v,co])=>{y-=h(v)+5;box(id,PX,y,PW,h(v),n,co,{f:P(28,31),al:'left',pad:22});box(id+'$',PX+PW+8,y,P(170,130),h(v),'$'+v+(WIDE?',000':'k'),co,{f:P(28,30)});ids.push(id,id+'$')});
const T1=T(1);hide(['la','l0','fa','l1'],w(1,'first',1)-.5);glow('th',w(1,'guessing')-.4,1.2,RED);move('th',w(1,'name')-.4,.9,{x:PX,w:PW,y});fit(w(1,'name')-.4,[...ids],{max:1.15});move('th',w(1,'team')-.3,.6,{a:0});show(ids,w(1,'team')-.2,{gap:.07,up:0});hot(['tst','tst$','das','das$'],w(1,'two')-.1,RED);
// the test warehouse runs all weekend
const C=(x,y,px,py)=>spot(1,x,y,px,py),d=['Thu','Fri','Sat','Sun'];d.forEach((n,i)=>{label('dl'+i,...C(i*250+115,-26,85+i*165,-30),n,GREY);box('dy'+i,...C(i*250,0,8+i*165,0),P(238,155),P(120,150),i?'nobody':'on',ORANGE,{f:P(30,31),hc:i?RED:ORANGE})});box('of',...C(260,210,75,250),P(470,520),P(90,100),'off after 1 quiet minute',GREEN,{f:P(28,31)});label('s1',...C(495,380,335,440),'- $11,000',GREEN,{f:P(46,50),bold:700});
fit(T(2)-.3,['dl0','dl3','dy0','dy3','of','s1'],{d:1.6,max:1.15});d.forEach((_,i)=>show(['dl'+i,'dy'+i],i?w(2,'weekend')-.4+i*.2:w(2,'thursday')-.3,{up:0}));hot(['dy1','dy2','dy3'],w(2,'nobody')-.2,RED,.12);show('of',w(2,'switch')-.2);dim(['dy1','dy2','dy3'],w(2,'off')+.2,.2);d.slice(1).forEach((_,i)=>flip('dy'+(i+1),w(2,'off')+.1+i*.1,'off'));show('s1',w(2,'eleven')-.2,{up:0});
// a dashboard that asks every five minutes
const D=(x,y,px,py)=>spot(2,x,y,px,py);icon('or','db',...D(60,130,130,420),'all orders',BLUE,{w:P(150,130)});icon('dh','chart',...D(1000,130,330,-90),'dashboard',YELLOW,{w:P(140,130)});label('e5',...D(530,60,530,90),'every 5 minutes',RED,{f:P(30,29)});box('su',...D(430,280,350,560),P(240,290),P(96,100),'summary',GREEN,{f:P(32,34)});if(!WIDE){s.I.su.y=s.I.su.from.y=s.I.su.end.y=D(0,0,0,370)[1]}label('s2',...D(530,450,330,600),'- $15,000',GREEN,{f:P(46,50),bold:700});
fit(T(3)-.3,['or','dh','su','s2','e5'],{d:1.6,max:1.15});show('dh',w(3,'dashboard')-.2);show('or',w(3,'whole')-.3);link('or','dh',{side:P('auto','down'),on:w(3,'reads')-.1,col:RED,gap:14,flow:[{on:w(3,'reads')+.3,off:w(3,'build')-.4,col:RED,n:6,v:.7}],off:w(3,'build')-.2});show('e5',w(3,'five')-.2,{up:0});flip('e5',w(3,'hour')-.2,'changes hourly');move('e5',w(3,'summary')-.4,.5,{a:0});show('su',w(3,'summary')-.2);link('or','su',{side:'auto',on:w(3,'summary'),col:BLUE,arrow:1,gap:10});link('su','dh',{side:P('auto','down'),on:w(3,'reads',1)-.3,col:GREEN,arrow:1,gap:10});show('s2',w(3,'fifteen')-.2,{up:0});
// old logs move down to cheaper places
const E=(x,y,px,py)=>spot(3,x,y,px,py),pl=[['fast, expensive',RED],['30 days: cheaper',YELLOW],['1 year: archive',GREEN]];pl.forEach(([n,co],i)=>frame('pl'+i,...E(i*350,i*50,40,i*250-60),P(330,590),P(230,220),n,co,{f:P(27,31)}));range(3).forEach(i=>icon('lg'+i,'file',...E(75+i*92,130,180+i*150,60),'',PURPLE,{w:P(74,88)}));const lg=range(3).map(i=>'lg'+i);label('s3',...E(510,440,335,740),'- $2,000',GREEN,{f:P(46,50),bold:700});
fit(T(4)-.3,['pl0','pl2','s3'],{d:1.6,max:1.15});show('pl0',T(4)+.1,{up:0});show(lg,w(4,'logs')-.2);hot('pl0',w(4,'expensive')-.2,RED);show('pl1',w(4,'thirty')-.3,{up:0});lg.forEach((l,i)=>{move(l,w(4,'move')+i*.1,1,WIDE?to(3,425+i*92,180,0,0):to(3,0,0,180+i*150,310));move(l,w(4,'archive')-.2+i*.1,1,WIDE?to(3,775+i*92,230,0,0):to(3,0,0,180+i*150,560))});show('pl2',w(4,'year')-.2,{up:0});show('s3',w(4,'two')-.2,{up:0});
// forty two
const G=(x,y,px,py)=>spot(4,x,y,px,py);[['70',RED,'before'],['42',GREEN,'now']].forEach(([v,co,n],i)=>{const H=+v*U;box('z'+i,...G(i*360,B0-H,60+i*310,B0-H),P(260,230),H,'$'+v+',000',co,{f:P(34,36)});label('zl'+i,...G(i*360+130,B0+34,175+i*310,B0+40),n,GREY)});box('rp',...G(740,240,60,-220),P(330,540),P(96,100),'same reports',TEAL,{f:P(32,36)});fit(T(5)-.3,['z0','z1','zl0','zl1','rp'],{d:1.6,max:1.15});show(['z0','zl0'],T(5)+.1);show(['z1','zl1'],w(5,'forty')-.2);show('rp',w(5,'reports')-.2);hot('z1',w(5,'stopped')-.2,GREEN);
const c=s.cases('y',...spot(5,0,0,0,0),[[w(6,'every')-.2,'every week','top 10 queries',ORANGE,w(6,'ten')-.1],[w(6,'team')-.2,'every team','budget + warning',BLUE,w(6,'budget')-.1],[w(6,'hear')-.2,'you hear about it','on Tuesday',GREEN,w(6,'tuesday')-.2]]);fit(T(6)-.3,c,{d:1.6,max:1.15});
      } };
    }
  },

  // NoSQL models: three shapes of data leave the phone and each one gets a home that fits it.
  'nosql-models': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0]],
    notes: [
      [1, 'Examples', ['Redis and DynamoDB are often used this way. Values can expire by themselves, which suits carts and sessions.']],
      [2, 'Embed or reference', ['Embed what you read together. Keep a reference to what changes on its own, or is shared by many documents. MongoDB limits one document to 16 MB.']],
      [3, 'Two parts of the key', ['The partition key (courier and day) picks the machine. The clustering key (time) sorts the rows inside. Courier alone would grow forever, and city alone would put all of Riyadh on one machine.']],
      [4, 'Without the key', ['In Cassandra, a filter on another column needs ALLOW FILTERING, which can read every machine.']],
      [6, 'The proper names', ['The log is the commit log, the sorted part in memory is the memtable, and the files are SSTables. They are never edited.', 'Postgres uses a B-tree, which updates pages in place: steady reads, slower random writes.']],
      [7, 'What makes reads faster', ['A bloom filter for each file can say "this key is definitely not here", so most files are skipped. A deleted row is marked with a tombstone and removed later by compaction.']],
      [8, 'Before you move', ['Postgres can also store JSON documents, and an index can search inside them.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, WIDE }) {
      return { poster: q(0, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['One tap,','three shapes',YELLOW],['A cart:','one key',TEAL],['A menu:','one document',ORANGE],['Locations:','many machines',BLUE],['Start from','the question',YELLOW],['Links:','just follow them',PURPLE],['Fast writes:','never look back',GREEN],['Reading','has a price',RED],['Which one','do you pick?',TEAL]]);
// Omar's phone, and the three things behind it
icon('ph','phone',P(0,330),P(180,0),'Omar',YELLOW,{w:P(130,120)});const K=[['card','cart',TEAL,'cart'],['list','menu',ORANGE,'menu'],['pin','locations',BLUE,'courier']];
K.forEach(([ic,n,co,wd],i)=>{icon('k'+i,ic,P(420,110+i*220),P(20+i*170,330),n,co);show('k'+i,w(0,wd)-.2);link('ph','k'+i,{side:P('auto','down'),on:w(0,wd)-.4,col:co,gap:10,dots:[[w(0,wd),co]],off:T(1)-.5})});
show('ph',.2);fit(0,['ph','k0','k1','k2'],{max:1.2,pad:20});glow(['k0','k1','k2'],w(0,'three')-.1,1.6);
// key value: one key goes in, one cart comes back
const AX=P(900,0),AY=P(0,800);frame('kv',AX,AY,P(720,660),P(330,470),'key value store',TEAL);
range(3).forEach(i=>{const y=AY+P(70,90)+i*P(80,110);box('key'+i,AX+24,y,P(190,190),P(64,84),['Omar','Sara','Lina'][i],YELLOW);box('val'+i,AX+P(330,280),y,P(366,356),P(64,84),['shawarma, cola','2 burgers','salad'][i],TEAL);link('key'+i,'val'+i,{on:T(1)+.9+i*.15,gap:4,arrow:1})});
move('k0',T(1)-.2,1.2,{x:AX+P(-110,330),y:AY+P(150,-150)});label('who',AX+P(360,330),AY+P(380,530),'who has a shawarma?',RED);fit(T(1)-.3,['kv','k0','who'],{max:1.15});show('kv',T(1)+.2,{up:0});range(3).forEach(i=>show(['key'+i,'val'+i],T(1)+.6+i*.15,{up:0}));
hot('key0',w(1,'under'),YELLOW);hot('val0',w(1,'back')-.3,GREEN);cool(['key0','val0'],w(1,'ask')-.4);show('who',w(1,'ask')-.1,{up:0});dim(range(3).map(i=>'val'+i),w(1,'ask'),.25);hot(['key0','key1','key2'],w(1,'cant')-.2,RED);
// document: sections, items and prices close into one page
const BX=P(2000,0),BY=P(0,1750);hide('who',T(2)-.4);frame('doc',BX,BY,P(620,660),P(420,560),'one document',ORANGE);const D=[['Wraps',0,YELLOW],['Shawarma',1,ORANGE,'$5'],['Falafel',1,ORANGE,'$4'],['Drinks',0,YELLOW],['Cola',1,ORANGE,'$2']];
move('k1',T(2)-.3,1.3,{x:BX+P(-130,330),y:BY+P(190,-150)});D.forEach(([n,d,co,pr],i)=>{const y=BY+P(56,80)+i*P(70,92);box('d'+i,BX+24+d*50,y,P(d?300:350,d?330:380),P(58,76),n,co,{al:'left',pad:18});if(pr)box('p'+i,BX+P(394,420),y,P(200,200),P(58,76),pr,GREEN)});
fit(T(2)-.4,['doc','k1'],{max:1.15});[['sections',[0,3]],['items',[1,2,4]]].forEach(([wd,r])=>show(r.map(i=>'d'+i),w(2,wd)-.2,{gap:.1}));show(['p1','p2','p4'],w(2,'prices')-.2);show('doc',w(2,'one')-.5,{up:0});hot('doc',w(2,'page')-.1,GREEN);cool('doc',T(3)-.4);
// wide column: a flood of dots is spread over machines, and sorted inside
const CX=P(3200,0),CY=P(0,2800);move('k2',T(3)-.3,1.4,{x:CX+P(60,330),y:CY+P(180,-160)});const mx=i=>CX+P(330,0),my=i=>CY+P(-10+i*142,40+i*220);
range(3).forEach(i=>{frame('m'+i,mx(i),my(i),P(680,660),P(124,190),['courier 17, Monday','courier 17, Tuesday','courier 42, Monday'][i],BLUE,{f:P(24,28)});range(4).forEach(j=>box(`c${i}${j}`,mx(i)+20+j*P(162,157),my(i)+P(54,76),P(150,146),P(56,84),['19:04','19:03','19:02','19:01'][j],[TEAL,ORANGE,PURPLE][i],{f:P(26,27)}))});
fit(T(3)-.4,['k2','m0','m1','m2'],{max:1.1});show(['m0','m1','m2'],w(3,'spread')-.2,{gap:.15,up:0});range(3).forEach(i=>{link('k2','m'+i,{on:w(3,'spread')+.2,side:P('auto','down'),col:BLUE,gap:8,flow:[{on:w(3,'spread')+.6,off:T(4)-1,col:BLUE}],off:T(4)-.4})});
glow(['m0','m1','m2'],w(3,'courier'),1.6,YELLOW);range(3).forEach(i=>show(range(4).map(j=>`c${i}${j}`).reverse(),w(3,'inside')+i*.12,{gap:.12}));
// the question comes first; a second question gets a second table
const EX=P(4600,0),EY=P(0,3950);[['where was courier 17?','by courier',BLUE],['who was in Riyadh?','by city',ORANGE]].forEach(([a,b,co],i)=>{const y=EY+i*P(210,360);box('qa'+i,EX,y,P(470,600),P(100,110),a,YELLOW,{f:P(30,33)});box('qb'+i,EX+P(640,130),y+P(0,180),P(340,340),P(100,110),b,co,{f:P(30,33)});link('qa'+i,'qb'+i,{side:P('auto','down'),on:(i?w(4,'second'):w(4,'shaped'))-.2,d:.6,arrow:1,gap:8,col:co})});
label('same',EX+P(490,330),EY+P(390,700),'the same data, twice',GREEN);fit(T(4)-.4,['qa0','qb0','qa1','qb1','same'],{max:1.1,d:1.5});show('qa0',w(4,'question')-.3);show('qb0',w(4,'shaped')+.2,{up:0});show('qa1',w(4,'new')-.2);show('qb1',w(4,'second')+.2,{up:0});show('same',w(4,'same')-.1,{up:0});
// a graph
const GX=P(6000,0),GY=P(0,5200),G=[['Omar',0,1,YELLOW],['Sara',1,0,TEAL],['Lina',1,2,ORANGE],['Fahad',2,0,PURPLE],['Huda',2,2,GREEN]];G.forEach(([n,x,y,co],i)=>icon('g'+i,'person',GX+(WIDE?x*340:110+y*220),GY+(WIDE?y*130:x*290),n,co));fit(T(5)-.4,G.map((_,i)=>'g'+i),{max:1.1,d:1.5});show(G.map((_,i)=>'g'+i),T(5)+.1,{gap:.12});
[[0,1],[0,2],[1,3],[2,4]].forEach(([a,b],i)=>link('g'+a,'g'+b,{side:P('auto','down'),on:w(5,'store')-.2+i*.15,col:PURPLE,arrow:1,gap:10,dots:[[w(5,'follow')-.2+(i>1?.9:0),PURPLE,0,.9]]}));glow(['g3','g4'],w(5,'follow')+1.4,2);
// an LSM tree: the log, the memory, then a new file
const LX=P(7300,0),LY=P(0,6500);box('wr',LX,LY+P(150,0),P(230,300),P(76,90),'17: ready',YELLOW,{z:6});box('log',LX+P(330,0),LY+P(-40,240),P(300,660),P(80,90),'log on disk',GREY);frame('mem',LX+P(330,0),LY+P(100,400),P(300,660),P(290,340),'memory, sorted',TEAL);
range(3).forEach(i=>box('me'+i,LX+P(350,30),LY+P(156,470)+i*P(74,84),P(260,600),P(62,72),['12: busy','17: ready','23: free'][i],TEAL));range(3).forEach(i=>icon('fl'+i,'file',LX+P(820,130+i*200),LY+P(0+i*170,900),'file '+(i+1),i<2?GREY:GREEN,{hc:GREEN}));
fit(T(6)-.4,['wr','log','mem','fl0','fl2'],{max:1.1,d:1.5});show(['log','mem','me0','me2'],T(6)+.1,{gap:.1,up:0});show('wr',T(6)+.5);show(['fl0','fl1'],T(6)+.6);
link('wr','log',{side:P('auto','down'),on:w(6,'log')-.7,off:w(6,'sorted')-.9,arrow:1,gap:6,col:YELLOW});glow('log',w(6,'log')-.1,1.2,YELLOW);move('wr',w(6,'sorted')-.6,.9,{x:LX+P(350,30),y:LY+P(230,554),w:P(260,600),h:P(62,72)});link('mem','fl2',{side:P('auto','down'),on:w(6,'saves')-.4,arrow:1,gap:8,col:GREEN});show('fl2',w(6,'new')-.2);hot('fl2',w(6,'file')-.1);
// reading: the answer is in several files, then they are merged
const v=['17: free','17: busy','17: ready'],R0=T(7);cool('fl2',R0-.3);hide(['wr','log','mem','me0','me1','me2'],R0-.4);range(3).forEach(i=>{move('fl'+i,R0-.2,1,{x:LX+P(120,140),y:LY+P(10+i*170,0+i*240)});box('vr'+i,LX+P(250,280),LY+P(-25+i*170,-40+i*240),P(260,300),P(70,80),v[i],i<2?GREY:GREEN);show('vr'+i,w(7,'several')-.2+i*.15);});
icon('one','file',LX+P(920,330),LY+P(140,770),'one file',GREEN,{w:120});fit(R0-.2,['fl0','fl2','vr0','one'],{max:1.1});range(3).forEach(i=>{link('vr'+i,'one',{side:P('auto','down'),on:w(7,'merged')-.4+i*.1,col:GREEN,gap:12,arrow:i==1})});show('one',w(7,'merged')+.1);dim(['vr0','vr1','fl0','fl1'],w(7,'only')-.1,.25);hot('vr2',w(7,'newest')-.1);hot('one',w(7,'thats')-.1);
// how to choose
const cs=s.cases('z',LX+P(1800,0),P(0,8000),[[w(8,'start')-.2,'most apps','Postgres',TEAL,w(8,'postgres')-.1],[w(8,'question')-.3,P('one kind of question','one question'),P('a store made for it','made for it'),ORANGE],[w(8,'flood')-.2,'a flood of writes','Cassandra',BLUE]]);fit(T(8)-.3,cs,{d:1.7,max:1.15});
      } };
    }
  }
});
