"""Two purpose-built chassis sharing the Sprint wheel pivots and paint names."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
import roadster as r
from roadster import box,disk,pi
def build(van):
    r.reset()
    r.palette()
    white,red,black,blue=r.shell,r.red,r.coal,r.glass
    r.wheels(.437 if van else .485)
    box('Skid plate',(0,0,.501),(1.79,4.56,.266),black)
    box('Cab base',(0,0,.894),(1.682,4.389,.7),white,.058)
    box('Snout',(0,1.659,1.114),(2.084,1.122,.319),white,.066)
    box('Cooling grille',(0,2.212,.887),(1.761,.099,.458),black)
    box('Cab glass',(0,.587,1.661),(1.989,1.226,.941),blue,.065)
    box('Brow',(0,.578,2.161),(2.1,1.41,.156),red,.039)
    if van:
        box('Parcel body',(0,-1.213,1.772),(2.25,2.32,1.751),white,.092)
        box('Roof rail',(0,-1.214,2.633),(2.286,2.357,.107),red)
        for s in (-1,1):
            box('Cargo doors',(s*.536,-2.381,1.814),(1.048,.052,1.401),r.steel)
            box('Backlight',(s*.531,-2.415,2.08),(.828,.045,.588),blue)
            box('Handle',(s*.16,-2.437,1.548),(.212,.043,.112),black)
            box('Post stripe',(s*1.144,-1.156,1.447),(.055,2.315,.242),red)
            for i in range(3):box('Parcel wing',(s*1.146,-1.107+i*.213,1.966),(.064,.131,.451),red,.011,(-.41,0,0))
    else:
        box('Rear cabin',(0,-.854,1.641),(2,1.714,.92),blue,.063)
        box('Tailgate',(0,-1.931,1.08),(2.172,.57,.665),white)
        box('Canopy',(0,-.953,2.113),(2.098,1.912,.174),white)
        disk('Spare tyre',(0,-2.341,1.466),.507,.264,r.rubber,(pi/2,0,0))
        disk('Spare hub',(0,-2.483,1.466),.309,.071,red,(pi/2,0,0))
        for j in range(5):
            box('Rack',(0,-1.649+j*.372,2.284),(1.769,.104,.149),black)
        for i in range(4):
            box('Light bar',(-.612+i*.407,1.041,2.352),(.31,.243,.257),r.amber)
    for s in (-1,1):
        box('Door',(s*.949,.083,.947),(.274,1.663,.702),white)
        box('B pillar',(s*.979,.013,1.702),(.115,.151,.999),white)
        box('A pillar',(s*.98,1.176,1.712),(.106,.118,.902),white)
        box('Door stripe',(s*1.093,.023,.826),(.041,1.556,.192),red)
        box('Side step',(s*1.086,0,.493),(.297,1.575,.141),black)
        box('Mirror',(s*1.122,.872,1.563),(.283,.178,.292),black)
        box('Headlight',(s*.846,2.243,1.074),(.413,.114,.235),r.ice)
        box('Rear stop',(s*.92,-2.385,.87),(.324,.098,.281),red)
        for j in [-1,1]:
            box('Arch',(s*1.014,j*1.35,1.002),(.426,1.246,.173),black)
            box('Wheel cover',(s*1.014,j*1.35,1.154),(.395,1.203,.164),white)
            box('Corner',(s*.946,j*2.098,.895),(.309,.365,.494),white)
    for j in [-1,1]:box('Buffer',(0,j*2.277,.578),(2.256,.261,.271),black)
    r.export('Parcel' if van else 'Rover')
build(True)
build(False)