// Infinite streaming east coast: 320m deterministic chunks across 6 distinct biomes (coast, pine forest, sakura hills, snowfield, desert dunes, volcanic basalt), shared N/S/E/W road seams & delta saves.
const SIZE=320,fringe=new Map(),seams=new Map(),loading=new Set(),streamEnabled=true,originNode=islandRoad[16]
const chunkKey=(i,j)=>'coast/'+i+'/'+j,chunkAt=q=>[Math.floor((q.x-680)/SIZE),Math.floor((q.z+235)/SIZE)]
const frontierAt=q=>fringe.get(chunkKey(...chunkAt(q))),nearWorld=()=>actor().x>638,beyondCoast=q=>!!frontierAt(q)
let requestKey='',bridgeHead=null
function zoneNoise(i,j){let v=Math.imul(i+311,19438543)^Math.imul(j-57,73856093);v=Math.imul(v^(v>>>16),0x45d9f3b);return(v^(v>>>16))>>>0}
function biome(i,j){return((i*2+j*3+(zoneNoise(i,j)&1))%6+6)%6}
function seam(x,z){const k=x+','+z;if(!seams.has(k))seams.set(k,junction(x,z));return seams.get(k)}
function removeItem(a,x){const i=a.indexOf(x);if(i>=0)a.splice(i,1)}
function releaseCell(cell){
 for(const e of cell.roads){removeItem(edges,e);removeItem(e.a.links,e);removeItem(e.b.links,e);for(const n of [e.a,e.b])if(!n.links.length){removeItem(nodes,n);seams.delete(n.x+','+n.z)}}
 cell.boxes.forEach(b=>removeItem(solids,b));cell.water.forEach(b=>removeItem(holes,b))
 for(const item of cell.items){removeItem(pickups,item);const a=icons.find(it=>it.item===item);if(a){a.g.traverse(m=>m.material?.dispose());scene.remove(a.g);removeItem(icons,a)}}
 const sp=spans.find(s=>s.e===cell.site);if(sp){removeItem(spans,sp);cell.group.add(sp.deck,sp.barrier)}
 cell.group.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.material&&![matte,asphalt,litMat,groundMat,paintMat].includes(o.material))o.material.dispose()})
 for(const l of lights.slice())if(l.zone===cell.id)removeItem(lights,l)
 scene.remove(cell.group);fringe.delete(cell.id)
}
function createCell(i,j){
 const id=chunkKey(i,j);if(fringe.has(id))return fringe.get(id)
 const roll=rng(zoneNoise(i,j)),style=biome(i,j),x=840+i*SIZE,z=-75+j*SIZE
 const base=edges.length,objs=solids.length,coins=pickups.length,cut=holes.length,group=new T.Group()
 const mid=junction(x+(i%4?Math.round((roll()-.5)*38):0),z+(j%4?Math.round((roll()-.5)*38):0))
 const west=seam(x-160,z),east=seam(x+160,z),north=seam(x,z-160),south=seam(x,z+160)
 const bend=(a,b,st)=>{if(st)return link(a,b,'road',id);const v=between(a,b,.51),k=(roll()-.5)*51;return chain([a,junction(v.x+(a.x===x?k:0),v.z+(a.z===z?k:0)),b],'road',id)[0]}
 bend(north,mid,i%4===0);bend(south,mid,i%4===0);bend(west,mid,j%4===0)
 const river=(i+j)%3===0||j%4===0&&i%2===0;let site
 if(river){
  site=link(mid,east,roll()<.66||!i&&!j?'bridge':'ramp',id);sites.pop();site.key=id;holes.push({x:x+80,z,w:44,d:43})
  const sd=roll()>.5?1:-1;chain([mid,junction(x+6,z+sd*96),junction(x+135,z+sd*96),east],'road',id)
 }else bend(east,mid,j%4===0)
 if(!i&&!j){link(originNode,west,'road',id);bridgeHead=west}
 const roads=edges.slice(base),water=holes.slice(cut);zone=id
 const col=[0x9ecf55,0x6ea858,0xc3d988,0xe9f3ff,0xf5ce85,0x494d5c][style]
 for(let a=-150;a<=150;a+=20)for(let b=-150;b<=150;b+=20){
  if(water.some(w=>inside(point(x+a,z+b),w)))continue
  const lv=style===5&&(a+b)%80===0&&Math.abs(a)<90&&Math.abs(b)<90
  block(x+a,-2.68,z+b,20,5.12,20,lv?0xff5e22:col,0,0,0,lv?'light':'ground')
 }
 const orig=rnd;rnd=roll
 for(let n=0;n<67;n++){
  const a=x+roll()*270-135,b=z+roll()*270-135,q=point(a,b),nr=roads.map(e=>project(q,e)).sort((u,v)=>u.d-v.d)[0]
  if(nr.d<24||water.some(w=>inside(q,w,12))||solids.slice(objs).some(o=>inside(q,o,9)))continue
  if(roll()<.29)house(a,b,1+Math.floor(roll()*4),nr.e.angle+Math.sign((nr.q.x-a)*Math.cos(nr.e.angle)-(nr.q.z-b)*Math.sin(nr.e.angle))*Math.PI/2,style,.92)
  else tree(a,b,.81+roll()*.83,style)
 }
 for(let a=-115;a<=115;a+=46)for(let b=-115;b<=115;b+=46){
  const q=point(x+a,z+b)
  if(roads.some(e=>project(q,e).d<39)||water.some(w=>inside(q,w,23))||solids.slice(objs).some(o=>inside(q,o,20)))continue
  const hi=style===3?6:2+Math.floor(roll()*3)
  for(let l=0;l<hi;l++){
   const c=style===3?0xdeeafa:style===4?0xd99654:style===5?(l===hi-1?0xff5c24:0x363946):style===2?0x95b874:l%2?0x7ea345:0x91b442
   block(q.x,l*3+.92,q.z,37-l*4.8,3.3,37-l*4.8,c,0,0,0,style===5&&l===hi-1?'light':'plain')
  }
  obstacle(q.x,q.z,37,37);tree(q.x,q.z,1.31,style,hi*3-.46)
 }
 rnd=orig;for(const e of roads)if(!e.key)pave(e)
 commitBlocks(group);if(site)makeSpan(site);scene.add(group)
 const order={district:id,title:'Wild coast '+i+' / '+j,cargo:'Field kit',from:mid,to:east,site,outer:true},bonus=roads.filter(e=>!e.key&&e.a!==originNode)
 for(let n=0;n<6;n++){const e=bonus[n%bonus.length];pickup(between(e.a,e.b,n<4?.38:.68),n<4?'brick':'star',id,n,n===5)}
 const items=pickups.slice(coins);items.forEach(icon)
 const cell={id,i,j,x,z,style,group,roads,items,order,site,water,boxes:solids.slice(objs),mid,west,east,north,south}
 fringe.set(id,cell);zone=0;return cell
}
function stream(q){
 if(!streamEnabled)return
 let [i,j]=chunkAt(q);i=Math.max(0,i);if(q.x<680)j=0
 const cur=q.x<340?'island':chunkKey(i,j);if(requestKey===cur)return;requestKey=cur
 const want=new Set([chunkKey(0,0)]),pend=[]
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(i+dx>=0&&cur!=='island'){const k=chunkKey(i+dx,j+dz);want.add(k);if(!fringe.has(k)&&!loading.has(k))pend.push([i+dx,j+dz,k])}
 if(active?.job.outer)want.add(active.job.district)
 if(active?.job?.track?.frontierSpec)for(const [ci,cj] of active.job.track.frontierSpec.cells)want.add(chunkKey(ci,cj))
 if(queued?.job.outer)want.add(queued.job.district)
 if(carPark&&frontierAt(p))want.add(frontierAt(p).id)
 for(const c of fringe.values())if(!want.has(c.id))releaseCell(c)
 pend.sort((a,b)=>Math.hypot(a[0]-i,a[1]-j)-Math.hypot(b[0]-i,b[1]-j))
 pend.forEach(([a,b,k],n)=>{loading.add(k);setTimeout(()=>{loading.delete(k);if(cur===requestKey||Math.abs(a-chunkAt(actor())[0])<=1&&Math.abs(b-chunkAt(actor())[1])<=1)createCell(a,b)},n*24)})
}
const frontierSites=()=>[...fringe.values()].map(c=>c.site).filter(Boolean)
const islandCount=d=>Object.keys(d).filter(k=>!k.includes('coast/')).length
function nextSector(q,end){
 const cell=frontierAt(q);if(!cell)return end
 const [i,j]=end.x<680?[0,0]:chunkAt(end);if(Math.abs(cell.i-i)+Math.abs(cell.j-j)<2)return end
 return Math.abs(cell.i-i)>=Math.abs(cell.j-j)?cell.i>i?cell.west:cell.east:cell.j>j?cell.north:cell.south
}