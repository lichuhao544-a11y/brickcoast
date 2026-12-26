// Race-only AI brick rivals (3 opponents per race; zero free-roam NPC traffic), legal road/detour routing by real day/night passability, ground guard & unified common-gate standings.
const rivals=[]

function clearRivals(){
  for(const rv of rivals){
    scene.remove(rv.mesh,rv.shade);rv.shade.material.dispose()
    for(const m of rv.paints.values())m.dispose()
  }
  rivals.length=0
}
function segmentRoad(a,b,mode){
  const res=travel(a,b,mode)
  if(res.path&&res.path.length>1)return res.path
  const fallback=travel(a,b,'road')
  if(fallback.path&&fallback.path.length>1)return fallback.path
  return [a,b]
}
function buildRivalSegments(job,fullPath,detour){
  // Expand every common-gate interval [G[k-1] -> G[k]] into legal drivable road sub-nodes.
  // Shortcut race rivals always take 'road' detours; standard races respect real day/night passable(e) on every edge.
  const mode=detour?'road':'now'
  const segs=[]
  for(let k=1;k<fullPath.length;k++){
    segs.push(segmentRoad(fullPath[k-1],fullPath[k],mode))
  }
  return segs
}
function spawnRivals(job,fullPath){
  clearRivals()
  const countR=job.rivals||3
  const detour=!!job.shortcut
  const segs=buildRivalSegments(job,fullPath,detour)
  const firstSeg=segs[0]||fullPath
  const p0=firstSeg[0],p1=firstSeg[1]||fullPath[1]||p0
  const startYaw=Math.atan2(p0.x-p1.x,p0.z-p1.z)
  const rightX=Math.cos(startYaw),rightZ=-Math.sin(startYaw)
  const fwdX=-Math.sin(startYaw),fwdZ=-Math.cos(startYaw)
  const chosen=grid(job)
  for(let i=0;i<countR;i++){
    const pilot=chosen[i],carIdx=pilot.car
    const mesh=chassis(collection[carIdx].clone())
    scene.add(mesh)
    const shade=shadowStamp(4.7,7.5)
    const row=i+1,side=i%2===0?1:-1
    let sx=p0.x+rightX*side*2.1+fwdX*(row*3.4+.8)
    let sz=p0.z+rightZ*side*2.1+fwdZ*(row*3.4+.8)
    if(!ground({x:sx,z:sz},1.25)){
      sx=p0.x+rightX*side*.9+fwdX*(row*2.2)
      sz=p0.z+rightZ*side*.9+fwdZ*(row*2.2)
    }
    const state=driver(sx,sz,startYaw)
    const pace=(spec().speed||28)*[.75,.83,.90][i%3]
    const flatPath=segs.flatMap((s,idx)=>idx?s.slice(1):s)
    rivals.push({
      pilot,paints:paintPilot(mesh,pilot),name:pilot.name,mesh,shade,state,
      path:flatPath,segments:segs,gate:1,subIdx:1,
      lap:1,laps:job.laps||1,speedCap:pace,laneOffset:side*1.5,
      finished:false,finishTime:0
    })
  }
}
function updateRivals(dt){
  if(!active||!active.race||!rivals.length)return
  const gates=active.path
  for(const rv of rivals){
    const q=rv.state
    if(rv.finished){
      q.speed=approach(q.speed,0,dt*10)
      const nx=q.x-Math.sin(q.yaw)*q.speed*dt,nz=q.z-Math.cos(q.yaw)*q.speed*dt
      if(ground({x:nx,z:nz},1.25)){q.x=nx;q.z=nz}else q.speed=0
      continue
    }
    const seg=rv.segments[rv.gate-1]||[gates[rv.gate-1],gates[rv.gate]]
    const isFinalSub=rv.subIdx>=seg.length-1
    const target=seg[Math.min(rv.subIdx,seg.length-1)]
    const d=dist(q,target)
    if(d<(isFinalSub?11.5:7.5)){
      if(!isFinalSub){
        rv.subIdx++
      }else{
        if(++rv.gate>=gates.length){
          if(rv.lap<rv.laps){rv.lap++;rv.gate=1;rv.subIdx=1}
          else{rv.finished=true;rv.finishTime=active.time;continue}
        }else{
          rv.subIdx=1
        }
      }
    }
    const curSeg=rv.segments[rv.gate-1]||seg
    const nxt=curSeg[Math.min(rv.subIdx,curSeg.length-1)]
    const prev=curSeg[Math.max(0,rv.subIdx-1)]||q
    const segAngle=Math.atan2(prev.x-nxt.x,prev.z-nxt.z)
    const lane=dist(q,nxt)<18?0:rv.laneOffset
    const aimX=nxt.x+Math.cos(segAngle)*lane
    const aimZ=nxt.z-Math.sin(segAngle)*lane
    const desired=Math.atan2(q.x-aimX,q.z-aimZ)
    const diff=Math.atan2(Math.sin(desired-q.yaw),Math.cos(desired-q.yaw))
    q.steer=clamp(diff*2.1,-1,1)
    const cornerSlow=1-Math.min(.42,Math.abs(diff)*.62)
    const goalSpeed=rv.speedCap*cornerSlow
    q.speed=approach(q.speed,goalSpeed,dt*11.5)
    q.yaw+=clamp(diff,-dt*3.8,dt*3.8)
    q.bearing=q.yaw
    q.spin-=q.speed*dt/.437
    const oldX=q.x,oldZ=q.z
    q.x-=Math.sin(q.yaw)*q.speed*dt
    q.z-=Math.cos(q.yaw)*q.speed*dt
    // Strict ground guard: rivals never cross unbuilt gaps, dark bridges or open water
    if(!ground(q,1.25)){
      q.x=oldX;q.z=oldZ
      const centerYaw=Math.atan2(q.x-nxt.x,q.z-nxt.z)
      const cDiff=Math.atan2(Math.sin(centerYaw-q.yaw),Math.cos(centerYaw-q.yaw))
      q.yaw+=clamp(cDiff,-dt*6,dt*6)
      q.bearing=q.yaw
      q.speed=Math.min(q.speed,8)
      const stepX=q.x-Math.sin(q.yaw)*q.speed*dt,stepZ=q.z-Math.cos(q.yaw)*q.speed*dt
      if(ground({x:stepX,z:stepZ},1.1)){q.x=stepX;q.z=stepZ}
      else{
        const pull=Math.min(1,dt*4.5)
        const px=mix(q.x,nxt.x,pull),pz=mix(q.z,nxt.z,pull)
        if(ground({x:px,z:pz},1.0)){q.x=px;q.z=pz}
      }
    }
    // Gentle side separation from player car so cars never ghost inside each other
    const dp=dist(q,p)
    if(dp<3.4&&dp>.05){
      const push=(3.4-dp)*.45
      const sx=q.x+(q.x-p.x)/dp*push,sz=q.z+(q.z-p.z)/dp*push
      if(ground({x:sx,z:sz},1.25)){q.x=sx;q.z=sz}
    }
  }
}
function renderRivals(){
  const show=!!(active&&active.race&&rivals.length)
  for(const rv of rivals){
    rv.mesh.visible=show
    const hit=onRoad(rv.state),h=heightAt(hit)
    if(show){
      pose(rv.mesh,rv.state,h)
      if(hit?.e.key){
        const e=hit.e,t=hit.t
        const slope=(heightAt({e,t:t+.005})-heightAt({e,t:t-.005}))/(.01*e.length)
        rv.mesh.rotation.x=-Math.atan(slope)*Math.cos(rv.state.yaw-e.angle)
      }
    }
    rv.shade.visible=show&&!hit?.e.key
    rv.shade.position.set(rv.state.x,h+.085,rv.state.z)
    rv.shade.rotation.set(-Math.PI/2,rv.state.yaw,0,'YXZ')
  }
}
function commonGateProgress(lap,gate,pos,gates){
  // Compare every racer strictly against the shared race checkpoint sequence (detour sub-nodes are driving-only)
  const gateCount=Math.max(1,gates.length-1)
  const gIdx=clamp(gate,1,gateCount)
  const prev=gates[gIdx-1],curr=gates[gIdx]
  const segLen=Math.max(1,dist(prev,curr))
  const completed=(lap-1)*gateCount+(gIdx-1)
  const frac=clamp(1-dist(pos,curr)/segLen,-4,.9999)
  return completed+frac
}
function raceStandings(playerFinished=false){
  if(!active||!active.race)return []
  const gates=active.path
  const list=[{
    pilot:me(),name:me().name+' (YOU)',you:true,
    finished:!!playerFinished,finishTime:playerFinished?active.time:Infinity,
    progress:playerFinished?1e6:commonGateProgress(active.lap,active.index,p,gates)
  }]
  for(const rv of rivals){
    list.push({
      pilot:rv.pilot,name:rv.name,you:false,
      finished:!!rv.finished,finishTime:rv.finished?rv.finishTime:Infinity,
      progress:rv.finished?1e6:commonGateProgress(rv.lap,rv.gate,rv.state,gates)
    })
  }
  // Single source of truth: finishers strictly ahead of non-finishers (by finish time), then by shared-gate progress
  list.sort((a,b)=>{
    if(a.finished!==b.finished)return a.finished?-1:1
    if(a.finished)return a.finishTime-b.finishTime
    return b.progress-a.progress
  })
  return list
}
function raceStanding(playerFinished=false){
  const list=raceStandings(playerFinished)
  if(!list.length)return {rank:1,total:1,standings:[]}
  return {rank:list.findIndex(e=>e.you)+1,total:list.length,standings:list}
}
