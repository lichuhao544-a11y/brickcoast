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
    skin=paint('Honey',(.87,.414,.21),.38,.02)
    hair=paint('Walnut',(.102,.032,.017),.42,.04)
    scarf=paint('Scarlet',(.907,.008,.016),.36,.03)
    k=.68
    hip=.492
    body=pivot('Body',(0,0,hip))
    box('Waist',(0,0,0),(.50*k,.38*k,.22*k),slate,.02,parent=body)
    box('Jacket',(0,0,.31*k),(.60*k,.41*k,.57*k),blue,.036,parent=body)
    box('Jacket hem',(0,0,.04*k),(.62*k,.43*k,.08*k),ivory,.014,parent=body)
    box('Backpack',(0,-.27*k,.31*k),(.42*k,.20*k,.44*k),wood,.032,parent=body)
    box('Pack trim',(0,-.375*k,.20*k),(.43*k,.04*k,.07*k),ivory,.01,parent=body)
    box('Flap',(0,-.37*k,.42*k),(.40*k,.05*k,.12*k),gold,.012,parent=body)
    box('Buckle',(0,.208*k,.13*k),(.14*k,.03*k,.085*k),gold,.008,parent=body)
    box('Zipper',(0,.214*k,.32*k),(.03*k,.018*k,.33*k),ivory,.005,parent=body)
    head=pivot('Head',(0,0,.64*k))
    head.parent=body
    box('Face',(0,.016*k,.27*k),(.76*k,.70*k,.64*k),skin,.036,parent=head)
    box('Fringe',(0,.03*k,.57*k),(.85*k,.80*k,.27*k),hair,.036,parent=head)
    box('Back hair',(0,-.285*k,.38*k),(.84*k,.26*k,.43*k),hair,.02,parent=head)
    for i in range(5):
        box('Tousle',((-.28+i*.14)*k,.14*k,(.66+.05*(i%3))*k),(.19*k,.48*k,.16*k),wood if i==2 else hair,.018,parent=head)
    for s in [-1,1]:
        leg=pivot('Leg'+str(s),(.155*s*k,0,hip))
        arm=pivot('Arm'+str(s),(.435*s*k,0,.50*k))
        arm.parent=body
        box('Trouser',(0,0,-.30*k),(.26*k,.31*k,.54*k),slate,.02,parent=leg)
        box('Trainer',(0,.052*k,-.60*k),(.285*k,.415*k,.18*k),red,.018,parent=leg)
        box('Sole',(0,.052*k,-.685*k),(.292*k,.425*k,.075*k),ivory,.009,parent=leg)
        box('Shoulder',(0,0,-.02*k),(.23*k,.36*k,.12*k),blue,.018,parent=arm)
        box('Sleeve',(0,0,-.20*k),(.22*k,.34*k,.34*k),ivory,.02,parent=arm)
        box('Cuff band',(0,0,-.36*k),(.24*k,.36*k,.05*k),gold,.008,parent=arm)
        box('Cuff',(0,0,-.42*k),(.235*k,.355*k,.10*k),red,.012,parent=arm)
        box('Glove',(0,.025*k,-.54*k),(.20*k,.28*k,.18*k),skin,.018,parent=arm)
        box('Ear',(.382*s*k,.035*k,.20*k),(.085*k,.17*k,.185*k),skin,.012,parent=head)
        box('Eye',(.178*s*k,.365*k,.26*k),(.076*k,.025*k,.108*k),slate,.007,parent=head)
        box('Hair lock',(.345*s*k,.255*k,.42*k),(.16*k,.25*k,.25*k),hair,.014,parent=head)
    box('Smile',(0,.368*k,.125*k),(.135*k,.018*k,.032*k),wood,.005,parent=head)
    box('Knot',(0,0,.61*k),(.80*k,.77*k,.19*k),scarf,.036,parent=body)
    tail=pivot('Scarf',(0,-.30*k,.63*k))
    tail.parent=body
    for i in range(3):
        box('Ribbon',(.055*i*k,(-.11-i*.16)*k,.02*sin(i)*k),(.29*k,.22*k,.115*k),scarf,.016,(0,0,.22),tail)
    tip=pivot('ScarfTip',(.16*k,-.56*k,0))
    tip.parent=tail
    for i in range(3):
        box('RibbonTip',(.05*i*k,(-.09-i*.15)*k,-.02*i*k),((.27-.02*i)*k,.20*k,.105*k),gold if i==2 else scarf,.014,(0,0,.18),tip)
    box('Fork',(.13*k,-.48*k,-.05*k),(.15*k,.24*k,.085*k),red,.012,(-.15,0,.12),tip)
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
if __name__=='__main__':
    only=set(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else None
    for name,fn in [('Courier',courier),('Clock',clock),('Wheel',wheel),('Beacon',lighthouse)]:
        if not only or name in only: fn()