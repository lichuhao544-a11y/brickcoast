// Persistent progression (160 stars, bricks, 16 builds, 8 lit districts, 60 jobs, 24 quests, 54 races & cups across 36 tracks), E walk/talk & Shift nitro/stamina.
const params=new URLSearchParams(location.search),shot=params.get('shot'),storeKey='brickcoast.harbour.1'
let save={stars:{},bricks:0,built:{},lit:{},jobs:{},times:{},trophies:{},quests:{},grants:{},cups:0,vehicle:0}
if(!shot)try{Object.assign(save,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
save.trophies=save.trophies||{};save.quests=save.quests||{};save.grants=save.grants||{}
const persist=()=>{if(!shot)try{localStorage.setItem(storeKey,JSON.stringify(save))}catch{}}
const count=o=>Object.keys(o).length,dateSeed=Number(new Date().toISOString().slice(0,10).replaceAll('-','')),dailyRace=zoneNoise(dateSeed,0)%races.length,spec=()=>fleet[save.vehicle]
let p=driver(depot.x,depot.z),carPark=null,clock=0,night=false,dusk=false,active=null,result=null,queued=null,nitro=1,nitroLock=false,nitroOn=false,stamina=1,staminaLock=false,sprinting=false,notice='',noticeUntil=0,menu='',selected=0,focus=0,route=[],buildEvent=null
const tell=(m,d=2.3)=>{notice=m;noticeUntil=clock+d},actor=()=>carPark||p
const nearbySite=(q=actor())=>[...sites,...frontierSites()].find(e=>!save.built[e.key]&&visible(e)&&Math.min(dist(q,e.a),dist(q,e.b))<30)
function build(){
 const e=nearbySite();if(!e)return tell('Find a marked gap on the map')
 if(save.bricks<e.cost)return tell('Need '+(e.cost-save.bricks)+' more bricks')
 save.bricks-=e.cost;save.built[e.key]=true;buildEvent={e,at:clock};tell(e.type.toUpperCase()+' OPEN   /   Navigation updated');persist();navigate()
 if(active?.quest?.kind==='bridge'&&active.quest.site===e)finishQuest(true)
}
function collect(q){
 for(const cn of pickups){
  if(cn.hidden&&!save.lit[cn.district]||dist(q,cn)>3.9)continue
  if(cn.kind==='star'){if(save.stars[cn.id])continue;save.stars[cn.id]=true;tell('Star found   /   '+count(save.stars))}
  else{if(cn.until>clock)continue;cn.until=clock+24;save.bricks+=10;tell('+10  BRICKS',1)}
  persist()
 }
}
function toggleWalk(){
 if(carPark){if(dist(carPark,p)>5)return tell('Move closer to your car');carPark=null;return}
 for(const s of [-1,1]){const q=Object.assign(driver(p.x+Math.cos(p.yaw)*s*2.6,p.z-Math.sin(p.yaw)*s*2.6,p.yaw),{visualYaw:p.yaw,turnRate:0,stride:0,blend:0,scarfLag:0});if(ground(q,.5)){p.speed=0;carPark=q;break}}
}
const racePathFor=j=>j.path?{path:j.path,site:j.site||null}:j.track?resolveTrackPath(j.track):{path:[],site:null}
function start(job,race=false){
 if(race&&carPark)carPark=null
 if(active){menu='';return tell('X   Cancel current event first')}
 if(race&&stamps(job.district)<(job.required||0)){menu='';return tell('Complete two local deliveries first')}
 const fp=race?racePathFor(job).path:null,from=race?fp[0]:job.from,to=race?fp[1]:job.to
 if(!race&&dist(actor(),from)>12){menu='';focus=from;queued={job,race};navigate();return tell('GPS set to start   /   Enter when close')}
 if(race){night=job.tod==='night';dusk=job.tod==='dusk';const an=segmentRoad(from,to,'now')[1]||to;p=driver(from.x,from.z,Math.atan2(from.x-an.x,from.z-an.z));camYaw=p.yaw;look=0;spawnRivals(job,fp)}
 const laps=race?job.laps||1:1,seg=m=>fp.slice(1).reduce((sm,n,i)=>{const t=travel(fp[i],n,m).seconds;return sm+(isFinite(t)?t:dist(fp[i],n)/spec().speed)},0)*laps
 const est=race?Math.max(measurePath(fp)*laps/spec().speed,seg('now'),job.shortcut?seg('road'):0):travel(from,to,'road').seconds
 active={job,race,path:fp,index:1,lap:1,laps,to,time:0,limit:Math.ceil(est*(race?1.85:1.55)+8)};menu='';queued=null;focus=0;result=null;navigate()
}
function finish(won){
 const {job,race,time}=active,pU=new Set(fleet.filter(unlocked).map(f=>f.name)),st=race?raceStanding(won):{rank:1,total:1,standings:[]}
 const key=job.outer&&!race?job.district:(race?'race':'job')+(race?races:jobs).indexOf(job),d=job.district,nl=won&&!race&&!save.lit[d],pr=save.times[key],fr=!save.jobs[key]
 if(won){
  if(!race){save.jobs[key]=true;save.lit[d]=true}
  else{if(st.rank<(save.trophies[key]||99))save.trophies[key]=st.rank;if(job===races[dailyRace])save.daily={dateSeed,best:Math.min(save.daily?.dateSeed===dateSeed?save.daily.best:Infinity,time)}}
  save.times[key]=Math.min(pr||Infinity,time);persist()
 }
 const nu=fleet.find(f=>unlocked(f)&&!pU.has(f.name)),ci=race&&cup?recordCup(st.standings):null
 result={won,time,newLight:nl,job,race,previous:pr,rank:st.rank,total:st.total,standings:st.standings,cupInfo:ci,unlockedCar:nu?nu.name:'',reward:won&&!race&&fr&&!job.outer?rewardFor(stamps(d)):''}
 clearRivals();menu='result';active=null;route=[]
}
const navigate=()=>{const e=active?.to||focus;route=e?guide(actor(),nextSector(actor(),e)):[]}
function tick(dt){
 if(menu||shot)return
 stream(actor());clock+=dt;phase+=dt
 if(!active?.race&&(phase>=360||!night&&!dusk&&phase>240))changeLight(night?'day':dusk?'night':'dusk')
 const q=actor(),old={...q},hit=onRoad(q),sh=held.has('ShiftLeft')||held.has('ShiftRight')
 if(carPark){
  nitroOn=false;if(!sh){nitro=Math.min(1,nitro+dt*.28);if(nitro>=.22)nitroLock=false}
  const ti=axis('KeyA','ArrowLeft')-axis('KeyD','ArrowRight'),mi=axis('KeyW','ArrowUp')-axis('KeyS','ArrowDown')
  if(sh&&!staminaLock&&stamina>0&&mi>0){sprinting=true;stamina=Math.max(0,stamina-dt*.34);if(stamina<=0){stamina=0;staminaLock=true;sprinting=false}}
  else{sprinting=false;if(!sh){stamina=Math.min(1,stamina+dt*.26);if(stamina>=.22)staminaLock=false}}
  q.turnRate=approach(q.turnRate||0,ti*2.75,dt*(ti?14:18));q.yaw+=q.turnRate*dt;if(q.visualYaw===undefined)q.visualYaw=q.yaw
  q.visualYaw+=Math.atan2(Math.sin(q.yaw-q.visualYaw),Math.cos(q.yaw-q.visualYaw))*(1-Math.exp(-dt*12))
  q.speed=approach(q.speed,mi>0?sprinting?9.8:6.8:mi<0?-4.2:0,dt*(mi?22:26));q.x-=Math.sin(q.yaw)*dt*q.speed;q.z-=Math.cos(q.yaw)*dt*q.speed;q.spin+=q.speed*dt
  const nm=clamp(Math.abs(q.speed)/6.8,0,1.38);q.blend=approach(q.blend||0,nm,dt*(nm>=(q.blend||0)?10:9));q.stride=(q.stride||0)+Math.abs(q.speed)*dt*(sprinting?2.05:1.85);q.scarfLag=approach(q.scarfLag||0,q.turnRate,dt*7)
 }else{
  sprinting=false;if(!sh){stamina=Math.min(1,stamina+dt*.26);if(stamina>=.22)staminaLock=false}
  const s=spec();drive(q,dt,hit&&hit.e.type!=='dirt',s.speed,s.grip,s.dirt,s.accel||1,s.drift||1)
  if(sh&&!nitroLock&&nitro>0&&q.speed>3&&!held.has('KeyS')){nitroOn=true;nitro=Math.max(0,nitro-dt*.42);q.speed=approach(q.speed,Math.max(q.speed,s.speed*(hit&&hit.e.type!=='dirt'?1:s.dirt)*1.32),dt*15);if(nitro<=0){nitro=0;nitroLock=true;nitroOn=false}}
  else{nitroOn=false;if(!sh){nitro=Math.min(1,nitro+dt*.28);if(nitro>=.22)nitroLock=false}}
 }
 if(!ground(q,carPark?.5:1.62)||!carPark&&!bodyClears(q)){q.x=old.x;q.z=old.z;if(carPark){q.speed=0;q.blend=approach(q.blend||0,0,dt*14)}else{q.yaw=old.yaw;q.speed*=-.21;q.boost=0;q.bearing=q.yaw}}
 collect(q)
 if(active){
  active.time+=dt;if(active.race)updateRivals(dt)
  if(active.time>active.limit)return active.quest?finishQuest(false):finish(false)
  if(active.quest){if(active.quest.kind!=='bridge'&&dist(q,active.to)<(active.quest.kind==='photo'?34:14))return finishQuest(true)}
  else if((!active.race||!carPark)&&dist(q,active.to)<12){
   if(!active.race)return finish(true)
   if(++active.index>=active.path.length){if(active.lap<active.laps){active.lap++;active.index=1;active.to=active.path[1];tell('LAP '+active.lap+' / '+active.laps,1.6);navigate()}else return finish(true)}
   else{active.to=active.path[active.index];navigate()}
  }
 }
 if(focus&&dist(q,focus)<10){focus=0;tell('Arrived   /   Press Enter')}
 if(Math.floor(clock*5)!==Math.floor((clock-dt)*5))navigate()
}