// Shared road graph, elevation curves & collision probes uniting 8 districts (6 core + Onsen Ridge + Dune Oasis), 16 build sites & infinite east-coast seams.
const nodes=[],edges=[],sites=[],solids=[],holes=[],pickups=[],landmarks=[],districts=[],jobs=[],races=[]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),point=(x,z)=>({x,z}),mix=(a,b,t)=>a+(b-a)*t,between=(a,b,t)=>point(mix(a.x,b.x,t),mix(a.z,b.z,t))
function junction(x,z){const n={x,z,links:[],id:nodes.length};nodes.push(n);return n}
function link(a,b,type='road',district=0){
 const length=dist(a,b),e={a,b,type,district,length,angle:Math.atan2(b.x-a.x,b.z-a.z),width:type==='dirt'?13:18}
 a.links.push(e);b.links.push(e);edges.push(e)
 if(type==='bridge'||type==='ramp'){e.key='site'+sites.length;e.cost=type==='bridge'?40:20;sites.push(e)}
 return e
}
const chain=(path,type='road',district=0)=>path.slice(1).map((b,i)=>link(path[i],b,type,district))
function project(p,e){const {a,b,length}=e,t=clamp(((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/(length*length),0,1),q=between(a,b,t);return{d:dist(p,q),q,t,e}}
function closest(p,list){let best=null,sc=Infinity;for(const it of list){const d=(it.x-p.x)**2+(it.z-p.z)**2;if(d<sc){sc=d;best=it}}return best}
function obstacle(x,z,w,d){const b={x,z,w:w/2,d:d/2};solids.push(b);return b}
const inside=(p,b,r=0)=>Math.abs(p.x-b.x)<b.w+r&&Math.abs(p.z-b.z)<b.d+r
function onRoad(p){
 let best=null
 for(const e of edges){
  if(e.key&&!passable(e)||Math.abs(e.a.x-p.x)>e.length+14||Math.abs(e.a.z-p.z)>e.length+14)continue
  const hit=project(p,e);if(hit.d<e.width/2+1&&(!best||hit.d<best.d))best=hit
 }
 return best
}
function ground(p,r,hit=onRoad(p)){
 if(!hit&&(!land(p)||holes.some(b=>inside(p,b,r))))return false
 if(hit?.e.key&&hit.d>hit.e.width/2-r&&hit.t>.035&&hit.t<.965)return false
 return !solids.some(b=>inside(p,b,r))
}
function bodyClears(q){
 const fr=q.speed>=0?1:-1,tip=point(q.x-fr*1.28*Math.sin(q.yaw),q.z-fr*1.28*Math.cos(q.yaw))
 if(!ground(tip,1.22,onRoad(tip)))return false
 for(const {e} of spans){
  if(passable(e)||!visible(e)||Math.min(Math.abs(q.x-e.a.x)+Math.abs(q.z-e.a.z),Math.abs(q.x-e.b.x)+Math.abs(q.z-e.b.z))>31)continue
  const g=project(tip,e);if(g.d<9.39&&Math.abs(Math.min(g.t,1-g.t)-.045)*e.length<1.38)return false
 }
 return true
}
const heightAt=hit=>hit?.e.key?Math.sin(hit.t*Math.PI)*(hit.e.type==='ramp'?6:2.4):0
const outIsles=[{x:-470,z:-840,w:182,d:154,theme:6},{x:-840,z:-60,w:174,d:184,theme:7}]
const land=p=>(typeof beyondCoast==='function'&&beyondCoast(p))||outIsles.some(o=>inside(p,o))||Math.max(Math.abs(p.x),Math.abs(p.z))<625&&Math.abs(p.x)+Math.abs(p.z)<1080