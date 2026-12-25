// 36 timed deliveries (6 per district; first delivery lights each district & reveals hidden stars) and 13 checkpoint/circuit/sprint races including daily seed.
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
// Completion thresholds unlock a second race in each district.
function trial(id,title,type,order,site='',required=0){
  const t=towns[id]
  races.push({district:id,title,type,path:order.split(' ').map(k=>t[k]),site:t[site],required})
}
trial(1,'Bell sprint','Sprint','a c l m r d b')
trial(2,'Oak switchbacks','Gates','b d r m l c a')
trial(3,'Frostbite','Off-road','exit b d r m l c a')
races.at(-1).path.splice(1,0,...towns[3].trailNodes.slice().reverse())
trial(4,'Sea wall','Sprint','access a c l m r d b exit')
trial(5,'Midway dirt','Off-road','a c l m r d b exit')
races.push({title:'West cliff',type:'Sprint',district:0,path:[ridgeA,ridgeB,docks,quay,depot],required:2,site:portRamp})
trial(1,'Midnight clock','Circuit','a b d r m l c a','bridge',2)
trial(2,'Bonfire','Circuit','c d r m l c','ramp',2)
trial(3,'Ice cap','Circuit','b a c l m r d b','bridge',2)
trial(4,'Red beacon','Circuit','d c l m r d','ramp',2)
trial(5,'Carousel','Circuit','a b d r m l c a','bridge',2)
function stamps(district){
  return jobs.filter((j,i)=>j.district===district&&save.jobs['job'+i]).length
}
function rewardFor(n){
  return ['','District lit • new stars revealed','Bonus race unlocked','Garage finish earned','Bronze courier medal','Silver courier medal','Gold courier medal'][n]
}