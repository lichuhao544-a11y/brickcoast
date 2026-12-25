// 120Hz fixed-tick loop, natural sinusoidal courier walk/dual-segment scarf animation, night-only headlights & reproducible ?shot=cover|map|walk|night views.
let car,hero,wheel,marshal,aim=0,camYaw=0,dt=0,phase=0,vehicleModel
let distanceView=0,look=0,high=false
const icons=[],ribbons=[],flags=[],lamps=[],headBeams=[],petals=[]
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
    const blockMat=new T.MeshStandardMaterial({color:0xff7020,emissive:0x9a2602,roughness:.36,metalness:.06})
    const brick=new T.Mesh(tile,blockMat);brick.scale.set(1.66,.748,1.052);g.add(brick)
    for(let x of [-.44,.44]){
      const stud=new T.Mesh(tile,gold);stud.position.set(x,.46,0);stud.scale.set(.465,.23,.5);g.add(stud)
    }
  }
  g.position.set(item.x,1.42,item.z);icons.push({item,g});scene.add(g)
}
function roadArrows(){
  for(let i=0;i<36;i++){
    const g=new T.Group()
    for(let s of [-1,1]){
      let m=new T.Mesh(tile,new T.MeshBasicMaterial({color:0x52f6ef,transparent:true,opacity:.85}))
      m.position.set(s*.53,0,-.35);m.scale.set(1.57,.046,.38);m.rotation.y=-s*.69;g.add(m)
    }
    ribbons.push(g);scene.add(g)
  }
}
function showRoute(){
  let start=actor(),i=0,offset=7.5
  for(const b of route){
    const len=dist(start,b)
    if(len<.05){start=b;continue}
    while(offset<len&&i<ribbons.length){
      const v=between(start,b,offset/len),g=ribbons[i++]
      g.visible=true;g.position.set(v.x,heightAt(onRoad(v))+.108,v.z)
      g.rotation.y=Math.atan2(start.x-b.x,start.z-b.z)
      offset+=9.5
    }
    offset-=len;start=b
  }
  while(i<ribbons.length)ribbons[i++].visible=false
}
function prepareRig(rig){
  const body=rig.getObjectByName('Body'),head=rig.getObjectByName('Head')
  const scarf=rig.getObjectByName('Scarf'),tip=rig.getObjectByName('ScarfTip')
  rig.userData.rig={
    body,head,scarf,tip,
    bodyY:body?body.position.y:0,
    armL:rig.getObjectByName('Arm-1'),armR:rig.getObjectByName('Arm1'),
    legL:rig.getObjectByName('Leg-1'),legR:rig.getObjectByName('Leg1')
  }
  return rig
}
function animateCourier(rig,state,seed=0){
  const r=rig.userData.rig
  if(!r)return
  const b=clamp(state.blend||0,0,1.35),w=state.stride||0,dir=(state.speed||0)<-.1?-1:1
  const turn=clamp(state.scarfLag||state.turnRate||0,-3,3)
  const s=Math.sin(w),absS=Math.abs(s)
  const idle=clamp(1-b,0,1),breath=Math.sin(clock*2.2+seed)
  if(r.legL)r.legL.rotation.x=s*.62*b*dir
  if(r.legR)r.legR.rotation.x=-s*.62*b*dir
  const armSplay=.075+.035*b+breath*.018*idle
  if(r.armL){r.armL.rotation.x=-s*.54*b*dir;r.armL.rotation.z=-armSplay}
  if(r.armR){r.armR.rotation.x=s*.54*b*dir;r.armR.rotation.z=armSplay}
  if(r.body){
    r.body.position.y=r.bodyY+absS*.048*b+breath*.012*idle
    r.body.rotation.x=-.065*b*dir+breath*.014*idle
    r.body.rotation.y=s*.085*b
    r.body.rotation.z=clamp(-turn*.045,-.12,.12)*b
  }
  if(r.head){
    const glance=Math.sin(clock*.72+seed)*Math.pow(Math.max(0,Math.sin(clock*.31+seed*.7)),2)*.26*idle
    r.head.rotation.y=glance+clamp(turn*.12,-.24,.24)
    r.head.rotation.x=Math.sin(clock*1.15+seed)*.032*idle+.03*b
  }
  const windFreq=clock*(4.2+b*4.8)+seed
  if(r.scarf){
    r.scarf.rotation.x=.08+.36*b+Math.sin(windFreq)*(.09+.14*b)
    r.scarf.rotation.z=clamp(-turn*.15,-.32,.32)+Math.cos(windFreq*.8)*.05
  }
  if(r.tip){
    r.tip.rotation.x=.06+.24*b+Math.sin(windFreq-1.15)*(.12+.20*b)
    r.tip.rotation.z=clamp(-turn*.18,-.36,.36)+Math.sin(windFreq*.9-1.0)*.08
  }
}
function spawnPetals(){
  const pMat=new T.MeshBasicMaterial({color:0xffadc4,side:T.DoubleSide})
  const pGeo=new T.PlaneGeometry(.24,.18)
  for(let i=0;i<24;i++){
    const m=new T.Mesh(pGeo,pMat)
    m.userData={x:-14.5+(i%5)*1.35,y:2.8+(i%5)*1.2,z:443+(i%6)*1.7,s:.7+i%4*.25,p:i*.9}
    scene.add(m);petals.push(m)
  }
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
    hero.position.set(q.x,heightAt(onRoad(q)),q.z)
    hero.rotation.y=q.visualYaw!==undefined?q.visualYaw:q.yaw
    animateCourier(hero,q,0)
  }
  animateCourier(marshal,{blend:0,stride:0,speed:0,turnRate:0},1.9)
  const rotor=wheel.getObjectByName('Carousel')
  rotor.rotation.z=.056*clock+.126
  for(const r of extraRotors){r.rotation.z=rotor.rotation.z;for(let o of r.children)if(o.name.startsWith("Cabin"))o.rotation.z=-r.rotation.z}
  for(let cab of rotor.children)if(cab.name.startsWith('Cabin'))cab.rotation.z=-rotor.rotation.z
  for(let i=0;i<millRotors.length;i++)millRotors[i].rotation.z=-clock*(.52+(i%3)*.11)-i*.7
  for(const m of petals){
    const d=m.userData,t=(clock*d.s+d.p)%6
    m.visible=dist(q,d)<95
    if(!m.visible)continue
    m.position.set(d.x+Math.sin(clock*1.4+d.p)*1.8+t*.35,Math.max(.18,d.y+4.2-t*.95),d.z+Math.cos(clock*1.1+d.p)*1.4)
    m.rotation.set(clock*1.6+d.p,clock*1.2,clock*.9+d.p)
  }
  for(const {item,g} of icons){
    g.visible=dist(q,item)<148&&(!item.hidden||!!save.lit[item.district])&&!(item.kind==='star'?save.stars[item.id]:item.until>clock)
    if(g.visible){
      g.rotation.y=clock*1.7+item.x
      g.position.y=1.48+.19*Math.sin(clock*3+item.z)+heightAt(onRoad(item))
    }
  }
  updateSpans();showRoute();animateLights();animateAmbientLife();renderRivals()
  sea.position.x=q.x;sea.position.z=q.z
  sea.material.uniforms.time.value=clock
  sea.material.uniforms.dark.value=night?1:0
  sea.material.uniforms.sunset.value=dusk?1:0
  const beamsOn=night||dusk
  for(const lamp of lamps)lamp.visible=night
  for(const beam of headBeams)beam.visible=beamsOn
}
function view(q){
  const h=heightAt(onRoad(q))
  if(!distanceView)look*=Math.exp(-dt*2.6)
  const targetYaw=carPark&&q.visualYaw!==undefined?q.visualYaw:q.yaw
  camYaw+=Math.atan2(Math.sin(targetYaw-camYaw),Math.cos(targetYaw-camYaw))*(1-Math.exp(-dt*7))
  const angle=camYaw+look
  const length=high?17:carPark?4.35:8.51+Math.abs(q.speed)*.055
  const y=high?14:carPark?1.88:3.53
  camera.fov=high?52:carPark?(sprinting?48:45):48+Math.abs(q.speed)*.19+(p.boost?5:0)+(nitroOn?4.5:0)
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
  camera.rotation.set(high?-.595:carPark?-.135:-.171,angle,0,'YXZ')
  if(!high&&camera.position.y>h+y+.5)camera.lookAt(q.x,h+1,q.z)
  if(shot==='cover'){
    camera.fov=53
    camera.position.set(-1.35,3.42,461.2);camera.rotation.set(-.102,.004,0,'YXZ')
  }
  if(shot==='walk'){
    camera.fov=48;camera.position.set(-2.35,2.32,446.5)
    camera.lookAt(-1.1,1.3,434.2)
  }
  if(shot==='race'){
    camera.fov=50;camera.position.set(p.x-3.8,heightAt(onRoad(p))+5.0,p.z+17.2);camera.lookAt(p.x+0.8,heightAt(onRoad(p))+2.5,p.z-38)
  }
  if(shot==='night'){
    camera.fov=54;camera.position.set(-15.2,10.5,391.2);camera.lookAt(22,6.2,315)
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
  if(shot==='race'){
    // Start the real Harbour Sunset Cup and advance it with the game's own 120Hz physics so all 4 cars, lap/gate HUD and timer are 100% live race state
    const duskRace=races.find(r=>r.title==='Harbour Sunset Cup')||races[0]
    start(duskRace,true)
    held.add('KeyW')
    for(let s=0;s<408;s++){
      if(s>228)held.add('ShiftLeft')
      const prevMenu=menu;menu=''
      active.time+=1/120
      const sp=spec(),hit=onRoad(p)
      drive(p,1/120,hit&&hit.e.type!=='dirt',sp.speed,sp.grip,sp.dirt,sp.accel||1,sp.drift||1)
      if(s>228&&nitro>0){
        nitroOn=true;nitro=Math.max(0,nitro-(1/120)*.42)
        p.speed=approach(p.speed,Math.max(p.speed,sp.speed*1.32),(1/120)*15)
      }
      updateRivals(1/120)
      menu=prevMenu
    }
    held.delete('KeyW');held.delete('ShiftLeft')
    clock=4.68+active.time
    navigate()
  }
  if(shot==='night'){
    night=true;dusk=false
    p=driver(-1.6,374,-.04);p.speed=21.7;p.steer=-.06;p.spin=-14
    focus=hall;navigate()
  }
  if(shot==='walk'){
    p=driver(-1.65,435.4,.54)
    carPark=Object.assign(driver(-4.95,436.0,-0.86),{visualYaw:-0.86,blend:1.0,stride:1.42,speed:6.4,turnRate:.45,scarfLag:.42})
    board('jobs');selected=entries.indexOf(jobs[0])
  }
  if(shot==='map'){menu='map';focus=towns[3].a;navigate()}
}
async function boot(){
  const names=['Sprint','Courier','Clock','Wheel','Beacon','Parcel','Rover','Roadster','Interceptor','Snowcat','Buggy']
  const loaded=await Promise.all(names.map(model))
  prepareGarage({
    Sprint:bake(loaded[0]),Parcel:bake(loaded[5]),Rover:bake(loaded[6]),
    Roadster:bake(loaded[7]),Interceptor:bake(loaded[8]),Snowcat:bake(loaded[9]),Buggy:bake(loaded[10])
  })
  hero=prepareRig(bake(loaded[1]));scene.add(hero)
  marshal=prepareRig(place(hero.clone(),5.15,444.83,1,1.56))
  place(bake(loaded[2]),-47,189,.91,.16);obstacle(-47,189,16,16)
  wheel=place(bake(loaded[3]),83,184,.78,-.23);obstacle(83,184,50,15)
  place(bake(loaded[4]),148,193,1.04);obstacle(148,193,15,15)
  const hcv=document.createElement('canvas');hcv.width=32;hcv.height=128
  const hg=hcv.getContext('2d'),hgrad=hg.createLinearGradient(0,0,0,128)
  hgrad.addColorStop(0,'rgba(255,246,208,.44)');hgrad.addColorStop(.38,'rgba(255,238,188,.14)');hgrad.addColorStop(1,'rgba(255,230,170,0)')
  hg.fillStyle=hgrad;hg.fillRect(0,0,32,128)
  const hBeamGeo=new T.ConeGeometry(1.15,10.5,12,1,true)
  const hBeamMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(hcv),transparent:true,opacity:.48,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  for(let s of [-1,1]){
    const l=new T.SpotLight(0xfff3c7,220,55,.43,.56,1.12)
    l.position.set(s*.77,.84,-2.41);l.target.position.set(s*3,0,-21);l.visible=false
    car.add(l,l.target);lamps.push(l)
    const beam=new T.Mesh(hBeamGeo,hBeamMat)
    beam.rotation.x=Math.PI/2-.04;beam.position.set(s*.82,.56,-7.6);beam.visible=false
    car.add(beam);headBeams.push(beam)
  }
  stage()
  harbourArt();headlands();districtArt({clock:loaded[2],wheel:loaded[3],beacon:loaded[4]});populateVerge()
  for(const e of edges)if(!e.key)pave(e)
  commitBlocks()
  for(const e of sites)makeSpan(e)
  pickups.forEach(icon);roadArrows();spawnPetals();installAmbientLife();installLights()
  if(streamEnabled){
    if(shot==='map'){for(let i=0;i<=2;i++)for(let j=-1;j<=1;j++)createCell(i,j)}
    else{createCell(0,0);stream(actor())}
  }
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
