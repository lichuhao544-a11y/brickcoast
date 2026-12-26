// 36 named tracks (18 core island + 6 offshore Onsen/Oasis + 4 cross-island + 8 infinite-coast frontier), with length, gates, turns & recommended car.
const tracks=[]
function measurePath(path){let t=0;for(let i=1;i<path.length;i++)t+=dist(path[i-1],path[i]);return Math.round(t)}
function countTurns(path){
 let n=0
 for(let i=1;i<path.length-1;i++){
  const ax=path[i].x-path[i-1].x,az=path[i].z-path[i-1].z,bx=path[i+1].x-path[i].x,bz=path[i+1].z-path[i].z
  if((ax*bx+az*bz)/(Math.hypot(ax,az)*Math.hypot(bx,bz)||1)<.94)n++
 }
 return Math.max(2,n)
}
function addTrack(id,name,district,path,recommended,site=null,turns=null,frontierSpec=null){
 const tr={id,name,district,lengthM:path?measurePath(path):frontierSpec.lengthM,gates:path?path.length-1:frontierSpec.gates,turns:turns??(path?countTurns(path):frontierSpec.turns),recommended,site,path,frontierSpec}
 tracks.push(tr);return tr
}
// 18 core island tracks (3 per core district)
addTrack('coastline-gp','Coastline GP',0,[...islandRoad,depot],'Sprint',null,22)
addTrack('sakura-circuit','Sakura Harbour Circuit',0,[quay,northPier,market,docks,quay],'Breeze',crossing,4)
addTrack('west-cliff-ramp','West Cliff Hairpins',0,[ridgeA,ridgeB,docks,quay,depot],'Kart Pop',portRamp,4)
addTrack('old-town-cobbles','Old Town Cobbles',1,[towns[1].access,towns[1].a,towns[1].c,towns[1].l,towns[1].m,towns[1].r,towns[1].d,towns[1].b,towns[1].exit],'Sprint',null,8)
addTrack('bell-sprint','Bell Tower Sprint',1,[towns[1].a,towns[1].c,towns[1].l,towns[1].m,towns[1].r,towns[1].d,towns[1].b],'Sunburst',null,6)
addTrack('clock-bridge-loop','Clock Bridge Circuit',1,[towns[1].a,towns[1].b,towns[1].d,towns[1].r,towns[1].m,towns[1].l,towns[1].c,towns[1].a],'Coast Patrol',towns[1].bridge,7)
addTrack('autumn-forest','Autumn Forest Trail',2,[towns[2].access,towns[2].a,towns[2].c,towns[2].l,towns[2].m,towns[2].r,towns[2].d,towns[2].b,towns[2].exit],'Rover',null,8)
addTrack('oak-switchbacks','Oak Switchbacks',2,[towns[2].b,towns[2].d,towns[2].r,towns[2].m,towns[2].l,towns[2].c,towns[2].a],'Dune Hop',null,6)
addTrack('ember-ramp-loop','Ember Ramp Circuit',2,[towns[2].c,towns[2].d,towns[2].r,towns[2].m,towns[2].l,towns[2].c],'Sunset GT',towns[2].ramp,5)
addTrack('snowpeak-ridge','Snowpeak Ridge Run',3,[towns[3].exit,...towns[3].trailNodes.slice().reverse(),towns[3].b,towns[3].d,towns[3].r,towns[3].m,towns[3].l,towns[3].c,towns[3].a],'Frostbite',null,9)
addTrack('alpine-pass','Alpine Bridge Loop',3,[towns[3].b,towns[3].a,towns[3].c,towns[3].l,towns[3].m,towns[3].r,towns[3].d,towns[3].b],'Polar Ops',towns[3].bridge,7)
addTrack('glacier-crest','Glacier Crest Sprint',3,[towns[3].access,towns[3].a,towns[3].c,towns[3].d,towns[3].b,towns[3].exit],'Glacier',towns[3].ramp,5)
addTrack('beacon-seawall','Beacon Coast Wall',4,[towns[4].access,towns[4].a,towns[4].c,towns[4].l,towns[4].m,towns[4].r,towns[4].d,towns[4].b,towns[4].exit],'Breeze',null,8)
addTrack('red-beacon-loop','Red Beacon Circuit',4,[towns[4].d,towns[4].c,towns[4].l,towns[4].m,towns[4].r,towns[4].d],'Afterglow',towns[4].ramp,5)
addTrack('causeway-dash','Causeway Gateway',4,[hall,east,islandRoad[16],towns[4].exit,towns[4].b,towns[4].a],'Vanguard',towns[4].bridge,5)
addTrack('wheel-midway','Wheel Park Carousel',5,[towns[5].a,towns[5].b,towns[5].d,towns[5].r,towns[5].m,towns[5].l,towns[5].c,towns[5].a],'Kart Pop',towns[5].bridge,7)
addTrack('carnival-dirt','Midway Dirt Run',5,[towns[5].a,towns[5].c,towns[5].l,towns[5].m,towns[5].r,towns[5].d,towns[5].b,towns[5].exit],'Dune Hop',null,7)
addTrack('east-bay-blvd','East Bay Boulevard',5,[depot,islandRoad[21],eastQuay,towns[5].l,towns[5].c,towns[5].d,towns[5].b,east],'Summit',towns[5].ramp,6)
// 6 offshore island tracks (Onsen Ridge & Dune Oasis)
addTrack('onsen-steam-loop','Onsen Steam Loop',6,[towns[6].a,towns[6].b,towns[6].d,towns[6].r,towns[6].m,towns[6].l,towns[6].c,towns[6].a],'Frostbite',towns[6].bridge,7)
addTrack('torii-ridge-run','Torii Ridge Run',6,[towns[6].access,towns[6].a,towns[6].c,towns[6].l,towns[6].m,towns[6].r,towns[6].d,towns[6].b,towns[6].exit],'Polar Ops',null,8)
addTrack('geyser-jump-line','Geyser Jump Line',6,[towns[6].c,towns[6].d,towns[6].r,towns[6].m,towns[6].l,towns[6].c],'Glacier',towns[6].ramp,5)
addTrack('oasis-dune-loop','Oasis Dune Circuit',7,[towns[7].a,towns[7].b,towns[7].d,towns[7].r,towns[7].m,towns[7].l,towns[7].c,towns[7].a],'Dune Hop',towns[7].bridge,7)
addTrack('pyramid-sprint','Pyramid Sprint',7,[towns[7].access,towns[7].a,towns[7].c,towns[7].l,towns[7].m,towns[7].r,towns[7].d,towns[7].b,towns[7].exit],'Rover',null,8)
addTrack('mirage-ramp-run','Mirage Ramp Run',7,[towns[7].c,towns[7].d,towns[7].r,towns[7].m,towns[7].l,towns[7].c],'Summit',towns[7].ramp,5)
// 4 cross-island endurance tracks
addTrack('harbour-to-onsen','Harbour to Onsen',6,[depot,quay,docks,market,west,islandRoad[6],islandRoad[7],towns[6].l,towns[6].c,towns[6].a],'Sunset GT',null,9)
addTrack('harbour-to-oasis','Harbour to Oasis',7,[depot,islandRoad[1],islandRoad[2],islandRoad[3],islandRoad[4],islandRoad[5],towns[7].b,towns[7].d,towns[7].r],'Vanguard',null,8)
addTrack('onsen-to-oasis','Onsen to Oasis Express',7,[towns[6].a,towns[6].c,towns[6].l,islandRoad[7],towns[7].b,towns[7].d,towns[7].r,towns[7].m],'Coast Patrol',null,7)
addTrack('grand-archipelago','Grand Archipelago GP',0,[depot,islandRoad[3],islandRoad[5],towns[7].b,islandRoad[7],towns[6].l,islandRoad[9],islandRoad[12],islandRoad[16],east,eastQuay,depot],'Afterglow',null,14)
// 8 infinite east-coast procedural tracks
addTrack('frontier-0-0','Outpost 0/0 Crossing','Endless Coast',null,'Rover',null,4,{cells:[[0,0]],mode:'crossing',lengthM:480,gates:4,turns:4})
addTrack('frontier-north','North Bluff Outpost','Endless Coast',null,'Frostbite',null,5,{cells:[[0,0],[0,-1]],mode:'north',lengthM:640,gates:5,turns:5})
addTrack('frontier-south','South Lagoon Run','Endless Coast',null,'Kart Pop',null,5,{cells:[[0,0],[0,1]],mode:'south',lengthM:640,gates:5,turns:5})
addTrack('frontier-twin','Twin Seam Sprint','Endless Coast',null,'Coast Patrol',null,4,{cells:[[0,0],[1,0]],mode:'east',lengthM:740,gates:5,turns:4})
addTrack('frontier-ridge','Wild Ridge Circuit','Endless Coast',null,'Polar Ops',null,6,{cells:[[0,-1],[1,-1]],mode:'northEast',lengthM:780,gates:6,turns:6})
addTrack('frontier-horizon','Endless Horizon Cup','Endless Coast',null,'Vanguard',null,7,{cells:[[0,0],[1,0],[2,0]],mode:'horizon',lengthM:1060,gates:7,turns:7})
addTrack('frontier-volcano','Volcanic Rim Run','Endless Coast',null,'Polar Ops',null,6,{cells:[[0,0],[1,0],[1,1]],mode:'southEast',lengthM:960,gates:6,turns:6})
addTrack('frontier-deep','Deep Frontier Tour','Endless Coast',null,'Vanguard',null,8,{cells:[[0,0],[1,0],[2,0],[2,-1]],mode:'deepNorth',lengthM:1320,gates:8,turns:8})

const trackById=id=>tracks.find(t=>t.id===id)
function resolveTrackPath(tr){
 if(tr.path)return{path:tr.path,site:tr.site}
 const sp=tr.frontierSpec,[c0,c1=c0,c2=c1,c3=c2]=sp.cells.map(([i,j])=>createCell(i,j))
 const map={crossing:[originNode,c0.west,c0.mid,c0.east],north:[originNode,c0.west,c0.mid,c0.north,c1.mid,c1.north],south:[originNode,c0.west,c0.mid,c0.south,c1.mid,c1.south],east:[originNode,c0.west,c0.mid,c0.east,c1.mid,c1.east],northEast:[c0.south,c0.mid,c0.east,c1.mid,c1.north,c1.east],southEast:[originNode,c0.west,c0.mid,c0.east,c1.mid,c1.south,c2.mid],deepNorth:[originNode,c0.west,c0.mid,c0.east,c1.mid,c1.east,c2.mid,c2.north,c3.mid]}
 const path=map[sp.mode]||[originNode,c0.west,c0.mid,c0.east,c1.mid,c1.east,c2.mid,c2.east]
 tr.lengthM=measurePath(path);tr.gates=path.length-1;return{path,site:c0.site||null}
}
const trackPin=tr=>tr.path?tr.path[Math.floor(tr.path.length/2)]:point(840+tr.frontierSpec.cells[0][0]*SIZE,-75+tr.frontierSpec.cells[0][1]*SIZE)
