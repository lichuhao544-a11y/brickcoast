// Race-only AI brick rivals (3 opponents per race from 18 drivers; zero free-roam NPC traffic), legal road/detour routing, ground guard & unified common-gate standings.
const rivals=[]
function clearRivals(){for(const rv of rivals){scene.remove(rv.mesh,rv.shade);rv.shade.material.dispose();for(const m of rv.paints.values())m.dispose()};rivals.length=0}
function segmentRoad(a,b,mode){const r=travel(a,b,mode);if(r.path?.length>1)return r.path;const f=travel(a,b,'road');return f.path?.length>1?f.path:[a,b]}
function spawnRivals(job,fullPath){
 clearRivals();const cnt=job.rivals||3,mode=job.shortcut?'road':'now',segs=[]
 for(let k=1;k<fullPath.length;k++)segs.push(segmentRoad(fullPath[k-1],fullPath[k],mode))
 const f0=segs[0]||fullPath,p0=f0[0],p1=f0[1]||fullPath[1]||p0,sy=Math.atan2(p0.x-p1.x,p0.z-p1.z),rx=Math.cos(sy),rz=-Math.sin(sy),fx=-Math.sin(sy),fz=-Math.cos(sy),chosen=grid(job)
 for(let i=0;i<cnt;i++){
  const pilot=chosen[i],mesh=chassis(collection[pilot.car].clone());scene.add(mesh)
  const shade=shadowStamp(4.7,7.5),row=i+1,side=i%2? -1:1
  let sx=p0.x+rx*side*2.1+fx*(row*3.4+.8),sz=p0.z+rz*side*2.1+fz*(row*3.4+.8)
  if(!ground({x:sx,z:sz},1.25)){sx=p0.x+rx*side*.9+fx*row*2.2;sz=p0.z+rz*side*.9+fz*row*2.2}
  rivals.push({pilot,paints:paintPilot(mesh,pilot),name:pilot.name,mesh,shade,state:driver(sx,sz,sy),path:segs.flatMap((s,idx)=>idx?s.slice(1):s),segments:segs,gate:1,subIdx:1,lap:1,laps:job.laps||1,speedCap:(spec().speed||28)*[.75,.83,.9][i%3],laneOffset:side*1.5,finished:false,finishTime:0})
 }
}
function updateRivals(dt){
 if(!active?.race||!rivals.length)return
 const gates=active.path
 for(const rv of rivals){
  const q=rv.state
  if(rv.finished){q.speed=approach(q.speed,0,dt*10);const nx=q.x-Math.sin(q.yaw)*q.speed*dt,nz=q.z-Math.cos(q.yaw)*q.speed*dt;if(ground({x:nx,z:nz},1.25)){q.x=nx;q.z=nz}else q.speed=0;continue}
  const seg=rv.segments[rv.gate-1]||[gates[rv.gate-1],gates[rv.gate]],isF=rv.subIdx>=seg.length-1,tg=seg[Math.min(rv.subIdx,seg.length-1)]
  if(dist(q,tg)<(isF?11.5:7.5)){
   if(!isF)rv.subIdx++
   else if(++rv.gate>=gates.length){if(rv.lap<rv.laps){rv.lap++;rv.gate=1;rv.subIdx=1}else{rv.finished=true;rv.finishTime=active.time;continue}}
   else rv.subIdx=1
  }
  const cs=rv.segments[rv.gate-1]||seg,nxt=cs[Math.min(rv.subIdx,cs.length-1)],pr=cs[Math.max(0,rv.subIdx-1)]||q
  const sa=Math.atan2(pr.x-nxt.x,pr.z-nxt.z),ln=dist(q,nxt)<18?0:rv.laneOffset
  const des=Math.atan2(q.x-(nxt.x+Math.cos(sa)*ln),q.z-(nxt.z-Math.sin(sa)*ln)),df=Math.atan2(Math.sin(des-q.yaw),Math.cos(des-q.yaw))
  q.steer=clamp(df*2.1,-1,1);q.speed=approach(q.speed,rv.speedCap*(1-Math.min(.42,Math.abs(df)*.62)),dt*11.5)
  q.yaw+=clamp(df,-dt*3.8,dt*3.8);q.bearing=q.yaw;q.spin-=q.speed*dt/.437
  const ox=q.x,oz=q.z;q.x-=Math.sin(q.yaw)*q.speed*dt;q.z-=Math.cos(q.yaw)*q.speed*dt
  if(!ground(q,1.25)){
   q.x=ox;q.z=oz
   const cy=Math.atan2(q.x-nxt.x,q.z-nxt.z),cd=Math.atan2(Math.sin(cy-q.yaw),Math.cos(cy-q.yaw))
   q.yaw+=clamp(cd,-dt*6,dt*6);q.bearing=q.yaw;q.speed=Math.min(q.speed,8)
   const sx=q.x-Math.sin(q.yaw)*q.speed*dt,sz=q.z-Math.cos(q.yaw)*q.speed*dt
   if(ground({x:sx,z:sz},1.1)){q.x=sx;q.z=sz}
   else{const px=mix(q.x,nxt.x,Math.min(1,dt*4.5)),pz=mix(q.z,nxt.z,Math.min(1,dt*4.5));if(ground({x:px,z:pz},1)){q.x=px;q.z=pz}}
  }
  const dp=dist(q,p);if(dp<3.4&&dp>.05){const ps=(3.4-dp)*.45,sx=q.x+(q.x-p.x)/dp*ps,sz=q.z+(q.z-p.z)/dp*ps;if(ground({x:sx,z:sz},1.25)){q.x=sx;q.z=sz}}
 }
}
function renderRivals(){
 const show=!!(active?.race&&rivals.length)
 for(const rv of rivals){
  rv.mesh.visible=show;const hit=onRoad(rv.state),h=heightAt(hit)
  if(show){pose(rv.mesh,rv.state,h);if(hit?.e.key){const {e,t}=hit,sl=(heightAt({e,t:t+.005})-heightAt({e,t:t-.005}))/(.01*e.length);rv.mesh.rotation.x=-Math.atan(sl)*Math.cos(rv.state.yaw-e.angle)}}
  rv.shade.visible=show&&!hit?.e.key;rv.shade.position.set(rv.state.x,h+.085,rv.state.z);rv.shade.rotation.set(-Math.PI/2,rv.state.yaw,0,'YXZ')
 }
}
const commonGateProgress=(lap,gate,pos,gates)=>{const gc=Math.max(1,gates.length-1),gi=clamp(gate,1,gc);return(lap-1)*gc+(gi-1)+clamp(1-dist(pos,gates[gi])/Math.max(1,dist(gates[gi-1],gates[gi])),-4,.9999)}
function raceStandings(pf=false){
 if(!active?.race)return[]
 const g=active.path,list=[{pilot:me(),name:me().name+' (YOU)',you:true,finished:!!pf,finishTime:pf?active.time:Infinity,progress:pf?1e6:commonGateProgress(active.lap,active.index,p,g)}]
 for(const rv of rivals)list.push({pilot:rv.pilot,name:rv.name,you:false,finished:!!rv.finished,finishTime:rv.finished?rv.finishTime:Infinity,progress:rv.finished?1e6:commonGateProgress(rv.lap,rv.gate,rv.state,g)})
 return list.sort((a,b)=>a.finished!==b.finished?(a.finished?-1:1):a.finished?a.finishTime-b.finishTime:b.progress-a.progress)
}
function raceStanding(pf=false){const l=raceStandings(pf);return l.length?{rank:l.findIndex(e=>e.you)+1,total:l.length,standings:l}:{rank:1,total:1,standings:[]}}