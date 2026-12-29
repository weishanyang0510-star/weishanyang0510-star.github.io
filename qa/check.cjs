'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const F=require('../reference/dynamics'),S=require('../reference/sky'),P=require('./paths.json');
const eq=assert.deepEqual;
const near=(a,b,e=1e-9)=>assert(Math.abs(a-b)<=e,a+' vs '+b);
let count=0;
function check(title,fn){fn();console.log('PASS '+String(++count).padStart(2,'0')+' '+title)}
const solution=i=>F.run(i,...P[i]);
function at(i,t,cfg=P[i]){
 const s=F.fresh(i,...cfg);s.mode='play';
 while(s.t<t&&s.mode==='play')F.tick(s);
 return s
}
check('Independent scenery viewer and identical assets',()=>{
 const read=(d,k)=>fs.readFileSync(path.join(__dirname,'..',d,k));
 for(let k of ['lib/THREE-LICENSE.txt','lib/three.min.js','sky.js','river.js','style.css'])eq(read('starter',k),read('reference',k));
 assert(!/dynamics\.js|pilot\.js|paths\.json|\.\.\//.test(read('starter','index.html')));
 eq(S.levels.map(m=>[m.gates.length,m.pads.length]),[[1,0],[2,0],[2,1],[3,1],[3,2]])
});
check('Bounds and immutable rest',()=>{
 for(const args of [[-1,45,0,0],[5,60,1,0],[1,29,0,0],[2,111,0,0],[0,60,2,0],[0,60,0,131],[0,60,0,7],[0,60.1,0,5]])assert.throws(()=>F.fresh(...args),RangeError);
 const a=F.fresh(0,30,0,130);F.tick(a);eq(a.t,0)
});
check('Fixed radius, tangent and energy drift over all five swings',()=>{
 let worst=0;
 for(let i=0;i<5;i++){
   const s=F.fresh(i,110),l=S.levels[i].length,g=S.gravity,h=s.y;s.mode='play';
   for(let j=0;j<110;j++){
     F.tick(s);let x=s.x-S.anchor[0],y=s.y-S.anchor[1];
     near(Math.hypot(x,y),l);near(x*s.vx+y*s.vy,0);
     worst=Math.max(worst,Math.abs(.5*(s.vx**2+s.vy**2)+g*(s.y-h)))
   }
 }
 assert(worst<.36);console.log('Peak energy drift',worst.toFixed(6),'J/kg')
});
check('Release retains tangent velocity',()=>{
 const a=at(0,77),b=at(0,78);
 eq(a.events,[[77,'release']]);near(a.x,6.3555,.0001);near(a.y,5.1979,.0001);
 near(a.vx,6.1227,.0001);near(a.vy,1.785,.0001);
 near(b.vx,a.vx*(1-.022/60));near(b.vy,a.vy-(9.8+.022*a.vy)/60);
 near(b.x,a.x+b.vx/60);near(b.y,a.y+b.vy/60)
});
check('Wind is local, has sign and leaves vertical motion unchanged',()=>{
 const sample=(t,w)=>at(1,t,[78,w,35]);
 const a=sample(90,1),b=sample(90,-1);near(a.x,b.x);
 const c=sample(110,1),d=sample(110,0),e=sample(110,-1);
 assert(c.x>d.x&&d.x>e.x);near(c.y,e.y);near(c.vy,d.vy)
});
check('Canopy timing and linear drag',()=>{
 const a=at(1,112),b=at(1,113);eq([a.canopy,b.canopy],[false,true]);
 near(b.vx,a.vx+(4.6-.82*a.vx)/60);near(b.vy,a.vy-(9.8+1.63*a.vy)/60);
 eq(solution(0).canopy,false)
});
check('Ring intersection and miss classification',()=>{
 near(F.pathY(9.5,9.4,5,9.6,4),4.5);
 eq(at(0,112).gate,0);eq(at(0,113).gate,1);
 const low=F.run(0,70,0,0),high=F.run(3,78,0,80);
 eq([low.t,low.reason],[111,'低于环底']);eq([high.t,high.gate,high.reason],[153,2,'越过环顶']);
 eq(F.run(0,30,0,0).reason,'漏过灯环')
});
check('One-time drum contact and unspent substep',()=>{
 for(const [i,t,pad] of [[2,128,0],[4,116,0],[4,168,1]]){
  const a=at(i,t-1),b=at(i,t),[l,r,h,k]=F.levels[i].pads[pad];
  const v=a.vy-(9.8+(a.canopy?1.63:.022)*a.vy)/60,frac=(a.y-h)*60/-v,where=a.x+(b.x-a.x)*frac;
  assert(frac>=0&&frac<=1&&where>=l&&where<=r);
  near(b.vy,-k*v);near(b.y,h+(1-frac)*b.vy/60);
  eq([a.bounce,b.bounce,at(i,t+1).bounce],[pad,pad+1,pad+1])
 }
});
check('Moving ferry sampled on arrival',()=>{
 eq(F.boatAt(F.levels[0],193),[13,1.1]);
 const a=solution(1);near(a.error,Math.abs(a.x-(15+1.3*Math.sin(.028*a.t))));
 near(a.error,.1394,.0001);near(a.y,1.1)
});
check('A centred arrival can be too fast',()=>{
 const s=F.run(1,78,1,0);eq([s.reason,s.t,s.gate],['着船过重',136,2]);
 near(s.error,.3339,.0001);near(s.vy,-8.1612,.0001);
 eq(F.run(2,76,-1,0).reason,'着船过重')
});
check('Missing the second drum and leaving the course',()=>{
 const a=F.run(4,72,-1,25);eq([a.reason,a.t,a.bounce],['漏击弹鼓',193,1]);
 eq(F.run(2,77,0,90).reason,'飞出航区')
});
check('One, two and three star grades',()=>{
 eq([F.run(1,78,0,35).stars,F.run(0,82,0,0).stars,F.run(4,72,0,30).stars,solution(4).stars],[1,2,2,3])
});
check('Five golden landings',()=>{
 for(let i=0;i<5;i++){
  const s=solution(i),m=F.levels[i];
  eq([s.mode,s.t,s.gate,s.bounce,s.stars],['win',[144,143,234,223,233][i],m.gates.length,m.pads.length,3]);
  near(s.error,[.052,.1394,.0707,.1636,.0524][i],.0001);
  console.log(m.name,s.t,s.error.toFixed(4),s.vy.toFixed(4),s.stars)
 }
});
check('Two-drum chronological trace',()=>{
 eq(solution(4).events,[[72,'release'],[97,'brake'],[100,'ring'],[116,'drum'],[136,'ring'],[168,'drum'],[191,'ring'],[233,'win']])
});
check('One tick changes outcome on the fifth course',()=>{
 const a=F.run(4,74,0,25),b=F.run(4,75,0,25);
 eq([a.t,a.stars,a.bounce],[241,3,2]);eq([b.t,b.stars,b.bounce,b.reason],[137,0,0,'低于环底'])
});
check('Freeze after both terminal conditions',()=>{
 for(const s of [solution(2),F.run(0,70,0,0)]){const before=structuredClone(s);F.tick(s);eq(s,before)}
});
check('Exhaustive discrete simulation against replay',()=>{
 let grand=[0,0,0,0],v=[];
 for(let i=0;i<5;i++){
  const hist=[0,0,0,0],wind=[0,0,0];
  for(let c=30;c<=110;c++)for(let w=-1;w<=1;w++)for(let b=0;b<=130;b+=5){
    const s=F.run(i,c,w,b),r=at(i,360,[c,w,b]);
    eq(s,r);assert(s.t<=360&&Number.isFinite(s.x+s.y+s.vx+s.vy));
    hist[s.stars]++;grand[s.stars]++;if(s.stars===3)wind[w+1]++
  }
  eq(hist,[[6079,197,178,107],[6456,51,32,22],[6480,22,28,31],[6508,15,22,16],[6544,7,5,5]][i]);
  v.push(wind);console.log(i+1,'fail / 1 / 2 / 3 stars',hist.join(' / '))
 }
 eq(grand.reduce((a,b)=>a+b,0),32805);console.log('Total',grand.join(' / '));
 eq(v,[[0,77,30],[0,10,12],[29,2,0],[16,0,0],[0,5,0]])
});
check('Every last-course gold option',()=>{
 const gold=[];
 for(let t=30;t<=110;t++)for(let b=0;b<=130;b+=5)if(F.run(4,t,0,b).stars===3)gold.push([t,b]);
 eq(gold,[[70,25],[71,25],[72,25],[73,25],[74,25]])
});
console.log('PASS total '+count)
