/* Module 04 storyboards. Each lesson is one board: the same things move from place to place while the voice explains them.
   js/board.js plays them; the format is in docs/build-spec.md, section 2b. */
DE_BOARDS({
  // Batch or streaming: one order, handled once a night, the moment it arrives, or once a minute.
  'batch-stream': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [2, 'Where it fits', ['Finance reports, training data, big rebuilds. A batch job can start every hour, too.']],
      [4, 'What you now look after', ['State that has to survive a crash, late events, and how far behind the job is.']],
      [5, 'The tools', ['Flink handles events one by one. Spark works in micro-batches by default, and it has a real-time mode for faster jobs.']],
      [7, 'Two ways to have both', ['Keep a batch job that corrects the stream each night, or keep the events long enough to run the stream again.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['How fast','do you need it?',YELLOW],['Collect,','then work',BLUE],['Batch','is good',GREEN],['It starts','to rain',ORANGE],['It never','sleeps',RED],['Something','in between',PURPLE],['One hour','late?',YELLOW],['Most','use both',GREEN]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py);icon('om','person',...A(0,120,120,-160),'Omar',YELLOW,{w:P(120,116)});box('or',...A(200,70,250,-210),P(260,300),P(100,110),'order #88',ORANGE,{f:P(34,38)});icon('re','chart',...A(1060,120,330,480),'report',GREEN,{w:P(150,140)});label('no',...A(330,220,400,-60),'now: news',YELLOW,{f:P(30,32)});label('ni',...A(1060,290,330,610),'tonight: 1 line',GREEN,{f:P(30,32)});
fit(0,['om','or','re','ni'],{max:1.15});show('om',.2);show('or',w(0,'orders')-.1);show('no',w(0,'news')-.3,{up:0});show('re',w(0,'tonight')-.2);show('ni',w(0,'line')-.3,{up:0});
// the pile
const T1=T(1);hide(['no','ni'],T1-.3);const X=P(4,5),Y=P(4,3),Q=range(X*Y).map(i=>'q'+i);frame('pi',...A(520,-20,70,60),P(330,520),P(320,300),'today',BLUE,{f:P(29,32)});Q.forEach((id,n)=>box(id,...A(542+(n%X)*72,44+Math.floor(n/X)*60,92+(n%X)*96,124+Math.floor(n/X)*72),P(64,88),P(50,62),'',ORANGE,{hc:GREEN}));
fit(T1-.2,['om','pi','re','or'],{max:1.15});show('pi',w(1,'collect')-.3,{up:0});const q0=s.I.q0.end;move('or',w(1,'orders')-.2,.8,{x:q0.x,y:q0.y,w:q0.w,h:q0.h,a:0});Q.forEach((id,i)=>show(id,w(1,'orders')+.3+i*.13,{up:0}));flip('pi',w(1,'night')-.2,'2:00 at night');hot(Q,w(1,'reads')-.1,GREEN,0,.6);link('pi','re',{side:P('auto','down'),on:w(1,'writes')-.3,col:GREEN,arrow:1,gap:12,dots:[[w(1,'writes')+.1,GREEN,0,.8]],off:T(3)-.4});glow('re',w(1,'report')-.1,1.3);
// why it is good
cool(Q,T(2)-.3);glow(Q,w(2,'nothing')-.4,1.2,GREEN);link('pi','re',{side:P('auto','down'),on:0,d:.01,a0:0,col:GREEN,gap:12,dots:[[w(2,'again')-.2,GREEN,0,.8]],off:.02});box('co',...A(560,360,70,-360+0),P(250,360),P(70,86),'computer: off',GREY,{f:P(28,31)});{const o=s.I.co,z=A(150,85,230,-205);o.x=o.from.x=o.end.x=z[0];o.y=o.from.y=o.end.y=z[1]}show('co',w(2,'only')-.2);flip('co',w(2,'working')-.2,'on: 20 min');hot('co',w(2,'working')-.1,GREEN);
// rain: every order at once
const T3=T(3),B=(x,y,px,py)=>spot(1,x,y,px,py);['Omar','Sara','Huda'].forEach((n,i)=>icon('u'+i,'person',...B(0,20+i*170,110+i*220,-150),n,YELLOW,{w:P(90,96)}));icon('st','bolt',...B(500,190,330,150),'the job',ORANGE,{w:P(130,130),hc:ORANGE});box('pr',...B(860,130,160,400),P(330,340),P(120,130),'delivery $2',GREEN,{f:P(38,42)});label('se',...B(1025,300,330,580),'in seconds',GREEN,{f:P(30,34)});label('ra',...B(500,20,330,-280),'rain',BLUE,{f:P(36,40)});
fit(T3-.3,['u0','u2','st','pr','se','ra'],{d:1.6,max:1.15});show('ra',w(3,'rain')-.2,{up:0});show(['u0','u1','u2'],w(3,'everybody')-.3,{gap:.1});show(['st'],T3+.2);show('pr',w(3,'price')-.4);range(3).forEach(i=>link('u'+i,'st',{side:P('auto','down'),on:w(3,'everybody')+i*.1,col:YELLOW,gap:12,flow:[{on:w(3,'moment')-.4+i*.2,col:ORANGE,n:2,v:.7}]}));link('st','pr',{side:P('auto','down'),on:w(3,'arrives')-.2,col:GREEN,arrow:1,gap:12,flow:[{on:w(3,'arrives')+.2,col:GREEN,n:2,v:.8}]});hot('st',w(3,'arrives'),ORANGE);flip('pr',w(3,'changes')-.1,'delivery $5');hot('pr',w(3,'changes')-.1,GREEN);show('se',w(3,'seconds')-.2,{up:0});
// never sleeps
flip('se',T(4),'day and night');s.I.se.col=GREEN;cool('pr',T(4));hide('ra',T(4)-.3);[['l0','late',620],['l1','wrong order',620]].forEach(([id,n],i)=>box(id,...B(410+i*0,350+i*88-(WIDE?0:0),i*340+10,680),P(250,310),P(74,80),n,RED,{f:P(28,30)}));fit(T(4)-.1,['u0','u2','st','pr','l1'],{max:1.1});show('l0',w(4,'late')-.2);show('l1',w(4,'wrong')-.2);glow('st',w(4,'sleeps')-.1,1.8,RED);dim(['u0','u1','u2'],w(4,'already')-.2,.25);
// a minute at a time
const C=(x,y,px,py)=>spot(2,x,y,px,py);range(4).forEach(i=>{frame('w'+i,...C(i*290,0,40+(i%2)*300,-120+Math.floor(i/2)*330),P(270,280),P(220,240),'minute '+(i+1),PURPLE,{f:P(27,29)});range(6).forEach(j=>{box(`w${i}${j}`,...C(i*290+24+(j%3)*78,70+Math.floor(j/3)*66,40+(i%2)*300+22+(j%3)*82,-120+Math.floor(i/2)*330+80+Math.floor(j/3)*70),P(68,72),P(54,58),'',ORANGE,{hc:GREEN});});});const cu=[w(5,'collect'),w(5,'collect',1),w(5,'batch')-.2,w(5,'spark')];cu.forEach((k,i)=>{show('w'+i,k-.3,{up:0});range(6).forEach(j=>show(`w${i}${j}`,k-.1+j*.1,{up:0}));hot(range(6).map(j=>`w${i}${j}`),i==0?w(5,'work')-.1:k+.9,GREEN)});label('mb',...C(570,300,330,570),'one minute is plenty',GREEN,{f:P(34,36)});fit(T(5)-.3,['w0','w3','mb'],{d:1.6,max:1.15});show('mb',w(5,'plenty')-.6,{up:0});
const c=s.cases('z',...spot(3,0,0,0,0),[[w(6,'nothing')-.3,'nothing happens','batch',GREEN,w(6,'batch')-.1],[w(6,'money')-.3,P('you lose money','lose money'),'streaming',ORANGE,w(6,'streaming')-.1],[w(6,'thief')-.2,P('a thief gets away','a thief'),'streaming',ORANGE,w(6,'streaming')]]);label('zq',...spot(3,495,-70,335,-60),'one hour late?',YELLOW,{f:P(38,42)});fit(T(6)-.3,[...c,'zq'],{d:1.6,max:1.15});show('zq',w(6,'one',1)-.2,{up:0});
// both
const D=(x,y,px,py)=>spot(4,x,y,px,py);[['ba','batch',BLUE,0,P(820,460),"everything else",20],['sm','streaming',ORANGE,860,P(300,170),'a few',500]].forEach(([id,n,co,x,ww,sub],i)=>{box(id,...D(x,0,i?490:0,0),ww,P(180,300),n,co,{f:P(40,i?28:42)});label(id+'l',...D(x+ww/2,230,i?575:230,350),sub,co,{f:P(30,30)})});fit(T(7)-.3,['ba','sm','bal','sml'],{d:1.6,max:1.15});show(['sm','sml'],w(7,'streaming')-.2);show(['ba','bal'],w(7,'batch')-.2);
      } };
    }
  },

  // Kafka: checkout writes each order down once, the list is cut into parts, and groups read it with a bookmark.
  'kafka': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0], [9, 0]],
    notes: [
      [2, 'How many partitions', ['Enough for the readers you will need later. Adding partitions afterwards changes where keys go, so old and new messages of one key can sit in different places.']],
      [4, 'More readers', ['Newer versions also have share groups, where several readers can take messages from one partition, without keeping the order.']],
      [6, 'Two ways to be safe', ['Remember the message number and skip repeats, or write in a way that gives the same result twice.']],
      [7, 'Keep only the latest', ['A compacted topic keeps the newest message for each key instead of deleting by age.']],
      [8, 'The three settings', ['Three copies, acks=all, and min.insync.replicas=2. If only one copy is alive, Kafka refuses the write instead of risking it.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 12, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['One','slow team',RED],['Write it','down once',TEAL],['Cut it','into parts',BLUE],['The same key,','the same place',ORANGE],['Readers share','the work',GREEN],['A','bookmark',YELLOW],['Maybe','twice',RED],['Reading deletes','nothing',PURPLE],['Safe on','two machines',GREEN],['How far','behind?',YELLOW]]);
// checkout calls three teams
const A=(x,y,px,py)=>spot(0,x,y,px,py),TM=[['kitchen','book',GREEN],['courier app','phone',BLUE],['fraud team','lock',PURPLE]];icon('co','card',...A(60,220,330,-200),'checkout',YELLOW,{w:P(130,110)});TM.forEach(([n,ic,co],i)=>icon('m'+i,ic,...A(1040,40+i*180,110+i*220,440),n,co,{w:P(100,100),hc:RED}));
fit(0,['co','m0','m2'],{max:1.15});show('co',.2);['kitchen','courier','fraud'].forEach((n,i)=>show('m'+i,w(0,n)-.2));range(3).forEach(i=>link('co','m'+i,{side:P('auto','down'),on:w(0,'call')-.2+i*.1,col:YELLOW,gap:12,dots:[[w(0,'call')+.2+i*.1,YELLOW]],off:T(1)-.4}));hot('m1',w(0,'slow')-.1,RED);flip('m1',w(0,'slow')-.1,'slow');hot('co',w(0,'wait')-.4,RED);flip('co',w(0,'wait')-.3,'waiting');
// the log
const T1=T(1),lx=i=>A(330+i*86,190,60+i*90,90);cool(['co','m1'],T1-.3);flip('co',T1-.3,'checkout');flip('m1',T1-.3,'courier app');frame('ka',...A(300,110,30,20),P(560,600),P(200,200),'Kafka',TEAL,{f:P(30,32)});range(6).forEach(i=>box('e'+i,...lx(i),P(78,80),P(90,96),i+'',ORANGE,{f:P(32,34)}));
show('ka',w(1,'one')-.3,{up:0});link('co','ka',{side:P('auto','down'),on:w(1,'writes')-.2,col:YELLOW,arrow:1,gap:12,dots:[[w(1,'writes')+.1,YELLOW]]});show('e0',w(1,'writes')+.4);range(3).forEach(i=>link('ka','m'+i,{side:P('auto','down'),on:w(1,'reads')-.2+i*.12,col:TM[i][2],arrow:1,gap:12}));glow('ka',w(1,'kafka')-.1,1.2);range(5).forEach(i=>show('e'+(i+1),w(1,'long')-.1+i*.35));glow('e5',w(1,'end')-.2,1.3);
// partitions: three rows
const B=(x,y,px,py)=>spot(1,x,y,px,py),py=i=>B(0,60+i*150,0,-60+i*150)[1],px=B(0,0,20,0)[0],PW=P(766,466),cw=P(92,78),mx=j=>px+P(150,20)+j*(cw+8);label('tp',...B(360,10,235,-104),'topic: orders',TEAL,{f:P(30,32)});range(3).forEach(i=>{frame('p'+i,px,py(i),PW,P(130,134),P('part '+i,'partition '+i),BLUE,{f:P(28,26)})});const my=i=>py(i)+P(26,48),mh=P(78,72);
range(3).forEach(i=>range(P(6,5)).forEach(j=>box(`g${i}${j}`,mx(j),my(i),cw,mh,'',GREY)));const g=range(3).flatMap(i=>range(P(6,5)).map(j=>`g${i}${j}`));
fit(T(2)-.3,['p0','p2','tp'],{d:1.6,max:1.1});hide(['co','ka','m0','m1','m2',...range(6).map(i=>'e'+i)],T(2)+1);show('tp',w(2,'topic')-.2,{up:0});show(['p0','p1','p2'],w(2,'cut')-.2,{gap:.15,up:0});show(g,w(2,'machines')-.4,{gap:.03,up:0});glow(['p0','p1','p2'],w(2,'partitions')-.2,1.4);
// the key
const T3=T(3);hide(g,T3-.3);const ms=[['#88','placed',0],['#88','paid',1],['#88','done',2]];box('ky',...B(-420,170,120,-290),P(270,400),P(100,110),'key: #88',ORANGE,{f:P(36,40)});fit(T3-.2,['p0','p2','tp','ky'],{max:1.05});show('ky',w(3,'key')-.2);ms.forEach(([k,n,j])=>{box('k'+j,mx(j*P(1.4,1.72)),my(1),P(cw*1.35,cw*1.65),mh,n,ORANGE,{f:P(27,29)});show('k'+j,w(3,['placed','paid','delivered'][j])-.2)});link('ky','p1',{side:P('auto','left'),bend:50,on:w(3,'same')-.1,col:ORANGE,arrow:1,gap:8,off:T(4)-.4});[[0,'#41'],[2,'#57']].forEach(([r,n])=>range(2).forEach(j=>{box(`o${r}${j}`,mx(j*1.4),my(r),P(cw*1.35,cw*1.3),mh,n,GREY,{f:P(27,29)});show(`o${r}${j}`,w(3,'between')-.5+j*.1)}));glow(['p0','p1','p2'],w(3,'between')-.1,1.6,RED);
// the group
const T4=T(4);hide('ky',T4-.3);const rc=[GREEN,TEAL,PURPLE,GREY];range(4).forEach(i=>icon('r'+i,'person',...B(1010,[96,246,396,556][i],i<3?590:90,i<3?-6+i*150:470),i<3?'reader '+(i+1):'reader 4',rc[i],{w:P(80,84),f:P(24,24),hc:RED}));if(!WIDE){const o=s.I.r3;o.x=o.from.x=o.end.x=330}fit(T4-.2,['p0','p2','tp','r0','r3'],{max:1.05});show(['r0','r1','r2'],w(4,'readers')-.2,{gap:.12});range(3).forEach(i=>link('p'+i,'r'+i,{on:w(4,'takes')-.2+i*.12,col:rc[i],arrow:1,gap:8,...(i==1?{off:w(5,'crashes')}:{})}));show('r3',w(4,'fourth')-.2);glow('r3',w(4,'sit')-.2,1.2);
// bookmarks
const T5=T(5);hide('r3',T5-.3);fit(T5-.1,['p0','p2','tp','r0','r2'],{max:1.1});const bk=(id,r,j)=>add(id,{x:mx(j)-7,y:my(r)-6,w:5,h:mh+12,s:'',col:YELLOW,hot:1,r:2});range(3).forEach(r=>bk('b'+r,r,r==1?P(1.4,1.72):P(1.4,1.3)));show(['b0','b1','b2'],w(5,'bookmark')-.2);dim(['k0'],w(5,'next')-.3,.4);glow('k1',w(5,'next')-.1,1.2,YELLOW);hot('r1',w(5,'crashes')-.2,RED);flip('r1',w(5,'crashes')-.1,'crashed');dim('r1',w(5,'another')-.2,.3);link('p1','r0',{on:w(5,'takes')-.2,col:GREEN,arrow:1,gap:8,off:T(7)-.4});glow('b1',w(5,'opens'),1.2);glow('k1',w(5,'continues')-.2,1.4,GREEN);
// twice
undim('k0',w(6,'old')-.3);move('b1',w(6,'old')-.2,.6,{x:mx(0)-7});hot('k0',w(6,'twice')-.2,RED);flip('k0',w(6,'twice')-.1,WIDE?'2 times':'twice');glow('k0',w(6,'safe')-.2,1.6,GREEN);cool('k0',w(6,'safe')-.4);
// another group
const T7=T(7);flip('k0',T7-.3,'placed');hide(['r1'],T7-.4);const D=(x,y,ax,ay)=>spot(2,x,y,ax,ay),dx=j=>D(j*132,0,20+j*88,0)[0],dy=D(0,220,0,130)[1];['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach((n,j)=>box('d'+j,dx(j),dy,P(122,82),P(110,110),n,ORANGE,{f:P(30,29)}));icon('gk','book',...D(5*132+61,60,20+5*88+41,-40),'kitchen',GREEN,{w:P(90,90)});icon('gf','lock',...D(6*132+61,460,20+6*88+30,360),'fraud team',PURPLE,{w:P(90,90)});label('sd',...D(462,560,330,520),'kept for 7 days',YELLOW,{f:P(32,36)});if(!WIDE)s.I.gf.from.x=s.I.gf.x=s.I.gf.end.x=540;
fit(T7-.3,['d0','d6','gk','gf','sd'],{d:1.6,max:1.15});show(range(7).map(j=>'d'+j),T7+.1,{gap:.05});show('gk',T7+.4);link('gk','d5',{side:'down',on:T7+.7,col:GREEN,arrow:1,gap:6,pa:P(40,40)});show('gf',w(7,'fraud')-.2);link('d6','gf',{side:'down',on:w(7,'own')-.2,col:PURPLE,gap:6,off:w(7,'back')-.2});move('gf',w(7,'back')-.1,1.2,{x:D(61,0,90,0)[0]});link('d0','gf',{side:'down',on:w(7,'read')+.2,col:PURPLE,gap:6});show('sd',w(7,'seven')-.3,{up:0});glow(range(7).map(j=>'d'+j),w(7,'seven')-.2,1.5);
// copies
const E=(x,y,ax,ay)=>spot(3,x,y,ax,ay);icon('ck','card',...E(40,220,330,-190),'checkout',YELLOW,{w:P(120,100)});range(3).forEach(i=>{frame('v'+i,...E(420+i*280,110,20+i*212,100),P(256,196),P(220,240),'machine '+(i+1),TEAL,{f:P(26,27)});box('c'+i,...E(442+i*280,190,36+i*212,190),P(212,164),P(100,110),'paid',GREY,{f:P(32,34),hc:GREEN})});label('dn',...E(200,120,330,440),'done',GREEN,{f:P(36,40)});fit(T(8)-.3,['ck','v0','v2','dn'],{d:1.6,max:1.1});show(['ck','v0','v1','v2'],T(8)+.1);hot('v2',w(8,'dies')-.1,RED);cool('v2',w(8,'copies')-.4);show(['c0','c1','c2'],w(8,'copies')-.2,{gap:.15});link('ck','v0',{side:P('auto','down'),on:w(8,'checkout')-.2,col:YELLOW,arrow:1,gap:12,dots:[[w(8,'checkout')+.2,YELLOW]]});hot('c0',w(8,'safe')-.2,GREEN);hot('c1',w(8,'two')-.1,GREEN);show('dn',w(8,'done')-.2,{up:0});
// the lag
const G=(x,y,ax,ay)=>spot(4,x,y,ax,ay),gx=j=>G(j*100,0,10+j*64,0)[0],gy=G(0,200,0,120)[1];range(10).forEach(j=>box('l'+j,gx(j),gy,P(92,58),P(100,100),j+'',ORANGE,{f:P(30,30)}));icon('rd','person',...G(346,400,226,340),'reader',GREEN,{w:P(90,90)});label('nw',...G(946,150,600,66),'newest',ORANGE,{f:P(28,28)});frame('lg',gx(4)-6,gy-P(0,0)-14,P(604,390),P(128,128),'',RED);label('la',...G(690,350,440,270),'the lag: 6',RED,{f:P(36,38)});fit(T(9)-.3,['l0','l9','rd','nw','la'],{d:1.6,max:1.1});show(range(9).map(j=>'l'+j),w(9,'write')-.2,{gap:.06});show(['l9','nw'],w(9,'order')-.1);show('rd',w(9,'everybody')-.2);link('l3','rd',{side:'down',on:w(9,'read')-.2,col:GREEN,gap:6});show('lg',w(9,'lag')-.3,{up:0});show('la',w(9,'lag')-.1,{up:0});hot(range(6).map(j=>'l'+(j+4)),w(9,'behind')-.1,RED);
      } };
    }
  },

  // Windows and watermarks: orders fall into one-minute boxes, and one of them arrives late from a tunnel.
  'windows-watermarks': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0]],
    notes: [
      [2, 'Their names', ['One-minute boxes side by side are tumbling windows. Overlapping ones are sliding (or hopping) windows. One box per visit is a session window.']],
      [5, 'When a part goes quiet', ['The watermark follows the slowest partition. If one partition has no orders, mark it as idle, or no box ever closes.']],
      [6, 'Show it early', ['You can also show a first number now and correct it when late orders arrive, if the screen can take an update.']],
      [7, 'The side has a name', ['In Flink it is a side output. In Kafka people often use a separate topic.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(5, 0) + 13, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['Orders','never stop',YELLOW],['Cut time','into boxes',TEAL],['Other','boxes',PURPLE],['An order from','the tunnel',ORANGE],['When it','happened',GREEN],['Wait','a little',BLUE],['Longer','or shorter?',YELLOW],['An hour','late',RED],['Measure','first',GREEN]]);
// three minutes side by side (one above the other on a phone)
const A=(x,y,px,py)=>spot(0,x,y,px,py),bw=P(340,430),bh=P(250,200),bx=i=>A(i*370,40,200,-150+i*220),mins=['7:01','7:02','7:03'],dw=P(84,84),dh=P(66,62),dp=(b,j)=>[bx(b)[0]+P(24,20)+(j%P(3,4))*(dw+P(16,14)),bx(b)[1]+P(76,58)+Math.floor(j/P(3,4))*(dh+P(14,10))];
mins.forEach((m,i)=>{frame('b'+i,...bx(i),bw,bh,WIDE?m:'',TEAL,{f:30,hc:GREEN});if(!WIDE)label('bl'+i,100,bx(i)[1]+100,m,TEAL,{f:34})});const lbl=WIDE?[]:mins.map((_,i)=>'bl'+i);const O=[[0,0],[0,1],[0,2],[1,0],[1,1],[2,0]];O.forEach(([b,j],i)=>box('o'+i,...dp(b,j),dw,dh,'',ORANGE,{hc:ORANGE}));const os=O.map((_,i)=>'o'+i);
box('qn',...A(370,-90,200,-270),P(340,430),P(84,90),'orders: ?',YELLOW,{f:P(34,38)});fit(0,['qn','b0','b2',...lbl],{max:1.12});show('qn',w(0,'minute')-.4);os.forEach((o,i)=>show(o,w(0,'never')-.3+i*.45));flip('qn',w(0,'number')-.2,'done?');
hide('qn',T(1));show(['b0',...lbl.slice(0,1)],w(1,'everything')-.2,{up:0});show(['b1','b2',...lbl.slice(1)],w(1,'window')-.2,{up:0,gap:.12});glow(['b0','b1','b2'],w(1,'window'),1.1);glow(os,w(1,'falls')-.2,1.2);hot('b0',w(1,'closes')-.1,GREEN);const cn=(id,b)=>label(id,...(WIDE?[bx(b)[0]+bw-60,bx(b)[1]+22]:[100,bx(b)[1]+150]),'= 3',GREEN,{f:P(32,36)});cn('n0',0);show('n0',w(1,'number')-.3,{up:0});
// other shapes
const C=(x,y,px,py)=>spot(1,x,y,px,py),U=P(88,46),L=P(220,130);label('s1',...C(90,70,330,-160),'last 5 min',PURPLE,{f:P(30,32)});range(4).forEach(i=>box('v'+i,...C(L+i*U,i*52,40+i*U+90,-120+i*56),U*5,P(44,48),`${i+1} - ${i+5}`,PURPLE,{f:P(25,27)}));label('s2',...C(90,370,330,200),'one visit',GREEN,{f:P(30,32)});[0,.6,1.1,1.9,2.3].forEach((t,i)=>box('tp'+i,...C(L+t*150,346,60+t*110,240),P(44,44),P(50,56),'',ORANGE));frame('se',...C(L-16,324,44,226),P(420,330),P(94,86),'',GREEN);label('qu',...C(L+590,371,500,268),'30 min quiet',GREY,{f:P(27,27)});
fit(T(2)-.3,['s1','v0','v3','s2','se','qu'],{d:1.6,max:1.15});show('s1',w(2,'last')-.2);range(4).forEach(i=>show('v'+i,w(2,'last')+i*.6));show('s2',w(2,'visit')-.3);range(5).forEach(i=>show('tp'+i,w(2,'visit')+i*.15));show('se',w(2,'closes')-.2,{up:0});show('qu',w(2,'half')-.4,{up:0});
// Sara's order arrives at 7:03
const T3=T(3);cool('b0',T3-.6);hide('n0',T3-.6);icon('sa','phone',...A(170,430,90,560),'Sara, tunnel',ORANGE,{w:P(90,80),f:P(26,26)});box('sr',...A(260,395,190,520),P(200,210),P(76,80),'7:01',ORANGE,{f:P(32,34),z:6});label('ar',...A(910,505,520,640),'arrived 7:03',GREY,{f:P(28,30)});fit(T3-.3,['b0','b2','sa',...lbl,...(WIDE?['ar']:[])],{d:1.6,max:1.1});show('sa',w(3,'sara')-.2);show('sr',w(3,'seven')-.2);move('sr',w(3,'arrives')-.4,1.2,WIDE?{x:A(810,0,0,0)[0]}:{x:415});show('ar',w(3,'three')-.3,{up:0});glow(['b0','b2'],w(3,'which')-.1,1.5,YELLOW);
// back to 7:01
const T4=T(4);const [tx,ty]=dp(0,3);hot('b0',w(4,'seven')-.2,GREEN);hide('ar',w(4,'happened')-.1);move('sr',w(4,'happened')-.5,.4,{w:dw*1.3,h:dh});move('sr',w(4,'happened')-.1,1.3,{x:tx,y:ty});glow('sr',w(4,'event')-.2,1.4,GREEN);cool('b0',T(5)-.3);
// the watermark line
const T5=T(5);hide('sa',T5-.3);const D=(x,y,px,py)=>spot(2,x,y,px,py),k=P(210,110),ts=['7:01','7:02','7:03','7:04','7:05'],nx=t=>D(t*k,0,60+t*k,0)[0],yy=D(0,170,0,60)[1];ts.forEach((n,i)=>label('t'+i,nx(i),yy+P(118,120),n,GREY,{f:P(27,27)}));frame('wn',nx(0),yy,k,P(90,90),'',TEAL,{hc:GREEN});label('wl',nx(0)+k/2,yy-P(30,30),P('the box','the box'),TEAL,{f:P(28,28)});add('ax',{x:nx(0),y:yy+92,w:k*4+P(60,40),h:4,s:'',col:GREY,hc:GREY,hot:1,r:2});const vline=(id,t,col)=>add(id,{x:nx(t)-3,y:yy-P(80,90),w:6,h:P(176,186),s:'',col,hc:col,hot:1,r:2});vline('nw',1,ORANGE);vline('wm',-0+0,BLUE);label('nl',nx(1),yy-P(110,130),'newest order',ORANGE,{f:P(28,28)});label('ml',nx(0),yy+P(180,190),'watermark',BLUE,{f:P(30,32)});s.I.wm.x=s.I.wm.from.x=s.I.wm.end.x=nx(0)-3;
fit(T5-.3,['wn','ax','t0','t4','nl','ml'],{d:1.6,max:1.1,pad:P(10,30)});show(['ax',...ts.map((_,i)=>'t'+i)],T5+.1,{up:0});show(['wn','wl'],T5+.3,{up:0});show(['nw','nl'],w(5,'seven')-.3,{up:0});label('w2',nx(P(2,2)),yy+P(240,260),'wait 2 minutes',YELLOW,{f:P(32,36)});show('w2',w(5,'two',1)-.2,{up:0});move(['nw'],w(5,'two',1)-.1,1.1,{x:nx(2)-3});move('nl',w(5,'two',1)-.1,1.1,{x:s.I.nl.end.x+k});show(['wm','ml'],w(5,'line')-.2,{up:0});const go=w(5,'passes')-1;move('nw',go,1.5,{x:nx(3.2)-3});move('nl',go,1.5,{x:s.I.nl.end.x+k*1.2});move('wm',go,1.5,{x:nx(1.2)-3});move('ml',go,1.5,{x:s.I.ml.end.x+k*1.2});hot('wn',w(5,'closes',0)>go?w(5,'closes')-.1:go+1.4,GREEN);flip('wl',w(5,'closes')-.1,'closed');
// the trade
const E=(x,y,px,py)=>spot(3,x,y,px,py);[['wait longer','catches more','the number is late',0],['wait less','quick','a few are missing',1]].forEach(([a,b,c,i])=>{[a,b,c].forEach((n,j)=>box(`x${i}${j}`,...E(i*560,j*130,20+i*310,-60+j*150),P(500,294),P(106,120),!WIDE&&j==2?(i?'some missing':'number late'):n,[YELLOW,GREEN,RED][j],{f:P(33,29)}))});fit(T(6)-.3,['x00','x12'],{d:1.6,max:1.15});show('x00',w(6,'longer')-.2);show('x01',w(6,'catch')-.2);show('x02',w(6,'later')-.2);show('x10',w(6,'less')-.2);show('x11',w(6,'quick')-.2);show('x12',w(6,'few')-.2);glow(['x02','x12'],w(6,'trade')-.2,1.6);
// an hour late
const G=(x,y,px,py)=>spot(4,x,y,px,py);box('vl',...G(0,130,170,-200),P(300,320),P(100,110),'1 hour late',RED,{f:P(34,38)});icon('sd','folder',...G(560,180,330,120),'on the side',YELLOW,{w:P(140,140)});box('ba',...G(800,130,150,360),P(330,360),P(100,110),"tonight's batch",GREEN,{f:P(33,37)});box('tt',...G(800,290,150,520),P(330,360),P(90,100),'total: 61',TEAL,{f:P(33,37)});fit(T(7)-.3,['vl','sd','ba','tt'],{d:1.6,max:1.15,pad:P(10,10)});show('vl',w(7,'later')-.2);show('sd',w(7,'side')-.4);link('vl','sd',{side:P('auto','down'),on:w(7,'side')-.4,col:YELLOW,arrow:1,gap:10});link('sd','ba',{side:P('auto','down'),on:w(7,'batch')-.4,col:GREEN,arrow:1,gap:10,pa:P(0,0)});show(['ba','tt'],w(7,'batch')-.2);flip('tt',w(7,'total')-.1,'total: 62');hot('tt',w(7,'total')-.1,GREEN);
const c=s.cases('z',...spot(5,0,0,0,0),[[w(8,'count')-.1,'count by','when it happened',GREEN,w(8,'happened')-.2],[w(8,'measure')-.1,P('measure first','measure'),'how late it is',ORANGE,w(8,'late')-.2],[w(8,'before')-.1,P('then choose','choose'),'how long to wait',BLUE,w(8,'wait')-.3]]);fit(T(8)-.3,c,{d:1.6,max:1.15});
      } };
    }
  },

  // Delivery: two dollars go to Omar's wallet, and the job crashes between its two steps.
  'delivery-semantics': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [2, 'When that is fine', ['Losing a few is fine for things like a temperature reading, where the next one arrives in a second.']],
      [4, 'How the list works', ['A table with a unique key on the message number. If the insert finds the number already there, the money is not added either, because both are one transaction.']],
      [6, 'Inside its own walls', ['Kafka transactions cover reading from Kafka and writing back to Kafka. Flink adds checkpoints, and can include a target that supports two-phase commit.']],
      [7, 'Keep the numbers long enough', ['Keep them at least as long as a message can come back, for example as long as the topic keeps its data.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['Two dollars','back',YELLOW],['Two things','to do',TEAL],['Bookmark','first',RED],['Money','first',ORANGE],['Make it safe','to repeat',GREEN],['Seen it','already',GREEN],['Exactly','once?',PURPLE],['Expect it','twice',YELLOW]]);
const A=(x,y,px,py)=>spot(0,x,y,px,py);box('ms',...A(0,150,140,-240),P(260,380),P(100,110),'message 77',ORANGE,{f:P(34,38)});icon('jb','server',...A(540,195,330,50),'the job',TEAL,{w:P(140,130)});icon('om','person',...A(1020,100,160,320),'Omar',YELLOW,{w:P(110,110)});box('wa',...A(900,250,300,270),P(240,310),P(100,110),'$0',GREEN,{f:P(42,46)});
fit(0,['ms','jb','om','wa'],{max:1.15});show(['om','wa'],.2);show('ms',w(0,'message')-.2);show('jb',w(0,'job')-.2);link('ms','jb',{side:P('auto','down'),on:w(0,'message')+.2,col:ORANGE,arrow:1,gap:12,dots:[[w(0,'message')+.6,ORANGE]]});link('jb','wa',{side:P('auto','down'),on:w(0,'small')-.1,col:GREEN,arrow:1,gap:12});hot('jb',w(0,'crash')-.1,RED);flip('wa',w(0,'two',1)-.1,'$2 ?');flip('wa',w(0,'nothing')-.1,'$0 ?');flip('wa',w(0,'four')-.1,'$4 ?');
// two steps
const T1=T(1);cool('jb',T1-.3);flip('wa',T1-.3,'$0');const S=WIDE?[A(370,400,0,0),A(640,400,0,0)]:[A(0,0,20,470),A(0,0,350,470)];if(!WIDE){}box('s1',...S[0],P(250,300),P(92,110),'add $2',GREEN,{f:P(32,35)});box('s2',...S[1],P(290,300),P(92,110),'move bookmark',YELLOW,{f:P(29,31)});box('bm',...A(0,300,140,-110),P(260,380),P(70,80),'bookmark: 76',YELLOW,{f:P(28,32)});fit(T1-.2,['ms','jb','om','wa','s1','s2','bm'],{max:1.1});show('s1',w(1,'add')-.2);show('s2',w(1,'bookmark')-.2);show('bm',w(1,'bookmark')+.1);
const cx=S[1][0]-P(5,15);icon('cr','bolt',cx,S[0][1]+P(46,55),'',RED,{w:P(76,80),z:8,hc:RED});show('cr',w(1,'crash')-.1,{up:0});hot('cr',w(1,'crash'),RED);
// bookmark first
const T2=T(2),sw=(t,a)=>{const x1=a?S[1][0]:S[0][0],x2=a?S[0][0]:S[0][0]+P(310,330);move('s1',t,.8,{x:a?S[0][0]+P(310,330):S[0][0]});move('s2',t,.8,{x:a?S[0][0]:S[1][0]})};hide('cr',T2-.3);sw(T2,1);hot('s2',w(2,'first')-.4,YELLOW);flip('bm',w(2,'first')-.1,'bookmark: 77');glow('bm',w(2,'first')-.1,1.2);const c2=S[0][0]+P(300,315);show('cr',w(2,'crashes')-.1,{up:0});if(s.I.cr)move('cr',T2-.1,.05,{x:s.I.cr.end.x+P(35,0)});hot('jb',w(2,'crashes')-.1,RED);cool('jb',w(2,'comes')-.1);glow('bm',w(2,'done')-.3,1.3);dim('s1',w(2,'nothing')-.3,.25);hot('wa',w(2,'nothing')-.1,RED);
// money first
const T3=T(3);cool(['wa','s2'],T3-.4);undim('s1',T3-.4);hide('cr',T3-.4);flip('bm',T3-.3,'bookmark: 76');sw(T3-.1,0);move('cr',T3,.05,{x:s.I.cr.end.x-P(35,0)});hot('s1',w(3,'money')-.2,GREEN);flip('wa',w(3,'money')+.1,'$2');glow('wa',w(3,'money')+.1,1);show('cr',w(3,'crashes')-.1,{up:0});hot('jb',w(3,'crashes')-.1,RED);cool('jb',w(3,'comes')-.1);cool('s1',w(3,'comes'));glow('bm',w(3,'old')-.3,1.4);hot('s1',w(3,'again')-.7,GREEN);flip('wa',w(3,'again')-.1,'$4');hot('wa',w(3,'four')-.2,RED);
// a list of numbers with the money
const B=(x,y,px,py)=>spot(1,x,y,px,py);box('m2',...B(0,150,140,-260),P(260,380),P(100,110),'message 77',ORANGE,{f:P(34,38)});frame('tx',...B(460,-10,20,20),P(680,620),P(400,420),'one transaction',TEAL,{f:P(28,31)});frame('li',...B(490,60,44,96),P(290,270),P(300,310),'seen',GREEN,{f:P(27,29)});['75','76','77'].forEach((n,i)=>box('n'+i,...B(512,114+i*78,64,154+i*80),P(246,230),P(68,70),n,GREEN,{f:P(31,33)}));box('w2',...B(820,150,344,190),P(290,270),P(120,130),'$0',GREEN,{f:P(44,48)});label('wl',...B(965,300,479,350),"Omar's wallet",YELLOW,{f:P(27,29)});
fit(T(4)-.3,['m2','tx'],{d:1.6,max:1.1});show('m2',T(4)+.1);show(['li','n0','n1'],w(4,'number')-.4,{up:0});show(['w2','wl'],w(4,'number')-.2);glow('m2',w(4,'number')-.2,1.2);show('tx',w(4,'together')-.3,{up:0});link('m2','tx',{side:P('auto','down'),on:w(4,'save')-.2,col:ORANGE,arrow:1,gap:6,dots:[[w(4,'save'),ORANGE,0,.8],[w(5,'comes')-.2,ORANGE,0,.8]]});show('n2',w(4,'money')-.2);flip('w2',w(4,'money')-.1,'$2');glow(['n2','w2'],w(4,'transaction')-.3,1.5);
// comes back
const T5=T(5);glow('m2',T5,1.4);hot('n2',w(5,'seventy')-.1,YELLOW);box('sk',...B(0,300,140,-120),P(260,380),P(84,90),'skip it',RED,{f:P(34,38)});show('sk',w(5,'skip')-.2);dim('m2',w(5,'skip'),.3);glow('w2',w(5,'two')-.1,2,GREEN);
// exactly once
const C=(x,y,px,py)=>spot(2,x,y,px,py);frame('kw',...C(0,0,40,-60),P(560,580),P(330,320),'exactly once, inside',PURPLE,{f:P(29,32)});box('kf',...C(40,110,80,60),P(220,230),P(120,120),'Kafka',PURPLE,{f:P(36,38)});box('fl',...C(300,110,350,60),P(220,230),P(120,120),'Flink',PURPLE,{f:P(36,38)});[['wallet','card'],['email','chat']].forEach(([n,ic],i)=>icon('ou'+i,ic,...C(920,70+i*200,180+i*300,440),n,ORANGE,{w:P(110,120)}));label('nl',...C(740,170,330,340),'needs the list',GREEN,{f:P(28,34)});if(WIDE){s.I.nl.x=s.I.nl.from.x=s.I.nl.end.x=C(920,0,0,0)[0];s.I.nl.y=s.I.nl.from.y=s.I.nl.end.y=400}fit(T(6)-.3,['kw','ou0','ou1','nl'],{d:1.6,max:1.15});show('kf',w(6,'kafka')-.2);show('fl',w(6,'flink')-.2);show('kw',w(6,'walls')-.4,{up:0});show('ou0',w(6,'wallet')-.2);show('ou1',w(6,'email')-.2);show('nl',w(6,'list')-.3,{up:0});
// remember
const D=(x,y,px,py)=>spot(3,x,y,px,py);[['1  check the number',GREEN,'check'],['2  do the work',TEAL,'work'],['3  move the bookmark',YELLOW,'bookmark']].forEach(([n,co,k],i)=>{box('r'+i,...D(i*420,120,60,i*190-100),P(390,540),P(120,120),n,co,{f:P(29,36)});show('r'+i,w(7,k)-.2);if(i)link('r'+(i-1),'r'+i,{side:P('auto','down'),on:w(7,'check')-.1+i*.15,col:GREY,arrow:1,gap:3})});label('ex',...D(615,30,330,-170),'every message may come twice',ORANGE,{f:P(34,32)});fit(T(7)-.3,['r0','r2','ex'],{d:1.6,max:1.1});show('ex',w(7,'twice')-.3,{up:0});
      } };
    }
  }
});
