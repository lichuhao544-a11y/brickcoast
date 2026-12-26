// District-driven streetlights, lit building windows, rotating lighthouse searchlight beams, contact shadows, brake/tail halos & drift/nitro exhaust particles.
const halos=[],streetSystems=[],dust=[],gate=new T.Group()
let beaconSweep=null
function gradientTexture(stops){
 const a=document.createElement('canvas');a.width=a.height=128
 const g=a.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64)
 for(const [v,col] of stops)f.addColorStop(v,col)
 g.fillStyle=f;g.fillRect(0,0,128,128);return new T.CanvasTexture(a)
}
const haze=gradientTexture([[0,'#fff'],[.21,'#ffffffac'],[.56,'#ffffff36'],[1,'#ffffff00']])
const contactTex=gradientTexture([[0,'#fff'],[.42,'#ffffffdc'],[.75,'#ffffff58'],[1,'#ffffff00']]),plane=new T.PlaneGeometry()
function shadowStamp(w,l){const s=new T.Mesh(plane,new T.MeshBasicMaterial({map:contactTex,color:0x1e112d,opacity:.67,transparent:true,depthWrite:false}));s.scale.set(w,l,1);scene.add(s);return s}
const carShade=shadowStamp(4.86,7.8),footShade=shadowStamp(1.32,1.06)
function glow(par,x,y,z,color,sz,op){const s=new T.Sprite(new T.SpriteMaterial({map:haze,color,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}));s.position.set(x,y,z);s.scale.setScalar(sz);par.add(s);return s}
function lampNet(group,id,pos){
 if(!pos.length)return
 const pools=new T.InstancedMesh(plane,new T.MeshBasicMaterial({color:0xffa141,map:haze,transparent:true,depthWrite:false,opacity:.52,blending:T.AdditiveBlending}),pos.length)
 const embers=new T.InstancedMesh(tile,new T.MeshBasicMaterial({color:0xffda7a}),pos.length)
 pos.forEach(([x,y,z,h,r],i)=>{room.position.set(x,y+.119,z);room.scale.set(r,r*1.13,1);room.rotation.set(-Math.PI/2,0,0);room.updateMatrix();pools.setMatrixAt(i,room.matrix);room.position.y=y+h;room.scale.set(.72,.45,.72);room.updateMatrix();embers.setMatrixAt(i,room.matrix)})
 group.add(pools,embers);streetSystems.push({id,pools,embers})
}
function installLights(){
 for(let i=0;i<districts.length;i++){
  const fx=[]
  for(const e of edges){
   if(e.key||e.type==='dirt'||typeof e.district!=='number'||districts.indexOf(closestDistrict(between(e.a,e.b,.5)))!==i)continue
   for(const s of [-1,1])for(let k=26;k<e.length-15;k+=52){const q=between(e.a,e.b,k/e.length);fx.push([q.x+s*9.21*Math.cos(e.angle),0,q.z-s*9.21*Math.sin(e.angle),5.89,19])}
  }
  lampNet(scene,i,fx)
 }
 for(const {e,deck} of spans){
  const fx=[]
  for(let k=5;k<e.length;k+=8){const t=k/e.length,q=between(e.a,e.b,t);for(const s of [-1,1])fx.push([q.x+s*8.82*Math.cos(e.angle),heightAt({e,t}),q.z-s*8.82*Math.sin(e.angle),1.45,18])}
  lampNet(deck,e.district,fx)
 }
 for(const o of collection)for(const s of [-1,1])halos.push(glow(o,s*.833,.803,2.526,0xff3615,1.36,.42))
 const car=wheel.getObjectByName('Carousel')
 for(let j=0;j<48;j++){const a=j*Math.PI/24,l=glow(car,38*Math.sin(a),38*Math.cos(a),4.7,j%2?0xff6b49:0xffdc4d,8,1);l.userData.lit=true;halos.push(l)}
 for(const [x,y,z,r] of [[148,47,199,26],[-47,33,197,21],[-47,55,190,12],[83,34,190,19]]){const l=glow(scene,x,y,z,0xffb244,r,.82);l.userData.lit=true;halos.push(l)}
 beaconSweep=new T.Group();beaconSweep.position.set(148,47.5,193)
 const cv=document.createElement('canvas');cv.width=64;cv.height=128
 const bg=cv.getContext('2d'),gr=bg.createLinearGradient(0,0,0,128)
 ;[[0,.72],[.28,.28],[.72,.06],[1,0]].forEach(([t,a])=>gr.addColorStop(t,'rgba(255,220,140,'+a+')'))
 bg.fillStyle=gr;bg.fillRect(0,0,64,128)
 const bm=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,opacity:.48,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),geo=new T.ConeGeometry(9.5,72,14,1,true)
 for(const s of [-1,1]){const cn=new T.Mesh(geo,bm);cn.rotation.z=s*(Math.PI/2-.14);cn.position.set(-s*36,-5.1,0);beaconSweep.add(cn)}
 scene.add(beaconSweep)
 for(let j=0;j<18;j++){const m=new T.Mesh(tile,new T.MeshBasicMaterial({transparent:true,color:0xf4eee6,depthWrite:false}));dust.push(m);scene.add(m)}
 const [gR,gW,gN,gD]=[0xff4438,0xfff9ec,0xd2fa40,0x142238].map(c=>new T.MeshBasicMaterial({color:c}))
 const put=(m,x,y,sx,sy,sz)=>{const o=new T.Mesh(tile,m);o.position.set(x,y,0);o.scale.set(sx,sy,sz);gate.add(o)}
 for(const s of [-1,1]){for(let k=0;k<6;k++)put(k%2?gW:gR,s*8.7,.65+k*1.12,.78,1.12,.78);put(gD,s*8.7,.35,1.35,.7,1.35)}
 put(gD,0,7.45,18.6,1.15,.92);put(gN,0,6.82,17.4,.28,1.02)
 for(let k=-6;k<=6;k++)put(k%2?gW:gR,k*1.32,7.48,1.22,.56,1.02)
 scene.add(gate)
}
const closestDistrict=q=>districts.reduce((a,b)=>dist(q,a.center)<dist(q,b.center)?a:b)
function animateLights(){
 const pos=actor()
 for(const [sh,q] of [[carShade,p],[footShade,pos]]){const e=onRoad(q);sh.position.set(q.x,heightAt(e)+.085,q.z);sh.rotation.set(-Math.PI/2,q.yaw||0,0,'YXZ');sh.visible=e?.e.key?false:sh!==footShade||!!carPark}
 const lm=night||dusk
 for(const {id,pools,embers} of streetSystems)pools.visible=embers.visible=!!(lm&&save.lit[id])
 for(const l of halos){if(l.userData.lit)l.visible=!!(lm&&save.lit[0]);else{const br=held.has('KeyS')&&!carPark;l.visible=lm||br;l.material.opacity=br?.89:lm?.72:0}}
 if(beaconSweep){beaconSweep.visible=!!(lm&&save.lit[0]);beaconSweep.rotation.y=clock*.42+1.25}
 gate.visible=!!active||shot==='race'
 if(shot==='race'){gate.position.set(0,heightAt(onRoad(point(0,312))),312);gate.rotation.y=0}
 else if(active){gate.position.set(active.to.x,heightAt(onRoad(active.to)),active.to.z);const fr=active.race?active.path[active.index-1]:route.at(-2)||p;gate.rotation.y=Math.atan2(fr.x-active.to.x,fr.z-active.to.z)}
 for(let i=0;i<18;i++){
  const m=dust[i],f=(i/18+clock*1.39)%1;m.visible=!!(p.drifting||p.boost||nitroOn);if(!m.visible)continue
  const sd=(i%2?1:-1)*(1+f*.51),rr=1.65+f*(shot?3.09:6.9)
  m.position.set(p.x+sd*Math.cos(p.yaw)+rr*Math.sin(p.yaw),heightAt(onRoad(p))+.25+f*.62,p.z-sd*Math.sin(p.yaw)+rr*Math.cos(p.yaw))
  m.rotation.y=i*.72;m.scale.setScalar(.18+f*.54);m.material.opacity=(1-f)*(shot?.21:.42);m.material.color.setHex((p.boost||nitroOn)?0x55eeff:0xfff4f2)
 }
}