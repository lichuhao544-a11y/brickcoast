// Keyboard and clickable menu controls. Menus suspend both stopwatch and steering.
let clicks=[],entries=[],garageIndex=0
function board(name){
  menu=menu===name?'':name
  selected=menu==='garage'?save.vehicle:0
  if(menu==='jobs'||menu==='races'){
    entries=[...(menu==='jobs'?jobs:races)]
    if(menu==='jobs'&&frontierAt(p))entries.push(frontierAt(p).order)
    entries.sort((a,b)=>dist(p,a.from||a.path[0])-dist(p,b.from||b.path[0]))
  }
}
function restartAt(startNode,next){
  carPark=null
  p=driver(startNode.x,startNode.z,Math.atan2(startNode.x-next.x,startNode.z-next.z))
  camYaw=p.yaw;look=0;active=null;menu='';focus=0;route=[]
}
function replay(r){
  const {job,race}=r
  restartAt(race?job.path[0]:job.from,race?job.path[1]:job.to)
  start(job,race)
}
function enter(){
  if(menu==='result'){menu='';return}
  if(menu==='jobs'||menu==='races')return start(entries[selected],menu==='races')
  if(menu==='garage')return chooseCar()
  if(menu){menu='';return}
  if(active)return
  if(queued)return start(queued.job,queued.race)
  board('jobs')
  const near=entries[0]
  if(dist(near.from,p)<12&&!carPark)start(near)
}
function command(code){
  if(shot)return
  if(code==='Escape'){menu=menu?'':'pause';return}
  if(code==='Enter')return enter()
  if(code==='KeyR'&&menu==='result')return replay(result)
  if(code==='KeyM'){hoverPin=null;return board('map')}
  if(code==='KeyJ')return board('jobs')
  if(code==='KeyT')return board('races')
  if(code==='KeyY'&&!active){entries=[...races];selected=dailyRace;menu='races';return}
  if(code==='KeyP')return board('report')
  if(code==='KeyG'&&typeof chooseCar==='function'&&!active)return board('garage')
  if(menu){
    const dir=['ArrowRight','ArrowDown','KeyD','KeyS'].includes(code)?1:['ArrowLeft','ArrowUp','KeyW','KeyA'].includes(code)?-1:0
    const n=menu==='garage'?fleet.length:entries.length
    if(n)selected=(selected+dir+n)%n
    return
  }
  if(code==='KeyE')toggleWalk()
  if(code==='KeyB')build()
  if(code==='KeyV')high=!high
  if(code==='KeyR'){
    if(active)return replay(active)
    const n=closest(actor(),nodes)
    restartAt(n,n.links[0].a===n?n.links[0].b:n.links[0].a)
    tell('Back on track')
  }
  if(code==='KeyF'&&streamEnabled&&!active)setDestination(nearWorld()?depot:fringe.get(chunkKey(0,0)).mid)
  if(code==='KeyN')changeLight(!night)
  if(code==='KeyX'){queued=null;active=null;focus=0;route=[];tell('Free drive')}
}
function changeLight(toNight){
  if(toNight&&[...sites,...frontierSites()].some(e=>!save.lit[e.district]&&[actor(),p].some(q=>project(q,e).d<11&&project(q,e).t>.01&&project(q,e).t<.99)))return
  night=toNight;phase=night?242:0;navigate()
}
addEventListener('keydown',e=>{
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.code))e.preventDefault()
  if(!e.repeat)command(e.code)
})
addEventListener('pointerdown',e=>{
  const {x,y}=screenPoint(e)
  const b=clicks.find(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)
  if(b){b.action();return}
  if(menu==='map')return mapClick(x,y)
  if(!menu)distanceView=e.clientX+1
})
addEventListener('pointerup',()=>{distanceView=0})
addEventListener('pointermove',e=>{
  if(distanceView&&!menu&&!shot)look-=e.movementX*.005
})
addEventListener('blur',()=>{if(!menu&&!shot)menu='pause'})