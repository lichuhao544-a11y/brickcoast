// District-driven streetlights, lit building windows, rotating lighthouse searchlight beams, contact shadows, brake/tail halos & drift/nitro exhaust particles.
const halos=[],streetSystems=[],dust=[],gate=new T.Group()
let beaconSweep=null
function gradientTexture(stops){
  const a=document.createElement('canvas')
  a.width=a.height=128
  const g=a.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64)
  for(let [v,col] of stops)f.addColorStop(v,col)
  g.fillStyle=f;g.fillRect(0,0,128,128)
  return new T.CanvasTexture(a)
}
const haze=gradientTexture([[0,'#fff'],[.21,'#ffffffac'],[.56,'#ffffff36'],[1,'#ffffff00']])
const contactTex=gradientTexture([[0,'#fff'],[.42,'#ffffffdc'],[.75,'#ffffff58'],[1,'#ffffff00']])
const plane=new T.PlaneGeometry()
function shadowStamp(w,l){
  const shadow=new T.Mesh(plane,new T.MeshBasicMaterial({map:contactTex,color:0x1e112d,opacity:.67,transparent:true,depthWrite:false}))
  shadow.scale.set(w,l,1)
  scene.add(shadow)
  return shadow
}
const carShade=shadowStamp(4.86,7.8),footShade=shadowStamp(1.32,1.06),marshalShade=shadowStamp(1.32,1.06)
function glow(parent,x,y,z,color,size,opacity){
  const sp=new T.Sprite(new T.SpriteMaterial({map:haze,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}))
  sp.position.set(x,y,z);sp.scale.setScalar(size)
  parent.add(sp)
  return sp
}
function lampNet(group,id,positions){
  if(!positions.length)return
  const colors=new T.MeshBasicMaterial({color:0xffa141,map:haze,transparent:true,depthWrite:false,opacity:.52,blending:T.AdditiveBlending})
  const pools=new T.InstancedMesh(plane,colors,positions.length)
  const embers=new T.InstancedMesh(tile,new T.MeshBasicMaterial({color:0xffda7a}),positions.length)
  positions.forEach(([x,y,z,h,r],i)=>{
    room.position.set(x,y+.119,z);room.scale.set(r,r*1.13,1);room.rotation.set(-Math.PI/2,0,0)
    room.updateMatrix();pools.setMatrixAt(i,room.matrix)
    room.position.y=y+h;room.scale.set(.72,.45,.72);room.updateMatrix();embers.setMatrixAt(i,room.matrix)
  })
  group.add(pools,embers)
  streetSystems.push({id,pools,embers})
}
function installLights(){
  for(let i=0;i<districts.length;i++){
    const fixtures=[]
    for(const e of edges){
      if(e.key||e.type==='dirt'||typeof e.district!=='number')continue
      if(districts.indexOf(closestDistrict(between(e.a,e.b,.5)))!==i)continue
      for(let s of [-1,1])for(let k=26;k<e.length-15;k+=52){
        const q=between(e.a,e.b,k/e.length)
        fixtures.push([q.x+s*9.21*Math.cos(e.angle),0,q.z-s*9.21*Math.sin(e.angle),5.89,19])
      }
    }
    lampNet(scene,i,fixtures)
  }
  for(const {e,deck} of spans){
    const fixtures=[]
    for(let k=5;k<e.length;k+=8){
      const t=k/e.length,q=between(e.a,e.b,t)
      for(let s of [-1,1])fixtures.push([q.x+s*8.82*Math.cos(e.angle),heightAt({e,t}),q.z-s*8.82*Math.sin(e.angle),1.45,18])
    }
    lampNet(deck,e.district,fixtures)
  }
  for(let o of collection)for(let s of [-1,1]){
    const tail=glow(o,s*.833,.803,2.526,0xff3615,1.36,.42)
    halos.push(tail)
  }
  const carousel=wheel.getObjectByName('Carousel')
  for(let j=0;j<48;j++){
    const a=j*Math.PI/24
    const light=glow(carousel,38*Math.sin(a),38*Math.cos(a),4.7,j%2?0xff6b49:0xffdc4d,8,1)
    light.userData.lit=true;halos.push(light)
  }
  for(const [x,y,z,r] of [[148,47,199,26],[-47,33,197,21],[-47,55,190,12],[83,34,190,19]]){
    const l=glow(scene,x,y,z,0xffb244,r,.82);l.userData.lit=true;halos.push(l)
  }
  beaconSweep=new T.Group()
  beaconSweep.position.set(148,47.5,193)
  const bcv=document.createElement('canvas');bcv.width=64;bcv.height=128
  const bg=bcv.getContext('2d'),bgrad=bg.createLinearGradient(0,0,0,128)
  bgrad.addColorStop(0,'rgba(255,238,176,.72)');bgrad.addColorStop(.28,'rgba(255,216,130,.28)');bgrad.addColorStop(.72,'rgba(255,204,110,.06)');bgrad.addColorStop(1,'rgba(255,200,100,0)')
  bg.fillStyle=bgrad;bg.fillRect(0,0,64,128)
  const beamTex=new T.CanvasTexture(bcv)
  const beamGeo=new T.ConeGeometry(9.5,72,14,1,true)
  const beamMat=new T.MeshBasicMaterial({map:beamTex,transparent:true,opacity:.48,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  for(let s of [-1,1]){
    const cone=new T.Mesh(beamGeo,beamMat)
    cone.rotation.z=s*(Math.PI/2-.14);cone.position.x=-s*36;cone.position.y=-5.1
    beaconSweep.add(cone)
  }
  scene.add(beaconSweep)
  for(let j=0;j<18;j++){
    const m=new T.Mesh(tile,new T.MeshBasicMaterial({transparent:true,color:0xf4eee6,depthWrite:false}))
    dust.push(m);scene.add(m)
  }
  const gRed=new T.MeshBasicMaterial({color:0xff4438}),gWhite=new T.MeshBasicMaterial({color:0xfff9ec}),gNeon=new T.MeshBasicMaterial({color:0xd2fa40}),gDark=new T.MeshBasicMaterial({color:0x142238})
  for(let s of [-1,1]){
    for(let k=0;k<6;k++){
      const pPost=new T.Mesh(tile,k%2?gWhite:gRed)
      pPost.position.set(s*8.7,.65+k*1.12,0);pPost.scale.set(.78,1.12,.78);gate.add(pPost)
    }
    const baseFoot=new T.Mesh(tile,gDark)
    baseFoot.position.set(s*8.7,.35,0);baseFoot.scale.set(1.35,.7,1.35);gate.add(baseFoot)
  }
  const archBar=new T.Mesh(tile,gDark)
  archBar.position.set(0,7.45,0);archBar.scale.set(18.6,1.15,.92);gate.add(archBar)
  const archGlow=new T.Mesh(tile,gNeon)
  archGlow.position.set(0,6.82,0);archGlow.scale.set(17.4,.28,1.02);gate.add(archGlow)
  for(let k=-6;k<=6;k++){
    const chk=new T.Mesh(tile,k%2?gWhite:gRed)
    chk.position.set(k*1.32,7.48,0);chk.scale.set(1.22,.56,1.02);gate.add(chk)
  }
  scene.add(gate)
}
function closestDistrict(q){
  return districts.reduce((a,b)=>dist(q,a.center)<dist(q,b.center)?a:b)
}
function animateLights(){
  const pos=actor()
  for(const [shade,q] of [[carShade,p],[footShade,pos],[marshalShade,marshal.position]]){
    const e=onRoad(q),h=heightAt(e)
    shade.position.set(q.x,h+.085,q.z);shade.rotation.set(-Math.PI/2,q.yaw||0,0,'YXZ')
    if(e?.e.key)shade.visible=false
    else shade.visible=shade!==footShade||!!carPark
  }
  const litMode=night||dusk
  for(const {id,pools,embers} of streetSystems)pools.visible=embers.visible=!!(litMode&&save.lit[id])
  for(const light of halos){
    if(light.userData.lit)light.visible=!!(litMode&&save.lit[0])
    else{
      const braking=held.has('KeyS')&&!carPark
      light.visible=litMode||braking
      light.material.opacity=braking?.89:litMode?.72:0
    }
  }
  if(beaconSweep){
    beaconSweep.visible=!!(litMode&&save.lit[0])
    beaconSweep.rotation.y=clock*.42+1.25
  }
  gate.visible=!!active||shot==='race'
  if(shot==='race'){
    gate.position.set(0,heightAt(onRoad(point(0,312))),312)
    gate.rotation.y=0
  }else if(active){
    gate.position.set(active.to.x,heightAt(onRoad(active.to)),active.to.z)
    const from=active.race?active.path[active.index-1]:route.at(-2)||p
    gate.rotation.y=Math.atan2(from.x-active.to.x,from.z-active.to.z)
  }
  for(let i=0;i<dust.length;i++){
    const m=dust[i]
    const f=(i/18+clock*1.39)%1
    m.visible=!!(p.drifting||p.boost||nitroOn)
    if(!m.visible)continue
    const side=(i%2?1:-1)*(1+f*.51),rear=1.65+f*(shot?3.09:6.9)
    m.position.set(p.x+side*Math.cos(p.yaw)+rear*Math.sin(p.yaw),heightAt(onRoad(p))+.25+f*.62,p.z-side*Math.sin(p.yaw)+rear*Math.cos(p.yaw))
    m.rotation.y=i*.72;m.scale.setScalar(.18+f*.54)
    m.material.opacity=(1-f)*(shot?.21:.42)
    m.material.color.setHex((p.boost||nitroOn)?0x55eeff:0xfff4f2)
  }
}