"""Drive actual keys, clicks and touch with a deterministic animation clock. No game state writes."""
from pathlib import Path
from importlib.metadata import version
import json,platform,sys
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else base/'ui-results'
out.mkdir(parents=True,exist_ok=True)
paths=json.loads((base/'qa/paths.json').read_text())
report={};errors=[];traffic=[]
clock="""(()=>{let t=0,q=new Map(),id=0;
window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>q.delete(i)
window.wind=(n)=>{do{let step=Math.min(n,200);t+=step;n-=step;let a=[...q.values()];q.clear();for(let f of a)f(t)}while(n>0)}})()"""
def page(b,size=(1160,780),touch=False,flat=False,lab=False):
 c=b.new_context(viewport=dict(width=size[0],height=size[1]),offline=True,has_touch=touch)
 c.add_init_script(clock)
 if flat:c.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='2d'?o.call(this,k,...a):null}""")
 p=c.new_page();p.set_default_timeout(6000)
 p.on('request',lambda q:traffic.append(q.url) if q.url.startswith(('http:','https:')) else None)
 p.on('pageerror',lambda e:errors.append(str(e)[:120]))
 p.goto((base/('starter' if lab else 'reference')/'index.html').as_uri())
 assert p.locator('#badge').text_content().startswith('Canvas 2D' if flat else 'Three.js'),errors
 return c,p
def tap(p,k,touch=False):
 b=p.locator('#'+k)
 b.scroll_into_view_if_needed()
 r=b.bounding_box()
 (p.touchscreen.tap if touch else p.mouse.click)(r['x']+r['width']/2,r['y']+r['height']/2)
def advance(p,n=0,slow=False):p.evaluate("n=>wind(n)",n*(2 if slow else 1)*1000/60)
def state(p):return json.loads(p.locator('#stage').get_attribute('data-state'))
def shot(p,name):
 p.evaluate("scrollTo(0,0)")
 p.screenshot(path=out/(name+'.png'))
def play(b,touch=False,flat=False):
 key='flat' if flat else 'touch' if touch else 'desktop'
 c,p=page(b,(375,812) if touch else (1160,880),touch,flat)
 def hit(k):tap(p,k,touch)
 def act(k):
  if touch:hit(k)
  else:p.keyboard.press(dict(minus='ArrowLeft',plus='ArrowRight',later='ArrowUp',west='a',still='s',east='d',go='Space')[k])
 slow=touch and not flat
 if slow:hit('rate')
 if not touch:shot(p,'01-ready')
 rows=[]
 for i,(t,w,d) in enumerate(paths):
  assert state(p)[:3]==[i,'ready',0]
  for _ in range(abs(t-70)):act('plus' if t>70 else 'minus')
  act(['west','still','east'][w+1])
  for _ in range(d//5):act('later')
  assert state(p)[12:15]==[t,w,d],state(p)
  act('go');advance(p)
  advance(p,t,slow)
  assert state(p)[1:3]==['play',t]
  assert p.locator('#cut').is_disabled() and p.locator('#g1').is_disabled()
  if not i:
   act('go');a=state(p);advance(p,23,slow)
   assert a==state(p) and a[1]=='pause'
   act('go');advance(p)
  if not touch and i==0:
   advance(p,36,slow);shot(p,'02-ring')
  if not touch and i==3:
   advance(p,92,slow);shot(p,'03-sail')
  if touch and not flat and i==4:
   advance(p,80,slow);shot(p,'05-mobile')
  if flat and i==2:
   advance(p,69,slow);shot(p,'07-flat')
  advance(p,330,slow);s=state(p)
  assert s[1:3]==['win',[144,143,234,223,233][i]] and s[5:8]==[[1,2,2,3,3][i],[0,0,1,1,2][i],3] and s[15]==3*(i+1),s
  rows.append(s[:15])
  if i<4:hit('next')
 if not flat:shot(p,'06-mobile-win' if touch else '04-win')
 hit('again');advance(p);advance(p,260,slow)
 assert state(p)[:15]==s[:15] and state(p)[16]
 hit('next');assert state(p)[:2]==[0,'ready']
 p.reload();assert state(p)[15]==(0 if flat else 15)
 report[key]=rows;c.close()
 print('PASS',key,[a[2] for a in rows],flush=True)
def cases(b):
 c,p=page(b)
 tap(p,'audio');assert p.locator('#audio').text_content()=='声音 开'
 tap(p,'audio');tap(p,'go');advance(p);advance(p,69)
 p.evaluate("dispatchEvent(new Event('blur'))")
 a=state(p);advance(p,45);assert a==state(p) and a[1]=='pause'
 tap(p,'step');assert state(p)[2]==70
 p.keyboard.press('Period');assert state(p)[2]==71
 tap(p,'go');advance(p);advance(p,130);r=state(p)
 assert r[1:3]==['lost',111] and r[8]=='低于环底',r
 shot(p,'08-low');tap(p,'again');advance(p);advance(p,130)
 assert state(p)[:15]==r[:15] and state(p)[16]
 tap(p,'plus');assert state(p)[17]==55 and state(p)[12]==71
 tap(p,'ghost');assert p.locator('#ghost').text_content()=='轨迹 关'
 tap(p,'g1')
 for _ in range(8):p.keyboard.press('ArrowRight')
 p.keyboard.press('d');tap(p,'go');advance(p);advance(p,158)
 assert state(p)[8]=='着船过重' and state(p)[10:12]==[-8.1612,.3339],state(p)
 p.keyboard.press('r')
 p.locator('#cut').focus();p.keyboard.press('End')
 assert state(p)[12]==110 and p.locator('#plus').is_disabled()
 p.locator('#brake').focus();p.keyboard.press('End')
 assert state(p)[14]==130 and p.locator('#later').is_disabled()
 tap(p,'sooner');assert state(p)[14]==125
 report['controls']=True
 sizes=[(320,568),(375,812),(412,915),(768,1024),(844,390),(1024,768),(1366,768)]
 for w,h in sizes:
  p.set_viewport_size(dict(width=w,height=h))
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(w,h)
  bad=p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.id)")
  assert not bad,(w,h,bad)
  rect=p.locator('#stage').bounding_box()
  assert abs(rect['width']/rect['height']-20/11)<.002
 report['layouts']=sizes;c.close()
 c,p=page(b,lab=True);tap(p,'g4');p.select_option('#fan','-1')
 p.locator('#angle').focus();p.keyboard.press('End')
 assert p.locator('#degree').text_content()=='80°'
 assert p.locator('#tag').text_content()=='双响 · 绳长 4.1 米 · 3 环 · 2 鼓'
 shot(p,'09-lab');report['starter']=True;c.close()
def realtime(b):
 c=b.new_context(offline=True)
 p=c.new_page();p.set_default_timeout(7000)
 p.on('request',lambda q:traffic.append(q.url) if q.url.startswith(('http:','https:')) else None)
 p.on('pageerror',lambda e:errors.append(str(e)[:120]))
 p.goto((base/'reference/index.html').as_uri())
 p.keyboard.press('Space')
 p.wait_for_function("JSON.parse(document.querySelector('#stage').dataset.state)[2]>=6")
 p.keyboard.press('Space');a=state(p);p.wait_for_timeout(250)
 assert state(p)==a and a[1]=='pause' and a[2]>=6
 c.close();report['realtime']=True
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,channel='chrome',args=['--enable-unsafe-swiftshader'])
 report['versions']=[b.version,version('playwright'),platform.python_version()]
 try:realtime(b);cases(b);play(b);play(b,True);play(b,True,True)
 finally:b.close()
 assert not errors and not traffic,(errors,len(traffic))
 report.update(network_requests=len(traffic),uncaught_errors=len(errors))
 (out/'browser.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print('PASS all')
