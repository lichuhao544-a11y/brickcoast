// 18 rival & playable drivers (4 starters + 1 per 10 island stars), unique portraits, tags, liveries & zero-duplicate race grids.
const drivers=[]
function racer(name,tag,coat,car,age=1){
 drivers.push({name,tag,coat:'#'+coat,car,i:drivers.length,age})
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
racer('Otis','Old Compass','956642',12,2)
racer('Bea','Apex Hunter','f7c747',15)
racer('Hana','Onsen Drifter','5ec2ff',6)
racer('Tariq','Dune Fox','f39c38',11)
racer('Milo','Volcano Line','e64c2e',13,0)
racer('Freya','Glacier Ace','8de0eb',10)
racer('Bram','Harbour King','58b847',1,2)
racer('Nora','Horizon Star','d86bff',14)
const me=()=>drivers[save.pilot||0]
const grid=job=>{const n=drivers.length,k=Number(job.id.slice(4))+1;return Array.from({length:4},(_,i)=>drivers[(k+i*5)%n]).filter(d=>d!==me()).slice(0,3)}
function paintPilot(mesh,d){
 const cols=new Map()
 mesh.traverse(m=>{if(!m.isMesh||!['Signal','Pearl','Tangerine'].includes(m.material.name))return;if(!cols.has(m.material)){const cl=m.material.clone();cl.color.set(m.material.name==='Pearl'?d.coat:'#fff6d7');cols.set(m.material,cl)};m.material=cols.get(m.material)})
 return cols
}
function choosePilot(step){const k=Math.min(drivers.length,4+Math.floor(islandCount(save.stars)/10));save.pilot=(me().i+step+k)%k;stripe();persist()}
const stripe=()=>car.traverse(m=>{if(m.isMesh&&['Signal','Tangerine'].includes(m.material.name))m.material.color.set(me().i?me().coat:spec().trim).multiplyScalar(.7)})
