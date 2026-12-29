(function(g){
 const {pads,towers,fleet,tides,len,position,list}=typeof module!=='undefined'?require('./port.js'):g.Port
 const fresh=()=>({state:'plan',hp:10,cash:170,paid:0,refund:0,income:0,gate:0,w:0,t:0,clock:0,slot:pads.map(()=>null),next:0,enemies:[],queue:[],last:[],fx:[],kills:0,leaks:0,id:0,braked:0,gateHits:0,stats:[0,0,0]})
 function act(s,op,i,k){
  if(op==='pause'&&['live','pause'].includes(s.state)){s.state=s.state==='live'?'pause':'live';return true}
  if(s.state!=='plan')return false
  if(op==='start'){
   s.queue=list(s.w);s.next=0;s.t=0;s.state='live'
   for(const x of s.slot)if(x)x.cool=0
   return true
  }
  if(op==='gate'){s.gate=1-s.gate;return true}
  if(!Number.isInteger(i)||i<0||i>=pads.length)return false
  let a=s.slot[i]
  if(op==='sell'&&a){let q=Math.floor(a.cost*0.7);s.cash+=q;s.refund+=q;s.slot[i]=null;return true}
  if(op==='build'&&!a&&[0,1,2].includes(k)){
   const price=towers[k].price;if(price>s.cash)return false
   s.paid+=price;s.cash-=price;s.slot[i]={k,cost:price,lv:1,cool:0,dir:0};return true
  }
  if(op==='up'&&a&&a.lv===1){let price=Math.ceil(towers[a.k].price*.8);if(s.cash<price)return false
   s.paid+=price;s.cash-=price;a.cost+=price;a.lv++;return true}
  return false
 }
 function spawn(s,a){
  let b=fleet[a.k];return {id:++s.id,k:a.k,l:a.l,hp:b.hp,d:0,slow:0,lock:0,passed:false,pos:position(a.l,0)}
 }
 const dist=([x,y],[u,v])=>(x-u)**2+(y-v)**2
 function move(s,e){
  let speed=fleet[e.k].speed/30
  if(e.slow>0){speed*=.46;e.slow--}
  if(e.lock>0){e.lock--;speed=0}
  e.d+=speed
  if(e.d>=362&&!e.passed&&e.l===s.gate){e.passed=true;e.lock=42;s.gateHits++}
  e.pos=position(e.l,e.d)
 }
 function hurt(s,e,h,k){let v=Math.min(e.hp,h);e.hp-=v;s.stats[k]+=v
  if(!e.hp){s.kills++;s.income+=fleet[e.k].value;s.cash+=fleet[e.k].value}}
 function fire(s,x,i){
  if(x.cool>0 && --x.cool>0)return
  let k=x.k,t=towers[k],lv=x.lv-1,p=pads[i],r=t.reach+lv*16,e=null
  for(let a of s.enemies)if(a.hp>0&&dist(p,a.pos)<=r*r&&(!e||a.d>e.d||a.d===e.d&&a.id<e.id))e=a
  if(!e)return
  x.cool=t.delay;x.dir=Math.atan2(e.pos[1]-p[1],e.pos[0]-p[0])
  s.fx.push({start:p,end:e.pos,k,life:6})
  let h=t.power+(k===0?7:k===1?15:6)*lv
  if(k===1){for(let a of s.enemies)if(a.hp>0&&dist(e.pos,a.pos)<=52*52)hurt(s,a,h,1)}
  if(k===2){e.slow=48+lv*15;hurt(s,e,h,2);s.braked++}
  if(k===0)hurt(s,e,h-(e.slow?0:fleet[e.k].armor),0)
 }
 function step(s){
  if(s.state!=='live')return
  s.fx=s.fx.filter(z=>--z.life>0)
  while(s.next<s.queue.length&&s.queue[s.next].t<=s.t)s.enemies.push(spawn(s,s.queue[s.next++]))
  for(let e of s.enemies)move(s,e)
  for(let [i,x] of s.slot.entries())if(x)fire(s,x,i)
  s.enemies=s.enemies.filter(e=>{if(!e.hp)return false
   if(e.d<len)return true
   s.leaks++;s.hp=Math.max(0,s.hp-fleet[e.k].harm);return false})
  s.t++;s.clock++
  if(!s.hp)s.state='lost'
  else if(s.next===s.queue.length&&!s.enemies.length){
   s.last.push([s.w+1,s.t,s.hp,s.cash,s.kills,s.leaks]);s.fx=[]
   if(s.w===tides.length-1)s.state='won'
   else{s.w++;s.state='plan'}
  }
 }
 const api={fresh,act,spawn,move,fire,step}
 if(typeof module!=='undefined')module.exports=api;else g.Play=api
})(globalThis)
