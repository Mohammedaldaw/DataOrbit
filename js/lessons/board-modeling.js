/* Module 02 storyboards. Each lesson is one board: the same things move from place to place while the voice explains them.
   js/board.js plays them; the format is in docs/build-spec.md, section 2b. */
DE_BOARDS({
  // Star schema: ten tables in a tangle become one order in the middle, with the who, where and when around it.
  'star-schema': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0]],
    notes: [
      [1, 'What fits in a fact', ['Store numbers you can add up. Keep the parts of an average (total minutes and number of orders) and divide in the query.']],
      [2, 'Choose the finest grain', ['One row for each item is a fine grain too. Then the delivery fee has to be split over the items, or kept in a separate fact.']],
      [3, 'Small extras', ['An order number with no table of its own is a degenerate dimension. A few flags can share one junk dimension. One date table can be used twice, as order date and delivery date.']],
      [4, 'A second key', ['Because the key is yours, a restaurant that moves can get a second key and keep its history. That is a type 2 dimension.']],
      [6, 'When a snowflake is fine', ['A very large dimension, or a part that another team looks after, can be a good reason.']],
      [7, 'The name for it', ['Dimensions shared by several facts are called conformed dimensions.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['One question,','ten tables',YELLOW],['In the middle:','what happened',TEAL],['What is','one row?',RED],['Around it:','who, where, when',ORANGE],['A small number','that points',BLUE],['Two joins,','one answer',GREEN],['A snowflake:','one more join',PURPLE],['Ratings use','the same tables',TEAL],['The whole','habit',GREEN]]);
// ten tables in a tangle
const N=['orders','items','customers','address','cities','menus','payments','shops','drivers','coupons'];
N.forEach((n,i)=>box('t'+i,...(WIDE?spot(0,(i%5)*230,Math.floor(i/5)*200+(i%2)*46,0,0):[(i%2)*350,Math.floor(i/2)*150+(i%2)*40]),P(200,290),P(72,84),n,[TEAL,ORANGE,BLUE,YELLOW,PURPLE][i%5]));
[[0,1],[0,7],[2,8],[3,1],[4,9],[5,3],[6,2],[7,4],[8,5],[9,0]].forEach(([a,b],i)=>link('t'+a,'t'+b,{side:'down',on:w(0,'spread')+i*.08,d:.6,col:GREY,off:T(1)-.5}));
fit(0,range(10).map(i=>'t'+i),{max:1.15,pad:14});show(range(10).map(i=>'t'+i),.3,{gap:.07});glow(range(10).map(i=>'t'+i),w(0,'ten'),1.5,RED);
// the fact in the middle
const F=(x,y,px,py)=>spot(1,x,y,px,py);frame('f',...F(400,150,150,420),P(400,360),P(236,270),'orders fact',TEAL);
[['order','101'],['amount','$20'],['fee','$3']].forEach(([a,b],i)=>{label('fl'+i,...F(420,226+i*58,170,506+i*66),a,GREY,{al:'left',f:P(26,27)});box('fv'+i,...F(590,200+i*58,340,480+i*66),P(190,150),P(50,56),b,i?GREEN:TEAL,{f:P(27,28)})});
hide(range(10).map(i=>'t'+i).filter(x=>x!='t0'),T(1)-.3);move('t0',T(1)-.3,1.2,{...to(1,500,20,230,290)});fit(T(1)-.3,['f','t0'],{max:1.3,pad:P(40,60)});link('t0','f',{side:'down',on:w(1,'delivered')-.6,arrow:1,gap:4,col:TEAL,off:T(2)-.4});show('f',w(1,'middle')-.4,{up:0});
const fv=range(3).flatMap(i=>['fl'+i,'fv'+i]);show(fv,w(1,'happened')-.2);glow(['fv1','fv2'],w(1,'add'),1.8);hide('t0',T(2)-.3);
// the grain: one row per order, or per item
const G=(x,y,px,py)=>spot(2,x,y,px,py);label('ga',...G(230,0,165,0),'one row = one order',GREEN,{f:P(28,25)});box('g0',...G(0,34,0,34),P(250,190),P(66,76),'101',TEAL);box('g1',...G(262,34,200,34),P(200,130),P(66,76),'$3',GREEN);
label('gb',...G(890,0,165,250),'one row = one item',RED,{f:P(28,25)});['burger','fries','cola'].forEach((n,i)=>{box('h'+i,...G(660,34+i*78,0,284+i*88),P(250,190),P(66,76),n,ORANGE);box('j'+i,...G(922,34+i*78,200,284+i*88),P(200,130),P(66,76),'$3',RED)});
label('g3',...G(362,150,480,72),'fee: $3',GREEN,{f:P(32,32)});label('g9',...G(1022,304,480,412),'fee: $9',RED,{f:P(32,32)});fit(T(2)-.3,['ga','g0','g1','gb','h2','j2','g3','g9'],{d:1.5,max:1.1});
show(['ga','g0','g1'],w(2,'one',1)-.2);show('g3',w(2,'order')+.3,{up:0});show('gb',w(2,'each')-.4);range(3).forEach(i=>show(['h'+i,'j'+i],w(2,'item')-.1+i*.2));glow(range(3).map(i=>'j'+i),w(2,'repeated')-.2,2.2,RED);show('g9',w(2,'three',1)-.1,{up:0});
// around it: the dimensions
const D=[['who','customer','person',ORANGE,0,20,110,60],['where','restaurant','pin',BLUE,1040,20,430,60],['when','date','clock',YELLOW,1040,420,330,960]];
D.forEach(([wd,n,ic,co,x,y,px,py],i)=>{box('d'+i,...F(x,y,px-(i==2?0:110)+(i==2?-130:0),py),P(250,280),P(78,90),n,co);icon('di'+i,ic,...F(x+125,y-66+P(0,0),i==2?330:px+30,i==2?1110:py-70),'',co,{w:P(76,80)});show(['d'+i,'di'+i],w(3,wd)-.2);link('f','d'+i,{side:P('auto','down'),on:w(3,wd)+.1,d:.7,col:co,gap:4})});
fit(T(3)-.4,['f','d0','d1','d2','di0','di1','di2'],{d:1.6,max:1.1});glow(['f','d0','d1','d2'],w(3,'star')-.2,1.6);
// the key: a small number in the fact, and the restaurant it points to
const kx=F(590,420,340,680);add('kl',{kind:'label',s:'shop key',x:F(420,0,170,0)[0],y:P(kx[1]+26,kx[1]+28),f:P(26,27),col:BLUE});box('kv',...kx,P(190,150),P(50,56),'204',BLUE,{f:P(27,28)});move('f',T(4)-.3,.7,{h:P(344,344)});show(['kl','kv'],w(4,'small')-.2,{up:0});
frame('r',...F(980,150,190,40),P(400,470),P(230,250),'restaurant',BLUE);move('d1',T(4)-.3,.8,{a:0});move('di1',T(4)-.3,.8,{a:0});[['key','204'],['name','Burger Hut'],['city','Riyadh']].forEach(([a,b],i)=>{label('rl'+i,...F(1000,216+i*56,210,120+i*60),a,GREY,{al:'left',f:P(25,27)});box('rv'+i,...F(1110,192+i*56,330,94+i*60),P(256,310),P(48,52),b,i?ORANGE:BLUE,{f:P(25,27)})});const rr=['r',...range(3).flatMap(i=>['rl'+i,'rv'+i])];
hide(['d0','di0','d2','di2'],T(4)-.3);box('ap',...F(1110,400,60,800),P(256,430),P(50,60),"app's number: R88",GREY,{f:P(22,27)});if(WIDE)s.I.ap.s='app: R88';fit(T(4)-.3,['f','r','ap'],{max:1.15});show(rr,T(4)+.5,{gap:.05,up:0});link('kv','rv0',{side:P('auto','down'),on:w(4,'points')-.2,col:BLUE,arrow:1,gap:4,pa:0,pb:0});glow(['kv','rv0'],w(4,'points')+.3,1.6);
show('ap',w(4,'apps')-.4);flip('ap',w(4,'changes')-.1,WIDE?'app: X31':"app's number: X31");glow('ap',w(4,'changes'),1.4,RED);hot('kv',w(4,'nothing')-.1,GREEN);cool('kv',T(5)-.3);
// two joins
const A=(x,y,px,py)=>spot(3,x,y,px,py);box('a0',...A(400,170,190,350),P(260,300),P(96,100),'orders',TEAL);box('a1',...A(0,170,0,60),P(260,280),P(96,100),'restaurant',BLUE);box('a2',...A(800,170,390,60),P(260,280),P(96,100),'date',YELLOW);
const res=[['Riyadh','Nov','$91k'],['Jeddah','Nov','$64k']];const rt=s.table('R',{x:A(270,0,60,0)[0],y:A(0,380,0,620)[1],cols:[['city',P(190,200),BLUE],['month',P(130,150),YELLOW],['sales',P(170,190),GREEN]],rows:res,h:P(58,70),f:P(27,29),hf:P(22,25)});
hide(['ap','f',...fv,'kl','kv',...rr],T(5));fit(T(5)-.3,['a0','a1','a2',...rt.all],{d:1.6,max:1.15});show(['a0','a1','a2'],T(5)+.1,{gap:.12});link('a0','a1',{side:P('auto','down'),on:w(5,'city')-.6,col:BLUE,arrow:1,gap:6,dots:[[w(5,'city')-.1,BLUE,0,.8]]});link('a0','a2',{side:P('auto','down'),on:w(5,'month')-.6,col:YELLOW,arrow:1,gap:6,dots:[[w(5,'month')-.1,YELLOW,0,.8]]});glow('a1',w(5,'city'),1.3);glow('a2',w(5,'month'),1.3);rt.show(w(5,'add')-.2);glow(rt.col(2),w(5,'same')-.1,2);
// a snowflake: the city moves out
const sn=T(6);hide(rt.all,sn-.2);box('a3',...A(0,400,0,-200),P(260,280),P(96,100),'city',PURPLE);fit(sn-.2,['a0','a1','a2','a3'],{max:1.15});show('a3',w(6,'move')+.1);link('a1','a3',{side:'down',on:w(6,'own')-.2,col:PURPLE,arrow:1,gap:6,dots:[[w(6,'more')-.2,PURPLE]]});label('jn',...A(530,420,330,560),'2 joins',GREEN,{f:P(36,38)});show('jn',w(6,'saves')-.2,{up:0});flip('jn',w(6,'more')-.2,'3 joins');glow('a3',w(6,'more'),1.6);dim('a3',w(6,'stay')-.1);flip('jn',w(6,'star')-.3,'2 joins');
// ratings share the same dimensions
const R0=T(7);hide(['a3','jn'],R0-.3);box('a4',...A(400,400,190,-230),P(260,300),P(96,100),'ratings',ORANGE);fit(R0-.2,['a0','a1','a2','a4'],{max:1.15});show('a4',w(7,'ratings')-.2);link('a4','a1',{side:P('auto','down'),on:w(7,'restaurants')-.3,col:BLUE,arrow:1,gap:6});link('a4','a2',{side:P('auto','down'),on:w(7,'dates')-.3,col:YELLOW,arrow:1,gap:6});glow(['a1','a2'],w(7,'dates')+.2,1.8);glow(['a0','a4'],w(7,'side'),2);
// the habit
const c=s.cases('z',spot(4,0,0,0,0)[0],spot(4,0,0,0,0)[1],[[w(8,'pick')-.1,'what happened?','an order',TEAL],[w(8,'say')-.1,'what is one row?','one order',GREEN],[w(8,'put')-.1,P('who, where, when','who, where, when'),'around it',ORANGE]],{f:P(28,26)});fit(T(8)-.3,c,{d:1.6,max:1.15});
      } };
    }
  },

  // Slowly changing dimensions: one restaurant moves, and October has to stay in October.
  'scd': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [1, 'When it is right', ['A misspelled name was never true, so there is no history to keep.']],
      [2, 'The open row', ['The current row needs an end. A far future date such as 9999-12-31 keeps the date check simple, while an empty value needs extra handling.']],
      [3, 'Why a new key', ['The restaurant keeps its own number in both rows. The warehouse key is different for each version, and that is what the order stores.']],
      [5, 'Both at once', ['Type 6 keeps the version rows and adds a current city column to each of them, so a report can use either one.']],
      [6, 'How it compares', ['Many jobs compare one hash for the whole row instead of every column. dbt snapshots leave the end date of the current row empty unless you set it.']],
      [7, 'Fast changes', ['A value that changes often belongs in a fact table, or in a small dimension of its own (type 4).']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(2, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,icon,box,label,frame,glow,table}=s, T=i=>q(i,0);
titles(s,[['A restaurant','moves',YELLOW],['Type 1:','change it',RED],['Type 2:','keep both',GREEN],['Each order knows','its version',TEAL],['Today, or','any other day',BLUE],['Type 3:','one step back',ORANGE],['The job','behind it',PURPLE],['Not for','everything',RED]]);
// the move
const A=(x,y,px,py)=>spot(0,x,y,px,py);icon('rs','folder',...A(130,150,130,330),'Burger Hut',ORANGE,{w:P(130,130)});s.I.rs.icon='box';box('c1',...A(0,280,0,460),P(260,260),P(66,76),'Riyadh',TEAL);box('c2',...A(560,280,400,460),P(260,260),P(66,76),'Jeddah',PURPLE);label('o1',...A(130,390,130,590),'Oct: $40,000',GREEN,{f:P(28,28)});label('n1',...A(690,390,530,590),'November',PURPLE,{f:P(28,28)});
fit(0,['rs','c1','c2','o1','n1'],{max:1.2,pad:20});show(['rs','c1'],.2);show(['c2','n1'],w(0,'jeddah')-.4);link('c1','c2',{on:w(0,'moves')+.1,arrow:1,gap:10,col:YELLOW,off:T(1)-.5});move('rs',w(0,'moves')+.2,1.3,{x:A(690,0,530,0)[0]});show('o1',w(0,'forty')-.2,{up:0});glow('o1',w(0,'octobers')-.1,1.6,YELLOW);
// one row in the restaurant table, and October's orders under it
const B=(x,y,px,py)=>spot(1,x,y,px,py),bx=B(0,0,0,0),cw=[P(120,100),P(210,190),P(190,170),P(190,0)];
const C=[['key',P(110,96),BLUE],['name',P(230,214),ORANGE],['city',P(180,164),TEAL]],t=table('t',{x:bx[0],y:bx[1]+60,title:'restaurants',cols:C,rows:[['204','Burger Hut','Riyadh'],['588','Burger Hut','Jeddah']],h:P(64,80),f:P(28,28),hf:P(22,25)}),X=t.w+8;
range(3).forEach(i=>box('oc'+i,...B(P(0,0)+i*P(180,0),380,i*222,620),P(168,212),P(64,80),['$12','$20','$8'][i],GREEN));label('ol',...B(0,474,0,726),"October's orders",GREY,{al:'left',f:P(26,28)});box('rep',...B(700,60,60,800),P(420,540),P(100,110),'Riyadh: $40,000',TEAL,{f:P(32,36)});label('rl',...B(910,30,330,770),"October's report",GREY,{f:P(26,28)});
const r0=t.row(0),oc=range(3).map(i=>'oc'+i);fit(T(1)-.4,[...t.title,...t.head,...r0,...oc,'ol','rep','rl'],{max:1.15,d:1.5});show([...t.title,...t.head],T(1)-.1,{up:0,gap:.05});show(r0,T(1)+.1);show(['ol',...oc],T(1)+.5);show(['rl','rep'],T(1)+.8);
const lk=(i,row,on,off)=>link('oc'+i,t.cell(row,0),{side:'down',on,off,col:BLUE,gap:4,arrow:1});oc.forEach((_,i)=>lk(i,0,T(1)+1+i*.1,T(2)-.4));
flip('t0.2',w(1,'change')+.1,'Jeddah');glow('t0.2',w(1,'change'),1.6,RED);flip('rep',w(1,'show')-.1,'Jeddah: $40,000');hot('rep',w(1,'show'),RED);
// type 2: a second row
const Y2=T(2);flip('t0.2',Y2-.2,'Riyadh');flip('rep',Y2-.2,'Riyadh: $40,000');cool('rep',Y2-.2);hide(['rep','rl'],Y2-.1);
[['from',P(150,0)],['until',P(150,0)],['now',P(110,0)]].forEach(()=>0);const ex=(r,k)=>WIDE?[bx[0]+X+[0,190,380][k],t.Y(r)]:[[0,190,380][k],bx[1]+60+[0,1][r]*0+300+r*88],ew=P(182,182),eh=P(64,80);
['from','until','current'].forEach((n,k)=>{const p=ex(0,k);label('eh'+k,p[0]+2,p[1]-22,n,GREY,{al:'left',f:P(22,25)});[['Jan 1','Nov 14','no'],['Nov 15','open','yes']].forEach((R,r)=>box(`e${r}${k}`,...ex(r,k),ew,eh,R[k],[YELLOW,YELLOW,GREEN][k],{f:P(27,28)}))});
if(!WIDE){oc.forEach((i)=>move(i,Y2-.3,.9,{y:B(0,0,0,900)[1]}));move('ol',Y2-.3,.9,{y:B(0,0,0,1006)[1]})}
fit(Y2-.2,[...t.all,'e00','e12','eh2',...oc,'ol'],{max:1.15,pad:P(30,44)});show(['eh0','eh1','eh2','e00'],Y2+.1,{up:0});show('e01',w(2,'end')-.1);show('e02',w(2,'end')+.2);glow('e01',w(2,'end'),1.4);show(t.row(1),w(2,'add')+.2);show(['e10','e11','e12'],w(2,'next')-.1);glow('t1.2',w(2,'city'),1.2,PURPLE);glow('t1.0',w(2,'new',2)-.1,1.6);glow([...r0,...t.row(1)],w(2,'two')-.1,1.6,GREEN);
// october points to the first version, november to the second
const Y3=T(3);['nv0','nv1'].forEach((n,i)=>box(n,...B(620+i*180,380,i*222,1090),P(168,212),P(64,80),['$15','$22'][i],PURPLE));label('nl',...B(620,474,0,1196),"November's orders",GREY,{al:'left',f:P(26,28)});fit(Y3-.3,[...t.all,'e00','e12','eh2',...oc,'ol','nv0','nv1','nl'],{max:1.1,pad:P(44,44)});glow(oc,w(3,'octobers'),1.4);link('oc0','t0.0',{side:'left',bend:P(50,40),on:T(2)+.6,off:T(4)-.4,col:TEAL,gap:4,arrow:1});glow(['t0.0','t0.2'],w(3,'first'),1.8,TEAL);show(['nl','nv0','nv1'],w(3,'novembers')-.2);link('nv1','e12',{side:'wrap',bend:P(260,60),on:w(3,'second')-.5,off:T(4)-.4,col:PURPLE,gap:4,arrow:1});glow(['t1.0','t1.2'],w(3,'second'),1.8,PURPLE);
// today, or october 10
const Y4=T(4),r1=[...t.row(1),'e10','e11','e12'],R0=[...r0,'e00','e01','e02'];hide(['nl','nv0','nv1','ol',...oc],Y4-.2);box('dq',...B(300,260,85,800),P(520,500),P(76,96),'today?',YELLOW,{f:P(32,36)});fit(Y4-.2,[...t.all,'e00','e12','eh2','dq'],{max:1.2});show('dq',w(4,'today')-.2);dim(R0,w(4,'row')-.2,.2);hot('e12',w(4,'current')-.1);cool('e12',w(4,'october')-.5);undim(R0,w(4,'october')-.6);flip('dq',w(4,'october')-.2,'October 10?');dim(r1,w(4,'row',1)-.2,.2);glow(['e00','e01'],w(4,'start')-.2,2,GREEN);undim(r1,T(5)-.4);
// type 3
const D=(x,y,px,py)=>spot(2,x,y,px,py),d=D(0,0,0,0);[['name','Burger Hut',ORANGE],['city','Jeddah',PURPLE],['city before','Riyadh',TEAL]].forEach(([h,v,co],i)=>{const p=D(i*300,60,120,i*170);label('dh'+i,p[0]+2,p[1]-22,h,GREY,{al:'left',f:P(24,27)});box('dv'+i,...p,P(288,420),P(80,90),v,co,{f:P(30,32)})});
fit(T(5)-.3,['dh0','dv0','dh2','dv2'],{max:1.15,d:1.6});show(['dh0','dv0','dh1','dv1'],T(5)+.1);show(['dh2','dv2'],w(5,'column')-.2);glow('dv2',w(5,'before')-.1,1.4);flip('dv1',w(5,'moves')-.1,'Dammam');flip('dv2',w(5,'moves')+.3,'Jeddah');hot('dv2',w(5,'gone')-.2,RED);
// the nightly job
const E=(x,y,px,py)=>spot(3,x,y,px,py);label('n0',...E(140,0,155,0),'new data',YELLOW);label('n2',...E(600,0,505,0),'current rows',TEAL);[['Pizza Way, Riyadh','Pizza Way, Riyadh','same','leave it',GREEN],['Burger Hut, Jeddah','Burger Hut, Riyadh','different','close + add',ORANGE]].forEach(([a,b,m,act,co],i)=>{const y=i*P(200,330)+40;const sp=x=>P(x,x.replace(', ','\n'));box('na'+i,...E(-80,y,0,y),P(400,310),P(80,110),sp(a),YELLOW,{f:P(27,28)});box('nb'+i,...E(420,y,350,y),P(400,310),P(80,110),sp(b),TEAL,{f:P(27,28)});box('nc'+i,...E(920,y,120,y+130),P(280,420),P(80,84),act,co,{f:P(29,31)});show(['na'+i,'nb'+i],T(6)+.4+i*.3);const k=w(6,i?'different':'same');hot(['na'+i,'nb'+i],k-.2,co);show('nc'+i,w(6,i?'close':'leave')-.1);link('nb'+i,'nc'+i,{side:P('auto','down'),on:w(6,i?'close':'leave')-.4,arrow:1,gap:6,col:co})});show(['n0','n2'],T(6)+.2,{up:0});fit(T(6)-.3,['na0','nc1','n0','nb1'],{max:1.1,d:1.6});
// not for everything
const c=s.cases('z',...spot(4,0,0,0,0),[[w(7,'things')-.2,"courier's location",'no: too many versions',RED,w(7,'drown')-.3],[w(7,'keep')-.2,"restaurant's city",'yes: keep history',GREEN,w(7,'history')-.1]],{f:P(28,26),b:P(430,340)});fit(T(7)-.3,c,{d:1.6,max:1.15});
      } };
    }
  },

  // Fact tables: the same wallet and the same order, kept as events, as a nightly picture, or as one row that fills in.
  'fact-types': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0]],
    notes: [
      [0, 'The finest level', ['Most facts are transaction facts. Every number in them can be added up across anything.']],
      [1, 'Quiet days count', ['A periodic snapshot has a row for every wallet every day, even when nothing happened. That makes a balance on any date one simple lookup.']],
      [2, 'The name for it', ['A balance is semi-additive. Over time, take the last value or the average.']],
      [3, 'This one is updated', ['An accumulating snapshot is the only common fact whose rows change after they are written. It has one date column for each milestone.']],
      [4, 'What you can find', ['Match it with orders to see who saw the banner and never ordered.']],
      [5, 'Counting at scale', ['Keep the customer ids and count them again, or store a sketch such as HyperLogLog, which gives a close estimate and can be merged across days.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(1, 0) + 9, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,copy,link,fit,icon,box,label,frame,glow,table}=s, T=i=>q(i,0);
titles(s,[['What happened:','one row each',TEAL],['A picture','every midnight',BLUE],["Don't add up",'the days',RED],['One order,','start to end',ORANGE],['Rows without','a number',PURPLE],['The same','people twice',RED],['Which one','do you need?',GREEN]]);
// Omar's wallet and its events
const A=(x,y,px,py)=>spot(0,x,y,px,py),H=P(60,78);icon('wa','card',...A(0,170,310,-200),'Omar',YELLOW,{w:P(130,130)});const t=table('t',{x:A(230,0,30,0)[0],y:A(0,60,0,60)[1],title:'wallet events',cols:[['when',P(200,210),YELLOW],['what',P(200,190),ORANGE],['amount',P(150,150),GREEN]],rows:[['Mon 09:10','add','+$50'],['Mon 12:30','lunch','-$12'],['Mon 19:02','dinner','-$18'],['Tue 08:00','refund','+$5'],['Tue 20:15','dinner','-$5']],h:H,f:P(27,28),hf:P(22,25)});
fit(0,['wa',...t.all],{max:1.15});show('wa',.2);show([...t.title,...t.head],.6,{up:0});show(t.row(0),w(0,'adds')-.2);show(t.row(1),w(0,'spends')-.2);show(t.row(2),w(0,'save')-.2);show(t.row(3),w(0,'happened')-.3);show(t.row(4),w(0,'grows')-.4);link('wa','t0.0',{side:P('auto','down'),on:w(0,'adds')-.5,col:TEAL,gap:10,arrow:1,off:T(1)-.4,pb:P(0,96)});
// a picture at midnight: one row per wallet, per day
const bt=table('b',{x:A(960,0,60,0)[0],y:A(0,60,0,640)[1],title:'midnight balance',cols:[['day',P(130,170),YELLOW],['Omar',P(130,180),TEAL],['Sara',P(130,180),BLUE]],rows:[['Mon','$20','$35'],['Tue','$20','$35'],['Wed','$20','$40']],h:H,f:P(28,29),hf:P(23,26)});
hide('wa',T(1)-.3);icon('mo','clock',...A(1320,-6,560,574),'',YELLOW,{w:60});fit(T(1)-.3,[...t.all,...bt.all],{max:1.1});glow(t.cells,w(1,'add')-.1,1.6,RED);show([...bt.title,...bt.head,'mo'],w(1,'picture')-.3,{up:0});range(3).forEach(r=>show(bt.row(r),w(1,'one')-.1+r*.5));
// adding days is nonsense, adding wallets is fine
const z=T(2);hide([...t.all,'mo'],z-.3);box('sum',...A(960+138,60+3*68+30,238,910),P(130,180),P(72,84),'$60?',RED,{f:P(32,34)});box('ok',...A(960+440,60,60,1030),P(330,536),H,'$20 + $35 = $55',GREEN,{f:P(28,31)});fit(z-.2,[...bt.all,'sum','ok'],{max:1.3});['monday','tuesday','wednesday'].forEach((d,i)=>hot(`b${i}.1`,w(2,d)-.1,YELLOW));show('sum',w(2,'sixty')-.6);hot('sum',w(2,'sixty'),RED);cool(range(3).map(i=>`b${i}.1`),w(2,'add')-.3);dim('sum',w(2,'add')-.2,.3);glow(['b0.1','b0.2'],w(2,'wallets')-.2,1.6,GREEN);show('ok',w(2,'wallets'));undim('sum',w(2,'days')-.6);glow(range(3).map(i=>`b${i}.1`),w(2,'days')-.2,1.4,RED);
// one order that fills in
const D=(x,y,px,py)=>spot(1,x,y,px,py),st=[['placed','19:02',YELLOW],['picked up','19:21',ORANGE],['delivered','19:33',GREEN]];box('id',...D(0,100,180,-150),P(190,300),P(84,90),'order 101',TEAL);icon('go','person',...D(330,0,90,40),'',ORANGE,{w:P(80,90)});st.forEach(([n,v,co],i)=>{const p=D(230+i*330,100,220,0+i*230);label('sh'+i,p[0]+P(120,150),p[1]-24,n,co,{f:P(27,29)});box('sv'+i,...p,P(240,300),P(84,90),'',co,{f:P(32,34)});flip('sv'+i,w(3,n.split(' ')[0]),v)});
hide([...bt.all,'sum','ok'],T(3)-.3);fit(T(3)-.3,['id','sv0','sv1','sv2','sh0','go'],{d:1.6,max:1.1,pad:P(20,20)});show(['id','sh0','sv0','sh1','sv1','sh2','sv2'],w(3,'keep')-.2,{gap:.06});show('go',w(3,'fill')-.4);st.forEach(([n],i)=>{const k=w(3,n.split(' ')[0]);if(i)move('go',k-.7,.8,to(1,350+i*330,0,90,45+i*230));glow('sv'+i,k,1.1)});
[['19 min',0],['12 min',1]].forEach(([m,i])=>{label('df'+i,...D(515+i*330,230,370,160+i*230),m,TEAL,{f:P(32,34)});show('df'+i,w(3,'time')+i*.5,{up:0});glow(['sv'+i,'sv'+(i+1)],w(3,'time')+i*.5,.9,TEAL)});
// who saw the banner: rows without a number
const E=(x,y,px,py)=>spot(2,x,y,px,py);icon('bn','photo',...E(0,150,330,-190),'banner',PURPLE,{w:P(150,150)});const f=table('f',{x:E(260,0,60,0)[0],y:E(0,40,0,60)[1],cols:[['who',P(200,190),TEAL],['banner',P(220,200),PURPLE],['when',P(160,160),YELLOW]],rows:[['Omar','promo 50','18:00'],['Sara','promo 50','18:04'],['Lina','promo 50','18:09']],h:P(70,84),f:P(28,29),hf:P(23,26)});box('ct',...E(960,100,200,420),P(230,300),P(100,110),'3 rows',GREEN,{f:P(36,38)});fit(T(4)-.3,['bn',...f.all,'ct'],{d:1.6,max:1.15});show('bn',T(4)+.1);f.show(w(4,'row')-.4,.25);glow(f.col(0),w(4,'who',1),.8);glow(f.col(1),w(4,'which'),.8);glow(f.col(2),w(4,'when'),.8);glow(f.cells,w(4,'counting')-.2,1.6,GREEN);show('ct',w(4,'counting')+.2,{up:0});
// 100 + 100 is not 200 people
const G=(x,y,px,py)=>spot(3,x,y,px,py);box('m1',...G(0,0,0,0),P(560,430),P(110,130),'Monday: 100',BLUE,{f:32,z:1});box('m2',...G(300,190,110,230),P(560,430),P(110,130),'Tuesday: 100',ORANGE,{f:32,z:1});label('eq',...G(430,400,270,480),'200 people?',RED,{f:P(38,40)});fit(T(5)-.3,['m1','m2','eq'],{d:1.6,max:1.1,pad:P(10,20)});show('m1',w(5,'monday')-.3);show('m2',w(5,'tuesday')-.3);show('eq',w(5,'two')-.2,{up:0});move('m2',w(5,'came')-.5,1.2,{...to(3,300,120,110,150)});box('ov',...G(300,0,110,150),P(260,320),P(100,110),'same people',GREEN,{f:P(27,30),a:0});s.I.ov.y=s.I.ov.from.y=s.I.ov.end.y=G(0,250,0,310)[1];show('ov',w(5,'came')+.3,{up:0});flip('eq',w(5,'count')-.2,'count them again');glow('eq',w(5,'count'),2,GREEN);
const c=s.cases('z',...spot(4,0,0,0,0),[[w(6,'happened')-.5,'what happened?','every event',TEAL],[w(6,'much')-.4,'how much is there?','a picture',BLUE],[w(6,'long')-.4,'how long does it take?','start to end',ORANGE]],{f:P(28,21)});fit(T(6)-.3,c,{d:1.6,max:1.15});
      } };
    }
  },

  // Data Vault: Sara's number stays in the middle, and everything that can change hangs next to it.
  'data-vault': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0]],
    notes: [
      [1, 'What is in a hub', ['The business key, a hash of it, the time it was first seen and the system it came from. Nothing descriptive.']],
      [2, 'One satellite per system', ['Usually each source system gets its own satellite, so two systems can disagree and you can still see who said what.']],
      [3, 'Many to many from day one', ['If two people later share one account, the link already allows it.']],
      [4, 'Same key, same person', ['This works because both systems know the customer number. When they do not, you need a matching step first.']],
      [5, 'Where it sits', ['The vault is the integration layer. The stars people read are built from it and can be rebuilt at any time.']],
      [6, 'Who uses it', ['Banks, insurers and telecoms: many sources, long histories and auditors who ask where a value came from.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 7, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['The same Sara,','everywhere',YELLOW],['The hub:','what never changes',TEAL],['A satellite:','what can change',ORANGE],['A link:','what belongs together',PURPLE],['A new system','shows up',BLUE],['The price','is joins',RED],['Is it','worth it?',GREEN]]);
// three systems know Sara, one table gets rebuilt
const A=(x,y,px,py)=>spot(0,x,y,px,py),S=[['app','phone',BLUE],['call center','bell',ORANGE],['card system','card',PURPLE],['new system','server',RED]];S.forEach(([n,ic,co],i)=>icon('s'+i,ic,...A(i*250,30,90+(i%2)*430,30+Math.floor(i/2)*210),n,co));box('ct',...A(225,330,130,470),P(300,350),P(96,110),'customer table',TEAL);
fit(0,['s0','s3','ct','s1','s2'],{max:1.15,pad:20});show('ct',.4);['app','call','card'].forEach((n,i)=>{show('s'+i,w(0,n)-.2);link('s'+i,'ct',{side:'down',on:w(0,n)+.1,col:S[i][2],arrow:1,gap:8,off:T(1)-.4})});show('s3',w(0,'adds')-.2);link('s3','ct',{side:'down',on:w(0,'adds')+.3,col:RED,arrow:1,gap:8,off:T(1)-.4});flip('ct',w(0,'rebuild')-.1,'rebuild again');glow('ct',w(0,'rebuild'),2,RED);
// the hub
const B=(x,y,px,py)=>spot(1,x,y,px,py);icon('sa','person',...B(125,-150,110,-300),'Sara',YELLOW,{w:P(100,110)});box('hub',...B(0,60,0,-60),P(250,250),P(100,110),'customer 77',TEAL,{f:P(30,29)});label('hl',...B(125,186,125,76),'hub',TEAL,{f:P(28,30)});
[['Riyadh',ORANGE],['0501 234',ORANGE]].forEach(([v,co],i)=>box('v'+i,...B(-300+i*640,-190,(i?330:330),-330+i*110),P(210,250),P(72,84),v,co));move('ct',T(1)-.3,.5,{a:0});fit(T(1)-.3,['sa','hub','hl','v0','v1'],{d:1.6,max:1.25});show('sa',T(1)+.1);show('v0',w(1,'city')-.3);glow('v0',w(1,'city'),.8,RED);dim('v0',w(1,'city')+.6,.15);show('v1',w(1,'phone')-.3);glow('v1',w(1,'phone'),.8,RED);dim('v1',w(1,'phone')+.6,.15);show('hub',w(1,'only')-.1);hot('hub',w(1,'number'));cool('hub',w(1,'thats'));show('hl',w(1,'hub')-.1,{up:0});
// a satellite with history
const h=P(64,80),sat=(id,x,y,px,py,co,name,R)=>{const p=B(x,y,px,py),cw=[P(120,140),P(150,170),P(130,150)];frame(id,p[0],p[1],P(456,508),R.length*(h+8)+P(62,70),name,co);R.forEach((r,i)=>{let X=p[0]+P(20,16);r.forEach((v,k)=>{box(`${id}${i}${k}`,X,p[1]+P(52,58)+i*(h+8),cw[k],h,v,k==2?YELLOW:co,{f:P(26,27)});X+=cw[k]+8})});return R.map((_,i)=>range(3).map(k=>`${id}${i}${k}`))};
const a=sat('sx',420,-40,170,170,ORANGE,'satellite: app',[['Sara','Riyadh','Jan 3'],['Sara','Jeddah','Jun 9']]);hide(['v0','v1','sa'],T(2)-.3);fit(T(2)-.3,['hub','hl','sx'],{max:1.2});show('sx',w(2,'hangs')-.2,{up:0});link('hub','sx',{side:P('auto','down'),on:w(2,'hangs')-.4,col:ORANGE,gap:4,pa:P(0,50)});[0,1,2].forEach(k=>show(a[0][k],w(2,['name','city','time'][k])-.2));show(a[1],w(2,'add')-.1);glow(a[1],w(2,'add')+.2,1.6,GREEN);glow([...a[0],...a[1]],w(2,'history')-.1,1.6);
// a second hub and the link between
box('lk',...B(0,300,0,500),P(250,250),P(84,96),'opened',PURPLE);label('ll',...B(-60,342,-0+125,626),'link',PURPLE,{f:P(28,30),al:P('right','center')});if(WIDE)s.I.ll.x=s.I.ll.from.x=s.I.ll.end.x=B(-24,0,0,0)[0];box('hb',...B(0,520,390,500),P(250,280),P(100,96),'account 9',TEAL,{f:P(30,29)});label('h2',...B(-24,570,530,626),'hub',TEAL,{f:P(28,30),al:P('right','center')});
fit(T(3)-.3,['hub','sx','lk','hb','ll','h2'],{max:1.15});show(['hb','h2'],w(3,'account',1)-.2);show(['lk','ll'],w(3,'link')-.2,{up:0});link('hub','lk',{side:P('down','left'),bend:20,on:w(3,'connects')-.4,col:PURPLE,gap:4,pa:P(44,0)});link('lk','hb',{side:P('down','auto'),on:w(3,'connects')-.1,col:PURPLE,gap:4});glow(['hub','hb'],w(3,'belong')-.2,1.6,PURPLE);
// a new system: one more satellite
const b=sat('sy',420,240,170,680,BLUE,'satellite: call center',[['Sara A.','Jeddah','Jul 1']]);hide('ll',T(4)-.3);fit(T(4)-.3,['hub','sx','lk','hb','sy'],{max:1.15});if(!WIDE)hide(['lk','hb','h2'],T(4)-.3);show('sy',w(4,'hang')-.1,{up:0});show(b[0],w(4,'hang')+.2);link('hub','sy',{side:P('auto','left'),bend:40,on:w(4,'satellite')-.5,col:BLUE,gap:4});glow(['sy',...b[0]],w(4,'satellite'),1.3);if(WIDE)glow(['hub','sx','lk','hb'],w(4,'nothing')-.1,2,GREEN);else glow(['hub','sx'],w(4,'nothing')-.1,2,GREEN);
// people read a star on top
const D=(x,y,px,py)=>spot(2,x,y,px,py);frame('va',...D(0,330,0,560),P(900,660),P(170,240),'the vault',TEAL);['hub','link','satellite','hub','satellite'].forEach((n,i)=>box('vb'+i,...D(24+i*172,404,20+(i%3)*208,620+Math.floor(i/3)*84),P(164,200),P(66,74),n,[TEAL,PURPLE,ORANGE,TEAL,ORANGE][i],{f:P(24,27)}));box('st',...D(310,60,180,300),P(280,300),P(100,110),'a star',YELLOW,{f:P(34,36)});icon('pp','person',...D(450,-80,330,130),'',GREEN,{w:P(90,100)});
fit(T(5)-.3,['va','st','pp'],{d:1.6,max:1.1,pad:10});show(['va',...range(5).map(i=>'vb'+i)],T(5)+.1,{up:0,gap:.06});show('pp',w(5,'simple')-.1);glow(range(5).map(i=>'vb'+i),w(5,'goes')-.1,2.6,RED);show('st',w(5,'star')-.2);link('va','st',{side:'down',on:w(5,'star')-.4,arrow:1,gap:6,col:YELLOW});link('st','pp',{side:'down',on:w(5,'use')-.4,arrow:1,gap:6,col:GREEN});glow('st',w(5,'use')-.1,1.6);
const c=s.cases('z',...spot(3,0,0,0,0),[[w(6,'many')-.1,P('many systems, always changing','many systems'),'a vault',TEAL],[w(6,'rules')-.1,P('show where it came from','show the source'),'a vault',TEAL],[w(6,'three')-.2,'three calm sources','a star',YELLOW,w(6,'star')-.3]],{a:P(540,320),b:P(300,280),f:P(28,26)});fit(T(6)-.3,c,{d:1.6,max:1.15});
      } };
    }
  },

  // Semantic layer: two teams, two numbers, until the meaning is written down once between the data and the tools.
  'semantic-layer': {
    marks: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]],
    notes: [
      [1, 'Better SQL does not help', ['Both queries are correct for their own definition. The definition is what is missing.']],
      [2, 'What it looks like', ['A file in Git with the measures, the ways to slice them and the filters. Examples: the dbt Semantic Layer, Cube, LookML in Looker.']],
      [5, 'Why the totals win', ['1,000 visitors on Tuesday weigh ten times more than 100 on Monday. A semantic layer stores the parts (orders and visitors) and divides at the end.']],
      [6, 'One big table', ['It is quick to read and simple to use. Treat it as an output built from the star, so it can always be rebuilt.']]
    ],
    draw({ GREY, RED, GREEN, BLUE, ORANGE, TEAL, YELLOW, PURPLE, P, q, w, range, titles, spot, to, WIDE }) {
      return { poster: q(3, 0) + 6, build(s) {
const {add,show,hide,move,hot,cool,dim,undim,flip,link,fit,icon,box,label,frame,glow}=s, T=i=>q(i,0);
titles(s,[['One question,','two answers',YELLOW],['Nobody made','a mistake',ORANGE],['Write it down','once',TEAL],['Every tool','asks',BLUE],['Change it in','one place',GREEN],['The average','trap',RED],['One','wide table',PURPLE],['Facts,','and meaning',TEAL]]);
// the data, the two teams and their numbers
const A=(x,y,px,py)=>spot(0,x,y,px,py);icon('db','db',...A(0,190,330,560),'data',TEAL,{w:P(120,120)});const M=[['marketing','person','210,000',ORANGE],['finance','chart','170,000',BLUE]];
M.forEach(([n,ic,v,co],i)=>{icon('m'+i,ic,...A(720,50+i*280,130+i*400,-60),n,co);box('n'+i,...A(840,0+i*280,20+i*400,90),P(230,230),P(96,100),v,co,{f:P(34,36)});box('d'+i,...A(230,10+i*280,20+i*400-10,290),P(300,250),P(84,90),['opened the app','paid'][i],co,{f:P(28,27)});});
fit(0,['db','m0','m1','n0','n1','d0','d1'],{max:1.15,pad:10});show('db',.3);range(2).forEach(i=>{const k=w(0,M[i][0]);show('m'+i,k-.2);show('n'+i,k+.7)});glow(['n0','n1'],w(0,'different')-.1,1.8,RED);
range(2).forEach(i=>{const k=w(1,M[i][0]);show('d'+i,k+.2);link('db','d'+i,{side:P('auto','down'),on:k,col:M[i][3],gap:8,off:T(2)-.3});link('d'+i,'m'+i,{side:P('auto','down'),on:k+.5,col:M[i][3],gap:10,arrow:1,off:T(2)-.3,pb:P(0,0)});glow('d'+i,k+.4,1.3)});
// one definition in the middle
const def=A(200,100,60,250);frame('se',...def,P(360,540),P(180,200),'semantic layer',GREEN);label('s1',def[0]+P(180,270),def[1]+P(80,90),'active =',GREY,{f:P(27,30)});label('s2',def[0]+P(180,270),def[1]+P(126,142),'paid, last 30 days',GREEN,{f:P(28,32)});move(['d0','d1'],w(2,'write')-.2,1,(i)=>({x:def[0]+P(30,150),y:def[1]+P(50,60)}));hide(['d0','d1'],w(2,'write')+.6);show('se',w(2,'one')-.1,{up:0});show('s1',w(2,'active')-.2,{up:0});show('s2',w(2,'paid')-.2,{up:0});dim(['n0','n1'],T(2),.25);link('db','se',{side:P('auto','down'),on:w(2,'lives')-.2,col:TEAL,gap:8});range(2).forEach(i=>link('se','m'+i,{side:P('auto','down'),on:w(2,'tools')-.4+i*.1,col:GREEN,gap:10,arrow:1,off:T(3)-.4}));glow('se',w(2,'semantic')-.1,1.4);
// every tool asks
const T3=[['dashboard','chart',BLUE],['spreadsheet','list',ORANGE],['chatbot','chat',PURPLE]];T3.forEach(([n,ic,co],i)=>{const p=A(720,-20+i*200,120+i*210,-80);icon('u'+i,ic,...p,n,co);box('r'+i,...A(840,-62+i*200,25+i*210,60),P(230,190),P(84,84),'170,000',GREEN,{f:P(32,34)});});
hide(['m0','m1','n0','n1'],T(3)-.4);fit(T(3)-.3,['db','se','u0','u2','r0','r2'],{max:1.15});T3.forEach(([n],i)=>{show('u'+i,w(3,n)-.2);link('se','u'+i,{side:P('auto','down'),on:w(3,n),col:GREEN,gap:10,off:T(5)-.6,pb:P(0,0),dots:[[w(3,'ask')-.1+i*.1,YELLOW,1],[w(3,'get')-.3+i*.1,GREEN]]});show('r'+i,w(3,'same')-.4+i*.12,{up:0})});
// a new rule in one place
flip('s2',w(4,'line')-.2,'paid, not cancelled');glow('se',w(4,'change')-.1,1.6,YELLOW);icon('rv','tick',def[0]+P(330,510),def[1]+P(20,20),'',GREEN,{w:P(60,64)});show('rv',w(4,'reviews')-.2,{up:0});range(3).forEach(i=>{flip('r'+i,w(4,'every')-.1+i*.15,'165,000');glow('r'+i,w(4,'every')+i*.15,1.5)});
// the average trap
const B=(x,y,px,py)=>spot(1,x,y,px,py),R=[['Mon','40 of 100','40%',YELLOW],['Tue','300 of 1,000','30%',ORANGE]];R.forEach(([d,v,pc,co],i)=>{box('q'+i+'a',...B(0,i*110,0,i*120),P(130,120),P(90,96),d,co);box('q'+i+'b',...B(142,i*110,132,i*120),P(330,320),P(90,96),v,co,{f:P(30,31)});box('q'+i+'c',...B(484,i*110,464,i*120),P(160,160),P(90,96),pc,co,{f:P(34,36)})});
box('av',...B(760,50,0,330),P(330,300),P(100,110),'average: 35%',RED,{f:P(32,32)});box('re',...B(0,270,0,490),P(644,624),P(100,110),'340 of 1,100 = 31%',GREEN,{f:P(36,38)});fit(T(5)-.3,['q0a','q1c','av','re'],{d:1.6,max:1.1});range(2).forEach(i=>{const k=w(5,['monday','tuesday'][i]);show(['q'+i+'a','q'+i+'b'],k-.2);show('q'+i+'c',w(5,['forty','thirty'][i],[1,0][i])-.2)});show('av',w(5,'average')-.1);dim('av',w(5,'really')-.1,.3);show('re',w(5,'really')+.1);hot('re',w(5,'one')-.2);
// one wide table
const C=(x,y,px,py)=>spot(2,x,y,px,py),cn=[['order',TEAL],['date',YELLOW],['shop',BLUE],['city',PURPLE],['who',ORANGE]];cn.forEach(([n,co],i)=>{box('p'+i,...C([420,0,840,0,840][i],[90,0,0,200,200][i],[220,0,440,0,440][i],[130,0,0,260,260][i]),P(200,200),P(80,90),n,co);if(i)link('p0','p'+i,{on:T(6)+.5,d:.6,gap:4,col:cn[i][1],off:w(6,'join')-.2});});
fit(T(6)-.3,range(5).map(i=>'p'+i),{d:1.6,max:1.1,pad:P(20,20)});show(range(5).map(i=>'p'+i),T(6)+.1);range(5).forEach(i=>move('p'+i,w(6,'join')-.1+i*.06,1.2,WIDE?to(2,20+i*204,90,0,0):to(2,0,0,170,-60+i*98)));if(!WIDE)range(5).forEach(i=>move('p'+i,w(6,'join')+.9,.4,{w:300}));glow(range(5).map(i=>'p'+i),w(6,'wide')-.1,1.4,PURPLE);frame('wf',...C(0,60,150,-90),P(1056,340),P(140,520),'',GREEN);show('wf',w(6,'same')-.3,{up:0});
const c=s.cases('z',...spot(3,0,0,0,0),[[w(7,'star')-.2,'the star','the facts',TEAL,w(7,'facts')-.2],[w(7,'semantic')-.2,'the semantic layer','the meaning',GREEN,w(7,'meaning')-.2]]);fit(T(7)-.3,c,{d:1.6,max:1.15});glow(c,w(7,'meeting'),2);
      } };
    }
  }
});
