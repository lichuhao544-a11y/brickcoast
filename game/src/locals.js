// 48 named district residents (6 per district across 8 districts) with unique roles, ages, coats, activities & dialogue; anchors deliveries & NPC quests.
const locals=[]
function local(d,stop,name,role,line,act,coat,age=1){
 const at=typeof stop=='string'?towns[d][stop]:stop
 const i=locals.length
 locals.push({d,at,name,role,line,act,coat:'#'+coat,age,i:i+drivers.length,x:at.x+7,z:at.z+6})
}
// District 0: Sakura Harbour (6)
local(0,hall,'Yumi','Lamplighter','Your lanterns light the whole pier!','wave','ff5535')
local(0,depot,'Gus','Postman','Salt air curls every postcard.','wave','2589bd',2)
local(0,northPier,'Sachi','Fishmonger','Fresh tuna before the tide turns!','sell','38bb97')
local(0,quay,'Pip','Angler','I fish for stars under this bridge.','fish','f69428',0)
local(0,ridgeB,'Mae','Florist','Pink petals mark the western trail.','sell','e24887')
local(0,ridgeA,'Chip','Kite maker','The cliff winds lift my kites.','photo','3679c9',2)
// District 1: Old Town (6)
local(1,'a','Paz','Barista','Hear the bells over my grinder?','sell','9b592a')
local(1,'b','Otto','Clockmaker','One slow gear holds up the town.','wave','ed8038',2)
local(1,'c','Cleo','Fruit vendor','Peaches from the valley, two for one.','sell','eb4659')
local(1,'d','Rue','Choir singer','The stone arches echo my song.','dog','7082ef',0)
local(1,'l','Bramon','Cobbler','Cobblestones wear through every sole.','fix','5f7299',2)
local(1,'r','Etta','Archivist','Old sea charts hide secret bridges.','photo','a4508b')
// District 2: Ember Valley (6)
local(2,'a','Birch','Gardener','Sow before the last leaf falls.','wave','639849',2)
local(2,'b','Nina','Orchard guide','Try a maple apple for the road.','sell','efb334')
local(2,'c','Theo','Sap tapper','This syrup takes all day to boil.','sell','cf5426')
local(2,'d','Fia','Seed scout','I found a cone bigger than my boot!','photo','be49b1',0)
local(2,'l','Owen','Woodcarver','Cedar planks smell like autumn rain.','fix','875836',2)
local(2,'r','Wren','Beekeeper','Clover honey keeps racers steady.','dog','d4a024')
// District 3: Snowpeak (6)
local(3,'a','Luca','Climber','Double knots on the north face.','wave','13adce')
local(3,'b','Elle','Ski coach','Fresh tracks on the ridge today.','dog','e94e3e')
local(3,'c','Niko','Skier','My goggles keep fogging up!','photo','6363c7',0)
local(3,'d','Rosa','Innkeeper','Cocoa tastes better above the clouds.','sell','be6b54',2)
local(3,'l','Sven','Snowplow tech','Fresh chains bite into blue ice.','fix','3b6e9c')
local(3,'r','Tove','Weather watcher','Clear ridge winds all afternoon.','watch','82b4d9',2)
// District 4: Beacon Bay (6)
local(4,'a','Bo','Light keeper','I polish the lens every sunset.','watch','25759c',2)
local(4,'b','Mina','Deckhand','One horn blast means clear water.','fish','fb7153')
local(4,'c','Sol','Lifeguard','Watch the floats for rip currents.','watch','dca12b')
local(4,'d','Ira','Cartographer','I draw the bay at low tide.','photo','47ad8c')
local(4,'l','Caleb','Shipwright','Every keel starts with dry bricks.','fix','546f7a',2)
local(4,'r','Daria','Shell diver','Low tide reveals pearl coves.','fish','33a8c4',0)
// District 5: Wheel Park (6)
local(5,'a','Tam','Mechanic','I grease the wheel at dawn.','fix','6759a8')
local(5,'b','Kit','Usher','Best seat? The last red cabin.','queue','ec3c74')
local(5,'c','Leo','Confectioner','Candy floss as big as the wheel!','sell','53a9cf',2)
local(5,'d','May','Visitor','Save my place in the blue line!','queue','d67b37',0)
local(5,'l','Juno','Juggler','Watch three glowing pins at dusk!','wave','ff6f61',0)
local(5,'r','Vince','Ticket clerk','Every ride spins faster at night.','sell','3c8dbc')
// District 6: Onsen Ridge (6)
local(6,'a','Kana','Bath host','Warm cedar steam melts icy roads.','wave','74c0fc')
local(6,'b','Ren','Stone mason','Thermal stone keeps the bridge dry.','fix','4e6e81',2)
local(6,'c','Suki','Tea master','Matcha smells best in falling snow.','sell','66bb6a')
local(6,'d','Taro','Trail guide','Follow the red torii to the geyser.','dog','e57373')
local(6,'l','Yori','Lantern smith','Paper lamps glow through mountain fog.','sell','ffb74d',2)
local(6,'r','Aki','Shrine keeper','Count the snow cranes by the spring.','photo','ba68c8',0)
// District 7: Dune Oasis (6)
local(7,'a','Zara','Caravan lead','Gold dunes shift after every breeze.','wave','f5a623')
local(7,'b','Omar','Oasis keeper','Cool date palms shade the east bank.','fish','26a69a',2)
local(7,'c','Nadia','Stargazer','Desert skies show every constellation.','photo','7e57c2')
local(7,'d','Samir','Dune tuner','Soft tyres glide right over sand.','fix','d96b43')
local(7,'l','Layla','Spice trader','Saffron crates travel fast by bridge.','sell','e84363')
local(7,'r','Farid','Sand sculptor','Look closely at the stepped temple!','watch','c49a45',0)
const angler=locals[3];Object.assign(angler,{x:-7.24,z:435.5})
const recipient=j=>j.outer?{...locals[30],x:j.to.x+6,z:j.to.z+6,role:'Outpost lead',line:'The next camp is east.'}:locals.find(a=>a.at===j.to)||locals[j.district*6]
let chat
function neighbour(){if(!carPark)return;const a=closest(carPark,locals);if(dist(a,carPark)<4.8)return a}
function talk(){
 const a=neighbour()
 if(!a||chat===a&&clock<chat.until&&dist(p,carPark)<5){chat=null;return toggleWalk()}
 if(!active){const qI=questForNpc(a);if(qI){startQuest(qI);chat=a;a.until=clock+5;return}}
 const pool=[...pickups.filter(k=>k.kind==='star'&&!save.stars[k.id]&&(!k.hidden||save.lit[k.district])),...landmarks]
 const nx=a===angler&&!save.built[crossing.key]?quay:closest(a,pool)
 a.hint=nx===quay?'Build here with 40 bricks.':(nx.name||'Star')+'  /  '+Math.round(dist(a,nx))+' m '+['E','SE','S','SW','W','NW','N','NE'][(8+Math.round(Math.atan2(nx.z-a.z,nx.x-a.x)*4/Math.PI))%8]
 chat=a;a.until=clock+6;if(!active&&!queued){focus=nx;navigate()}
}
