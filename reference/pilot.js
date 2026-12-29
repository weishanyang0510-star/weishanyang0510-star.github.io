(()=>{
 const id=k=>document.getElementById(k),stage=id('stage'),draw=river(stage),levels=Sky.levels,F=Flight;
 const token='windlace:v1',directions=['west','still','east'],nav=document.querySelector('nav');
 const config=levels.map(()=>[70,0,0]);
 let s=F.fresh(0,...config[0]),trace=[],trail=[],replay=false,ghost=true,sound=false,audio,
   slow=false,record=levels.map(()=>0),last=null,carry=0;
 try{
  const b=JSON.parse(localStorage.getItem(token));
  if(Array.isArray(b)&&b.length===5&&b.every(x=>Number.isInteger(x)&&x>=0&&x<=3))record=b
 }catch(_){}
 function beep(hz,len=.11){
   if(!sound)return;
   const a=audio.createOscillator(),amp=audio.createGain(),start=audio.currentTime;
   a.type='sine';a.frequency.value=hz;amp.gain.setValueAtTime(.06,start);
   amp.gain.exponentialRampToValueAtTime(.0001,start+len);a.connect(amp);amp.connect(audio.destination);
   a.start();a.stop(start+len)
 }
 levels.forEach((m,i)=>{
   const b=document.createElement('button');b.id='g'+i;
   b.innerHTML='<em>0'+(i+1)+'</em>'+m.name+'<small></small>';
   b.onclick=()=>load(i);nav.append(b)
 });
 function update(){
   const m=levels[s.i],done=s.mode==='win'||s.mode==='lost',play=s.mode==='play',pause=s.mode==='pause',
      ready=s.mode==='ready',lock=play||pause,sum=record.reduce((a,b)=>a+b,0);
   stage.dataset.state=JSON.stringify([...F.stats(s),s.cut,s.wind,s.brake,sum,replay,trace.length]);
   id('progress').textContent=String(s.t).padStart(3,'0')+' 步 · '+(s.t/60).toFixed(2)+' s';
   id('score').textContent='穿环 '+s.gate+'/'+m.gates.length+'　击鼓 '+s.bounce+'/'+m.pads.length;
   id('measure').textContent='竖速 '+s.vy.toFixed(2)+' m/s';
   id('phase').textContent=(replay?'重播 · ':'')+(pause?'暂停':ready?'待放飞':s.t<s.cut?'摆动中':s.canopy?'已开伞':'自由飞行');
   id('dock').textContent='落速上限 '+m.safe.toFixed(1)+' m/s';
   id('when').textContent=s.cut;id('delay').textContent=s.brake?s.brake+' 步':'不开';
   id('force').textContent=(s.wind*m.wind[2]).toFixed(1);
   id('cut').value=s.cut;id('brake').value=s.brake;
   for(const k of ['minus','plus','cut','sooner','later','brake',...directions])id(k).disabled=lock;
   if(!lock){id('minus').disabled=s.cut===30;id('plus').disabled=s.cut===110;
     id('sooner').disabled=!s.brake;id('later').disabled=s.brake===130}
   directions.forEach((d,i)=>id(d).setAttribute('aria-pressed',i===s.wind+1));
   id('rate').textContent=slow?'半速 ×½':'常速 ×1';id('audio').textContent=sound?'声音 开':'声音 关';
   id('go').firstChild.textContent=play?'暂停':pause?'继续':done?'再飞一次':'试飞';
   id('step').disabled=!pause;id('again').disabled=!done;id('next').disabled=s.mode!=='win';
   id('next').textContent=s.i===4?'返回首渡':'下一渡';
   id('ghost').textContent='轨迹 '+(ghost?'开':'关');
   id('best').textContent='已集 ★ '+sum+' / 15';
   record.forEach((v,i)=>{
     const b=id('g'+i);b.disabled=lock;b.setAttribute('aria-pressed',i===s.i);
     const sm=b.querySelector('small');
     if(sm.dataset.score!==String(v)){
       sm.innerHTML='<b>'+'★'.repeat(v)+'</b>'+'☆'.repeat(3-v);
       sm.dataset.score=v
     }
   });
   id('result').hidden=!done;
   if(done){
     id('result').children[0].textContent=m.name+'　'+(s.stars?'★'.repeat(s.stars)+'☆'.repeat(3-s.stars):'需调整');
     id('result').children[1].textContent=s.reason||'灯已入舟';
     id('result').children[2].textContent=s.t+' 步 · '+(s.error===null?'高度 '+s.y.toFixed(2):'偏差 '+s.error.toFixed(3))+' m · 竖速 '+s.vy.toFixed(2)+' m/s'
   }
   const hints=['先试第 77 步松绳，选静风、不开伞。','渡船会移动。试试右风，松绳后再开伞。','先弹起再减速。逆风可以缩短落点。','调节左风和开伞时间，争取从第三环轻落。','先开伞再依次击鼓。过强的侧风会错过第二鼓。'];
   const tip=ready?hints[s.i]:pause?'句点单步推进，空格继续。':play?'灯芯为判定点。调整前可对比上次的虚线轨迹。':
    s.stars?'已完成本渡。可重播或前往下一渡。':({
     '越过环顶':'过高。尝试提前松绳。','低于环底':'过低。尝试推迟松绳或增加右风。',
     '漏过灯环':'检查第一环前的速度和风向。','漏击弹鼓':'检查落点。要从上向下拍在鼓面。',
     '着船过重':'尝试在松绳后开伞，减小落速。','落在船前':'距离不足。尝试右风或晚些开伞。',
     '飞过渡船':'距离过远。尝试左风或提前开伞。','飞出航区':'减少水平速度或提前松绳。'
    })[s.reason];
   if(id('tip').textContent!==tip)id('tip').textContent=tip;
   draw({...s,trail,boat:F.boatAt(m,s.t),trace:ghost?trace:[]})
 }
 function load(i,go=false,again=false){
   if(s.i!==i)trace=[];
   else if(!again&&trail.length)trace=trail.slice();
   trail=[];replay=again;s=F.fresh(i,...config[i]);carry=0;last=null;
   if(go)s.mode='play';update()
 }
 function pause(){if(s.mode==='play'){s.mode='pause';last=null;update()}}
 function step(){
   F.tick(s);
   if(s.t%2===0)trail.push([s.x*60,(11-s.y)*60]);
   const e=s.events.at(-1);
   if(e&&e[0]===s.t)beep(({ring:857,drum:274,release:469,brake:604,lost:145,win:1024})[e[1]],.22);
   if(s.mode==='win'&&!replay){
     record[s.i]=Math.max(record[s.i],s.stars);
     try{localStorage.setItem(token,JSON.stringify(record))}catch(_){}
   }
 }
 function act(k){
   if(id(k).disabled)return;
   const a=config[s.i];
   if(k==='go'){
     if(s.mode==='play')return pause();
     if(s.mode==='pause'){s.mode='play';last=null}
     else return load(s.i,true)
   }else if(k==='step'){s.mode='play';step();if(s.mode==='play')s.mode='pause'}
   else if(k==='next')return load((s.i+1)%5);
   else if(k==='reset')return load(s.i);
   else if(k==='again')return load(s.i,true,true);
   else if(k==='rate'){slow=!slow;last=null;carry=0}
   else if(k==='ghost')ghost=!ghost;
   else if(k==='audio'){
     try{audio=audio||new AudioContext();audio.resume();sound=!sound;beep(577)}catch(_){id(k).disabled=true;sound=false}
   }else{
     if(k==='brake')a[2]=Number(id(k).value);
     if(k==='cut')a[0]=Number(id(k).value);
     if(k==='minus'||k==='plus')a[0]+=k==='plus'?1:-1;
     if(k==='sooner'||k==='later')a[2]+=k==='later'?5:-5;
     if(directions.includes(k))a[1]=directions.indexOf(k)-1;
     return load(s.i)
   }
   update()
 }
 for(const k of ['minus','plus','sooner','later','go','reset','again','step','rate','audio','ghost','next',...directions])id(k).onclick=()=>act(k);
 for(const k of ['cut','brake'])id(k).oninput=()=>act(k);
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey)return;
   const k={ArrowLeft:'minus',ArrowRight:'plus',ArrowUp:'later',ArrowDown:'sooner',KeyA:'west',KeyS:'still',KeyD:'east',Space:'go',Period:'step',KeyR:'reset'}[e.code];
   if(k){e.preventDefault();if(!e.repeat||e.code.startsWith('Arrow'))act(k)}
 });
 window.addEventListener('blur',pause);window.addEventListener('resize',update);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 id('guide').addEventListener('toggle',()=>{if(id('guide').open)pause()});
 function frame(ms){
   if(s.mode==='play'){
     if(last!==null)carry+=Math.min(250,Math.max(0,ms-last))*60;
     const gap=slow?2000:1000;last=ms;let dirty=false;
     while(s.mode==='play'&&carry>=gap-1e-7){carry-=gap;step();dirty=true}
     if(dirty)update()
   }
   requestAnimationFrame(frame)
 }
 update();requestAnimationFrame(frame)
})();
