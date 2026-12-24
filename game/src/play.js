// Browser loop and reproducible in-game views. Gameplay uses 120 fixed physics ticks per second.
let car,hero,wheel,marshal,aim=0,camYaw=0,dt=0,phase=0,vehicleModel
let distanceView=0,look=0,high=false
const icons=[],ribbons=[],flags=[],lamps=[]
const starShape=new T.Shape()
for(let j=0;j<10;j++){
  const a=j*Math.PI/5,r=j%2?.526:1.096
  starShape[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))
}
starShape.closePath()
const starGeo=new T.ExtrudeGeometry(starShape,{depth:.27,bevelThickness:.09,bevelSize:.078,bevelSegments:2})
function icon(item){
  const g=new T.Group(),gold=new T.MeshStandardMaterial({color:0xffbd0b,emissive:0xd76b07,metalness:.23,roughness:.275})
  if(item.kind==='star')g.add(new T.Mesh(starGeo,gold))
  else{
    const blockMat=new T.MeshStandardMaterial({color:0xff7020,emissive:0x9a2602})
    const brick=new T.Mesh(tile,blockMat);brick.scale.set(1.66,.748,1.052);g.add(brick)
    for(let x of [-.44,.44]){
      const stud=new T.Mesh(tile,gold);stud.position.set(x,.46,0);stud.scale.set(.465,.23,.5);g.add(stud)
    }
  }
  g.position.set(item.x,1.42,item.z);icons.push({item,g});scene.add(g)
}
function roadArrows(){
  for(let i=0;i<22;i++){
    const g=new T.Group()
    for(let s of [-1,1]){
      let m=new T.Mesh(tile,new T.MeshBasicMaterial({color:0x52f6ef,transparent:true,opacity:.82}))
      m.position.set(s*.53,0,-.35);m.scale.set(1.57,.046,.38);m.rotation.y=-s*.69;g.add(m)
    }
    ribbons.push(g);scene.add(g)
  }
}
function showRoute(){
  let start=actor(),i=0,offset=8
  for(const b of route){
    const len=dist(start,b)
    while(offset<len&&i<ribbons.length){
      const v=between(start,b,offset/len),g=ribbons[i++]
      g.visible=true;g.position.set(v.x,heightAt(onRoad(v))+.108,v.z)
      g.rotation.y=Math.atan2(start.x-b.x,start.z-b.z)
      offset+=9
    }
    offset-=len;start=b
  }
  while(i<ribbons.length)ribbons[i++].visible=false
}
function movingParts(){
  const q=actor(),h=heightAt(onRoad(p))
  pose(car,p,h)
  const surface=onRoad(p)
  if(surface?.e.key){
    const e=surface.e,t=surface.t
    const slope=(heightAt({e,t:t+.005})-heightAt({e,t:t-.005}))/(.01*e.length)
    car.rotation.x=-Math.atan(slope)*Math.cos(p.yaw-e.angle)
  }
  hero.visible=!!carPark
  if(hero.visible){
    hero.position.set(q.x,heightAt(onRoad(q)),q.z);hero.rotation.y=q.yaw
    for(let name of ['Arm-1','Arm1','Leg-1','Leg1']){
      const part=hero.getObjectByName(name)
      if(part)part.rotation.x=Math.sin(q.spin*1.4)*(name.startsWith('Arm')?1:-1)*(name.includes('-')?1:-1)*.57
    }
  }
  hero.getObjectByName('Scarf').rotation.x=.14*Math.sin(clock*5)
  marshal.getObjectByName('Scarf').rotation.x=.18*Math.cos(clock*4)
  const rotor=wheel.getObjectByName('Carousel')
  rotor.rotation.z=.056*clock+.126
  for(const r of extraRotors){r.rotation.z=rotor.rotation.z;for(let o of r.children)if(o.name.startsWith("Cabin"))o.rotation.z=-r.rotation.z}
  for(let cab of rotor.children)if(cab.name.startsWith('Cabin'))cab.rotation.z=-rotor.rotation.z
  for(const {item,g} of icons){
    g.visible=dist(q,item)<148&&(!item.hidden||!!save.lit[item.district])&&!(item.kind==='star'?save.stars[item.id]:item.until>clock)
    if(g.visible){
      g.rotation.y=clock*1.7+item.x
      g.position.y=1.48+.19*Math.sin(clock*3+item.z)+heightAt(onRoad(item))
    }
  }
  updateSpans();showRoute();animateLights()
  sea.position.x=q.x;sea.position.z=q.z
  sea.material.uniforms.time.value=clock;sea.material.uniforms.dark.value=night?1:0
  for(const lamp of lamps)lamp.visible=night
}
function view(q){
  const h=heightAt(onRoad(q))
  if(!distanceView)look*=Math.exp(-dt*2.6)
  camYaw+=Math.atan2(Math.sin(q.yaw-camYaw),Math.cos(q.yaw-camYaw))*(1-Math.exp(-dt*7))
  const angle=camYaw+look
  const length=high?17:carPark?5.1:8.51+Math.abs(q.speed)*.055
  const y=high?14:carPark?2.22:3.53
  camera.fov=high?52:carPark?46:48+Math.abs(q.speed)*.19+(p.boost?5:0)
  camera.position.set(q.x+Math.sin(angle)*length,h+y,q.z+Math.cos(angle)*length)
  if(!high&&!shot&&!nearWorld()){
    for(let k=1;k<=6;k++){
      const probe=between(q,camera.position,k/6)
      if(solids.some(b=>inside(probe,b,.44))){
        camera.position.y+=Math.min(13,(7-k)*3.2)
        camera.position.x=mix(q.x,camera.position.x,.72)
        camera.position.z=mix(q.z,camera.position.z,.72)
        break
      }
    }
  }
  camera.rotation.set(high?-.595:carPark?-.108:-.171,angle,0,'YXZ')
  if(!high&&camera.position.y>h+y+.5)camera.lookAt(q.x,h+1,q.z)
  if(shot==='cover'){
    camera.fov=49
    camera.position.set(-1.25,3.17,460.3);camera.rotation.set(-.107,.004,0,'YXZ')
  }
  if(shot==='walk'){
    camera.fov=41;camera.position.set(q.x+1.71,1.37,q.z+6.67)
    camera.rotation.set(.023,.054,0,'YXZ')
  }
  if(shot==='night'){
    camera.fov=51;camera.position.set(-102,64,414);camera.lookAt(16,20,261)
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
// All four camera presets use the same mid-game state, isolated from the player's save.
function harbourAlbum(){
  const restored=new Set([0,1,2])
  jobs.forEach((job,i)=>{
    if(!restored.has(job.district))return
    save.jobs['job'+i]=true
    save.lit[job.district]=true
  })
  for(const item of pickups){
    if(!restored.has(item.district))continue
    if(item.kind==='star')save.stars[item.id]=true
    else if(item.district!==0||Number(item.id.split('-')[1])<5)save.bricks+=10
  }
  for(const site of sites){
    if(!restored.has(site.district))continue
    save.built[site.key]=true
    save.bricks-=site.cost
  }
}
function stage(){
  if(!shot)return
  harbourAlbum()
  clock=4.68
  if(shot==='cover'){
    p=driver(-2.95,450.96,-.473);p.speed=25.8;p.steer=-.27
    focus=hall;navigate()
  }
  if(shot==='night'){
    night=true
    p=driver(0,371);focus=hall;navigate()
  }
  if(shot==='walk'){
    p=driver(-2.74,436,.68);carPark=driver(-6.42,435,2.37);board('jobs');selected=entries.indexOf(jobs[0])
  }
  if(shot==='map'){menu='map';focus=towns[3].a;navigate()}
}
async function boot(){
  const loaded=await Promise.all(['Sprint','Courier','Clock','Wheel','Beacon','Parcel','Rover'].map(model))
  prepareGarage({Sprint:bake(loaded[0]),Parcel:bake(loaded[5]),Rover:bake(loaded[6])})
  hero=bake(loaded[1]);scene.add(hero)
  marshal=place(hero.clone(),5.15,444.83,1.19,1.56)
  place(bake(loaded[2]),-47,189,.91,.16);obstacle(-47,189,16,16)
  wheel=place(bake(loaded[3]),83,184,.78,-.23);obstacle(83,184,50,15)
  place(bake(loaded[4]),148,193,1.04);obstacle(148,193,15,15)
  for(let s of [-1,1]){
    const l=new T.SpotLight(0xfff3c7,220,55,.43,.56,1.12)
    l.position.set(s*.77,.84,-2.41);l.target.position.set(s*3,0,-21)
    car.add(l,l.target);lamps.push(l)
  }
  stage()
  harbourArt();headlands();districtArt({clock:loaded[2],wheel:loaded[3],beacon:loaded[4]});populateVerge()
  for(const e of edges)if(!e.key)pave(e)
  commitBlocks()
  for(const e of sites)makeSpan(e)
  pickups.forEach(icon);roadArrows();installLights()
  if(streamEnabled){createCell(0,0);stream(actor())}
  resize()
  let prev=performance.now(),debt=0,frames=0
  function frame(t){
    dt=Math.min(.18,Math.max(0,(t-prev)/1000));prev=t;debt+=dt
    while(debt>=1/120){tick(1/120);debt-=1/120}
    movingParts();view(actor());environment(actor())
    gl.render(scene,camera)
    if(typeof hud==='function')hud()
    if(++frames>=3){window.ready=window.__shotReady=true;if(shot)return}
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
function resize(){
  gl.setPixelRatio(Math.min(devicePixelRatio,1.5,1680/innerWidth))
  gl.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight
}
addEventListener('resize',resize)
boot().catch(e=>{console.error(e.stack);document.body.append(e.message)})
