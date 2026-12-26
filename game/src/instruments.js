// Distance-scaled 3D waypoints (>300m compact arrow, 80-300m fade, <80m full), delivery & 36-race board, live race rank/lap HUD & podium results.
function ordinal(n){return n===1?'1ST':n===2?'2ND':n===3?'3RD':n+'TH'}
function trophyLabel(r){return r===1?'GOLD TROPHY':r===2?'SILVER TROPHY':r===3?'BRONZE TROPHY':'FINISHED'}
function trophyColor(r){return r===1?gold:r===2?'#dce8f5':r===3?'#e89a5a':muted}
function missionBoard(){
  const race=menu==='races',job=entries[selected]||(race?races:jobs)[0]
  const n=race?(job.path?job.path[0]:trackPin(job.track)):job.from
  const bw=356,bh=434,x=W-bw-24,y=H/2-bh/2+8
  box(x,y,bw,bh,'#0b172cd9',10)
  box(x,y,bw,6,race?pink:lime,4)
  label(race?(job===races[dailyRace]?'DAILY RACE  /  '+dateSeed:job.type.toUpperCase()+' RACE'):'TIMED DELIVERY',x+20,y+34,14,race?cyan:lime)
  label((selected+1)+' / '+entries.length,x+bw-20,y+34,14,muted,800,'right')
  label(job.title,x+20,y+74,28,white,900,'left',true,bw-40)
  const sub=race?(job.track.name+'  ·  '+job.track.lengthM+'m  ·  '+(job.laps>1?job.laps+' LAPS':'1 LAP')):((job.outer?'Outpost':districts[job.district].name)+'   /   '+job.cargo)
  label(sub,x+20,y+107,13,muted,800,'left',false,bw-40)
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
    label(!job.site?'Coastal road • no gap':passable(job.site)?'Shortcut open':!visible(job.site)?'Light this district or return by day':'B   Build at the marked gap',x+20,y+289,15)
  }else{
    const tr=job.track,idx=races.indexOf(job)
    label(tr.gates+' GATES   •   '+tr.turns+' TURNS   •   3 AI RIVALS',x+20,y+146,14,white)
    label('RECOMMENDED   /   '+tr.recommended.toUpperCase(),x+20,y+178,13,gold)
    label('TIME OF DAY   /   '+job.tod.toUpperCase()+(job.shortcut?'   •   BRIDGE SHORTCUT':''),x+20,y+208,13,cyan)
    const hint=stamps(job.district)<(job.required||0)?'Unlock with two local deliveries':job.shortcut?(job.site&&passable(job.site)?'Bridge open — take the shortcut to beat rivals!':'Bridge unbuilt — detour or build for -35% time'):job.site&&!passable(job.site)?'Crossing unbuilt — detour route active':'Beat 3 brick rivals to earn a podium trophy'
    label(hint,x+20,y+242,14,job.shortcut?lime:white,700,'left',false,bw-40)
    const best=job===races[dailyRace]?(save.daily?.dateSeed===dateSeed?save.daily.best:0):save.times['race'+idx]
    const bestRank=save.trophies?.['race'+idx]
    label('BEST   '+(best?formatTime(best):'—')+(bestRank?'   ·   '+ordinal(bestRank):''),x+20,y+282,16,bestRank?trophyColor(bestRank):white)
  }
  if(race)lineup(job)
  else{
    const a=recipient(job)
    portrait(a,x+41,y+314,32)
    label('TO   /   '+a.name+'  •  '+a.role,x+65,y+315,14,cyan)
  }
  const btnText=race?'ENTER   /   START RACE':(dist(actor(),n)<12?'ENTER   /   START':'ENTER   /   GPS TO START   '+Math.round(dist(actor(),n))+' m')
  button(x+20,y+336,bw-40,46,btnText,enter)
  label('←   SELECT EVENT   →      ESC   CLOSE',x+bw/2,y+408,12,muted,900,'center')
}
function results(){
  const {won,newLight,job,race,time,previous,rank,total,standings,unlockedCar}=result
  const x=W/2-290,y=H/2-222
  box(x,y,580,444,'#0b172df7',12)
  box(x,y,580,6,won?(race?trophyColor(rank):lime):pink,4)
  label(won?(race?ordinal(rank)+' PLACE  ·  '+trophyLabel(rank):'DELIVERED'):'TIME EXPIRED',W/2,y+46,34,won?(race?trophyColor(rank):lime):pink,900,'center',true)
  label(job.title+(race&&job.track?'   /   '+job.track.name:''),W/2,y+86,18,white,900,'center',false,530)
  label(formatTime(time),W/2,y+134,46,white,900,'center',true)
  if(race&&standings&&standings.length){
    // Visual 3-step podium + full 4-car standings
    const py=y+279
    const steps=[[2,W/2-125,54,'#c6d8ec'],[1,W/2,67,gold],[3,W/2+125,50,'#e39052']]
    for(const [pos,px,ph,col] of steps){
      const entry=standings[pos-1]
      portrait(entry.pilot,px,py-ph-31,32,true)
      box(px-54,py-ph,108,ph,entry?.you?'#24466b':'#182a44',6)
      box(px-54,py-ph,108,5,col,3)
      label(ordinal(pos),px,py-ph+18,15,col,900,'center')
      if(entry)label(entry.name,px,py-13,11,entry.you?lime:white,800,'center',false,98)
    }
    if(standings[3])label('4TH  '+standings[3].name,W/2,py+16,13,muted,800,'center')
  }
  if(!race&&won){
    const a=recipient(job)
    box(x+55,y+183,470,98,ink,7)
    faceRow(a,x+73,y+211,420,a.role)
    label('Thanks for the '+job.cargo.toLowerCase()+'!  '+a.line,x+72,y+257,16,white,800,'left',false,432)
  }
  const note=unlockedCar?'NEW CAR UNLOCKED: '+unlockedCar.toUpperCase()+'!':newLight?(job.outer?'Outpost':districts[job.district].name)+' lights up • new stars revealed':result.reward?result.reward:previous?'Previous best   '+formatTime(previous):won?'Personal best':'Try another route'
  label(note,W/2,y+324,17,unlockedCar?lime:cyan,800,'center',false,540)
  button(x+34,y+364,242,50,'R    RETRY',()=>replay(result),'#29415c',white)
  button(x+304,y+364,242,50,'ENTER    CONTINUE',enter)
}
function report(){
  const x=W/2-260,y=H/2-223
  box(x,y,520,452,'#0d192eeb',8)
  label(menu==='pause'?'PAUSED':'COAST LOG',x+26,y+53,36,lime,900,'left',true)
  const rows=menu==='pause'?['WASD / Arrows     Drive • reverse • walk','Shift     Nitro boost (car) • Sprint (foot)','Space + turn     Drift, then release to boost','E    Walk / return to car     B    Build','J  36 Deliveries   T  36 Races   G  16 Cars','M  Map (drag/scroll)   N  Day / Dusk / Night','R  Reset / retry   X  Cancel   P  Progress']:reportRows()
  rows.forEach((s,i)=>label(s,x+27,y+109+i*39,18,i%2?muted:white,700,'left',false,462))
  button(x+26,y+380,468,48,'ESC    /    RESUME',()=>menu='')
}
function reportRows(){
  return ['Districts lit      '+islandCount(save.lit)+' / '+districts.length,'Parcels delivered      '+islandCount(save.jobs)+' / '+jobs.length,'Exploration stars      '+islandCount(save.stars)+' / '+starTotal(),'Bricks in stock      '+save.bricks,'Open crossings      '+islandCount(save.built)+' / '+sites.length,'Race wins / tracks      '+raceWins()+' / '+races.length+' ('+tracks.length+' tracks)']
}
function trackLabel(n,text,color,yOffset=4.8,bg=ink,big=false){
  const v=new T.Vector3(n.x,yOffset,n.z).project(camera)
  const x=clamp((v.x+1)*W/2,big?220:140,W-(big?220:140)),y=clamp((1-v.y)*H/2,98,H*.56)
  if(v.z>1||v.z<0)return
  const fs=big?23:16,bh=big?48:36
  const w=Math.min(big?460:325,(big?46:30)+text.length*(big?13.2:9.6))
  box(x-w/2,y-bh/2,w,bh,bg,6)
  if(big)box(x-w/2,y-bh/2,w,4,color,3)
  label(text,x,y+1,fs,color,900,'center',true,w-24)
  line([[x-11,y+bh/2],[x,y+bh/2+12],[x+11,y+bh/2]],color,1,true,true)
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
    if(menu==='jobs')speech()
    if(shot==='walk'){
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
    const {time,limit,to,race,index,lap,laps,path,job}=active
    if(race){
      const st=raceStanding()
      box(24,84,322,126,'#0c182ce8',8)
      box(24,84,322,4,job.shortcut?lime:cyan,3)
      label(job.title.toUpperCase(),38,105,15,white,900,'left',true,200)
      label(job.type.toUpperCase(),332,105,12,cyan,900,'right')
      // Big live rank badge
      box(38,120,104,54,'#162742',6)
      label(ordinal(st.rank),74,148,31,trophyColor(st.rank),900,'center',true)
      label('/ '+st.total,122,152,15,muted,900,'center')
      label(formatTime(limit-time),158,140,28,limit-time<10?pink:lime,900,'left',true)
      label('LAP '+lap+' / '+laps+'   •   GATE '+index+' / '+(path.length-1),158,168,12,white,800)
      label(Math.round(dist(actor(),to))+' m TO GATE   •   3 RIVALS',38,194,12,muted,800)
      st.standings.forEach((r,i)=>{
        const x=W-217,y=90+i*43
        box(x,y,192,40,r.you?'#22446d':'#101c30ed',5)
        portrait(r.pilot,x+53,y+20,34)
        label(i+1,x+14,y+21,18,trophyColor(i+1))
        label(r.name,x+78,y+20,15,r.you?lime:white,800,'left',false,106)
      })
      waypointLabel(to,'GATE '+index,lime)
    }else{
      box(24,86,275,108,'#101c30e8',6)
      label(job.title,38,109,18)
      label(formatTime(limit-time),38,147,33,limit-time<10?pink:lime,900,'left',true)
      label('TIME LEFT',39,178,13,muted)
      label(Math.round(dist(actor(),to))+' m',281,149,18,white,800,'right')
      waypointLabel(to,'DELIVER HERE',lime)
    }
  }else if(!shot){
    box(24,86,284,65,'#0d192ee7',6)
    const q=actor()
    label(carPark?(dist(q,depot)<12?'ON FOOT  ·  ENTER DELIVERY':'ON FOOT'):frontierAt(p)?'OUTPOST   '+chunkAt(p).join(' / '):focus?'GPS   '+Math.round(dist(q,focus))+' m':dist(q,depot)<12?'ENTER   /   FIRST DELIVERY':queued?'ENTER   /   START EVENT':'FREE DRIVE',38,108,17,lime,800,'left',false,258)
    label(carPark?'E   Return within 5 m  •  J   Jobs':nearWorld()?'J   Orders     F   Return GPS':'WASD   Drive     SPACE   Drift',38,134,14,white,800,'left',false,258)
  }
  if(shot==='cover'&&passable(crossing))trackLabel(point(0,438),'BRIDGE BUILT  /  '+crossing.cost+' BRICKS',lime,4.8,ink,true)
  if(!shot)speech()
  if(shot==='night'){
    trackLabel(point(-32,190),'SAKURA HARBOUR   /   LIT',lime,25,'#0c192eeb',true)
    trackLabel(point(340,155),'WHEEL PARK   /   DARK','#b8cde0',46,'#0b1424e6',true)
  }
  if(site&&!shot&&!neighbour())trackLabel(dist(actor(),site.a)<dist(actor(),site.b)?site.a:site.b,'B   BUILD '+site.type.toUpperCase()+'   /   '+site.cost+' BRICKS',gold)
  if(!shot&&clock<noticeUntil){
    box(W/2-182,H-127,364,42,ink,6)
    label(notice,W/2,H-105,17,lime,900,'center',false,340)
  }
  if(shot)banner()
  else{
    box(0,H-47,W,47,ink)
    label('SHIFT  '+(carPark?'Sprint':'Nitro')+'   J  36 Jobs   T  36 Races   G  16 Cars   B  Build   M  Map   E  '+(carPark?'Drive':'Walk')+'   N  Time   ESC  Controls',W/2,H-23,14,white,800,'center',false,W-30)
  }
}