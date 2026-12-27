import gzip,base64
s=open('page').read().replace('/* LICENSE */','/*'+open('MIT').read()+'*/').replace('ROUTE',open('Tasik/Data/rute.json').read()).replace('DATA',base64.b64encode(gzip.compress(open('tris','rb').read(),5)).decode()).replace('\nLIB\n','\n'+open('three.js').read()+'\n')
open('Tasik-Kurir.html','w').write(s)
