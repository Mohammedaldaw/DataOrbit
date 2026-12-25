/* Module 01 storyboards, part 1. Each lesson is one board: the same things move from place to place while the voice explains them.
   js/app/board.js plays them; the format is in docs/build-spec.md, section 2b. */
DE_BOARDS({
  // The data engineering lifecycle: one order travels a road with four stops. The question waits at the end of the road.
  'de-lifecycle': {
    marks: [[0, 0], [1, 0], [2, 0], [2, 3], [3, 0], [4, 0], [5, 0], [5, 4], [6, 0]],
    notes: [
      [0, 'Three kinds of data', ['Orders sit in the app database, payments come from an outside company, and location dots arrive as a stream of events.']],
      [1, 'How often to copy', ['Pick the slowest method the business can live with: faster pipelines cost more to run and break in more ways.', 'Common choices: scheduled batches, change data capture from the database log, or an event stream such as Kafka.']],
      [4, 'Clean once, use everywhere', ['Write down the rules in one place, for example: an order counts only if it was delivered and paid. Every report then uses the same rule.', 'Keeping the raw copy means a bug in this step can be fixed and run again.']],
      [5, 'Who reads it', ['Dashboards, machine learning, and lists sent back into other tools all read the same clean table.']],
      [6, 'The undercurrents', ['Security, data management, DataOps, data architecture, orchestration and software engineering run under every stage. The name comes from the book Fundamentals of Data Engineering, by Joe Reis and Matt Housley.', 'A freshness check would have caught this failure the same night.']],
      [8, 'Start from the question', ['Teams that start from the sources often build tables nobody opens. Start from the decision, then find the data it needs.']]
    ],
    draw({ INK, GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(6,1)+3, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head}=s,W=WIDE;
  head(.3,'One tap,','three pieces of data',TEAL);head(q(1,0)-.2,'The same trip','every time',TEAL);head(q(1,1)-.2,'Other people','own the source',BLUE);head(q(2,0)-.1,'Ingestion:','copy it out',BLUE);head(q(2,3)-.2,'Raw copy:','exactly as it came',GREY);head(q(3,0)-.1,'Transformation:','clean and match',TEAL);head(q(4,0)-.1,'Serving:','people use it',GREEN);head(q(5,0)-.1,'A quiet','failure',RED);head(q(5,4)-.2,'Work under','every step',PURPLE);head(q(6,0)-.1,'The whole job','in one line',TEAL);head(q(6,2)-.1,'Start from','the question',YELLOW);
  // four stops, left to right on a computer, top to bottom on a phone
  const X=P([0,560,1000,1540],[0,0,0,0]),Y=P([0,0,0,0],[0,250,500,950]),FW=P([330,330,430,330],[640,640,640,640]),FH=P([336,336,430,336],[156,156,356,170]),COL=[BLUE,GREY,TEAL,GREEN],K=[BLUE,TEAL,ORANGE];
  const slot=(i,k)=>W?{x:X[i]+20,y:58+k*88,w:290}:{x:20+k*204,y:Y[i]+64,w:192};
  ['sources','raw copy','clean table','used by'].forEach((n,i)=>add('st'+i,{kind:'frame',x:X[i],y:Y[i],w:FW[i],h:FH[i],s:n,f:P(29,26),col:COL[i],hc:COL[i]}));
  add('omar',{kind:'icon',icon:'person',x:P(-420,190),y:P(160,-190),w:110,s:'Omar',col:ORANGE});add('ph',{kind:'icon',icon:'phone',x:P(-240,430),y:P(160,-190),w:110,col:INK,hc:YELLOW});
  show(['omar','ph'],.2,{gap:.2});['orders','payments','dots'].forEach((t,k)=>add('c'+k,{x:P(-300,400),y:P(130,-220),w:120,s:t,col:K[k],hc:K[k],f:P(32,29),z:1}));
  const c=['c0','c1','c2'],r=['r0','r1','r2'];fit(0,['omar','ph','st0'],{max:1.15});
  hot('ph',q(0,1));cool('ph',q(0,1)+1.1);c.forEach((n,k)=>{const t=q(0,3)-.3+[0,w(0,'payment')-q(0,3),w(0,'trail')-q(0,3)][k];move(n,t-.05,.25,{a:1});move(n,t,1,slot(0,k))});
  add('ask',{x:P(20,60),y:P(390,210),w:P(560,560),h:74,s:'How many couriers on Friday?',col:YELLOW,hc:YELLOW,f:P(31,31),al:'center'});fit(q(0,4)-.6,['omar','ph','st0','ask'],{max:1.15});show('ask',q(0,4)-.1);move('ask',q(0,4)+1.4,.5,{hot:1});
  // the question flies to the end of the road, and the road appears between them
  move('ask',q(1,0)-.2,1.5,{x:X[3]+P(-230,40),y:Y[3]+P(-110,196),hot:0});hide(['omar','ph'],q(1,0)+.2);range(4).forEach(i=>show('st'+i,q(1,0)+.4+i*.35,{up:0}));
  link('st1','st2',{side:P('auto','down'),on:q(1,0)+1.2,arrow:1,gap:8,col:GREY,flow:[{on:q(3,0),off:q(5,1),col:TEAL}],dots:[[q(6,4)+1,YELLOW,true]]});link('st2','st3',{side:P('auto','down'),on:q(1,0)+1.6,arrow:1,gap:8,col:GREY,flow:[{on:q(4,0),off:q(5,1),col:GREEN}],dots:[[q(6,4)+.2,YELLOW,true]]});
  const all=['st0','st1','st2','st3','ask'];fit(q(1,0)-.1,all,{d:1.8});
  fit(q(1,1)-.4,['st0'],{max:1.2,pad:P(60,10)});add('own0',{kind:'label',s:P('the app team','app team'),x:P(-20,116),y:P(90,185),al:P('right','center'),col:BLUE});add('own1',{kind:'label',s:P('a payment company','payment company'),x:P(-20,390),y:P(178,185),al:P('right','center'),col:TEAL});
  hot('c0',w(1,'app'));show('own0',w(1,'app'),{up:0});hot('c1',w(1,'company'));show('own1',w(1,'company')-.3,{up:0});move(c,q(1,2)+.2,.4,{hot:1,hc:RED},.1);cool(c,q(1,2)+1.8);hide(['own0','own1'],q(2,0)-.4);
  // ingestion
  fit(q(2,0)-.3,['st0','st1']);const spd=[['every few\nminutes',.35,2],['once an\nhour',.3,1],['never\nstops',.8,5]];
  range(3).forEach(k=>{const t=q(2,2)+[0,w(2,'payments')-q(2,2),w(2,'dots')-q(2,2)][k],a=slot(0,k),b=slot(1,k);copy('r'+k,'c'+k,q(2,1)-.5+k*.15);move('r'+k,q(2,1)-.4+k*.15,1.1,b);link('c'+k,'r'+k,{side:P('auto','down'),on:q(2,1)+.7+k*.1,gap:4,flow:[{on:t,off:q(5,1)-(k==1?0:-60),col:K[k],v:spd[k][1],n:spd[k][2]}]});
    add('v'+k,{kind:'label',s:spd[k][0],x:P(445,a.x+a.w/2+14),y:P([48,136,224][k],203),al:P('center','left'),f:21,col:K[k]});show('v'+k,t,{up:0});if(W)s.I['v'+k].s=spd[k][0].replace('\n',' ')});
  hide(['v0','v1','v2'],q(2,3)-.3);fit(q(2,3)-.3,['st1'],{max:1.25,pad:P(40,0)});hot('st1',q(2,3)+.2,GREY);cool('st1',q(2,4)+1);hot(r,q(2,4),YELLOW);cool(r,q(2,4)+2);
  // transformation: the rows come out of the raw copy, mess and all
  const TX=X[2]+P(18,60),TY=Y[2]+P(104,100),cw=P([92,116,170],[120,150,210]),gx=k=>TX+[0,cw[0]+8,cw[0]+cw[1]+16][k],gy=n=>TY+n*P(76,62);
  const R=[['101','"38"'],['102','"25"'],['102','"25"'],['103','"16"']],pay=['card','wallet','','card'];fit(q(3,0)-.4,['st2'],{max:1.25,pad:P(20,0)});
  ['order','amount','paid by'].forEach((t,k)=>add('th'+k,{kind:'label',s:t,x:gx(k)+2,y:TY-22,f:P(24,22),col:[BLUE,YELLOW,TEAL][k]}));show(['th0','th1'],q(3,0)+.5,{up:0});
  R.forEach((v,n)=>{v.forEach((t,k)=>{add(`m${n}${k}`,{x:X[1]+P(200,200),y:Y[1]+90,w:cw[k],h:P(66,54),s:t,f:P(29,27),col:[BLUE,YELLOW][k],pad:14});move(`m${n}${k}`,q(3,0)+.1+n*.12,.2,{a:1});move(`m${n}${k}`,q(3,0)+.1+n*.12,1.1,{x:gx(k),y:gy(n)})})});
  move(range(4).map(n=>`m${n}1`),q(3,1)+.2,.4,{hot:1,hc:RED},.08);const tw=w(3,'twice');cool(['m01','m31','m11','m21'],tw-.5);move(['m10','m11','m20','m21'],tw-.1,.4,{hot:1,hc:RED});
  const u=q(3,2);move(['m20','m21'],u,.8,{y:gy(1)});move(['m10','m11','m20','m21'],u+.6,.4,{hot:0});hide(['m20','m21'],u+.8,.3);move('st2',u+1,.7,{h:FH[2]-P(76,62)});move(['m30','m31'],u+.4,.8,{y:gy(2)});['m01','m11','m31'].forEach((m,n)=>flip(m,u+1+n*.15,['$38','$25','$16'][n]));
  const pt=w(3,'match');show('th2',pt,{up:0});[0,1,3].forEach((n,j)=>{add('pp'+j,{x:X[1]+P(200,300),y:Y[1]+P(170,90),w:cw[2],h:P(66,54),s:pay[n],f:P(29,27),col:TEAL,pad:14});move('pp'+j,pt+.05+j*.15,.2,{a:1});move('pp'+j,pt+.05+j*.15,1.1,{x:gx(2),y:gy(j)})});
  const good=['m00','m01','pp0','m10','m11','pp1','m30','m31','pp2'];move(good,q(3,4)-.1,.5,{hot:1,hc:GREEN},.06);move(good,q(4,0)-.4,.5,{hot:0});
  // serving
  const U=[['chart','operations'],['money','finance'],['brain','model']];U.forEach(([ic,n],k)=>{add('u'+k,{kind:'icon',icon:ic,x:X[3]+P(80,120+k*200),y:Y[3]+P(92+k*92,86),w:P(56,58),s:W?'':n,col:GREEN,hc:YELLOW,f:25});if(W)add('un'+k,{kind:'label',s:n,x:X[3]+128,y:92+k*92,f:30,col:GREEN});show(W?['u'+k,'un'+k]:'u'+k,q(4,k+1)-.1,{up:0});hot('u'+k,q(4,k+1)+.2);move('u'+k,q(4,k+1)+1.6,.5,{hot:0})});
  fit(q(4,0)-.4,W?['st2','st3','ask']:['st2','st3','ask']);hot('ask',q(4,1)+.3);cool('ask',q(5,0)-.4);
  // the night it breaks
  fit(q(5,0)-.5,all,{d:1.8});flip('c1',q(5,0)+1.4,'renamed!');hot('c1',q(5,0)+1.4,RED);add('x',{kind:'icon',icon:'cross',x:P(445,316),y:P(178,203),w:70,col:RED,z:6,lw:6});show('x',q(5,1),{up:0});move('r1',q(5,1)+.2,.5,{hot:1,hc:RED});
  hot('st3',q(5,2)+.5,RED);add('old',{kind:'label',s:"yesterday's numbers",x:X[3]+P(165,508),y:Y[3]+P(376,-24),al:'center',col:RED,f:32});show('old',w(5,'yesterdays')-.2,{up:0});
  const under=[['checks'],['right order'],['access']];under.forEach(([t],k)=>{add('un_'+k,{x:P(k*635,20+k*204),y:P(500,1240),w:P(600,192),h:P(74,66),s:t,f:P(36,27),al:'center',col:PURPLE,hc:PURPLE})});
  fit(q(5,4)-.3,[...all,'un_0','un_2'],{d:1.2});['checks','jobs','control'].forEach((n,k)=>{show('un_'+k,w(5,n)-.2);hot('un_'+k,w(5,n)+.1)});
  hide(['x','old'],q(6,0)-.6);flip('c1',q(6,0)-.4,'payments');cool(['c1','r1','st3','un_0','un_1','un_2'],q(6,0)-.4);
  ['collect','keep','clean','serve'].forEach((n,i)=>{hot('st'+i,w(6,n)-.1,COL[i]);move('st'+i,w(6,n)+1.4,.6,{hot:0})});hot('ask',q(6,3)-.1);[3,2,1,0].forEach((i,n)=>hot('st'+i,q(6,4)+n*.75,YELLOW))
      } };
    }
  },

  // OLTP and OLAP: checkouts on one side, a report on the other, one table in the middle. Then the table gets a second home, saved as columns.
  'oltp-olap': {
    marks: [[0, 0], [1, 0], [1, 4], [2, 0], [2, 3], [3, 0], [4, 0], [4, 3], [5, 0], [6, 0], [6, 3]],
    notes: [
      [0, 'Same database, two jobs', ['Locks are only part of it. A big report also uses up disk reads, memory and processor time that checkouts need.']],
      [1, 'What the letters mean', ['OLTP systems are judged by how many small transactions they finish each second. OLAP systems are judged by how fast they answer one big question.']],
      [5, 'A copy of the database helps, a little', ['A read replica keeps checkout safe, but it still stores rows, so the report itself stays slow. The warehouse fixes both.']],
      [6, 'How the copy stays fresh', ['Fifteen minutes is a choice. Use the slowest refresh the business can live with, or change data capture when it needs to be close to live.', 'Warehouses save single rows slowly, so new data goes in as files or batches.']],
      [9, 'OLTP and OLAP together', ['Name the kind of work first, then the store that fits it. Saying who reads the data and how many rows they touch is a strong interview answer.']]
    ],
    draw({ INK, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(6,4)+1.5, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head,table}=s,W=WIDE;
  head(.3,'Dinner time','',INK);head(q(0,2)-.2,'Checkout','gets slow',RED);head(q(1,0)-.1,'A checkout:','small and fast',BLUE);head(q(1,5)-.2,'OLTP:','many tiny writes',BLUE);head(q(2,0)-.1,'A report:','reads a lot',YELLOW);head(q(2,3)-.2,'OLAP:','one huge read',YELLOW);head(q(3,0)-.1,'One database,','one line',RED);head(q(4,0)-.1,'Its own','place',TEAL);head(q(5,0)-.1,'Why not','only this one?',RED);head(q(6,0)-.1,'What does the work','look like?',TEAL);
  // the app database, with its rows
  const TX=P(330,30),TY=P(100,330),cw=P([96,150,128,120],[120,170,160,140]),R=[['881','Omar','5 Oct','$20'],['882','Sara','5 Oct','$34'],['883','Lina','6 Oct','$12'],['884','Omar','6 Oct','$27']],C=[BLUE,ORANGE,PURPLE,GREEN];
  add('db',{kind:'frame',x:TX-26,y:TY-92,w:cw.reduce((a,b)=>a+b+8,44),h:470,s:'app database',f:P(30,38),col:BLUE,hc:RED});
  const t=table('t',{x:TX,y:TY,cols:['order','name','date','amount'].map((n,i)=>[n,cw[i],C[i]]),rows:R,h:62,f:P(27,29)});
  // the people who check out, and finance
  range(3).forEach(i=>{add('p'+i,{kind:'icon',icon:'phone',x:P(90,120+i*200),y:P(110+i*150,30),w:96,col:ORANGE,hc:YELLOW});link('p'+i,'db',{side:P('auto','down'),on:.9+i*.15,gap:6,arrow:1,flow:[{on:1.2+i*.2,off:q(0,2)-.3,col:ORANGE,v:.8,n:4},{on:q(0,2)-.3,off:q(0,3)+1.2,col:RED,v:.18,n:4},{on:q(4,4),off:q(5,0),col:ORANGE,v:.8,n:4},{on:q(6,1),off:q(6,3)+2,col:ORANGE,v:.8,n:4}]})});
  const FX=P(1040,320),FY=P(260,960);add('fin',{kind:'icon',icon:'chart',x:FX,y:FY,w:116,s:'finance',f:28,col:YELLOW,hc:YELLOW});
  const all=['p0','p1','p2','db'];fit(0,[...all,'fin']);show(['p0','p1','p2'],.2,{gap:.15});show('db',.5,{up:0});t.show(.8);show('fin',q(0,1)-.1);hot('fin',q(0,1)+.4);const f1=link('fin','db',{side:P('auto','down'),on:q(0,1)+.6,gap:8,arrow:1,off:q(4,0)-.1});
  hot('db',q(0,2)+.1,RED);hot(['p0','p1','p2'],q(0,2)+.2,RED);cool(['db','p0','p1','p2'],q(1,0)-.4);cool('fin',q(1,0)-.4);
  // one checkout
  dim(['fin','p0','p2'],q(1,0)-.2,.12);dim(t.all,q(1,0)-.2,.3);const N=P({x:TX,y:TY+4*70},{x:TX,y:TY+4*70});range(4).forEach(k=>{add('n'+k,{x:P(20,300),y:P(230,40),w:cw[k],h:62,s:['885','Omar','6 Oct','$38'][k],col:C[k],hc:GREEN,f:P(27,29),z:3})});
  range(4).forEach(k=>{move('n'+k,q(1,1)-.1,.2,{a:1});move('n'+k,q(1,1)+k*.07,1.1,{x:t.X[k],y:TY+4*70})});
  add('pay',{x:P(20,300),y:P(250,60),w:P(230,240),h:62,s:'payment $38',f:P(27,29),col:TEAL,hc:GREEN,z:3});move('pay',w(1,'payment')-.4,.2,{a:1});move('pay',w(1,'payment')-.3,1.1,{x:TX+P(272,364),y:TY-78});
  const nw=['n0','n1','n2','n3'],trip=[...nw,'pay'];hot(trip,q(1,2),GREEN,.04);add('ms',{kind:'label',s:'3 ms',x:P(940,280),y:P(260,780),f:40,bold:700,col:GREEN});
  show('ms',w(1,'milliseconds')-.5,{up:0});hide('ms',q(1,3)-.2);move(trip,q(1,3)+.3,.4,{hot:1,hc:RED});move(trip,w(1,'cancelled')-.1,.5,{a:.15});move(trip,q(1,4)-.2,.6,{a:1,hot:0});hot(trip,q(1,4),GREEN,.04);
  add('oltp',{x:P(40,170),y:P(560,-120),w:P(250,300),h:74,s:'OLTP',f:40,bold:700,al:'center',col:BLUE,hc:BLUE});fit(q(1,5)-.5,[...all,'oltp','fin']);show('oltp',q(1,5)-.1);hot('oltp',q(1,5)+.3);undim(['p0','p2'],q(1,5)-.2);cool('oltp',q(2,0)-.3);
  // the report reads two columns, all the way down
  hide('pay',q(2,0)-.3);cool(nw,q(2,0)-.3);undim([...t.all,'fin'],q(2,0)-.3);dim(['p0','p1','p2','oltp'],q(2,0)-.2,.15);hot('fin',q(2,0)+.1,YELLOW);
  flip('db',q(2,2)-.2,'50 million orders');const dt=[...t.col(2),'n2'],am=[...t.col(3),'n3'];hot(dt,w(2,'date')-.2,YELLOW,.12);hot(am,w(2,'amount')-.2,YELLOW,.12);dim([...t.col(0),...t.col(1),'n0','n1'],w(2,'amount')+.4,.25);
  add('olap',{x:P(930,170),y:P(560,1130),w:P(250,300),h:74,s:'OLAP',f:40,bold:700,al:'center',col:YELLOW,hc:YELLOW});fit(q(2,3)-.5,[...all,'oltp','fin','olap']);show('olap',q(2,3)-.1);hot('olap',q(2,3)+.3);cool('olap',q(3,0)-.3);
  // the clash
  undim(['p0','p1','p2','oltp',...t.col(0),...t.col(1),'n0','n1'],q(3,0)-.3);const wt=q(3,2);move([...t.cells,...nw],wt-.1,.4,{hot:1,hc:RED},.05);hot('db',wt,RED);
  add('wait',{kind:'label',s:'waiting',x:P(30,320),y:P(20,-60),al:P('left','center'),f:30,col:RED});if(W)show('wait',q(3,3)-.1,{up:0});else{flip('oltp',q(3,3)-.1,'waiting');s.hot('oltp',q(3,3),RED);cool('oltp',q(4,0)-.3);flip('oltp',q(4,0)-.3,'OLTP')}hot(['p0','p1','p2'],q(3,3),RED,.12);
  // a second home: the same values, saved as columns
  const r=q(4,0)-.3;cool([...t.cells,...nw,'db','p0','p1','p2'],r);hide('wait',r);const HX=P(1170,30),HY=P(100,890),hw=P(700,620);add('wh',{kind:'frame',x:HX-26,y:HY-92,w:hw,h:P(470,440),s:'warehouse',f:P(30,38),col:TEAL,hc:TEAL});
  move('fin',q(4,0)-.1,1.4,{x:P(1980,320),y:P(260,1340)});move('olap',q(4,0)-.1,1.4,{x:P(1790,170),y:P(560,1440)});const big=['p0','p1','p2','db','wh','fin','oltp','olap'];fit(q(4,0)-.1,big,{d:1.7});show('wh',q(4,0)+.6,{up:0});link('fin','wh',{side:P('auto','down'),on:q(4,0)+1.3,gap:8,arrow:1});
  link('db','wh',{side:P('auto','down'),on:q(4,1)-.1,gap:6,arrow:1,col:PURPLE,flow:[{on:q(4,1)+.5,off:1e9,col:PURPLE,v:.7,n:3}]});add('pipe',{kind:'label',s:'pipeline',x:P(1009,430),y:P(200,754),al:'center',f:P(30,30),col:PURPLE,hc:PURPLE});show('pipe',w(4,'pipeline')-.2,{up:0});
  const rows=[...t.rows,nw],hx=n=>HX+n*P(130,118),hy=k=>HY-10+k*P(90,82);rows.forEach((row,n)=>row.forEach((c,k)=>{const id='v'+n+k;copy(id,c,q(4,1)+.5+n*.12,{z:4});move(id,q(4,1)+.55+n*.12+k*.04,1.4,{x:hx(n),y:hy(k),w:P(122,110)})}));
  const VC=k=>range(5).map(n=>'v'+n+k);fit(q(4,3)-.4,W?['wh','fin','olap']:['wh','fin','olap'],{max:1.15});hot(VC(2),w(4,'date')-.2,YELLOW,.05);hot(VC(3),w(4,'amount')-.2,YELLOW,.05);dim([VC(0),VC(1)],w(4,'skips')-.1,.2);hot('fin',q(4,3));
  fit(q(4,4)-.4,big,{d:1.5});cool([VC(2),VC(3),'fin'],q(5,0)-.3);undim([VC(0),VC(1)],q(5,0)-.3);hot('db',q(4,4)+.2,GREEN);cool('db',q(5,0)-.3);
  // one row at a time is what it is bad at
  dim(['p0','p1','p2','db','oltp','pipe',...t.all,...nw],q(5,0)-.1,.12);hot('wh',q(5,1)+.6,GREEN);move('wh',q(5,2)-.2,.4,{hot:0});add('one',{x:P(908,140),y:P(330,640),w:P(210,240),h:66,s:'1 order',f:30,al:'center',col:ORANGE,hc:RED,z:6,free:1});
  range(3).forEach(i=>{const u=q(5,2)+.1+i*1.15;move('one',u,.3,{a:1});move('one',u+.1,.55,{x:P(1060,140),y:P(330,760)});move('one',u+.65,.2,{a:0});move('one',u+.9,.05,{x:P(908,140),y:P(330,640)})});hot('one',q(5,2)+1);hot('wh',q(5,2)+1.2,RED);
  // which work, which store
  cool('wh',q(6,0)-.3);undim(['p0','p1','p2','db','oltp','pipe',...t.all,...nw],q(6,0)-.3);
  hot('oltp',q(6,1)+.2,BLUE);hot('db',q(6,1)+.6,BLUE);flip('db',w(6,'row')-.2,'row store: Postgres');hot('olap',q(6,2)+.2,YELLOW);hot('wh',q(6,2)+.6,TEAL);flip('wh',w(6,'column')-.2,'column store');hot('pipe',q(6,4)-.1);move('pipe',q(6,4),.4,{sc:1.25})
      } };
    }
  },

  // Row store and column store: the same thirty boxes, first saved order after order, then column after column.
  'row-vs-column': {
    marks: [[0, 0], [1, 0], [1, 4], [2, 0], [3, 0], [4, 0], [4, 4], [5, 0], [6, 0], [6, 4], [6, 7], [7, 0]],
    notes: [
      [0, 'A real test, not a guess', ['The sizes come from 2 million generated orders: a 276 MB SQLite file and a 65 MB Parquet file.']],
      [1, 'How one order is found', ['The orders sit in a tree sorted by order number. Four pages of 4 KB lead to the order, so the read is 16 KB.', 'An index on city and amount would let a row store answer the Riyadh question faster. It takes space, adds work to every new order, and helps only that kind of question.']],
      [4, 'What was measured', ['On one thread the question took 15 ms in DuckDB, against 216 ms in SQLite. The engines differ too, so the layout does not explain all of that gap.', 'In a real Parquet file the columns are laid out inside each group of rows, not once for the whole file.']],
      [7, 'What a column store pays', ['Reading one order took 3.3 MB, against 16 KB in the row store.', 'A finished Parquet file is not edited in place, so column stores prefer orders in big batches.', 'SELECT * reads every column: the full 65 MB, 24 times more than the Riyadh question.']],
      [8, 'Row store and OLTP, column store and OLAP', ['OLTP and OLAP name the kind of work. Row and column name how the data is saved. They usually go together because each layout suits that work: PostgreSQL and MySQL save rows, BigQuery and Snowflake save columns.', 'The cost of keeping both: the column copy is always a little behind the app, and the pipeline needs looking after.']]
    ],
    draw({ INK, GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(3,2)+1, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head}=s,W=WIDE,n6=range(6),n5=range(5);
  const D=[['101','Omar','Riyadh','$12','garlic'],['102','Sara','Riyadh','$30','door'],['103','Lina','Jeddah','$9','call'],['104','Fahad','Riyadh','$18','onion'],['105','Noura','Dammam','$16','ring'],['106','Yousef','Riyadh','$22','gate 4']],C=[BLUE,ORANGE,TEAL,YELLOW,PURPLE],H=['order','name','city','amount','note'];
  head(.3,'Two million','orders',INK);head(q(1,0)-.1,'How are they','saved?',INK);head(q(1,3)-.2,'One order','one row',ORANGE);head(q(1,5)-.2,'Row store:','order after order',BLUE);head(q(2,0)-.1,'One question','reads everything',RED);head(q(3,0)-.1,'Same values,','new order',TEAL);head(q(3,2)-.2,'Column store:','column by column',TEAL);head(q(4,0)-.1,'How much did','Riyadh sell?',YELLOW);head(q(4,4)-.1,'We never','touched the rest',GREEN);head(q(4,5)-.1,'Two million orders,','same question',YELLOW);head(q(5,0)-.1,'Columns for','everything?',RED);head(q(6,0)-.1,'Keep','both',TEAL);head(q(6,3)-.2,'OLTP:','one order at a time',BLUE);head(q(6,4)-.1,'OLAP:','one big question',YELLOW);head(q(6,7)-.1,'In between:','a pipeline',PURPLE);head(q(7,0)-.1,'You build','the middle',PURPLE);
  const id=(r,k)=>`c${r}${k}`,row=r=>n5.map(k=>id(r,k)),col=k=>n6.map(r=>id(r,k)),all=n6.flatMap(row);
  // three ways to lay the same boxes out
  const TW=P(150,122),grid=(r,k)=>({x:k*(TW+8),y:r*68}),LW=P(112,122),cellx=i=>i*(LW+3);
  const rows=(r,k)=>W?{x:cellx((r%2)*5+k)+(r%2)*26,y:Math.floor(r/2)*110}:{x:cellx(k),y:r*78},cols=(r,k)=>W?{x:cellx(r),y:k*96}:{x:r*102,y:k*110};
  D.forEach((v,r)=>v.forEach((t,k)=>add(id(r,k),{...grid(r,k),w:TW,h:60,s:t,col:C[k],hc:YELLOW,f:P(25,23),pad:P(13,9),z:1})));H.forEach((t,k)=>add('h'+k,{kind:'label',s:t,x:k*(TW+8)+2,y:-22,f:22,col:C[k]}));const hs=n5.map(k=>'h'+k);
  fit(0,[...hs,...all],{max:1.05,pad:P(0,0)});show(hs,.4,{gap:.06,up:0});n6.forEach(r=>show(row(r),.6+r*.18,{gap:.05}));
  hot(row(0),q(0,1)+.1,ORANGE,.06);cool(row(0),q(0,2)-.2);hot(col(2),q(0,2)+.3,YELLOW,.05);cool(col(2),q(0,3)-.3);n6.forEach(r=>move(row(r),q(0,3)+.1+r*.25,.4,{hot:1,hc:RED},.03));cool(all,q(0,4));
  // saved as rows: first Omar's, then the next one right after it
  const rest=n6.slice(1).flatMap(row);dim(rest,q(1,0)-.2,.12);hide(hs,q(1,0)-.2);n5.forEach(k=>hot(id(0,k),q(1,2)+.05+[0,.55,1,1.4,2][k],ORANGE));
  all.forEach((c,i)=>{const r=Math.floor(i/5),k=i%5,t=r?q(1,4)-.1+(r-1)*.45+k*.05:q(1,3)-.2+k*.08;move(c,t,1,{...rows(r,k),w:LW});if(r)move(c,t,.5,{a:1})});
  fit(q(1,3)-.3,row(0),{max:P(1.5,1.05)});fit(q(1,4)-.1,all,{d:2,max:1.05,pad:P(10,0)});cool(row(0),q(1,4)+.4);
  add('disk',{kind:'label',s:'one long line on the disk',x:P(550,310),y:P(370,-40),al:'center',f:30,col:GREY});show('disk',w(1,'line')-.4,{up:0});hide('disk',q(2,0)-.3);hot(row(0),q(1,6)+.1,ORANGE,.05);cool(row(0),q(2,0)-.3);
  // finance wants two of the five, but has to read past all of them
  move([...col(2),...col(3)],q(2,1)+.3,.45,{hot:1,hc:YELLOW},.05);const rd=q(2,3);move(all.filter((c,i)=>i%5!==2&&i%5!==3),rd,.35,{hot:1,hc:RED},.11);
  add('mb',{x:P(330,120),y:P(370,500),w:P(440,380),h:84,s:'0 MB read',f:36,al:'center',col:RED,hc:RED});fit(rd-.3,[...all,'mb'],{max:1.05});show('mb',rd);s.count('mb',rd+.3,Math.max(1.5,q(2,4)-rd+1.6),0,276,n=>Math.round(n)+' MB read');
  // the same boxes, sorted into columns
  cool(all,q(3,0)-.3);hide('mb',q(3,0)-.3);const at=[w(3,'numbers')-.6,w(3,'names')-.3,w(3,'cities')-.3,w(3,'amounts')-.3,w(3,'notes')-.3];
  // step aside first, so nothing lands on something else
  all.forEach((c,i)=>{const r=Math.floor(i/5),k=i%5,g=grid(r,k);move(c,q(3,0)+.1+r*.05+k*.03,1.1,{x:P(g.x*1+150,g.x),y:P(r*66-20,r*78),a:.45})});
  fit(q(3,0),all,{d:1.2,max:1});n5.forEach(k=>n6.forEach(r=>{const u=at[k]+r*.06;move(id(r,k),u,.95,{...cols(r,k),w:P(LW,98)});move(id(r,k),u,.4,{a:1})}));
  const area={x0:0};add('span',{x:0,y:P(-34,0),w:P(1080,610),h:P(478,500),b:0,s:''});fit(at[0]-.2,['span'],{d:1.6,max:1.1});n5.forEach(k=>{const p=cols(0,k);add('t'+k,{kind:'label',s:H[k],x:p.x+2,y:p.y-22,f:22,col:C[k]});show('t'+k,at[k]+.5,{up:0})});const ts=n5.map(k=>'t'+k);
  // finance asks again
  dim([col(0),col(1),col(4),'t0','t1','t4'],q(4,1)-.2,.18);dim([col(3),'t3'],q(4,1)-.2,.45);const RY=[0,1,3,5],pl=['one','two','four','six'];RY.forEach((r,i)=>hot(id(r,2),w(4,pl[i])-.2,YELLOW));undim([col(3),'t3'],q(4,2)-.2);RY.forEach((r,i)=>{hot(id(r,3),q(4,2)+.2+i*.22,YELLOW)});
  const SX=P(760,170),SY=P(273,600);add('sum',{x:SX,y:SY,w:P(320,270),h:90,s:'',f:48,al:'center',col:GREEN,hc:GREEN,z:0});fit(q(4,3)-.6,['span','sum'],{max:1.1});show('sum',q(4,3)-.3);RY.forEach((r,i)=>{const c='a'+r;copy(c,id(r,3),q(4,3)-.1+i*.18,{z:5});move(c,q(4,3)-.05+i*.18,1,{x:SX+P(105,80),y:SY+15});move(c,q(4,3)+.8+i*.18,.25,{a:0})});
  s.count('sum',q(4,3)+.5,1.5,0,82,n=>'$'+Math.round(n));hot('sum',w(4,'eighty')-.2);
  // the two sizes, drawn to scale
  const all2=[...all,...ts];hide([...all2,'sum'],q(4,5)-.4);const BX=P(-20,0),BY=P(1000,1300),BW=P(1100,610);[['row store','276 MB',276,RED],['column store','under 3 MB',3,GREEN]].forEach(([n,m,v,co],i)=>{add('bl'+i,{kind:'label',s:n,x:BX,y:BY+i*190,f:32,col:co});add('bb'+i,{x:BX,y:BY+30+i*190,w:4,h:76,s:'',col:co,hc:co,r:6});add('bm'+i,{kind:'label',s:m,x:P(i?BX+34:BX+BW,i?BX+30:BX+BW),y:BY+(i&&1?68+190:0),al:i?'left':'right',f:34,bold:700,col:co})});
  fit(q(4,5)-.3,[]. concat('bl0','bb0','bl1','bb1',add('bs',{x:BX,y:BY-20,w:BW,h:330,b:0})),{d:1.7,max:1.05});show(['bl0','bl1'],q(4,5)+.1,{gap:.2,up:0});show(['bb0','bb1'],q(4,5)+.2,{up:0});hot(['bb0','bb1'],q(4,5)+.3);move('bb0',q(4,5)+.4,1.5,{w:BW});show('bm0',q(4,5)+1.2,{up:0});move('bb1',w(4,'less')-.2,.5,{w:BW*3/276});show('bm1',w(4,'three')-.2,{up:0});
  // what Omar pays for it
  fit(q(5,0)-.5,['span'],{d:1.6,max:1.1});hide(['bl0','bb0','bm0','bl1','bb1','bm1'],q(5,0)-.3);cool(all,q(5,0)-.6);move([...all,...ts],q(5,0)-.2,.6,{a:1});
  const five=w(5,'spread')-.2;dim(rest,q(5,1),.2);n5.forEach(k=>hot(id(0,k),five+k*.22,ORANGE));undim(rest,q(5,2)-.3);cool(row(0),q(5,2)-.3);
  ['107','Huda','Jeddah','$14','plates'].forEach((v,k)=>{const p=cols(6,k);add('n'+k,{x:P(880,k*102),y:P(k*96,560),w:P(LW,98),h:60,s:v,col:C[k],hc:RED,f:P(25,23),pad:P(13,9),z:3});show('n'+k,q(5,2)-.1+k*.05);move('n'+k,w(5,'five')+k*.3,.8,p);hot('n'+k,w(5,'five')+k*.3,RED)});if(W)fit(q(5,2)-.4,['span','n0'],{max:1.1});else{add('sp2',{x:0,y:0,w:710,h:620,b:0});fit(q(5,2)-.4,['sp2'],{max:1.1})}
  // both, side by side. The small boxes keep their colours
  const KY=P(900,1000),A={x:P(0,60),y:KY},B={x:P(760,60),y:KY+P(0,560)};const g=q(6,0)-.4;hide([...all,...ts,...n5.map(k=>'n'+k)],g);
  add('rs',{kind:'frame',...A,w:P(400,500),h:300,s:'row store',f:32,col:BLUE,hc:BLUE});add('cs',{kind:'frame',...B,w:P(400,500),h:300,s:'column store',f:32,col:TEAL,hc:TEAL});add('om',{kind:'icon',icon:'person',x:A.x+P(-150,250),y:A.y+P(150,-120),w:110,s:'Omar',f:30,col:ORANGE,hc:ORANGE});add('fi',{kind:'icon',icon:'chart',x:B.x+P(550,250),y:B.y+P(150,400),w:110,s:'finance',f:30,col:YELLOW,hc:YELLOW});
  range(4).forEach(r=>n5.forEach(k=>{add(`x${r}${k}`,{x:A.x+P(38,58)+k*P(66,78),y:A.y+66+r*56,w:P(60,72),h:40,s:'',col:C[k],hc:C[k],r:5,fill:.35});add(`y${r}${k}`,{x:B.x+P(38,58)+k*P(66,78),y:B.y+66+r*56,w:P(60,72),h:40,s:'',col:C[k],hc:C[k],r:5,fill:.35})}));
  fit(q(6,0)-.4,['rs','cs','om','fi'],{d:1.8,max:1.1});show(['rs','cs'],q(6,0)+.1,{gap:.3,up:0});range(4).forEach(r=>{show(n5.map(k=>`x${r}${k}`),q(6,0)+.5+r*.12,{gap:.03})});n5.forEach(k=>show(range(4).map(r=>`y${r}${k}`),q(6,0)+.9+k*.1,{gap:.03}));show(['om','fi'],q(6,0)+.7,{gap:.3});
  link('om','rs',{side:P('auto','down'),on:q(6,1),gap:8,pa:40,arrow:1,flow:[{on:q(6,2),off:q(6,4)-.5,col:ORANGE,v:.9,n:2}]});link('fi','cs',{side:P('auto','down'),on:q(6,4),gap:8,arrow:1});
  range(4).forEach(r=>hot(n5.map(k=>`x${r}${k}`),q(6,2)+.3+r*.7,'',.02));cool(range(4).flatMap(r=>n5.map(k=>`x${r}${k}`)),q(6,4)-.3);[2,3].forEach(k=>hot(range(4).map(r=>`y${r}${k}`),w(6,'column',1)-.3+(k-2)*.3,YELLOW,.05));cool([2,3].flatMap(k=>range(4).map(r=>`y${r}${k}`)),q(6,7)-.3);
  add('tp',{x:A.x+P(80,0),y:A.y+P(330,322),w:P(240,200),h:72,s:'OLTP',f:38,bold:700,al:'center',col:BLUE,hc:BLUE});add('ap',{x:B.x+P(80,0),y:B.y+P(330,-90),w:P(240,200),h:72,s:'OLAP',f:38,bold:700,al:'center',col:YELLOW,hc:YELLOW});fit(q(6,3)-.4,['rs','cs','om','fi','tp','ap'],{max:1.1});show('tp',w(6,'oltp')-.3);hot('tp',w(6,'oltp'));show('ap',w(6,'olap')-.3);hot('ap',w(6,'olap'));cool(['tp','ap'],q(6,7)-.3);
  link('rs','cs',{side:P('auto','down'),on:q(6,7)-.1,gap:8,arrow:1,col:PURPLE,flow:[{on:q(6,8),col:PURPLE,v:.6,n:4}]});
  add('pl',{kind:'label',s:'pipeline',x:P(580,335),y:A.y+P(110,430),al:P('center','left'),f:32,bold:700,col:PURPLE,hc:PURPLE});show('pl',w(6,'pipeline')-.2,{up:0});
  hot(['om','tp'],q(7,0)+.6);cool(['om','tp'],q(7,1)-.1);hot(['fi','ap'],q(7,1)+.4);cool(['fi','ap'],q(7,2)-.1);move('pl',q(7,2),.5,{sc:1.35});move('pl',q(7,3),.5,{sc:1.6})
      } };
    }
  },

  // Normalization: a phone number saved three times becomes a phone number saved once. One board, one camera.
  'normalization': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 3], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [0, 'This has a name', ['When the same fact is saved in many rows and one is missed, it is called an update anomaly.', 'It has two sisters. You cannot save a customer who has not ordered yet, and deleting the only order of a customer also deletes their phone number.']],
      [2, 'How a table points to another', ['The ID in the customers table is its primary key. The same ID inside orders is a foreign key.', 'People share names, so tables point to an ID and never to a name.']],
      [5, 'First normal form', ['Each box holds one value, so you can count, filter and join on it. No lists inside a box.']],
      [6, 'Second normal form', ['The key here is order and item together. Every other column must depend on both. Price depends on the item alone, so it leaves.', 'Real shops also save the price that was paid on each order line, because the menu price changes later. That is a different fact.']],
      [7, 'Third normal form', ['A column must depend on the key, not on another ordinary column. Phone depended on the customer, and the customer was not the key of orders.']],
      [8, 'When people skip it', ['Normalize where the app writes all day (OLTP), so each change happens once.', 'A warehouse (OLAP) mostly reads, so it often joins these tables once and keeps one wide copy. That is safe because nobody edits the copy by hand.']]
    ],
    draw({ INK, GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, WIDE }) {
      const OLD='555-0111',NEW='555-0199',LAST='555-0142',H=72,WHO=['Omar','Sara','Omar','Omar'],OM=[0,2,3];
      return { poster: q(7,2)+2.2, build(s) {
const wide=WIDE,{add,move,look,flip,link}=s,y=r=>r*H;
  [[.3,'One table','of food orders',BLUE],[q(1,0)+.1,'Change it','in 3 places',RED],[q(2,0)+.1,'Keep it','in one place',TEAL],[q(3,0)+.1,'Change it','once',GREEN],[q(4,0),'Three steps:','normal forms',INK],[q(4,1)-.2,'One value','in each box',PURPLE],[q(5,0)+.1,'Price','follows the item',YELLOW],[q(6,0)+.1,'Phone','follows the customer',TEAL],[q(7,0)+.1,'Every fact','has one home',GREEN]].forEach(h=>s.head(...h));
  // where the tables live. Orders at the top, customers beside them (under them on a phone), items below
  const CX=wide?640:0,CY=wide?0:410,LY=wide?470:670,IX=wide?640:0,IY=wide?470:1000;
  const lab=(id,t,x,y,col,a=0,o)=>add(id,{kind:'label',s:t,x,y,col,a,f:24,z:5,...o});
  const T1=(id,t,x,y,a=0)=>lab(id,t,x,y,INK,a,{f:32,bold:700});
  // the orders table
  T1('tO','orders',0,-74);[['order',BLUE],['customer',ORANGE],['phone',TEAL]].forEach(([t,co],j)=>lab('hO'+j,t,[2,140,308][j],-26,co));
  for(let r=0;r<4;r++){add('o'+r,{x:0,y:y(r)+24,w:130,s:String(101+r),col:BLUE,a:0,z:3});add('k'+r,{x:138,y:y(r),w:160,s:r===1?'8':'7',col:ORANGE,a:0,z:2,al:'center'});add('n'+r,{x:138,y:y(r)+24,w:160,s:WHO[r],col:ORANGE,a:0,z:4});add('p'+r,{x:306,y:y(r)+24,w:230,s:r===1?'555-0177':OLD,col:TEAL,a:0,z:4})}
  look(0,0,268,wide?100:120,P(1.36,1.16));
  move(['tO','hO0','hO1','hO2'],.1,.7,{a:1},.08);for(let r=0;r<4;r++)move(['o'+r,'n'+r,'p'+r],.35+r*.16,.8,{a:1,y:y(r)},.05);
  // Omar, three times
  move(['o1','n1','p1'],q(0,1)-.1,.6,{a:.3});move(OM.map(r=>'n'+r),q(0,1)+.2,.4,{hot:1},.3);move(OM.map(r=>'n'+r),q(0,2)-.2,.5,{hot:0});move(OM.map(r=>'p'+r),q(0,2)+.2,.4,{hot:1},.35);
  // the new number visits the rows. It forgets the last one
    move(OM.map(r=>'p'+r),q(1,0)-.4,.5,{hot:0});look(q(1,0)-.5,1.2,410,wide?100:120,P(1.32,.86));
  add('new',{x:1010,y:y(0),w:230,s:NEW,col:GREEN,hc:GREEN,a:0,hot:1,z:8});lab('newL','new number',592,-26,GREEN);move('newL',q(1,0)+.7,.6,{a:1});move('newL',q(1,1)-.3,.4,{a:0});
  move('new',q(1,0)+.1,1.1,{a:1,x:590});
  const N=r=>({x:590,y:y(r)});
  const put=(r,t)=>{s.I['p'+r].hc=GREEN;move('new',t-.05,.35,{x:546});flip('p'+r,t+.2,NEW);move('p'+r,t+.2,.35,{hot:1});move('new',t+.4,.35,{x:590})};
  put(0,q(1,1)+.1);move('new',q(1,2)-.45,.55,N(2));put(2,q(1,2)+.15);
  move('new',q(1,3)-.45,.8,{a:0,x:760});
  s.I.p3.hc=RED;move('p3',q(1,3)+.3,.6,{hot:1});
  // two numbers for one person: look at just those
  look(q(1,4)-.3,1.2,268,150,P(1.75,1.18));move(['o0','n0','p0'],q(1,4)-.2,.7,{a:.3});
  // customers get their own table
  T1('tC','customers',CX,CY-74);[['id',ORANGE],['name',ORANGE],['phone',TEAL]].forEach(([t,co],j)=>lab('hC'+j,t,CX+[2,90,258][j],CY-26,co));
  const all=['o0','n0','p0','o1','n1','p1'];look(q(2,0)-.5,1.5,...(wide?[563,105,1.05]:[268,225,1.12]));move(all,q(2,0)-.3,.8,{a:1});move(['p0','p2','p3'],q(2,0)-.2,.6,{hot:0});
  const g=q(2,1);[0,1,2,3].forEach(r=>{const to=r===1?1:0,t=g+.25+[0,.5,.25,.4][r];move('n'+r,t,1.3,{x:CX+88,y:CY+to*H});move('p'+r,t,1.3,{x:CX+256,y:CY+to*H})});
  flip('p3',g+1.0,NEW);['n2','n3','p2','p3'].forEach(i=>move(i,g+2.0,.3,{a:0}));move(['tC','hC1','hC2'],g+.9,.7,{a:1});move(['hO2','hO1'],g+.2,.6,{a:0});
  s.I.n0.hc=s.I.p0.hc=GREEN;move(['n0','p0'],q(2,2)+.1,.5,{hot:1},.9);move(['n0','p0'],q(2,3)-.4,.5,{hot:0});
  // the id slides out from behind the name, then travels back to every order
  const u=q(2,3);for(let i=0;i<2;i++){add('i'+i,{x:CX+88,y:CY+i*H,w:80,s:String(7+i),col:ORANGE,hc:YELLOW,a:0,al:'center',z:3});move('i'+i,u-.55,.01,{a:1});move('i'+i,u-.5,.7,{x:CX})}move(['hC0','hO1'],u-.3,.6,{a:1});
  [0,1,2,3].forEach(r=>{const o=s.I['k'+r],i=r===1?1:0;move('k'+r,0,.01,{x:CX,y:CY+i*H,w:80});move('k'+r,u+.15+r*.14,.01,{a:1});move('k'+r,u+.2+r*.14,1.1,{x:138,y:y(r),w:160});
    link('k'+r,'i'+i,{side:wide?'auto':'wrap',bend:0,on:u+1.35+r*.12,off:0,dots:r===1?[]:[[q(3,2)+.05+r*.12,GREEN,true]]})});
  move(['k0','k2','k3'],u+1.5,.4,{hot:1});move('i0',u+1.5,.4,{hot:1});move(['k0','k2','k3','i0'],q(3,0)-.2,.5,{hot:0});
  if(!wide)s.links.forEach(l=>{l.side='wrap';l.b=l.b==='i0'?'p0':'p1';l.B=s.I[l.b];l.bend=l.b==='p0'?150:100});
  // one change
  const v=q(3,1);look(q(3,0)-.4,1.3,...(wide?[563,125,1.1]:[285,240,1.12]));
  add('new2',{x:CX+256,y:CY+(wide?330:400),w:230,s:LAST,col:GREEN,hc:GREEN,hot:1,a:0,z:8});move('new2',q(3,0)+.2,1,{a:1,y:CY+(wide?190:170)});move('new2',v-.35,.65,{y:CY+16});flip('p0',v+.2,LAST);move('new2',v+.3,.4,{a:0});
  s.I.p0.hc=GREEN;move('p0',v+.2,.4,{hot:1});[0,2,3].forEach((r,n)=>{s.I['k'+r].hc=GREEN;move('k'+r,q(3,2)+.75+r*.12,.4,{hot:1})});
  move(['k0','k2','k3','p0'],q(4,0)-.5,.6,{hot:0});
  // steps one and two, on the items of each order
  T1('tL','order items',0,LY-74);[['order',BLUE],['item',PURPLE],['price',YELLOW]].forEach(([t,co],j)=>lab('hL'+j,t,[2,140,318][j],LY-26,co));
  T1('tI','items',IX,IY-74);[['item',PURPLE],['price',YELLOW]].forEach(([t,co],j)=>lab('hI'+j,t,IX+[2,180][j],IY-26,co));
  const top=['tO','hO0','hO1','o0','o1','o2','o3','k0','k1','k2','k3','tC','hC0','hC1','hC2','i0','i1','n0','n1','p0','p1'];
  move(top,q(4,0)-.3,.9,{a:wide?.16:0});const m=q(4,1);
  add('box',{x:138,y:LY,w:258,s:'',col:PURPLE,hc:RED,a:0,z:1});
  add('l0',{x:0,y:LY,w:130,s:'101',col:BLUE,a:0,z:4});add('l1',{x:0,y:LY,w:130,s:'101',col:BLUE,a:0,z:3});add('l2',{x:0,y:LY+H,w:130,s:'103',col:BLUE,a:0,z:4});
  add('m0',{x:138,y:LY,w:150,s:'burger,',b:0,col:PURPLE,a:0,z:4});add('m1',{x:272,y:LY,w:124,b:0,s:'cola',col:PURPLE,a:0,z:4});add('m2',{x:138,y:LY+H,w:258,s:'burger',col:PURPLE,a:0,z:4});
  const L4=[LY,LY+H,LY+2*H];
  move(['tL','hL0','hL1','l0','l1','l2','m2','box','m0','m1'],m-.9,.7,{a:1});look(m-.7,1.5,wide?205:215,LY+60,P(1.6,1.45));
  move('box',q(4,2)-.1,.5,{hot:1});
  const e=q(4,3);move(['l2','m2'],e-.35,.8,{y:L4[2]});move('m2',e-.35,.8,{w:170});move('box',e-.1,.5,{a:0});move(['m0','m1'],e-.1,.4,{b:1});flip('m0',e-.1,'burger');move('m1',e+.15,.9,{y:L4[1],x:138,w:170});move('l1',e+.15,.9,{y:L4[1]});move('m0',e+.15,.9,{w:170});
  // the price comes out from behind the item, repeats, and moves
  const z=q(5,0);['$6','$2','$6'].forEach((t,r)=>{add('c'+r,{x:138,y:L4[r],w:110,s:t,col:YELLOW,hc:ORANGE,a:0,z:3});move('c'+r,z-.35,.01,{a:1});move('c'+r,z-.3+r*.1,.8,{x:316})});move('hL2',z,.6,{a:1});
  look(z-.4,1.1,wide?270:213,LY+66,P(1.55,1.45));
  ['l0','l1','l2','m0','m1','m2'].forEach((i,n)=>{s.I[i].hc=i[0]==='l'?BLUE:PURPLE});[0,1,2].forEach(r=>{move(['l'+r,'m'+r],q(5,1)+.2+r*.35,.35,{hot:1})});move(['l0','l1','l2','m0','m1','m2'],q(5,2)-.3,.5,{hot:0});
  ['m0','m2','c0','c2'].forEach(i=>s.I[i].hc=YELLOW);move(['m0','m2','c0','c2'],q(5,2)+.4,.5,{hot:1});move(['l0','l1','l2','m1','c1'],q(5,2)+.2,.6,{a:.3});
  const f=q(5,3);look(f-.5,1.3,...(wide?[464,LY+66,1.18]:[213,(LY+IY+60)/2,1.3]));move(['l0','l1','l2','m1','c1'],f-.3,.5,{a:1});move(['m0','m2','c0','c2'],f-.1,.5,{hot:0});
  [0,1].forEach(i=>{add('q'+i,{x:138,y:L4[i],w:170,s:['burger','cola'][i],col:PURPLE,a:0,z:3});move('q'+i,f-.05+i*.2,.01,{a:1});move('q'+i,f+i*.2,1.2,{x:IX,y:IY+i*H})});
  move('hL2',f,.5,{a:0});[0,1,2].forEach(r=>move('c'+r,f+[0,.2,.3][r],1.2,{x:IX+178,y:IY+(r===1?H:0)}));move('c2',f+1.5,.2,{a:0});move(['tI','hI0','hI1'],f+.7,.7,{a:1});
  [0,1,2].forEach(r=>link('m'+r,wide?(r===1?'q1':'q0'):(r===1?'c1':'c0'),{side:wide?'auto':'wrap',bend:r===1?70:150,on:f+1.4+r*.12,dots:r===1?[[q(7,3)+1.1,GREEN]]:r?[]:[[q(7,3)+1,GREEN]]}));
  // step three: glide back up. It is already done
  const low=['tL','hL0','hL1','l0','l1','l2','m0','m1','m2','tI','hI0','hI1','q0','q1','c0','c1'];
  look(q(6,0)-.5,1.6,...(wide?[563,105,1.05]:[268,225,1.12]));move(low,q(6,0)-.4,.9,{a:.16});move(top,q(6,0)-.1,.9,{a:1});
  s.I.n0.hc=s.I.p0.hc=TEAL;move(['n0','p0'],q(6,1)+.5,.5,{hot:1});move('p0',q(6,2)+1.2,.5,{hot:0});move('n0',q(6,2)+1.2,.5,{hot:0});
  // everything together
  look(q(7,0)-.6,1.9,...(wide?[563,294,.66]:[232,484,.67]));move(low,q(7,0)-.2,1,{a:1});
  [['l0','o0',100],['l1','o0',100],['l2','o2',60]].forEach(([a,b,bend],n)=>link(a,b,{side:'left',bend,on:q(7,2)+n*.15,dots:n<2?[[q(7,3)+.3,GREEN,true]]:[]}));
  // a join: follow order 101 along the lines
  const j=q(7,3);['o0','k0','i0','n0','p0','l0','l1','m0','m1','q0','q1','c0','c1'].forEach(i=>{s.I[i].hc=GREEN});
  move(['o1','o2','o3','k1','k2','k3','i1','n1','p1','l2','m2'],j,.7,{a:.25});move('o0',j+.1,.4,{hot:1});move(['l0','l1','k0'],j+.7,.4,{hot:1});move(['i0','n0','p0','m0','m1'],j+1.1,.4,{hot:1},.08);move(['q0','c0','q1','c1'],j+1.7,.4,{hot:1},.08)
  // the three steps sit in the middle first, then wait in the corner
  const big=P([640,330,182,92,44],[360,560,182,92,44]),small=P([1100,70,96,48,24],[360,226,96,48,24]);
  [4,5,6].forEach((l,i)=>{const X=(v,g)=>v[0]+(i-1)*g-v[2]/2;add('nf'+i,{glass:1,x:X(big,206),y:big[1]-46,w:182,h:92,r:46,s:(i+1)+'NF',f:42,al:'center',col:GREY,hc:TEAL});
    s.show('nf'+i,q(4,0)+1.2+i*.14);move('nf'+i,q(4,1)-.9,.35,{a:0});add('nt'+i,{glass:1,x:X(small,108),y:small[1]-24,w:96,h:48,r:24,s:(i+1)+'NF',f:24,al:'center',col:GREY,hc:TEAL});s.show('nt'+i,q(4,1)-.65+i*.08,{up:0});
    s.hot('nt'+i,q(l,1)-1.1,TEAL);const e=l<6?q(l+1,0)-.5:q(6,2)+.6;flip('nt'+i,e,(i+1)+'NF ✓');s.I['nt'+i].hue.push([e,GREEN]);move('nt'+i,q(7,0)-.3,.5,{a:0})});

      } };
    }
  },

  // Indexes: the same eight order numbers, first all over the table, then sorted, then with signs that lead to the right one.
  'indexes': {
    marks: [[0, 0], [1, 0], [2, 0], [2, 3], [3, 0], [4, 0], [4, 3], [5, 0], [6, 0], [6, 4]],
    notes: [
      [0, 'Why a scan is slow', ['The database reads the table page by page. A scan reads all of them, even after it finds the row, unless it knows the number is unique.']],
      [2, 'What a real tree looks like', ['Real pages hold hundreds of keys, not two, so a tree with four levels covers fifty million rows easily. The picture is small so you can follow it.', 'In PostgreSQL the leaf points to the place of the row. In MySQL (InnoDB) the row itself lives in the leaf of the primary key.']],
      [5, 'Leftmost first', ['An index on customer and time helps a search by customer, or by customer and time, but not a search by time alone.', 'Add the other columns a query reads and the table is not opened at all. That is a covering index.']],
      [7, 'Smaller is cheaper', ['A partial index covers only the rows you search for, such as pending orders, so it stays small.']],
      [8, 'What stops an index from helping', ['Wrapping the column in a function, starting a search with a wildcard, or asking for a value most rows have.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(3,4)+1, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head,table}=s,W=WIDE,n8=range(8);
  head(.3,'One order in','fifty million',YELLOW);head(q(1,0)-.1,'Full scan:','check every row',RED);head(q(2,0)-.1,'An index:','a sorted list',TEAL);head(q(2,3)-.2,'A B tree:','signs on top',PURPLE);head(q(3,0)-.1,'Find','882',GREEN);head(q(3,5)-.2,'4 steps,','not 50 million',GREEN);head(q(4,0)-.1,'Sort by','customer, then time',TEAL);head(q(5,0)-.1,'Index','every column?',RED);head(q(6,0)-.1,'When to','add one',TEAL);
  // the table on the right, in the order the rows arrived
  const T0=P(900,440),H=P(54,76),R=[['417','Sara'],['095','Lina'],['630','Omar'],['958','Noura'],['251','Fahad'],['882','Omar'],['704','Huda'],['913','Sara']];
  const t=table('t',{x:T0,y:0,title:'50 million orders',cols:[['order',P(110,96),BLUE],['customer',P(170,146),ORANGE]],rows:R,h:H-8,vgap:8,f:P(28,27)});if(!W){s.I.tT.x=s.I.tT.from.x=s.I.tT.end.x=380;s.I.tT.f=27;s.I.th1.s='name'}
  add('om',{kind:'icon',icon:'person',x:P(420,110),y:P(130,170),w:120,s:'Omar',f:30,col:ORANGE,hc:YELLOW});add('ask',{x:P(520,0),y:P(96,300),w:P(230,230),h:72,s:'where is 882?',f:P(26,25),al:'center',col:YELLOW,hc:YELLOW});
  fit(0,['om','ask',...t.all],{max:1.15});show(['om'],.2);show('ask',.6);t.show(q(0,1)-.3,.1);hot(t.row(5),q(0,2)+.2,GREEN);cool(t.row(5),q(0,3)+.6);
  // a full scan: one row after another
  const sc=q(1,0)+.4,se=q(1,1)+.8;n8.forEach(r=>{hot(t.row(r),sc+r*(se-sc)/8,r===5?GREEN:RED,.03)});
  add('ck',{kind:'icon',icon:'clock',x:P(420,110),y:P(330,500),w:96,s:'waiting',f:28,col:RED});show('ck',q(1,2)-.1,{up:0});hot('om',q(1,2),RED);add('o2',{kind:'icon',icon:'person',x:P(560,250),y:P(330,500),w:80,col:GREY});add('o3',{kind:'icon',icon:'person',x:P(670,250),y:P(330,610),w:80,col:GREY});show(['o2','o3'],q(1,3)-.1,{gap:.2});
  // the index: a sorted copy of the order numbers, each with a line to its row
  const z=q(2,0)-.4;cool([...t.cells,'om'],z);hide(['om','ask','ck','o2','o3'],z);const S=[...n8].sort((a,b)=>R[a][0]-R[b][0]),LX=P(560,262),lw=P(110,92);
  add('lT',{kind:'label',s:'index',x:LX,y:-66,f:30,bold:700,col:TEAL});fit(q(2,0)-.1,['lT',...t.all],{max:1.2,pad:P(40,0)});show('lT',q(2,0)+.3,{up:0});
  S.forEach((r,i)=>{const u=q(2,0)+.4+i*.16;copy('l'+i,t.cell(r,0),u,{col:TEAL,z:4});move('l'+i,u+.02,1,{x:LX,y:i*H,w:lw});link('l'+i,t.cell(r,0),{on:w(2,'next')-.2+i*.1,gap:3,arrow:0,d:.7})});const ls=n8.map(i=>'l'+i);
  add('bk',{kind:'icon',icon:'book',x:P(350,130),y:P(200,250),w:130,s:'like a book',f:28,col:YELLOW});if(W){show('bk',w(2,'book')-.8,{up:0});hide('bk',q(2,3)-.4)};
  // signs on top: two levels
  const MX=P(270,122),mw=P(200,116),M=[['under 200',0,0],['200 to 399',1,1],['400 to 699',2,3],['700 to 899',4,5],['900 and up',6,7]],my=a=>(a[1]+a[2])/2*H;if(!W)M.forEach((m,i)=>m[0]=['< 200','< 400','< 700','< 900','900 +'][i]);
  M.forEach((m,i)=>{add('m'+i,{x:MX,y:my(m)+(W?0:0),w:mw,h:H-8,s:m[0],f:P(26,25),al:'center',col:PURPLE,hc:GREEN});show('m'+i,q(2,3)-.1+i*.12,{up:0});for(let k=m[1];k<=m[2];k++)link('m'+i,'l'+k,{on:q(2,3)+.5+i*.1,gap:3,d:.6})});
  const RX=P(-20,-24),rw=P(200,112);[['under 400',.5],['400 and up',4.5]].forEach(([n,y],i)=>{if(!W)n=['< 400','400 +'][i];add('r'+i,{x:RX,y:y*H,w:rw,h:H-8,s:n,f:P(26,25),al:'center',col:YELLOW,hc:GREEN});show('r'+i,q(2,3)+.9+i*.15,{up:0});(i?[2,3,4]:[0,1]).forEach(k=>link('r'+i,'m'+k,{on:q(2,3)+1.4+i*.1,gap:3,d:.6}))});
  const tree=['r0','r1',...range(5).map(i=>'m'+i),...ls,'lT'];fit(q(2,3)-.4,[...tree,...t.all],{max:1.2,d:1.6});
  // follow the signs to 882
  const L=(a,b)=>s.links.find(l=>l.a===a&&l.b===b),go=(a,b,u)=>L(a,b).dots.push([u,GREEN,false,.8]),p=S.indexOf(5);
  dim([...ls.filter((_,i)=>i!==p),'m0','m1','m2','m4','r0',...t.cells.filter(c=>!t.row(5).includes(c))],q(3,0)+.5,.3);hot('r1',q(3,1)+.3);go('r1','m3',q(3,2)-.5);hot('m3',q(3,2)+.2);go('m3','l'+p,q(3,3)-.5);hot('l'+p,q(3,3)+.2);go('l'+p,t.cell(5,0),q(3,4)-.3);hot(t.row(5),q(3,4)+.4,GREEN);s.I['l'+p].hc=GREEN;add('nb',{x:0,y:8*H+10,w:10,h:40,b:0});fit(q(3,5)-.4,[...tree,...t.all,'nb'],{max:1.2});
  [['r1',0],['m3',1],['l'+p,2],[t.cell(5,1),3]].forEach(([id,i])=>{const e=s.I[id].end;add('n'+i,{kind:'label',s:String(i+1),x:e.x+e.w/2,y:8*H+34,al:'center',f:34,bold:700,col:GREEN,free:1});show('n'+i,q(3,5)+.1+i*.3,{up:0});hide('n'+i,q(4,0)-.6)});
  // two columns: customer first, then time
  const Y2=P(900,1100),V=[['Omar','18:20'],['Sara','20:05'],['Lina','20:10'],['Omar','20:15'],['Lina','12:30'],['Omar','13:00']],o2=[4,2,5,0,3,1];
  const b=table('b',{x:P(380,130),y:Y2,title:'index on customer, time',cols:[['customer',P(220,220),ORANGE],['time',P(200,220),PURPLE]],rows:V,h:P(58,74),f:32});fit(q(4,0)-.4,b.all,{max:P(1.1,1.15),d:1.7});b.show(q(4,0)+.3,.1);
  o2.forEach((r,i)=>{b.row(r).forEach(c=>move(c,w(4,'customer')-.1+i*.05,1.2,{y:b.Y(i)}))});hot(V.map((v,r)=>b.cell(r,0)).filter((_,r)=>1),w(4,'customer'),ORANGE,.03);cool(b.cells,w(4,'time')-.3);hot(b.col(1),w(4,'time')-.1,PURPLE,.03);cool(b.cells,q(4,2)-.3);
  const om=[5,0,3].flatMap(b.row);hot(om,q(4,2)+.1,GREEN,.06);cool(om,q(4,3)-.3);const ev=[1,2,3].flatMap(b.row);add('q8',{x:P(960,170),y:Y2+P(150,520),w:P(300,340),h:74,s:'after 20:00?',f:32,al:'center',col:YELLOW,hc:YELLOW});fit(q(4,3)-.3,[...b.all,'q8'],{max:1.1});show('q8',q(4,3)+.1);[2,3,1].forEach((r,i)=>move(b.row(r),q(4,3)+.6+i*.35,.4,{hot:1,hc:RED}));
  // every index has to be written too
  const Y3=P(1750,2050);add('new',{x:P(0,190),y:Y3+P(150,-60),w:P(250,280),h:P(90,90),s:'new order',f:32,al:'center',col:GREEN,hc:GREEN,z:5});const tg=['table','index 1','index 2','index 3','index 4','index 5'];tg.forEach((n,i)=>{add('g'+i,{x:P(620,(i%2)*340),y:Y3+P(i*68-20,150+Math.floor(i/2)*150),w:P(300,300),h:P(58,90),s:n,f:P(28,32),al:'center',col:i?TEAL:BLUE,hc:RED})});
  add('ct',{x:P(1010,190),y:Y3+P(130,630),w:P(250,280),h:P(100,96),s:'1 write',f:36,bold:700,al:'center',col:RED,hc:RED});fit(q(5,0)-.4,['new',...tg.map((_,i)=>'g'+i),'ct'],{d:1.7,max:1.1});show('new',q(5,0)+.2);show('g0',q(5,0)+.4);show(tg.slice(1).map((_,i)=>'g'+(i+1)),q(5,1)-.1,{gap:.15});
  tg.forEach((_,i)=>{const u=q(5,1)+.7+i*.3;link('new','g'+i,{side:P('auto','down'),on:u,d:.5,gap:4,arrow:1});hot('g'+i,u+.3,i?RED:BLUE)});show('ct',q(5,2)-.2);flip('ct',w(5,'six')-.2,'6 writes');hot('ct',w(5,'six'));
  // when it helps
  const Y4=P(2600,3100),cs=s.cases('c',0,Y4,[[q(6,0)+.3,'a few rows','use an index',TEAL,q(6,1)+.9],[q(6,2)-.1,'most of the table','just read it',YELLOW,q(6,2)+1.6],[q(6,3)+.1,W?'reading it often':'read it often','column store',ORANGE,q(6,3)+1]]);
  add('pl',{x:0,y:Y4+P(370,430),w:P(990,670),h:P(84,130),s:W?'EXPLAIN  >  Index Scan using orders_id':'EXPLAIN\nIndex Scan using orders_id',f:P(32,32),al:'center',col:PURPLE,hc:GREEN});fit(q(6,0)-.3,[...cs,'pl'],{d:1.7,max:1.15});show('pl',q(6,4)+.2);hot('pl',w(6,'used')-.2)
      } };
    }
  },

  // Transactions and ACID: two balances and the money that moves between them. Four promises, one at a time, on the same two balances.
  'transactions-acid': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 3], [5, 0], [6, 0], [6, 2]],
    notes: [
      [0, 'What the two writes look like', ['Two UPDATE statements, one for each account. Without a transaction, a crash between them leaves the first one saved.']],
      [2, 'All or nothing', ['BEGIN starts the transaction, COMMIT keeps it, and ROLLBACK undoes it. A crash before COMMIT has the same effect as ROLLBACK.']],
      [3, 'Who keeps the rules', ['The rule here is a check constraint. The database can only protect the rules you tell it about.']],
      [4, 'How the second one waits', ['The code has to read the balance with a lock, for example SELECT ... FOR UPDATE, or do the check and the change in one UPDATE.', 'Isolation has levels. The lesson on isolation levels shows what each one stops.']],
      [6, 'The log', ['The log is called the write-ahead log, or WAL. Change data capture tools read this same log to copy changes out.']],
      [7, 'Safe reloads', ['Delete and insert in one transaction also makes a job safe to run twice: the second run gives the same table.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, WIDE }) {
      return { poster: q(2,2)+1.5, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head}=s,W=WIDE;
  head(.3,'One tap,','two writes',YELLOW);head(q(1,0)-.1,'Twenty dollars','gone',RED);head(q(2,0)-.1,'Atomic:','both or neither',GREEN);head(q(3,0)-.1,'Consistent:','rules hold',PURPLE);head(q(4,0)-.1,'Isolated:','one at a time',BLUE);head(q(5,0)-.1,'Durable:','done is done',ORANGE);head(q(6,0)-.1,'Four promises:','many steps as one',TEAL);head(q(6,2)-.1,'The same promise','in a pipeline',PURPLE);
  // Omar on one side, Sara on the other, each with a balance
  const OX=P(0,40),SX=P(760,400),bal=(n,x,name,v,col)=>{add(n+'i',{kind:'icon',icon:'person',x:x+110,y:0,w:110,s:name,col});add(n,{x,y:110,w:220,h:84,s:v,f:44,al:'center',col,hc:GREEN})};
  bal('o',OX,'Omar','$50',ORANGE);bal('a',SX,'Sara','$30',TEAL);show(['oi','o','ai','a'],.2,{gap:.15});const base=['oi','o','ai','a'];fit(0,base,{max:1.25});
  const cash=(id,v,col=YELLOW)=>add(id,{x:OX+P(260,70),y:P(122,250),w:P(110,130),h:60,s:v,al:'center',col,hc:col,z:4});
  cash('m','$20');show('m',q(0,1)-.2,{up:0});move('m',q(0,1)+.4,1.2,{x:SX-P(150,0),y:P(122,250)});hide('m',q(0,2)-.4);
  // the two writes sit under the balances they change
  const wy=P(300,360);add('w1',{x:OX+P(-20,-30),y:wy,w:P(260,300),h:76,s:'Omar − $20',al:'center',col:ORANGE,hc:GREEN,f:30});add('w2',{x:SX+P(-20,-20),y:wy,w:P(260,300),h:76,s:'Sara + $20',al:'center',col:TEAL,hc:GREEN,f:30});
  fit(q(0,2)-.4,[...base,'w1','w2'],{max:1.25});show('w1',w(0,'take')-.2);show('w2',q(0,3)-.1);link('w1','w2',{on:q(0,3)+.4,arrow:1,gap:8});link('w1','o',{side:'down',on:w(0,'take')+.4,gap:4,arrow:1});link('w2','a',{side:'down',on:q(0,3)+.4,gap:4,arrow:1});
  add('z',{kind:'icon',icon:'bolt',x:OX+P(490,320),y:wy+38,w:P(90,84),col:YELLOW,hc:RED,z:8,free:1});show('z',q(0,4)+.4,{up:0});hot('z',q(0,4)+.8,RED);
  hot('w1',q(1,0)-.2);flip('o',q(1,0)+.6,'$30');hot('o',q(1,0)+.6,YELLOW);cool('z',q(1,0));move('w2',q(1,1),.5,{hot:1,hc:RED});move('a',q(1,1)+.2,.5,{hot:1,hc:RED});
  add('lost',{x:OX+P(435,262),y:P(122,250),w:P(110,116),h:60,s:'$20',al:'center',col:RED,hc:RED,z:9,free:1});move('lost',q(1,2)-.3,.4,{a:1});move('lost',q(1,2)+.6,1.6,{y:P(480,620),a:0,sc:.6});
  // start again, this time with a frame around both
  const back=q(2,0)-.5;cool(['w1','w2','a','o'],back);hide('z',back);flip('o',back+.1,'$50');
  add('tx',{kind:'frame',x:OX-P(60,60),y:wy-56,w:P(1100,730),h:160,s:'one transaction',col:GREEN,hc:GREEN,ty:26,al:'center'});show('tx',q(2,0)+.4,{up:0,d:1});fit(q(2,0)-.3,[...base,'tx'],{max:1.2});
  hot(['w1','w2'],w(2,'both',1)-.1,GREEN);cool(['w1','w2'],w(2,'neither')+.3);
  const pw=q(2,3);hot('w1',pw-.7,YELLOW);flip('o',pw-.6,'$30');show('z',pw+.1,{up:0});hot('z',pw+.3,RED);move('w1',w(2,'undone')-.3,.5,{hot:1,hc:RED});flip('o',w(2,'back')-.3,'$50');hot('o',w(2,'back')-.3,GREEN);move(['w1','w2'],w(2,'back'),.6,{hot:0});hide('z',w(2,'back'));cool('o',q(2,4)+1);
  // the four letters wait in the corner
  [...'ACID'].forEach((l,i)=>{const G=P([990+i*64,46],[232+i*66,196]),n='L'+l;add(n,{glass:1,x:G[0],y:G[1],w:54,h:50,r:12,s:l,al:'center',f:28,bold:700,col:GREY,hc:[GREEN,PURPLE,BLUE,ORANGE][i]});show(n,q(2,4)-.2+i*.1,{up:0});hot(n,[q(2,4)+.5,q(3,0)+.2,q(4,0)+.2,q(5,0)+.2][i])});
  // C: a rule
  hide(['w1','w2','tx'],q(3,0)-.5);add('rule',{x:OX+P(-20,-30),y:wy,w:P(330,320),h:76,s:'never below $0',al:'center',col:PURPLE,hc:PURPLE,f:P(30,28)});fit(q(3,0)-.3,[...base,'rule'],{max:1.25});show('rule',q(3,1)-.1);hot('rule',q(3,1)+1.6);cool('rule',q(3,2)-.3);
  cash('m8','$80');show('m8',q(3,2)-.1,{up:0});move('m8',q(3,2)+.9,.7,{x:OX+P(360,150)});move('m8',q(3,3)-.1,.6,{x:OX+P(260,70),hot:1,hc:RED});hot('rule',q(3,3));hot('o',q(3,3)+.2,GREEN);hide('m8',q(3,3)+1.6);cool(['o','rule'],q(4,0)-.5);hide('rule',q(4,0)-.5);
  // I: two phones at the same moment
  const py=P(360,430);[0,1].forEach(i=>{add('f'+i,{kind:'icon',icon:'phone',x:OX+P(-20+i*300,60+i*330),y:py,w:P(96,100),col:BLUE,hc:YELLOW,s:''});add('g'+i,{x:OX+P(40+i*300,-10+i*330),y:py+P(-32,80),w:P(170,170),h:64,s:'$50',al:'center',col:ORANGE,f:30});link('f'+i,'o',{side:'down',on:q(4,2)-.2,gap:4})});
  add('lk',{kind:'icon',icon:'lock',x:OX+P(560,390),y:py+P(0,190),w:P(76,66),s:'waits',col:RED,f:24});if(!W)s.I.lk.x=OX+390;fit(q(4,0)-.3,[...base,'f0','f1','g0','g1','lk'],{max:1.2});show(['f0','f1'],q(4,1)-.1,{gap:.2});hot(['f0','f1'],w(4,'same')-.2,YELLOW,0);cool(['f0','f1'],q(4,2)+.3);show(['g0','g1'],w(4,'see')-.1,{up:0,gap:.25});flip(['g0','g1'],w(4,'forty')-.2,'− $40',.1);
  show('lk',q(4,3)+.2,{up:0});hot('g0',q(4,3)+.5,GREEN);flip('o',q(4,3)+1,'$10');hot('o',q(4,3)+1,YELLOW);flip('a',q(4,3)+1.5,'$70');hot('a',q(4,3)+1.5,GREEN);hide('lk',q(4,4)-.2);cool('g0',q(4,4));move('g1',w(4,'refused')-.3,.5,{hot:1,hc:RED});
  // D: the log
  hide(['f0','f1','g0','g1'],q(5,0)-.5);cool(['o','a'],q(5,0)-.5);const L=[['Omar − $40',ORANGE],['Sara + $40',TEAL]];add('log',{kind:'frame',x:P(220,60),y:P(290,310),w:P(540,520),h:P(190,280),s:'log on disk',col:ORANGE,hc:ORANGE});
  add('ok',{kind:'icon',icon:'tick',x:P(490,330),y:152,w:80,col:GREEN,lw:6});fit(q(5,0)-.3,[...base,'log'],{max:1.2});show('ok',w(5,'done')-.1,{up:0});add('z2',{kind:'icon',icon:'bolt',x:P(490,330),y:P(20,40),w:84,col:YELLOW,hc:RED});show('z2',w(5,'power')-.1,{up:0});
  show('log',q(5,2)+.3,{up:0});L.forEach(([t,c],i)=>{add('e'+i,{x:i?SX:OX,y:P(120,130),w:P(230,300),h:64,s:t,f:26,al:'center',col:c,z:-1});move('e'+i,w(5,'written')-.4+i*.35,.1,{a:1});move('e'+i,w(5,'written')-.3+i*.35,1.1,{x:P(245+i*250,170),y:P(368,375+i*80)})});
  move(['o','a'],q(5,3)-.6,.4,{a:.12});hide(['ok'],q(5,3)-.6);hot('z2',q(5,3)-.7,RED);hide('z2',w(5,'restart')+.1);hot(['e0','e1'],w(5,'reads')-.1,YELLOW,.35);move(['o','a'],w(5,'catches')-.3,.6,{a:1,hot:1,hc:GREEN},.3);
  // all four, then the same thing in a pipeline
  cool(['o','a','e0','e1'],q(6,0)-.4);hide(['log','e0','e1'],q(6,0)-.4);fit(q(6,0)-.4,base,{max:1.2});[...'ACID'].forEach((l,i)=>{s.I['L'+l].hue.push([q(6,0)+.2,TEAL]);move('L'+l,q(6,0)+i*.2,.3,{sc:1.18});move('L'+l,q(6,0)+.5+i*.2,.4,{sc:1})});
  hot(['o','a'],q(6,1)+.2,TEAL);add('ol',{kind:'label',s:'OLTP database',x:OX+P(490,290),y:P(152,300),al:'center',col:TEAL,f:34,bold:700});show('ol',w(6,'oltp')-.2,{up:0});
  const bx=P(1500,900);const t=s.table('T',{x:bx,y:60,title:'dashboard table',cols:[['day',120,BLUE],['sales',170,YELLOW]],rows:[['Mon','$410'],['Tue','$380'],['Wed','$520']],h:66});
  add('tf',{kind:'frame',x:bx-40,y:-50,w:P(760,420),h:P(350,600),s:'one transaction',col:GREEN,hc:GREEN,ty:P(-26,-26)});fit(q(6,2)-.2,['tf'],{max:1.1,pad:P(40,30)});t.show(q(6,2)+.4);
  add('del',{x:bx+P(370,0),y:P(100,340),w:P(290,298),h:70,s:'1. delete',col:RED,hc:RED,f:30});add('ins',{x:bx+P(370,0),y:P(200,430),w:P(290,298),h:70,s:'2. insert',col:GREEN,hc:GREEN,f:30});const de=w(6,'delete'),ins=w(6,'insert');show('del',de-.4);show('ins',ins-.2);show('tf',w(6,'transaction')-.4,{up:0});
  hot('del',de);move(t.col(1),de+.1,.4,{hot:1,hc:RED},.06);hot('ins',ins+.1);t.col(1).forEach((c,i)=>flip(c,ins+.3+i*.12,['$432','$405','$533'][i]));move(t.col(1),ins+.2,.4,{hot:0});move(t.cells,q(6,4)+.2,.5,{hot:1,hc:GREEN},.04);hot('tf',q(6,4)+.4)
      } };
    }
  },

  // SQL joins: customers, orders and payments. Rows fly together into one result, and one order gets counted twice.
  'sql-joins': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 3], [5, 0], [6, 0], [6, 3]],
    notes: [
      [0, 'The key', ['The customer number is the primary key of one table and a foreign key in the other. Joins usually follow that link.']],
      [1, 'Two traps with a left join', ['A condition on the right table in WHERE removes the empty rows again. Put it in ON to keep everybody.', 'To find who never ordered, NOT EXISTS is the safe choice. NOT IN returns nothing at all if the list contains a single NULL.']],
      [3, 'Why it repeats', ['A join returns one row for each matching pair. One order with two payments is two pairs.']],
      [4, 'Two ways to fix it', ['Add up the payments to one row per order before the join. SELECT DISTINCT is not a fix: it can hide the problem, or remove rows you need.']],
      [7, 'Say the grain', ['The grain is what one row means: one order, one payment, one customer. Say it for every table before you join, in interviews too.']]
    ],
    draw({ INK, GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(2,1)+1.4, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head,table}=s,W=WIDE;
  head(.3,'Two tables,','one question',YELLOW);head(q(1,0)-.1,'Inner join:','only the matches',BLUE);head(q(2,0)-.1,'Left join:','keep everybody',TEAL);head(q(2,2)-.1,'The empty ones:','never ordered',YELLOW);head(q(3,0)-.1,'Add the','payments',PURPLE);head(q(4,0)-.1,'The total','is wrong',RED);head(q(4,4)-.1,'Fan-out:','counted twice',RED);head(q(5,0)-.1,'Shrink first,','then join',GREEN);head(q(6,0)-.1,'How many rows','for one key?',TEAL);
  const o={h:60,f:28},OX=P(520,330);
  const cu=table('c',{x:0,y:0,title:'customers',cols:[['id',64,ORANGE],['name',120,ORANGE]],rows:[['1','Sara'],['2','Omar'],['3','Lina']],...o}),or=table('o',{x:OX,y:0,title:'orders',cols:[['order',94,BLUE],['id',60,ORANGE],['amount',P(120,116),YELLOW]],rows:[['101','1','$20'],['102','2','$25'],['103','1','$15']],...o});
  fit(0,[...cu.all,...or.all],{max:1.2});cu.show(.4);hot(cu.col(1),q(0,1)+.1,ORANGE,.08);cool(cu.col(1),q(0,2)-.3);or.show(q(0,2)-.4);[0,1,0].forEach((c,r)=>link(cu.cell(c,1),or.cell(r,0),{on:q(0,3)-.1+r*.2,gap:4,dim:[[q(1,0)-.2,.25]]}));hot([...cu.col(0),...or.col(1)],q(0,3)+.1,ORANGE,.06);cool([...cu.col(0),...or.col(1)],q(0,4)-.4);hot(cu.row(2),q(0,4)+.4,YELLOW);cool(cu.row(2),q(1,0)-.3);
  // the result grows under the two tables
  const RX=P(120,20),RY=P(330,360),V=68,rw=P([170,150,170],[170,150,170]),rx=k=>RX+[0,rw[0]+8,rw[0]+rw[1]+16][k],ry=r=>RY+r*V;
  add('rT',{kind:'label',s:'result',x:RX,y:RY-66,f:30,bold:700,col:INK});['name','order','amount'].forEach((n,k)=>add('rh'+k,{kind:'label',s:n,x:rx(k)+2,y:RY-22,f:22,col:[ORANGE,BLUE,YELLOW][k]}));add('area',{x:RX,y:RY-90,w:P(506,506),h:90+4*V,b:0});
  fit(q(1,0)-.3,[...cu.all,...or.all,'area'],{max:1.2,d:1.6});show(['rT','rh0','rh1','rh2'],q(1,0)+.3,{gap:.05,up:0});
  const fly=(row,c,r,u)=>{[[cu.cell(c,1),0],...(r===null?[]:[[or.cell(r,0),1],[or.cell(r,2),2]])].forEach(([f,k])=>{const id=`r${row}${k}`;copy(id,f,u+k*.08,{z:6});move(id,u+.03+k*.08,1.1,{x:rx(k),y:ry(row),w:rw[k]})})};
  hot([...cu.row(0),...or.row(0),...or.row(2)],q(1,1)-.1,GREEN,.03);fly(0,0,0,q(1,1)+.2);fly(1,0,2,q(1,1)+.7);cool([...cu.row(0),...or.row(0),...or.row(2)],q(1,2)-.2);hot([...cu.row(1),...or.row(1)],q(1,2)-.1,GREEN,.03);fly(2,1,1,q(1,2)+.1);cool([...cu.row(1),...or.row(1)],q(1,3)-.2);
  move(cu.row(2),q(1,3)-.1,.5,{hot:1,hc:RED});move(cu.row(2),w(1,'gone')-.2,.6,{a:.25});
  move(cu.row(2),q(2,0)-.2,.5,{a:1,hot:0});hot(cu.col(1),q(2,0)+.4,TEAL);cool(cu.col(1),q(2,1)-.2);fly(3,2,null,q(2,1)-.1);[1,2].forEach(k=>{add('r3'+k,{x:rx(k),y:ry(3),w:rw[k],h:60,s:'NULL',f:28,ink:GREY,col:GREY,hc:YELLOW,dash:[7,7]});show('r3'+k,w(2,'empty')-.3+k*.1,{up:0})});
  const R=r=>[0,1,2].map(k=>`r${r}${k}`);dim([R(0),R(1),R(2)],w(2,'keep')-.2,.15);hot(R(3),w(2,'keep')+.2,YELLOW);
  // one more table: payments
  const g=q(3,0)-.5;cool(R(3),g);hide([cu.all,or.col(1),'oh1',R(3)],g);undim([R(0),R(1),R(2)],g);const PX=P(1080,330);hide([or.title,or.head,or.cells],g);
  // the three orders step to the left and payments arrive on the right
  hide(R(0).concat(R(1),R(2)).filter(i=>i.endsWith('0')),g);hide('rh0',g);const AY=P(60,0);[[0,0],[2,1],[1,2]].forEach(([r,i])=>{move(`r${r}1`,g+.2,1.2,{x:0,y:AY+i*V,w:110});move(`r${r}2`,g+.2,1.2,{x:118,y:AY+i*V,w:130})});move('rT',g+.2,1.2,{x:0,y:AY-66});flip('rT',g+.5,'orders');move('rh1',g+.2,1.2,{x:2,y:AY-22});move('rh2',g+.2,1.2,{x:120,y:AY-22});
  const pa=table('p',{x:P(480,350),y:AY-P(34,0),title:'payments',cols:[['order',100,BLUE],['paid by',P(150,140),PURPLE],['amount',110,YELLOW]],rows:[['101','card','$10'],['101','wallet','$10'],['102','card','$25'],['103','card','$15']],h:60,f:28});if(!W)s.I.ph2.s='amount';
  fit(g+.1,['r01','r12','r21','r02','rT',...pa.all],{max:1.2,d:1.6});pa.show(q(3,0)+.6);const oc=['r02','r02','r22','r12'];oc.forEach((c,i)=>link(c,pa.cell(i,0),{on:i<2?q(3,1)+.2+i*.4:q(3,1)-.4+i*.1,gap:4,off:q(5,1)+.6,dim:[[q(4,0),.3],[q(5,1)-.2,1]],dots:i<2?[[q(3,2)+i*.3,RED]]:[]}));
  hot(['r01','r02'],q(3,1)+.1,YELLOW);hot([...pa.row(0),...pa.row(1)],q(3,1)+.5,YELLOW,.05);
  // the joined rows: 101 twice
  const JY=P(400,420),jx=k=>P(120,20)+[0,128,296][k],jw=[120,160,140];add('jT',{kind:'label',s:'result',x:jx(0),y:JY-66,f:30,bold:700});['order','paid by','amount'].forEach((n,k)=>add('jh'+k,{kind:'label',s:n,x:jx(k)+2,y:JY-22,f:22,col:[BLUE,PURPLE,YELLOW][k]}));add('ja',{x:jx(0),y:JY-90,w:P(840,650),h:90+4*V,b:0});
  fit(q(3,2)-.3,['r01','r02','rT',...pa.all,'ja'],{max:1.2,d:1.5});show(['jT','jh0','jh1','jh2'],q(3,2)+.2,{gap:.05,up:0});
  oc.forEach((c,i)=>{const u=q(3,3)-.5+i*.22;[[c.slice(0,2)+'1',0],[pa.cell(i,1),1],[c,2]].forEach(([f,k])=>{const id=`j${i}${k}`;copy(id,f,u,{z:6});move(id,u+.03+k*.06,1.1,{x:jx(k),y:JY+i*V,w:jw[k]})})});const J=i=>[0,1,2].map(k=>`j${i}${k}`);hot([J(0),J(1)],w(3,'twice')-.1,RED,.05);cool([J(0),J(1),'r01','r02',pa.row(0),pa.row(1)],q(4,0)-.4);
  // add them up
  const SX=jx(2)+P(330,176),SY=JY+V*.5;add('sm',{x:SX,y:JY+40,w:P(230,190),h:96,s:'$0',f:48,bold:700,al:'center',col:GREEN,hc:GREEN});add('sh',{kind:'label',s:'should be $60',x:SX+P(115,95),y:JY+P(180,180),al:'center',f:P(28,24),col:GREEN,hc:GREEN});
  dim(['r01','r02','r11','r12','r21','r22','rT','rh1','rh2',pa.all],q(4,0)-.2,.3);show('sm',q(4,0)+.1);show('sh',q(4,1)-.1,{up:0});range(4).forEach(i=>{copy('f'+i,'j'+i+'2',q(4,2)-.6+i*.2,{z:9});move('f'+i,q(4,2)-.55+i*.2,.8,{x:SX+P(45,25),y:JY+58});hide('f'+i,q(4,2)+.05+i*.2,.2)});s.count('sm',q(4,2)-.2,1,0,80,n=>'$'+Math.round(n));hot('sm',w(4,'eighty')-.1,RED);
  hot(J(0),w(4,'that')-.1,YELLOW);hot(J(1),w(4,'counted')-.1,RED);
  // shrink the payments first
  cool([J(0),'sm'],q(5,0)-.4);undim(['r01','r02','r11','r12','r21','r22','rT','rh1','rh2',pa.all],q(5,0)-.2);const m=q(5,1)+.3;hot([...pa.row(0),...pa.row(1)],m-.5,GREEN,.03);move(pa.row(1),m+.4,.8,{y:pa.Y(0)});hide(pa.row(1),m+1.1,.25);flip(pa.cell(0,2),m+1.1,'$20');flip(pa.cell(0,1),m+1.1,'both');cool([...pa.row(0),...pa.row(1)],m+2.2);move(pa.row(2),m+.7,.8,{y:pa.Y(1)});move(pa.row(3),m+.7,.8,{y:pa.Y(2)});
  [['r02',0],['r22',2],['r12',3]].forEach(([c,i],n)=>link(c,pa.cell(i,0),{on:q(5,2)+n*.2,gap:4,col:GREEN}));const v=q(5,2)+.5;move(J(1),v,.8,{y:JY});hide(J(1),v+.7,.25);flip('j01',v+.8,'both');move(J(2),v+.3,.8,{y:JY+V});move(J(3),v+.3,.8,{y:JY+2*V});s.count('sm',q(5,3)-.1,.7,80,60,n=>'$'+Math.round(n));hot('sm',w(5,'sixty')-.1,GREEN);hot('sh',w(5,'sixty'));
  // the rule
  const Y=P(1100,1300),K=[['one and one',1,1,GREEN,'safe'],['one and many',1,3,YELLOW,'repeats'],['many and many',3,3,RED,'blows up']],T=[q(6,0)+.4,w(6,'one',3)-.1,q(6,2)-.1],bx=[];K.forEach(([n,a,b,co,r],i)=>{const X=P(i*420,0),y0=Y+P(0,i*250);add('kn'+i,{kind:'label',s:n,x:X+P(150,0),y:y0-50,al:P('center','left'),f:30,bold:700,col:co});show('kn'+i,T[i],{up:0});
    [[a,0,'a'],[b,1,'b']].forEach(([c,side,l])=>range(c).forEach(j=>{const id=`k${i}${l}${j}`;add(id,{x:X+side*P(220,240),y:y0+(c===1?60:j*60),w:80,h:48,s:'101',f:26,al:'center',col:side?PURPLE:BLUE,hc:co});show(id,T[i]+.15+j*.08);bx.push(id)}));range(a).forEach(x=>range(b).forEach(z=>link(`k${i}a${x}`,`k${i}b${z}`,{on:T[i]+.6+z*.1,d:.5,gap:3,col:co})));add('kr'+i,{kind:'label',s:r,x:X+P(150,400),y:y0+P(225,84),al:P('center','left'),f:32,bold:700,col:co});show('kr'+i,T[i]+.9,{up:0});bx.push('kn'+i,'kr'+i)});
  add('in',{x:P(70,0),y:Y+P(320,760),w:P(420,270),h:84,s:'3 orders in',f:P(32,30),al:'center',col:BLUE,hc:GREEN});add('ou',{x:P(660,330),y:Y+P(320,760),w:P(420,270),h:84,s:'3 orders out',f:P(32,30),al:'center',col:GREEN,hc:GREEN});fit(q(6,0)-.3,[...bx,'in','ou'],{d:1.8,max:1.15});show('in',w(6,'three')-.1);link('in','ou',{on:w(6,'three',1)-.4,d:.5,arrow:1,gap:6,col:GREEN});show('ou',w(6,'three',1)-.2);hot(['in','ou'],w(6,'out')-.1)
      } };
    }
  }
});
