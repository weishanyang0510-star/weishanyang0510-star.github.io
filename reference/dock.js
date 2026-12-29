(()=>{
const $=x=>document.getElementById(x),{list,tides,towers,fleet,pads}=Port,{fresh,act,step}=Play,view=Harbour.stage($('chart'))
let s=fresh(),pick=4,preview=1,rate=1,credit=0,prev=0,resetting=false,voice,enabled=false,best=0,last=-1
try{best=Math.min(10,Math.max(0,Number(localStorage.getItem('weir-hp'))||0))}catch{}
$('tech').textContent=view.mode
function sound(f){
 if(!enabled||!voice)return
 let o=voice.createOscillator(),v=voice.createGain(),t=voice.currentTime
 o.type='sine';o.frequency.value=f;v.gain.setValueAtTime(.045,t);v.gain.exponentialRampToValueAtTime(.0001,t+.19)
 o.connect(v);v.connect(voice.destination);o.start();o.stop(t+.2)
}
function click(el,fn){el.addEventListener('click',()=>{
 if(el!==$('reset'))resetting=false
 fn();sync()
})}
function pay(k){preview=k;if(act(s,'build',pick,k))sound(460)}
function pin(i){pick=i;sound(330)}
pads.forEach(([x,y],i)=>{
 let b=document.createElement('button');b.id='p'+(i+1);b.style.left=x/7.2+'%';b.style.top=y/4.5+'%'
 $('pins').append(b);click(b,()=>pin(i))
})
towers.forEach((t,k)=>{
 let b=document.createElement('button');b.id='b'+k;b.style.setProperty('--t','#'+t.paint.toString(16))
 b.innerHTML='<i>'+['➶','◉','❄'][k]+'</i><span>'+t.name+'<small>'+t.tag+'</small></span><strong>'+t.price+'</strong>'
 document.querySelector('.rack').append(b);click(b,()=>pay(k))
 b.onpointerenter=()=>{preview=k;view.draw(s,pick,k)}
})
function launch(){
 if(s.state==='plan'){act(s,'start');credit=0;sound(225)}
 else if(s.state==='live'||s.state==='pause')act(s,'pause')
 else clear()
}
function clear(){s=fresh();pick=4;credit=0;rate=1;preview=1;resetting=false}
click($('up'),()=>{if(act(s,'up',pick))sound(655)})
click($('sell'),()=>{if(act(s,'sell',pick))sound(240)})
click($('gate'),()=>{act(s,'gate');sound(370)})
click($('run'),launch)
click($('pace'),()=>rate=rate===4?1:rate*2)
click($('audio'),()=>{try{voice??=new AudioContext();voice.resume();enabled=!enabled;sound(510)}catch{enabled=false}})
click($('reset'),()=>{if(resetting)clear();else{resetting=true;if(s.state==='live')act(s,'pause')}})
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 const k=e.key.toLowerCase()
 if(/^[1-9]$/.test(k))pin(Number(k)-1)
 else if(['a','b','c'].includes(k))pay('abc'.indexOf(k))
 else if(['g','u','x',' '].includes(k))$(({g:'gate',u:'up',x:'sell',' ':'run'})[k]).click()
 else return
 e.preventDefault();resetting=false;sync()
})
function pause(){if(s.state==='live'){act(s,'pause');sync()}}
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function display(){
 $('chart').dataset.state=[s.state,s.w+1,s.t,s.hp,s.cash,s.kills,s.leaks,s.gate,s.clock,s.gateHits,s.braked,...s.stats].join('/')
 $('cash').textContent=s.cash;$('hp').textContent=s.hp+' / 10';$('kills').textContent=s.kills
 view.draw(s,pick,preview)
}
function sync(){
 let ready=s.state==='plan',a=s.slot[pick],cfg=towers[a?a.k:preview],price=Math.ceil(cfg.price*.8)
 $('phase').textContent=({plan:'布防',live:'交锋',pause:'暂停',won:'胜利',lost:'失守'})[s.state]
 $('gate').disabled=!ready;$('gate').textContent=(s.gate?'南':'北')+'闸 ⇄'
 $('tide').textContent='0'+(s.w+1)+' / 7'
 $('history').innerHTML=tides.map((_,j)=>'<i class="'+(j<s.w||s.state==='won'?'done':j===s.w?'now':'')+'"></i>').join('')
 $('report').textContent=fleet.map((v,i)=>v.name+' '+list(s.w).filter(a=>a.k===i).length).join('　')
 $('stamp').textContent=({plan:'',live:'',pause:'停表 · 继续后恢复',won:'灯塔长明 · 最佳耐久 '+best,lost:'港口失守 · 已漏 '+s.leaks+' 艘'})[s.state]
 for(let i=0;i<9;i++){
  const p=$('p'+(i+1)),a=s.slot[i];p.setAttribute('aria-label',(i+1)+' 号'+(a?towers[a.k].name+a.lv+'级':'空位'));p.setAttribute('aria-pressed',i===pick)}
 towers.forEach((t,k)=>{let b=$('b'+k);b.className=a?.k===k?'on':'';b.disabled=!ready||!!a||s.cash<t.price})
 $('focus').textContent=(pick+1)+' 号 · '+(a?cfg.name+' '+a.lv+' 级':'空位')
 $('reach').textContent=(a?'射程 ':'预览 '+cfg.name+' ')+(cfg.reach+(a?.lv===2?16:0))
 $('up').disabled=!ready||!a||a.lv>1||s.cash<price;$('up').textContent=!a?'升级':a.lv===2?'已满级':'升级 '+price
 $('sell').disabled=!ready||!a;$('sell').textContent=a?'拆除 +'+Math.floor(.7*a.cost):'拆除'
 $('help').textContent=resetting?'再次点重开清空本局。其他操作取消。':s.state==='won'?'七潮已过，击沉 '+s.kills+' 艘，漏过 '+s.leaks+' 艘。':s.state==='lost'?'试着在两条航道之间布置深雷。':!ready?'交锋时阵形锁定。点塔位查看射程。':a?['连射优先打快艇。霜笛可暂时移除铁甲。','爆炸半径 52，可同时伤害多艘船。','减速期间，鱼叉可以无视目标装甲。'][a.k]:s.w===0?'先在 5 号建深雷，再在 8 号建鱼叉。':'铁甲怕深雷。闸门能让船队挤在一起。'
 $('run').textContent=({plan:'迎击第 '+(s.w+1)+' 潮  ▶',live:'暂停',pause:'继续',won:'再守一局',lost:'重新布防'})[s.state]
 $('reset').textContent=resetting?'确认重开':'重开';$('pace').textContent='速度 '+rate+'×';$('audio').textContent='声音 '+(enabled?'开':'关')
 display()
}
function frame(now){
 let dt=prev?Math.min(120,Math.max(0,now-prev)):0;prev=now
 if(s.state==='live'){
  credit+=dt*30*rate
  let k=s.kills
  while(credit>=1000&&s.state==='live'){credit-=1000;step(s)}
  if(s.state!=='live'){
   if(s.state==='won'){best=Math.max(s.hp,best);try{localStorage.setItem('weir-hp',best)}catch{}}
   sound(s.state==='lost'?120:710);sync()
  }else{if(s.kills>k)sound(300);display()}
 }
 requestAnimationFrame(frame)
}
sync();requestAnimationFrame(frame)
})()
