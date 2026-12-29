(function(g){
const {pads,lanes,towers,fleet,position}=Port
const css=n=>'#'+n.toString(16).padStart(6,'0')
const tau=Math.PI*2
function stage(root){
 function sheet(layer){let v=document.createElement('canvas');v.width=1440;v.height=900;root.append(v)
  if(layer){let c=v.getContext('2d');c.scale(2,2);return c}return v}
 let back=sheet(1),field=sheet(0),c=sheet(1),gl=field.getContext('webgl2',{alpha:true,antialias:true})
 const T=THREE
 const renderer=gl?new T.WebGLRenderer({context:gl,canvas:field,alpha:true,antialias:true}):null
 let scene=new T.Scene(),cam=new T.OrthographicCamera(-360,360,225,-225,1,2000)
 cam.position.set(360,600,225+450);cam.lookAt(360,0,225)
 let sun=new T.DirectionalLight(0xffefc4,2.3);sun.position.set(-200,350,120)
 scene.add(sun,new T.HemisphereLight(0xfff9ed,0x78bfd8,2.05))
 let cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,10),cone=new T.CylinderGeometry(.08,.5,1,6),crystal=new T.OctahedronGeometry(.64),mat={}
 function part(o,shape,x,y,z,w,h,d,color,a=0){
  let mesh=new T.Mesh(shape,mat[color]??=new T.MeshStandardMaterial({color,roughness:.72}))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.y=a;o.add(mesh);return mesh}
 function mount(x,y){
  let o=new T.Group();scene.add(o);o.position.set(x,0,225+(y-225)/.8);return o}
 const navy=0x233c53,brass=0xf5b749,cream=0xffedbf,red=0xea4d3e
 function phare(x,y){
  let o=mount(x,y)
  part(o,round,0,4,0,52,8,52,navy);part(o,round,0,10,0,44,6,44,cream)
  for(let i=0;i<4;i++)part(o,round,0,20+i*13,0,29-i*3,13,29-i*3,i%2?red:cream)
  part(o,round,0,67,0,35,5,35,navy);part(o,round,0,76,0,21,13,21,brass)
  for(let j of [-1,1])part(o,cube,10*j,76,2,2,14,2,navy)
  part(o,cone,0,90,0,36,17,36,red);part(o,round,0,100,0,3,10,3,navy)
  part(o,cube,7,103,0,14,7,2,brass)
 }
 phare(680,236)
 function barge(k){
  let o=mount(0,0),col=fleet[k].tint,f=k===3?1.52:k===1?.84:1
  o.scale.setScalar(f)
  part(o,cube,-1,4,0,30,6,15,navy)
  part(o,cube,13,4,0,11,6,11,navy,Math.PI/4)
  part(o,cube,0,8,0,28,3,14,col);part(o,cube,13,8,0,9,3,9,col,Math.PI/4)
  part(o,cube,-3,12,0,11,7,10,k>=2?navy:cream)
  part(o,cube,-3,16,0,13,2,12,col)
  part(o,round,-10,16,0,4,12,4,navy)
  part(o,cube,0,21,0,1.6,13,1.6,cream)
  part(o,cube,-5,25,0,10,5,1,col)
  if(k>1){part(o,round,8,12,0,8,6,8,0x738799);part(o,cube,14,14,0,11,3,3,navy)}
  return o
 }
 function tower(k,lv){
  let o=mount(0,0),col=towers[k].paint
  part(o,round,0,4,0,39,8,39,navy);part(o,round,0,9,0,36,4,36,col)
  part(o,round,0,16,0,27,10,27,0x537383);part(o,round,0,22,0,30,4,30,navy)
  if(k===0){for(let z of (lv===2?[-6,6]:[0])){part(o,cube,9,27,z,32,6,6,navy);part(o,cube,18,27,z,10,7,7,col)}
   part(o,cube,-4,28,0,19,10,19,col)}
  if(k===1){part(o,round,0,29,0,21,14,21,col);part(o,round,0,36,0,14,1,14,navy)}
  if(k===2){part(o,crystal,0,34,0,22,27,22,col);for(let z of [-10,10])part(o,cone,0,30,z,7,18,7,cream)}
  if(lv===2)part(o,round,0,17,0,29,4,29,cream)
  return o
 }
 function circle(ctx,x,y,r,fill,stroke,line=1){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}}
 function path(ctx,v,stroke,w){ctx.beginPath();for(let [x,y] of v)ctx.lineTo(x,y);ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}
 function text(ctx,x,y,s,color,size=14){ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+size+'px system-ui,sans-serif';ctx.fillText(s,x,y)}
 function paint(){
  let b=back,grad=b.createLinearGradient(0,0,560,450)
  grad.addColorStop(0,'#62c6bf');grad.addColorStop(.64,'#248e99');grad.addColorStop(1,'#11546e');b.fillStyle=grad;b.fillRect(0,0,720,450)
  let seed=73;const r=()=>((seed=(48271*seed)%2147483647)/2147483647)
  for(let j=0;j<1300;j++){let x=r()*720,y=r()*450;b.fillStyle=j%3?'#e8ffe12e':'#004d6333';b.fillRect(x,y,r()*14+1,1+r()*1.6)}
  b.lineJoin='round';b.lineCap='round'
  for(let p of lanes){path(b,p,'#92efe24d',69);path(b,p,'#176880',60);path(b,p,'#0d516b',47)
   b.setLineDash([4,9]);path(b,p,'#a3efd696',1.2);b.setLineDash([])}
  for(let j of [0,1])for(let d=34;d<782;d+=92){let [x,y,a]=position(j,d);b.save();b.translate(x,y);b.rotate(a)
   path(b,[[-4,-5],[2,0],[-4,5]],'#9bc9ba',2.2);b.restore()}
  for(let i=0;i<6;i++)path(b,[[629+i*10,199],[629+i*10,249]],i%2?'#ae7850':'#c9985c',10)
  function island(x,y,R,sy=1){
   b.save();b.translate(x,y);b.scale(1,sy)
   let poly=Array.from({length:16},(_,i)=>{let a=tau*i/16,t=R*(.87+r()*.23);return [Math.cos(a)*t,Math.sin(a)*t]})
   for(let [dy,s,col] of [[4,1.24,'#9de6d263'],[3,1.11,'#fff6ca'],[7,1,'#84583c'],[0,1,'#ecc68a'],[-2,.84,'#94b458'],[-4,.63,'#79a151']]){
    b.beginPath();for(let [u,v] of poly)b.lineTo(u*s,dy+v*s);b.closePath();b.fillStyle=col;b.fill()}
   b.restore()
  }
  function tree(x,y,h){let o=mount(x,y)
   part(o,cube,0,h*.21,0,4,h*.42,4,0x794c35)
   part(o,cone,0,h*.54,0,h*.59,h*.79,h*.59,0x15604d)
   part(o,cone,0,h*.82,0,h*.44,h*.68,h*.44,0x3b9658)}
  for(let [x,y,r0,sy] of [[28,232,69,1.1],[178,228,52,.75],[368,0,79,.65],[100,450,87,.41],[654,14,111,.68],[704,224,51,1.4],[671,428,100,.79],[364,463,66,.8],[63,-11,74,.54],[533,433,48,.59],[495,-11,56,.69]]){
   island(x,y,r0,sy)
   if(x!==704)for(let i=0;i<6;i++)tree(x+(r()-.5)*r0*1.14,y+(r()-.5)*r0*sy,17+r()*26)
  }
  for(let [x,y] of pads){island(x,y,38,.84);circle(b,x,y,22,'#172f40','#fff4c8',2);circle(b,x,y,18,null,'#5f7e79',1)}
  for(let [x,y] of [[273,31],[544,301],[103,251],[607,357],[42,133],[273,405]]){
   for(let j=0;j<4;j++){let o=mount(x+r()*36,y+r()*19);part(o,crystal,0,1,0,8+r()*13,8+r()*13,15,0x738c8f)}}
  for(let j=0;j<2;j++){
   text(b,31,j?405:43,j?'南  S':'北  N','#f9f1cd',14)
   for(let k of [-1,1]){
    let x=321,y=(j?289:161)+k*30;circle(b,x,y,6,'#ab7040','#f7da9b',2)
   }
  }
  text(b,673,297,'灯塔','#fff1c9',16)
 }
 paint()
 let pool={},use={}
 function get(key,fn,x,y,a){
  let items=pool[key]??=[],index=use[key]||0;use[key]=index+1
  let o=items[index]??=fn();o.visible=true;o.position.set(x,0,225+(y-225)/.8);o.rotation.y=-a;return o
 }
 function draw(s,focus=-1,preview=1){
  c.clearRect(0,0,720,450);use={}
  if(!renderer){text(c,680,224,'港','#ffdf73',28)}
  let gate=s.gate===0?161:289
  for(let j=-2;j<=2;j++){let x=321+j*4
   path(c,[[x,gate-26],[x,gate+26]],j%2?'#7ce9d492':'#effccf',2)}
  text(c,321,gate+(s.gate?48:-44),'拦 闸','#f2ffca',13)
  for(let i=0;i<pads.length;i++){
   let [x,y]=pads[i],a=s.slot[i],t=towers[a?a.k:preview]
   if(i===focus){
    c.setLineDash([7,4]);circle(c,x,y,t.reach+(a&&a.lv===2?16:0),'#e5fbab18','#fff4b6bc',2);c.setLineDash([])
    circle(c,x,y,28,null,'#ffec88',4)
   }
   if(!a){text(c,x,y,i+1,'#f8e6b8',19);continue}
   if(renderer)get('t'+a.k+a.lv,()=>tower(a.k,a.lv),x,y,a.dir)
   else{circle(c,x,y,18,css(t.paint),'#142d38',3);text(c,x,y,t.name[0],'#1c3543',18)}
   circle(c,x,y+16,11,'#142d38',css(t.paint),1.6);text(c,x,y+16,i+1,'#fff4d4',13)
   if(a.lv===2)text(c,x+18,y-14,'Ⅱ','#fff0a4',18)
  }
  for(let e of s.enemies){
   let [x,y,angle]=e.pos,t=fleet[e.k],color=css(t.tint)
   if(renderer)get('b'+e.k,()=>barge(e.k),x,y,angle)
   else{circle(c,x,y,12,color,'#153d50',3);text(c,x,y,t.name[0],'#153d50')}
   c.save();c.translate(x,y);c.rotate(angle)
   for(let j of [-1,1])path(c,[[-11,j*7],[-24,j*10],[-30,j*10]],'#bfebe4aa',1.6)
   c.restore()
   if(e.slow||e.lock)circle(c,x,y,19,null,e.lock?'#fff2ad':'#85f8ff',2)
   let width=e.k===3?45:26,top=y-(e.k===3?39:27)
   c.fillStyle='#152d39';c.fillRect(x-width/2-1,top-1,width+2,6)
   c.fillStyle=color;c.fillRect(x-width/2,top,width*e.hp/t.hp,4)
  }
  for(let f of s.fx){
   c.globalAlpha=f.life/6;let q=css(towers[f.k].paint)
   path(c,[[f.start[0],f.start[1]-15],f.end],q,3)
   if(f.k===1)circle(c,...f.end.slice(0,2),52*(7-f.life)/6,'#ffda863a',q,3)
   else circle(c,...f.end.slice(0,2),7,q)
   c.globalAlpha=1}
  for(let [k,list] of Object.entries(pool))for(let i=use[k]||0;i<list.length;i++)list[i].visible=false
  if(renderer)renderer.render(scene,cam)
 }
 return {draw,mode:renderer?'Three.js':'Canvas 2D'}
}
g.Harbour={stage}
})(globalThis)
