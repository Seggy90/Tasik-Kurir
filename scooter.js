// Local axes: +X right, -Z forward. Profile sections: z, bottom, top, half width.
function skutik(T,rider=true,linear=false,beat=!linear){
 const root=new T.Group(), wheels=[]
 const paint=0x191b22,graphite=0x34353c,rubber=0x16171a,red=0xcd1935,metal=0xb4bbc6
 const mats=new Map()
 function mesh(g,c,x=0,y=0,z=0,parent=root){
  if(!mats.has(c)){
   let color=new T.Color(c);if(linear)color.convertLinearToSRGB()
   mats.set(c,new T.MeshPhongMaterial({color,side:T.DoubleSide,shininess:c===rubber?7:58,specular:c===rubber?0x070707:0x393b43}))
  }
  let m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);parent.add(m);return m
 }
 function oval(c,x,y,z,w,h,d){let m=mesh(new T.SphereGeometry(1,24,16),c,x,y,z);m.scale.set(w,h,d);return m}
 function bar(c,r,a,b,parent=root){
  let v=new T.Vector3(...a),u=new T.Vector3(...b),mid=v.clone().lerp(u,.5)
  let m=mesh(new T.CylinderGeometry(r,r,u.distanceTo(v),12),c,...mid.toArray(),parent)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize())
 }
 function patch(c,pts,idx){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,c)
 }
 function shell(c,rows,pow=.61){
  let pts=[],idx=[],N=24,F=x=>Math.sign(x)*Math.pow(Math.abs(x),pow)
  for(let [z,l,h,w] of rows)for(let j=0;j<N;j++){
   let a=j*Math.PI*2/N,k=pts.length,n=k+1-(j===N-1?N:0)
   pts.push([w*F(Math.cos(a)),(l+h+(h-l)*F(Math.sin(a)))/2,z])
   if(k>=N)idx.push(k-N,n-N,k,k,n-N,n)
  }
  for(let i=1,b=pts.length-N;i<N-1;i++)idx.push(0,i+1,i,b,b+i,b+i+1)
  patch(c,pts,idx)
 }
 // Revolve tyre, bead, rim and hub about the existing axle. Only these
 // meshes spin. The fork and brake caliper stay with the front apron.
 function castWheel(w,front){
  const alloy=0x242529,tau=2*Math.PI
  const lathe=(c,profile)=>{
   const g=new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x)),88)
   const m=mesh(g,c,0,0,0,w)
   m.rotation.z=-Math.PI/2
   if(c===alloy)m.name='Velg'
   return m
  }
  const width=front?.044:.048
  const section=[[.18,.026],[.186,.031],[.193,.033],[.203,.037],[.208,.038],[.212,.038],[.224,width-.001],[.237,width],[.25,width-.003],[.26,width-.01],[.268,.023],[.272,.011]]
  const tyre=lathe(0x18191b,[...section,[.273,0],...section.slice().reverse().map(([r,x])=>[r,-x])])
  const cv=document.createElement('canvas');cv.width=1024;cv.height=256
  const c=cv.getContext('2d')
  c.fillStyle='#bdbdbd';c.fillRect(0,0,1024,256)
  for(const k of [-1,1]){
   const v=y=>128+k*y
   for(let j=-1;j<=48;j++){
    const x=j*1024/48+(k<0?8:0)
    c.beginPath();c.moveTo(x,v(4));c.lineTo(x+6,v(18));c.lineTo(x+8,v(31));c.lineTo(x+20,v(46))
    c.lineWidth=3;c.strokeStyle='#414141';c.stroke()
    c.beginPath();c.moveTo(x+10,v(23));c.lineTo(x+16,v(30));c.lineTo(x+22,v(37))
    c.lineWidth=1.8;c.stroke()
   }
   for(const h of [3,61,81,109]){c.fillStyle='#757575';c.fillRect(0,v(h),1024,2)}
  }
  const tread=new T.CanvasTexture(cv);tread.anisotropy=4
  tyre.material=tyre.material.clone();tyre.material.map=tread;tyre.material.bumpMap=tread;tyre.material.bumpScale=.0015
  tyre.material.specular.setRGB(.018,.018,.018);tyre.material.shininess=11
  lathe(alloy,[[.168,-.026],[.17,-.032],[.181,-.035],[.186,-.034],[.186,.034],[.181,.035],[.17,.032],[.168,.026],[.168,-.026]])
  lathe(alloy,[[.011,-.059],[.028,-.059],[.038,-.046],[.043,-.025],[.043,.025],[.038,.046],[.028,.059],[.011,.059],[.011,-.059]])
  // Cast spokes change width at the spoke root and the bead.
  const vertices=[],faces=[]
  for(let i=0;i<10;i++){
   const angle=tau*i/10+.15,co=Math.cos(angle),si=Math.sin(angle)
   const profile=[[.034,.014,.023,0],[.046,.01,.02,.001],[.066,.007,.016,.002],[.125,.0054,.011,.004],[.155,.0058,.013,.005],[.165,.008,.017,.006],[.172,.014,.02,.006]]
   for(let j=0;j<profile.length;j++){
    const [r,a,b,bias]=profile[j],start=vertices.length/3
    for(let n=0;n<10;n++){
     const f=x=>Math.sign(x)*Math.abs(x)**.5
     const q=tau*n/10,t=bias+a*f(Math.sin(q))
     vertices.push(b*f(Math.cos(q)),r*co-t*si,r*si+t*co)
     if(j){const x=start+n,y=start+(n+1)%10;faces.push(x-10,x,y,y,y-10,x-10)}
    }
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(faces);g.computeVertexNormals()
  mesh(g,alloy,0,0,0,w).name='Velg'
  for(const k of [-1,1]){
   mesh(new T.TorusGeometry(.179,.0015,6,80),0x45464a,.035*k,0,0,w).rotation.y=1.571
   bar(0x67696c,.015,[k*.044,0,0],[k*.092,0,0],w)
   mesh(new T.CylinderGeometry(.019,.019,.014,6),0x959699,k*.09,0,0,w).rotation.z=1.571
  }
  const valve=-.164
  bar(0x111315,.003,[.003,valve,.024],[.004,valve+.018,.021],w)
  bar(0x81858a,.004,[.004,valve+.016,.021],[.004,valve+.022,.02],w)
  if(!front)return
  const rotor=new T.Shape()
  rotor.absarc(0,0,.101,0,tau,false)
  function bore(x,y,r){
   const p=new T.Path();p.absarc(x,y,r,0,tau,true);rotor.holes.push(p)
  }
  bore(0,0,.029)
  for(let j=0;j<24;j++){
   const a=tau*j/24,r=j%2?.094:.085
   bore(r*Math.cos(a),r*Math.sin(a),.0033)
   if(j%4===0){
    bore(.057*Math.cos(a),.057*Math.sin(a),.018)
    const bolt=a+tau/12,y=.043*Math.cos(bolt),z=.043*Math.sin(bolt)
    mesh(new T.CylinderGeometry(.006,.006,.006,6),0x353a40,.055,y,z,w).rotation.z=1.571
   }
  }
  const disc=mesh(new T.ExtrudeGeometry(rotor,{depth:.003,bevelEnabled:false,curveSegments:10}),0x97989b,.05,0,0,w)
  disc.rotation.y=1.571
  for(const radius of [.078,.081,.098]){
   mesh(new T.TorusGeometry(radius,.0008,5,80),0x606467,.053,0,0,w).rotation.y=Math.PI/2
  }
  const caliper=0x37393d
  oval(caliper,.067,.32,-.555,.024,.046,.028).rotation.x=-.56
  bar(caliper,.013,[.08,.289,-.561],[.08,.347,-.591])
  for(const [y,z] of [[.299,-.54],[.335,-.562]]){
   bar(0x232427,.013,[.067,y,z],[.088,y,z])
   mesh(new T.CylinderGeometry(.007,.007,.006,6),metal,.09,y,z).rotation.z=1.571
  }
  bar(0x151618,.005,[.077,.32,-.563],[.081,.61,-.518])
 }
 for(let z of [-.63,.63]){
  let group=new T.Group();root.add(group);wheels.push(group);group.position.set(0,.273,z)
  if(beat){castWheel(group,z<0);continue}
  function ring(radius,tube,x,c){mesh(new T.TorusGeometry(radius,tube,12,56),c,x,0,0,group).rotation.y=Math.PI/2}
  ring(.227,.046,0,rubber);ring(.184,.013,0,paint)
  for(let s of [-1,1]){ring(.186,.006,s*.026,graphite);ring(.239,.003,s*.045,0x222329)}
  bar(graphite,.043,[-.072,0,0],[.072,0,0],group)
  for(let i=0;i<5;i++){
   let a=i*1.25664
   for(let f of [-1,1])bar(paint,.009,[0,.028*Math.sin(a),.028*Math.cos(a)],[0,.185*Math.sin(a+f*.22),.185*Math.cos(a+f*.22)],group)
  }
  if(z<0){
   ring(.088,.012,-.046,metal)
   for(let i=0;i<6;i++)bar(metal,.009,[-.046,0,0],[-.046,.085*Math.cos(i*1.047),.085*Math.sin(i*1.047)],group)
  }
 }
 // The garage and courier share this body. Wheel centres and the rider rig
 // stay on the original root, independent of the replacement bodywork.
 function beatBody(){
  const parts=new T.Group();parts.name='BeAT';root.add(parts)
  const black=0x11131a,trim=0x292b31,silver=0x93989e,chrome=0xd9e1e5,lens=0xb9ced7
  const put=(m)=>{parts.add(m);return m}
  const blob=(...v)=>put(oval(...v))
  const pin=(c,r,a,b)=>bar(c,r,a,b,parts)
  function pipe(c,r,arr){
   const path=new T.CatmullRomCurve3(arr.map(p=>new T.Vector3(...p)))
   return mesh(new T.TubeGeometry(path,arr.length*4,r,8,false),c,0,0,0,parts)
  }
  function surface(c,n,m,fn){
   const pts=[],indices=[],uv=[]
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const k=pts.length
    pts.push(fn(i/n,j/m));uv.push(i/n,j/m)
    if(j&&i)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
   }
   const panel=put(patch(c,pts,indices))
   panel.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   return panel
  }
  // Shape-preserving cubic sections, including the narrow step-through.
  function spline(rows,u){
   let t=u*(rows.length-1),i=Math.min(Math.floor(t),rows.length-2);t-=i
   const a=rows[Math.max(0,i-1)],b=rows[i],d=rows[i+1],e=rows[Math.min(rows.length-1,i+2)]
   return b.map((x,j)=>{
    const q=d[j]-x,slope=v=>q*v<=0?0:2*v*q/(v+q)
    return x+q*t*t*(3-2*t)+t*(1-t)*((1-t)*slope(x-a[j])-t*slope(e[j]-d[j]))
   })
  }
  function loft(c,rows,p=.59){
   return surface(c,56,rows.length*4,(u,v)=>{
    const [z,lo,hi,w]=spline(rows,v),a=u*Math.PI*2,f=t=>Math.sign(t)*Math.pow(Math.abs(t),p)
    return [w*f(Math.cos(a)),(lo+hi+(hi-lo)*f(Math.sin(a)))/2,z]
   })
  }
  // A ribbon is described by stations [z, x, height, width, crown].
  function flank(k,c,rows){
   rows=rows.map(([z,x,y,h,b=0])=>[z,x,y,h,b])
   return surface(c,rows.length*4,8,(u,v)=>{
    const [z,x,y,h,b=0]=spline(rows,u)
    return [k*(x+b*Math.sin(Math.PI*v)),y+v*h,z]
   })
  }
  loft(black,[[-.49,.165,.32,.025],[-.423,.148,.268,.138],[-.339,.146,.235,.178],[-.16,.146,.233,.184],[.077,.155,.236,.184],[.224,.194,.307,.174],[.33,.25,.341,.047]],.4)
  loft(trim,[[-.425,.229,.238,.012],[-.365,.224,.253,.156],[-.305,.225,.252,.178],[.061,.228,.252,.18],[.151,.227,.249,.025]],.38)
  for(let j=-5;j<=5;j++)pin(0x101116,.003,[j*.027,.252,-.323],[j*.027,.252,.055])
  loft(trim,[[.012,.246,.298,.067],[.047,.236,.431,.125],[.088,.229,.613,.142],[.137,.233,.649,.158],[.21,.24,.663,.174],[.31,.294,.673,.171],[.46,.413,.699,.146],[.61,.55,.707,.069],[.674,.639,.664,.001]])
  loft(paint,[[.09,.543,.622,.035],[.125,.499,.635,.13],[.183,.444,.652,.152],[.324,.414,.681,.157],[.516,.504,.716,.158],[.675,.65,.753,.137],[.8,.722,.784,.106],[.856,.757,.767,.019]])
  const saddle=[
   [.011,.618,.642,.009],[.022,.6,.687,.08],[.048,.598,.721,.126],
   [.092,.611,.746,.153],[.134,.621,.75,.16],[.205,.635,.746,.167],
   [.28,.65,.746,.173],[.366,.67,.758,.178],[.46,.696,.783,.183],
   [.555,.716,.803,.18],[.67,.74,.829,.154],[.753,.767,.843,.122],
   [.798,.783,.842,.076],[.817,.806,.817,.006]]
  const seat=loft(rubber,saddle,.58)
  seat.name='Sadel'
  const grain=document.createElement('canvas');grain.width=grain.height=256
  const vinyl=grain.getContext('2d'),dots=vinyl.createImageData(256,256)
  let seed=83
  for(let j=0;j<dots.data.length;j+=4){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   const a=178+(seed>>>26)
   dots.data.set([a,a,a,255],j)
  }
  vinyl.putImageData(dots,0,0)
  const leather=new T.CanvasTexture(grain);leather.wrapS=leather.wrapT=T.RepeatWrapping;leather.repeat.set(3,3)
  seat.material=new T.MeshPhongMaterial({map:leather,bumpMap:leather,bumpScale:.0016,side:T.DoubleSide,color:linear?new T.Color(.153,.153,.16):0x28282b,specular:0x242427,shininess:19})
  for(const k of [-1,1]){
   const edge=[]
   for(let j=2;j<47;j++){
    const [z,lo,hi,w]=spline(saddle,j/48)
    edge.push([k*w*.966,lo+(hi-lo)*.774,z])
   }
   pipe(0x121317,.0028,edge)
   // Slightly recessed piping and separate stitches along the seat seam.
   for(let i=1;i<edge.length-2;i++){
    const [x,y,z]=edge[i],p=edge[i+1]
    pin(0x696866,.00087,[x+k*.002,y+.003,z],[x+.59*(p[0]-x)+k*.002,y+.003+.59*(p[1]-y),z+.59*(p[2]-z)])
   }
  }
  // Close the seat bucket down to the inner side panels.
  loft(0x17181c,[[.052,.59,.608,.046],[.081,.575,.618,.101],[.15,.51,.635,.144],[.25,.526,.65,.17],[.44,.576,.699,.174],[.66,.67,.749,.14],[.793,.762,.799,.081]])
  // Inner apron, steering column and split nose.
  loft(black,[[-.681,.686,.754,.006],[-.586,.489,.92,.127],[-.502,.248,.971,.151],[-.445,.174,.902,.153],[-.397,.165,.691,.14],[-.369,.182,.369,.115],[-.336,.222,.248,.046]])
  loft(paint,[[-.854,.707,.745,.012],[-.816,.638,.764,.114],[-.765,.612,.805,.16],[-.683,.599,.858,.184],[-.593,.554,.924,.202],[-.526,.531,.958,.186],[-.457,.537,.905,.144],[-.426,.627,.822,.013]])
  loft(black,[[-.617,.894,.948,.013],[-.546,.856,1.034,.091],[-.465,.854,1.025,.084],[-.434,.955,1.001,.001]])
  loft(paint,[[-.68,1.004,1.018,.015],[-.634,.978,1.064,.129],[-.566,.967,1.098,.167],[-.492,.976,1.08,.163],[-.441,.99,1.038,.111],[-.416,1.002,1.017,.004]])
  // Mudguard wraps the tyre rather than crossing it with a flat wedge.
  surface(paint,36,32,(u,v)=>{
   const a=.815-v*1.59,w=.094*(.9+.1*Math.sin(v*3.14)),r=.321-.043*Math.pow(2*u-1,4)
   return [w*(2*u-1),.273+r*Math.cos(a),-.63-r*Math.sin(a)-.086*(1-v)**5+.075*(2*u-1)**2*(1-v)**4]
  })
  for(let k of [-1,1])surface(graphite,32,4,(u,v)=>{
   const a=.815-u*1.59,r=.28-.059*v*Math.sin(u*Math.PI)
   return [k*(.094*(.9+.1*Math.sin(u*3.14))-.009*v),.273+r*Math.cos(a),-.63-r*Math.sin(a)-.086*(1-u)**5+.075*(1-u)**4]
  })
  // Downturned lip on the front mudguard.
  surface(black,36,4,(u,v)=>{
   const r=.321-.043*Math.pow(2*u-1,4)
   return [.0846*(2*u-1),.273+r*Math.cos(.815)-.011*v,-.63-r*Math.sin(.815)-.086+.075*(2*u-1)**2+.003*v]
  })
  loft(black,[[.704,.547,.575,.018],[.746,.479,.69,.089],[.81,.424,.684,.092],[.955,.283,.35,.075],[.971,.284,.29,.013]])
  // Prismatic reflector texture, with different bands for the bulb,
  // silver bowl and turn-up at the outer edge. No external textures.
  const lensMap=document.createElement('canvas');lensMap.width=512;lensMap.height=256
  const ctx=lensMap.getContext('2d'),bowl=ctx.createLinearGradient(0,0,0,256)
  for(const [stop,col] of [[0,'#212735'],[.16,'#fbffff'],[.29,'#757981'],[.46,'#e3e7ed'],[.52,'#fff'],[.66,'#646a72'],[.86,'#c6c9ca'],[1,'#454853']])bowl.addColorStop(stop,col)
  ctx.fillStyle=bowl;ctx.fillRect(0,0,512,256)
  for(let j=0;j<16;j++){
   const x=j*32
   ctx.fillStyle=['#14203055','#fafaff8c','#ffffff31','#15202d31'][j%4]
   ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+18,0);ctx.lineTo(80+x*.73,137);ctx.lineTo(x+33,256);ctx.lineTo(x+13,256);ctx.fill()
  }
  const glow=ctx.createRadialGradient(12,124,6,12,124,134)
  for(const [t,c] of [[0,'#fff'],[.15,'#fcf2cd'],[.39,'#e7eaed'],[.46,'#6d737c'],[.55,'#c2cbd1'],[1,'#ffffff00']])glow.addColorStop(t,c)
  ctx.fillStyle=glow;ctx.fillRect(0,0,512,256)
  // Cut-glass facets on the lower reflector and a dark seal at the edge.
  for(let j=0;j<14;j++){
   const x=36*j,base=168+Math.sin(.25*j)*22
   ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x+36,base-11);ctx.lineTo(x+19,242);ctx.closePath()
   ctx.fillStyle=j%2?'#fffdedb5':'#18223894';ctx.fill()
  }
  ctx.fillStyle='#14171eba';ctx.fillRect(0,0,512,12);ctx.fillRect(0,247,512,9)
  ctx.fillStyle='#fffefa';ctx.fillRect(0,16,512,5)
  const lensTexture=new T.CanvasTexture(lensMap);lensTexture.anisotropy=4
  if(!linear)lensTexture.colorSpace=T.SRGBColorSpace
  const reflector=new T.MeshPhongMaterial({map:lensTexture,color:0xffffff,side:T.DoubleSide,shininess:96,specular:0xbabfc7})
  loft(0xbb1424,[[.753,.668,.763,.141],[.833,.686,.778,.123],[.874,.731,.757,.054],[.883,.744,.748,.002]])
  for(let k of [-1,1]){
   const line=(c,r,...p)=>pipe(c,r,p.map(([x,y,z])=>[k*x,y,z]))
   const side=(c,...rows)=>flank(k,c,rows)
   // Carry the graphics on the same curved skin as the tail panel.
   // Stations contain depth, lower and upper edges and outer shoulder.
   const tailRows=[
    [.086,.552,.611,.126],[.13,.424,.626,.155],[.189,.366,.64,.184],
    [.306,.37,.66,.195],[.425,.414,.685,.199],[.54,.487,.712,.195],
    [.682,.61,.753,.174],[.755,.69,.771,.145],[.819,.755,.775,.115]]
   function tail(u,v,offset=0){
    const [z,y,t,w]=spline(tailRows,u)
    const r=spline([[0,-.026],[.11,-.004],[.4,.006],[.62,.002],[.67,.012],[.86,.013],[1,-.004]],v)[1]
    return [k*(w+r+offset),y+(t-y)*v,z]
   }
   surface(0x202129,64,26,(u,v)=>tail(u,v))
   surface(black,64,5,(u,v)=>{
    const p=tail(u,0)
    return [p[0]*(1-.38*v),p[1]+.015*v,p[2]]
   })
   surface(paint,64,5,(u,v)=>{
    const p=tail(u,1)
    return [p[0]*(1-.3*v),p[1]+.01*v,p[2]]
   })
   function ribbon(c,rows,lift=.002){
    surface(c,60,5,(u,v)=>{
     const [station,a,b]=spline(rows,u)
     return tail(station,a+(b-a)*v,lift)
    })
   }
   ribbon(0x121318,[[.1,.21,.22],[.24,.18,.58],[.42,.27,.588],[.62,.34,.6],[.94,.61,.62]])
   ribbon(0x383a40,[[.123,.51,.52],[.26,.366,.551],[.395,.355,.442],[.62,.46,.465]],.003)
   ribbon(0x990e24,[[.11,.113,.117],[.27,.052,.123],[.52,.126,.26],[.67,.24,.387],[.78,.42,.59],[.95,.72,.75]],.004)
   ribbon(0xd71d36,[[.245,.104,.105],[.416,.135,.151],[.64,.273,.313],[.855,.565,.613]],.005)
   ribbon(0x17181e,[[.16,.6,.683],[.38,.596,.9],[.73,.48,.87],[.974,.71,.74]],.003)
   ribbon(0xe12937,[[.215,.637,.639],[.44,.617,.712],[.584,.585,.769],[.8,.583,.804],[.974,.73,.765]],.005)
   ribbon(0x95979c,[[.145,.759,.765],[.26,.732,.78],[.397,.75,.817],[.522,.812,.86],[.873,.823,.83]],.004)
   pipe(0x0e0f12,.004,Array.from({length:34},(_,j)=>tail(j/33,.989,.003)))
   line(0x292a31,.005,[.127,.611,.088],[.165,.639,.192],[.177,.673,.306],[.178,.71,.51],[.146,.748,.679],[.109,.772,.761])
   line(trim,.017,[.146,.742,.569],[.138,.792,.688],[.113,.846,.812],[.064,.849,.835],[0,.846,.833])
   line(black,.007,[.161,.268,-.352],[.178,.249,-.163],[.181,.251,.065],[.165,.313,.139])
   side(paint,[-.723,.129,.636,.008],[-.625,.182,.542,.184,.024],[-.55,.195,.431,.286,.018],[-.483,.181,.223,.496,.021],[-.403,.163,.19,.434,.013],[-.365,.149,.251,.017])
   side(0x34353b,[-.708,.154,.627,.002],[-.638,.198,.609,.089,.019],[-.57,.212,.586,.131,.014],[-.509,.209,.554,.137,.011],[-.418,.176,.408,.007])
   side(red,[-.625,.205,.719,.001],[-.579,.213,.739,.021],[-.536,.21,.761,.044],[-.512,.203,.792,.034],[-.486,.185,.849,.016],[-.478,.17,.892,.001])
   line(black,.009,[.163,.609,-.711],[.211,.59,-.607],[.214,.529,-.527],[.178,.316,-.438],[.157,.229,-.367])
   line(trim,.006,[.151,.582,-.712],[.183,.596,-.672],[.206,.602,-.61])
   // The lens follows the V of the face panel. Each station carries
   // separate lower and upper edges so the corners sweep back.
   function blade(c,rows,bow){
    return surface(c,36,14,(u,v)=>{
     const [x,y,z,top,back]=spline(rows,u)
     return [k*x,y+(top-y)*v,z+(back-z)*v-bow*Math.sin(Math.PI*v)]
    })
   }
   blade(black,[[0,.625,-.848,.738,-.892],[.062,.629,-.835,.747,-.869],[.134,.656,-.804,.781,-.822],[.181,.716,-.753,.806,-.743],[.204,.795,-.664,.814,-.67]],.01)
   const glass=blade(lens,[[0,.644,-.859,.724,-.891],[.044,.646,-.852,.733,-.881],[.094,.657,-.833,.748,-.855],[.139,.678,-.809,.77,-.817],[.174,.721,-.769,.785,-.761],[.196,.792,-.694,.797,-.697]],.014)
   glass.material=reflector
   const face=glass.geometry.attributes.position
   // Emboss the vertical flutes in the lens itself.
   for(let i=0;i<face.count;i++){
    const u=i%37/36,v=Math.floor(i/37)/14
    face.setZ(i,face.getZ(i)-.0019*Math.sin(12*Math.PI*u)**2*Math.sin(Math.PI*v))
   }
   glass.geometry.computeVertexNormals()
   blade(paint,[[0,.733,-.895,.844,-.73],[.054,.742,-.879,.854,-.719],[.12,.768,-.839,.867,-.692],[.17,.796,-.775,.88,-.639],[.201,.811,-.692,.845,-.624]],.009)
   blade(0x0c0e12,[[0,.731,-.896,.757,-.885],[.083,.746,-.864,.786,-.839],[.153,.782,-.802,.819,-.767],[.199,.812,-.697,.836,-.682]],.005)
   blade(0x8c989f,[[.062,.788,-.845,.793,-.841],[.116,.804,-.819,.827,-.797],[.164,.827,-.752,.862,-.716],[.191,.855,-.686,.877,-.658],[.202,.896,-.596,.9,-.592]],.006)
   blade(0xe6e9e8,[[.074,.794,-.842,.795,-.842],[.121,.813,-.815,.822,-.809],[.161,.833,-.766,.852,-.742],[.19,.864,-.683,.876,-.664],[.2,.894,-.609,.896,-.602]],.003)
   blade(0x2a2c31,[[0,.726,-.897,.734,-.899],[.078,.738,-.872,.755,-.865],[.161,.772,-.797,.797,-.787],[.198,.793,-.706,.822,-.7]],.003)
   line(0x878789,.002,[.061,.79,-.846],[.123,.806,-.822],[.166,.83,-.754],[.196,.872,-.668])
   line(black,.004,[0,.735,-.898],[.051,.742,-.885],[.111,.759,-.847],[.172,.794,-.777],[.202,.812,-.69])
   line(0x53565a,.003,[0,.644,-.86],[.07,.651,-.843],[.137,.676,-.812],[.174,.72,-.774],[.195,.787,-.702])
   line(0x25262b,.004,[0,.763,-.878],[.079,.793,-.83],[.124,.85,-.732],[.119,.917,-.578])
   line(0x17181c,.004,[.138,.36,-.401],[.169,.423,-.42],[.196,.543,-.468])
   pin(metal,.014,[k*.07,.273,-.63],[k*.07,.675,-.514])
   pin(graphite,.026,[k*.07,.268,-.631],[k*.07,.49,-.566])
   pin(black,.029,[k*.07,.465,-.573],[k*.07,.49,-.566])
   pin(metal,.019,[k*.093,.264,.626],[k*.121,.627,.509])
   pin(rubber,.024,[k*.21,1.015,-.516],[k*.355,1.015,-.516])
   pin(metal,.007,[k*.201,1.014,-.529],[k*.34,.984,-.572])
   blob(metal,k*.344,.984,-.574,.009,.009,.009)
   if(!linear){
    line(black,.008,[.194,1.035,-.528],[.213,1.17,-.559],[.254,1.228,-.565],[.295,1.251,-.565])
    blob(black,k*.317,1.253,-.57,.078,.043,.026).rotation.z=-k*.29
    blob(silver,k*.317,1.253,-.553,.069,.036,.017).rotation.z=-k*.29
   }
  }
  pin(black,.023,[-.23,1.015,-.516],[.23,1.015,-.516])
  blob(black,-.112,.273,.459,.079,.111,.281)
  blob(trim,-.142,.281,.326,.077,.128,.144)
  blob(black,.119,.273,.338,.089,.116,.132)
  pin(rubber,.064,[.165,.233,.37],[.165,.372,.827])
  pin(graphite,.049,[.193,.255,.43],[.193,.369,.794])
  pin(0x535558,.055,[.165,.366,.804],[.165,.38,.847])
  pin(metal,.033,[.165,.375,.839],[.165,.387,.863])
  pin(rubber,.025,[.165,.387,.863],[.165,.39,.868])
  {
   flank(1,0x3c3e42,[[.402,.201,.253,.003],[.447,.226,.221,.091,.014],[.532,.232,.24,.11,.015],[.718,.23,.292,.114,.014],[.792,.219,.337,.085,.009],[.821,.207,.403,.003]])
   pipe(0x77797a,.003,[[.224,.301,.445],[.238,.349,.56],[.232,.4,.731],[.214,.421,.793]])
   for(const [z,y] of [[.48,.28],[.744,.364]])pin(silver,.008,[.236,y,z],[.251,y,z])
  }
   const vents=0x17191c
   for(let n=0;n<6;n++){
    const z=.44+n*.033
    pin(vents,.005,[.247,.267+n*.009,z+.08],[.247,.302+n*.009,z+.1])
   }
  // Number carrier, rear light bracket and handlebar instruments.
  function plate(front){
   const c=document.createElement('canvas');c.width=512;c.height=168
   const ctx=c.getContext('2d')
   ctx.fillStyle='#151518';ctx.fillRect(0,0,512,168)
   ctx.strokeStyle='#abab9f';ctx.lineWidth=5;ctx.strokeRect(6,6,500,156)
   ctx.fillStyle='#eeeae0';ctx.textAlign='center';ctx.font='bold 87px sans-serif'
   ctx.fillText('Z 2741 DK',256,100);ctx.font='bold 38px sans-serif';ctx.fillText('12 • 29',256,145)
   const m=new T.Mesh(new T.PlaneGeometry(.251,.081),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}))
   m.position.set(0,front?.943:.515,front?-.716:.957);m.rotation.order='YXZ';m.rotation.y=front?Math.PI:0;m.rotation.x=front?-1.12:-.19
   mesh(new T.BoxGeometry(.257,.086,.014),black,0,front?.934:.515,front?-.712:.948,parts).rotation.x=front?1.12:-.19
   parts.add(m)
  }
  plate(true)
  if(!linear)plate(false)
  for(let k of [-1,1]){
   pin(trim,.009,[.072*k,.902,-.607],[.072*k,.932,-.707])
   pin(black,.017,[.072*k,.49,.859],[.072*k,.52,.936])
   blob(silver,.107*k,.941,-.726,.005,.005,.005)
   pin(black,.028,[.167*k,1.015,-.516],[.24*k,1.015,-.516])
   for(let i=0;i<9;i++)pin(0x303037,.026,[k*(.245+i*.012),1.015,-.516],[k*(.248+i*.012),1.015,-.516])
   linePanel(k)
  }
  function linePanel(k){
   pipe(black,.006,[[k*.189,.536,-.536],[k*.166,.29,-.426],[k*.145,.224,-.351],[k*.151,.205,-.246]])
   pipe(black,.005,[[k*.132,.602,.107],[k*.154,.516,.111],[k*.149,.418,.124],[k*.145,.323,.113],[k*.162,.25,.049]])
   pipe(0x484a51,.005,[[k*.185,.434,.252],[k*.193,.428,.324],[k*.176,.487,.504]])
   pin(black,.013,[k*.166,.282,.149],[k*.18,.352,.298])
   pin(silver,.009,[k*.178,.29,.167],[k*.191,.344,.292])
   for(let j=0;j<3;j++)pin(0x101014,.005,[k*.175,.349+j*.018,.187],[k*.185,.371+j*.018,.25])
   pipe(black,.005,[[k*.091,.547,-.611],[k*.091,.547,-.68],[k*.089,.521,-.767],[k*.084,.483,-.806]])
   pin(black,.015,[k*.065,.685,.774],[k*.075,.51,.906])
  }
  blob(0x434953,0,1.07,-.506,.111,.027,.061).rotation.x=.39
  blob(0x151b20,0,1.077,-.502,.1,.022,.054).rotation.x=.39
  // Studio softboxes only for the standalone garage. The city supplies its own reflection.
  if(!linear){
   const reflectors=Array.from({length:6},(_,i)=>{
    const c=document.createElement('canvas');c.width=c.height=256
    const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256)
    for(let [t,h] of [[0,'#d6d8dd'],[.32,'#606777'],[.48,'#1c1c20'],[.63,'#0b0b0d'],[1,'#434143']])g.addColorStop(t,h)
    ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
    if(i===3)ctx.fillStyle='#181716',ctx.fillRect(0,0,256,256)
    else{
     ctx.fillStyle='#fffef9';ctx.fillRect(9,51,219,16);ctx.fillRect(9,71,219,3)
     ctx.fillStyle='#a2acba';ctx.fillRect(45,90,75,19)
    }
    return c
   })
   const env=new T.CubeTexture(reflectors);env.needsUpdate=true
   for(const [c,r] of [[paint,.081],[trim,.026],[silver,.22],[lens,.52],[metal,.34],[0xbb1424,.11]]){
    const m=mats.get(c);if(!m)continue
    m.envMap=env;m.reflectivity=r;m.combine=T.MixOperation
   }
   reflector.envMap=env;reflector.reflectivity=.18;reflector.combine=T.MixOperation
  }
  // Bake fixed fairings by finish. Animated wheels, rider, seat and lights stay independent.
  const batches=new Map()
  for(const part of parts.children){
   if(part.name||part.material.map||!part.geometry.index)continue
   if(!batches.has(part.material))batches.set(part.material,[])
   batches.get(part.material).push(part)
  }
  for(const [material,list] of batches){
   if(list.length<2)continue
   const positions=[],normals=[],indices=[],v=new T.Vector3(),normalMatrix=new T.Matrix3()
   for(const part of list){
    part.updateMatrix()
    const base=positions.length/3,{position,normal}=part.geometry.attributes
    normalMatrix.getNormalMatrix(part.matrix)
    for(let i=0;i<position.count;i++){
     v.fromBufferAttribute(position,i).applyMatrix4(part.matrix);positions.push(v.x,v.y,v.z)
     v.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix);normals.push(v.x,v.y,v.z)
    }
    for(const index of part.geometry.index.array)indices.push(base+index)
    parts.remove(part)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   g.setIndex(indices);parts.add(new T.Mesh(g,material))
  }
  if(!linear){
   showroom()
   blob(0x26272b,.164,.284,.325,.028,.077,.078)
   for(let n=0;n<12;n++){
    const a=Math.PI*n/6
    pin(0x101215,.005,[.191,.284+.033*Math.cos(a),.325+.033*Math.sin(a)],[.19,.284+.063*Math.cos(a+.12),.325+.063*Math.sin(a+.12)])
   }
  }
 }
 function showroom(){
  const points=[]
  for(let j=0;j<=120;j++){
   const a=j*.55
   points.push(new T.Vector3(-.129+.028*Math.sin(a),.293+j*.00277,.631-j*.001+.026*Math.cos(a)))
  }
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),170,.005,7,false),0x46474a)
  for(let i=0;i<8;i++){
   const a=i*.7854
   oval(metal,-.203,.281+.081*Math.cos(a),.326+.086*Math.sin(a),.006,.006,.006)
  }
  bar(0x171819,.015,[-.068,.242,.342],[-.104,.047,.46])
  bar(0x171819,.015,[.068,.242,.342],[.104,.047,.46])
  for(let k of [-1,1]){
   const c=document.createElement('canvas');c.width=384;c.height=96
   const ctx=c.getContext('2d');ctx.fillStyle='#ebebea';ctx.font='900 76px serif';ctx.textAlign='center';ctx.fillText('HONDA',192,76,374)
   const emblem=new T.Mesh(new T.PlaneGeometry(.103,.026),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
   emblem.position.set(.229*k,.663,-.571);emblem.rotation.order='YXZ';emblem.rotation.y=k*Math.PI/2;emblem.rotation.z=-k*.18;root.add(emblem)
  }
 }
 if(beat)beatBody()
 else{
 shell(graphite,[[-.51,.14,.37,.12],[-.4,.12,.29,.19],[-.27,.12,.248,.193],[.19,.135,.248,.187],[.44,.24,.38,.129]])
 shell(paint,[[-.205,.25,.5,.091],[-.12,.24,.686,.144],[.1,.24,.7,.191],[.4,.35,.74,.19],[.68,.536,.78,.16],[.886,.775,.81,.049]])
 shell(rubber,[[-.161,.642,.672,.08],[-.11,.637,.716,.146],[.08,.652,.746,.18],[.28,.692,.765,.193],[.49,.739,.82,.176],[.72,.78,.849,.143],[.772,.796,.831,.088]],.77)
 shell(paint,[[-.848,.688,.735,.045],[-.756,.627,.843,.165],[-.606,.54,.971,.214],[-.54,.341,1.028,.19],[-.452,.19,.889,.156],[-.364,.164,.276,.157]])
 shell(graphite,[[-.92,.532,.542,.011],[-.803,.563,.596,.085],[-.65,.566,.631,.093],[-.532,.536,.608,.087],[-.462,.498,.527,.076]])
 shell(paint,[[-.712,1,1.02,.03],[-.61,.965,1.098,.153],[-.506,.962,1.065,.166],[-.468,.987,1.036,.1]])
 shell(0xbcd5e5,[[-.855,.691,.738,.044],[-.822,.65,.753,.125],[-.746,.658,.798,.176]])
 shell(0xbd1726,[[.753,.667,.762,.144],[.853,.72,.79,.104],[.89,.755,.79,.042]])
 shell(rubber,[[.714,.486,.674,.073],[.806,.398,.684,.089],[.98,.274,.322,.063]])
 bar(paint,.022,[-.364,1.015,-.516],[.364,1.015,-.516])
 for(let s of [-1,1]){
  let side=(c,...p)=>patch(c,p.map(([x,y,z])=>[s*x,y,z]),p.length===3?[0,1,2]:[0,1,2,0,2,3])
  side(graphite,[.168,.707,.702],[.207,.659,.207],[.194,.373,.083],[.199,.491,.431])
  side(red,[.171,.749,.724],[.208,.624,.469],[.204,.414,.166],[.198,.52,.422])
  side(red,[.174,.748,.725],[.212,.67,.385],[.207,.602,.211],[.213,.644,.394])
  side(metal,[.168,.76,.716],[.212,.69,.365],[.205,.622,.139])
  side(graphite,[.163,.32,-.419],[.225,.735,-.498],[.194,.633,-.762],[.204,.559,-.641])
  side(red,[.186,.955,-.56],[.222,.833,-.621],[.225,.78,-.509],[.221,.841,-.585])
  side(metal,[.176,.917,-.637],[.192,.784,-.742],[.131,.734,-.83])
  bar(metal,.014,[s*.07,.273,-.63],[s*.07,.675,-.514]);bar(graphite,.026,[s*.07,.273,-.63],[s*.07,.49,-.566])
  bar(graphite,.021,[s*.098,.268,.631],[s*.124,.643,.531])
  bar(paint,.022,[s*.154,.783,.56],[s*.11,.854,.825])
  bar(rubber,.026,[s*.23,1.015,-.516],[s*.371,1.015,-.516])
  bar(metal,.007,[s*.218,1.018,-.526],[s*.36,.989,-.578])
  bar(paint,.007,[s*.185,1.016,-.541],[s*.24,1.195,-.56])
  oval(paint,s*.282,1.208,-.559,.07,.041,.024).rotation.z=s*.26
  oval(metal,s*.282,1.208,-.547,.063,.035,.017)
 }
 bar(graphite,.014,[-.11,.854,.825],[.11,.854,.825])
 oval(graphite,-.103,.273,.452,.073,.094,.29)
 oval(paint,.116,.274,.355,.09,.118,.142)
 bar(rubber,.067,[.165,.233,.37],[.165,.372,.827])
 bar(graphite,.052,[.193,.255,.43],[.193,.369,.794])
 bar(metal,.032,[.165,.37,.827],[.165,.387,.863])
 bar(rubber,.024,[.165,.387,.863],[.165,.39,.868])
 }
 if(rider){
  for(let s of [-1,1]){
   let hip=[s*.115,.805,.093],knee=[s*.199,.595,-.257],heel=[s*.155,.307,-.13]
   bar(0x1e2b39,.085,hip,knee);bar(0x203044,.067,knee,heel)
   oval(0x202731,s*.155,.297,-.206,.066,.058,.135)
   let arm=[s*.155,1.242,-.046],elbow=[s*.245,1.02,-.226],hand=[s*.299,1.023,-.514]
   bar(0x096963,.072,arm,elbow);bar(0x12655f,.057,elbow,hand);oval(rubber,...hand,.059,.056,.058)
  }
  oval(0x13635d,0,1.044,.031,.211,.32,.153).rotation.x=-.23
  oval(rubber,0,1.392,-.061,.152,.13,.16)
  oval(0xffb525,0,1.486,-.07,.165,.166,.181)
  oval(0x212d36,0,1.451,-.169,.156,.105,.124)
  mesh(new T.BoxGeometry(.345,.352,.18),0x103835,0,1.099,.24)
  for(let y of [.95,1.24])mesh(new T.BoxGeometry(.35,.031,.19),0xffb62b,0,y,.24)
 }
 root.userData.spin=distance=>{for(let w of wheels)w.rotation.x=-distance/.273}
 return root
}
