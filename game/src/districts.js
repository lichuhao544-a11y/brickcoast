// 7 outer districts (8 total: 6 core island + Onsen Ridge snow-hot-spring isle + Dune Oasis desert isle), 16 build sites, 160 stars & brick packs.
const towns=[null]
function district(id,name,color,x,z,w,dp,acc,ex,bend,trail){
 const a=junction(x,z),b=junction(x+w,z),c=junction(x,z+dp*.53),d=junction(x+w,z+dp*.53)
 const l=junction(x+bend,z+dp),r=junction(x+w+bend,z+dp),m=junction(x+w*.51+bend,z+dp+Math.abs(bend))
 const streets=chain([a,c,l,m,r,d,b],'road',id),bridge=link(a,b,'bridge',id),ramp=link(c,d,'ramp',id),approach=link(acc,a,'road',id)
 const trailNodes=id===3?[junction(287,-364),junction(283,-205)]:[],returnWay=chain([b,...trailNodes,ex],trail?'dirt':'road',id)[0]
 for(const e of [bridge,ramp])holes.push({x:x+w*.5,z:e.a.z,w:w*.5-24,d:e===bridge?32:26})
 districts.push({name,color,home:a,center:point(x+w*.5,z+dp*.49)});towns.push({a,b,c,d,l,m,r,access:acc,exit:ex,trailNodes,streets,bridge,ramp,approach,returnWay})
}
district(1,'Old Town','#ff9852',-244,-382,174,212,islandRoad[9],hall,-16,false)
district(2,'Ember Valley','#ffc72d',-482,38,166,202,islandRoad[6],market,21,false)
district(3,'Snowpeak','#bcdbff',72,-452,170,218,islandRoad[11],east,19,true)
district(4,'Beacon Bay','#60eade',320,-351,161,189,islandRoad[13],islandRoad[15],-19,false)
district(5,'Wheel Park','#ed86eb',262,88,209,223,east,islandRoad[17],-8,true)
district(6,'Onsen Ridge','#7ed4ff',-558,-944,174,198,islandRoad[8],islandRoad[9],14,false)
district(7,'Dune Oasis','#f7b24d',-928,-168,172,204,islandRoad[6],islandRoad[5],-16,true)
const ridgeA=junction(-454,360),ridgeB=junction(-299,360)
chain([islandRoad[3],ridgeA,towns[2].l]);chain([docks,ridgeB,towns[2].r])
const portRamp=link(ridgeA,ridgeB,'ramp',0);holes.push({x:-376.5,z:360,w:51,d:34})
;[[west,towns[1].l],[west,towns[2].b],[towns[3].b,towns[4].a],[towns[4].r,islandRoad[16]],[towns[5].l,eastQuay],[towns[5].r,islandRoad[19]],[towns[1].b,islandRoad[11]],[towns[6].l,islandRoad[7]],[towns[7].b,islandRoad[7]]].forEach(p=>chain(p))
const circuitStars=[islandRoad[1],islandRoad[2],islandRoad[3],ridgeA,ridgeB,docks,quay,eastQuay,islandRoad[21],depot]
for(let i=0;i<9;i++)pickup(between(circuitStars[i],circuitStars[i+1],.53),'star',0,i+11,i===3)
for(let i=1;i<districts.length;i++){
 const t=towns[i],es=[...t.streets,t.approach,t.returnWay,t.bridge,t.ramp]
 for(let j=0;j<20;j++)pickup(between(es[j%10].a,es[j%10].b,j<10?.326:.72),'star',i,j,j%10>=8)
 for(let j=0;j<8;j++){const e=[t.approach,t.returnWay,...t.streets][j];pickup(between(e.a,e.b,.5),'brick',i,j)}
}
for(let i=1;i<islandRoad.length;i+=2)pickup(between(islandRoad[i],islandRoad[(i+1)%islandRoad.length],.37),'brick',0,10+i)