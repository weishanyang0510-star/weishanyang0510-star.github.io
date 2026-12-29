const Flight=(()=>{
 'use strict';
 const data=typeof module==='object'?require('./sky.js'):Sky,levels=data.levels;
 const [ax,ay]=data.anchor,dt=1/60;
 function boatAt(m,t){
   const [x,y,a,v,p]=m.boat;
   return [x+a*Math.sin(v*t+p),y]
 }
 function setArm(s,m){
   const r=m.length,a=s.angle;
   s.x=ax+r*Math.sin(a);s.y=ay-r*Math.cos(a);
   s.vx=s.spin*r*Math.cos(a);s.vy=s.spin*r*Math.sin(a)
 }
 function fresh(i,cut=61,wind=0,brake=0){
   if(!Number.isInteger(i)||!levels[i]||!Number.isInteger(cut)||cut<30||cut>110||
      ![-1,0,1].includes(wind)||!Number.isInteger(brake)||brake<0||brake>130||brake%5)throw RangeError('invalid setting');
   const m=levels[i];
   const s={i,cut,wind,brake,t:0,angle:m.angle*Math.PI/180,spin:0,mode:'ready',gate:0,bounce:0,
     canopy:false,stars:0,reason:'',error:null,events:[]};
   setArm(s,m);
   return s
 }
 function end(s,reason){
   s.mode=reason?'lost':'win';s.reason=reason;
   if(!reason)s.stars=1+Number(s.error<=.52)+Number(s.error<=.21&&-s.vy<=levels[s.i].safe*.9);
   s.events.push([s.t,s.mode])
 }
 const pathY=(x,x0,y0,x1,y1)=>y0+(x-x0)*(y1-y0)/(x1-x0);
 function tick(s){
   if(s.mode!=='play')return;
   const m=levels[s.i],g=data.gravity;
   s.t++;
   if(s.t<=s.cut){
     s.spin-=g/m.length*Math.sin(s.angle)*dt;
     s.angle+=s.spin*dt;
     setArm(s,m);
     if(s.t===s.cut)s.events.push([s.t,'release']);
     return
   }
   if(s.brake&&!s.canopy&&s.t-s.cut===s.brake){
     s.canopy=true;s.events.push([s.t,'brake'])
   }
   const [l,r,force]=m.wind,x=s.x,y=s.y;
   const fan=x>=l&&x<r?force*s.wind:0;
   s.vx+=(fan-(s.canopy?.82:.022)*s.vx)*dt;
   s.vy+=(-g-(s.canopy?1.63:.022)*s.vy)*dt;
   s.x+=s.vx*dt;s.y+=s.vy*dt;
   const pad=m.pads[s.bounce];
   if(pad&&s.vy<0&&y>pad[2]&&s.y<=pad[2]){
     const f=(y-pad[2])/(y-s.y),at=x+f*(s.x-x);
     if(at>=pad[0]&&at<=pad[1]){
       s.vy=-s.vy*pad[3];s.y=pad[2]+(1-f)*s.vy*dt;
       s.bounce++;s.events.push([s.t,'drum'])
     }
   }
   const gate=m.gates[s.gate];
   if(gate&&x<gate[0]&&s.x>=gate[0]){
     const hit=pathY(gate[0],x,y,s.x,s.y);
     if(Math.abs(hit-gate[1])>gate[2])return end(s,hit>gate[1]?'越过环顶':'低于环底');
     s.gate++;s.events.push([s.t,'ring'])
   }
   const [bx,by]=boatAt(m,s.t);
   if(s.vy<0&&y>by&&s.y<=by){
     s.x=x+(s.x-x)*(y-by)/(y-s.y);s.y=by;
     s.error=Math.abs(s.x-bx);
     if(s.bounce!==m.pads.length)return end(s,'漏击弹鼓');
     if(s.gate!==m.gates.length)return end(s,'漏过灯环');
     if(s.error>1.04)return end(s,s.x<bx?'落在船前':'飞过渡船');
     if(-s.vy>m.safe)return end(s,'着船过重');
     return end(s,'')
   }
   if(s.x<0||s.x>20||s.y>11||s.t>=360)return end(s,'飞出航区')
 }
 function run(i,c,w,b,watch){
   const s=fresh(i,c,w,b);s.mode='play';
   while(s.mode==='play'){tick(s);if(watch)watch(s)}
   return s
 }
 const round=n=>n===null?null:Number(n.toFixed(4));
 const stats=s=>[s.i,s.mode,s.t,round(s.x),round(s.y),s.gate,s.bounce,s.stars,s.reason,s.canopy,round(s.vy),round(s.error)];
 return {fresh,run,levels,tick,boatAt,stats,pathY}
})();
if(typeof module==='object')module.exports=Flight;
