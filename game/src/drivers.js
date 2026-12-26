// 12 drivers. Four starters, then one per ten stars. One roster for garage, event preview, race and podium.
const drivers=[]
function racer(name,tag,coat,car){
 drivers.push({name,tag,coat:'#'+coat,car,i:drivers.length,age:1})
}
racer('Mara','Shortcut Queen','f22524',0)
racer('Jett','Drift Poet','1ab6be',4)
racer('Zoe','Night Owl','a372ff',3)
racer('Ken','Ridge Runner','f59c23',2)
racer('Ada','City Fox','f5518d',6)
racer('Rio','Late Braker','328af4',7)
racer('Lou','Hill Climber','a7c62b',8)
racer('Sora','Cloud Chaser','5fdcf9',9)
racer('Axel','Trail Boss','ed6834',10)
racer('Imani','Tide Rider','239c76',11)
racer('Otis','Old Compass','956642',12)
racer('Bea','Apex Hunter','f7c747',15)
const me=()=>drivers[save.pilot||0]
function grid(job){
 const k=Number(job.id.slice(4))+1
 return Array.from({length:4},(_,i)=>drivers[(k+i*5)%12]).filter(d=>d!==me()).slice(0,3)
}
function paintPilot(mesh,d){
 const colors=new Map()
 mesh.traverse(m=>{
  if(!m.isMesh)return
  const mat=m.material
  if(!['Signal','Pearl','Tangerine'].includes(mat.name))return
  if(!colors.has(mat)){
   const clone=mat.clone()
   clone.color.set(mat.name==='Pearl'?d.coat:'#fff6d7')
   colors.set(mat,clone)
  }
  m.material=colors.get(mat)
 })
 return colors
}
function choosePilot(step){
 const k=Math.min(12,4+Math.floor(islandCount(save.stars)/10))
 save.pilot=(me().i+step+k)%k
 stripe();persist()
}

function stripe(){
 car.traverse(m=>{
  if(m.isMesh&&['Signal','Tangerine'].includes(m.material.name))
   m.material.color.set(me().i?me().coat:spec().trim).multiplyScalar(.7)
 })
}
