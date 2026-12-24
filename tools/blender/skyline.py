"""Modular harbour collection. All moving pieces use named local origins."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
import roadster as kit
from roadster import reset,paint,pivot,box,disk,export,cos,sin,pi
def colors():
    global ivory,red,slate,gold,sea,lit,wood,blue
    reset()
    ivory=paint('Porcelain',(.97,.876,.70))
    red=paint('Poppy',(.86,.032,.015))
    slate=paint('Iron',(.035,.056,.108))
    gold=paint('Saffron',(1,.45,.025))
    sea=paint('Aqua',(.045,.34,.61))
    wood=paint('Chestnut',(.25,.084,.052))
    blue=paint('Ink',(.014,.102,.25))
    lit=kit.led('Beacon',(1,.55,.164),1.7)
def courier():
    colors()
    skin=paint('Honey',(.87,.414,.21))
    hair=paint('Walnut',(.102,.032,.017))
    scarf=paint('Scarlet',(.907,.008,.016))
    box('Waist',(0,0,.723),(.516,.395,.241),slate)
    box('Jacket',(0,0,1.053),(.631,.426,.592),blue,.049)
    box('Backpack',(0,-.27,1.054),(.45,.213,.46),wood,.048)
    box('Flap',(0,-.37,1.16),(.42,.049,.128),gold)
    box('Buckle',(0,.211,.862),(.142,.03,.09),gold,.01)
    box('Zipper',(0,.218,1.065),(.028,.017,.338),ivory,.006)
    box('Face',(0,.016,1.648),(.79,.72,.668),skin,.049)
    box('Fringe',(0,.031,1.963),(.884,.83,.289),hair,.049)
    box('Back hair',(0,-.297,1.763),(.867,.268,.449),hair)
    for i in range(5):
        box('Tousle',(-.3+i*.15,.153,2.054+.058*(i%3)),(.197,.516,.172),wood if i==2 else hair)
    for s in [-1,1]:
        leg=pivot('Leg'+str(s),(.158*s,0,.726))
        arm=pivot('Arm'+str(s),(.419*s,0,1.251))
        box('Trouser',(0,0,-.309),(.268,.318,.547),slate,parent=leg)
        box('Trainer',(0,.055,-.606),(.291,.423,.187),red,parent=leg)
        box('Sole',(0,.055,-.688),(.297,.433,.076),ivory,.011,parent=leg)
        box('Sleeve',(0,0,-.178),(.222,.359,.389),ivory,parent=arm)
        box('Cuff',(0,0,-.364),(.224,.344,.106),red,parent=arm)
        box('Glove',(0,.028,-.498),(.208,.293,.194),skin,parent=arm)
        box('Ear',(.398*s,.036,1.577),(.091,.185,.199),skin)
        box('Eye',(.183*s,.379,1.641),(.079,.026,.113),slate,.009)
        box('Hair lock',(.357*s,.269,1.802),(.168,.26,.264),hair)
    box('Smile',(0,.382,1.498),(.139,.019,.034),wood,.007)
    box('Knot',(0,0,1.358),(.82,.791,.199),scarf,.052)
    tail=pivot('Scarf',(0,-.302,1.395))
    for i in range(6):
        box('Ribbon',(.071*i,-.113-i*.157,.046*sin(i)),(.277,.246,.129),scarf,.02,(0,0,.32),tail)
    box('Fork',(.15,-.681,-.099),(.144,.472,.095),red,.014,(-.21,0,.13),tail)
    export('Courier')
def clock():
    colors()
    sand=paint('Sandstone',(.83,.459,.217))
    box('Belfry',(0,0,22),(13,13,44),sand,.24)
    for h in [2,9,29,43,46]:
        box('Ledge',(0,0,h),(15,15,1.5),ivory,.1)
    for x in [-6,6]:
        for y in [-6,6]:box('Pier',(x,y,23),(1.45,1.45,46),ivory,.11)
    for i in range(4):
        o=pivot('Elevation'+str(i),(0,0,0))
        o.rotation_euler.z=i*pi/2
        for x in (-2.4,2.4):
            box('Belfry opening',(x,-6.56,22),(2.57,.3,8.3),slate,.2,parent=o)
            box('Louvre',(x,-6.8,22),(1.41,.3,6.6),gold,.13,parent=o)
        for radius,y,c in [(5.52,-6.6,wood),(4.84,-7.01,ivory)]:
            disk('Dial',(0,y,36.5),radius,.61,c,(pi/2,0,0),o)
        for k in range(12):
            a=k*pi/6
            box('Tick',(3.98*sin(a),-7.395,36.5+3.98*cos(a)),(.34,.21,.88),slate,.05,(0,a,0),o)
        box('Hour',(-.84,-7.539,37.24),(.48,.33,2.83),slate,.07,(0,-.84,0),o)
        box('Minute',(1.22,-7.61,37.77),(.392,.35,3.91),slate,.05,(0,.77,0),o)
    for k in range(7):
        box('Bell roof',(0,0,47+k*1.45),(17-k*2,17-k*2,1.58),blue,.135)
    box('Finial',(0,0,59),(1.41,1.41,6),gold,.11)
    box('Pennant',(2.53,0,61),(5,.45,2.66),red,.13)
    export('Clock')
def wheel():
    colors()
    for s in (-1,1):
        box('Leg',(s*9,0,21),(3.3,5,46),red,.16,(0,-s*.423,0))
    box('Platform',(0,0,1),(47,13,2),slate,.11)
    hub=pivot('Carousel',(0,0,43))
    for i in range(24):
        a=i*pi/12
        for j in [-1,1]:
            box('Rim',(38*sin(a),j*2.5,38*cos(a)),(10.43,1.23,1.66),gold if j==1 else ivory,.17,(0,a,0),hub)
        box('Spoke',(19*sin(a),0,19*cos(a)),(.53,1.11,38.8),ivory,.066,(0,a,0),hub)
        if i%2:continue
        cab=pivot('Cabin'+str(i),(38*sin(a),0,38*cos(a)))
        cab.parent=hub
        c=[red,sea,gold][i%3]
        box('Gondola',(0,0,-2.9),(5.9,6,2.95),c,.38,parent=cab)
        box('Glass',(0,0,-.27),(5.2,5.3,2.61),slate,.23,parent=cab)
        box('Awning',(0,0,1.29),(6.36,6.21,.96),c,.21,parent=cab)
    for rad,width,c in [(6,9,red),(4,9.5,gold),(2,10,ivory)]:
        disk('Hub',(0,0,43),rad,width,c,(pi/2,0,0))
    export('Wheel')
def lighthouse():
    colors()
    for k in range(7):
        w=14-k*.858
        box('Stripe',(0,0,3+k*6),(w,w,6.12),red if k%2 else ivory,.24)
        box('Port',(0,-w/2,3+k*6),(1.7,.6,2.9),slate,.11)
    box('Catwalk',(0,0,42),(14,14,1.6),slate,.19)
    box('Lantern',(0,0,46),(7,7,7),lit,.32)
    for x in (-4,4):
        for y in (-4,4):box('Pillar',(x,y,46),(1,1,8),slate,.1)
    for i in range(4):box('Roof',(0,0,50+i*1.4),(12-2.6*i,12-2.6*i,1.54),red,.11)
    box('Rod',(0,0,56),(.723,.723,5),gold)
    export('Beacon')
courier()
clock()
wheel()
lighthouse()