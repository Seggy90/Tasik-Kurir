const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.01,50)
function garage(){
let r
try{r=new T.WebGLRenderer({antialias:true,alpha:true})}catch{document.body.innerHTML='<img src="motor.jpg" style="width:100%;margin-top:15vh"><a href="./game.html#ringan">Main 2D</a>';return}
const cv=r.domElement
document.body.append(cv);r.setPixelRatio(Math.min(2,devicePixelRatio))
let models=[skutik(T,false),skutik(T,true)],index=0,angle=2.13,elev=.16
scene.add(...models,new T.HemisphereLight(0xffffff,0xd0c6bf,1.62))
for(let [x,y,z,w] of [[4,6,-2,2],[-3,3,3,3],[1,1,4,1]]){
 const l=new T.DirectionalLight(0xfffaff,w);l.position.set(x,y,z);scene.add(l)
}
const pad=document.createElement('canvas');pad.width=pad.height=256
let c=pad.getContext('2d'),g=c.createRadialGradient(128,128,0,128,128,128)
g.addColorStop(0,'#1a172295');g.addColorStop(1,'#1a172200');c.fillStyle=g;c.fillRect(0,0,256,256)
for(let z of [0,.63,-.63]){
 let m=new T.Mesh(new T.PlaneGeometry(z?.27:1,z?.47:2.8),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(pad),depthWrite:false}))
 m.rotation.x=-Math.PI/2;m.position.z=z;scene.add(m)
}
function draw(){
 models.forEach((m,i)=>m.visible=i===index)
 let d=Math.max(index?5.4:4.55,4.75/cam.aspect),h=index?.81:.585
 cam.position.set(d*Math.sin(angle)*Math.cos(elev),h+d*Math.sin(elev),d*Math.cos(angle)*Math.cos(elev));cam.lookAt(0,h,0);r.render(scene,cam)
}
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight);draw()};onresize()
cv.onpointerdown=e=>cv.setPointerCapture(e.pointerId)
cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)){angle+=e.movementX*.012;elev=Math.max(.03,Math.min(1.2,elev+e.movementY*.006));draw()}}
document.querySelector('button').onclick=e=>{index=1-index;e.target.textContent=index?'Lihat motor':'Naik motor';draw()}
}
garage()
