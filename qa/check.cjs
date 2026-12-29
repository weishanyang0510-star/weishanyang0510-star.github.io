'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const P=require('../reference/port.js'),R=require('../reference/play.js'),routes=require('./routes.json')
const {act,step,spawn,move,fire,fresh}=R,{list,pads,fleet,towers,position,len}=P
let count=0
function check(tag,fn){fn();console.log('PASS',++count,tag)}
const eq=assert.deepEqual,read=(dir,f)=>fs.readFileSync(path.join(__dirname,'..',dir,f),'utf8')
function ship(s,k,d,l=0){let e=spawn(s,{k,l});e.d=d;e.pos=position(l,d);s.enemies.push(e);return e}
function direct(s,k,i=4){assert(act(s,'build',i,k));return s.slot[i]}
function near(s,k,x=0,y=0){let e=ship(s,k,300);e.pos=[pads[4][0]+x,pads[4][1]+y,0];return e}
check('matching maps, graphics, dependencies and solution-free starter',()=>{
 for(let key of ['port.js','harbour.js','shore.css','lib/three.min.js','lib/THREE-LICENSE.txt'])eq(read('starter',key),read('reference',key))
 assert(!read('starter','index.html').includes('play.js'));eq(pads.length,9);eq(P.tides.length,7)
})
check('polyline corners and merge',()=>{
 for(let j=0;j<2;j++){let p=P.lanes[j],d=0
  for(let i=0;i<p.length;i++){
   if(i)d+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])
   let [x,y]=position(j,d);assert(Math.hypot(x-p[i][0],y-p[i][1])<1e-8)}
  eq(d,len);eq(position(j,len+100).slice(0,2),[709,225])}
 eq(position(0,len-110),position(1,len-110))
})
check('seven schedules and exact delayed arrivals',()=>{
 eq(P.tides.map((_,w)=>list(w).length),[8,14,14,22,20,26,30])
 eq(list(0).slice(0,3),[{l:0,k:0,t:0},{l:1,k:0,t:8},{l:0,k:0,t:38}])
 let s=fresh();act(s,'start');for(let i=0;i<8;i++)step(s);eq(s.next,1);step(s);eq(s.next,2)
})
check('opening funds, empty plot, no overdraft and no duplicate purchase',()=>{
 let s=fresh();eq([s.hp,s.cash,s.slot.length],[10,170,9]);direct(s,1);direct(s,1,1)
 for(let [i,k] of [[1,0],[3,2],[9,0],[0,-1],[-1,0],[1.5,0]])assert(!act(s,'build',i,k))
 eq([s.cash,s.paid],[20,150]);assert(!act(s,'up',4));assert(!act(s,'sell',7))
})
check('one upgrade, per-tower floors and refunds',()=>{
 for(let k=0;k<3;k++){let s=fresh();let a=direct(s,k);assert(act(s,'up',4));eq(a.lv,2);eq(a.cost,[87,135,105][k])
 assert(!act(s,'up',4));assert(act(s,'sell',4));eq(s.refund,[60,94,73][k]);eq(s.cash,170-a.cost+s.refund);eq(s.slot[4],null)}
})
check('active orders and pause lock all planning inputs',()=>{
 let s=fresh();direct(s,1);act(s,'start');step(s)
 for(let op of ['start','gate','sell','up','build'])assert(!act(s,op,4,2))
 assert(act(s,'pause'));let old=JSON.stringify(s);step(s);assert(!act(s,'gate'));eq(JSON.stringify(s),old)
 assert(act(s,'pause'));step(s);eq(s.t,2)
})
check('one lane gate freezes for exactly 42 subsequent ticks',()=>{
 let s=fresh(),a=ship(s,0,361),b=ship(s,0,361,1);move(s,a);move(s,b)
 eq([a.lock,b.lock,s.gateHits],[42,0,1]);let d=a.d;for(let j=0;j<42;j++)move(s,a)
 eq(a.d,d);move(s,a);eq(a.d,d+1.5);eq(s.gateHits,1)
})
check('progress priority and lower serial tie-break',()=>{
 let s=fresh(),x=direct(s,0),a=near(s,0,10),b=near(s,0,40),d=near(s,0,60)
 b.d=d.d=340;s.enemies.reverse();fire(s,x,4);eq([a.hp,b.hp,d.hp],[40,32,40])
})
check('inclusive range, upgrade radius and cooldown',()=>{
 let s=fresh(),x=direct(s,0),a=near(s,0,121.001);fire(s,x,4);eq(a.hp,40)
 a.pos[0]-=.001;fire(s,x,4);eq(a.hp,32)
 for(let j=0;j<9;j++)fire(s,x,4);eq(a.hp,32);fire(s,x,4);eq(a.hp,24)
 x.cool=0;a.pos[0]=pads[4][0]+137;act(s,'up',4);fire(s,x,4);eq(a.hp,9)
})
check('armor, slow, pierce and expiry',()=>{
 let s=fresh(),h=direct(s,0),a=near(s,2);fire(s,h,4);eq(a.hp,107)
 let cold=direct(s,2,3);fire(s,cold,4);eq([a.hp,a.slow],[102,48]);h.cool=0;fire(s,h,4);eq(a.hp,94)
 for(let i=0;i<48;i++)move(s,a);eq(a.slow,0);assert(Math.abs(a.d-300-48*33/30*.46)<1e-8)
})
check('blast crosses paths, ignores armor and honors 52 inclusive',()=>{
 let s=fresh(),x=direct(s,1),a=near(s,0),b=near(s,2,52),d=near(s,2,52.001)
 b.l=1;fire(s,x,4);eq([a.hp,b.hp,d.hp],[22,91,109]);eq(s.stats[1],36)
})
check('killing hit credited only once, no overkill',()=>{
 let s=fresh(),x=direct(s,0),e=near(s,0);e.hp=1;fire(s,x,4);x.cool=0;fire(s,x,4)
 eq([s.income,s.kills,s.stats[0]],[3,1,1])
})
check('last-step rescue and terminal defeat on a simultaneous leak',()=>{
 let s=fresh(),x=direct(s,0,7);act(s,'up',7);act(s,'start');s.next=s.queue.length
 let e=ship(s,1,len-.1);e.hp=1;step(s);eq([s.hp,s.kills,s.leaks,s.state],[10,1,0,'plan'])
 s=fresh();act(s,'start');s.next=s.queue.length;s.hp=5;ship(s,3,len-.1);step(s);eq([s.state,s.hp,s.leaks],['lost',0,1])
})
function run(plan,engine=R){
 const s=engine.fresh()
 for(let row of plan){
  assert(s.state==='plan')
  for(let b of row.split(' ').filter(Boolean)){
   const c=b[0],i=Number(b[1])-1
   assert(engine.act(s,c==='g'?'gate':c==='u'?'up':'build',i,'abc'.indexOf(c)))
  }
  engine.act(s,'start');while(s.state==='live'){engine.step(s);assert(s.t<2700)}
  eq(s.cash,170+s.income+s.refund-s.paid)
 }
 return s
}
for(let k of ['north','south'])check(k+' opening clears every convoy',()=>{
 let s=run(routes[k]),north=k==='north'
 eq([s.state,s.hp,s.cash,s.income,s.paid,s.kills,s.leaks],['won',10,160,510,520,134,0])
 eq(s.last.map(x=>x[1]),north?[681,665,908,775,1351,747,1572]:[681,637,929,731,1260,794,1535])
 eq(s.last.map(x=>x[3]),[71,55,66,76,84,124,160])
 eq([s.clock,s.gateHits,s.braked,...s.stats],north?[6699,42,140,1976,7811,968]:[6567,41,135,1872,7936,947])
 const enemies=P.tides.flatMap((_,w)=>list(w));eq(enemies.reduce((v,a)=>v+fleet[a.k].hp,0),s.stats.reduce((a,b)=>a+b,0))
 eq(enemies.reduce((v,a)=>v+fleet[a.k].value,0),s.income)
 assert(!act(s,'start'));console.log(k,JSON.stringify(s.last))
})
check('empty harbour falls to wave two',()=>{
 let s=run(routes.empty);eq([s.state,s.hp,s.leaks,s.kills,s.t,s.clock],['lost',0,10,0,412,1198]);eq(s.last[0],[1,786,2,170,0,8]);assert(!act(s,'pause'))
})
check('changing only gate alters the fourth convoy',()=>{
 let s=run(routes.north.slice(0,3).concat('u5'));eq([s.t,s.hp,s.kills],[857,10,58]);eq(run(routes.north.slice(0,4)).t,775)
})
check('classic offline scripts match serverless Node runs',()=>{
 let sandbox=vm.createContext({});for(let f of ['port.js','play.js'])vm.runInContext(read('reference',f),sandbox)
 for(let plan of Object.values(routes))eq(JSON.stringify(run(plan,sandbox.Play)),JSON.stringify(run(plan)))
})
console.log('PASS total',count)
