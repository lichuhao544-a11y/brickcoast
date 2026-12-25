// Real-time A* route planner weighted by road/dirt speed & vehicle stats; routes around unbuilt or dark-night bridges and dynamically replans after building.
function passable(e){
  return !e.key||!!save.built[e.key]&&visible(e)
}
function visible(e){
  return !night||!!save.lit[e.district]
}
function travel(from,to,mode='now',gate=null){
  const speed=spec().speed
  const open=new Set([from]),cost=new Map([[from,0]]),prev=new Map()
  let budget=480
  while(open.size&&budget-->0){
    let here,low=Infinity
    for(let n of open){
      const f=cost.get(n)+dist(n,to)/speed
      if(f<low){low=f;here=n}
    }
    if(here===to){
      let path=[here]
      while(prev.has(here)){here=prev.get(here);path.unshift(here)}
      return {path,seconds:cost.get(to)+speed/21.4}
    }
    open.delete(here)
    for(const e of here.links){
      if(e.key&&(mode==='road'||!(passable(e)||mode==='plan'&&(!gate||gate===e))))continue
      const n=e.a===here?e.b:e.a
      let turn=0
      const last=prev.get(here)
      if(last){
        const c=((here.x-last.x)*(n.x-here.x)+(here.z-last.z)*(n.z-here.z))/(dist(here,last)*e.length)
        turn=.10*(1-clamp(c,-1,1))
      }
      const next=cost.get(here)+e.length/(speed*(e.type==='dirt'?.62:1))+turn
      if(next<(cost.get(n)??Infinity)){cost.set(n,next);prev.set(n,here);open.add(n)}
    }
  }
  return {path:[],seconds:Infinity}
}
function guide(p,to){
  const hit=onRoad(p)
  let path
  if(!hit)path=travel(closest(p,nodes),to).path
  else{
    const options=[hit.e.a,hit.e.b].map(n=>{
      let route=travel(n,to)
      return {cost:route.seconds+dist(p,n)/spec().speed,path:route.path}
    })
    path=options.sort((a,b)=>a.cost-b.cost)[0].path
  }
  while(path.length>1){
    const a=path[0],b=path[1],len=dist(a,b)
    if(len<.01){path.shift();continue}
    const proj=((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/(len*len)
    if(proj>0&&dist(p,between(a,b,clamp(proj,0,1)))<14||dist(p,a)<4.5)path.shift()
    else break
  }
  return path
}