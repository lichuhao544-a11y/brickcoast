// 36 timed deliveries (6 per district; first delivery lights each district) and 36 races across 24 tracks (6 Sprint, 6 Circuit 2-3 laps, 6 Time Trial, 6 Bridge Shortcut, 6 Dusk, 6 Night).
function parcel(id,title,cargo,from,to,site){
  jobs.push({district:id,title,cargo,from,to,site})
}
parcel(0,'Return to port','Postcards',hall,depot,crossing)
parcel(0,'Pier pressure','Sailcloth',quay,northPier,crossing)
parcel(0,'On the double','Tea crates',northPier,quay,crossing)
parcel(0,'Blossom express','Petals',ridgeA,ridgeB,portRamp)
parcel(0,'Westbound','Kites',ridgeB,ridgeA,portRamp)
function send(id,title,cargo,from,to,site){
  const t=towns[id]
  parcel(id,title,cargo,t[from],t[to],t[site])
}
send(1,'Timekeeper','Clock hands','a','b','bridge')
send(1,'Café rush','Beans','b','a','bridge')
send(1,'Morning bells','Chimes','c','d','ramp')
send(1,'Market day','Peaches','d','c','ramp')
send(1,'Roof runners','Tiles','access','b','bridge')
send(1,'Old gold','Antiques','exit','a','bridge')
send(2,'Harvest moon','Apples','a','b','bridge')
send(2,'Red leaf','Seeds','b','a','bridge')
send(2,'Pine parcel','Cones','c','d','ramp')
send(2,'Maple fuel','Syrup','d','c','ramp')
send(2,'Falling embers','Lanterns','access','b','bridge')
send(2,'Lost orchard','Saplings','exit','a','bridge')
send(3,'First tracks','Skis','a','b','bridge')
send(3,'Slope patrol','Ropes','b','a','bridge')
send(3,'Alpine line','Hot cocoa','c','d','ramp')
send(3,'Blue hour','Goggles','d','c','ramp')
send(3,'Evergreen','Pine crates','access','b','bridge')
send(3,'Whiteout','Blankets','exit','a','bridge')
send(4,'Fog horn','Brass','a','b','bridge')
send(4,'Lighthouse run','Lenses','b','a','bridge')
send(4,'Tide clock','Charts','c','d','ramp')
send(4,'Buoy run','Floats','d','c','ramp')
send(4,'Salt spray','Sea salt','access','b','bridge')
send(4,'Last ferry','Tickets','exit','a','bridge')
send(5,'Big top','Flags','a','b','bridge')
send(5,'Joyride','Gears','b','a','bridge')
send(5,'Arcade sprint','Tokens','c','d','ramp')
send(5,'Sugar rush','Candy','d','c','ramp')
send(5,'Opening night','Light bulbs','access','b','bridge')
send(5,'High wire','Cables','exit','a','bridge')

// 36 races: 6 Sprint, 6 Circuit (2-3 laps), 6 Time Trial, 6 Bridge Shortcut, 6 Dusk, 6 Night
races.length=0
function event(trackId,title,type,opts={}){
  const tr=trackById(trackId)
  const isCircuit=type==='Circuit'
  const laps=opts.laps||(isCircuit?2:1)
  races.push({
    id:'race'+races.length,trackId,track:tr,title,type,
    district:typeof tr.district==='number'?tr.district:0,
    outer:typeof tr.district!=='number',
    path:opts.path||tr.path||null,
    site:opts.site!==undefined?opts.site:tr.site,
    laps,tod:opts.tod||'day',shortcut:!!opts.shortcut,
    required:opts.required||0,rivals:3
  })
}
// 6 Sprint races (point-to-point)
event('old-town-cobbles','Cobble Dash','Sprint')
event('bell-sprint','Bell Tower Sprint','Sprint')
event('autumn-forest','Forest Run','Sprint')
event('beacon-seawall','Sea Wall Sprint','Sprint')
event('carnival-dirt','Midway Dirt Sprint','Sprint')
event('frontier-twin','Twin Seam Sprint','Sprint')
// 6 Circuit races (2-3 laps)
event('sakura-circuit','Port Circuit 2L','Circuit',{laps:2})
event('clock-bridge-loop','Clockwork 2L','Circuit',{laps:2})
event('ember-ramp-loop','Bonfire 3L','Circuit',{laps:3})
event('alpine-pass','Ice Cap 2L','Circuit',{laps:2})
event('red-beacon-loop','Red Beacon 3L','Circuit',{laps:3})
event('wheel-midway','Carousel 2L','Circuit',{laps:2})
// 6 Time Trial challenges
event('coastline-gp','Coastline GP Trial','Time Trial')
event('oak-switchbacks','Oak Switchbacks TT','Time Trial')
event('snowpeak-ridge','Frostbite Ridge TT','Time Trial')
event('glacier-crest','Glacier Crest TT','Time Trial')
event('frontier-north','North Bluff Trial','Time Trial')
event('frontier-horizon','Endless Horizon TT','Time Trial')
// 6 Bridge Shortcut races (build & cross your own bridge to beat detouring rivals)
event('sakura-circuit','Harbour Bridge Clash','Shortcut',{shortcut:true,site:crossing,path:[depot,quay,northPier,hall]})
event('west-cliff-ramp','West Cliff Jump','Shortcut',{shortcut:true,site:portRamp,path:[islandRoad[3],ridgeA,ridgeB,docks,quay]})
event('clock-bridge-loop','Old Town Shortcut','Shortcut',{shortcut:true,site:towns[1].bridge,path:[towns[1].access,towns[1].a,towns[1].b,towns[1].exit]})
event('ember-ramp-loop','Valley Ramp Duel','Shortcut',{shortcut:true,site:towns[2].ramp,path:[towns[2].a,towns[2].c,towns[2].d,towns[2].b]})
event('alpine-pass','Snowpeak Gap Race','Shortcut',{shortcut:true,site:towns[3].bridge,path:[towns[3].access,towns[3].a,towns[3].b,towns[3].exit]})
event('wheel-midway','Midway Bridge Duel','Shortcut',{shortcut:true,site:towns[5].bridge,path:[east,towns[5].a,towns[5].b,towns[5].exit]})
// 6 Dusk races (golden sunset lighting + headlights on)
event('sakura-circuit','Harbour Sunset Cup','Dusk',{tod:'dusk',laps:2,shortcut:true,site:crossing})
event('causeway-dash','Golden Causeway','Dusk',{tod:'dusk'})
event('east-bay-blvd','Sunset Boulevard','Dusk',{tod:'dusk'})
event('beacon-seawall','Amber Beacon Run','Dusk',{tod:'dusk'})
event('frontier-0-0','Outpost Dusk Dash','Dusk',{tod:'dusk'})
event('frontier-south','Lagoon Sunset','Dusk',{tod:'dusk'})
// 6 Night races (lit-vs-dark streetscape + headlight beams)
event('clock-bridge-loop','Midnight Clock','Night',{tod:'night',laps:2})
event('snowpeak-ridge','Starlight Summit','Night',{tod:'night'})
event('red-beacon-loop','Lighthouse Night GP','Night',{tod:'night',laps:2})
event('wheel-midway','Neon Midway 2L','Night',{tod:'night',laps:2})
event('west-cliff-ramp','Moonlit Cliff','Night',{tod:'night'})
event('frontier-ridge','Dark Frontier Run','Night',{tod:'night'})

function stamps(district){
  return jobs.filter((j,i)=>j.district===district&&save.jobs['job'+i]).length
}
function rewardFor(n){
  return ['','District lit • new stars revealed','Bonus race unlocked','Garage finish earned','Bronze courier medal','Silver courier medal','Gold courier medal'][n]
}