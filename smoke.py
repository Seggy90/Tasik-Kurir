from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=['--no-sandbox','--disable-webgl'])
 t=b.new_page(viewport={'width':390,'height':800},is_mobile=True,has_touch=True)
 t.on('pageerror',lambda e:print('ERR',e));t.set_default_timeout(10000)
 t.add_init_script('''window.requestAnimationFrame=cb=>window.step=cb;window.time=performance.now();window.tick=n=>{for(let i=0;i<n;i++)step(time+=100)}''')
 t.goto('file://'+os.path.abspath('Tasik-Kurir.html'))
 t.wait_for_function('window.step!==undefined',polling=50)
 def click(sel):t.evaluate("s=>document.querySelector(s).click()",sel)
 click('#start');t.evaluate('tick(1)')
 t.keyboard.down('d');t.evaluate('tick(4)');t.keyboard.up('d');print(t.inner_text('aside'));click('#assist')
 for k in range(3):
  t.keyboard.down('w');states=[]
  for i in range(90):
   t.evaluate('tick(10)');info=t.inner_text('aside')
   if 'merah' in info and 'red' not in states:states.append('red')
   if '• 0 M' in info:break
  t.keyboard.up('w');t.keyboard.down('s');t.evaluate('tick(20)');t.keyboard.up('s')
  print(k,i,t.inner_text('aside'),states)
  assert t.is_visible('#give')
  click('#give')
  for _ in range(7):
   if not t.is_visible('#phone'):break
   click('#choices button')
  t.evaluate("tick(2)")
 print(t.inner_text('aside'));assert '40.000' in t.inner_text('aside')
