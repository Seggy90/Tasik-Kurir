import gzip,shapely as S,numpy as np,pickle,json,struct,random,mapbox_earcut as ear
from math import *
from collections import defaultdict
B,R,G=[[(*row[:-1],S.from_wkb(row[-1])) for row in group] for group in json.load(gzip.open("map.json.gz"))];random.seed(7);pick=random.choice
tiles=defaultdict(list);key='Tanah'
def tri(a,b,c,color):tiles[key].append((a,b,c,color))
def quad(a,b,c,d,col):tri(a,b,c,col);tri(a,c,d,col)
def pt(p,h):return (p[0],h,p[1])
def edges(p):return zip(p,p[1:]+p[:1])
def top(p,h,c):
 if len(p)<3:return
 for i,j,k in ear.triangulate_float64(np.array(p,float),np.array([len(p)],np.uint32)).reshape(-1,3):tri(pt(p[i],h),pt(p[j],h),pt(p[k],h),c)
def wall(p,h,H,c):
 for a,b in edges(p):quad(pt(a,h),pt(b,h),pt(b,H),pt(a,H),c)
def strip(a,b,w,h,c,off=0):
 x,y=a;u,v=b;d=hypot(u-x,v-y)
 if d<.001:return
 dx=(y-v)/d;dy=(u-x)/d
 def f(p,t):return (p[0]+dx*t,h,p[1]+dy*t)
 i=off-w/2;j=off+w/2;quad(f(a,i),f(a,j),f(b,j),f(b,i),c)
def ring(x,y,r,n=10):return [(x+r*cos(i*tau/n),y+r*sin(i*tau/n)) for i in range(n)]
def cone(x,y,h,H,r,s,c,n=8):
 for (a,b),(d,e) in zip(edges(ring(x,y,r,n)),edges(ring(x,y,s,n))):
  tri(pt(a,h),pt(b,h),pt(e,H),c)
  if s:tri(pt(a,h),pt(e,H),pt(d,H),c)
def dome(x,y,h,r):
 for i in range(6):cone(x,y,h+r*sin(i*pi/12),h+r*sin((i+1)*pi/12),r*cos(i*pi/12),r*cos((i+1)*pi/12),0xe8c989,20)
 cone(x,y,h+r,h+r+2,.34,0,0xc58a36)
def coords(b):return list(b.exterior.coords)[:-1]
top([(-1000,-1000),(1000,-1000),(1000,1000),(-1000,1000)],-.14,0x9da67d)
for t,b in G:
 top(coords(b),-.105,0xd2c4a7 if 'landuse'in t else 0x80a45a)
 if t.get('leisure')=='park':
  p=coords(b.buffer(-6))
  for a,d in edges(p):strip(a,d,3,-.09,0xe4ceb2)
  strip((358,26),(444,49),3,-.08,0xe0c6a1);strip((410,5),(392,70),3,-.08,0xe0c6a1);top(ring(401,37,11,24),-.07,0xe0c6a1)
key='Jalan'
def line(p,w,h,c):
 for a,b in zip(p,p[1:]):strip(a,b,w,h,c)
 for a in p:top(ring(*a,w/2,8),h,c)
streets=[];parks=[];roadobs=[]
for k,name,w,l in R:
 p=list(l.coords);roadobs.append(l.buffer(w/2))
 if k in ['stream','river','drain','canal']:line(p,w,-.085,0x508f94);continue
 if k=='rail':
  line(p,3,.027,0x85776b)
  for a,b in zip(p,p[1:]):
   for off in [-.54,.54]:strip(a,b,.15,.048,0x382e28,off)
  continue
 streets.append([name,w,np.round(p,2).tolist()])
 line(p,w+(.44 if w<6 else 3),-.05,0xc2b7a2);line(p,w,0,0x505660 if w>5 else 0x797973)
 if w>=7:
  for a,b in zip(p,p[1:]):
   for o in [-1,1]:strip(a,b,.13,.012,0xd9d5c3,o*(w/2-.32))
  for d in np.arange(3,l.length-3,7):strip(l.interpolate(d).coords[0],l.interpolate(d+2.8).coords[0],.17,.014,0xffebba)
  for d in np.arange(6,l.length-2,14):
   x,y=l.interpolate(d).coords[0];a,b=l.interpolate(d+1).coords[0]
   for z in [-1,1]:parks.append((x+(b-y)*(w/2+1.9)*z,y-(a-x)*(w/2+1.9)*z))
json.dump(streets,open('Tasik/Data/jalan.json','w'),separators=(',',':'))
data=[]
for t,b in B:
 b=b.simplify(.19);p=coords(b);x,y=b.centroid.coords[0];key='Blok_%s_%s'%(int((x+1000)//250),int((y+1000)//250))
 name=t.get('name','');mos=name=='Masjid Agung';st=name=='Stasiun Tasikmalaya'
 levels=1 if b.area<105 else pick([1,2,2]) if b.area<360 else pick([2,2,3,4])
 if t.get('building:levels','').isdigit():levels=int(t['building:levels'])
 h=11 if mos else 6 if st else max(1,levels)*3.45+random.random()*.5
 data.append([t.get('src','OSM'),name,round(h,2),np.round(p,2).tolist()])
 c=0xfff5de if mos or st else pick([0xe6d4b6,0xcac4b8,0xfbf0d5,0xd1ddce,0xe7bc96,0xeae1ce,0xb9c8cc])
 roof=pick([0xba6046,0xc37250,0x9f503c,0x825045,0xbd7452,0x777e80,0x97503d,0xa58674])
 wall(p,-.15,h,c)
 top([(a+h*.44,d+h*.32) for a,d in p],-.112,0x626e52)
 if mos:
  top(p,h,c);wall(p,h-1,h,0xd5af59)
  dome(x,y,h,12)
  for a,d in p:
   u=x+(a-x)*.66;v=y+(d-y)*.66;dome(u,v,h,5)
   cone(a,d,0,30,2.25,1.25,c,12)
   for z in [8,17,26,30]:cone(a,d,z-1,z,1.65,2.5,0xdfb363,12);cone(a,d,z,z+.6,2.5,1.4,c,12)
   dome(a,d,30.6,1.7)
 elif len(p)==4 and b.area<460:
  a,d,e,f=p
  if dist(a,d)<dist(d,e):a,d,e,f=d,e,f,a
  def peak(a,d):return ((a[0]+d[0]+x)*.333333,h+min(3,sqrt(b.area)*.17),(a[1]+d[1]+y)*.333333)
  u,v=peak(a,f),peak(d,e)
  quad(pt(a,h),pt(d,h),v,u,roof);quad(pt(e,h),pt(f,h),u,v,roof);tri(pt(a,h),u,pt(f,h),roof);tri(pt(d,h),v,pt(e,h),roof)
 else:
  top(p,h,0x9e4331 if st else roof if b.area<400 else 0x99978e)
  if b.area>400:wall(p,h-.65,h+.18,0xcecbc1)
 for a,d in edges(p):
  L=dist(a,d)
  if L<4 or (b.area<50 and hypot(x,y)>300):continue
  def at(r,z,o=.045):
   dx=(d[0]-a[0])/L;dy=(d[1]-a[1])/L
   return (a[0]+dx*r-dy*o,z,a[1]+dy*r+dx*o)
  # offset to exterior
  sign=-1 if b.exterior.is_ccw else 1
  for j in range(3 if mos else min(5,levels) if not st else 1):
   z=j*3.45+1
   n=max(1,int(L/3.8)) if hypot(x,y)<360 or st else 1
   for i in range(n):
    q=(i+.18)*L/n;r=(i+.82)*L/n
    quad(at(q,z,.06*sign),at(r,z,.06*sign),at(r,z+1.65,.06*sign),at(q,z+1.65,.06*sign),0x305458 if mos else 0x435969)
  if (levels>1 or st) and hypot(x,y)<520:
   quad(at(0,3.3,0),at(L,3.3,0),at(L,3,sign*.85),at(0,3,sign*.85),pick([0xb84b36,0x367b78,0xd99d3e,0xe3dbc2]) if not mos else 0xdab865)
json.dump(data,open('Tasik/Data/bangunan.json','w'),separators=(',',':'))
key='Pepohonan'
tree=S.STRtree([b for t,b in B]+roadobs)
parks+=[(random.uniform(-995,995),random.uniform(-995,995)) for _ in range(2700)]
parks+=list(G[0][1].buffer(-3).exterior.interpolate(float(i)).coords[0] for i in range(0,340,8))
for x,y in parks:
 if max(abs(x),abs(y))>995 or len(tree.query(S.Point(x,y),predicate='dwithin',distance=.85)):continue
 r=random.uniform(1.5,3.6);h=r*1.86
 cone(x,y,-.14,h,.24,.14,0x745a42,5);c=pick([0x548048,0x668f42,0x769741,0x40795b,0x46754b])
 cone(x,y,h-r*.72,h,.2,r,c,6);cone(x,y,h,h+r*.94,r,0,c,6)
 top(ring(x+h*.44,y+h*.32,r,7),-.061,0x586844)
# Interpretasi pos Taman Kota di koridor HZ, bukan pengukuran tapak.
key='Pos_Taman_Kota'
def booth(w,d,h,H,c):
 p=[(-6+a*.84-b*.54,22+a*.54+b*.84) for a,b in [(-w,-d),(-w,d),(w,d),(w,-d)]]
 wall(p,h,H,c);top(p,H,c)
booth(3,2,-.13,.8,0x24437b)
booth(3,2,.8,1.1,0xf3c640)
booth(3,2,1.1,2.65,0x426475)
booth(3,2,2.65,3.25,0x24437b)
booth(3.45,2.45,3.25,3.52,0xece3d4)
for a in [-2.9,-1,1,2.9]:
 for d in [-2,2]:cone(-6+a*.84-d*.54,22+a*.54+d*.84,0,3.3,.15,.15,0xe9e6d6)

# export
doc=dict(asset=dict(version='2.0',generator='Tasik • AEQD',copyright='© OpenStreetMap contributors ODbL, Microsoft CDLA Permissive 2.0'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1))],bufferViews=[],accessors=[])
buf=bytearray();web=open('tris','wb')
def acc(a,typ,comp=5126):
 i=len(doc['accessors']);d=dict(bufferView=i,componentType=comp,count=len(a),type=typ)
 if comp==5121:d['normalized']=True
 else:d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
 doc['accessors'].append(d);doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes));buf.extend(a.tobytes());return i
for name,T in tiles.items():
 v=np.array([t[:3] for t in T],dtype='f');co=np.array([t[3] for t in T])
 n=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);flip=n[:,1]<0;v[flip]=v[flip,::-1];n[flip]*=-1
 n/=np.maximum(1e-8,np.linalg.norm(n,axis=1)[:,None])
 n[np.linalg.norm(n,axis=1)<.5]=[0,1,0]
 rgb=((co[:,None]>>[16,8,0])&255)
 light=.73+.27*np.maximum(0,n@[-.51,.79,-.34])
 baked=(rgb*light[:,None]).astype('uint8')
 raw=np.zeros((len(T),22),np.uint8);raw[:,:18]=np.rint(v*[32,512,32]).astype('<i2').reshape(-1,9).view('uint8');raw[:,18:21]=baked;web.write(raw.tobytes())
 colors=np.column_stack([np.round(255*(rgb/255)**2.2),np.full(len(T),255)]).astype('uint8')
 a=dict(POSITION=acc(v.reshape(-1,3),'VEC3'),NORMAL=acc(n.repeat(3,0),'VEC3'),COLOR_0=acc(colors.repeat(3,0),'VEC4',5121))
 i=len(doc['meshes']);doc['meshes'].append(dict(name=name,primitives=[dict(attributes=a,material=0)]));doc['nodes'].append(dict(mesh=i,name=name));doc['scenes'][0]['nodes'].append(i)
web.close();doc['buffers']=[dict(byteLength=len(buf))]
s=json.dumps(doc).encode();s+=b' '*(-len(s)%4)
open('Tasik/Pusat.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(buf),len(s),0x4E4F534A)+s+struct.pack('<II',len(buf),0x004e4942)+buf)
print(len(buf),sum(map(len,tiles.values())))
