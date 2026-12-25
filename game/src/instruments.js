// Distance-scaled 3D waypoints (>300m compact arrow, 80-300m fade, <80m full), compact delivery board (road vs brick shortcut times), HUD prompts & results.
function missionBoard(){
  const race=menu==='races',job=entries[selected]||(race?races:jobs)[0],n=race?job.path[0]:job.from
  const bw=356,bh=418,x=W-bw-24,y=H/2-bh/2+8
  box(x,y,bw,bh,'#0b172cd9',10)
  box(x,y,bw,6,race?pink:lime,4)
  label(race?job===races[dailyRace]?'DAILY  /  '+dateSeed:'CHECKPOINT RACE':'TIMED DELIVERY',x+20,y+34,14,lime)
  label((selected+1)+' / '+entries.length,x+bw-20,y+34,14,muted,800,'right')
  label(job.title,x+20,y+76,29,white,900,'left',true,bw-40)
  label((job.outer?'Outpost':districts[job.district].name)+'   /   '+(race?job.type:job.cargo),x+20,y+109,14,muted)
  if(!race){
    const road=travel(n,job.to,'road'),plan=job.site?travel(n,job.to,'plan',job.site):road
    const barW=bw-40
    label('ROAD',x+20,y+152,15)
    label('BRICK ROUTE',x+20,y+199,15,cyan)
    for(let [i,b] of [road,plan].entries()){
      label('~ '+b.seconds.toFixed(1)+' s',x+bw-20,y+152+i*47,21,i?cyan:white,900,'right')
      box(x+20,y+170+i*47,barW,6,'#273c51',3)
      box(x+20,y+170+i*47,barW*Math.min(1,b.seconds/road.seconds),6,i?cyan:white,3)
    }
    brick(x+30,y+252,9)
    const stock=job.site&&!save.built[job.site.key]?save.bricks+' / '+job.site.cost+' BRICKS':save.bricks+' BRICKS LEFT'
    label(stock,x+48,y+253,14,'#ff9847')
    star(x+222,y+253,10,gold)
    label(islandCount(save.stars)+' STARS',x+238,y+253,14,gold)
    label(!job.site?'Coastal road • no gap':passable(job.site)?'Shortcut open':!visible(job.site)?'Light this district or return by day':'B   Build at the marked gap',x+20,y+287,15)
  }else{
    label(job.path.length-1+' CHECKPOINTS',x+20,y+160,19)
    label(stamps(job.district)<(job.required||0)?'Unlock with two local deliveries':job.site&&!passable(job.site)?'Build the crossing to enter':'Pass each gate before time runs out',x+20,y+206,15,cyan)
    const best=job===races[dailyRace]?(save.daily?.dateSeed===dateSeed?save.daily.best:0):save.times['race'+races.indexOf(job)]
    label((job===races[dailyRace]?'Today    ':'Best   ')+(best?formatTime(best):'—'),x+20,y+260,17)
  }
  button(x+20,y+324,bw-40,46,dist(actor(),n)<12?'ENTER   /   START':'ENTER   /   GPS TO START   '+Math.round(dist(actor(),n))+' m',enter)
  label('←   SELECT EVENT   →      ESC   CLOSE',x+bw/2,y+394,12,muted,900,'center')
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
  const rows=menu==='pause'?['WASD / Arrows     Drive • reverse • walk','Shift     Nitro boost (car) • Sprint (foot)','Space + turn     Drift, then release to boost','E    Walk / return to car     B    Build','J  Deliveries   T  Races   M  Map   G  Garage','R  Reset / retry   X  Cancel   N  Day / night','V  Camera   P  Progress   F  Frontier   Y  Daily']:reportRows()
  rows.forEach((s,i)=>label(s,x+27,y+109+i*39,18,i%2?muted:white,700,'left',false,462))
  button(x+26,y+380,468,48,'ESC    /    RESUME',()=>menu='')
}
function reportRows(){
  return ['Districts lit      '+islandCount(save.lit)+' / '+districts.length,'Parcels delivered      '+islandCount(save.jobs)+' / '+jobs.length,'Exploration stars      '+islandCount(save.stars)+' / '+starTotal(),'Bricks in stock      '+save.bricks,'Open crossings      '+islandCount(save.built)+' / '+sites.length,'Race wins      '+races.filter((r,i)=>save.times['race'+i]).length+' / '+races.length]
}
function trackLabel(n,text,color,yOffset=4.8,bg=ink){
  const v=new T.Vector3(n.x,yOffset,n.z).project(camera)
  const x=clamp((v.x+1)*W/2,140,W-140),y=clamp((1-v.y)*H/2,102,H*.56)
  if(v.z>1||v.z<0)return
  const w=Math.min(319,30+text.length*9.6)
  box(x-w/2,y-18,w,36,bg,5)
  label(text,x,y+1,16,color,900,'center',true,w-18)
  line([[x-9,y+18],[x,y+28],[x+9,y+18]],color,1,true,true)
}
function waypointLabel(n,text,color){
  const q=actor(),d=dist(q,n),distTxt=Math.round(d)+' m'
  const wy=heightAt(onRoad(n))+(d<80?5.0:d<300?6.8:9.0)
  const world=new T.Vector3(n.x,wy,n.z)
  const camSpace=world.clone().applyMatrix4(camera.matrixWorldInverse)
  const inFront=camSpace.z<-0.5
  const v=world.clone().project(camera)
  let sx=(v.x+1)*W/2,sy=(1-v.y)*H/2
  if(!inFront){sx=W-sx;sy=H-sy}
  const marginX=64,marginTop=96,marginBot=108
  const onScreen=inFront&&sx>=marginX&&sx<=W-marginX&&sy>=marginTop&&sy<=H-marginBot
  c.save()
  if(!onScreen||d>300){
    const alpha=d>300?clamp(.76-(d-300)/1400,.48,.76):.82
    c.globalAlpha=alpha
    if(onScreen){
      const px=clamp(sx,marginX,W-marginX),py=clamp(sy,marginTop,H-marginBot)
      box(px-34,py-26,68,22,'#0c182bcc',11)
      label(distTxt,px,py-15,12,color,900,'center')
      line([[px-6,py-2],[px,py+8],[px+6,py-2]],color,1,true,true)
    }else{
      const cx=W/2,cy=H/2,dx=sx-cx,dy=sy-cy
      const ang=Math.atan2(dy,dx)
      const rx=W/2-marginX,ry=H/2-marginBot
      const k=Math.min(rx/Math.max(1,Math.abs(dx)),ry/Math.max(1,Math.abs(dy)))
      const ex=clamp(cx+dx*k,marginX,W-marginX),ey=clamp(cy+dy*k,marginTop,H-marginBot)
      c.save();c.translate(ex,ey);c.rotate(ang)
      line([[12,0],[-7,-8],[-2,0],[-7,8]],ink,4,true)
      line([[11,0],[-6,-7],[-2,0],[-6,7]],color,1,true,true)
      c.restore()
      const lx=clamp(ex-Math.cos(ang)*38,marginX+22,W-marginX-22)
      const ly=clamp(ey-Math.sin(ang)*22,marginTop+10,H-marginBot-10)
      box(lx-31,ly-11,62,22,'#0c182be6',11)
      label(distTxt,lx,ly,12,color,900,'center')
    }
    c.restore()
    return
  }
  if(d>=80){
    const t=1-(d-80)/220
    const s=mix(.66,.94,t),alpha=mix(.74,.96,t)
    const px=clamp(sx,120,W-120),py=clamp(sy,marginTop+14,H*.62)
    const shortTxt=(text==='DELIVER HERE'?'DELIVER':text)+'  ·  '+distTxt
    const bw=Math.min(250,(24+shortTxt.length*8.4)*s),bh=34*s
    c.globalAlpha=alpha
    box(px-bw/2,py-bh/2,bw,bh,'#101c30eb',5*s)
    label(shortTxt,px,py+1,Math.round(15*s),color,900,'center',true,bw-14)
    line([[px-7*s,py+bh/2],[px,py+bh/2+9*s],[px+7*s,py+bh/2]],color,1,true,true)
    c.restore()
    return
  }
  const px=clamp(sx,169,W-169),py=clamp(sy,marginTop+20,H*.66)
  const fullTxt=text+'  ·  '+distTxt
  const bw=Math.min(319,32+fullTxt.length*9.6)
  box(px-bw/2,py-20,bw,40,ink,6)
  label(fullTxt,px,py+1,17,color,900,'center',true,bw-18)
  line([[px-10,py+20],[px,py+31],[px+10,py+20]],color,1,true,true)
  c.restore()
}
function hud(){
  paper()
  if(menu==='map')return worldMap()
  if(menu!=='garage')stats()
  if(menu==='jobs'||menu==='races'){
    if(shot==='walk'){
      trackLabel(point(-3.7,435.8),'E   /   GET OUT  •  WALK',lime,1.72,'#0b172ceb')
      banner()
    }
    missionBoard();return
  }
  if(menu==='garage')return garage()
  if(menu==='report')return medalReport()
  if(menu==='pause')return report()
  if(menu==='result')return results()
  cartography(116,H-155,88,false)
  if(!carPark)speedometer()
  else if(!shot)energyGauge(W-176,H-106,'STAMINA','SHIFT',stamina,staminaLock,sprinting,lime)
  const site=nearbySite()
  if(active){
    const {time,limit,to,race,index,job}=active
    box(24,86,275,108,'#101c30e8',6)
    label(job.title,38,109,18)
    label(formatTime(limit-time),38,147,33,limit-time<10?pink:lime,900,'left',true)
    label(race?'GATE '+index+' / '+(job.path.length-1):'TIME LEFT',39,178,13,muted)
    label(Math.round(dist(actor(),to))+' m',281,149,18,white,800,'right')
    waypointLabel(to,race?'GATE '+index:'DELIVER HERE',lime)
  }else if(!shot){
    box(24,86,284,65,'#0d192ee7',6)
    const q=actor()
    label(carPark?(dist(q,depot)<12?'ON FOOT  ·  ENTER DELIVERY':'ON FOOT'):frontierAt(p)?'OUTPOST   '+chunkAt(p).join(' / '):focus?'GPS   '+Math.round(dist(q,focus))+' m':dist(q,depot)<12?'ENTER   /   FIRST DELIVERY':queued?'ENTER   /   START EVENT':'FREE DRIVE',38,108,17,lime,800,'left',false,258)
    label(carPark?'E   Return within 5 m  •  J   Jobs':nearWorld()?'J   Orders     F   Return GPS':'WASD   Drive     SPACE   Drift',38,134,14,white,800,'left',false,258)
  }
  if(shot==='cover'&&passable(crossing))trackLabel(point(0,438),'BRIDGE BUILT  /  '+crossing.cost+' BRICKS',lime)
  if(shot==='night'){
    trackLabel(point(-32,190),'SAKURA HARBOUR   /   LIT',lime,25,'#0c192eeb')
    trackLabel(point(355,155),'WHEEL PARK   /   DARK','#a5bcd4',32,'#0b1424e6')
  }
  if(site)trackLabel(dist(actor(),site.a)<dist(actor(),site.b)?site.a:site.b,'B   BUILD '+site.type.toUpperCase()+'   /   '+site.cost+' BRICKS',gold)
  if(!shot&&clock<noticeUntil){
    box(W/2-182,H-127,364,42,ink,6)
    label(notice,W/2,H-105,17,lime,900,'center',false,340)
  }
  if(shot)banner()
  else{
    box(0,H-47,W,47,ink)
    label('SHIFT  '+(carPark?'Sprint':'Nitro')+'    J  Deliveries    T  Races    G  Garage    B  Build    M  Map    E  '+(carPark?'Drive':'Walk')+'    N  Day/Night    ESC  Controls',W/2,H-23,14,white,800,'center',false,W-30)
  }
}
