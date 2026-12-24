const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,innerWidth/innerHeight,.1,400)
const gl=new T.WebGLRenderer({canvas:track,antialias:true})
gl.setSize(innerWidth,innerHeight)
gl.shadowMap.enabled=true
gl.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0x62c8ff)
scene.fog=new T.Fog(0xacf1fe,25,145)
scene.add(new T.HemisphereLight(0xfffaff,0xbaceee,1.85))
const sun=new T.DirectionalLight(0xffedcd,2.5)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,far:110})
sun.shadow.bias=-.0003
scene.add(sun,sun.target)
function cube(x,y,z,w,h,d,c){
  let a=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}))
  a.position.set(x,y,z);a.receiveShadow=true;scene.add(a)
}
cube(0,-.5,0,22,1,480,0x50596b)
cube(0,-2,0,500,1,500,0x16abbe)
for(let i=-30;i<=30;i++){
  cube(0,.006,i*6,.16,.01,3,0xffe7aa)
  for(let s of [-1,1]){
    cube(s*9,.008,i*6,.19,.01,6,0xffffff)
    cube(s*10,.26,i*6,.6,.65,6,i%2?0xfd2934:0xfffaff)
  }
}
let p=driver(-3,20),car,last=0
model('Sprint').then(m=>{
  car=chassis(m);scene.add(car)
  function frame(t){
    for(let n=0;n<Math.min(.1,(t-last)/1000);n+=1/120)drive(p,1/120)
    last=t;pose(car,p)
    camera.position.set(p.x+4,2.06,p.z+6.3)
    camera.lookAt(p.x,.82,p.z-.7)
    sun.target.position.copy(car.position)
    sun.position.copy(car.position).add(new T.Vector3(9,14,5))
    gl.render(scene,camera);window.ready=true;requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
})