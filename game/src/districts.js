// 5 outer island districts (6 total: Sakura Harbour, Old Town, Ember Valley, Snowpeak, Beacon Bay, Wheel Park), 12 build sites, 120 island stars & brick packs.
const towns=[null]
function district(id,name,color,x,z,width,depth,access,exit,bend,trail){
  const a=junction(x,z),b=junction(x+width,z)
  const c=junction(x,z+depth*.53),d=junction(x+width,z+depth*.53)
  const l=junction(x+bend,z+depth),r=junction(x+width+bend,z+depth)
  const m=junction(x+width*.51+bend,z+depth+Math.abs(bend))
  const streets=chain([a,c,l,m,r,d,b],'road',id)
  const bridge=link(a,b,'bridge',id),ramp=link(c,d,'ramp',id)
  const approach=link(access,a,'road',id)
  const trailNodes=id===3?[junction(287,-364),junction(283,-205)]:[]
  const returnWay=chain([b,...trailNodes,exit],trail?'dirt':'road',id)[0]
  for(const e of [bridge,ramp]){
    holes.push({x:x+width*.5,z:e.a.z,w:width*.5-24,d:e===bridge?32:26})
  }
  const center=point(x+width*.5,z+depth*.49)
  districts.push({name,color,home:a,center})
  towns.push({a,b,c,d,l,m,r,access,exit,trailNodes,streets,bridge,ramp,approach,returnWay})
}
district(1,'Old Town','#ff9852',-244,-382,174,212,islandRoad[9],hall,-16,false)
district(2,'Ember Valley','#ffc72d',-482,38,166,202,islandRoad[6],market,21,false)
district(3,'Snowpeak','#bcdbff',72,-452,170,218,islandRoad[11],east,19,true)
district(4,'Beacon Bay','#60eade',320,-351,161,189,islandRoad[13],islandRoad[15],-19,false)
district(5,'Wheel Park','#ed86eb',262,88,209,223,east,islandRoad[17],-8,true)
const ridgeA=junction(-454,360),ridgeB=junction(-299,360)
chain([islandRoad[3],ridgeA,towns[2].l])
chain([docks,ridgeB,towns[2].r])
const portRamp=link(ridgeA,ridgeB,'ramp',0)
holes.push({x:-376.5,z:360,w:51,d:34})
// Radial spurs complete the arterial grid.
chain([west,towns[1].l])
chain([west,towns[2].b])
chain([towns[3].b,towns[4].a])
chain([towns[4].r,islandRoad[16]])
chain([towns[5].l,eastQuay])
chain([towns[5].r,islandRoad[19]])
chain([towns[1].b,islandRoad[11]])
const circuitStars=[islandRoad[1],islandRoad[2],islandRoad[3],ridgeA,ridgeB,docks,quay,eastQuay,islandRoad[21],depot]
for(let i=0;i<9;i++)pickup(between(circuitStars[i],circuitStars[i+1],.53),'star',0,i+11,i===3)
for(let i=1;i<6;i++){
  const t=towns[i]
  for(let j=0;j<20;j++){
    const e=[...t.streets,t.approach,t.returnWay,t.bridge,t.ramp][j%10]
    pickup(between(e.a,e.b,j<10?.326:.72),'star',i,j,j%10>=8)
  }
  for(let j=0;j<8;j++){
    const e=[t.approach,t.returnWay,...t.streets][j]
    pickup(between(e.a,e.b,.5),'brick',i,j)
  }
}
for(let i=1;i<islandRoad.length;i+=2)pickup(between(islandRoad[i],islandRoad[(i+1)%islandRoad.length],.37),'brick',0,10+i)