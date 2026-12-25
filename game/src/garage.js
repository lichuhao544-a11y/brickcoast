// 8 playable cars across 3 original Blender chassis (Sprint, Parcel, Rover), PMREM clearcoat/glass finishes, grounded turntable showroom & driver record.
const fleet=[
 {name:'Sprint',model:'Sprint',color:0xf9fbff,trim:0xf22524,speed:28,grip:1,dirt:.59,stars:0},
 {name:'Sunburst',model:'Sprint',color:0xffb51a,trim:0x17213b,speed:30,grip:.97,dirt:.58,stars:6},
 {name:'Parcel',model:'Parcel',color:0xf5fbff,trim:0x1883cf,speed:24,grip:1.12,dirt:.77,stars:0},
 {name:'Rover',model:'Rover',color:0x219173,trim:0xffcf47,speed:26,grip:1.08,dirt:.95,stars:0},
 {name:'Tangerine',model:'Parcel',color:0xff7730,trim:0xffedc6,speed:27,grip:1.04,dirt:.8,stars:15},
 {name:'Glacier',model:'Rover',color:0xd9f8ff,trim:0x188aca,speed:29,grip:1,dirt:.92,stars:25},
 {name:'Afterglow',model:'Sprint',color:0x25234d,trim:0xff386b,speed:33,grip:.95,dirt:.61,stars:40,contracts:3},
 {name:'Summit',model:'Rover',color:0xb0dc39,trim:0x1e3042,speed:31,grip:1.05,dirt:.98,stars:60,contracts:6}
]
const showRoom=new T.Scene(),showCam=new T.PerspectiveCamera(39,1,.1,80)
const collection=[]
function finishMaterial(mat,hex){
  const key=mat.name
  let out=mat
  if(key==='Pearl'){
    out=new T.MeshPhysicalMaterial({
      name:key,color:hex!==undefined?hex:mat.color.clone(),
      roughness:.17,metalness:.08,clearcoat:.86,clearcoatRoughness:.10,envMap:dayEnv,envMapIntensity:1.1
    })
  }else if(key==='Signal'||key==='Tangerine'){
    const col=new T.Color(hex!==undefined?hex:mat.color)
    col.multiplyScalar(.66)
    out=new T.MeshPhysicalMaterial({
      name:key,color:col,
      roughness:.22,metalness:.05,clearcoat:.68,clearcoatRoughness:.14,envMap:dayEnv,envMapIntensity:.72
    })
  }else if(key==='Marine'){
    const col=mat.color.clone().multiplyScalar(.48)
    out=new T.MeshPhysicalMaterial({
      name:key,color:col,
      roughness:.05,metalness:.26,clearcoat:1,clearcoatRoughness:.03,envMap:dayEnv,envMapIntensity:1.45
    })
  }else if(key==='Alloy'){
    out=mat.clone();out.roughness=.18;out.metalness=.86;out.envMap=dayEnv;out.envMapIntensity=1.4
  }else if(key==='Graphite'){
    out=mat.clone();out.roughness=.36;out.metalness=.18;out.envMap=dayEnv;out.envMapIntensity=.75
  }else if(key==='Rubber'){
    out=mat.clone();out.roughness=.84;out.metalness=.02
  }
  if(out.envMap)envMaterials.push(out)
  return out
}
function prepareGarage(models){
  for(const v of fleet){
    const copy=chassis(models[v.model].clone())
    const palette=new Map()
    copy.traverse(m=>{
      if(!m.isMesh)return
      const key=m.material.name
      if(!palette.has(key)){
        const hex=key==='Pearl'?v.color:key==='Signal'?v.trim:undefined
        palette.set(key,finishMaterial(m.material,hex))
      }
      m.material=palette.get(key)
    })
    collection.push(copy)
  }
  showRoom.background=new T.Color(0x16233a)
  showRoom.environment=dayEnv
  const soft=new T.DirectionalLight(0xffe9ca,2.2);soft.position.set(5,9,-3)
  const rim=new T.DirectionalLight(0x77ceff,1.55);rim.position.set(-4,5,5)
  showRoom.add(soft,rim,new T.HemisphereLight(0xddebff,0x6e82b4,.9))
  for(const [y,h,r,col] of [[-.41,.6,4.92,0x101a30],[-.147,.053,4.91,0x55e6c8],[-.068,.123,4.91,0x27354c]]){
    const stage=new T.Mesh(new T.CylinderGeometry(r,r,h,64),new T.MeshStandardMaterial({color:col,roughness:.44,metalness:.20}))
    stage.position.y=y;showRoom.add(stage)
  }
  const scv=document.createElement('canvas');scv.width=256;scv.height=256
  const sg=scv.getContext('2d')
  sg.save();sg.translate(128,128);sg.scale(.78,1)
  const sgrad=sg.createRadialGradient(0,0,18,0,0,118)
  sgrad.addColorStop(0,'rgba(4,8,18,.84)');sgrad.addColorStop(.58,'rgba(6,12,24,.52)');sgrad.addColorStop(1,'rgba(6,12,24,0)')
  sg.fillStyle=sgrad;sg.fillRect(-160,-160,320,320);sg.restore()
  const padPivot=new T.Group()
  const padShadow=new T.Mesh(new T.PlaneGeometry(3.6,6.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(scv),transparent:true,depthWrite:false}))
  padShadow.rotation.x=-Math.PI/2;padShadow.position.y=.003
  padPivot.add(padShadow)
  showRoom.userData.shadow=padPivot;showRoom.add(padPivot)
  equip(save.vehicle)
}
function equip(i){
  if(car)scene.remove(car)
  car=collection[i];scene.add(car);save.vehicle=i
  for(let lamp of lamps)car.add(lamp,lamp.target)
  if(typeof headBeams!=='undefined')for(let beam of headBeams)car.add(beam)
}
function unlocked(v){
  return count(save.stars)>=v.stars&&(!v.contracts||districts.some((d,i)=>stamps(i)>=v.contracts))
}
function chooseCar(){
  if(!unlocked(fleet[selected]))return
  equip(selected);persist();menu='';tell(spec().name+' ready')
}
function garage(){
  const v=fleet[selected],item=collection[selected]
  showRoom.add(item)
  const rotY=Math.sin(performance.now()/3200)*1.1+.15
  item.position.set(0,0,0);item.rotation.set(0,rotY,0)
  if(showRoom.userData.shadow)showRoom.userData.shadow.rotation.y=rotY
  item.wheels.forEach(w=>w.rotation.set(0,0,0))
  showCam.aspect=innerWidth/innerHeight;showCam.position.set(6,3,-7);showCam.lookAt(0,1,0)
  showCam.setViewOffset(innerWidth,innerHeight,-innerWidth*.148,0,innerWidth,innerHeight)
  gl.render(showRoom,showCam)
  showRoom.remove(item)
  if(item===car)scene.add(item)
  box(0,0,344,H,'#0d172a')
  label('GARAGE',28,55,37,lime,900,'left',true)
  label('SELECT CHASSIS    /    '+count(save.stars)+' ★',30,99,15)
  fleet.forEach((f,i)=>{
    const y=138+i*58
    box(21,y,300,49,selected===i?lime:'#21344e',5)
    circle(48,y+24,10,'#'+f.color.toString(16).padStart(6,'0'))
    label(f.name,72,y+25,19,selected===i?ink:white,900)
    label(!unlocked(f)?f.stars+' ★':save.vehicle===i?'IN USE':f.model,302,y+25,13,selected===i?ink:muted,800,'right')
    clicks.push({x:21,y,w:300,h:49,action:()=>selected=i})
  })
  label('← →   Browse       Esc   Back',28,H-43,16,muted)
  label(v.name.toUpperCase(),380,58,42,white,900,'left',true)
  label(Math.round(v.speed*3.6)+' KM/H   /   GRIP '+Math.round(v.grip*100)+'   /   DIRT '+Math.round(v.dirt*100)+'%',380,105,19,cyan)
  const condition=v.stars+' stars'+(v.contracts?' + '+v.contracts+' deliveries in one district':'')
  button(W-418,H-85,386,56,unlocked(v)?'ENTER    /    DRIVE':condition,chooseCar,unlocked(v)?lime:'#dae7f4')
}
function medalReport(){
  const x=W/2-365,y=H/2-306
  box(x,y,730,612,'#09152af5',12)
  label('DRIVER RECORD',x+32,y+47,34,lime,900,'left',true)
  const total=islandCount(save.jobs),stars=islandCount(save.stars)
  label(total+'/36 DELIVERIES      '+stars+'/120 STARS      '+islandCount(save.built)+'/12 BUILDS',x+32,y+94,17)
  for(let i=0;i<6;i++){
    const d=districts[i],n=stamps(i),row=y+151+49*i
    label(d.name,x+32,row,19,d.color)
    label(n+' / 6',x+254,row,17)
    label(n?rewardFor(n):'First light pending',x+349,row,16,n?white:muted)
  }
  const wins=races.filter((v,i)=>save.times['race'+i]).length
  label(wins+' RACES WON    /    '+(count(save.jobs)-total)+' OUTPOSTS LIT    /    '+count(save.stars)+' TOTAL STARS',x+32,y+456,17,cyan)
  label('Exploration medal     '+(stars>=120?'GOLD':stars>=60?'SILVER':stars>=20?'BRONZE':'20 stars for bronze'),x+32,y+498,18,gold)
  button(x+32,y+539,666,47,'ESC    /    RESUME',()=>menu='')
}