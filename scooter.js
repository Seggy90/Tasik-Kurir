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
 for(let z of [-.63,.63]){
  let group=new T.Group();root.add(group);wheels.push(group);group.position.set(0,.273,z)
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
  loft(paint,[[.09,.533,.632,.035],[.125,.499,.644,.142],[.183,.444,.66,.184],[.324,.411,.686,.195],[.516,.504,.716,.192],[.675,.607,.748,.168],[.8,.703,.787,.127],[.864,.758,.769,.019]])
  const seat=loft(rubber,[[.034,.631,.642,.007],[.047,.626,.688,.088],[.081,.625,.725,.129],[.14,.639,.741,.151],[.249,.655,.746,.166],[.371,.674,.761,.182],[.513,.708,.792,.18],[.684,.749,.831,.144],[.772,.779,.842,.108],[.805,.805,.821,.018]],.67)
  seat.name='Sadel'
  // Inner apron, steering column and split nose.
  loft(black,[[-.681,.686,.754,.006],[-.586,.489,.92,.127],[-.502,.248,.971,.151],[-.445,.174,.902,.153],[-.397,.165,.691,.14],[-.369,.182,.369,.115],[-.336,.222,.248,.046]])
  loft(paint,[[-.861,.697,.753,.012],[-.815,.634,.784,.119],[-.758,.588,.825,.179],[-.683,.573,.875,.197],[-.593,.554,.924,.202],[-.526,.531,.958,.186],[-.457,.537,.905,.144],[-.426,.627,.822,.013]])
  loft(black,[[-.617,.894,.948,.013],[-.546,.856,1.034,.091],[-.465,.854,1.025,.084],[-.434,.955,1.001,.001]])
  loft(paint,[[-.68,1.004,1.018,.015],[-.634,.978,1.064,.129],[-.566,.967,1.098,.167],[-.492,.976,1.08,.163],[-.441,.99,1.038,.111],[-.416,1.002,1.017,.004]])
  // Mudguard wraps the tyre rather than crossing it with a flat wedge.
  surface(paint,36,32,(u,v)=>{
   const a=.815-v*1.59,w=.094*(.9+.1*Math.sin(v*3.14)),r=.321-.043*Math.pow(2*u-1,4)
   return [w*(2*u-1),.273+r*Math.cos(a),-.63-r*Math.sin(a)-.061*(1-v)**5+.06*(2*u-1)**2*(1-v)**4]
  })
  for(let k of [-1,1])surface(graphite,32,4,(u,v)=>{
   const a=.815-u*1.59,r=.28-.059*v*Math.sin(u*Math.PI)
   return [k*(.094*(.9+.1*Math.sin(u*3.14))-.009*v),.273+r*Math.cos(a),-.63-r*Math.sin(a)-.061*(1-u)**5+.06*(1-u)**4]
  })
  loft(black,[[.704,.547,.575,.018],[.746,.479,.69,.089],[.81,.424,.684,.092],[.955,.283,.35,.075],[.971,.284,.29,.013]])
  loft(0xbb1424,[[.753,.668,.763,.141],[.833,.686,.778,.123],[.874,.731,.757,.054],[.883,.744,.748,.002]])
  for(let k of [-1,1]){
   const line=(c,r,...p)=>pipe(c,r,p.map(([x,y,z])=>[k*x,y,z]))
   const side=(c,...rows)=>flank(k,c,rows)
   side(0x24262c,[.103,.138,.459,.003],[.17,.177,.372,.232,.016],[.31,.193,.37,.271,.015],[.474,.191,.441,.239,.013],[.624,.174,.564,.158,.011],[.78,.128,.721,.009])
   side(paint,[.108,.146,.603,.004],[.178,.184,.51,.121,.017],[.312,.199,.503,.159,.019],[.53,.195,.559,.145,.018],[.692,.164,.654,.095,.013],[.81,.132,.757,.008])
   side(0xa71122,[.154,.188,.389,.001],[.259,.209,.419,.028],[.451,.212,.493,.05],[.59,.196,.588,.039],[.744,.161,.715,.004])
   side(0xe52336,[.182,.201,.528,.001],[.345,.221,.589,.019],[.535,.216,.639,.041],[.683,.189,.706,.029],[.774,.149,.757,.001])
   side(silver,[.151,.184,.61,.001],[.327,.22,.634,.012],[.539,.215,.678,.014],[.756,.157,.749,.001])
   line(0x0e1014,.008,[.139,.631,.101],[.183,.655,.278],[.188,.694,.488],[.148,.748,.701],[.102,.774,.783])
   line(0x55565a,.002,[.126,.691,.087],[.164,.704,.253],[.18,.75,.478],[.142,.79,.675],[.101,.825,.774])
   line(trim,.017,[.146,.742,.569],[.138,.792,.688],[.113,.846,.812],[.064,.849,.835],[0,.846,.833])
   line(black,.007,[.161,.268,-.352],[.178,.249,-.163],[.181,.251,.065],[.165,.313,.139])
   side(paint,[-.723,.129,.636,.008],[-.625,.182,.542,.184,.024],[-.55,.195,.431,.286,.018],[-.483,.181,.223,.496,.021],[-.403,.163,.19,.434,.013],[-.365,.149,.251,.017])
   side(0x34353b,[-.708,.154,.627,.002],[-.638,.198,.609,.089,.019],[-.57,.212,.586,.131,.014],[-.509,.209,.554,.137,.011],[-.418,.176,.408,.007])
   side(red,[-.631,.208,.737,.001],[-.545,.211,.751,.021],[-.507,.207,.785,.034],[-.501,.179,.855,.017],[-.498,.163,.886,.001])
   line(black,.009,[.163,.609,-.711],[.211,.59,-.607],[.214,.529,-.527],[.178,.316,-.438],[.157,.229,-.367])
   line(trim,.006,[.151,.582,-.712],[.183,.596,-.672],[.206,.602,-.61])
   // Wraparound headlight and indicator wedges share the same leading seam.
   function lensStrip(c,rows,bow){
    return surface(c,30,9,(u,v)=>{
     const [x,y,z,h,depth]=spline(rows,u)
     return [k*x,y+h*v,z+v*depth-bow*Math.sin(v*Math.PI)]
    })
   }
   lensStrip(black,[[0,.638,-.845,.123,.002],[.08,.631,-.829,.135,.01],[.151,.659,-.787,.107,.024],[.189,.729,-.694,.041,.003]],.029)
   lensStrip(lens,[[0,.651,-.853,.099,.004],[.083,.646,-.837,.109,.002],[.141,.668,-.8,.08,.011],[.181,.731,-.738,.012,.009]],.026)
   lensStrip(0xe7ecf0,[[.058,.768,-.828,.003,.005],[.119,.776,-.8,.028,.021],[.164,.807,-.733,.034,.027],[.192,.872,-.62,.003,.002]],.012)
   line(black,.007,[0,.754,-.86],[.086,.764,-.841],[.145,.759,-.8],[.182,.742,-.722])
   line(silver,.005,[0,.655,-.853],[.076,.65,-.837],[.14,.669,-.801],[.177,.733,-.739])
   for(let i=1;i<7;i++){
    const u=i/7
    line(0xd1d9dc,.002,[u*.146,.662+.018*u,-.866+.058*u*u],[u*.144,.701,-.882+.057*u*u],[u*.14,.742,-.864+.053*u*u])
   }
   blob(0xe8a449,k*.164,.817,-.727,.011,.007,.012)
   line(graphite,.005,[0,.792,-.806],[.077,.841,-.732],[.108,.893,-.622],[.093,.938,-.537])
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
  pin(rubber,.069,[.165,.233,.37],[.165,.372,.827])
  pin(graphite,.053,[.193,.255,.43],[.193,.369,.794])
  pin(metal,.034,[.165,.37,.827],[.165,.387,.863])
  pin(rubber,.024,[.165,.387,.863],[.165,.39,.868])
  // Number carrier, rear light bracket and handlebar instruments.
  function plate(front){
   const c=document.createElement('canvas');c.width=512;c.height=168
   const ctx=c.getContext('2d')
   ctx.fillStyle='#151518';ctx.fillRect(0,0,512,168)
   ctx.strokeStyle='#abab9f';ctx.lineWidth=5;ctx.strokeRect(6,6,500,156)
   ctx.fillStyle='#eeeae0';ctx.textAlign='center';ctx.font='bold 87px sans-serif'
   ctx.fillText('Z 2741 DK',256,100);ctx.font='bold 38px sans-serif';ctx.fillText('12 • 29',256,145)
   const m=new T.Mesh(new T.PlaneGeometry(.251,.081),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}))
   m.position.set(0,front?.935:.515,front?-.72:.957);m.rotation.order='YXZ';m.rotation.y=front?Math.PI:0;m.rotation.x=front?-.49:-.19
   mesh(new T.BoxGeometry(.257,.086,.014),black,0,front?.93:.515,front?-.711:.948,parts).rotation.x=front?.49:-.19
   parts.add(m)
  }
  plate(true)
  if(!linear)plate(false)
  for(let k of [-1,1]){
   pin(trim,.009,[.072*k,.902,-.607],[.072*k,.932,-.707])
   pin(black,.017,[.072*k,.49,.859],[.072*k,.52,.936])
   blob(silver,.107*k,.924,-.726,.005,.005,.005)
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
   pipe(black,.005,[[k*.092,.546,-.611],[k*.092,.547,-.68],[k*.09,.522,-.767],[k*.081,.487,-.844]])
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
   mats.get(lens).color.setHex(0x778694)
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
  if(!linear)showroom()
 }
 function showroom(){
  for(const w of wheels){
   for(let k of [-1,1]){
    for(let r of [.195,.251])mesh(new T.TorusGeometry(r,.002,6,60),0x303135,k*.04,0,0,w).rotation.y=Math.PI/2
    mesh(new T.CylinderGeometry(.023,.023,.018,8),metal,k*.082,0,0,w).rotation.z=Math.PI/2
   }
   for(let i=0;i<68;i++)for(let k of [-1,1]){
    const a=i*Math.PI/34
    bar(0x26272a,.0025,[k*.004,.271*Math.cos(a),.271*Math.sin(a)],[k*.037,.255*Math.cos(a+.07),.255*Math.sin(a+.07)],w)
   }
   if(w.position.z<0){
    mesh(new T.RingGeometry(.072,.103,64),0x9b9da1,-.053,0,0,w).rotation.y=-Math.PI/2
    for(let j=0;j<24;j++)mesh(new T.CircleGeometry(.004,8),0x1c1c1d,-.054,.092*Math.cos(j*.2618),.092*Math.sin(j*.2618),w).rotation.y=-Math.PI/2
    oval(0x4c4c51,-.079,.309,-.557,.03,.053,.034)
   }
  }
  const points=[]
  for(let j=0;j<=120;j++){
   const a=j*.55
   points.push(new T.Vector3(-.129+.028*Math.sin(a),.293+j*.00277,.631-j*.001+.026*Math.cos(a)))
  }
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),170,.005,7,false),0x46474a)
  oval(0x57585e,.222,.324,.654,.028,.057,.177).rotation.x=-.276
  for(let z of [.55,.759])oval(metal,.247,.296+(z-.55)*.32,z,.008,.008,.008)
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
