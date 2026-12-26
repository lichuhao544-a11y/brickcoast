// 16 playable cars across 7 original Blender 4.5 chassis (Sprint, Parcel, Rover, Roadster, Interceptor, Snowcat, Buggy), PMREM clearcoat/glass finishes, 4-stat garage & 8-district medals.
const fleet=[
 {name:'Sprint',model:'Sprint',color:0xf9fbff,trim:0xf22524,speed:28,accel:1,grip:1,drift:1,dirt:.59,stars:0},
 {name:'Parcel',model:'Parcel',color:0xf5fbff,trim:0x1883cf,speed:24,accel:.92,grip:1.12,drift:.88,dirt:.77,stars:0},
 {name:'Rover',model:'Rover',color:0x219173,trim:0xffcf47,speed:26,accel:.96,grip:1.08,drift:.94,dirt:.95,stars:0},
 {name:'Breeze',model:'Roadster',color:0x36d6e6,trim:0xffffff,speed:29,accel:1.08,grip:1.06,drift:1.12,dirt:.56,stars:0},
 {name:'Sunburst',model:'Sprint',color:0xffb51a,trim:0x17213b,speed:30,accel:1.06,grip:.98,drift:1.08,dirt:.58,stars:6},
 {name:'Kart Pop',model:'Buggy',color:0xff5f8f,trim:0xffffff,speed:27,accel:1.18,grip:1.18,drift:1.24,dirt:.74,stars:0,wins:1},
 {name:'Frostbite',model:'Snowcat',color:0xeef7ff,trim:0xff6a24,speed:27,accel:.98,grip:1.1,drift:.92,dirt:.99,stars:10},
 {name:'Tangerine',model:'Parcel',color:0xff7730,trim:0xffedc6,speed:27,accel:1.02,grip:1.04,drift:.96,dirt:.8,stars:15},
 {name:'Coast Patrol',model:'Interceptor',color:0xf5f9ff,trim:0x1f7aff,speed:31,accel:1.12,grip:1.04,drift:1.1,dirt:.66,stars:0,wins:3},
 {name:'Sunset GT',model:'Roadster',color:0xff4438,trim:0xffd24a,speed:31,accel:1.14,grip:1.02,drift:1.18,dirt:.58,stars:20},
 {name:'Glacier',model:'Rover',color:0xd9f8ff,trim:0x188aca,speed:29,accel:1.04,grip:1.02,drift:.98,dirt:.92,stars:25},
 {name:'Dune Hop',model:'Buggy',color:0xc8f830,trim:0x1c283d,speed:30,accel:1.22,grip:1.15,drift:1.28,dirt:.88,stars:0,wins:6},
 {name:'Polar Ops',model:'Snowcat',color:0x234278,trim:0xe3ff3d,speed:30,accel:1.06,grip:1.12,drift:1,dirt:1,stars:35},
 {name:'Afterglow',model:'Sprint',color:0x25234d,trim:0xff386b,speed:33,accel:1.16,grip:.96,drift:1.16,dirt:.61,stars:40,contracts:3},
 {name:'Vanguard',model:'Interceptor',color:0x1b263b,trim:0x36f0e8,speed:34,accel:1.2,grip:1.03,drift:1.18,dirt:.68,stars:0,wins:12},
 {name:'Summit',model:'Rover',color:0xb0dc39,trim:0x1e3042,speed:32,accel:1.14,grip:1.08,drift:1.06,dirt:.98,stars:60,contracts:6}
]
const showRoom=new T.Scene(),showCam=new T.PerspectiveCamera(39,1,.1,80),collection=[]
function finishMaterial(mat,hex){
 const k=mat.name;let out=mat
 if(k==='Pearl')out=new T.MeshPhysicalMaterial({name:k,color:hex??mat.color.clone(),roughness:.17,metalness:.08,clearcoat:.86,clearcoatRoughness:.1,envMap:dayEnv,envMapIntensity:1.1})
 else if(k==='Signal'||k==='Tangerine')out=new T.MeshPhysicalMaterial({name:k,color:new T.Color(hex??mat.color).multiplyScalar(.7),roughness:.22,metalness:.05,clearcoat:.68,clearcoatRoughness:.14,envMap:dayEnv,envMapIntensity:.72})
 else if(k==='Marine')out=new T.MeshPhysicalMaterial({name:k,color:mat.color.clone().multiplyScalar(.48),roughness:.05,metalness:.26,clearcoat:1,clearcoatRoughness:.03,envMap:dayEnv,envMapIntensity:1.45})
 else if(k==='Alloy'||k==='Graphite'){out=mat.clone();out.roughness=k==='Alloy'?.18:.36;out.metalness=k==='Alloy'?.86:.18;out.envMap=dayEnv;out.envMapIntensity=k==='Alloy'?1.4:.75}
 else if(k==='Rubber'){out=mat.clone();out.roughness=.84;out.metalness=.02}
 if(out.envMap)envMaterials.push(out);return out
}
function prepareGarage(models){
 for(const v of fleet){
  const copy=chassis(models[v.model].clone()),pal=new Map()
  copy.traverse(m=>{if(!m.isMesh)return;const k=m.material.name;if(!pal.has(k))pal.set(k,finishMaterial(m.material,k==='Pearl'?v.color:k==='Signal'?v.trim:undefined));m.material=pal.get(k)})
  collection.push(copy)
 }
 showRoom.background=new T.Color(0x16233a);showRoom.environment=dayEnv
 const s=new T.DirectionalLight(0xffe9ca,2.2),rm=new T.DirectionalLight(0x77ceff,1.55);s.position.set(5,9,-3);rm.position.set(-4,5,5);showRoom.add(s,rm,new T.HemisphereLight(0xddebff,0x6e82b4,.9))
 for(const [y,h,r,col] of [[-.41,.6,4.92,0x101a30],[-.147,.053,4.91,0x55e6c8],[-.068,.123,4.91,0x27354c]]){const st=new T.Mesh(new T.CylinderGeometry(r,r,h,64),new T.MeshStandardMaterial({color:col,roughness:.44,metalness:.2}));st.position.y=y;showRoom.add(st)}
 const scv=document.createElement('canvas');scv.width=scv.height=256;const sg=scv.getContext('2d');sg.save();sg.translate(128,128);sg.scale(.78,1)
 const gr=sg.createRadialGradient(0,0,18,0,0,118);gr.addColorStop(0,'rgba(4,8,18,.84)');gr.addColorStop(.58,'rgba(6,12,24,.52)');gr.addColorStop(1,'rgba(6,12,24,0)');sg.fillStyle=gr;sg.fillRect(-160,-160,320,320);sg.restore()
 const pv=new T.Group(),ps=new T.Mesh(new T.PlaneGeometry(3.6,6.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(scv),transparent:true,depthWrite:false}));ps.rotation.x=-Math.PI/2;ps.position.y=.003;pv.add(ps);showRoom.userData.shadow=pv;showRoom.add(pv)
 equip(save.vehicle)
}
function equip(i){if(car)scene.remove(car);car=collection[i];scene.add(car);save.vehicle=i;stripe();for(const l of lamps)car.add(l,l.target);for(const b of headBeams)car.add(b)}
const raceWins=()=>Object.values(save.trophies||{}).filter(r=>r===1).length+races.filter((v,i)=>save.times['race'+i]&&!save.trophies?.['race'+i]).length
const podiumCount=()=>Object.values(save.trophies||{}).filter(r=>r>=1&&r<=3).length
const unlocked=v=>count(save.stars)>=(v.stars||0)&&(!v.wins||raceWins()>=v.wins)&&(!v.contracts||districts.some((d,i)=>stamps(i)>=v.contracts))
const unlockReason=v=>[v.stars?v.stars+' ★':'',v.wins?v.wins+' win'+(v.wins>1?'s':''):'',v.contracts?v.contracts+' jobs':''].filter(Boolean).join(' + ')||'Starter'
function chooseCar(){if(!unlocked(fleet[selected]))return;equip(selected);persist();menu='';tell(spec().name+' ready')}
function statBar(x,y,w,name,val,mx,col){label(name,x,y,12,muted,800);label(Math.round(val/mx*100),x+w,y,12,white,900,'right');box(x,y+11,w,7,'#1d2f49',3);box(x,y+11,w*clamp(val/mx,0,1),7,col,3)}
function garage(){
 const v=fleet[selected],item=collection[selected],rotY=Math.sin(performance.now()/3200)*1.1+.15
 showRoom.add(item);item.position.set(0,0,0);item.rotation.set(0,rotY,0);if(showRoom.userData.shadow)showRoom.userData.shadow.rotation.y=rotY
 item.wheels.forEach(w=>w.rotation.set(0,0,0));showCam.aspect=innerWidth/innerHeight;showCam.position.set(6.2,3.1,-7.2);showCam.lookAt(0,1,0);showCam.setViewOffset(innerWidth,innerHeight,-innerWidth*.19,0,innerWidth,innerHeight)
 gl.render(showRoom,showCam);showRoom.remove(item);if(item===car)scene.add(item)
 box(0,0,432,H,'#0c1629');label('GARAGE  ·  '+fleet.length+' CARS',24,42,30,lime,900,'left',true);label(count(save.stars)+' ★    /    '+raceWins()+' WINS    /    7 CHASSIS',24,78,13,cyan,800)
 fleet.forEach((f,i)=>{
  const gx=18+(i%2)*202,gy=104+Math.floor(i/2)*76,open=unlocked(f)
  box(gx,gy,192,66,selected===i?lime:open?'#1d2f49':'#131f33',6);circle(gx+22,gy+24,9,'#'+f.color.toString(16).padStart(6,'0'));circle(gx+22,gy+24,4,'#'+f.trim.toString(16).padStart(6,'0'))
  label(f.name,gx+38,gy+24,15,selected===i?ink:open?white:muted,900,'left',false,146);label(f.model.toUpperCase(),gx+16,gy+50,10,selected===i?'#18283e':muted,800)
  label(!open?(f.wins?f.wins+'W':f.stars+'★'):save.vehicle===i?'ACTIVE':Math.round(f.speed*3.6)+' KMH',gx+180,gy+50,10,selected===i?ink:open?cyan:'#ff9850',900,'right')
  clicks.push({x:gx,y:gy,w:192,h:66,action:()=>selected=i})
 })
 pilotPanel();label('← ↑ ↓ →  Browse 16 cars     Esc  Back',24,H-28,13,muted)
 const rx=466;label(v.name.toUpperCase(),rx,46,42,white,900,'left',true);label(v.model.toUpperCase()+' CHASSIS   /   '+Math.round(v.speed*3.6)+' KM/H   /   OFF-ROAD '+Math.round(v.dirt*100)+'%',rx,86,15,cyan,800)
 box(rx,110,332,126,'#0a1527d8',8)
 statBar(rx+16,128,136,'TOP SPEED',v.speed,35,lime);statBar(rx+178,128,136,'ACCEL',v.accel,1.25,cyan);statBar(rx+16,184,136,'HANDLING',v.grip,1.22,gold);statBar(rx+178,184,136,'DRIFT',v.drift,1.3,'#ff8c42')
 button(W-412,H-82,380,54,unlocked(v)?'ENTER   /   DRIVE '+v.name.toUpperCase():'UNLOCK: '+unlockReason(v),chooseCar,unlocked(v)?lime:'#3a4c66',unlocked(v)?ink:white)
}
function medalReport(){
 const x=W/2-365,y=H/2-326,tot=islandCount(save.jobs),st=islandCount(save.stars)
 box(x,y,730,652,'#09152af5',12);label('DRIVER RECORD',x+32,y+44,32,lime,900,'left',true)
 label(tot+'/'+jobs.length+' DELIVERIES   '+count(save.quests||{})+'/'+quests.length+' QUESTS   '+st+'/'+starTotal()+' STARS   '+islandCount(save.built)+'/'+sites.length+' BUILDS',x+32,y+86,15)
 districts.forEach((d,i)=>{const n=stamps(i),row=y+134+42*i;label(d.name,x+32,row,17,d.color);label(n+' done',x+254,row,15);label(n?rewardFor(n):'First light pending',x+349,row,15,n?white:muted)})
 label(raceWins()+'/'+races.length+' WINS   '+podiumCount()+' PODIUMS   '+(save.cups||0)+' CUPS   '+tracks.length+' TRACKS   '+fleet.filter(unlocked).length+'/'+fleet.length+' CARS',x+32,y+492,15,cyan)
 label('Exploration medal     '+(st>=140?'GOLD':st>=70?'SILVER':st>=20?'BRONZE':'20 stars for bronze'),x+32,y+534,17,gold)
 button(x+32,y+578,666,46,'ESC    /    RESUME',()=>menu='')
}