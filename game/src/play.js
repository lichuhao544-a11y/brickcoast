// 120Hz fixed-tick loop, natural sinusoidal courier walk/scarf animation, night headlights & reproducible ?shot=cover|map|walk|night views.
let car,hero,wheel,aim=0,camYaw=0,dt=0,phase=0,distanceView=0,look=0,high=false
const icons=[],ribbons=[],flags=[],lamps=[],headBeams=[],petals=[],starShape=new T.Shape()
for(let j=0;j<10;j++){const a=j*Math.PI/5,r=j%2?.526:1.096;starShape[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
starShape.closePath()
const starGeo=new T.ExtrudeGeometry(starShape,{depth:.27,bevelThickness:.09,bevelSize:.078,bevelSegments:2})
function icon(item){
 const g=new T.Group(),gm=new T.MeshStandardMaterial({color:0xffbd0b,emissive:0xd76b07,metalness:.23,roughness:.275})
 if(item.kind==='star')g.add(new T.Mesh(starGeo,gm))
 else{const b=new T.Mesh(tile,new T.MeshStandardMaterial({color:0xff7020,emissive:0x9a2602,roughness:.36,metalness:.06}));b.scale.set(1.66,.748,1.052);g.add(b);for(const x of [-.44,.44]){const s=new T.Mesh(tile,gm);s.position.set(x,.46,0);s.scale.set(.465,.23,.5);g.add(s)}}
 g.position.set(item.x,1.42,item.z);icons.push({item,g});scene.add(g)
}
function roadArrows(){
 const mat=new T.MeshBasicMaterial({color:0x52f6ef,transparent:true,opacity:.85})
 for(let i=0;i<36;i++){const g=new T.Group();for(const s of [-1,1]){const m=new T.Mesh(tile,mat);m.position.set(s*.53,0,-.35);m.scale.set(1.57,.046,.38);m.rotation.y=-s*.69;g.add(m)};ribbons.push(g);scene.add(g)}
}
function showRoute(){
 let s=actor(),i=0,off=7.5
 for(const b of route){
  const len=dist(s,b);if(len<.05){s=b;continue}
  while(off<len&&i<ribbons.length){const v=between(s,b,off/len),g=ribbons[i++];g.visible=true;g.position.set(v.x,heightAt(onRoad(v))+.108,v.z);g.rotation.y=Math.atan2(s.x-b.x,s.z-b.z);off+=9.5}
  off-=len;s=b
 }
 while(i<ribbons.length)ribbons[i++].visible=false
}
function prepareRig(rig){const g=n=>rig.getObjectByName(n),bd=g('Body');rig.userData.rig={body:bd,head:g('Head'),scarf:g('Scarf'),tip:g('ScarfTip'),bodyY:bd?bd.position.y:0,armL:g('Arm-1'),armR:g('Arm1'),legL:g('Leg-1'),legR:g('Leg1')};return rig}
function animateCourier(rig,st,seed=0){
 const r=rig.userData.rig;if(!r)return
 const b=clamp(st.blend||0,0,1.35),w=st.stride||0,dir=(st.speed||0)<-.1?-1:1,tn=clamp(st.scarfLag||st.turnRate||0,-3,3),s=Math.sin(w),id=clamp(1-b,0,1),br=Math.sin(clock*2.2+seed),sp=.075+.035*b+br*.018*id,wf=clock*(4.2+b*4.8)+seed
 if(r.legL)r.legL.rotation.x=s*.62*b*dir;if(r.legR)r.legR.rotation.x=-s*.62*b*dir
 if(r.armL){r.armL.rotation.x=-s*.54*b*dir;r.armL.rotation.z=-sp};if(r.armR){r.armR.rotation.x=s*.54*b*dir;r.armR.rotation.z=sp}
 if(r.body){r.body.position.y=r.bodyY+Math.abs(s)*.048*b+br*.012*id;r.body.rotation.set(-.065*b*dir+br*.014*id,s*.085*b,clamp(-tn*.045,-.12,.12)*b)}
 if(r.head)r.head.rotation.set(Math.sin(clock*1.15+seed)*.032*id+.03*b,Math.sin(clock*.72+seed)*Math.pow(Math.max(0,Math.sin(clock*.31+seed*.7)),2)*.26*id+clamp(tn*.12,-.24,.24),0)
 if(r.scarf)r.scarf.rotation.set(.08+.36*b+Math.sin(wf)*(.09+.14*b),0,clamp(-tn*.15,-.32,.32)+Math.cos(wf*.8)*.05)
 if(r.tip)r.tip.rotation.set(.06+.24*b+Math.sin(wf-1.15)*(.12+.2*b),0,clamp(-tn*.18,-.36,.36)+Math.sin(wf*.9-1)*.08)
}
function spawnPetals(){const m0=new T.MeshBasicMaterial({color:0xffadc4,side:T.DoubleSide}),g0=new T.PlaneGeometry(.24,.18);for(let i=0;i<24;i++){const m=new T.Mesh(g0,m0);m.userData={x:-14.5+(i%5)*1.35,y:2.8+(i%5)*1.2,z:443+(i%6)*1.7,s:.7+i%4*.25,p:i*.9};scene.add(m);petals.push(m)}}
function movingParts(){
 const q=actor(),hit=onRoad(p),h=heightAt(hit);pose(car,p,h)
 if(hit?.e.key){const {e,t}=hit,sl=(heightAt({e,t:t+.005})-heightAt({e,t:t-.005}))/(.01*e.length);car.rotation.x=-Math.atan(sl)*Math.cos(p.yaw-e.angle)}
 people();hero.visible=!!carPark&&!me().i;if(carPark&&me().i)walkPilot(q)
 if(hero.visible){hero.position.set(q.x,heightAt(onRoad(q)),q.z);hero.rotation.y=q.visualYaw??q.yaw;animateCourier(hero,q,0)}
 const rot=wheel.getObjectByName('Carousel');rot.rotation.z=.056*clock+.126
 for(const r of [rot,...extraRotors]){r.rotation.z=rot.rotation.z;for(const o of r.children)if(o.name.startsWith('Cabin'))o.rotation.z=-r.rotation.z}
 millRotors.forEach((m,i)=>m.rotation.z=-clock*(.52+(i%3)*.11)-i*.7)
 for(const m of petals){const d=m.userData,t=(clock*d.s+d.p)%6;m.visible=dist(q,d)<95;if(m.visible){m.position.set(d.x+Math.sin(clock*1.4+d.p)*1.8+t*.35,Math.max(.18,d.y+4.2-t*.95),d.z+Math.cos(clock*1.1+d.p)*1.4);m.rotation.set(clock*1.6+d.p,clock*1.2,clock*.9+d.p)}}
 for(const {item,g} of icons){g.visible=dist(q,item)<148&&(!item.hidden||!!save.lit[item.district])&&!(item.kind==='star'?save.stars[item.id]:item.until>clock);if(g.visible){g.rotation.y=clock*1.7+item.x;g.position.y=1.48+.19*Math.sin(clock*3+item.z)+heightAt(onRoad(item))}}
 updateSpans();showRoute();animateLights();animateAmbientLife();renderRivals()
 sea.position.set(q.x,-4.1,q.z);sea.material.uniforms.time.value=clock;sea.material.uniforms.dark.value=night?1:0;sea.material.uniforms.sunset.value=dusk?1:0
 for(const l of lamps)l.visible=night;for(const b of headBeams)b.visible=night||dusk
}
function view(q){
 const h=heightAt(onRoad(q));if(!distanceView)look*=Math.exp(-dt*2.6)
 const ty=carPark&&q.visualYaw!==undefined?q.visualYaw:q.yaw
 camYaw+=Math.atan2(Math.sin(ty-camYaw),Math.cos(ty-camYaw))*(1-Math.exp(-dt*7))
 const ang=camYaw+look,len=high?17:carPark?4.35:8.51+Math.abs(q.speed)*.055,y=high?14:carPark?1.88:3.53
 camera.fov=high?52:carPark?(sprinting?48:45):48+Math.abs(q.speed)*.19+(p.boost?5:0)+(nitroOn?4.5:0)
 camera.position.set(q.x+Math.sin(ang)*len,h+y,q.z+Math.cos(ang)*len)
 if(!high&&!shot&&!nearWorld())for(let k=1;k<=6;k++)if(solids.some(b=>inside(between(q,camera.position,k/6),b,.44))){camera.position.set(mix(q.x,camera.position.x,.72),camera.position.y+Math.min(13,(7-k)*3.2),mix(q.z,camera.position.z,.72));break}
 camera.rotation.set(high?-.595:carPark?-.135:-.171,ang,0,'YXZ');if(!high&&camera.position.y>h+y+.5)camera.lookAt(q.x,h+1,q.z)
 if(shot==='cover'){camera.fov=53;camera.position.set(-1.35,3.42,461.2);camera.rotation.set(-.102,.004,0,'YXZ')}
 if(shot==='walk'){camera.fov=48;camera.position.set(-2.35,2.32,446.5);camera.lookAt(-1.1,1.3,434.2)}
 if(shot==='night'){camera.fov=54;camera.position.set(-15.2,10.5,391.2);camera.lookAt(22,6.2,315)}
 if(menu==='result'&&result.won&&!result.race&&!result.quest){const a=recipient(result.job),r=a.yaw||0;camera.position.set(a.x+Math.sin(r)*4,1.56,a.z+Math.cos(r)*4);camera.lookAt(a.x-Math.cos(r)*1.98,.97,a.z+Math.sin(r)*1.98)}
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
// Shared mid-game album state (4/8 districts lit, 30/60 deliveries, 80/160 stars, 8/16 builds, 30 bricks) isolated from player save.
function harbourAlbum(){
 const res=new Set([0,1,2,6]);let jc=0
 jobs.forEach((j,i)=>{if(res.has(j.district)){save.lit[j.district]=true;if(jc<30){save.jobs['job'+i]=true;jc++}}})
 for(const it of pickups)if(res.has(it.district)&&it.kind==='star')save.stars[it.id]=true
 for(const s of sites)if(res.has(s.district))save.built[s.key]=true
 save.bricks=30
}
function stage(){
 if(!shot)return;harbourAlbum();clock=4.68
 if(shot==='cover'){p=driver(-2.95,450.96,-.473);p.speed=25.8;p.steer=-.27;focus=hall;navigate()}
 if(shot==='night'){night=true;dusk=false;p=driver(-1.6,374,-.04);p.speed=21.7;p.steer=-.06;p.spin=-14;focus=hall;navigate()}
 if(shot==='walk'){p=driver(-1.65,435.4,.54);carPark=Object.assign(driver(-5.3,435.6,-.86),{visualYaw:1.48,blend:1,stride:1.42,speed:6.4,turnRate:.45,scarfLag:.42});board('jobs');selected=entries.indexOf(jobs[0])}
 if(shot==='map'){menu='map';focus=towns[6].a;navigate()}
}
async function boot(){
 const L=await Promise.all(['Sprint','Courier','Clock','Wheel','Beacon','Parcel','Rover','Roadster','Interceptor','Snowcat','Buggy'].map(model))
 prepareGarage({Sprint:bake(L[0]),Parcel:bake(L[5]),Rover:bake(L[6]),Roadster:bake(L[7]),Interceptor:bake(L[8]),Snowcat:bake(L[9]),Buggy:bake(L[10])})
 hero=prepareRig(bake(L[1]));scene.add(hero)
 place(bake(L[2]),-47,189,.91,.16);obstacle(-47,189,16,16);wheel=place(bake(L[3]),83,184,.78,-.23);obstacle(83,184,50,15);place(bake(L[4]),148,193,1.04);obstacle(148,193,15,15)
 const hcv=document.createElement('canvas');hcv.width=32;hcv.height=128
 const hg=hcv.getContext('2d'),gr=hg.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,246,208,.44)');gr.addColorStop(.38,'rgba(255,238,188,.14)');gr.addColorStop(1,'rgba(255,230,170,0)');hg.fillStyle=gr;hg.fillRect(0,0,32,128)
 const bg=new T.ConeGeometry(1.15,10.5,12,1,true),bm=new T.MeshBasicMaterial({map:new T.CanvasTexture(hcv),transparent:true,opacity:.48,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
 for(const s of [-1,1]){const l=new T.SpotLight(0xfff3c7,220,55,.43,.56,1.12);l.position.set(s*.77,.84,-2.41);l.target.position.set(s*3,0,-21);l.visible=false;car.add(l,l.target);lamps.push(l);const bm2=new T.Mesh(bg,bm);bm2.rotation.x=Math.PI/2-.04;bm2.position.set(s*.82,.56,-7.6);bm2.visible=false;car.add(bm2);headBeams.push(bm2)}
 stage();harbourArt();headlands();districtArt({clock:L[2],wheel:L[3],beacon:L[4]});populateVerge()
 for(const e of edges)if(!e.key)pave(e)
 dressTown();commitBlocks();streets();for(const e of sites)makeSpan(e)
 pickups.forEach(icon);roadArrows();spawnPetals();installAmbientLife();installLights()
 if(streamEnabled){if(shot==='map'){for(let i=0;i<=2;i++)for(let j=-1;j<=1;j++)createCell(i,j)}else{createCell(0,0);stream(actor())}}
 resize();let prev=performance.now(),debt=0,frames=0
 function frame(t){
  dt=Math.min(.18,Math.max(0,(t-prev)/1000));prev=t;debt+=dt
  while(debt>=1/120){tick(1/120);debt-=1/120}
  movingParts();view(actor());environment(actor());gl.render(scene,camera);if(typeof hud==='function')hud()
  if(++frames>=3){window.ready=window.__shotReady=true;if(shot)return}
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
const resize=()=>{gl.setPixelRatio(Math.min(devicePixelRatio,1.5,(shot?1680:1000)/innerWidth));gl.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight}
addEventListener('resize',resize)
boot().catch(e=>{console.error(e.stack);document.body.append(e.message)})