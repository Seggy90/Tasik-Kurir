import gzip,base64,json
s=open('game.html').read()
p=open('scooter.js').read()+'\n'+open('game.js').read().replace("roads=await (await fetch('jalan.json')).json()","roads="+open('Tasik/Data/jalan.json').read()+";")
s=s.replace('<script src="scooter.js"></script>','')
i=p.index('let res=await fetch("./map.bin")');j=p.index('let s=new Int16Array',i)
p=p[:i]+'''let raw=await new Response(new Blob([Uint8Array.from(atob("'''+base64.b64encode(gzip.compress(open('tris','rb').read(),5)).decode()+'''"),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
'''+p[j:]
i=p.index('[roads,buildings]=await');j=p.index('scene.add(new T.AmbientLight',i)
p=p[:i]+'roads='+open('Tasik/Data/jalan.json').read()+';buildings='+open('Tasik/Data/bangunan.json').read()+';\n'+p[j:]
s=s.replace('<script src="three.js"></script><script src="game.js"></script>','<script>/*'+open('MIT').read()+'*/\n'+open('three.js').read()+'</script><script>\n'+p+'</script>').replace('<a href="./">Galeri</a> · ','').replace('href="./">Lihat galeri','href="#ringan" onclick="location.hash=&quot;ringan&quot;;location.reload()">Mode ringan')
from pathlib import Path
for path in [Path('faces.jpg'),Path('shops.jpg'),*Path('voice').glob('*.mp3')]:
 mime='image/jpeg' if path.suffix=='.jpg' else 'audio/mpeg'
 s=s.replace(str(path),'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode())
open('Tasik-Kurir.html','w').write(s)
