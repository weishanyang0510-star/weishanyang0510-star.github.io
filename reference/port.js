// Shared harbour drawing coordinates and balance data. One map unit is 1/720 of the width.
(function(g){
 const lanes=[[[0,79],[136,79],[208,161],[340,161],[412,80],[500,80],[548,225],[709,225]],[[0,371],[136,371],[208,289],[340,289],[412,370],[500,370],[548,225],[709,225]]]
 const pads=[[100,147],[100,303],[231,91],[231,359],[321,225],[454,165],[454,285],[616,148],[616,302]]
 const towers=[
  {name:'鱼叉',tag:'快速单发',price:48,reach:121,delay:10,power:8,paint:0xffb340},
  {name:'深雷',tag:'群体爆破',price:75,reach:145,delay:37,power:18,paint:0xf76d52},
  {name:'霜笛',tag:'减速破甲',price:58,reach:112,delay:21,power:5,paint:0x74ebdb}
 ]
 const fleet=[
  {name:'木舟',hp:40,speed:45,armor:0,value:3,harm:1,tint:0xf4ecd0},
  {name:'快艇',hp:31,speed:78,armor:0,value:3,harm:1,tint:0xffbc46},
  {name:'铁甲',hp:109,speed:33,armor:6,value:5,harm:2,tint:0xf77c62},
  {name:'旗舰',hp:965,speed:24,armor:7,value:14,harm:5,tint:0xce8cfc}
 ]
 // [interval, upper convoy, lower convoy]. A dot is a deliberate gap.
 const tides=[
  [38,'00000','0.0.0'],
  [28,'1100101','0001110'],
  [29,'2.000002','02.00020'],
  [19,'11011101111','21100111210'],
  [23,'22020202120','0.310101.11'],
  [18,'1122122111122','1222111012211'],
  [19,'132121112203111','231011212210112']
 ]
 function lengths(p){let a=[0]; for(let j=1;j<p.length;j++)a.push(a[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));return a}
 const ends=lanes.map(lengths),len=ends[0].at(-1)
 function position(l,d){
  const path=lanes[l],a=ends[l];let j=1;while(j<a.length-1 && d>a[j])j++
  const [x,y]=path[j-1],dx=path[j][0]-x,dy=path[j][1]-y,r=Math.max(0,Math.min(1,(d-a[j-1])/(a[j]-a[j-1])))
  return [x+r*dx,y+r*dy,Math.atan2(dy,dx)]
 }
 function list(w){let [gap,...s]=tides[w],a=[];s.forEach((q,l)=>Array.from(q,(v,i)=>{if(v!=='.')a.push({t:i*gap+l*8,l,k:+v})}));return a.sort((x,y)=>x.t-y.t||x.l-y.l)}
 const api={lanes,pads,towers,fleet,tides,len,position,list};if(typeof module!=='undefined')module.exports=api;else g.Port=api
})(globalThis)
