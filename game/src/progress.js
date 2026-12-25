// Persistent localStorage progression (120 stars, bricks, 12 builds, 6 lit districts, 36 jobs, 36 races & trophies across 24 tracks), E walk/drive & Shift nitro/stamina.
const params=new URLSearchParams(location.search),shot=params.get('shot')
let save={stars:{},bricks:0,built:{},lit:{},jobs:{},times:{},trophies:{},vehicle:0}
const storeKey='brickcoast.harbour.1'
if(!shot)try{Object.assign(save,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
save.trophies=save.trophies||{}
function persist(){
  if(!shot)try{localStorage.setItem(storeKey,JSON.stringify(save))}catch{}
}
const count=o=>Object.keys(o).length
const dateSeed=Number(new Date().toISOString().slice(0,10).replaceAll('-',''))
const dailyRace=zoneNoise(dateSeed,0)%races.length
function spec(){return fleet[save.vehicle]}
let p=driver(depot.x,depot.z),carPark=null,clock=0,night=false,dusk=false,active=null,result=null
let queued=null,nitro=1,nitroLock=false,nitroOn=false,stamina=1,staminaLock=false,sprinting=false
let notice='',noticeUntil=0,menu='',selected=0,focus=0,route=[],buildEvent=null
function tell(message,duration=2.3){notice=message;noticeUntil=clock+duration}
function actor(){return carPark||p}
function nearbySite(q=actor()){
  return [...sites,...frontierSites()].find(e=>!save.built[e.key]&&visible(e)&&Math.min(dist(q,e.a),dist(q,e.b))<30)
}
function build(){
  const e=nearbySite()
  if(!e)return tell('Find a marked gap on the map')
  if(save.bricks<e.cost)return tell('Need '+(e.cost-save.bricks)+' more bricks')
  save.bricks-=e.cost;save.built[e.key]=true;buildEvent={e,at:clock}
  tell(e.type.toUpperCase()+' OPEN   /   Navigation updated')
  persist();navigate()
}
function collect(q){
  for(let coin of pickups){
    if((coin.hidden&&!save.lit[coin.district])||dist(q,coin)>3.9)continue
    if(coin.kind==='star'){
      if(save.stars[coin.id])continue
      save.stars[coin.id]=true;tell('Star found   /   '+count(save.stars))
    }else{
      if(coin.until>clock)continue
      coin.until=clock+24;save.bricks+=10;tell('+10  BRICKS',1)
    }
    persist()
  }
}
function toggleWalk(){
  if(carPark){
    if(dist(carPark,p)>5)return tell('Move closer to your car')
    carPark=null
  }else{
    for(let s of [-1,1]){
      const q=driver(p.x+Math.cos(p.yaw)*s*2.6,p.z-Math.sin(p.yaw)*s*2.6,p.yaw)
      Object.assign(q,{visualYaw:p.yaw,turnRate:0,stride:0,blend:0,scarfLag:0})
      if(ground(q,.5)){p.speed=0;carPark=q;break}
    }
  }
}
function racePathFor(job){
  if(job.path)return {path:job.path,site:job.site||null}
  if(job.track)return resolveTrackPath(job.track)
  return {path:[],site:null}
}
function start(job,race=false){
  if(race&&carPark){carPark=null}
  if(active){menu='';return tell('X   Cancel current event first')}
  if(race&&stamps(job.district)<(job.required||0)){menu='';return tell('Complete two local deliveries first')}
  const resolved=race?racePathFor(job):null
  const fullPath=race?resolved.path:null
  const from=race?fullPath[0]:job.from,to=race?fullPath[1]:job.to,q=actor()
  if(!race&&dist(q,from)>12){
    menu='';focus=from;queued={job,race};navigate();return tell('GPS set to start   /   Enter when close')
  }
  if(race){
    // Apply race time-of-day BEFORE computing passable routes & spawning rivals so night/unlit bridges are checked accurately
    if(job.tod==='dusk'){night=false;dusk=true}
    else if(job.tod==='night'){night=true;dusk=false}
    else{night=false;dusk=false}
    const firstLegal=segmentRoad(from,to,'now')
    const aimNode=firstLegal[1]||to
    p=driver(from.x,from.z,Math.atan2(from.x-aimNode.x,from.z-aimNode.z))
    camYaw=p.yaw;look=0
    spawnRivals(job,fullPath)
  }
  const laps=race?(job.laps||1):1
  const lapLen=race?fullPath.slice(1).reduce((sum,n,i)=>sum+dist(fullPath[i],n),0):0
  const legalEst=race?fullPath.slice(1).reduce((sum,n,i)=>{
    const t=travel(fullPath[i],n,'now').seconds
    return sum+(isFinite(t)?t:dist(fullPath[i],n)/spec().speed)
  },0)*laps:0
  const detourEst=race&&job.shortcut?fullPath.slice(1).reduce((sum,n,i)=>{
    const t=travel(fullPath[i],n,'road').seconds
    return sum+(isFinite(t)?t:dist(fullPath[i],n)/spec().speed)
  },0)*laps:0
  const estimate=race?Math.max((lapLen*laps)/spec().speed,legalEst,detourEst):travel(from,to,'road').seconds
  active={
    job,race,path:fullPath,index:1,lap:1,laps,to,time:0,
    limit:Math.ceil(estimate*(race?1.85:1.55)+8)
  }
  menu='';queued=null;focus=0;result=null;navigate()
}
function finish(won){
  const {job,race,time}=active
  const prevUnlocked=new Set(fleet.filter(unlocked).map(f=>f.name))
  // Unified final standings: finish(won), podium, saved trophy & car unlock all read the exact same ordering
  const standing=race?raceStanding(won):{rank:1,total:1,standings:[]}
  const key=job.outer&&!race?job.district:(race?'race':'job')+(race?races:jobs).indexOf(job)
  const district=job.district,newLight=won&&!race&&!save.lit[district]
  const previous=save.times[key],fresh=!save.jobs[key]
  if(won){
    if(!race){save.jobs[key]=true;save.lit[district]=true}
    else{
      const prevRank=save.trophies[key]||99
      if(standing.rank<prevRank)save.trophies[key]=standing.rank
      if(job===races[dailyRace])save.daily={dateSeed,best:Math.min(save.daily?.dateSeed===dateSeed?save.daily.best:Infinity,time)}
    }
    save.times[key]=Math.min(previous||Infinity,time);persist()
  }
  const newlyUnlocked=fleet.find(f=>unlocked(f)&&!prevUnlocked.has(f.name))
  result={
    won,time,newLight,job,race,previous,rank:standing.rank,total:standing.total,standings:standing.standings,
    unlockedCar:newlyUnlocked?newlyUnlocked.name:'',
    reward:won&&!race&&fresh&&!job.outer?rewardFor(stamps(district)):''
  }
  clearRivals()
  menu='result';active=null;route=[]
}
function navigate(){
  const end=active?.to||focus
  route=end?guide(actor(),nextSector(actor(),end)):[]
}
function tick(dt){
  if(menu||shot)return
  stream(actor());clock+=dt;phase+=dt
  if(!active?.race&&(phase>=360||!night&&!dusk&&phase>240))changeLight(night?'day':dusk?'night':'dusk')
  const q=actor(),old={...q},hit=onRoad(q)
  const shiftHeld=held.has('ShiftLeft')||held.has('ShiftRight')
  if(carPark){
    nitroOn=false
    if(!shiftHeld){nitro=Math.min(1,nitro+dt*.28);if(nitro>=.22)nitroLock=false}
    const turnIn=axis('KeyA','ArrowLeft')-axis('KeyD','ArrowRight')
    const moveIn=axis('KeyW','ArrowUp')-axis('KeyS','ArrowDown')
    if(shiftHeld&&!staminaLock&&stamina>0&&moveIn>0){
      sprinting=true;stamina=Math.max(0,stamina-dt*.34)
      if(stamina<=0){stamina=0;staminaLock=true;sprinting=false}
    }else{
      sprinting=false
      if(!shiftHeld){stamina=Math.min(1,stamina+dt*.26);if(stamina>=.22)staminaLock=false}
    }
    q.turnRate=approach(q.turnRate||0,turnIn*2.75,dt*(turnIn?14:18))
    q.yaw+=q.turnRate*dt
    if(q.visualYaw===undefined)q.visualYaw=q.yaw
    const dyaw=Math.atan2(Math.sin(q.yaw-q.visualYaw),Math.cos(q.yaw-q.visualYaw))
    q.visualYaw+=dyaw*(1-Math.exp(-dt*12))
    const maxWalk=sprinting?9.8:6.8
    const goal=moveIn>0?maxWalk:moveIn<0?-4.2:0
    q.speed=approach(q.speed,goal,dt*(moveIn?22:26))
    q.x-=Math.sin(q.yaw)*dt*q.speed;q.z-=Math.cos(q.yaw)*dt*q.speed
    q.spin+=q.speed*dt
    const norm=clamp(Math.abs(q.speed)/6.8,0,1.38)
    q.blend=approach(q.blend||0,norm,dt*(norm>=(q.blend||0)?10:9))
    q.stride=(q.stride||0)+Math.abs(q.speed)*dt*(sprinting?2.05:1.85)
    q.scarfLag=approach(q.scarfLag||0,q.turnRate,dt*7)
  }else{
    sprinting=false
    if(!shiftHeld){stamina=Math.min(1,stamina+dt*.26);if(stamina>=.22)staminaLock=false}
    const s=spec()
    drive(q,dt,hit&&hit.e.type!=='dirt',s.speed,s.grip,s.dirt,s.accel||1,s.drift||1)
    if(shiftHeld&&!nitroLock&&nitro>0&&q.speed>3&&!held.has('KeyS')){
      nitroOn=true;nitro=Math.max(0,nitro-dt*.42)
      const cap=s.speed*(hit&&hit.e.type!=='dirt'?1:s.dirt)*1.32
      q.speed=approach(q.speed,Math.max(q.speed,cap),dt*15)
      if(nitro<=0){nitro=0;nitroLock=true;nitroOn=false}
    }else{
      nitroOn=false
      if(!shiftHeld){nitro=Math.min(1,nitro+dt*.28);if(nitro>=.22)nitroLock=false}
    }
  }
  if(!ground(q,carPark?.5:1.62)||!carPark&&!bodyClears(q)){
    q.x=old.x;q.z=old.z
    if(carPark){q.speed=0;q.blend=approach(q.blend||0,0,dt*14)}
    else{q.yaw=old.yaw;q.speed*=-.21;q.boost=0;q.bearing=q.yaw}
  }
  collect(q)
  if(active){
    active.time+=dt
    if(active.race)updateRivals(dt)
    if(active.time>active.limit)return finish(false)
    if((!active.race||!carPark)&&dist(q,active.to)<12){
      if(!active.race)return finish(true)
      if(++active.index>=active.path.length){
        if(active.lap<active.laps){
          active.lap++;active.index=1;active.to=active.path[1]
          tell('LAP '+active.lap+' / '+active.laps,1.6)
          navigate()
        }else return finish(true)
      }else{
        active.to=active.path[active.index];navigate()
      }
    }
  }
  if(focus&&dist(q,focus)<10){focus=0;tell('Arrived   /   Press Enter')}
  if(Math.floor(clock*5)!==Math.floor((clock-dt)*5))navigate()
}