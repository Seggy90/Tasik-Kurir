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
def mosque(x,y):
 cream=0xffefd0;gold=0xe3ac4a;dark=0x1c4447;stone=0xe2d3b7;green=0x26746f
 def loc(u,v):return (x+.916*u-.402*v,y+.402*u+.916*v)
 def rect(w,d,base,H,c,u=0,v=0):
  poly=[loc(u+a,v+b) for a,b in [(-w,-d),(w,-d),(w,d),(-w,d)]]
  wall(poly,base,H,c);top(poly,H,c)
 def post(a,b,z,h,r,s,c,n=16):
  cone(a,b,z,h,r,s,c,n)
  if s:top(ring(a,b,s,n),h,c)
 def cup(a,b,z,r):
  for k in range(13):
   f=k/13*pi*.5;g=(k+1)/13*pi*.5
   cone(a,b,z+r*.81*sin(f),z+r*.81*sin(g),r*cos(f),r*cos(g),0xecd39a if k>0 else gold,48)
  for j in range(24):
   ang=j*tau/24
   def rib(t,A):return (a+(r+.056)*cos(t)*cos(A),z+(r+.056)*.81*sin(t),b+(r+.056)*cos(t)*sin(A))
   for k in range(12):
    f=k*pi/24;g=f+pi/24
    quad(rib(f,ang),rib(g,ang),rib(g,ang+.015),rib(f,ang+.015),gold)
  h=z+r*.81
  post(a,b,h-.12,h+.52,.12*r,.04*r,gold)
  post(a,b,h+.5,h+2.5,.12,0,0xb77e25)
  for i in range(3):post(a,b,h+.6+i*.38,h+.93+i*.38,.21-i*.03,.12,gold)
 for i in range(5):rect(27.4-i*.28,24.5-i*.28,i*.17-.1,i*.17+.17,stone)
 rect(23,20,.82,10.8,dark)
 for z in [1,5.65,10.3]:
  rect(25.5,22.5,z-.18,z+.12,cream);rect(25.8,22.8,z+.12,z+.26,gold)
 for k in range(4):
  W=25 if k%2==0 else 22;D=22 if k%2==0 else 25
  def point(u,v,h):
   a,b=loc(*[(u,v),(-v,u),(-u,-v),(v,-u)][k]);return (a,h,b)
  count=11 if k%2==0 else 9;L=W*2/count
  for j in range(count):
   u=-W+L*j
   a,_,b=point(u,D,0)
   for z in [1.26,5.91]:
    post(a,b,z,z+3,.36,.32,cream,8);post(a,b,z,z+.57,.48,.43,stone,8);post(a,b,z+2.26,z+2.52,.33,.53,gold,8)
    def arc(i,hh=0,offset=0):
     t=i/16*pi;return point(u+L/2-(L/2-.31)*cos(t),D+.31+offset,z+2.5+1.52*sin(t)**1.3+hh)
    for i in range(16):
     p1,p2=arc(i),arc(i+1)
     quad(p1,p2,(p2[0],z+4.36,p2[2]),(p1[0],z+4.36,p1[2]),cream)
     quad(arc(i,0,.05),arc(i+1,0,.05),arc(i+1,.125,.05),arc(i,.125,.05),gold)
    if z>2:quad(point(u,D,z),point(u+L,D,z),point(u+L,D,z+.63),point(u,D,z+.63),green)
  for i in range(-3,4):
   a,_,b=point(i*1.9,D+2,0);post(a,b,.4,7.8,.28,.25,cream,10)
  for z,w,h,c in [(7.7,6.65,8.1,gold),(8.1,6.92,8.45,cream)]:
   quad(point(-w,D+2.75,z),point(w,D+2.75,z),point(w,D+2.75,h),point(-w,D+2.75,h),c)
   quad(point(-w,D+2.75,h),point(w,D+2.75,h),point(w,D,h),point(-w,D,h),c)
 rect(25.25,22.25,10.54,11.1,cream)
 rect(16,16,11,12.3,green);rect(16.3,16.3,12.3,12.68,stone)
 post(x,y,12.6,15,14,14,cream,48)
 for j in range(40):
  ang=j*tau/40
  def q(a,h):return x+14.06*cos(a),h,y+14.06*sin(a)
  quad(q(ang,12.9),q(ang+.104,12.9),q(ang+.104,14.65),q(ang,14.65),dark)
 post(x,y,14.88,15.28,14,14.55,gold,48);cup(x,y,15.3,14.32)
 for u in [-1,1]:
  for v in [-1,1]:
   a,b=loc(17*u,15*v);post(a,b,11,12.1,5.6,5.55,stone);cup(a,b,12,5.48)
   a,b=loc(25*u,22*v)
   for low,hi,R,r,c in [(0,2,2.85,2.6,stone),(2,11,2.48,2.1,cream),(11,25,2.1,1.42,cream),(25,32,1.4,1.2,cream),(32,34,1.18,1.18,green)]:
    post(a,b,low,hi,R,r,c)
   for h,r in [(10,2.2),(19,1.87),(25,1.55),(30,1.4),(34,1.22)]:
    post(a,b,h-.85,h,r,r+.78,stone);post(a,b,h,h+.2,r+.78,r+.78,gold);post(a,b,h+.2,h+.55,r+.73,r+.73,green)
   for j in range(8):
    ang=tau*j/8
    for h,H,r1,r2 in [(11.3,18,2.17,1.85),(19.6,24,1.76,1.53),(25.6,29,1.44,1.34)]:
     def q(ang,r,h):return (a+r*cos(ang),h,b+r*sin(ang))
     quad(q(ang,r1,h),q(ang+.2,r1,h),q(ang+.2,r2,H),q(ang,r2,H),green)
   cup(a,b,34.5,1.96)
 # tiled forecourt, reflecting basin and planted beds
 for v in [-12,12]:
  rect(5.3,5.4,.0,.24,stone,36,v);rect(5,5,.24,.3,0x688445,36,v)
 a,b=loc(37,0)
 for H,r,c in [(.4,5.8,stone),(.44,5.36,0x449997),(.87,2.25,cream),(1.26,1.05,green),(2.3,.35,stone)]:post(a,b,-.06,H,r,r,c,32)
 for i in range(16):
  t=tau*i/16
  post(a+cos(t)*3.7,b+sin(t)*3.7,.44,.95,.105,.04,0xe3f3ed,6)

corridor=S.union_all([S.LineString([(a,b) for a,b,n in leg]) for leg in json.load(open('Tasik/Data/rute.json'))]+[l for k,n,w,l in R if 'Tentara Pelajar' in n]).buffer(31)
S.prepare(corridor)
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
 if mos:
  mosque(x,y);continue
 detailed=S.intersects(corridor,b)
 wall(p,-.15,h,c)
 if detailed:
  for a0,d0 in edges(p):
   aa,dd=[(xx+(xx-x)*.084,yy+(yy-y)*.084) for xx,yy in [a0,d0]]
   quad(pt(a0,h),pt(d0,h),pt(dd,h),pt(aa,h),0x655446)
   quad(pt(aa,h),pt(dd,h),pt(dd,h-.17),pt(aa,h-.17),0x7b4932)
 if len(p)==4 and b.area<460:
  a,d,e,f=[(xx+(xx-x)*.084,yy+(yy-y)*.084) for xx,yy in p] if detailed else p
  if dist(a,d)<dist(d,e):a,d,e,f=d,e,f,a
  def peak(a,d):return ((a[0]+d[0]+x)*.333333,h+min(3,sqrt(b.area)*.17),(a[1]+d[1]+y)*.333333)
  u,v=peak(a,f),peak(d,e)
  quad(pt(a,h),pt(d,h),v,u,roof);quad(pt(e,h),pt(f,h),u,v,roof);tri(pt(a,h),u,pt(f,h),roof);tri(pt(d,h),v,pt(e,h),roof)
 else:
  top(p,h,0x9e4331 if st else roof if b.area<400 else 0x99978e)
  if b.area>400:wall(p,h-.65,h+.18,0xcecbc1)
 for a,d in edges(p):
  L=dist(a,d)
  if L<4 or (not detailed and b.area<50 and hypot(x,y)>300):continue
  def at(r,z,o=.045):
   dx=(d[0]-a[0])/L;dy=(d[1]-a[1])/L
   return (a[0]+dx*r-dy*o,z,a[1]+dy*r+dx*o)
  # offset to exterior
  sign=-1 if b.exterior.is_ccw else 1
  for j in range(3 if mos else min(5,levels) if not st else 1):
   z=j*3.45+1
   n=max(1,int(L/3.8)) if detailed or hypot(x,y)<360 or st else 1
   for i in range(n):
    q=(i+.18)*L/n;r=(i+.82)*L/n
    quad(at(q,z,.06*sign),at(r,z,.06*sign),at(r,z+1.65,.06*sign),at(q,z+1.65,.06*sign),0x305458 if mos else 0x435969)
    if (detailed and j<2) or (abs(x)<180 and abs(y)<220):
     for u in (q,(q+r)/2,r):quad(at(u-.045,z,.118*sign),at(u+.045,z,.118*sign),at(u+.045,z+1.7,.118*sign),at(u-.045,z+1.7,.118*sign),0xeae7da)
     quad(at(q-.12,z,.28*sign),at(r+.12,z,.28*sign),at(r+.12,z-.155,.28*sign),at(q-.12,z-.155,.28*sign),0xddd5bc)
  if detailed:
   def front(q,r,z,H,off,col):quad(at(q,z,off*sign),at(r,z,off*sign),at(r,H,off*sign),at(q,H,off*sign),col)
   trim=[0x27665f,0xb65138,0x88502f,0x385467,0xd68a2d][int(abs(x+y))%5]
   front(0,L,.05,.38,.08,0x80756b)
   front(0,L,h-.41,h-.16,.14,trim)
   if L>4.6:
    center=(int(L/3.8)//2+.5)*L/max(1,int(L/3.8))
    front(center-1.05,center+1.05,.05,2.8,.145,0x443a31)
    front(center-.88,center+.88,.18,2.64,.20,0x314b55)
    front(center-.05,center+.05,.1,2.65,.29,0xe9e0ce)
    front(center-.14,center+.14,1.16,1.26,.35,0xe9c270)
    quad(at(0,3.21,.13*sign),at(L,3.21,.13*sign),at(L,2.88,1.25*sign),at(0,2.88,1.25*sign),trim)
    front(0,L,2.65,2.89,1.25,trim)
    front(0,L,2.67,2.73,1.3,0xffebc9)
    for xx in [.14,L-.14]:front(xx-.092,xx+.092,.01,2.92,1.18,0xede0c8)
    if levels>1:
     quad(at(0,3.57,0),at(L,3.57,0),at(L,3.57,1.17*sign),at(0,3.57,1.17*sign),0xb2a99c)
     front(0,L,3.33,3.59,1.16,0xe6dbc6);front(0,L,3.62,4.33,1.1,0x50727b);front(0,L,4.33,4.41,1.12,0x303e42)
  if (levels>1 or st) and hypot(x,y)<520:
   quad(at(0,3.3,0),at(L,3.3,0),at(L,3,sign*.85),at(0,3,sign*.85),pick([0xb84b36,0x367b78,0xd99d3e,0xe3dbc2]) if not mos else 0xdab865)
json.dump(data,open('Tasik/Data/bangunan.json','w'),separators=(',',':'))
leaves=[]
key='Pepohonan'
tree=S.STRtree([b for t,b in B]+roadobs)
parks+=[(random.uniform(-995,995),random.uniform(-995,995)) for _ in range(2700)]
parks+=list(G[0][1].buffer(-3).exterior.interpolate(float(i)).coords[0] for i in range(0,340,8))
for x,y in parks:
 if max(abs(x),abs(y))>995 or len(tree.query(S.Point(x,y),predicate='dwithin',distance=.85)):continue
 r=random.uniform(1.5,3.6);h=r*1.86
 cone(x,y,-.14,h,.24,.14,0x745a42,5);c=pick([0x548048,0x668f42,0x769741,0x40795b,0x46754b])
 leaves.append([round(x,2),round(y,2),round(h,2),round(r,2)])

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

for a,b in [(-31,-2),(-35,33),(-33,38),(-77,43),(-87,39)]:
 leaves.append([a,b,7.8,3.4]);cone(a,b,0,7.2,.31,.22,0x745b41)
for k,n,w,l in R:
 if w<7:continue
 for i in np.arange(8,l.length-3,34):
  x,y=l.interpolate(i).coords[0];a,b=l.interpolate(i+1).coords[0]
  if abs(x)>600 or abs(y)>980:continue
  u,v=(b-y),(x-a);X,Y=x+u*(w/2+.73),y+v*(w/2+.73)
  cone(X,Y,-.1,6.6,.105,.06,0x364047,6);cone(X,Y,.01,.65,.19,.165,0x222a34,8)
  strip((X,Y),(X-u*1.9,Y-v*1.9),.16,6.57,0x262c34)
  for j in [-1,1]:
   quad((X+.06*j,6.44,Y),(X+.06*j,6.6,Y),(X-u*1.9+.06*j,6.6,Y-v*1.9),(X-u*1.9+.06*j,6.44,Y-v*1.9),0x3e4448)
  strip((X-u*1.52,Y-v*1.52),(X-u*2.3,Y-v*2.3),.36,6.45,0xffedbc)
  if abs(x)<180 and abs(y)<200:
   cone(X,Y,6.55,7.34,.038,.033,0x222a30)
   for z,C in [(6.65,0xfdf8ea),(6.97,0xe02c22)]:
    quad((X,z,Y),(X+.94,z,Y+.24),(X+.94,z+.32,Y+.24),(X,z+.32,Y),C)
json.dump(leaves,open('trees.json','w'))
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
 baked=rgb.astype('uint8')
 raw=np.zeros((len(T),22),np.uint8);raw[:,:18]=np.rint(v*[32,512,32]).astype('<i2').reshape(-1,9).view('uint8');raw[:,18:21]=baked;web.write(raw.tobytes())
 colors=np.column_stack([np.round(255*(rgb/255)**2.2),np.full(len(T),255)]).astype('uint8')
 a=dict(POSITION=acc(v.reshape(-1,3),'VEC3'),NORMAL=acc(n.repeat(3,0),'VEC3'),COLOR_0=acc(colors.repeat(3,0),'VEC4',5121))
 i=len(doc['meshes']);doc['meshes'].append(dict(name=name,primitives=[dict(attributes=a,material=0)]));doc['nodes'].append(dict(mesh=i,name=name));doc['scenes'][0]['nodes'].append(i)
web.close();doc['buffers']=[dict(byteLength=len(buf))]
s=json.dumps(doc).encode();s+=b' '*(-len(s)%4)
open('Tasik/Pusat.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(buf),len(s),0x4E4F534A)+s+struct.pack('<II',len(buf),0x004e4942)+buf)
print(len(buf),sum(map(len,tiles.values())))
