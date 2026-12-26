// 26 island recipients, four per outer district and six at Sakura. Each stop anchors dialogue and delivery.
const locals=[]
function local(d,stop,name,role,line,act,coat,age=1){
 const at=typeof stop=='string'?towns[d][stop]:stop
 const i=locals.length
 locals.push({d,at,name,role,line,act,coat:'#'+coat,age,i:i+12,x:at.x+7,z:at.z+6})
}
local(0,hall,'Yumi','Lamplighter','Your lanterns light the whole pier!','wave','ff5535')
local(0,depot,'Gus','Postman','Salt air curls every postcard.','wave','2589bd',2)
local(0,northPier,'Sachi','Fishmonger','Fresh tuna before the tide turns!','sell','38bb97')
local(0,quay,'Pip','Angler','I fish for stars under this bridge.','fish','f69428',0)
local(0,ridgeB,'Mae','Florist','Pink petals mark the western trail.','sell','e24887')
local(0,ridgeA,'Chip','Kite maker','The cliff winds lift my kites.','photo','3679c9',2)
local(1,'a','Paz','Barista','Hear the bells over my grinder?','sell','9b592a')
local(1,'b','Otto','Clockmaker','One slow gear holds up the town.','wave','ed8038',2)
local(1,'c','Cleo','Fruit vendor','Peaches from the valley, two for one.','sell','eb4659')
local(1,'d','Rue','Choir singer','The stone arches echo my song.','dog','7082ef',0)
local(2,'a','Birch','Gardener','Sow before the last leaf falls.','wave','639849',2)
local(2,'b','Nina','Orchard guide','Try a maple apple for the road.','sell','efb334')
local(2,'c','Theo','Sap tapper','This syrup takes all day to boil.','sell','cf5426')
local(2,'d','Fia','Seed scout','I found a cone bigger than my boot!','photo','be49b1',0)
local(3,'a','Luca','Climber','Double knots on the north face.','wave','13adce')
local(3,'b','Elle','Ski coach','Fresh tracks on the ridge today.','dog','e94e3e')
local(3,'c','Niko','Skier','My goggles keep fogging up!','photo','6363c7',0)
local(3,'d','Rosa','Innkeeper','Cocoa tastes better above the clouds.','sell','be6b54',2)
local(4,'a','Bo','Light keeper','I polish the lens every sunset.','watch','25759c',2)
local(4,'b','Mina','Deckhand','One horn blast means clear water.','fish','fb7153')
local(4,'c','Sol','Lifeguard','Watch the floats for rip currents.','watch','dca12b')
local(4,'d','Ira','Cartographer','I draw the bay at low tide.','photo','47ad8c')
local(5,'a','Tam','Mechanic','I grease the wheel at dawn.','wave','6759a8')
local(5,'b','Kit','Usher','Best seat? The last red cabin.','queue','ec3c74')
local(5,'c','Leo','Confectioner','Candy floss as big as the wheel!','sell','53a9cf',2)
local(5,'d','May','Visitor','Save my place in the blue line!','queue','d67b37',0)
const angler=locals[3]
Object.assign(angler,{x:-7.24,z:435.5})
function recipient(j){
 return j.outer?{...locals[22],x:j.to.x+6,z:j.to.z+6,role:'Outpost lead',line:'The next camp is east.'}:locals.find(a=>a.at===j.to)
}
let chat
function neighbour(){
 if(!carPark)return
 const a=closest(carPark,locals)
 if(dist(a,carPark)<4.5)return a
}
function talk(){
 const a=neighbour()
 if(!a||chat===a&&clock<chat.until&&dist(p,carPark)<5){chat=null;return toggleWalk()}
 const pool=[...pickups.filter(k=>k.kind==='star'&&!save.stars[k.id]&&(!k.hidden||save.lit[k.district])),...landmarks]
 const next=a===angler&&!save.built[crossing.key]?quay:closest(a,pool)
 a.hint=next===quay?'Build here with 40 bricks.':(next.name||'Star')+'  /  '+Math.round(dist(a,next))+' m '+['E','SE','S','SW','W','NW','N','NE'][(8+Math.round(Math.atan2(next.z-a.z,next.x-a.x)*4/Math.PI))%8]
 chat=a;a.until=clock+6
 if(!active&&!queued){focus=next;navigate()}
}
