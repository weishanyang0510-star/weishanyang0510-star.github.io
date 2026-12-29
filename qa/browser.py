"""Black-box play using Chrome inputs. A reproducible frame clock controls time, never game state."""
import json,sys,platform
from pathlib import Path
from importlib.metadata import version
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'ui-results'
out.mkdir(exist_ok=True,parents=True)
routes=json.loads((root/'qa/routes.json').read_text())
report={};fail=[];external=[]
clock="""(()=>{let t=0,Q=[];window.requestAnimationFrame=cb=>Q.push(cb);
window.nextFrame=()=>{t+=100;for(let cb of Q.splice(0))cb(t)}})()"""
def state(p):
 data=p.locator('#chart').get_attribute('data-state').split('/')
 return [data[0]]+list(map(int,data[1:]))
def frames(p,n):
 p.evaluate("n=>{for(let i=0;i<n;i++){window.nextFrame();if(!document.querySelector('#chart').dataset.state?.startsWith('live/'))break}}",n)
def tap(p,id,touch=False):
 a=p.locator('#'+id).bounding_box()
 (p.touchscreen.tap if touch else p.mouse.click)(a['x']+a['width']/2,a['y']+a['height']/2)
def shot(p,s):p.screenshot(path=out/(s+'.png'),full_page=True)
def page(b,size=(1240,830),touch=False,flat=False,starter=False):
 c=b.new_context(viewport=dict(width=size[0],height=size[1]),offline=True,has_touch=touch)
 c.add_init_script(clock)
 if flat:c.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('off')}});let old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='2d'?old.call(this,k,...a):null}""")
 p=c.new_page();p.set_default_timeout(7500)
 p.on('pageerror',lambda e:fail.append(str(e)[:150]))
 p.on('request',lambda r:external.append(r.url) if r.url.startswith(('http:','https:')) else None)
 p.goto((root/('starter' if starter else 'reference')/'index.html').as_uri())
 p.evaluate("nextFrame()")
 assert p.locator('#tech').text_content()==('Canvas 2D' if flat else 'Three.js'),fail
 return c,p
def campaign(b,name,touch=False,flat=False):
 c,p=page(b,(360,740) if touch else (1240,830),touch,flat)
 click=lambda i:tap(p,i,touch)
 plan=routes['south' if name=='south' else 'north']
 dt=2 if flat else 4
 click('pace')
 if dt==4:click('pace')
 if name=='north':shot(p,'01-ready')
 wave=[]
 for w,actions in enumerate(plan):
  for item in actions.split():
   k=item[0]
   if len(item)>1:
    if touch:click('p'+item[1])
    else:p.keyboard.press(item[1])
   if touch:click({'a':'b0','b':'b1','c':'b2','u':'up','g':'gate'}[k])
   else:p.keyboard.press(k)
  if name=='south' and w==4:shot(p,'05-mobile')
  if w==0 and name=='north':shot(p,'02-build')
  if touch:click('run')
  else:p.keyboard.press('Space')
  assert state(p)[0]=='live',(w,state(p))
  if w==0:
   frames(p,10);assert state(p)[2]==dt*30,state(p)
   click('run');prev=state(p);frames(p,8)
   assert state(p)==prev and prev[0]=='pause'
   assert all(p.locator('#'+i).is_disabled() for i in ('gate','up','sell','b0','b1','b2'))
   click('run')
  if w==6 and not flat:
   frames(p,31);shot(p,'06-touch' if touch else '03-last')
  frames(p,350)
  cur=state(p);wave.append(cur)
  expected=[681,637,929,731,1260,794,1535] if name=='south' else [681,665,908,775,1351,747,1572]
  assert cur[0]==('won' if w==6 else 'plan') and cur[2]==expected[w] and cur[3:7]==[10,[71,55,66,76,84,124,160][w],[8,22,36,58,78,104,134][w],0],cur
 assert cur[9:]==([41,135,1872,7936,947] if name=='south' else [42,140,1976,7811,968])
 report[name]=wave
 if name=='north':
  shot(p,'04-won');p.reload()
  assert p.evaluate("localStorage.getItem('weir-hp')")=='10'
 elif flat:shot(p,'07-flat')
 click('reset');click('reset')
 assert state(p)[:7]==['plan',1,0,10,170,0,0]
 c.close();print('PASS',name,wave[-1],flush=True)
def cases(b):
 c,p=page(b)
 tap(p,'p1');tap(p,'b0');tap(p,'up');assert state(p)[4]==83
 tap(p,'sell');assert state(p)[4]==143
 tap(p,'audio');assert p.locator('#audio').text_content()=='声音 开'
 tap(p,'audio');tap(p,'run');frames(p,2)
 p.evaluate("dispatchEvent(new Event('blur'))");assert state(p)[0]=='pause'
 tap(p,'reset');tap(p,'reset')
 tap(p,'run');frames(p,270);assert state(p)[:7]==['plan',2,786,2,170,0,8]
 tap(p,'run');frames(p,200);assert state(p)[:7]==['lost',2,412,0,170,0,10]
 report['lost']=state(p);shot(p,'08-lost');tap(p,'run')
 assert state(p)[0]=='plan' and state(p)[3]==10
 report['layouts']=[]
 for w,h in [(320,568),(360,740),(390,844),(768,1024),(844,390),(980,760),(1366,768)]:
  p.set_viewport_size(dict(width=w,height=h))
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(w,h)
  bad=p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.id)")
  assert not bad,(w,h,bad)
  assert abs(p.locator('#chart').bounding_box()['width']/p.locator('#chart').bounding_box()['height']-1.6)<.003
  report['layouts'].append([w,h])
 c.close()
 c,p=page(b,starter=True)
 p.locator('#w').focus();p.keyboard.press('End');tap(p,'gate')
 assert '30 艘' in p.locator('#report').text_content() and '南闸' in p.locator('#which').text_content()
 p.locator('#distance').focus();p.keyboard.press('ArrowRight')
 assert '194' in p.locator('#val').text_content()
 shot(p,'09-lab');c.close();report['starter']=True;report['controls']=True
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,channel='chrome',args=['--enable-unsafe-swiftshader'])
 report['versions']=[b.version,version('playwright'),platform.python_version()]
 try:cases(b);campaign(b,'north');campaign(b,'south',True);campaign(b,'flat',True,True)
 finally:b.close()
 assert not fail and not external,(fail,len(external))
 report.update(network_requests=len(external),uncaught_errors=len(fail))
 (out/'browser.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print('PASS all')
