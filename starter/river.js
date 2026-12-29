/* Side view. One scene unit represents one metre. Canvas and Three.js share the same projection. */
function river(box){
 const back=document.createElement('canvas'),front=document.createElement('canvas'),ink=document.createElement('canvas');
 box.append(back,front,ink);
 const g=back.getContext('2d'),p=ink.getContext('2d'),T=window.THREE;
 let scene,renderer,camera,rope,boat,lamp,sail,gates,drums,last='',area=-1;
 try{
   if(!front.getContext('webgl2',{antialias:true,alpha:true}))throw Error();
   renderer=new T.WebGLRenderer({canvas:front,antialias:true,alpha:true});
   renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setClearColor(0,0)
 }catch(_){renderer=null;front.remove()}
 document.getElementById('badge').textContent=renderer?'Three.js / 3D':'Canvas 2D / 兼容';
 const [ax,ay]=Sky.anchor,TAU=Math.PI*2;
 function dot(q,x,y,r,c){q.beginPath();q.arc(x,y,r,0,TAU);q.fillStyle=c;q.fill()}
 function line(q,points,c,w=2){
   q.strokeStyle=c;q.lineWidth=w;q.beginPath();for(const [x,y]of points)q.lineTo(x,y);q.stroke()
 }
 function halo(q,x,y,r,cc){
   const a=q.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,cc);a.addColorStop(1,'transparent');
   q.fillStyle=a;q.fillRect(x-r,y-r,2*r,2*r)
 }
 function sky(i){
   const ambient=['#713e65','#2c667a','#954e55','#575294','#803e65'][i];
   let seed=439+16*i;const random=()=>((seed=seed*48271%2147483647)/2147483647);
   const bg=g.createLinearGradient(0,0,0,640);
   bg.addColorStop(0,'#0c1434');bg.addColorStop(.42,'#233465');bg.addColorStop(.77,ambient);bg.addColorStop(1,'#fe9b77');
   g.fillStyle=bg;g.fillRect(0,0,1200,660);
   for(let j=0;j<220;j++){
     const x=random()*1200,y=random()*435;
     dot(g,x,y,.42+random()*1.07,'#f7e6c777');
     if(j%30===0){line(g,[[x-4,y],[x+4,y]],'#fff8da99',1);line(g,[[x,y-4],[x,y+4]],'#fff8da99',1)}
   }
   halo(g,962,171,192,'#f9bfa1dd');
   const moon=g.createLinearGradient(0,93,0,270);
   moon.addColorStop(0,'#fff7ca');moon.addColorStop(1,'#ffac80');dot(g,962,171,87,moon);
   g.beginPath();g.arc(962,171,99,0,TAU);g.strokeStyle='#eabe8859';g.lineWidth=1.4;g.stroke();
   for(let j=0;j<15;j++){
     const x=640+random()*520,y=150+random()*140;
     g.fillStyle='#fff2c135';g.beginPath();g.ellipse(x,y,random()*94+25,random()*3+.7,0,0,TAU);g.fill()
   }
   for(let row=0;row<3;row++){
     const base=345+row*84;g.fillStyle=['#3e416985','#272f5594','#20274a'][row];
     g.beginPath();g.moveTo(0,650);
     for(let x=-60;x<1390;x+=125){
       const y=base-random()*95;
       g.bezierCurveTo(x-24,y+55,x-16,y,x,y);
       g.bezierCurveTo(x+51,y-14,x+66,y+74,x+88,y+73)
     }
     g.lineTo(1240,670);g.fill()
   }
   function tower(x,base,n,w){
     g.fillStyle='#131d3a';g.fillRect(x-w*.4,base-80,w*.8,95);
     for(let h=0;h<n;h++){
       const y=base-70-34*h,a=w*(1-.105*h);
       g.fillStyle='#111d37';g.fillRect(x-a*.41,y-22,a*.82,35);
       for(let j=-2;j<=2;j++){
         g.fillStyle=j%2?'#ffcc86a8':'#ffb96d62';
         g.fillRect(x+j*a*.145-2.5,y-16,5,14)
       }
       g.fillStyle='#131c36';g.beginPath();g.moveTo(x-a*.77,y-31);
       g.quadraticCurveTo(x-a*.42,y-20,x,y-53);g.quadraticCurveTo(x+a*.42,y-20,x+a*.77,y-31);
       g.lineTo(x+a*.51,y-18);g.lineTo(x-a*.51,y-18);g.fill()
     }
     line(g,[[x,base-34*n-80],[x,base-34*n-125]],'#121d34',3)
   }
   for(const [x,n,w] of [[75,4,70],[175,2,50],[383,3,71],[438,2,31],[1110,4,80],[1189,3,72]])tower(x,650,n,w);
   g.fillStyle='#0e1c38';g.fillRect(0,617,1200,43);
   for(let j=0;j<180;j++){
     const x=random()*1200,y=619+random()*42;
     line(g,[[x,y],[x+random()*32,y]],Math.abs(x-968)<65?'#ffc58586':'#5493aa74',.7+random()*1.32)
   }
   for(let j=0;j<22;j++){
     const x=random()*1200,y=204+random()*290;
     halo(g,x,y,18,'#ff91619d');dot(g,x,y,2.6,'#ffcf86')
   }
 }
 function init(m){
   if(scene)scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
   scene=new T.Scene();
   camera=new T.OrthographicCamera(0,20,11,0,.1,90);camera.position.z=32;
   const sun=new T.DirectionalLight('#ffe3bd',2.15);sun.position.set(-4,8,6);scene.add(sun);
   scene.add(new T.HemisphereLight('#fff5e3','#c2b9ea',1.92));
   function group(o,x=0,y=0,z=0){const f=new T.Group();o.add(f);f.position.set(x,y,z);return f}
   function mesh(o,shape,c,x,y,z,lit=false){
     const a=new T.Mesh(shape,lit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c,flatShading:true}));
     a.position.set(x,y,z);o.add(a);return a
   }
   const bar=(o,c,x,y,z,w,h,d,lit=false)=>mesh(o,new T.BoxGeometry(w,h,d),c,x,y,z,lit);
   const rod=(o,c,x,y,z,r,h,v=12,lit=false)=>mesh(o,new T.CylinderGeometry(r,r,h,v),c,x,y,z,lit);
   const ring=(o,c,x,y,z,r,w)=>mesh(o,new T.TorusGeometry(r,w,6,36),c,x,y,z,true);
   const dark='#3d2834',honey='#e99f4f',gold='#ffe395',vermilion='#f24f38',wood='#914338',tile='#263346',mint='#5df9da';
   const stand=group(scene,ax,ay,-1.1);
   rod(stand,wood,.05,-4.7,0,.118,10);
   for(let j=0;j<5;j++)rod(stand,honey,.05,-j*2-.15,0,.147,.102);
   bar(stand,wood,0,.18,0,1.75,.154,.31);
   bar(stand,honey,0,.297,0,1.97,.072,.34);
   bar(stand,tile,0,.39,0,2.07,.135,.36);
   bar(stand,wood,-.268,-.245,0,.097,.948,.13).rotation.z=.725;
   bar(stand,wood,.268,-.245,0,.097,.948,.13).rotation.z=-.725;
   ring(stand,gold,0,0,1.1,.146,.054);
   for(let d of [-1,1]){
     bar(stand,dark,.837*d,-.07,0,.023,.605,.023);
     rod(stand,vermilion,.837*d,-.404,0,.074,.226,7,true)
   }
   rope=bar(scene,gold,0,0,.66,.033,1,.033,true);
   lamp=group(scene);
   const silk=mesh(lamp,new T.SphereGeometry(.34,12,10),vermilion,0,.09,0);
   silk.scale.y=1.13;
   for(let j=-2;j<=2;j++){
     const a=ring(lamp,j===0?gold:'#ffb965',0,.089+j*.128,0,.342*Math.sqrt(1-(j*.128/.384)**2),.012);
     a.rotation.x=Math.PI/2
   }
   for(let d of [-1,1])rod(lamp,dark,0,.09+d*.345,0,.198,.084);
   bar(lamp,gold,0,.086,.355,.139,.139,.026,true).rotation.z=.785;
   rod(lamp,gold,0,-.36,0,.023,.168,7,true);
   rod(lamp,vermilion,0,-.498,0,.063,.179,7,true);
   sail=group(lamp);
   for(let d of [-1,1])bar(sail,gold,d*.316,.639,0,.018,.86,.018,true).rotation.z=-d*.767;
   mesh(sail,new T.SphereGeometry(.674,12,5,0,TAU,0,Math.PI/2),'#9ef2d3',0,.942,0).scale.y=.518;
   bar(sail,gold,0,.934,0,1.39,.049,.088,true);
   gates=m.gates.map(([x,y,h])=>{
     const a=group(scene,x,y,-.18);
     const r=ring(a,'#fff3b7',0,0,.02,h,.052);
     a.rotation.y=1.08;
     for(const d of [-1,1]){
       bar(a,'#ffbf60',0,h*d,0,.19,.175,.23,true).rotation.z=.785
     }
     return r
   });
   drums=m.pads.map(([x,z,y])=>{
     const a=group(scene,(x+z)*.5,y-.08,-.21),r=(z-x)*.5;
     const body=rod(a,wood,0,-.23,0,r,.48,16);
     for(let j=0;j<9;j++){
       const k=(j/8-.5)*2.56;
       bar(a,honey,Math.sin(k)*r,-.241,Math.cos(k)*r,.041,.312,.046,true).rotation.z=j%2?.37:-.37
     }
     rod(a,gold,0,.027,0,r+.043,.102,16,true);
     rod(a,vermilion,0,-.469,0,r+.036,.065,16,true);
     return body
   });
   boat=group(scene,0,0,-.13);
   const hull=mesh(boat,new T.CylinderGeometry(1.22,.86,.38,12),wood,0,-.243,0);
   hull.scale.z=.66;
   bar(boat,gold,0,-.03,0,2.08,.067,1.15,true);
   bar(boat,'#b24432',0,-.408,.152,1.926,.094,.622);
   for(const d of [-1,1]){
     bar(boat,dark,d*1.158,-.173,.17,.63,.221,.483).rotation.z=.47*d;
     bar(boat,honey,d*1.27,-.014,.25,.536,.054,.334,true).rotation.z=.47*d
   }
   bar(boat,gold,0,-.235,.983,.143,.143,.046,true).rotation.z=.785;
 }
 function flat(s,m,x,y,bx,by){
   line(p,[[ax*60,595],[ax*60,(11-ay)*60]],'#a56648',8);
   if(s.t<s.cut)line(p,[[ax*60,(11-ay)*60],[x,y]],'#ffdf87',2);
   m.gates.forEach(([a,b,h],j)=>{
     p.beginPath();p.ellipse(60*a,(11-b)*60,h*27,h*60,0,0,TAU);p.strokeStyle=j<s.gate?'#6addbf':'#ffedac';p.lineWidth=6;p.stroke()
   });
   m.pads.forEach(([a,b,c],j)=>{
     p.fillStyle=j<s.bounce?'#4bb294':'#c6503a';p.fillRect(a*60,(11-c)*60,(b-a)*60,23);
     line(p,[[a*60,(11-c)*60],[b*60,(11-c)*60]],'#ffd780',5)
   });
   p.fillStyle='#994834';p.fillRect(bx-69,by,138,24);line(p,[[bx-62,by],[bx+62,by]],'#ffdb83',5);
   dot(p,x,y,20,'#ff6347');dot(p,x,y,7,'#fff187');
   if(s.canopy){
     line(p,[[x,y-14],[x-31,y-56],[x+31,y-56],[x,y-14]],'#9fffe9',3);
     p.fillStyle='#9fffe9';p.fillRect(x-34,y-61,68,7)
   }
 }
 function draw(s){
   const m=Sky.levels[s.i],dim=[box.clientWidth,box.clientHeight,devicePixelRatio].join('/');
   if(area!==s.i||last!==dim){
     const d=Math.min(2,devicePixelRatio||1);
     for(const ctx of [g,p]){
       ctx.canvas.width=Math.round(box.clientWidth*d);ctx.canvas.height=Math.round(box.clientHeight*d);
       ctx.setTransform(ctx.canvas.width/1200,0,0,ctx.canvas.height/660,0,0)
     }
     if(renderer){
       renderer.setSize(box.clientWidth,box.clientHeight,false);
       if(area!==s.i)init(m)
     }
     area=s.i;last=dim;sky(s.i)
   }
   p.clearRect(0,0,1200,660);
   const x=s.x*60,y=(11-s.y)*60,bx=s.boat[0]*60,by=(11-s.boat[1])*60;
   if(renderer){
     rope.visible=s.t<s.cut;
     rope.position.set((s.x+ax)/2,(s.y+ay)/2,.23);rope.rotation.z=s.angle;rope.scale.y=m.length;
     boat.position.set(s.boat[0],s.boat[1],-.13);
     lamp.position.set(s.x,s.y,.68);lamp.rotation.z=s.t<s.cut?s.angle*.42:-Math.min(.22,s.vx*.018);
     sail.visible=s.canopy;
     gates.forEach((o,j)=>o.material.color.set(j<s.gate?'#53fbd3':'#ffe696'));
     drums.forEach((o,j)=>o.material.color.set(j<s.bounce?'#24a689':'#b54336'));
     renderer.render(scene,camera)
   }else flat(s,m,x,y,bx,by);
   const [lo,hi]=m.wind;
   if(s.wind){
     p.fillStyle='#89efe913';p.fillRect(lo*60,109,(hi-lo)*60,452);
     for(let j=0;j<6;j++){
       const a=(s.wind>0?lo:hi)*60+s.wind*(20+(s.t*1.21+j*35)%((hi-lo)*60-73)),b=147+j*68;
       line(p,[[a,b],[a+31*s.wind,b],[a+24*s.wind,b-5]],'#b4ffea90',2)
     }
   }
   if(s.trace?.length){
     p.setLineDash([4,7]);line(p,s.trace,'#e7f7ff91',2.4);p.setLineDash([])
   }
   for(const [tx,ty]of s.trail||[])dot(p,tx,ty,2.6,'#fff1afc9');
   halo(p,x,y,52,'#ffcb705b');
   dot(p,x,y,4,'#fff6c5');
   if(!s.study&&s.t===0){
     const r=m.length*60;
     p.setLineDash([5,8]);p.beginPath();p.arc(ax*60,(11-ay)*60,r,Math.PI/2-.84,Math.PI/2-m.angle*Math.PI/180);p.strokeStyle='#fff7c278';p.lineWidth=2;p.stroke();p.setLineDash([])
   }
   line(p,[[bx-11,by-21],[bx,by-10],[bx+11,by-21]],'#ffde79',4)
 }
 return draw
}
