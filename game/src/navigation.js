// Real-time A* route planner weighted by road/dirt speed & vehicle stats; routes around unbuilt or dark-night bridges and dynamically replans after building.
const passable=e=>!e.key||!!save.built[e.key]&&visible(e),visible=e=>!night||!!save.lit[e.district]
function travel(from,to,mode='now',gate=null){
 const spd=spec().speed,open=new Set([from]),cost=new Map([[from,0]]),prev=new Map();let bud=480
 while(open.size&&bud-->0){
  let here,low=Infinity
  for(const n of open){const f=cost.get(n)+dist(n,to)/spd;if(f<low){low=f;here=n}}
  if(here===to){const path=[here];while(prev.has(here)){here=prev.get(here);path.unshift(here)};return{path,seconds:cost.get(to)+spd/21.4}}
  open.delete(here)
  for(const e of here.links){
   if(e.key&&(mode==='road'||!(passable(e)||mode==='plan'&&(!gate||gate===e))))continue
   const n=e.a===here?e.b:e.a,ls=prev.get(here)
   const tn=ls?.1*(1-clamp(((here.x-ls.x)*(n.x-here.x)+(here.z-ls.z)*(n.z-here.z))/(dist(here,ls)*e.length),-1,1)):0
   const nx=cost.get(here)+e.length/(spd*(e.type==='dirt'?.62:1))+tn
   if(nx<(cost.get(n)??Infinity)){cost.set(n,nx);prev.set(n,here);open.add(n)}
  }
 }
 return{path:[],seconds:Infinity}
}
function guide(p,to){
 const hit=onRoad(p)
 const path=hit?[hit.e.a,hit.e.b].map(n=>{const r=travel(n,to);return{cost:r.seconds+dist(p,n)/spec().speed,path:r.path}}).sort((a,b)=>a.cost-b.cost)[0].path:travel(closest(p,nodes),to).path
 while(path.length>1){
  const a=path[0],b=path[1],len=dist(a,b);if(len<.01){path.shift();continue}
  const pr=((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/(len*len)
  if(pr>0&&dist(p,between(a,b,clamp(pr,0,1)))<14||dist(p,a)<4.5)path.shift();else break
 }
 return path
}