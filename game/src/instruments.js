// Distance-scaled 3D waypoints, 60-delivery / 24-quest / 54-race boards, 3-race cup leaderboard, live race HUD & NPC/podium results.
const ordinal=n=>n===1?'1ST':n===2?'2ND':n===3?'3RD':n+'TH'
const trophyLabel=r=>r===1?'GOLD TROPHY':r===2?'SILVER TROPHY':r===3?'BRONZE TROPHY':'FINISHED'
const trophyColor=r=>r===1?gold:r===2?'#dce8f5':r===3?'#e89a5a':muted
function missionBoard(){
 const qst=menu==='quests',race=menu==='races',job=entries[selected]||(qst?quests:race?races:jobs)[0]
 const bw=360,bh=444,x=W-bw-24,y=H/2-bh/2+8
 box(x,y,bw,bh,'#0b172cd9',10);box(x,y,bw,6,qst?gold:race?pink:lime,4)
 if(qst){
  const npc=questNpc(job),done=!!save.quests?.[job.id]
  const tag=job.kind==='errand'?'NPC ERRAND':job.kind==='photo'?'LANDMARK CHALLENGE':'BRIDGE COMMISSION'
  label(tag,x+20,y+34,14,gold);label((selected+1)+' / '+entries.length,x+bw-20,y+34,14,muted,800,'right')
  label(job.title,x+20,y+74,27,white,900,'left',true,bw-40)
  faceRow(npc,x+20,y+122,bw-40,npc.role+'  •  '+districts[npc.d].name)
  label(job.desc,x+20,y+178,15,white,700,'left',false,bw-40)
  label('REWARD   /   '+job.rewardText,x+20,y+230,16,lime,900)
  label(done?'STATUS   /   COMPLETED':'STATUS   /   OPEN COMMISSION',x+20,y+266,14,done?cyan:gold)
  label('DISTANCE   /   '+Math.round(dist(actor(),job.targetFn()))+' m',x+20,y+298,14,muted)
  button(x+20,y+342,bw-40,46,done?'ENTER   /   REPLAY QUEST':'ENTER   /   ACCEPT QUEST',enter,gold,ink)
  label('←   SELECT QUEST   →      J  JOBS   T  RACES',x+bw/2,y+414,12,muted,900,'center')
  return
 }
 const n=race?(job.path?job.path[0]:trackPin(job.track)):job.from
 label(race?(job===races[dailyRace]?'DAILY RACE  /  '+dateSeed:job.type.toUpperCase()+' RACE'):'TIMED DELIVERY',x+20,y+34,14,race?cyan:lime)
 label((selected+1)+' / '+entries.length,x+bw-20,y+34,14,muted,800,'right')
 label(job.title,x+20,y+74,28,white,900,'left',true,bw-40)
 label(race?(job.track.name+'  ·  '+job.track.lengthM+'m  ·  '+(job.laps>1?job.laps+' LAPS':'1 LAP')):((job.outer?'Outpost':districts[job.district].name)+'   /   '+job.cargo),x+20,y+107,13,muted,800,'left',false,bw-40)
 if(!race){
  const road=travel(n,job.to,'road'),plan=job.site?travel(n,job.to,'plan',job.site):road,barW=bw-40
  label('ROAD',x+20,y+152,15);label('BRICK ROUTE',x+20,y+199,15,cyan)
  ;[road,plan].forEach((b,i)=>{
   label('~ '+b.seconds.toFixed(1)+' s',x+bw-20,y+152+i*47,21,i?cyan:white,900,'right')
   box(x+20,y+170+i*47,barW,6,'#273c51',3);box(x+20,y+170+i*47,barW*Math.min(1,b.seconds/road.seconds),6,i?cyan:white,3)
  })
  brick(x+30,y+250,9)
  label(job.site&&!save.built[job.site.key]?save.bricks+' / '+job.site.cost+' BRICKS':save.bricks+' BRICKS LEFT',x+48,y+251,14,'#ff9847')
  star(x+222,y+251,10,gold);label(islandCount(save.stars)+' STARS',x+238,y+251,14,gold)
  label(!job.site?'Coastal road • no gap':passable(job.site)?'Shortcut open':!visible(job.site)?'Light this district or return by day':'B   Build at the marked gap',x+20,y+284,14.5)
  const a=recipient(job);portrait(a,x+41,y+314,32);label('TO   /   '+a.name+'  •  '+a.role,x+65,y+315,14,cyan)
 }else{
  const tr=job.track,idx=races.indexOf(job)
  label(tr.gates+' GATES   •   '+tr.turns+' TURNS   •   3 AI RIVALS',x+20,y+146,14,white)
  label('RECOMMENDED   /   '+tr.recommended.toUpperCase(),x+20,y+176,13,gold)
  label('TIME OF DAY   /   '+job.tod.toUpperCase()+(job.shortcut?'   •   BRIDGE SHORTCUT':''),x+20,y+204,13,cyan)
  label(job.shortcut?(job.site&&passable(job.site)?'Bridge open — take the shortcut!':'Bridge unbuilt — detour or build'):'Beat 3 rivals • Press C for 3-Race Cup',x+20,y+236,14,job.shortcut?lime:white,700,'left',false,bw-40)
  const best=job===races[dailyRace]?(save.daily?.dateSeed===dateSeed?save.daily.best:0):save.times['race'+idx],br=save.trophies?.['race'+idx]
  label('BEST   '+(best?formatTime(best):'—')+(br?'   ·   '+ordinal(br):''),x+20,y+274,16,br?trophyColor(br):white)
  button(x+20,y+294,bw-40,34,'C   /   3-RACE COAST CUP',()=>startCup(selected),'#203a5c',cyan);lineup(job)
 }
 button(x+20,y+342,bw-40,46,race?'ENTER   /   START RACE':dist(actor(),n)<12?'ENTER   /   START':'ENTER   /   GPS TO START   '+Math.round(dist(actor(),n))+' m',enter)
 label('←   SELECT   →    K  QUESTS    ESC  CLOSE',x+bw/2,y+414,12,muted,900,'center')
}
function results(){
 const {won,newLight,job,race,quest,npc,time,previous,rank,standings,unlockedCar,cupInfo}=result,x=W/2-290,y=H/2-222
 box(x,y,580,444,'#0b172df7',12);box(x,y,580,6,won?(quest?gold:race?trophyColor(rank):lime):pink,4)
 label(won?(quest?'QUEST COMPLETE':race?ordinal(rank)+' PLACE  ·  '+trophyLabel(rank):'DELIVERED'):'TIME EXPIRED',W/2,y+46,34,won?(quest?gold:race?trophyColor(rank):lime):pink,900,'center',true)
 label(job.title+(race&&job.track?'   /   '+job.track.name:''),W/2,y+86,18,white,900,'center',false,530)
 label(formatTime(time),W/2,y+134,46,white,900,'center',true)
 if(race&&standings?.length){
  const py=y+275
  for(const [pos,px,ph,col] of [[2,W/2-125,52,'#c6d8ec'],[1,W/2,65,gold],[3,W/2+125,48,'#e39052']]){
   const e=standings[pos-1]
   portrait(e.pilot,px,py-ph-30,32,true);box(px-54,py-ph,108,ph,e?.you?'#24466b':'#182a44',6);box(px-54,py-ph,108,5,col,3)
   label(ordinal(pos),px,py-ph+18,15,col,900,'center');if(e)label(e.name,px,py-13,11,e.you?lime:white,800,'center',false,98)
  }
  label(cupInfo?'CUP '+cupInfo.round+'/'+cupInfo.total+':  '+cupInfo.table.map((r,i)=>(i+1)+'.'+r.name.split(' ')[0]+' '+r.pts+'pt').join('  '):standings[3]?'4TH  '+standings[3].name:'',W/2,py+18,12.5,cupInfo?cyan:muted,800,'center',false,540)
 }
 if(quest&&npc){
  box(x+55,y+183,470,98,ink,7);faceRow(npc,x+73,y+211,420,npc.role+'  •  '+districts[npc.d].name)
  label(won?'Brilliant work!  '+quest.rewardText:'Time ran out — give it another run!',x+72,y+257,16,won?gold:pink,800,'left',false,432)
 }else if(!race&&won){
  const a=recipient(job);box(x+55,y+183,470,98,ink,7);faceRow(a,x+73,y+211,420,a.role)
  label('Thanks for the '+job.cargo.toLowerCase()+'!  '+a.line,x+72,y+257,16,white,800,'left',false,432)
 }
 const note=unlockedCar?'NEW CAR UNLOCKED: '+unlockedCar.toUpperCase()+'!':cupInfo?.done?(cupInfo.table[0]?.you?'COAST CUP CHAMPION!':'COAST CUP FINISHED'):newLight?(job.outer?'Outpost':districts[job.district].name)+' lights up • new stars revealed':result.reward?result.reward:previous?'Previous best   '+formatTime(previous):won?'Personal best':'Try another route'
 label(note,W/2,y+324,17,unlockedCar?lime:cyan,800,'center',false,540)
 button(x+34,y+364,242,50,'R    RETRY',()=>replay(result),'#29415c',white)
 button(x+304,y+364,242,50,cup?'ENTER    NEXT ROUND':'ENTER    CONTINUE',enter)
}
function report(){
 const x=W/2-260,y=H/2-223;box(x,y,520,452,'#0d192eeb',8);label(menu==='pause'?'PAUSED':'COAST LOG',x+26,y+53,36,lime,900,'left',true)
 ;(menu==='pause'?['WASD / Arrows     Drive • reverse • walk','Shift     Nitro boost (car) • Sprint (foot)','Space + turn     Drift, then release to boost','E    Walk / Talk NPC     B    Build','J  60 Jobs   K  24 Quests   T  54 Races   G  16 Cars','M  8-District Map   N  Day / Dusk / Night','R  Reset / retry   X  Cancel   P  Progress']:reportRows()).forEach((s,i)=>label(s,x+27,y+109+i*39,17.5,i%2?muted:white,700,'left',false,466))
 button(x+26,y+380,468,48,'ESC    /    RESUME',()=>menu='')
}
const reportRows=()=>['Districts lit      '+islandCount(save.lit)+' / '+districts.length,'Parcels delivered      '+islandCount(save.jobs)+' / '+jobs.length,'Open quests      '+count(save.quests||{})+' / '+quests.length,'Exploration stars      '+islandCount(save.stars)+' / '+starTotal(),'Open crossings      '+islandCount(save.built)+' / '+sites.length,'Race wins / tracks      '+raceWins()+' / '+races.length+' ('+tracks.length+' tracks)']
function trackLabel(n,text,color,yOffset=4.8,bg=ink,big=false){
 const v=new T.Vector3(n.x,yOffset,n.z).project(camera)
 if(v.z>1||v.z<0)return
 const x=clamp((v.x+1)*W/2,big?220:140,W-(big?220:140)),y=clamp((1-v.y)*H/2,98,H*.56),fs=big?23:16,bh=big?48:36,w=Math.min(big?460:325,(big?46:30)+text.length*(big?13.2:9.6))
 box(x-w/2,y-bh/2,w,bh,bg,6);if(big)box(x-w/2,y-bh/2,w,4,color,3)
 label(text,x,y+1,fs,color,900,'center',true,w-24);line([[x-11,y+bh/2],[x,y+bh/2+12],[x+11,y+bh/2]],color,1,true,true)
}
function waypointLabel(n,text,color){
 const d=dist(actor(),n),dt=Math.round(d)+' m',world=new T.Vector3(n.x,heightAt(onRoad(n))+(d<80?5:d<300?6.8:9),n.z)
 const front=world.clone().applyMatrix4(camera.matrixWorldInverse).z<-.5,v=world.clone().project(camera)
 let sx=(v.x+1)*W/2,sy=(1-v.y)*H/2;if(!front){sx=W-sx;sy=H-sy}
 const mx=64,mt=96,mb=108,on=front&&sx>=mx&&sx<=W-mx&&sy>=mt&&sy<=H-mb
 c.save()
 if(!on||d>300){
  c.globalAlpha=d>300?clamp(.76-(d-300)/1400,.48,.76):.82
  if(on){
   const px=clamp(sx,mx,W-mx),py=clamp(sy,mt,H-mb)
   box(px-34,py-26,68,22,'#0c182bcc',11);label(dt,px,py-15,12,color,900,'center');line([[px-6,py-2],[px,py+8],[px+6,py-2]],color,1,true,true)
  }else{
   const dx=sx-W/2,dy=sy-H/2,ang=Math.atan2(dy,dx),k=Math.min((W/2-mx)/Math.max(1,Math.abs(dx)),(H/2-mb)/Math.max(1,Math.abs(dy)))
   const ex=clamp(W/2+dx*k,mx,W-mx),ey=clamp(H/2+dy*k,mt,H-mb)
   c.save();c.translate(ex,ey);c.rotate(ang);line([[12,0],[-7,-8],[-2,0],[-7,8]],ink,4,true);line([[11,0],[-6,-7],[-2,0],[-6,7]],color,1,true,true);c.restore()
   const lx=clamp(ex-Math.cos(ang)*38,mx+22,W-mx-22),ly=clamp(ey-Math.sin(ang)*22,mt+10,H-mb-10)
   box(lx-31,ly-11,62,22,'#0c182be6',11);label(dt,lx,ly,12,color,900,'center')
  }
  return c.restore()
 }
 if(d>=80){
  const t=1-(d-80)/220,s=mix(.66,.94,t),px=clamp(sx,120,W-120),py=clamp(sy,mt+14,H*.62)
  const st=(text==='DELIVER HERE'?'DELIVER':text)+'  ·  '+dt,bw=Math.min(250,(24+st.length*8.4)*s),bh=34*s
  c.globalAlpha=mix(.74,.96,t);box(px-bw/2,py-bh/2,bw,bh,'#101c30eb',5*s);label(st,px,py+1,Math.round(15*s),color,900,'center',true,bw-14)
  line([[px-7*s,py+bh/2],[px,py+bh/2+9*s],[px+7*s,py+bh/2]],color,1,true,true);return c.restore()
 }
 const px=clamp(sx,169,W-169),py=clamp(sy,mt+20,H*.66),ft=text+'  ·  '+dt,bw=Math.min(319,32+ft.length*9.6)
 box(px-bw/2,py-20,bw,40,ink,6);label(ft,px,py+1,17,color,900,'center',true,bw-18);line([[px-10,py+20],[px,py+31],[px+10,py+20]],color,1,true,true);c.restore()
}
function hud(){
 paper();if(menu==='map')return worldMap()
 if(menu!=='garage')stats()
 if(menu==='jobs'||menu==='races'||menu==='quests'){if(menu==='jobs')speech();if(shot==='walk')banner();return missionBoard()}
 if(menu==='garage')return garage()
 if(menu==='report')return medalReport()
 if(menu==='pause')return report()
 if(menu==='result')return results()
 cartography(116,H-155,88,false)
 if(!carPark)speedometer();else if(!shot)energyGauge(W-176,H-106,'STAMINA','SHIFT',stamina,staminaLock,sprinting,lime)
 const site=nearbySite()
 if(active){
  const {time,limit,to,race,quest,index,lap,laps,path,job}=active
  if(race){
   const st=raceStanding()
   box(24,84,322,126,'#0c182ce8',8);box(24,84,322,4,job.shortcut?lime:cyan,3)
   label(job.title.toUpperCase(),38,105,15,white,900,'left',true,200);label(cup?'CUP '+(cup.round+1)+'/3':job.type.toUpperCase(),332,105,12,cyan,900,'right')
   box(38,120,104,54,'#162742',6);label(ordinal(st.rank),74,148,31,trophyColor(st.rank),900,'center',true);label('/ '+st.total,122,152,15,muted,900,'center')
   label(formatTime(limit-time),158,140,28,limit-time<10?pink:lime,900,'left',true)
   label('LAP '+lap+' / '+laps+'   •   GATE '+index+' / '+(path.length-1),158,168,12,white,800)
   label(Math.round(dist(actor(),to))+' m TO GATE   •   3 RIVALS',38,194,12,muted,800)
   st.standings.forEach((r,i)=>{const rx=W-217,ry=90+i*43;box(rx,ry,192,40,r.you?'#22446d':'#101c30ed',5);portrait(r.pilot,rx+53,ry+20,34);label(i+1,rx+14,ry+21,18,trophyColor(i+1));label(r.name,rx+78,ry+20,15,r.you?lime:white,800,'left',false,106)})
   waypointLabel(to,'GATE '+index,lime)
  }else if(quest){
   box(24,86,304,112,'#101c30e8',8);box(24,86,304,4,gold,3);label(quest.title,38,108,18,gold,900,'left',false,276)
   label(quest.kind==='bridge'?'BUILD SITE':formatTime(limit-time),38,145,30,limit-time<10?pink:lime,900,'left',true)
   label(quest.kind==='photo'?'LANDMARK PHOTO':quest.kind==='bridge'?'NPC COMMISSION':'NPC ERRAND',39,178,12,muted);label(Math.round(dist(actor(),to))+' m',312,147,18,white,800,'right')
   waypointLabel(to,quest.kind==='photo'?'SNAP HERE':quest.kind==='bridge'?'BUILD HERE':'QUEST TARGET',gold)
  }else{
   box(24,86,275,108,'#101c30e8',6);label(job.title,38,109,18);label(formatTime(limit-time),38,147,33,limit-time<10?pink:lime,900,'left',true)
   label('TIME LEFT',39,178,13,muted);label(Math.round(dist(actor(),to))+' m',281,149,18,white,800,'right');waypointLabel(to,'DELIVER HERE',lime)
  }
 }else if(!shot){
  box(24,86,284,65,'#0d192ee7',6);const q=actor()
  label(carPark?(dist(q,depot)<12?'ON FOOT  ·  ENTER DELIVERY':'ON FOOT'):frontierAt(p)?'OUTPOST   '+chunkAt(p).join(' / '):focus?'GPS   '+Math.round(dist(q,focus))+' m':dist(q,depot)<12?'ENTER   /   FIRST DELIVERY':queued?'ENTER   /   START EVENT':'FREE DRIVE',38,108,17,lime,800,'left',false,258)
  label(carPark?'E  Talk / Return  •  K  Quests':nearWorld()?'J  Orders   K  Quests   F  Home':'WASD  Drive   K  Quests   M  Map',38,134,14,white,800,'left',false,258)
 }
 if(shot==='cover'&&passable(crossing))trackLabel(point(0,438),'BRIDGE BUILT  /  '+crossing.cost+' BRICKS',lime,4.8,ink,true)
 if(!shot)speech()
 if(shot==='night'){trackLabel(point(-32,190),'SAKURA HARBOUR   /   LIT',lime,25,'#0c192eeb',true);trackLabel(point(340,155),'WHEEL PARK   /   DARK','#b8cde0',46,'#0b1424e6',true)}
 if(site&&!shot&&!neighbour())trackLabel(dist(actor(),site.a)<dist(actor(),site.b)?site.a:site.b,'B   BUILD '+site.type.toUpperCase()+'   /   '+site.cost+' BRICKS',gold)
 if(!shot&&clock<noticeUntil){box(W/2-182,H-127,364,42,ink,6);label(notice,W/2,H-105,17,lime,900,'center',false,340)}
 if(shot)banner()
 else{box(0,H-47,W,47,ink);label('SHIFT  '+(carPark?'Sprint':'Nitro')+'   J  60 Jobs   K  24 Quests   T  54 Races   G  16 Cars   B  Build   M  Map   E  '+(carPark?'Drive':'Walk')+'   N  Time   ESC  Controls',W/2,H-23,13.5,white,800,'center',false,W-30)}
}