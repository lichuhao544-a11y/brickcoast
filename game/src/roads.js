// Shared road geometry for navigation, ground contact, HUD and painted tarmac.
const nodes=[],edges=[],sites=[],solids=[],holes=[],pickups=[],landmarks=[],districts=[],jobs=[],races=[]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const point=(x,z)=>({x,z})
const mix=(a,b,t)=>a+(b-a)*t
const between=(a,b,t)=>point(mix(a.x,b.x,t),mix(a.z,b.z,t))
function junction(x,z){
  let n={x,z,links:[],id:nodes.length}
  nodes.push(n)
  return n
}
function link(a,b,type='road',district=0){
  const length=dist(a,b)
  const e={a,b,type,district,length,angle:Math.atan2(b.x-a.x,b.z-a.z),width:type==='dirt'?13:18}
  a.links.push(e);b.links.push(e);edges.push(e)
  if(type==='bridge'||type==='ramp'){
    e.key='site'+sites.length
    e.cost=type==='bridge'?40:20
    sites.push(e)
  }
  return e
}
function chain(path,type='road',district=0){
  return path.slice(1).map((b,i)=>link(path[i],b,type,district))
}
function project(p,e){
  const {a,b,length}=e
  const t=clamp(((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/(length*length),0,1)
  const q=between(a,b,t)
  return {d:dist(p,q),q,t,e}
}
function closest(p,list){
  let best=null,score=Infinity
  for(const item of list){
    const d=(item.x-p.x)**2+(item.z-p.z)**2
    if(d<score){score=d;best=item}
  }
  return best
}
function obstacle(x,z,w,d){
  const box={x,z,w:w/2,d:d/2}
  solids.push(box)
  return box
}
function inside(p,b,r=0){
  return Math.abs(p.x-b.x)<b.w+r&&Math.abs(p.z-b.z)<b.d+r
}
function onRoad(p){
  let best=null
  for(const e of edges){
    if(e.key&&!passable(e))continue
    if(Math.abs(e.a.x-p.x)>e.length+14||Math.abs(e.a.z-p.z)>e.length+14)continue
    const hit=project(p,e)
    if(hit.d<e.width/2+1&&(!best||hit.d<best.d))best=hit
  }
  return best
}
function ground(p,r,hit=onRoad(p)){
  if(!hit&&(!land(p)||holes.some(b=>inside(p,b,r))))return false
  if(hit?.e.key&&hit.d>hit.e.width/2-r&&hit.t>.035&&hit.t<.965)return false
  return !solids.some(b=>inside(p,b,r))
}
function heightAt(hit){
  if(!hit?.e.key)return 0
  return Math.sin(hit.t*Math.PI)*(hit.e.type==='ramp'?6:2.4)
}
function land(p){
  return Math.max(Math.abs(p.x),Math.abs(p.z))<625&&Math.abs(p.x)+Math.abs(p.z)<1080
}