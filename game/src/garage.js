// Eight performance and paint specifications, on three original chassis.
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
function prepareGarage(models){
  for(const v of fleet){
    const copy=chassis(models[v.model].clone())
    const palette=new Map()
    copy.traverse(m=>{
      if(!m.isMesh)return
      const key=m.material.name
      if(key!=='Signal'&&key!=='Pearl')return
      if(!palette.has(key)){
        const mat=m.material.clone()
        mat.color.setHex(key==='Pearl'?v.color:v.trim)
        palette.set(key,mat)
      }
      m.material=palette.get(key)
    })
    collection.push(copy)
  }
  showRoom.background=new T.Color(0x243450)
  const soft=new T.DirectionalLight(0xffe9ca,3.24);soft.position.set(5,9,-3)
  const rim=new T.DirectionalLight(0x77ceff,2.76);rim.position.set(-3,4,5)
  showRoom.add(soft,rim,new T.HemisphereLight(0xddebff,0x9eb1fd,1.3))
  for(const [y,h,r,col] of [[-.41,.6,4.92,0x131e36],[-.147,.053,4.91,0x72ffda],[-.068,.123,4.91,0x43516c]]){
    const stage=new T.Mesh(new T.CylinderGeometry(r,r,h,64),new T.MeshStandardMaterial({color:col}))
    stage.position.y=y;showRoom.add(stage)
  }
  equip(save.vehicle)
}
function equip(i){
  if(car)scene.remove(car)
  car=collection[i];scene.add(car);save.vehicle=i
  for(let lamp of lamps)car.add(lamp,lamp.target)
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
  item.position.set(0,0,0);item.rotation.set(0,Math.sin(performance.now()/3200)*1.1+.15,0)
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