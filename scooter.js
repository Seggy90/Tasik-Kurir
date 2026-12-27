// Local axes: +X right, -Z forward. Profile sections: z, bottom, top, half width.
function skutik(T,rider=true,linear=false){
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
