/* Module 01 storyboards, part 2. Each lesson is one board: the same things move from place to place while the voice explains them.
   js/app/board.js plays them; the format is in docs/build-spec.md, section 2b. */
DE_BOARDS({
  // Window functions: the same rows, put together, sorted and numbered. Nothing is squeezed.
  'window-functions': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 3], [5, 0], [6, 0], [6, 3]],
    notes: [
      [0, 'Why the app keeps every row', ['Saving each change as a new row keeps the history. The latest status is then a question you answer with a query.']],
      [1, 'Why not just add status', ['A column in the select has to be grouped or summed up. Adding status to the group by gives you three groups, so three rows again.']],
      [2, 'Where to filter', ['You cannot use a window function in WHERE, because WHERE runs earlier. Put it in a subquery, or use QUALIFY in BigQuery, Snowflake and Databricks.']],
      [4, 'The hidden frame', ['With an order by, sum adds from the first row up to this one. By default rows with the same sort value are added together, so write ROWS when ties are possible.']],
      [6, 'More functions', ['Rank leaves a gap after a tie, dense_rank does not, and row_number never ties. Lead looks at the next row.']],
      [7, 'Ties', ['If two rows have the same time, row_number picks one of them, and it can pick differently tomorrow. A second sort column makes it always the same.']]
    ],
    draw({ RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(2,4)+1, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head,table}=s,W=WIDE;
  head(.3,'One order,','three rows',YELLOW);head(q(0,3)-.1,'One line','for each order',TEAL);head(q(1,0)-.1,'Group by:','one row, but which?',YELLOW);head(q(2,0)-.1,'A window','squeezes nothing',TEAL);head(q(3,0)-.1,'Keep','number 1',GREEN);head(q(3,2)-.2,'row_number','also removes copies',TEAL);head(q(4,1)-.2,'Lag:','one row back',TEAL);head(q(4,3)-.1,'Sum:','a running total',YELLOW);head(q(5,0)-.1,'Always','three parts',PURPLE);head(q(6,0)-.1,'Fewer rows,','or every row?',TEAL);
  // the rows as they arrive; order 101 is Omar's
  const R=[['101','placed','19:02'],['102','placed','19:10'],['101','picked up','19:21'],['102','picked up','19:28'],['101','delivered','19:33']],V=P(76,86),cw=P([120,220,140],[100,200,124]),t=table('t',{x:0,y:0,title:'order status',cols:[['order',cw[0],BLUE],['status',cw[1],ORANGE],['time',cw[2],YELLOW]],rows:R,h:V-8,f:P(30,29)});
  const om=[0,2,4],hu=[1,3],row=r=>t.row(r);s.show([...t.title,...t.head],.3,{gap:.06,up:0});
  om.forEach((r,i)=>{t.row(r).forEach(c=>{const o=s.I[c];o.y=o.from.y=o.end.y=i*V});show(row(r),[w(0,'placed'),w(0,'picked'),w(0,'delivered')][i]-.2,{gap:.06})});fit(0,[...t.head,...t.title,...om.flatMap(row)],{max:1.3,pad:20});
  hot(row(4),q(0,3)+.5,GREEN);cool(row(4),q(1,0)-.3);
  // group by squeezes three rows into one
  add('g0',{x:0,y:3*V+60,w:cw[0],h:V-8,s:'101',f:30,col:BLUE,hc:GREEN,pad:14});add('g1',{x:cw[0]+8,y:3*V+60,w:cw[1],h:V-8,s:'?',f:34,al:'center',col:ORANGE,hc:RED});add('g2',{x:cw[0]+cw[1]+16,y:3*V+60,w:cw[2],h:V-8,s:'19:33',f:30,col:YELLOW,hc:GREEN,pad:14});
  fit(q(1,0)-.2,[...t.head,...t.title,...om.flatMap(row),'g0','g1','g2'],{max:1.3});const u=q(1,1);[0,1,2].forEach(k=>om.forEach((r,i)=>{const id=`s${r}${k}`;copy(id,t.cell(r,k),u+i*.1,{z:3+i});move(id,u+.05+i*.1,1.1,{y:3*V+60});move(id,u+1.2+i*.05,.3,{a:0})}));show(['g0','g2'],u+1.05,{gap:0,up:0});show('g1',u+1.05,{up:0});
  hot('g2',w(1,'right')-.2,GREEN);hot('g1',q(1,3)+.1,RED);dim(om.map(r=>t.cell(r,1)),q(1,3)+.2,.35);
  // a window: every row stays. More orders, each order together
  const z=q(2,0)-.4;hide(['g0','g1','g2'],z);undim(t.col(1).filter((_,r)=>om.includes(r)),z);om.forEach((r,i)=>row(r).forEach(c=>move(c,z+.2,.9,{y:r*V})));hu.forEach(r=>show(row(r),z+.8+r*.1,{gap:.05}));fit(z+.1,t.all,{max:1.15,pad:P(40,0)});
  const G=V*3+46,slot={0:0,2:V,4:2*V,1:G,3:G+V};[0,1].forEach(i=>add('w'+i,{kind:'frame',x:-22,y:i?G-20:-54,w:P(700,650),h:i?2*V+32:3*V+66,s:'',col:i?PURPLE:TEAL,hc:i?PURPLE:TEAL}));move(t.title,q(2,1)-.4,.6,{y:-78});fit(q(2,1)-.4,[...t.title,...t.head,'w0','w1'],{max:1.2});range(5).forEach(r=>row(r).forEach(c=>move(c,q(2,1)-.1,1.1,{y:slot[r]})));show(['w0','w1'],q(2,1)+.6,{gap:.2,up:0});
  const so={4:0,2:V,0:2*V,3:G,1:G+V};range(5).forEach(r=>row(r).forEach(c=>move(c,q(2,2)-.1,1.1,{y:so[r]})));hot(t.col(2),q(2,2)-.1,YELLOW,.04);cool(t.col(2),q(2,3)-.2);
  const NX=cw.reduce((a,b)=>a+b+8,0)+P(20,10),nn={4:1,2:2,0:3,3:1,1:2};add('nh',{kind:'label',s:'number',x:NX+2,y:-22,f:22,col:GREEN});show('nh',q(2,3)-.1,{up:0});[4,2,0,3,1].forEach((r,i)=>{add('n'+r,{x:NX,y:so[r],w:P(100,96),h:V-8,s:String(nn[r]),f:32,al:'center',col:GREEN,hc:GREEN});show('n'+r,q(2,3)+i*.16)});const ns=[0,1,2,3,4].map(r=>'n'+r);
  // keep number one
  const one=[4,3],rest=[0,1,2];hot(['n4','n3'],q(3,0)-.1);dim(rest.flatMap(r=>[...row(r),'n'+r]),q(3,0)+.2,.13);one.forEach(r=>hot(row(r),q(3,1)-.1,GREEN,.05));
  flip('nh',q(3,2)-.2,W?'row_number':'number');add('dup',{kind:'label',s:'1 = keep, 2 = a copy',x:P(320,300),y:G+2*V+58,al:'center',f:32,col:GREEN});fit(q(3,3)-.5,[...t.title,...t.head,'w0','w1','dup'],{max:1.2});show('dup',q(3,3),{up:0});
  // lag: the row before, side by side
  const L=q(4,0)-.4;hide('dup',L);cool([...one.flatMap(row),'n4','n3'],L);hide([...ns,'nh','w1','w0',...hu.flatMap(row)],L);undim(om.flatMap(row),L);om.forEach((r,i)=>row(r).forEach(c=>move(c,L+.1,1.1,{y:i*V})));
  const BX=NX,bw=P(150,124);add('bh',{kind:'label',s:'before',x:BX+2,y:-22,f:22,col:TEAL});add('dh',{kind:'label',s:'minutes',x:P(BX+bw+8,BX-140),y:P(-22,3*V+36),f:22,col:GREEN});add('la',{x:0,y:0,w:P(NX+320,NX+130),h:P(3*V,3*V+150),b:0});fit(L+.1,[...t.title,...t.head,'la'],{max:1.2});
  show('bh',q(4,1)-.1,{up:0});[[0,2],[2,4]].forEach(([a,b],i)=>{const k=q(4,1)+.3+i*.6;copy('b'+b,t.cell(a,2),k,{col:TEAL,z:6});move('b'+b,k+.03,1,{x:BX,y:(i+1)*V,w:bw})});
  [['2','19',w(4,'nineteen')],['4','12',w(4,'twelve')]].forEach(([r,m,at],i)=>{add('d'+r,{x:P(BX+bw+8,BX-140+i*136),y:P((i+1)*V,3*V+60),w:P(110,126),h:V-8,s:P(m,m+' min'),f:P(30,27),al:'center',col:GREEN,hc:GREEN});hot([t.cell(+r,2),'b'+r],at-.6,TEAL);show('d'+r,at-.2,{up:0});hot('d'+r,at);cool([t.cell(+r,2),'b'+r],at+1.1)});show('dh',w(4,'nineteen')-.2,{up:0});
  // sum: a running total
  const SY=P(700,900),A=[['19:33','$20'],['19:41','$25'],['19:50','$15'],['19:58','$30']],b=table('b',{x:P(0,40),y:SY,title:"today's sales",cols:[['time',P(150,160),YELLOW],['amount',P(160,170),BLUE],['so far',P(180,200),GREEN]],rows:A.map(r=>[...r,'']),h:V-8,f:32});fit(q(4,3)-.4,b.all,{max:1.2,d:1.5});b.show(q(4,3)-.1,.08);
  [20,45,60,90].forEach((v,i)=>{const k=w(4,'running')-.2+i*.55;flip(b.cell(i,2),k+.3,'$'+v);hot(b.cell(i,1),k,BLUE);hot(b.cell(i,2),k+.3,GREEN);cool([b.cell(i,1),b.cell(i,2)],k+1)});
  // the three parts, each tied to what it did
  const PY=P(1500,1750),K=[['PARTITION BY','order_id','which rows belong together',BLUE],['ORDER BY','event_time','how to sort them',YELLOW],['row_number()','sum()   lag()','what to work out',GREEN]],T=[q(5,1),q(5,2),q(5,3)],ids=[];
  K.forEach(([a,c,d,co],i)=>{const y=PY+i*P(130,210);add('p'+i,{x:0,y,w:P(480,620),h:P(96,84),s:a+(i<2?' '+c:''),f:P(32,34),al:'center',col:co,hc:co});add('pd'+i,{kind:'label',s:d,x:P(540,310),y:y+P(48,120),al:P('left','center'),f:P(32,32),col:co});ids.push('p'+i,'pd'+i);show('p'+i,q(5,0)+.2+i*.15);hot('p'+i,T[i]+.1);show('pd'+i,T[i]+.4,{up:0});if(i<2)cool('p'+i,T[i+1]-.1)});fit(q(5,0)-.4,ids,{max:1.1,d:1.7});
  const CY=P(2300,2700),cs=s.cases('q',0,CY,[[q(6,0)+.3,'fewer rows','GROUP BY',YELLOW,w(6,'group')-.2],[q(6,2)-.1,'every row','a window',TEAL,w(6,'window')-.3],[q(6,3)-.1,'two rows tie','sort by more',PURPLE,w(6,'add',1)-.1]]);fit(q(6,0)-.3,cs,{d:1.7,max:1.2})
      } };
    }
  },

  // Warehouse, lake and lakehouse: a folder of files anybody can use, and the list that makes it safe.
  'lake-warehouse': {
    marks: [[0, 0], [1, 0], [2, 0], [2, 3], [3, 0], [3, 4], [4, 0], [5, 0], [6, 0]],
    notes: [
      [0, 'What a warehouse is good at', ['BigQuery, Snowflake and Redshift store tables as columns and manage the files for you. You bring the SQL.']],
      [1, 'Schema later', ['A warehouse checks the shape of the data when it is written. A plain lake checks nothing, so the shape is only known when somebody reads it.']],
      [2, 'The name for it', ['A lake nobody looks after is often called a data swamp.']],
      [4, 'What else the list gives you', ['Updates and deletes, adding a column safely, and reading the table as it was last week. Apache Hudi is a third format of this kind.', 'Old and half written files stay in storage until a cleanup job removes them.']],
      [6, 'The other half: a catalog', ['A catalog tells every tool where each table and its latest list is, and who may read it.']],
      [7, 'It is not always one or the other', ['Many companies use both, and warehouses can now read and write Iceberg tables too.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(4,3)+1.6, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head}=s,W=WIDE;
  head(.3,'The warehouse','works',TEAL);head(q(0,2)-.1,'Then come','the photos',ORANGE);head(q(1,0)-.1,'A photo','is not a row',ORANGE);head(q(1,2)-.1,'A data','lake',BLUE);head(q(2,0)-.1,'Nobody is','watching',RED);head(q(3,0)-.1,'What is missing','is a list',GREEN);head(q(3,4)-.1,'Iceberg','and Delta Lake',TEAL);head(q(3,5)-.1,'Lake + list =','lakehouse',GREEN);head(q(4,0)-.1,'One copy,','many tools',TEAL);head(q(5,0)-.1,'Which one','do you need?',YELLOW);head(q(6,0)-.1,'One road','for the data',TEAL);
  // the warehouse: tidy tables, finance reads them
  const C=[BLUE,ORANGE,YELLOW];add('wh',{kind:'frame',x:P(0,90),y:0,w:P(400,480),h:350,s:'warehouse',f:32,col:TEAL,hc:TEAL});range(3).forEach(k=>range(4).forEach(r=>add(`t${r}${k}`,{x:P(28,118)+k*P(118,144),y:64+r*68,w:P(110,136),h:58,s:[['101','Omar','$20'],['102','Sara','$34'],['103','Lina','$12'],['104','Omar','$27']][r][k],f:26,col:C[k],hc:GREEN,pad:14,z:1})));const tb=range(4).flatMap(r=>range(3).map(k=>`t${r}${k}`));
  add('fin',{kind:'icon',icon:'chart',x:P(-190,330),y:P(170,460),w:P(110,96),s:'finance',f:28,col:YELLOW,hc:YELLOW});show('wh',.2,{up:0,d:1});show(tb,.5,{gap:.05});show('fin',.8);link('fin','wh',{side:P('auto','down'),on:1.2,gap:10,arrow:1,off:q(1,2)-.5,flow:[{on:q(0,1),off:q(0,2)-.5,col:YELLOW,back:1}]});fit(0,['wh','fin'],{max:1.15});hot(tb,q(0,1)+.1,GREEN,.03);cool(tb,q(0,2)-.4);
  // what machine learning wants
  const MX=P(1330,330),MY=P(170,-330);add('ml',{kind:'icon',icon:'brain',x:P(700,330),y:P(170,-330),w:P(110,96),s:W?'machine learning':'machine learning',f:28,col:PURPLE,hc:PURPLE});const wants=[['photo','photos',ORANGE],['chat','reviews',TEAL],['pin','dots',BLUE]];wants.forEach(([ic,n,co],i)=>add('w'+i,{kind:'icon',icon:ic,x:P(940,130+i*200),y:P(20+i*160,-150),w:90,s:n,f:28,col:co,hc:co,z:4}));const ws=['w0','w1','w2'];
  fit(q(0,2)-.4,['wh','fin','ml',...ws],{max:1.1,d:1.6});show('ml',q(0,2)+.2);ws.forEach((n,i)=>show(n,[w(0,'food'),w(0,'customer'),w(0,'dot')][i]-.2));
  move('w0',q(1,0)+.1,1,{x:P(480,130),y:P(170,-50)});hot('w0',q(1,0)+1,RED);hot('wh',q(1,0)+1,RED);move('w0',q(1,1)-.2,.9,{x:P(940,130),y:P(20,-150),hot:0});add('pr',{kind:'label',s:'$ $ $',x:P(200,560),y:P(400,430),al:'center',f:44,bold:700,col:RED});hot('w2',q(1,1)+.2,RED);show('pr',w(1,'expensive')-.4,{up:0});cool(['wh','w2'],q(1,2)-.4);hide('pr',q(1,2)-.4);
  // the lake: a folder of files
  const LY=P(700,900),LX=P(0,0),FW=P(860,660),FH=P(440,520);add('lk',{kind:'frame',x:LX,y:LY,w:FW,h:FH,s:'data lake: a folder of files',f:P(32,31),col:BLUE,hc:RED});const fx=i=>LX+P(110+i*160,120+(i%3)*210),fy=i=>LY+P(150,150+Math.floor(i/3)*190);
  fit(q(1,2)-.4,['lk'],{max:1.1,d:1.8,pad:P(60,10)});show('lk',q(1,2)+.4,{up:0,d:1});const F=[['photo','photos',ORANGE],['chat','reviews',TEAL],['pin','dots',BLUE]];
  range(3).forEach(i=>{move('w'+i,q(1,2)+.1+i*.15,1.5,{x:fx(i),y:fy(i)})});const more=[['file','orders 1',GREEN],['file','orders 2',GREEN]];more.forEach(([ic,n,co],j)=>{add('f'+j,{kind:'icon',icon:ic,x:fx(3+j),y:fy(3+j),w:90,s:n,f:26,col:co,hc:GREEN});show('f'+j,w(1,'files')-.1+j*.2)});hide(['wh','fin','ml',...tb],q(1,2)+.6);
  // a crash leaves half a file
  add('ca',{kind:'icon',icon:'server',x:P(1060,330),y:LY+P(60,700),w:P(100,90),s:'job',f:28,col:GREY,hc:RED});add('hf',{kind:'icon',icon:'torn',x:P(1060,330),y:LY+P(60,700),w:90,s:'orders 3',f:26,col:RED,hc:RED,z:3});
  add('zz',{x:P(960,0),y:LY,w:P(210,660),h:P(430,800),b:0});fit(q(2,0)-.3,['lk','zz'],{max:1.1,d:1.5});show('ca',q(2,0)+.6);const H5=P([fx(4)-0,fy(4)],[fx(5),fy(5)]);
  if(W){move('w0',q(2,1)-.9,.8,{x:LX+80});move('w1',q(2,1)-.9,.8,{x:LX+218});move('w2',q(2,1)-.9,.8,{x:LX+350});move('f0',q(2,1)-.9,.8,{x:LX+480});move('f1',q(2,1)-.9,.8,{x:LX+625});H5[0]=LX+770}
  move('hf',w(2,'crashes')-.7,.15,{a:1});move('hf',w(2,'crashes')-.6,1,{x:H5[0],y:H5[1]});hot('ca',w(2,'crashes')-.1,RED);hot('hf',w(2,'half')-.1,RED);
  add('rd',{kind:'icon',icon:'person',x:P(1060,130),y:LY+P(290,700),w:P(90,90),s:'',col:YELLOW,hc:RED});if(!W)move('ca',q(2,2)-.7,.6,{x:540});show('rd',w(2,'somebody')-.4);link('rd','hf',{side:P('auto','down'),on:w(2,'reads')-.2,d:.6,gap:6,arrow:1,off:q(3,0)-.3});add('wr',{kind:'label',s:'wrong number',x:P(1060,350),y:LY+P(368,772),al:'center',f:26,col:RED});show('wr',w(2,'wrong')-.2,{up:0});hot('rd',w(2,'wrong'),RED);
  ['f0','f1','hf'].forEach((f,i)=>flip(f,q(2,3)+.5+i*.2,['orders','orders v2','orders new'][i]));hot(['f0','f1'],q(2,3)+.7,RED,.2);if(W)['f0','f1','hf'].forEach(f=>s.I[f].f=23);
  // the list
  const r=q(3,0)-.4;hide(['wr','rd','ca'],r);cool(['f0','f1','hf'],r);['f0','f1','hf'].forEach((f,i)=>{flip(f,r+.2+i*.1,'orders '+(i+1));if(W)move(f,r+.2+i*.1,1,{x:LX+740,y:LY+115+i*116,w:72})});const TX=P(960,0),TY=LY+P(0,560);add('li',{kind:'frame',x:TX,y:TY,w:P(330,660),h:P(440,170),s:'the list',f:32,col:GREEN,hc:GREEN});fit(r+.1,['lk','li'],{max:1.1,d:1.6});show('li',q(3,0)+.6,{up:0,d:1});
  [0,1].forEach(i=>{add('e'+i,{x:TX+P(24,14+i*216),y:TY+P(80+i*116,74),w:P(282,200),h:70,s:'orders '+(i+1),f:30,col:GREEN,hc:GREEN,z:1});show('e'+i,q(3,1)-.1+i*.35);link('e'+i,'f'+i,{side:P('auto','down'),on:q(3,1)+.6+i*.3,gap:6,dots:[[q(4,2),YELLOW,true]]});if(W){const l=s.links.at(-1);l.side='auto'}});hot(['f0','f1'],w(3,'count')-.2,GREEN);cool(['f0','f1'],q(3,2)+.3);dim('hf',w(3,'count'),.35);
  // the third file is finished, and only then it goes on the list
  undim('hf',q(3,2)-.1);const cm=w(3,'completely');add('f2',{kind:'icon',icon:'file',x:P(LX+740,H5[0]),y:P(LY+347,H5[1]),w:P(72,90),s:'orders 3',f:P(23,26),col:GREEN,hc:GREEN,z:4});show('f2',cm-.1,{up:0});hide('hf',cm+.3);add('e2',{x:TX+P(24,14+2*216),y:TY+P(80+232,74),w:P(282,200),h:70,s:'orders 3',f:30,col:GREEN,hc:GREEN,z:1});copy('eg','e2',0,{a:0});show('e2',cm+.9);hot('e2',cm+1.3);link('e2','f2',{side:P('auto','down'),on:cm+1.2,gap:6});cool('e2',q(3,4)-.3);
  flip('li',q(3,4)+.1,W?'Iceberg, Delta':'Iceberg, Delta Lake');hot('li',q(3,4)+.2);flip('lk',w(3,'lakehouse')-.4,'lakehouse');s.I.lk.hc=GREEN;hot(['lk'],w(3,'lakehouse')-.3,GREEN);cool(['lk','li'],q(4,0)-.3);
  // many tools, one copy
  const UY=LY+P(580,870),U=[['bolt','Spark writes',ORANGE],['chart','finance: SQL',YELLOW],['brain','ML trains',PURPLE]];U.forEach(([ic,n,co],i)=>{add('u'+i,{kind:'icon',icon:ic,x:P(200+i*440,105+i*225),y:UY,w:P(96,86),s:W?n:n.split(' ')[0].replace(':',''),f:28,col:co,hc:co});show('u'+i,q(4,i+1)-.2);const wr=!i;link('u'+i,W?(i===2?'li':'lk'):'li',{side:'down',on:q(4,i+1)+.2,gap:8,arrow:wr?1:0,col:co,flow:[{on:q(4,i+1)+.7,off:q(5,0)-.5,col:co,back:!wr,v:.6,n:3}]});hot('u'+i,q(4,i+1)+.2);cool('u'+i,q(4,4)-.2)});
  fit(q(4,0)-.3,['lk','li','u0','u1','u2'],{max:1.1,d:1.5});hot(['lk'],q(4,4),TEAL);
  // choose
  const CY=P(1700,2500),cs=s.cases('c',0,CY,[[q(5,0)+.3,W?'tables, small team':'tables,\nsmall team','a warehouse',TEAL,w(5,'warehouse')-.3],[q(5,2)-.1,W?'photos, logs, big files':'photos, logs,\nbig files','a lake',BLUE,w(5,'lake')-.3],[q(5,3)-.1,'from day one',W?'add a table format':'add a\ntable format',GREEN,w(5,'format')-.4]]);fit(q(5,0)-.3,cs,{d:1.8,max:1.2});
  // the road, joined to the lessons before
  const RY=P(2500,3400),D=[['phone','app: row store',BLUE],['bolt','pipeline',PURPLE],['db','lakehouse: columns',TEAL],['chart','big questions',YELLOW]],T=[q(6,1),q(6,2),q(6,3),q(6,4)];D.forEach(([ic,n,co],i)=>{add('d'+i,{kind:'icon',icon:ic,x:P(i*350,0),y:RY+P(0,i*230),w:P(130,120),s:W?n:'',f:29,ly:30,col:co,hc:co});if(!W){add('dl'+i,{kind:'label',s:n,x:110,y:RY+i*230,f:36,bold:700,col:co});show('dl'+i,i?T[i]-.1:q(6,0)+.5,{up:0})}show('d'+i,i?T[i]-.2:q(6,0)+.4);hot('d'+i,T[i]+.2);});range(3).forEach(i=>{link('d'+i,'d'+(i+1),{side:P('auto','down'),on:T[i+1]-.5,d:.6,gap:12,arrow:1,flow:[{on:T[i+1],col:D[i][2],v:.7,n:3}]})});fit(q(6,0)-.3,W?['d0','d1','d2','d3']:['d0','d3','dl2'],{d:1.8,max:1.15})
      } };
    }
  },

  // Distributed processing: one pile of dots, cut into pieces, worked on by many machines, and one trip over the network.
  'distributed-processing': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 3], [4, 0], [4, 2], [5, 0], [6, 0], [6, 3]],
    notes: [
      [0, 'Why one machine is slow', ['Most of the time goes to reading the disk. Fifty machines read fifty pieces at once. Six minutes is the perfect case; a real job loses some time to planning and the network.']],
      [1, 'Job, stage, task', ['A task is one partition being worked on. A stage is all the tasks that can run without moving data. A shuffle starts a new stage.']],
      [2, 'Narrow examples', ['Filter, select, and adding a column are narrow. Group by, join, distinct and sorting usually need a shuffle.']],
      [3, 'Adding up first', ['Adding up on each machine before the shuffle is called a partial aggregation. Spark does it for you with sum and count.']],
      [5, 'How small is tiny', ['Spark broadcasts a table by itself when it thinks it is under 10 MB. You can raise that limit, or ask for it with a hint.']],
      [7, 'The usual cures', ['Adaptive query execution splits a huge partition in a join by itself. Salting does it by hand: add a small number to the busy key, add up, then add up again.']],
      [8, 'One machine is a lot', ['Tools like DuckDB and Polars handle tens of gigabytes on a laptop.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(3,2)+2.2, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head}=s,W=WIDE,n3=range(3);
  head(.3,'A terabyte','by the morning',YELLOW);head(q(1,0)-.1,'One driver','plans the work',PURPLE);head(q(2,0)-.1,'Narrow work:','no need to ask',GREEN);head(q(3,0)-.1,'Riyadh is','everywhere',ORANGE);head(q(3,3)-.2,'Shuffle:','over the network',RED);head(q(4,0)-.1,'5 hours','to 6 minutes',GREEN);head(q(4,2)-.1,'Broadcast join:','copy the tiny one',TEAL);head(q(5,0)-.1,'Skew:','one huge pile',RED);head(q(6,0)-.1,'A slow job?','Look at two things',YELLOW);
  // the pile of dots, and one machine
  const DX=P(0,60),DY=P(60,0);add('da',{kind:'frame',x:DX,y:DY,w:P(330,560),h:P(330,250),s:'1 TB of dots',f:32,col:ORANGE,hc:ORANGE});
  const pc=range(9).map(i=>'p'+i),px=i=>W?DX+28+(i%3)*94:DX+30+(i%5)*102,py=i=>W?DY+76+Math.floor(i/3)*78:DY+74+Math.floor(i/5)*80;pc.forEach((p,i)=>add(p,{kind:'icon',icon:'pin',x:px(i)+P(42,44),y:py(i)+32,w:54,s:'',col:ORANGE,hc:GREEN,z:5}));
  add('qs',{x:P(480,60),y:P(60,300),w:P(420,560),h:80,s:'km in each city?',f:34,al:'center',col:YELLOW,hc:YELLOW});add('m1',{kind:'icon',icon:'server',x:P(600,210),y:P(270,480),w:120,s:'1 machine',f:28,col:GREY,hc:RED});add('h5',{kind:'label',s:'5 hours',x:P(800,460),y:P(285,495),al:'center',f:48,bold:700,col:RED});
  fit(0,['da','qs','m1','h5'],{max:1.15});show('da',.2,{up:0,d:1});show(pc,.5,{gap:.08});show('qs',q(0,1));show('m1',q(0,2));show('h5',w(0,'five')-.2,{up:0});
  const F0=q(0,3);hide(['m1','h5'],F0-.1);range(50).forEach(i=>{const id='z'+i;add(id,{kind:'icon',icon:'server',x:W?500+(i%10)*42:92+(i%10)*55,y:P(196,430)+Math.floor(i/10)*46,w:34,s:'',col:TEAL});show(id,F0+.1+i*.02,{up:0,d:.4})});const zs=range(50).map(i=>'z'+i);
  // a driver and its executors
  const EX=i=>P(500+i*290,i*222),EY=P(60,560),EW=P(264,210),EH=P(330,340),ro=r=>EY+66+r*64,z=q(1,0)-.3;hide(['qs',...zs],z);add('dr',{kind:'icon',icon:'brain',x:P(922,330),y:P(-150,340),w:P(110,96),s:'driver: only plans',f:28,col:PURPLE,hc:PURPLE});
  n3.forEach(i=>add('e'+i,{kind:'frame',x:EX(i),y:EY,w:EW,h:EH,s:'executor '+(i+1),f:P(29,26),col:TEAL,hc:GREEN}));const es=['e0','e1','e2'];fit(z,['da','dr',...es],{max:1.1,d:1.7});show('dr',q(1,1)-.1);hot('dr',w(1,'driver')-.2);cool('dr',q(1,2)-.3);
  pc.forEach((p,i)=>{move(p,q(1,2)+.1+i*.07,.5,{hot:1,hc:ORANGE});move(p,q(1,3)-.3,.4,{hot:0})});show(es,q(1,3)-.4,{gap:.12,up:0});n3.forEach(i=>link('dr','e'+i,{side:'down',on:q(1,3)-.1+i*.1,gap:10,col:PURPLE,off:q(2,0)-.2}));
  const slot=(i,k)=>({x:EX(i)+EW/2-P(76,62)+k*P(76,62),y:EY+P(130,130)});n3.forEach(i=>{move('p'+i,q(1,3)+.2+i*.15,1,slot(i,0));hot('p'+i,q(1,4)-.5+i*.3,GREEN);move('p'+(i+3),q(1,4)-.1+i*.3,1,slot(i,1));hot('p'+(i+3),q(1,4)+1.1+i*.2,GREEN);move('p'+(i+6),q(1,4)+1.4+i*.2,1,slot(i,2))});
  // open the pieces: each one holds rows
  const g=q(2,0)-.2,C={Riyadh:ORANGE,Jeddah:BLUE,Dammam:PURPLE},D=[[['Riyadh',5],['Riyadh',4],['Jeddah',3]],[['Riyadh',6],['Jeddah',2],['Dammam',4]],[['Riyadh',8],['Riyadh',2],['Dammam',5]]],km=(n,v)=>n+' '+v+(W?' km':'');
  hide(pc,g+.3,.4);hide('da',g);fit(g,[...es],{max:1.15,d:1.6});D.forEach((R,i)=>{R.forEach(([n,v],r)=>{const id=`d${i}${r}`;add(id,{x:EX(i)+P(18,12),y:ro(r),w:EW-P(36,24),h:56,s:km(n,v),f:P(27,26),col:C[n],hc:C[n],pad:P(14,10),z:2});show(id,g+.5+i*.08+r*.08)});add('b'+i,{x:EX(i)+P(18,12),y:ro(3),w:EW-P(36,24),h:56,s:'broken',f:P(27,26),col:RED,hc:RED,pad:P(14,10),z:2});show('b'+i,g+.8+i*.08)});
  hot(['b0','b1','b2'],q(2,1)+.4,RED,.1);n3.forEach(i=>{hot('e'+i,q(2,2)+.1+i*.35,GREEN);hide('b'+i,q(2,2)+.7+i*.35)});add('nw',{kind:'label',s:'each one works alone',x:EX(1)+EW/2,y:EY+EH+P(50,64),al:'center',f:34,col:GREEN});fit(q(2,2)-.3,['e0','e1','e2','nw'],{max:1.1});show('nw',q(2,2)+1.6,{up:0});cool(es,q(3,0)-.3);hide('nw',q(3,0)-.3);
  // add up at home first, then travel
  hot(['d00','d01','d10','d20','d21'],q(3,0)+.2,ORANGE,.12);[['d01','d00',9],['d21','d20',10]].forEach(([a,b,v])=>{move(a,q(3,1)+.2,.8,{y:ro(0)});hide(a,q(3,1)+.9,.2);flip(b,q(3,1)+.95,km('Riyadh',v))});move('d02',q(3,1)+1.1,.6,{y:ro(1)});move('d22',q(3,1)+1.1,.6,{y:ro(1)});
  const go=(id,i,r,d)=>move(id,q(3,2)+.3+d,1.7,{x:EX(i)+P(18,12),y:ro(r)});es.forEach((e,i)=>flip(e,q(3,2)-.1+i*.1,W?['all Riyadh','all Jeddah','all Dammam'][i]:['Riyadh','Jeddah','Dammam'][i]));go('d10',0,1,0);go('d20',0,2,.25);go('d11',1,0,.4);go('d02',1,1,.4);go('d22',2,0,.5);go('d12',2,1,.5);cool(['d00','d10','d20'],q(3,2)+2.6);
  add('ck',{kind:'icon',icon:'clock',x:EX(1)+EW/2-P(150,150),y:EY+EH+P(72,80),w:64,s:'',col:RED});add('sl',{kind:'label',s:'the slow part',x:EX(1)+EW/2-P(100,100),y:EY+EH+P(84,92),f:36,bold:700,col:RED});hide('dr',q(3,0)-.3);fit(q(3,3)-.4,[...es,'ck','sl'],{max:1.15});show(['ck','sl'],w(3,'slowest')-.3,{up:0});hide(['ck','sl'],q(4,0)-.3);
  // the last sum
  const S=q(4,0)+.2;[['d10','d20'],['d02'],['d12']].forEach((l,i)=>{l.forEach((id,j)=>{move(id,S+.1+j*.2,.8,{y:ro(0)});hide(id,S+.85+j*.2,.2)});flip(['d00','d11','d22'][i],S+1,km(['Riyadh','Jeddah','Dammam'][i],[25,5,9][i]));hot(['d00','d11','d22'][i],S+1.1)});cool(['d00','d11','d22'],q(4,2)-.4);
  add('t5',{kind:'label',s:'1 machine: 5 hours',x:EX(1)+EW/2,y:EY+EH+64,al:'center',f:32,col:GREY});add('t6',{kind:'label',s:'50 machines: 6 minutes',x:EX(1)+EW/2,y:EY+EH+122,al:'center',f:P(40,38),bold:700,col:GREEN});fit(q(4,1)-.4,[...es,'t5','t6'],{max:1.15});show('t6',w(4,'six')-.3,{up:0});show('t5',w(4,'five')-.3,{up:0});hide(['t5','t6'],q(4,2)-.4);
  // the tiny table goes everywhere
  add('tn',{x:EX(1)+EW/2-P(150,150),y:EY-P(140,140),w:300,h:76,s:'city names',f:34,al:'center',col:TEAL,hc:TEAL,z:6});fit(q(4,2)-.4,[...es,'tn'],{max:1.15});show('tn',q(4,2));hot('tn',w(4,'tiny')-.2);n3.forEach(i=>{copy('c'+i,'tn',q(4,3)+.1+i*.25,{z:7,f:P(27,26)});move('c'+i,q(4,3)+.15+i*.25,1.1,{x:EX(i)+P(18,12),y:ro(2),w:EW-P(36,24),h:56});hot('c'+i,q(4,3)+1.2+i*.25,TEAL)});
  // skew
  const K=q(5,0)-.3,SX=i=>P(i*250,20+i*178),SB=P(1300,1800);hide([...es,'tn','c0','c1','c2','d00','d11','d22'],K);range(4).forEach(i=>{add('s'+i,{kind:'icon',icon:'server',x:SX(i)+80,y:SB+60,w:90,s:P(['Riyadh','Jeddah','Dammam','47 more'][i],['Riyadh','Jeddah','Dammam','47 more'][i]),f:P(29,26),col:i?TEAL:ORANGE,hc:i?GREEN:RED});range(i?1:7).forEach(j=>{add(`k${i}${j}`,{x:SX(i)+P(0,8),y:SB-60-j*56,w:P(160,144),h:48,s:'',col:i?TEAL:ORANGE,hc:i?GREEN:RED,z:2})})});
  add('dn',{kind:'label',s:'done, waiting',x:SX(2)+80,y:SB-110,al:'center',f:34,col:GREEN});const sk=range(4).map(i=>'s'+i),K0=range(7).map(j=>'k0'+j);fit(K+.1,[...sk,...K0],{d:1.8,max:1.1});show(sk,q(5,0)+.2,{gap:.1});show(['k10','k20','k30'],q(5,1)-.2,{gap:.1});K0.forEach((k,j)=>show(k,q(5,1)+.1+j*.28));hot(K0,w(5,'mountain')-.3,RED,.06);hot('s0',w(5,'mountain')-.2);
  hot(['k10','k20','k30','s1','s2','s3'],q(5,3)+.1,GREEN,.1);show('dn',w(5,'waiting')-.4,{up:0});
  const cs=s.cases('q',0,P(2200,2800),[[q(6,0)+.3,W?'crossing the network':'crossing\nthe network','send less',TEAL,w(6,'send')-.2],[q(6,2)-.1,W?'one task runs longer':'one task\nruns longer',W?'split the big city':'split the\nbig city',ORANGE,w(6,'split')-.2],[q(6,3)-.1,W?'fits on one machine':'fits on\none machine',W?'use one machine':'use one\nmachine',GREEN,w(6,'one',2)-.2]]);fit(q(6,0)-.3,cs,{d:1.8,max:1.2})
      } };
    }
  },

  // SQL patterns: five shapes on one list. Visit each one, and see the same move come back.
  'sql-patterns': {
    marks: [[0, 0], [1, 0], [1, 4], [2, 0], [3, 0], [3, 3], [4, 0], [5, 0], [6, 0], [6, 3]],
    notes: [
      [0, 'How to spot the shape', ['Listen for the word: per or each is a top few, latest is removing copies, in a row is a streak, visit is a session, came back is retention.']],
      [1, 'Three ways to count ties', ['For 700 and 700: rank gives 2, 2 and then 4. Dense rank gives 2, 2 and then 3. Row number gives 2, 3 and then 4.']],
      [3, 'Why not distinct', ['Distinct only removes rows that are exactly the same. Here the load time differs, so distinct keeps both.']],
      [4, 'One day, one row', ['Two orders on the same day would break the count, so take the distinct days first.']],
      [6, 'The first tap', ['Lag gives nothing for the first tap, so handle that empty value and write a one there too.']],
      [7, 'What stays fixed', ['The bottom number is always the size of the first group, so 420 is divided by 1,000 in every later month.']],
      [8, 'Before you write', ['Say what one row of the answer means. It takes a few seconds and prevents most wrong queries.']]
    ],
    draw({ RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(3,3)+1.5, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head,table}=s,W=WIDE,n5=range(5);
  head(.3,'Most questions','are five shapes',YELLOW);head(q(1,0)-.1,'1. The top few','in each group',ORANGE);head(q(2,0)-.1,'2. Removing','copies',GREEN);head(q(3,0)-.1,'3. Streaks:','days in a row',BLUE);head(q(4,0)-.1,'4. Sessions:','one visit, many taps',PURPLE);head(q(5,0)-.1,'5. Coming back:','42 percent',TEAL);head(q(6,0)-.1,'The same move,','every time',YELLOW);
  // the list of five
  const N=['top few','copies','streaks','sessions','coming back'],C=[ORANGE,GREEN,BLUE,PURPLE,TEAL],IC=['chart','file','bolt','phone','person'],SX=P(0,0),SW=P(420,460),sh=n5.map(i=>'s'+i);
  N.forEach((n,i)=>{add('s'+i,{x:SX+90,y:i*92,w:SW,h:76,s:'?',f:34,al:'center',col:C[i],hc:C[i]});add('i'+i,{kind:'icon',icon:IC[i],x:SX+34,y:i*92+38,w:56,s:'',col:C[i]});show(['i'+i,'s'+i],q(0,0)+.4+i*.2);flip('s'+i,w(0,'five')-.3+i*.22,n);hot('s'+i,w(0,'five')-.1+i*.22);cool('s'+i,q(0,2))});fit(0,[...sh,'i0'],{max:1.15});
  const gone=(ids,t)=>hide(ids,t),nm=(id,x,y,v,co,o={})=>add(id,{x,y,w:o.w||100,h:o.h||62,s:String(v),f:32,al:'center',col:co,hc:o.hc||GREEN});
  // 1: the top few
  const A=P(1000,0),AY=P(0,900),V=70,R=[['Riyadh','Grill','700'],['Jeddah','Pizza','800'],['Riyadh','Sushi','900'],['Jeddah','Pasta','300'],['Riyadh','Wraps','700'],['Jeddah','Bakery','500']],o1={2:0,0:1,4:2,1:3,5:4,3:5},rk={2:1,0:2,4:2,1:1,5:2,3:3},y1=n=>AY+n*V+(n>2?44:0);
  const a=table('a',{x:A,y:AY,cols:[['city',P(150,150),ORANGE],['restaurant',P(170,170),BLUE],['sales',P(120,120),YELLOW]],rows:R,h:V-8,f:30}),AX=A+464;[0,1].forEach(i=>add('f'+i,{kind:'frame',x:A-18,y:i?AY+3*V+28:AY-58,w:P(600,590),h:i?3*V+20:3*V+66,s:'',col:i?BLUE:ORANGE,hc:ORANGE}));
  fit(q(1,0)-.3,['f0','f1'],{d:1.8,max:1.2});a.show(q(1,0)+.4);show(['f0','f1'],q(1,1)+.2,{gap:.2,up:0});R.forEach((_,r)=>a.row(r).forEach(c=>move(c,q(1,1)-.3,1.2,{y:y1(o1[r])})));
  add('ah',{kind:'label',s:'rank',x:AX+2,y:AY-22,f:22,col:GREEN});show('ah',q(1,2)-.1,{up:0});R.forEach((_,r)=>{nm('n'+r,AX,y1(o1[r]),rk[r],GREEN);s.I['n'+r].h=V-8;show('n'+r,q(1,2)+.1+o1[r]*.16)});
  hot([2,0,4,1,5].flatMap(r=>[...a.row(r),'n'+r]),q(1,3)-.1,GREEN,.02);dim([...a.row(3),'n3'],q(1,3)+.2,.15);cool([2,1,5].flatMap(r=>[...a.row(r),'n'+r]),q(1,4)-.2);hot([a.cell(0,2),a.cell(4,2),'n0','n4'],w(1,'ties')-.2,YELLOW);
  flip('ah',w(1,'row')-.2,'number');flip('n4',w(1,'row')+.2,'3');hot('n4',w(1,'row')+.2,RED);dim([...a.row(4)],w(1,'drops')-.1,.2);
  // 2: copies
  const B=P(2000,0),BY=P(60,1800),b=table('b',{x:B,y:BY,cols:[['order',P(130,130),BLUE],['loaded at',P(190,190),PURPLE]],rows:[['101','02:00'],['101','02:05'],['102','02:00']],h:76,f:34}),BX=B+P(350,350);
  fit(q(2,0)-.3,[...b.all,add('bn',{x:BX,y:BY,w:200,h:76,b:0})],{d:1.8,max:1.25});b.show(q(2,0)+.4);hot([...b.row(0),...b.row(1)],w(2,'twice')-.4,RED);cool([...b.row(0),...b.row(1)],q(2,2)-.2);[[0,1],[1,0]].forEach(([r,n])=>b.row(r).forEach(c=>move(c,w(2,'newest')-.5,1,{y:b.Y(n)})));
  add('bh',{kind:'label',s:'row number',x:BX+2,y:BY-22,f:22,col:GREEN});show('bh',q(2,2)+.4,{up:0});[[1,0,1],[0,1,2],[2,2,1]].forEach(([r,n,v],i)=>{nm('b_'+r,BX,b.Y(n),v,GREEN,{h:76});show('b_'+r,w(2,'newest')+.4+i*.2)});hot([...b.row(1),...b.row(2),'b_1','b_2'],q(2,3)+.1,GREEN,.03);dim([...b.row(0),'b_0'],q(2,3)+.3,.13);
  // 3: streaks
  const D=P(3000,0),DY=P(0,2700),dd=['Dec 1','Dec 2','Dec 3','Dec 6','Dec 7'],an=['Nov 30','Nov 30','Nov 30','Dec 2','Dec 2'],d=table('d',{x:D,y:DY,cols:[['Omar ordered',P(180,160),BLUE],['number',P(120,120),YELLOW],['date - number',P(200,180),GREEN]],rows:dd.map((x,i)=>[x,'','']),h:66,f:32}),DX=D+P(560,500);
  add('d3',{kind:'label',s:'3 days',x:DX,y:DY+3*37+12,f:P(42,32),bold:700,col:GREEN});add('d2',{kind:'label',s:'2 days',x:DX,y:DY+4*74+12,f:P(42,32),bold:700,col:TEAL});fit(q(3,0)-.3,[...d.all,'d3'],{d:1.8,max:1.2,pad:P(20,0)});
  show([...d.head.slice(0,1),...d.col(0)],q(3,0)+.4,{gap:.12});n5.forEach(i=>{const t=q(3,1)+i*.18;show(d.cell(i,1),t);flip(d.cell(i,1),t+.05,String(i+1));const u=q(3,2)+.2+i*.3;show(d.cell(i,2),u);flip(d.cell(i,2),u+.15,an[i])});show('dh1',q(3,1)-.1,{up:0});show('dh2',q(3,2),{up:0});
  hot([0,1,2].map(i=>d.cell(i,2)),q(3,3)+.2,GREEN,.1);hot([3,4].map(i=>d.cell(i,2)),q(3,3)+.8,TEAL,.1);show('d3',w(3,'three')-.2,{up:0});show('d2',w(3,'two')-.2,{up:0});hot([0,1,2].map(i=>d.cell(i,0)),w(3,'three')-.2,GREEN);hot([3,4].map(i=>d.cell(i,0)),w(3,'two')-.2,TEAL);
  // 4: sessions
  const E=P(4000,0),EY=P(0,3600),e=table('e',{x:E,y:EY,cols:[['tap',P(130,120),PURPLE],['since last',P(170,170),YELLOW],['new?',P(100,100),ORANGE],['visit',P(110,110),GREEN]],rows:[['19:02','first'],['19:05','3 min'],['19:10','5 min'],['20:40','90 min'],['20:43','3 min']].map(r=>[...r,'','']),h:66,f:32});e.cells.forEach(()=>0);
  fit(q(4,0)-.3,e.all,{d:1.8,max:1.25});show(['eh0',...e.col(0)],q(4,0)+.4,{gap:.12});show(['eh1',...e.col(1)],q(4,1)+.1,{gap:.12});hot(e.cell(3,1),w(4,'thirty')-.3,RED);show('eh2',q(4,2)+.3,{up:0});show('eh3',q(4,3)-.1,{up:0});
  [1,0,0,1,0].forEach((v,i)=>{const t=w(4,'write')-.2+i*.13;show(e.cell(i,2),t);flip(e.cell(i,2),t+.05,String(v));if(v)hot(e.cell(i,2),t+.4,ORANGE);const u=q(4,3)+.1+i*.28;show(e.cell(i,3),u);flip(e.cell(i,3),u+.05,i<3?'1':'2')});cool(e.cell(3,1),q(4,4)-.2);n5.forEach(i=>hot([e.cell(i,3),e.cell(i,0)],q(4,4)+i*.08,i<3?GREEN:TEAL));
  // 5: who comes back
  const G=P(5000,20),GY=P(0,4500),BW=P(900,600);add('oc',{kind:'frame',x:G+P(330,0),y:GY,w:P(570,600),h:P(180,210),s:'first order: October',f:32,col:TEAL,hc:TEAL});const pp=['Sara','Omar','Huda'];pp.forEach((n,i)=>{add('u'+i,{kind:'icon',icon:'person',x:G+P(50+i*95,130+i*170),y:GY+P(80,320),w:76,s:n,f:26,col:C[i],hc:GREEN,z:3});show('u'+i,q(5,0)+.3+i*.15);move('u'+i,q(5,1)+.3+i*.2,1.1,{x:G+P(440+i*160,120+i*180),y:GY+P(100,110)})});
  const bar=(k,y,v,n,co,t)=>{add('g'+k,{x:G,y,w:6,h:70,s:'',col:co,hc:co,r:6});add('gl'+k,{kind:'label',s:n,x:G,y:y-18,f:32,col:co});show('gl'+k,t,{up:0});show('g'+k,t+.1,{up:0});hot('g'+k,t+.15);move('g'+k,t+.2,1.2,{w:BW*v})};add('ga',{x:G,y:GY+P(240,260),w:BW,h:P(290,310),b:0});bar(0,GY+P(290,320),1,'October: 1,000 new',TEAL,q(5,2)-.1);bar(1,GY+P(430,470),.42,'November: 420 came back',GREEN,q(5,3)+.2);
  fit(q(5,0)-.3,['oc','ga'],{d:1.8,max:1.15});show('oc',q(5,0)+.3,{up:0});add('pc',{kind:'label',s:'42%',x:G+BW*.42+30,y:GY+P(482,522),f:56,bold:700,col:GREEN});show('pc',w(5,'percent')-.7,{up:0});
  // back to the list
  const Z=q(6,0)-.3,TX=P(700,0),TY=P(0,520);const st=['put together','sort','number them'],tw=P(330,550);st.forEach((n,i)=>{add('t'+i,{x:P(TX,0),y:TY+i*P(110,84),w:tw,h:P(86,70),s:n,f:34,al:'center',col:YELLOW,hc:YELLOW})});add('wf',{x:P(TX+430,0),y:TY+P(78,276),w:P(360,550),h:P(150,84),s:W?'window\nfunction':'window function',f:40,bold:700,al:'center',col:GREEN,hc:GREEN});
  hide([a.all,'ah','f0','f1',...n5.map(i=>'n'+i),'n5'],q(2,0)+.8);fit(Z,[...sh,'i0','t0','t2','wf'],{d:2,max:1.1});hot(sh.slice(0,4),q(6,0)+.9,'',.15);st.forEach((n,i)=>{const t=[w(6,'put')-.1,w(6,'sort')-.2,w(6,'number')-.3][i];show('t'+i,t);hot('t'+i,t+.3);link('t'+i,W?'wf':'wf',W?{on:w(6,'window')-.7+i*.1,gap:8,arrow:1,col:GREEN}:{on:1e8})});show('wf',w(6,'window')-.4);hot('wf',w(6,'window'));
  const X=q(6,3)-.2;hide([...st.map((_,i)=>'t'+i),'wf'],X);s.links.filter(l=>l.b==='wf').forEach(l=>l.off=X);cool(sh,X);[['say the shape',w(6,'say')-.1],['ties? empty values?',w(6,'ask')-.1],['then write',w(6,'write')-.5]].forEach(([n,t],i)=>{add('v'+i,{x:P(TX-40,0),y:TY+i*P(130,110),w:P(610,550),h:P(96,88),s:`${i+1}  ${n}`,f:P(36,31),col:TEAL,hc:TEAL,pad:P(28,20)});show('v'+i,t);hot('v'+i,t+.3)});fit(X+.1,[...sh,'i0','v0','v2'],{d:1.2,max:1.1})
      } };
    }
  },

  // Join algorithms: the same orders and restaurants, matched in three different ways.
  'join-algorithms': {
    marks: [[0, 0], [1, 0], [2, 0], [2, 4], [3, 0], [4, 0], [4, 4], [5, 0], [6, 0], [6, 3]],
    notes: [
      [0, 'Why you should know them', ['You rarely choose the method yourself. You recognise it in the plan, and that tells you what the database was thinking.']],
      [1, 'What makes a lookup cheap', ['An index on the restaurant number. Without it, every lookup reads the whole restaurants table.', 'It is also the only one of the three that works for any condition, not just equals.']],
      [2, 'When memory runs out', ['If the small table does not fit in memory, the database splits both sides into pieces on disk and joins piece by piece. It works, but slower.']],
      [4, 'Where the sorting comes from', ['An index is already sorted, so a merge join is cheap there. Otherwise the database sorts both sides first.']],
      [5, 'Why a guess goes wrong', ['Old statistics are the usual reason. Two filters that depend on each other, like city and country, are another.']],
      [7, 'What to run', ['In PostgreSQL, ANALYZE orders refreshes the statistics. EXPLAIN ANALYZE really runs the query, so be careful with updates and deletes.']],
      [8, 'The Spark names', ['BroadcastHashJoin and SortMergeJoin. Both appear in the plan in the Spark UI.']]
    ],
    draw({ INK, GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, WIDE }) {
      return { poster: q(2,3)+1.6, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head,table}=s,W=WIDE,n4=range(4);
  head(.3,'One join,','three ways',YELLOW);head(q(1,0)-.1,'Nested loop:','look up each one',BLUE);head(q(2,0)-.1,'Hash join:','numbered boxes',ORANGE);head(q(3,0)-.1,'Merge join:','two sorted lists',TEAL);head(q(4,0)-.1,'The database','has to guess',RED);head(q(5,0)-.1,'You can see','the guess',YELLOW);head(q(6,0)-.1,'Which one','fits?',GREEN);head(q(6,3)-.1,'Spark','does the same',PURPLE);
  // what you write, and the three ways to do it
  add('sq',{x:P(0,20),y:P(130,0),w:P(440,600),h:P(110,110),s:'orders\nJOIN restaurants',f:34,al:'center',col:YELLOW,hc:YELLOW});const WY=['nested loop','hash join','merge join'],WC=[BLUE,ORANGE,TEAL];WY.forEach((n,i)=>{add('w'+i,{x:P(680,120),y:P(i*135,220+i*110),w:P(380,400),h:86,s:'how?',f:34,al:'center',col:WC[i],hc:WC[i]});link('sq','w'+i,{side:P('auto','down'),on:q(0,2)-.1+i*.15,gap:6,arrow:W?1:0,off:q(1,0)-.4});show('w'+i,q(0,2)+.1+i*.15);flip('w'+i,q(0,4)+.2+i*.3,n);hot('w'+i,q(0,4)+.3+i*.3)});
  fit(0,['sq','w0','w1','w2'],{max:P(1,1.1),pad:P(60,0)});show('sq',.2);hot('sq',q(0,0)+1);cool('sq',q(0,1));[['1 second',0,GREEN,'second'],['1 hour',2,RED,'hour']].forEach(([n,i,co,wd])=>{add('tm'+i,{kind:'label',s:n,x:P(870,320),y:i?P(394,560):P(-24,198),al:'center',f:32,bold:700,col:co});show('tm'+i,w(0,wd)-.3,{up:0});hide('tm'+i,q(0,4)-.2)});
  // orders on one side, restaurants on the other
  const Y=P(900,1000),O=[['101','6'],['102','3'],['103','6'],['104','8']],R=[['3','Grill'],['5','Pizza'],['6','Sushi'],['8','Wraps']],RX=P(760,400),t={h:66,f:32};
  const o=table('o',{x:0,y:Y,title:'orders',cols:[['order',P(120,104),BLUE],['id',P(80,70),ORANGE]],rows:O,...t}),r=table('r',{x:RX,y:Y,title:'restaurants',cols:[['id',P(80,70),ORANGE],['name',P(150,150),TEAL]],rows:R,...t});
  add('lk',{x:P(260,120),y:Y+P(330,350),w:P(420,400),h:80,s:'0 lookups',f:35,al:'center',col:YELLOW,hc:RED});fit(q(1,0)-.3,[...o.all,...r.all,'lk'],{d:1.8,max:1.15});hide(['sq','w0','w1','w2'],q(1,0)+.6);o.show(q(1,0)+.4);r.show(q(1,0)+.8);dim(o.row(3),q(1,0)+1.6,.25);
  const L=[[0,2],[1,0],[2,2]];const at=[w(1,'look')-.3,w(1,'next')-.2,w(1,'next',1)-.1];show('lk',at[0]-.2,{up:0});L.forEach(([a,b],i)=>{hot(o.row(a),at[i],GREEN);link(o.cell(a,1),r.cell(b,0),{on:at[i]+.1,d:.6,gap:5,arrow:1,col:GREEN,off:q(2,0)-.4});hot(r.row(b),at[i]+.5,GREEN);cool([...o.row(a),...r.row(b)],at[i]+(i<2?.95:1.6));flip('lk',at[i]+.6,`${i+1} lookup${i?'s':''}`)});
  flip('lk',w(1,'ten',1)-.2,'10 million lookups');hot('lk',w(1,'ten',1),RED);hide('lk',q(2,0)-.4);undim(o.row(3),q(2,0)-.4);
  // boxes in memory: each restaurant goes to its own numbered box
  const BX=P(420,20),BY=P(Y-10,1420),bx=i=>BX+P(0,i*170),by=i=>BY+P(i*92,0),bw=P(424,158);add('mm',{kind:'frame',x:BX-22,y:BY-P(70,70),w:P(468,712),h:P(456,290),s:'in memory',f:28,col:ORANGE,hc:ORANGE});
  n4.forEach(i=>{add('x'+i,{x:bx(i),y:by(i)+(W?0:0),w:bw,h:P(78,190),s:'',col:GREY,hc:ORANGE,r:10,z:0});add('xn'+i,{kind:'label',s:String(i+1),x:bx(i)+18,y:by(i)+P(50,42),f:32,bold:700,col:GREY})});
  if(W)r.cells.forEach(c=>move(c,q(2,0)-.3,1,()=>({x:s.I[c].end.x+264})));if(W)[...r.head,...r.title].forEach(c=>move(c,q(2,0)-.3,1,()=>({x:s.I[c].end.x+264})));
  const bs=n4.flatMap(i=>['x'+i,'xn'+i]);fit(q(2,0)-.3,[...o.all,...r.all,'mm'],{d:1.5,max:1.1});show('mm',q(2,0)+.6,{up:0});show(bs,q(2,1)-.4,{gap:.05,up:0});
  n4.forEach(i=>[0,1].forEach(k=>{const id=`h${i}${k}`;copy(id,r.cell(i,k),w(2,'puts')-.1+i*.3,{z:6,f:P(29,28)});move(id,w(2,'puts')-.06+i*.3,1.1,W?{x:bx(i)+(k?140:62),y:by(i)+10,w:k?170:70,h:58}:{x:bx(i)+(k?10:70),y:by(i)+(k?70:10),w:k?138:76,h:54})}));
  const hs=n4.flatMap(i=>[`h${i}0`,`h${i}1`]);O.forEach(([n,id],i)=>{const b=['3','5','6','8'].indexOf(id),u=q(2,2)+.2+i*.55;hot(o.row(i),u,GREEN);copy('g'+i,o.cell(i,0),u,{z:8,f:P(27,24),pad:P(12,8)});const later=O.slice(0,i).some(q=>q[1]===id);move('g'+i,u+.05,1,W?{x:bx(b)+(later?344:266),y:by(b)+10,w:74,h:58}:{x:bx(b)+(later?80:10),y:by(b)+132,w:68,h:48});hot('x'+b,u+.9,ORANGE);cool(o.row(i),u+1);cool('x'+b,u+1.6)});
  if(W)n4.forEach(i=>move('h'+i+'1',q(2,2)-.3,.5,{w:122,x:bx(i)+138}));
  // two sorted lists and two fingers
  const M=q(3,0)-.4;hide([...o.all,...r.all,'mm',...bs,...hs,...n4.map(i=>'g'+i)],M);const MY=P(1900,2200),ox=P(330,150),rx=P(640,450),lw=P(130,120),a=['3','6','6','8'],b=['3','5','6','8'];add('ma',{kind:'label',s:'orders',x:ox+lw/2,y:MY-30,al:'center',f:30,bold:700});add('mb',{kind:'label',s:P('restaurants','restaurants'),x:rx+lw/2,y:MY-30,al:'center',f:P(30,28),bold:700});
  n4.forEach(i=>{add('a'+i,{x:ox,y:MY+i*92,w:lw,h:76,s:a[i],f:40,al:'center',col:BLUE,hc:GREEN});add('b'+i,{x:rx,y:MY+i*92,w:lw,h:76,s:b[i],f:40,al:'center',col:TEAL,hc:GREEN})});const all=[...n4.map(i=>'a'+i),...n4.map(i=>'b'+i)];add('mw',{x:P(100,20),y:MY-70,w:P(900,680),h:P(440,440),b:0});fit(M+.1,['mw'],{d:1.8,max:1.2});show(['ma','mb'],q(3,0)+.3,{up:0});show(all,q(3,0)+.4,{gap:.08});
  add('f0',{kind:'icon',icon:'right',x:ox-P(70,70),y:MY+38,w:70,s:'',col:YELLOW});add('f1',{kind:'icon',icon:'left',x:rx+lw+P(70,70),y:MY+38,w:70,s:'',col:YELLOW});show(['f0','f1'],q(3,1)-.1);const fg=(f,i,u)=>move('f'+f,u,.5,{y:MY+i*92+38}),mt=(i,j,u)=>{hot(['a'+i,'b'+j],u,GREEN);link('a'+i,'b'+j,{on:u,d:.5,gap:6,col:GREEN})};
  mt(0,0,q(3,2)+.1);const u3=q(3,3)-.3;fg(0,1,u3);fg(1,1,u3);hot('b1',w(3,'behind')-.2,RED);fg(1,2,w(3,'forward')-.4);dim('b1',w(3,'forward')-.1,.3);mt(1,2,w(3,'forward')+.4);const u4=q(3,4)-.1;fg(0,2,u4);mt(2,2,u4+.5);fg(0,3,u4+1.1);fg(1,3,u4+1.1);mt(3,3,u4+1.6);
  // the guess
  const G=P(0,20),GY=P(2700,3100),BW=P(1000,660);add('gw',{x:G,y:GY-150,w:BW,h:P(530,620),b:0});add('ch',{x:G,y:GY-130,w:P(330,330),h:80,s:'nested loop',f:36,al:'center',col:BLUE,hc:BLUE});add('bk',{kind:'label',s:'how many will come?',x:G,y:GY-70,f:34,col:YELLOW});show('bk',q(4,0)+.2,{up:0});hide('bk',w(4,'nested')-.7);
  const bar=(k,y,n,wd,co,u)=>{add('q'+k,{x:G,y,w:8,h:80,s:'',col:co,hc:co,r:6});add('ql'+k,{kind:'label',s:n,x:G,y:y-20,f:34,col:co});show('ql'+k,u,{up:0});show('q'+k,u+.1,{up:0});hot('q'+k,u+.15);move('q'+k,u+.2,1.3,{w:wd})};bar(0,GY+30,'the guess: 50 orders',10,YELLOW,q(4,1)+.1);show('ch',w(4,'nested')-.3);bar(1,GY+180,'what came: 48,000',BW,RED,q(4,2)-.1);fit(q(4,0)-.3,['gw'],{d:1.8,max:1.1});
  add('cn',{x:G+P(360,0),y:P(GY-130,GY+310),w:P(420,420),h:80,s:'50 lookups',f:36,al:'center',col:RED,hc:RED});show('cn',q(4,3)-.2);s.count('cn',q(4,3)+.2,1.6,50,48000,n=>Math.round(n).toLocaleString('en-US')+' lookups');hot('cn',q(4,3)+1.4);cool('cn',q(4,4)-.2);hot('ch',w(4,'method')-.1,GREEN);hot('ql0',q(4,4)+.8);move('ql0',w(4,'guess')-.2,.5,{sc:1.12});
  // the plan
  const PY=P(3500,4100);add('ex',{x:0,y:PY,w:P(520,520),h:84,s:'EXPLAIN ANALYZE',f:38,al:'center',col:YELLOW,hc:YELLOW});const p=table('p',{x:0,y:PY+P(190,190),cols:[['step',P(380,290),INK],['expected',P(190,170),YELLOW],['real',P(190,170),RED]],rows:[[W?'read orders':'read orders','50','48,000'],[W?'find restaurant':'find restaurant','1','1']],h:78,f:P(34,29)});add('an',{x:0,y:PY+P(410,410),w:P(520,520),h:84,s:'ANALYZE orders',f:38,al:'center',col:GREEN,hc:GREEN});
  fit(q(5,0)-.3,['ex',...p.all,'an'],{d:1.8,max:1.15});show('ex',q(5,0)+.5);hot('ex',w(5,'explain')-.2);cool('ex',q(5,2));show(['ph0',...p.col(0)],q(5,2)-.2,{gap:.1});show(['ph1',...p.col(1)],w(5,'expected')-.3,{gap:.1});show(['ph2',...p.col(2)],w(5,'really')-.3,{gap:.1});hot(p.row(0),w(5,'furthest')-.3,RED);dim(p.row(1),w(5,'furthest')-.3,.3);show('an',q(5,4)+.1);hot('an',w(5,'refresh')+.2);flip(p.cell(0,1),q(5,4)+1.6,'48,000');hot(p.row(0),q(5,4)+1.7,GREEN);
  // which one, and Spark
  const K=[[q(6,0)+.1,W?'a few rows + an index':'a few rows\n+ an index','nested loop',BLUE,w(6,'nested')-.2],[q(6,1)-.1,W?'big, not sorted':'big,\nnot sorted','hash join',ORANGE,w(6,'hash')-.2],[q(6,2)-.1,W?'already sorted':'already\nsorted','merge join',TEAL,w(6,'merge')-.2]],Q=s.cases('c',0,P(4300,5000),K);fit(q(6,0)-.3,Q,{d:1.8,max:1.2});
  const Q2=s.cases('k',0,P(4950,5700),[[q(6,3)+.9,W?'one small table':'one small\ntable',W?'copy it, then hash':'copy it,\nthen hash',ORANGE,w(6,'copied')-.2],[w(6,'two')-.2,W?'two big ones':'two\nbig ones',W?'shuffle, sort, merge':'shuffle,\nsort, merge',TEAL,w(6,'shuffled')-.2]]);n4.slice(0,3).forEach(i=>{add('v'+i,{kind:'icon',icon:'server',x:P(330+i*170,200+i*160),y:P(4850,5590),w:80,s:'',col:PURPLE});show('v'+i,q(6,3)+.2+i*.15)});hide(Q,q(6,3)-.4);fit(q(6,3)-.4,[...Q2,'v0','v2'],{d:1.6,max:1.15})
      } };
    }
  },

  // Isolation: two people, one row between them. What does each one see?
  'isolation-mvcc': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 4], [4, 0], [4, 4], [5, 0], [6, 0], [6, 3]],
    notes: [
      [0, 'There is a fourth level', ['The SQL standard also has read uncommitted. In PostgreSQL it behaves like read committed, so the picture shows three.']],
      [1, 'Can it happen to you', ['Not in PostgreSQL. Some databases allow it if you ask for read uncommitted, often to make a report faster.']],
      [2, 'Its sister: the phantom', ['Run the same search twice and a new row appears the second time. That is a phantom read.']],
      [3, 'The price of versions', ['Old versions take space until nobody needs them. In PostgreSQL, vacuum cleans them up, and a very old open transaction stops it.', 'Two writers of the same row still wait for each other.']],
      [5, 'Why versions miss it', ['Each courier changed only their own row, so no row was written twice. The rule was about both rows together.']],
      [7, 'What a retry looks like', ['PostgreSQL returns error 40001. Your code starts the whole transaction again from the beginning, including the reads.']],
      [8, 'Another way out', ['SELECT ... FOR UPDATE locks just the rows you depend on. It is often enough, without changing the level.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, WIDE }) {
      return { poster: q(3,3)+1.4, build(s) {
const{add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,head}=s,W=WIDE;
  head(.3,'How much do','they see?',YELLOW);head(q(0,3)-.2,'Isolation','is a dial',PURPLE);head(q(1,0)-.1,'Dirty read:','never finished',RED);head(q(2,0)-.1,'Same question,','new answer',RED);head(q(3,0)-.1,'MVCC:','keep the old version',TEAL);head(q(4,0)-.1,'Write skew:','two good decisions',RED);head(q(5,0)-.1,'Serializable:','all the way up',PURPLE);head(q(6,0)-.1,'Where do you','set the dial?',YELLOW);
  // two people, one database
  const LX=P(80,100),RX=P(1020,600),PY=P(140,40),MX=P(400,150),MW=P(300,400);
  const pp=(id,x,y,n,co)=>add(id,{kind:'icon',icon:'person',x,y,w:P(120,100),s:n,f:30,col:co,hc:co});pp('l',LX,PY,'you',ORANGE);pp('r',RX,PY,'somebody',BLUE);add('db',{kind:'frame',x:MX,y:P(20,240),w:MW,h:P(240,220),s:'database',f:30,col:TEAL,hc:TEAL});
  fit(0,['l','r','db'],{max:1.1});show('db',.2,{up:0,d:1});show('l',q(0,1)-.1);show('r',q(0,1)+.2);link('l','db',{side:P('auto','down'),on:q(0,1)+.6,gap:12,arrow:1,off:q(0,3)-.5});link('r','db',{side:P('auto','down'),on:q(0,1)+.8,gap:12,arrow:1,off:q(0,3)-.5});hot(['l','r'],q(0,2)+.3,YELLOW,.3);cool(['l','r'],q(0,3)-.6);
  // the dial: three settings, one knob
  const dial=(k,x,y,u)=>{const n=['read committed','repeatable read','serializable'],co=[BLUE,TEAL,PURPLE],ids=[];add(k+'t',{x:x+27,y:y+30,w:6,h:240,s:'',col:GREY,hc:GREY,r:3});n.forEach((s_,i)=>{const id=k+i;add(id,{x:x+90,y:y+(2-i)*120,w:P(400,400),h:80,s:s_,f:34,al:'center',col:co[i],hc:co[i]});show(id,u+i*.2);ids.push(id)});add(k+'k',{x:x+4,y:y+240+14,w:52,h:52,s:'',col:YELLOW,hc:YELLOW,r:26,hot:1,z:4});show(k+'t',u,{up:0});show(k+'k',u+.3,{up:0});hot(k+'k',u+.4);return{ids:[...ids,k+'t',k+'k'],set:(i,t)=>move(k+'k',t,.8,{y:y+(2-i)*120+14})}};
  const DY=P(520,860),d=dial('d',P(300,90),DY,q(0,3)-.1);fit(q(0,3)-.4,d.ids,{d:1.6,max:1.15});d.set(1,w(0,'dial')-.1);d.set(2,w(0,'dial')+.7);d.set(0,q(0,4)+.3);
  // dirty read
  const row=(id,x,y,v,co=YELLOW)=>add(id,{x,y,w:P(200,200),h:84,s:v,f:42,bold:700,al:'center',col:co,hc:GREEN,z:3});const scene=(k,X,Y,ln,rn,li,ri,u,ti)=>{add(k+'l',{kind:'icon',icon:li,x:X+P(80,100),y:Y+P(110,70),w:P(110,96),s:ln,f:30,col:ORANGE,hc:RED});add(k+'r',{kind:'icon',icon:ri,x:X+P(1020,620),y:Y+P(110,70),w:P(110,96),s:rn,f:30,col:BLUE,hc:RED});add(k+'f',{kind:'frame',x:X+P(400,210),y:Y+P(20,250),w:P(300,300),h:P(200,200),s:ti,f:28,col:TEAL,hc:TEAL});row(k+'v',X+P(450,260),Y+P(96,326),'$30');fit(u,[k+'l',k+'r',k+'f',add(k+'a',{x:X,y:Y,w:P(1120,720),h:P(400,640),b:0})],{d:1.4,max:1.1});show([k+'f',k+'v'],u+.3,{gap:.2,up:0});show([k+'l',k+'r'],u+.5,{gap:.2})};
  const A=[0,P(1300,1700)];scene('a',...A,'refund','report','money','chart',q(1,0)-.3,"Omar's balance");link('al','af',{side:P('auto','down'),on:q(1,1)-.1,gap:12,arrow:1,off:q(1,4)});const c5=w(1,'fifty')-.3;flip('av',c5,'$50');add('nf',{kind:'label',s:'not finished',x:A[0]+P(550,360),y:A[1]+P(262,480),al:'center',f:30,col:YELLOW});show('nf',w(1,'finished')-.4,{up:0});hot('av',c5+.1,YELLOW);
  copy('a5','av',w(1,'reads')-.1,{z:6});move('a5',w(1,'reads')-.05,1.1,{x:A[0]+P(920,520),y:A[1]+P(250,260)});link('ar','af',{side:P('auto','down'),on:q(1,2)-.2,gap:12,off:q(1,4)});flip('nf',w(1,'cancelled')-.2,'cancelled');s.move('nf',w(1,'cancelled')-.2,.3,{sc:1.1});flip('av',w(1,'cancelled')+.1,'$30');cool('av',w(1,'cancelled'));hot('a5',q(1,4)+.2,RED);hot('ar',q(1,4)+.3,RED);
  // it changed while you were looking
  const B=[P(1500,0),P(1300,2600)];scene('b',...B,'you','somebody','person','person',q(2,0)-.3,'the balance');const got=(id,n,u,co)=>{copy(id,'bv',u,{z:6});move(id,u+.05,1,{x:B[0]+P(-20,0),y:B[1]+P(250,260)+n*96});};got('b1',0,w(2,'read')-.1);link('bl','bf',{side:P('auto','down'),on:q(2,1)-.2,gap:12});
  add('sp',{x:B[0]+P(945,560),y:B[1]+P(230,215),w:150,h:76,s:'- $10',f:38,al:'center',col:RED,hc:RED,z:6});const t2=w(2,'spends')-.2;show('sp',t2);move('sp',t2+.5,.8,{x:B[0]+P(475,290),y:B[1]+P(100,320),a:0});flip('bv',t2+1.2,'$20');hot('bv',t2+1.2,YELLOW);cool('bv',q(2,3)-.1);got('b2',1,w(2,'again')-.3);hot('b1',q(2,4)-.1,RED);hot('b2',q(2,4)+.3,RED);
  // versions: a new row next to the old one
  const V=[P(3000,0),P(1300,3600)],vx=V[0]+P(400,150),vw=P(320,420);add('vf',{kind:'frame',x:vx,y:V[1]+P(0,240),w:vw,h:P(330,300),s:'the balance',f:30,col:TEAL,hc:TEAL});row('v1',vx+P(45,90),V[1]+P(74,306),'$30');row('v2',vx+P(45,90),V[1]+P(204,416),'$20',GREEN);for(const v of ['v1','v2']){const o=s.I[v];o.w=o.from.w=o.end.w=P(230,240);o.f=38}
  add('vl',{kind:'icon',icon:'person',x:V[0]+80,y:V[1]+P(110,70),w:P(110,96),s:'started earlier',f:P(28,26),col:ORANGE,hc:GREEN});if(!W)s.I.vl.x=s.I.vl.from.x=s.I.vl.end.x=V[0]+130;add('vr',{kind:'icon',icon:'person',x:V[0]+P(1040,590),y:V[1]+P(110,70),w:P(110,96),s:'writes',f:P(28,26),col:BLUE,hc:GREEN});fit(q(3,0)-.3,['vl','vr','vf'],{d:1.8,max:1.1});show(['vf','v1'],q(3,0)+.3,{gap:.2,up:0});show(['vl','vr'],q(3,0)+.6,{gap:.2});
  hot('v1',q(3,1)+.4,YELLOW);cool('v1',q(3,2)-.2);move('v2',q(3,2)-.2,.01,{x:V[0]+P(940,490),y:V[1]+P(230,180)});show('v2',q(3,2)-.1,{up:0});move('v2',q(3,2)+.3,1,{x:vx+P(45,90),y:V[1]+P(204,416)});flip('v2',q(3,2)+1.1,'$20 new');flip('v1',w(3,'old')-.2,'$30 old');
  link('vl','v1',{side:P('auto','down'),on:q(3,3)+.1,gap:8,arrow:1,col:ORANGE,flow:[{on:q(3,3)+.8,off:q(4,0),col:ORANGE,back:1,v:.6,n:3}]});hot('v1',w(3,'seeing')-.1,GREEN);link('vr','v2',{side:P('auto','wrap'),bend:P(0,40),on:q(3,4),gap:8,arrow:1,col:BLUE,flow:[{on:q(3,4)+.6,off:q(4,0),col:BLUE,v:.6,n:3}]});hot(['vl','vr'],w(3,'wait')-.5,GREEN,.2);
  // two couriers, one rule
  const shift=(k,X,Y,u)=>{add(k+'f',{kind:'frame',x:X+P(260,60),y:Y+P(0,90),w:P(600,600),h:P(270,270),s:'on shift',f:32,col:TEAL,hc:RED});add(k+'n',{kind:'label',s:'2',x:X+P(820,620),y:Y+P(56,146),al:'right',f:44,bold:700,col:GREEN,hc:GREEN});['Fahad','Yousef'].forEach((n,i)=>{add(k+i,{kind:'icon',icon:'person',x:X+P(400+i*320,200+i*320),y:Y+P(150,240),w:110,s:n,f:30,col:i?BLUE:ORANGE,hc:GREEN,z:3});show(k+i,u+.7+i*.2)});show([k+'f',k+'n'],u+.5,{gap:.2,up:0});add(k+'a',{x:X,y:Y,w:P(1120,720),h:P(400,600),b:0})};
  const S=[P(4500,0),P(1300,4600)];shift('s',...S,q(4,0)+.1);fit(q(4,0)-.3,['sa'],{d:1.8,max:1.1});add('ru',{kind:'label',s:'the rule: always 1 courier',x:S[0]+P(560,360),y:S[1]+P(330,440),al:'center',f:34,col:YELLOW});show('ru',w(4,'always')-.3,{up:0});hot('sn',w(4,'two')-.2);
  ['s0','s1'].forEach((p,i)=>{hot(p,q(4,2)+.2+i*.1,YELLOW);cool(p,q(4,3)-.2)});link('s0','s1',{side:'auto',on:q(4,3)+.1,d:.6,gap:14,arrow:1,off:w(4,'leaves')-.4,col:ORANGE,pa:0,dots:[[q(4,3)+.5,ORANGE]]});move('s0',w(4,'leaves')-.2,1.1,{x:S[0]+P(70,170),y:S[1]+P(150,560)});move('s1',w(4,'leaves')-.1,1.1,{x:S[0]+P(1050,550),y:S[1]+P(150,560)});if(!W)move('ru',w(4,'leaves')-.4,.5,{y:S[1]+54});flip('sn',w(4,'leaves')+.7,'0');
  s.I.sn.hc=RED;hot('sf',q(4,4)+.2,RED);hot('sn',q(4,4)+.2,RED);move('ru',w(4,'broken')-.2,.4,{sc:1.1});
  // turn the dial up, and try the same thing
  const Z=[P(6000,0),P(1300,5600)],e=dial('e',Z[0]+P(300,90),Z[1],q(5,0)-.2);fit(q(5,0)-.4,e.ids,{d:1.7,max:1.15});e.set(2,w(5,'way')-.3);hot('e2',w(5,'serializable')-.2);
  const T=[P(6000,0),P(1950,6300)],tu=q(5,1)-.5;shift('t',...T,tu);fit(tu,['ta'],{d:1.3,max:1.1});link('t0','t1',{side:'auto',on:q(5,1)+.9,d:.6,gap:14,arrow:1,col:ORANGE,dots:[[q(5,1)+1.1,ORANGE],[q(5,1)+1.6,BLUE,true]],off:q(5,3)});add('sa1',{kind:'label',s:'both read this',x:T[0]+P(560,360),y:T[1]+P(330,440),al:'center',f:34,col:YELLOW});show('sa1',w(5,'read')-.3,{up:0});hot(['t0','t1'],q(5,2)+.1,RED);flip('sa1',q(5,2),'they clash');
  move('t0',q(5,3)+.1,1.2,{x:T[0]+P(70,170),y:T[1]+P(150,560),hot:0});flip('tn',q(5,3)+.9,'1');if(!W)hide('sa1',q(5,3)-.1);hot('t1',q(5,3)+.3,RED);flip('t1',q(5,3)+.4,'stopped');flip('sa1',q(5,3)+.3,'the rule holds');flip('t1',w(5,'again')-.4,'try again');hot('t1',w(5,'again')-.3,YELLOW);
  // where to set it
  const cs=s.cases('c',0,P(2700,7300),[[q(6,0)+.1,'most work',W?'read committed':'read\ncommitted',BLUE,w(6,'committed')-.3],[q(6,1)-.1,W?'one long report':'one long\nreport',W?'repeatable read':'repeatable\nread',TEAL,w(6,'repeatable')-.2],[q(6,2)-.1,W?'a rule on many rows':'a rule on\nmany rows','serializable',PURPLE,w(6,'serializable')-.2]]);const by=P(2700+370,7300+470);[['safer',GREEN,w(6,'safer')-.3],['more retries',YELLOW,w(6,'more',0)-.3]].forEach(([n,co,t],i)=>{add('z'+i,{x:P(i*560,i*350),y:by,w:P(430,320),h:80,s:n,f:34,al:'center',col:co,hc:co});show('z'+i,t);hot('z'+i,t+.3)});fit(q(6,0)-.3,[...cs,'z0','z1'],{d:1.8,max:1.15})
      } };
    }
  }
});
