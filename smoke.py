"""WebGL checkpoint. Exercise UI and state at fixed time steps after pack.py.
The first frame renders on the GPU. Subsequent state tests skip GPU submission.
Only the temporary HTML copy gets fixture controls for arrival and crashes.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
html = (root / 'Tasik-Kurir.html').read_text()
anchor = 'requestAnimationFrame(frame)}'
assert html.count(anchor) == 1
fixture = """window.qa={
 state:()=>({impacts:bumps35.count,speed,steer8,wobble8,heading,gear,fallen,engine,view,stage,done,remaining,
 money:account.money,stars:account.stars,rideModel,contract:contract?.name,clock,
 red:arms.some(a=>a.state===0),green:arms.some(a=>a.state===2)}),
 skipDraw:()=>{r.render=()=>{}},
 arrive:()=>{bike.position.copy(target.position);bike.position.y=0;speed=0;release()},
 corner:()=>{speed=16;turnR=true;steer8=-1},
 collision:()=>{
  release();speed=9
  const dir=new T.Vector3(-Math.sin(heading),0,-Math.cos(heading))
  const obstacle=traffic[0];obstacle.dir=dir;closeCars35.splice(0,closeCars35.length,obstacle)
  obstacle.van.position.copy(bike.position).addScaledVector(dir,obstacle.halfLength+.96)
 },
 steering:()=>{
  const sample=(x,v,n)=>{
   release();let rate
   for(let i=0;i<n;i++)rate=steerStep8(.25/n,x,v)
   return rate
  }
  const rates=[sample(.5,4,15),sample(1,4,15),sample(1,16,15),sample(1,4,5)]
  steerStep8(.25,0,4);rates.push(steer8);release()
  return rates
 },
 }
 """
with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
    entry = Path(temp) / 'qa.html'
    entry.write_text(html.replace(anchor,fixture+anchor))
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
        args=['--enable-unsafe-swiftshader','--no-sandbox'])
    for mobile in (True,False):
        t = browser.new_page(viewport={'width':390 if mobile else 960,'height':844 if mobile else 540},
                             has_touch=mobile,is_mobile=mobile)
        errors = []
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.on('console',lambda m:errors.append(m.text[:180]) if m.type=='error' else None)
        t.add_init_script("""window.requestAnimationFrame=cb=>window.step=cb;
        window.time=performance.now();window.tick=n=>{while(n--)step(time=Math.max(time,performance.now())+100)}""")
        t.goto(entry.as_uri())
        t.wait_for_function("window.qa!==undefined",polling=100,timeout=40000)
        def click(id):
            t.evaluate("s=>document.querySelector(s).click()",id)
        def tick(n=1):
            return t.evaluate("n=>{tick(n);return qa.state()}",n)
        click('#start')
        initial=tick()
        t.evaluate("qa.skipDraw()")
        assert initial['speed']==0 and t.is_visible('#wheel')
        assert tick(2)['remaining']==initial['remaining']
        click('#greet')
        assert t.is_visible('#phone')
        click('#closeTalk')
        box=t.locator('#wheel').bounding_box()
        t.mouse.move(box['x']+box['width']*.81,box['y']+box['height']/2)
        t.mouse.down()
        moved=tick(2)
        assert moved["heading"] < initial["heading"],(moved,initial,box,errors)
        t.mouse.up()
        t.keyboard.down('Space')
        t.keyboard.press('Shift')
        t.keyboard.up('Space')
        assert tick()['gear']==2
        t.keyboard.down('w')
        assert tick(4)['speed']>0
        t.keyboard.up('w')
        t.keyboard.down('s')
        assert tick(6)['speed']==0
        t.keyboard.up('s')
        for i in (1,2,3,0):
            click('#camera5')
            assert tick()['view']==i
        for _ in range(5):
            click('#season')
            tick()
        half, full, fast, coarse, released = t.evaluate('qa.steering()')
        assert abs(half * 2 - full) < .001 and fast < full
        assert abs(coarse - full) < .001 and 0 < released < .06
        t.evaluate('qa.corner()')
        turn = tick()
        assert turn['wobble8'] > 0 and not turn['fallen']
        t.evaluate('qa.collision()')
        hit = tick()
        assert hit['impacts'] == turn['impacts'] + 1 and hit['speed'] == 0
        assert hit['fallen'] and hit['engine']
        recovered = tick(25)
        assert not recovered['fallen'] and recovered['engine']
        click('#service5')
        click('#cast button')
        click('#cast button')
        assert tick()['contract']
        t.evaluate('qa.arrive()')
        tick()
        click('#give')
        t.fill('#cast input','1')
        click('#cast button')
        assert t.is_visible('#cast input')
        t.fill('#cast input','3000')
        click('#cast button')
        click('#cast button')
        assert tick()['money']>initial['money']
        for stage in range(3):
            t.evaluate('qa.arrive()')
            assert tick()['stage']==stage
            click('#give')
            for _ in range(7):
                if not t.is_visible('#phone'):break
                click('#choices button')
        assert tick()['done']
        click('#give')
        assert not tick()['done']
        click('#exit')
        assert t.is_visible('#menu')
        assert not errors,errors
        print('PASS', '390x844 mobile emulation' if mobile else '960x540 desktop')
        t.close()
    browser.close()
