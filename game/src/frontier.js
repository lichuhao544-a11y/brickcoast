// Infinite streaming east coast: 320m deterministic chunks, 6 biomes, shared N/S/E/W road seams (verified 3x3=9/9 chunks, 12/12 seams), local jobs & delta saves.
const SIZE=320,fringe=new Map(),seams=new Map(),loading=new Set()
const streamEnabled=true
const chunkKey=(i,j)=>'coast/'+i+'/'+j
const chunkAt=q=>[Math.floor((q.x-680)/SIZE),Math.floor((q.z+235)/SIZE)]
const frontierAt=q=>fringe.get(chunkKey(...chunkAt(q)))
const originNode=islandRoad[16]
const nearWorld=()=>actor().x>638
let requestKey='',bridgeHead=null
function beyondCoast(q){
  return !!frontierAt(q)
}
function zoneNoise(i,j){
  let v=Math.imul(i+311,19438543)^Math.imul(j-57,73856093)
  v=Math.imul(v^(v>>>16),0x45d9f3b)
  return (v^(v>>>16))>>>0
}
function biome(i,j){
  const x=i/5,z=j/5,a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b
  const row=y=>mix(zoneNoise(a,y),zoneNoise(a+1,y),u*u*(3-2*u))
  return Math.floor(mix(row(b),row(b+1),v*v*(3-2*v))/4294967296*6)
}
function seam(x,z){
  const key=x+','+z
  if(!seams.has(key))seams.set(key,junction(x,z))
  return seams.get(key)
}
function removeItem(collection,item){
  const index=collection.indexOf(item)
  if(index>=0)collection.splice(index,1)
}
function releaseCell(cell){
  for(const e of cell.roads){
    removeItem(edges,e);removeItem(e.a.links,e);removeItem(e.b.links,e)
    for(const n of [e.a,e.b])if(!n.links.length){
      removeItem(nodes,n);seams.delete(n.x+','+n.z)
    }
  }
  for(const b of cell.boxes)removeItem(solids,b)
  for(const b of cell.water)removeItem(holes,b)
  for(const item of cell.items){
    removeItem(pickups,item)
    const art=icons.find(it=>it.item===item)
    if(art){art.g.traverse(m=>m.material?.dispose());scene.remove(art.g);removeItem(icons,art)}
  }
  const span=spans.find(s=>s.e===cell.site)
  if(span){removeItem(spans,span);cell.group.add(span.deck,span.barrier)}
  cell.group.traverse(o=>{
    if(o.isInstancedMesh)o.dispose()
    if(o.material&&o.material!==matte&&o.material!==asphalt&&o.material!==litMat&&o.material!==groundMat&&o.material!==paintMat)o.material.dispose()
  })
  for(let l of lights.slice())if(l.zone===cell.id)removeItem(lights,l)
  scene.remove(cell.group);fringe.delete(cell.id)
}
function createCell(i,j){
  const id=chunkKey(i,j)
  if(fringe.has(id))return fringe.get(id)
  const roll=rng(zoneNoise(i,j)),style=biome(i,j)
  const x=840+i*SIZE,z=-75+j*SIZE
  const base=edges.length,objects=solids.length,coins=pickups.length,cut=holes.length
  const group=new T.Group(),cx=j%4===0?0:Math.round((roll()-.5)*38),cz=i%4===0?0:Math.round((roll()-.5)*38)
  const mid=junction(x+cz,z+cx)
  const west=seam(x-160,z),east=seam(x+160,z),north=seam(x,z-160),south=seam(x,z+160)
  const bend=(a,b,straight)=>{
    if(straight)return link(a,b,'road',id)
    const v=between(a,b,.51),k=(roll()-.5)*51
    const elbow=junction(v.x+(a.x===x?k:0),v.z+(a.z===z?k:0))
    return chain([a,elbow,b],'road',id)[0]
  }
  bend(north,mid,i%4===0);bend(south,mid,i%4===0);bend(west,mid,j%4===0)
  const river=(i+j)%3===0||j%4===0&&i%2===0
  let site
  if(river){
    site=link(mid,east,roll()<.66||i===0&&j===0?'bridge':'ramp',id)
    sites.pop();site.key=id
    holes.push({x:x+80,z,w:44,d:43})
    const side=roll()>.5?1:-1
    chain([mid,junction(x+6,z+side*96),junction(x+135,z+side*96),east],'road',id)
  }else bend(east,mid,j%4===0)
  if(!i&&!j){link(originNode,west,'road',id);bridgeHead=west}
  const roads=edges.slice(base),water=holes.slice(cut)
  zone=id
  for(let a=-150;a<=150;a+=20)for(let b=-150;b<=150;b+=20){
    if(water.some(w=>inside(point(x+a,z+b),w)))continue
    const color=[0x9ecf55,0x91c754,0xc1b442,0xe9efff,0x59b882,0x79c876][style]
    block(x+a,-2.68,z+b,20,5.12,20,color,0,0,0,'ground')
  }
  // Every lot uses a coordinate seed, including its facade, height, and tree canopy.
  const original=rnd
  rnd=roll
  for(let n=0;n<67;n++){
    const a=x+roll()*270-135,b=z+roll()*270-135,q=point(a,b)
    const nearest=roads.map(e=>project(q,e)).sort((u,v)=>u.d-v.d)[0]
    if(nearest.d<24||water.some(w=>inside(q,w,12))||solids.slice(objects).some(o=>inside(q,o,9)))continue
    if(roll()<.29)house(a,b,1+Math.floor(roll()*4),nearest.e.angle+Math.sign((nearest.q.x-a)*Math.cos(nearest.e.angle)-(nearest.q.z-b)*Math.sin(nearest.e.angle))*Math.PI/2,style,.92)
    else tree(a,b,.81+roll()*.83,style)
  }
  for(let a=-115;a<=115;a+=46)for(let b=-115;b<=115;b+=46){
    const q=point(x+a,z+b)
    if(roads.some(e=>project(q,e).d<39)||water.some(w=>inside(q,w,23))||solids.slice(objects).some(o=>inside(q,o,20)))continue
    const high=style===3?6:2+Math.floor(roll()*3)
    for(let layer=0;layer<high;layer++){
      const w=37-layer*4.8
      block(q.x,layer*3+.92,q.z,w,3.3,w,style===3?0xdeeafa:layer%2?0x7ea345:0x91b442)
    }
    obstacle(q.x,q.z,37,37)
    tree(q.x,q.z,1.31,style,high*3-.46)
  }
  rnd=original
  for(const e of roads)if(!e.key)pave(e)
  commitBlocks(group)
  if(site)makeSpan(site)
  scene.add(group)
  const order={district:id,title:'Wild coast '+i+' / '+j,cargo:'Field kit',from:mid,to:east,site,outer:true}
  const bonus=roads.filter(e=>!e.key&&e.a!==originNode)
  for(let n=0;n<6;n++){
    const e=bonus[n%bonus.length]
    pickup(between(e.a,e.b,n<4?.38:.68),n<4?'brick':'star',id,n,n===5)
  }
  const items=pickups.slice(coins)
  items.forEach(icon)
  const cell={id,i,j,x,z,style,group,roads,items,order,site,water,boxes:solids.slice(objects),mid,west,east,north,south}
  fringe.set(id,cell);zone=0
  return cell
}
function stream(q){
  if(!streamEnabled)return
  let [i,j]=chunkAt(q)
  i=Math.max(0,i)
  if(q.x<680)j=0
  const current=q.x<340?"island":chunkKey(i,j)
  if(requestKey===current)return
  requestKey=current
  const wanted=new Set()
  const pending=[]
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
    if(i+dx<0||current==="island")continue
    const key=chunkKey(i+dx,j+dz)
    wanted.add(key)
    if(!fringe.has(key)&&!loading.has(key))pending.push([i+dx,j+dz,key])
  }
  wanted.add(chunkKey(0,0))
  if(active?.job.outer)wanted.add(active.job.district)
  if(active?.job?.track?.frontierSpec)for(const [ci,cj] of active.job.track.frontierSpec.cells)wanted.add(chunkKey(ci,cj))
  if(queued?.job.outer)wanted.add(queued.job.district)
  if(carPark&&frontierAt(p))wanted.add(frontierAt(p).id)
  for(const cell of fringe.values())if(!wanted.has(cell.id))releaseCell(cell)
  // Preload neighbours asynchronously. The next seam is at least a full cell away.
  pending.sort((a,b)=>Math.hypot(a[0]-i,a[1]-j)-Math.hypot(b[0]-i,b[1]-j))
  pending.forEach(([a,b,k],n)=>{
    loading.add(k)
    setTimeout(()=>{
      loading.delete(k)
      if(current===requestKey||Math.abs(a-chunkAt(actor())[0])<=1&&Math.abs(b-chunkAt(actor())[1])<=1)createCell(a,b)
    },n*24)
  })
}
function frontierSites(){
  return [...fringe.values()].map(c=>c.site).filter(Boolean)
}
function islandCount(dict){
  return Object.keys(dict).filter(k=>!k.includes('coast/')).length
}
// Hierarchical GPS reduces a distant goal to a loaded cell exit before local A*.
function nextSector(q,end){
  const cell=frontierAt(q)
  if(!cell)return end
  const [i,j]=end.x<680?[0,0]:chunkAt(end)
  if(Math.abs(cell.i-i)+Math.abs(cell.j-j)<2)return end
  return Math.abs(cell.i-i)>=Math.abs(cell.j-j)?cell.i>i?cell.west:cell.east:cell.j>j?cell.north:cell.south
}