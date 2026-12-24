// Independent exploration, construction, parcel stamps and personal bests.
const params=new URLSearchParams(location.search),shot=params.get('shot')
let save={stars:{},bricks:0,built:{},lit:{},jobs:{},times:{},vehicle:0}
const storeKey='brickcoast.harbour.1'
if(!shot)try{Object.assign(save,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
function persist(){
  if(!shot)try{localStorage.setItem(storeKey,JSON.stringify(save))}catch{}
}
const count=o=>Object.keys(o).length
const dateSeed=Number(new Date().toISOString().slice(0,10).replaceAll('-',''))
const dailyRace=1+zoneNoise(dateSeed,0)%6
function spec(){return fleet[save.vehicle]}
let p=driver(depot.x,depot.z),carPark=null,clock=0,night=false,active=null,result=null
let queued=null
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
      const q=driver(p.x+Math.cos(p.yaw)*s*3,p.z-Math.sin(p.yaw)*s*3,p.yaw)
      if(ground(q,.5)){p.speed=0;carPark=q;break}
    }
  }
}
function start(job,race=false){
  if(carPark){menu='';return tell('Return to the car first')}
  if(active){menu='';return tell('X   Cancel current event first')}
  if(race&&stamps(job.district)<(job.required||0)){menu='';return tell('Complete two local deliveries first')}
  if(race&&job.site&&!passable(job.site)){menu='';queued={job,race};focus=job.site.a;navigate();return tell('GPS to the required crossing')}
  const from=race?job.path[0]:job.from,to=race?job.path[1]:job.to
  if(dist(p,from)>12){menu='';focus=from;queued={job,race};navigate();return tell('GPS set to start   /   Enter when close')}
  if(race){
    p=driver(from.x,from.z,Math.atan2(from.x-to.x,from.z-to.z))
    camYaw=p.yaw
  }
  const estimate=race?job.path.slice(1).reduce((sum,n,i)=>sum+dist(job.path[i],n),0)/spec().speed:travel(from,to,'road').seconds
  active={job,race,index:1,to,time:0,limit:Math.ceil(estimate*(race?1.65:1.55)+6)}
  menu='';queued=null;focus=0;result=null;navigate()
}
function finish(won){
  const {job,race,time}=active
  const key=job.outer?job.district:(race?'race':'job')+(race?races:jobs).indexOf(job)
  const district=job.district,newLight=won&&!race&&!save.lit[district]
  const previous=save.times[key],fresh=!save.jobs[key]
  if(won){
    if(!race){save.jobs[key]=true;save.lit[district]=true}
    if(race&&job===races[dailyRace])save.daily={dateSeed,best:Math.min(save.daily?.dateSeed===dateSeed?save.daily.best:Infinity,time)}
    save.times[key]=Math.min(previous||Infinity,time);persist()
  }
  result={won,time,newLight,job,race,previous,reward:won&&!race&&fresh&&!job.outer?rewardFor(stamps(district)):''}
  menu='result';active=null;route=[]
}
function navigate(){
  const end=active?.to||focus
  route=end?guide(actor(),nextSector(actor(),end)):[]
}
function tick(dt){
  if(menu||shot)return
  stream(actor());clock+=dt;phase+=dt
  if(phase>=360||!night&&phase>240)changeLight(!night)
  const q=actor(),old={...q},hit=onRoad(q)
  if(carPark){
    q.yaw+=dt*2.6*(axis('KeyA','ArrowLeft')-axis('KeyD','ArrowRight'))
    q.speed=(axis('KeyW','ArrowUp')-axis('KeyS','ArrowDown'))*7
    q.x-=Math.sin(q.yaw)*dt*q.speed;q.z-=Math.cos(q.yaw)*dt*q.speed
    q.spin+=q.speed*dt
  }else drive(q,dt,hit&&hit.e.type!=='dirt',spec().speed,spec().grip,spec().dirt)
  if(!ground(q,carPark?.5:1.62)||!carPark&&!bodyClears(q)){
    q.x=old.x;q.z=old.z
    if(!carPark){q.yaw=old.yaw;q.speed*=-.21;q.boost=0;q.bearing=q.yaw}
  }
  collect(q)
  if(active){
    active.time+=dt
    if(active.time>active.limit)return finish(false)
    if(!carPark&&dist(p,active.to)<11){
      if(!active.race||++active.index>=active.job.path.length)return finish(true)
      active.to=active.job.path[active.index];navigate()
    }
  }
  if(focus&&dist(q,focus)<10){focus=0;tell('Arrived   /   Press Enter')}
  if(Math.floor(clock*5)!==Math.floor((clock-dt)*5))navigate()
}