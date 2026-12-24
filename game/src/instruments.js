// Context prompts, route estimates, timed checkpoints and the results board.
function missionBoard(){
  const race=menu==='races',job=entries[selected]||(race?races:jobs)[0],n=race?job.path[0]:job.from
  const x=W-448,y=H/2-218
  box(x,y,418,448,'#0c192ef7',10)
  box(x,y,418,7,race?pink:lime,4)
  label(race?job===races[dailyRace]?'DAILY  /  '+dateSeed:'CHECKPOINT RACE':'TIMED DELIVERY',x+24,y+39,16,lime)
  label((selected+1)+' / '+entries.length,x+393,y+39,16,muted,800,'right')
  label(job.title,x+24,y+88,33,white,900,'left',true,367)
  label((job.outer?'Outpost':districts[job.district].name)+'   /   '+(race?job.type:job.cargo),x+24,y+124,16,muted)
  if(!race){
    const road=travel(n,job.to,'road'),plan=job.site?travel(n,job.to,'plan',job.site):road
    label('ROAD',x+26,y+169,16)
    label('BRICK ROUTE',x+26,y+218,16,cyan)
    for(let [i,b] of [road,plan].entries()){
      label('~ '+b.seconds.toFixed(1)+' s',x+390,y+169+i*49,23,i?cyan:white,900,'right')
      box(x+26,y+188+i*49,361,6,'#273c51',3)
      box(x+26,y+188+i*49,361*Math.min(1,b.seconds/road.seconds),6,i?cyan:white,3)
    }
    brick(x+37,y+273,10)
    const stock=job.site&&!save.built[job.site.key]?save.bricks+' / '+job.site.cost+' BRICKS':save.bricks+' BRICKS LEFT'
    label(stock,x+57,y+274,15,'#ff9847')
    star(x+256,y+274,11,gold)
    label(islandCount(save.stars)+' STARS',x+274,y+274,15,gold)
    label(!job.site?'Coastal road • no gap':passable(job.site)?'Shortcut open':!visible(job.site)?'Light this district or return by day':'B   Build at the marked gap',x+25,y+311,17)
  }else{
    label(job.path.length-1+' CHECKPOINTS',x+25,y+177,21)
    label(stamps(job.district)<(job.required||0)?'Unlock with two local deliveries':job.site&&!passable(job.site)?'Build the crossing to enter':'Pass each gate before time runs out',x+25,y+225,17,cyan)
    const best=job===races[dailyRace]?(save.daily?.dateSeed===dateSeed?save.daily.best:0):save.times['race'+races.indexOf(job)]
    label((job===races[dailyRace]?'Today    ':'Best   ')+(best?formatTime(best):'—'),x+25,y+282,18)
  }
  button(x+25,y+348,368,49,dist(p,n)<12?'ENTER   /   START':'ENTER   /   GPS TO START   '+Math.round(dist(p,n))+' m',enter)
  label('←    SELECT EVENT    →           ESC    CLOSE',x+209,y+422,13,muted,900,'center')
}
function results(){
  const {won,newLight,job,race,time,previous}=result
  const x=W/2-268,y=H/2-172
  box(x,y,536,345,'#0b172df7',12)
  label(won?race?'FINISH LINE':'DELIVERED':'TIME EXPIRED',W/2,y+52,42,won?lime:pink,900,'center',true)
  label(job.title,W/2,y+97,21,white,900,'center')
  label(formatTime(time),W/2,y+155,52,white,900,'center',true)
  label(newLight?(job.outer?'Outpost':districts[job.district].name)+' lights up • new stars revealed':result.reward?result.reward:previous?'Previous best   '+formatTime(previous):won?'Personal best':'Try another route',W/2,y+211,18,cyan,800,'center')
  button(x+31,y+263,221,52,'R    RETRY',()=>replay(result),'#29415c',white)
  button(x+276,y+263,225,52,'ENTER    CONTINUE',enter)
}
function report(){
  const x=W/2-260,y=H/2-223
  box(x,y,520,452,'#0d192eeb',8)
  label(menu==='pause'?'PAUSED':'COAST LOG',x+26,y+53,36,lime,900,'left',true)
  const rows=menu==='pause'?['WASD / Arrows     Drive • reverse • walk','Space + turn     Drift, then release to boost','E    Walk / return to the car     B    Build','J  Deliveries   T  Races   M  Map   G  Garage','R    Reset / retry     X    Cancel event','V    Camera     N    Day / night     Drag to look','P  Progress    F  Frontier GPS    Y  Daily race']:reportRows()
  rows.forEach((s,i)=>label(s,x+27,y+109+i*39,18,i%2?muted:white,700,'left',false,462))
  button(x+26,y+380,468,48,'ESC    /    RESUME',()=>menu='')
}
function reportRows(){
  return ['Districts lit      '+islandCount(save.lit)+' / '+districts.length,'Parcels delivered      '+islandCount(save.jobs)+' / '+jobs.length,'Exploration stars      '+islandCount(save.stars)+' / '+starTotal(),'Bricks in stock      '+save.bricks,'Open crossings      '+islandCount(save.built)+' / '+sites.length,'Race wins      '+races.filter((r,i)=>save.times['race'+i]).length+' / '+races.length]
}
function trackLabel(n,text,color){
  const v=new T.Vector3(n.x,4.8,n.z).project(camera)
  const x=clamp((v.x+1)*W/2,169,W-169),y=clamp((1-v.y)*H/2,143,H*.51)
  if(v.z>1||v.z<0)return
  const w=Math.min(319,30+text.length*10)
  box(x-w/2,y-19,w,39,ink,5)
  label(text,x,y+1,17,color,900,'center',true,w-20)
  line([[x-10,y+19],[x,y+30],[x+10,y+19]],color,1,true,true)
}
function hud(){
  paper()
  if(menu==='map')return worldMap()
  if(menu!=='garage')stats()
  if(menu==='jobs'||menu==='races'){missionBoard();return}
  if(menu==='garage')return garage()
  if(menu==='report')return medalReport()
  if(menu==='pause')return report()
  if(menu==='result')return results()
  cartography(116,H-155,88,false)
  if(!carPark)speedometer()
  const site=nearbySite()
  if(active){
    const {time,limit,to,race,index,job}=active
    box(24,86,275,108,'#101c30e8',6)
    label(job.title,38,109,18)
    label(formatTime(limit-time),38,147,33,limit-time<10?pink:lime,900,'left',true)
    label(race?'GATE '+index+' / '+(job.path.length-1):'TIME LEFT',39,178,13,muted)
    label(Math.round(dist(p,to))+' m',281,149,18,white,800,'right')
    trackLabel(to,race?'GATE '+index:'DELIVER HERE',lime)
  }else if(!shot){
    box(24,86,284,65,'#0d192ee7',6)
    label(carPark?'ON FOOT':frontierAt(p)?'OUTPOST   '+chunkAt(p).join(' / '):focus?'GPS   '+Math.round(dist(actor(),focus))+' m':dist(p,depot)<12?'ENTER   /   FIRST DELIVERY':queued?'ENTER   /   START EVENT':'FREE DRIVE',38,108,17,lime)
    label(carPark?'E   Return within 5 m of car':nearWorld()?'J   Orders     F   Return GPS':'WASD   Drive     SPACE   Drift',38,134,14,white)
  }
  if(shot==='cover'&&passable(crossing))trackLabel(point(0,438),'BRIDGE BUILT  /  '+crossing.cost+' BRICKS',lime)
  if(shot==='night')trackLabel(point(0,306),'SAKURA HARBOUR   /   LIT',lime)
  if(site)trackLabel(dist(actor(),site.a)<dist(actor(),site.b)?site.a:site.b,'B   BUILD '+site.type.toUpperCase()+'   /   '+site.cost+' BRICKS',gold)
  if(!shot&&clock<noticeUntil){
    box(W/2-182,H-127,364,42,ink,6)
    label(notice,W/2,H-105,17,lime,900,'center',false,340)
  }
  if(shot)banner()
  else{
    box(0,H-47,W,47,ink)
    label('J   Deliveries     T   Races     G   Garage     B   Build     M   Map     E   '+(carPark?'Drive':'Walk')+'     R   Reset     N   Lights     ESC   Controls',W/2,H-23,15,white,800,'center',false,W-35)
  }
}
