// Keyboard & pointer controller: J/K/T/C/M/G/P/Y menus, map drag-pan & scroll-zoom, E walk/talk, B build, N day/night, R reset & F endless-coast GPS.
let clicks=[],entries=[],garageIndex=0
function board(name){
 menu=menu===name?'':name;selected=menu==='garage'?save.vehicle:0
 if(menu==='jobs'||menu==='races'||menu==='quests'){
  entries=[...(menu==='jobs'?jobs:menu==='races'?races:quests)]
  if(menu==='jobs'&&frontierAt(actor()))entries.push(frontierAt(actor()).order)
  if(menu==='jobs')entries.sort((a,b)=>dist(actor(),a.from)-dist(actor(),b.from))
 }
}
function restartAt(sn,nx){carPark=null;clearRivals();p=driver(sn.x,sn.z,Math.atan2(sn.x-nx.x,sn.z-nx.z));camYaw=p.yaw;look=0;active=null;menu='';focus=0;route=[]}
function replay(r){if(r.quest)return startQuest(r.quest);const path=r.race?racePathFor(r.job).path:[r.job.from,r.job.to];restartAt(path[0],path[1]);start(r.job,r.race)}
function enter(){
 if(menu==='result'){if(cup&&nextCupRound())return;menu='';return}
 if(menu==='quests')return startQuest(entries[selected])
 if(menu==='jobs'||menu==='races')return start(entries[selected],menu==='races')
 if(menu==='garage')return chooseCar()
 if(menu)return void(menu='')
 if(active)return
 if(queued)return start(queued.job,queued.race)
 board('jobs');if(dist(entries[0].from,actor())<12)start(entries[0])
}
function command(code){
 if(shot)return
 if(code==='Escape')return void(menu=menu?'':'pause')
 if(code==='Enter')return enter()
 if(code==='KeyR'&&menu==='result')return replay(result)
 if(code==='KeyM'){hoverPin=null;resetMapView();return board('map')}
 if(code==='KeyJ')return board('jobs')
 if(code==='KeyK')return board('quests')
 if(code==='KeyT')return board('races')
 if(code==='KeyC'&&menu==='races'&&!active)return startCup(selected)
 if(code==='KeyY'&&!active){entries=[...races];selected=dailyRace;menu='races';return}
 if(code==='KeyP')return board('report')
 if(code==='KeyG'&&!active)return board('garage')
 if(menu){
  if(menu==='garage'){
   if(code==='KeyQ'||code==='KeyE')return choosePilot(code==='KeyQ'?-1:1)
   const d=code==='ArrowRight'||code==='KeyD'?1:code==='ArrowLeft'||code==='KeyA'?-1:code==='ArrowDown'||code==='KeyS'?2:code==='ArrowUp'||code==='KeyW'?-2:0
   if(d)selected=(selected+d+fleet.length)%fleet.length
   return
  }
  const d=['ArrowRight','ArrowDown','KeyD','KeyS'].includes(code)?1:['ArrowLeft','ArrowUp','KeyW','KeyA'].includes(code)?-1:0
  if(entries.length)selected=(selected+d+entries.length)%entries.length
  return
 }
 if(code==='KeyE')talk()
 if(code==='KeyB')build()
 if(code==='KeyV')high=!high
 if(code==='KeyR'){if(active)return replay(active);const n=closest(actor(),nodes);restartAt(n,n.links[0].a===n?n.links[0].b:n.links[0].a);tell('Back on track')}
 if(code==='KeyF'&&streamEnabled&&!active)setDestination(nearWorld()?depot:fringe.get(chunkKey(0,0)).mid)
 if(code==='KeyN')changeLight(night?'day':dusk?'night':'dusk',true)
 if(code==='KeyX'){cup=null;queued=null;active=null;clearRivals();focus=0;route=[];tell('Free drive')}
}
function changeLight(mode,manual=false){
 const toN=mode===true||mode==='night',toD=mode==='dusk'
 if(toN&&[...sites,...frontierSites()].some(e=>!save.lit[e.district]&&[actor(),p].some(q=>project(q,e).d<11&&project(q,e).t>.01&&project(q,e).t<.99))){if(manual)tell('Leave dark bridge before switching to night');return}
 night=toN;dusk=toD;phase=night?242:dusk?205:0;navigate()
 if(manual)tell(night?'NIGHT   /   Headlights on':dusk?'DUSK   /   Golden hour':'DAYLIGHT')
}
addEventListener('keydown',e=>{if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.code))e.preventDefault();if(!e.repeat)command(e.code)})
addEventListener('pointerdown',e=>{const {x,y}=screenPoint(e),b=clicks.find(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h);if(b)return b.action();if(menu==='map'){if(x<=W-390)mapDrag={x,y,panX:mapPanX,panZ:mapPanZ,moved:false};return}if(!menu)distanceView=e.clientX+1})
addEventListener('pointerup',e=>{if(menu==='map'&&mapDrag){const d=mapDrag;mapDrag=null;if(!d.moved){const {x,y}=screenPoint(e);mapClick(x,y)}}distanceView=0})
addEventListener('pointermove',e=>{if(distanceView&&!menu&&!shot)look-=e.movementX*.005})
addEventListener('blur',()=>{if(!menu&&!shot)menu='pause'})