// Fixed-step 120Hz vehicle dynamics (Sprint baseline accel=1, drift=1 unchanged). Local nose is -Z, positive yaw turns left.
const held=new Set(), clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const approach=(x,y,k)=>x+clamp(y-x,-k,k)
const axis=(a,b)=>Number(held.has(a)||held.has(b))
function driver(x=0,z=0,yaw=0){
  return {x,z,yaw,bearing:yaw,speed:0,steer:0,spin:0,charge:0,boost:0,drifting:false}
}
function drive(p,dt,road=true,limit=28,grip=1,dirt=.59,accel=1,drift=1){
  const gas=axis('KeyW','ArrowUp'), brake=axis('KeyS','ArrowDown')
  const turn=axis('KeyA','ArrowLeft')-axis('KeyD','ArrowRight')
  p.steer=approach(p.steer,turn,dt*(turn?5:7))
  const slide=held.has('Space')&&p.speed>9&&turn!==0
  if(slide) p.charge=Math.min(1.6,p.charge+dt*drift)
  else if(p.drifting){
    if(p.charge>.34) p.boost=p.charge*.9+.48
    p.charge=0
  }
  p.drifting=slide
  p.boost=Math.max(0,p.boost-dt)
  let cap=limit*(road?1:dirt)*(p.boost?1.38:1)
  let goal=brake?-9:gas||p.boost?cap:0
  let rate=goal*p.speed<0?24:p.boost?22:!goal?4.8:Math.abs(p.speed)>Math.abs(goal)?12:10.7*accel
  p.speed=approach(p.speed,goal,dt*rate)
  if(slide||held.has('Space')) p.speed=approach(p.speed,0,dt*(slide?6:21))
  p.yaw+=p.steer*dt*clamp(p.speed*.22,-1,1)*(slide?2.08*(.85+.15*drift):1.74-.016*Math.abs(p.speed))*grip
  p.bearing+=(p.yaw-p.bearing)*(1-Math.exp(-dt*(slide?3.65:12)*grip))
  p.spin-=p.speed*dt/.437
  p.x-=Math.sin(p.bearing)*p.speed*dt
  p.z-=Math.cos(p.bearing)*p.speed*dt
}
addEventListener('keydown',e=>held.add(e.code))
addEventListener('keyup',e=>held.delete(e.code))
addEventListener('blur',()=>held.clear())
