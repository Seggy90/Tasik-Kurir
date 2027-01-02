"""Uji senggolan WebGL dari berkas lokal. Fixture hanya ada di halaman uji."""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
tests = r"""(()=>{
 const check=(a,x)=>{if(!a)throw Error(x+' '+JSON.stringify([speed,bumps35,engine,fallen]))}
 const p=bike.position.clone(),dir=new T.Vector3(-Math.sin(heading),0,-Math.cos(heading))
 const output=[]
 const reset=()=>{
  release();restore();speed=0;bike.position.copy(p);closeCars35.length=closePeople35.length=0;clock+=2;touching35.clear()
 }
 const hit=(v,n,ratio)=>{
  reset();speed=n;gas=true;throttle35=1
  const side=new T.Vector3(dir.z,0,-dir.x)
  const a={...v,dir,van:{position:p.clone().addScaledVector(dir,v.halfLength+.95)}}
  closeCars35.push(a);let count=bumps35.count
  for(let i=0;i<30;i++){
   clock+=.1;drive(.1)
   check(a.van.position.clone().sub(bike.position).dot(dir)>=v.halfLength+.94999,'tembus '+n)
   if(!i)check(speed===0&&fallen===(n>=4)&&engine,'stop '+n)
   if(i===5&&n>=4)check(dad48.visible&&Math.abs(bike.rotation.z)>1&&Math.abs(dad48.rotation.z)>1,'fall')
   if(i===20&&n>=4)check(dad48.visible&&Math.abs(dad48.rotation.z)<.2,'rise')
  }
  check(!fallen&&!dad48.visible&&engine&&Math.abs(bike.rotation.z)<.01,'remount')
  check(bumps35.count===count+1,'repeat')
  gas=false;reverseHeld=true
  for(let i=0;i<5;i++){clock+=.1;drive(.1)}
  check(backing&&bike.position.distanceTo(p)>.15,'escape')
  reverseHeld=false
  reset();speed=n;gas=true;throttle35=1
  // Sudut belakang kendaraan memberi ruang untuk meluncur ke samping.
  a.van.position.copy(p).addScaledVector(dir,v.halfLength+.824).addScaledVector(side,v.halfWidth+.255)
  closeCars35.push(a);count=bumps35.count
  drive(1/120)
  check(bumps35.count===count+1&&engine,'impact')
  if(n>=4){
   check(fallen&&speed===0,'benturan sudut')
   for(let i=0;i<30;i++){clock+=.1;drive(.1)}
   check(!fallen&&engine,'bangun')
   return
  }
  check(!fallen&&Math.abs(speed/n-ratio)<.02,'bump '+n)
  check(gap35(a,bike.position,dir)>=-1e-8,'slide '+n)
  a.van.position.addScaledVector(side,5)
  check($('info').textContent.includes('Paket goyang'),'HUD')
  const box=id=>$(id).getBoundingClientRect(),hud=box('info')
  for(const id of ['gas','brake','left6','right6']){
   let b=box(id);check(hud.width>0&&b.width>0&&hud.bottom<b.top,'overlap '+id)
  }
  output.push([n,speed,hud.width,$('info').scrollWidth])
  for(let i=0;i<98;i++){clock+=1/120;drive(1/120)}
  check(speed>=n-.1&&!fallen&&bumps35.count===count+1,'restore')
 }
 hit(traffic.find(v=>v.moto),3,.65)
 hit(traffic.find(v=>v.moto),5,.35)
 hit(traffic.find(v=>v.moto),10,.35)
 stage=1;rice=true
 hit(traffic.find(v=>v.private&&!v.moto),11,.35)
 check(bumps35.loss===500,'rice')
 hit(traffic.find(v=>v.no),9,.35)
 reset()
 const w=walkers[0]
 closePeople35.push(w);w.m.position.copy(p).addScaledVector(dir,1.1)
 speed=8;drive(1/120)
 check(speed<2.4&&w.alert35>clock&&!fallen,'walk')
 brake=true;drive(.1);check(!bumps35.extra,'brake')
 reset();reverseHeld=true;const start=bike.position.clone()
 for(let j=0;j<5;j++)drive(.1)
 check(backing&&bike.position.distanceTo(start)>.15,'reverse')
 reverseHeld=false;reset()
 const person=walkers.find(v=>!v.noPath&&!v.mid62&&v!==w)
 animateCars(.02)
 bike.position.copy(person.m.position).addScaledVector(dir,-3);speed=9
 animateCars(.02);animateCars(.04)
 check(person.alert35>clock&&Math.abs(person.dodge35)>0,'dodge')
 speed=0;remaining=200;animateCars(.02)
 check(nearby&&!$('greet').hidden,'sapa')
 $('greet').click();check(talking,'greet');closeTalk()
 const money=account.money;remaining=0;damage=0;let loss=bumps35.loss;deliver()
 check(stage===2&&account.money-money===17000-loss,'deliver')
 check(loss===1000,'rice loss')
 return output
})()"""
script = (root / 'game.js').read_text()
anchor = 'if(first45){first45=false;startup45?.finish();requestAnimationFrame(frame)}'
assert script.count(anchor) == 1
script = script.replace('quickStart53(window.location?.hash)',
                        'quickStart53(window.location?.hash);if(!mode){run(true);if(foot48)mount48.onclick()}')
script = script.replace(anchor, 'if(first45){first45=false;startup45?.finish();window.testImpact=()=>'+tests+'}')


def local(route):
    path = urlsplit(route.request.url)
    if path.netloc != 'local.test':
        return route.abort()
    name = path.path.lstrip('/')
    if name == 'game.js':
        return route.fulfill(body=script, content_type='application/javascript')
    file = root / name
    if not file.exists() and name in ('jalan.json', 'bangunan.json'):
        file = root / 'Tasik' / 'Data' / name
    if '..' in path.path.split('/') or not file.is_file():
        return route.fulfill(status=404)
    route.fulfill(path=file)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
        args=['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'])
    for mobile in (True, False):
        page = browser.new_page(
            viewport={'width': 844 if mobile else 1024, 'height': 390 if mobile else 640},
            has_touch=mobile, is_mobile=mobile,
            user_agent='Mozilla/5.0 (Linux; Android 14) Mobile' if mobile else 'Desktop')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*', local)
        page.goto('http://local.test/game.html'+('#ringan' if mobile else ''), wait_until='domcontentloaded')
        page.wait_for_function('!!window.testImpact', timeout=180000, polling=300)
        result = page.evaluate('window.testImpact()')
        assert not errors, errors
        print('PASS', 'HP landscape' if mobile else 'Desktop', result)
        page.close()
    browser.close()
