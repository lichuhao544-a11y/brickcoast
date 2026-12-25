// 4.03 km 22-gate Coastline GP perimeter ring, arterial roads, 8 Sakura Harbour landmarks (48 island total) and district-zoned verge art.
const islandRoad=[
 depot,junction(-218,575),junction(-377,544),junction(-513,460),
 junction(-579,312),junction(-581,94),junction(-588,-75),junction(-574,-307),
 junction(-480,-485),junction(-314,-563),junction(-140,-584),junction(0,-575),
 junction(219,-584),junction(389,-541),junction(531,-413),junction(578,-223),
 junction(581,-75),junction(579,108),junction(570,306),junction(507,463),
 junction(372,541),junction(206,575)
]
chain([...islandRoad,depot])
const west=junction(-218,-75),east=junction(206,-75),eastQuay=junction(206,440),eastPier=junction(206,215)
chain([islandRoad[1],docks]);chain([market,west,hall,east,islandRoad[16]])
chain([west,islandRoad[6]])
chain([quay,eastQuay,islandRoad[21]])
chain([northPier,eastPier,east])
chain([eastQuay,eastPier])
chain([hall,islandRoad[11]])
races.push({title:'Coastline GP',path:[...islandRoad,depot],district:0,type:'Grand tour'})
landmarks.push(
  {name:'Port Clock',x:-47,z:189,district:0},
  {name:'Sunwheel',x:83,z:184,district:0},
  {name:'Point Lantern',x:148,z:193,district:0},
  {name:'Windrise',x:-133,z:155,district:0},
  {name:'Petal Quay',x:0,z:440,district:0},
  {name:'Sakura Post',x:-30,z:557,district:0},
  {name:'Cloud Regatta',x:36,z:131,district:0},
  {name:'Twin Sails',x:44,z:298,district:0}
)
function populateVerge(){
  for(let e of edges){
    if(e.key||e.type==='dirt'||e===coast[0])continue
    const n=Math.floor(e.length/34)
    for(let i=1;i<n;i++){
      const q=between(e.a,e.b,i/n)
      for(let s of [-1,1]){
        const offset=(17+rnd()*10)*s
        let x=q.x+offset*Math.cos(e.angle),z=q.z-offset*Math.sin(e.angle)
        if(x>-249&&x<185&&z>5&&z<571)continue
        if(!land({x,z})||holes.some(b=>inside({x,z},b,6))||edges.some(a=>project({x,z},a).d<15))continue
        const theme=z< -303?3:x< -205?2:x>225?4:1
        zone=districts.indexOf(closestDistrict({x,z}))
        if(rnd()<.17&&edges.every(a=>project({x,z},a).d>21)&&solids.every(b=>!inside({x,z},b,10)))house(x,z,1+Math.floor(rnd()*3),e.angle-s*Math.PI/2,theme)
        else tree(x,z,.93+rnd()*.88,theme)
      }
    }
  }
  zone=0
}