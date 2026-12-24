// A* weighted in seconds. Missing edges stay out of the live graph.
function passable(e){
  return !e.key||!!save.built[e.key]&&visible(e)
}
function visible(e){
  return !night||save.lit[e.district]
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
  if(!hit)return travel(closest(p,nodes),to).path
  const options=[hit.e.a,hit.e.b].map(n=>{
    let route=travel(n,to)
    return {cost:route.seconds+dist(p,n)/spec().speed,path:route.path}
  })
  return options.sort((a,b)=>a.cost-b.cost)[0].path
}