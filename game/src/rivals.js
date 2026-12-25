// Race-only AI brick rivals (3 opponents per race; zero free-roam NPC traffic), path following, live 1st-4th ranking & grounded contact shadows.
const rivals=[]
const rivalPalette=[4,3,8,5,9,11,6,13]
function clearRivals(){
  for(const rv of rivals){
    scene.remove(rv.mesh,rv.shade)
  }
  rivals.length=0
}
function buildRivalRoute(job,fullPath,isDetour){
  if(!isDetour||!job.site)return fullPath
  // Detouring rival avoids the shortcut site so a player who built the bridge gains a real race-winning advantage
  const out=[fullPath[0]]
  for(let i=1;i<fullPath.length;i++){
    const a=fullPath[i-1],b=fullPath[i]
    const usesSite=(a===job.site.a&&b===job.site.b)||(a===job.site.b&&b===job.site.a)
    if(usesSite){
      const detour=travel(a,b,'road').path
      if(detour.length>1)out.push(...detour.slice(1))
      else out.push(b)
    }else out.push(b)
  }
  return out
}
function spawnRivals(job,fullPath){
  clearRivals()
  const countR=job.rivals||3
  const p0=fullPath[0],p1=fullPath[1]||p0
  const startYaw=Math.atan2(p0.x-p1.x,p0.z-p1.z)
  const rightX=Math.cos(startYaw),rightZ=-Math.sin(startYaw)
  const fwdX=-Math.sin(startYaw),fwdZ=-Math.cos(startYaw)
  const chosen=rivalPalette.filter(idx=>idx!==save.vehicle&&idx<collection.length)
  for(let i=0;i<countR;i++){
    const carIdx=chosen[i%chosen.length]
    const mesh=chassis(collection[carIdx].clone())
    scene.add(mesh)
    const shade=shadowStamp(4.7,7.5)
    const row=i+1,side=i%2===0?1:-1
    const sx=p0.x+rightX*side*2.1+fwdX*(row*3.4+.8)
    const sz=p0.z+rightZ*side*2.1+fwdZ*(row*3.4+.8)
    const state=driver(sx,sz,startYaw)
    // For bridge shortcut races, rivals take the road detour; otherwise tiered competitive pace
    const detour=!!job.shortcut
    const rPath=buildRivalRoute(job,fullPath,detour)
    const pace=(spec().speed||28)*[.75,.83,.90][i%3]
    rivals.push({
      name:fleet[carIdx].name,mesh,shade,state,path:rPath,
      index:1,lap:1,laps:job.laps||1,speedCap:pace,laneOffset:side*1.8,finished:false,finishTime:0
    })
  }
}
function updateRivals(dt){
  if(!active||!active.race||!rivals.length)return
  for(const rv of rivals){
    const q=rv.state
    if(rv.finished){
      q.speed=approach(q.speed,0,dt*10)
      q.x-=Math.sin(q.yaw)*q.speed*dt;q.z-=Math.cos(q.yaw)*q.speed*dt
      continue
    }
    const target=rv.path[rv.index]||rv.path.at(-1)
    const d=dist(q,target)
    if(d<12){
      if(++rv.index>=rv.path.length){
        if(rv.lap<rv.laps){rv.lap++;rv.index=1}
        else{rv.finished=true;rv.finishTime=active.time;continue}
      }
    }
    const nxt=rv.path[rv.index]||target
    const prev=rv.path[Math.max(0,rv.index-1)]||q
    const segAngle=Math.atan2(prev.x-nxt.x,prev.z-nxt.z)
    const aimX=nxt.x+Math.cos(segAngle)*rv.laneOffset
    const aimZ=nxt.z-Math.sin(segAngle)*rv.laneOffset
    const desired=Math.atan2(q.x-aimX,q.z-aimZ)
    const diff=Math.atan2(Math.sin(desired-q.yaw),Math.cos(desired-q.yaw))
    q.steer=clamp(diff*2.1,-1,1)
    const cornerSlow=1-Math.min(.34,Math.abs(diff)*.55)
    const goalSpeed=rv.speedCap*cornerSlow
    q.speed=approach(q.speed,goalSpeed,dt*11.5)
    q.yaw+=clamp(diff,-dt*3.2,dt*3.2)
    q.bearing=q.yaw
    q.spin-=q.speed*dt/.437
    q.x-=Math.sin(q.yaw)*q.speed*dt
    q.z-=Math.cos(q.yaw)*q.speed*dt
    // Gentle side separation from player car so cars never ghost inside each other
    const dp=dist(q,p)
    if(dp<3.4&&dp>.05){
      const push=(3.4-dp)*.45
      q.x+=(q.x-p.x)/dp*push;q.z+=(q.z-p.z)/dp*push
    }
  }
}
function renderRivals(){
  const show=!!(active&&active.race&&rivals.length)||shot==='race'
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
function raceStanding(){
  if(!active||!active.race)return {rank:1,total:1}
  const pScore=(active.lap-1)*100000+active.index*1000-dist(p,active.to)
  let rank=1
  for(const rv of rivals){
    const rScore=rv.finished?9999999-rv.finishTime:(rv.lap-1)*100000+rv.index*1000-dist(rv.state,rv.path[rv.index]||rv.path.at(-1))
    if(rScore>pScore)rank++
  }
  return {rank,total:rivals.length+1}
}