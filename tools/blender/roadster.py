"""BRICKCOAST / dimensions in metres, nose +Y. Export local meshes with real pivots."""
from pathlib import Path
import bpy, math
from mathutils import Vector
from math import pi, sin, cos
root=Path(__file__).resolve().parents[2]
out=root/'game'/'models'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps=60
    bpy.context.preferences.filepaths.save_version=0
def paint(name,color,rough=.29,metal=.06):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*color,1)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*color,1)
    shader.inputs['Metallic'].default_value=metal
    shader.inputs['Roughness'].default_value=rough
    return m
def palette():
    global shell,red,coal,glass,rubber,steel,amber,ice
    shell=paint('Pearl',(.92,.96,1))
    red=paint('Signal',(.89,.014,.023))
    coal=paint('Graphite',(.024,.034,.058))
    glass=paint('Marine',(.026,.097,.16),.16,.32)
    rubber=paint('Rubber',(.012,.015,.026),.56)
    steel=paint('Alloy',(.45,.55,.67),.21,.48)
    amber=paint('Tangerine',(1,.35,.012))
    ice=paint('Beam',(.57,.94,1))
def pivot(name,xyz):
    o=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(o)
    o.location=xyz
    return o
def finish(name,mat,bevel,rot,parent):
    o=bpy.context.object
    o.name=name
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(mat)
    o.rotation_euler=rot
    if parent: o.parent=parent
    if bevel:
        b=o.modifiers.new('Moulded radius','BEVEL')
        b.width=bevel
        b.segments=3 if bevel>.025 else 2
        b.harden_normals=True
        o.modifiers.new('Face normals','WEIGHTED_NORMAL')
    return o
def box(name,xyz,size,mat,r=.025,rot=(0,0,0),parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz)
    bpy.context.object.dimensions=size
    return finish(name,mat,r,rot,parent)
def disk(name,xyz,radius,width,mat,rot=(0,pi/2,0),parent=None,b=.015):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=radius,depth=width,location=xyz)
    return finish(name,mat,b,rot,parent)
def export(name):
    bpy.context.view_layer.update()
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
    points=[o.matrix_world@Vector(v) for o in meshes for v in o.bound_box]
    lo=[round(min(p[i] for p in points),3) for i in range(3)]
    hi=[round(max(p[i] for p in points),3) for i in range(3)]
    print('Part count',len(meshes),'bounds',lo,hi)
    assert all(min(o.dimensions)>0 for o in meshes)
    if name=='Sprint':
        assert abs(lo[2])<.002 and hi[0]<1.4 and hi[2]<1.75
    bpy.ops.wm.save_as_mainfile(filepath=str(root.parent/(name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_apply=True,export_yup=True,export_cameras=False,export_lights=False)
def wheels(radius=.405):
    for s,side in [(-1,'L'),(1,'R')]:
        for j,end in [(-1,'Rear'),(1,'Front')]:
            hub=pivot('Wheel_'+end+side,(s*1.02,j*1.35,radius))
            disk('Slick',(0,0,0),radius,.36,rubber,parent=hub,b=.048)
            disk('Machined lip',(s*.177,0,0),radius*.771,.034,steel,parent=hub)
            disk('Inlay',(s*.192,0,0),radius*.69,.035,coal,parent=hub)
            for k in range(5):
                a=k*pi*2/5
                box('Spoke',(s*.216,.159*cos(a),.159*sin(a)),(.036,.274,.086),steel,.009,(a,0,0),hub)
            disk('Lock',(s*.23,0,0),.083,.046,red,parent=hub)
def panel(name,x,thick,profile,mat,bevel=.014):
    # Extrude a hand-drawn side elevation; all wheel openings are real cutouts.
    n=len(profile)
    vs=[(xx,y,z) for xx in (x-thick/2,x+thick/2) for y,z in profile]
    fs=[list(reversed(range(n))),list(range(n,2*n))]
    fs.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
    me=bpy.data.meshes.new(name)
    me.from_pydata(vs,[],fs)
    import bmesh
    bm=bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    o=bpy.data.objects.new(name,me)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o
    return finish(name,mat,bevel,(0,0,0),None)
def led(name,col,power):
    m=paint(name,col,.2)
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Emission Color'].default_value=(*col,1)
    bs.inputs['Emission Strength'].default_value=power
    return m
def sprint():
    reset()
    palette()
    scarlet=led('Brake',(1,.004,.002),1.32)
    fire=led('Heart',(1,.132,.017),2.2)
    lamp=led('LED',(.51,.89,1),2.5)
    wheels(.437)
    box('Carbon tray',(0,-.02,.259),(1.71,4.59,.202),coal,.046)
    box('Spine',(0,0,.587),(1.662,4.53,.635),shell,.063)
    box('Front air dam',(0,2.214,.224),(2.391,.35,.103),coal)
    box('Grille',(0,2.258,.443),(1.51,.124,.267),rubber)
    for i in range(3):
        box('Grille louvre',(0,2.328,.369+.077*i),(1.395,.03,.025),coal,.006)
    box('Bonnet',(0,1.506,.835),(1.7,1.583,.174),shell,.046,(-.124,0,0))
    # Trapezoid canopy with a stepped side seal and sloping pillars.
    panel('Canopy',0,1.81,[(-1.575,.90),(1.197,.88),(.312,1.428),(-.696,1.428)],glass,.058)
    box('Targa roof',(0,-.197,1.422),(1.85,1.118,.092),shell,.046)
    box('Engine lid',(0,-1.776,.92),(2.26,1.09,.192),shell,.04)
    box('Transom',(0,-2.296,.772),(2.39,.144,.379),coal,.037)
    box('Bumper rail',(0,-2.246,.488),(2.36,.22,.24),shell,.027)
    box('Rear splitter',(0,-2.263,.265),(2.417,.305,.185),coal)
    box('Competition plate',(0,-2.387,.681),(.557,.054,.204),rubber,.011)
    for i,digit in enumerate(['111101110101111','111100100100111','111101101101111','111001010010010']):
        for k,v in enumerate(digit):
            if v=='1':
                box('Plate glyph',((i-1.5)*.112+(k%3-1)*.024,-2.416,.682+(2-k//3)*.024),(.024,.009,.024),shell,.002)
    for n in range(-3,4):
        box('Diffuser vane',(n*.191,-2.373,.245),(.043,.212,.205),rubber,.009,(-.22,0,0))
    for s in (-1,1):
        x=s*1.003
        box('Side skirt',(x,0,.26),(.319,1.75,.152),coal)
        box('Redline',(x,0,.364),(.335,1.724,.099),red,.013)
        box('Door',(x,0,.697),(.276,1.708,.568),shell,.038)
        panel('Speed block',s*1.144,.025,[(-.768,.54),(.69,.54),(.69,.683),(-.571,.792)],red)
        panel('Side duct',s*1.161,.031,[(-.796,.449),(-.489,.449),(-.719,.791),(-.8,.791)],coal)
        box('Latch',(s*1.151,-.437,.866),(.027,.213,.041),steel,.007)
        box('Mirror stalk',(s*.997,.591,1.011),(.284,.071,.097),coal)
        box('Mirror shell',(s*1.161,.578,1.081),(.226,.231,.153),red,.042)
        box('Mirror',(s*1.16,.464,1.079),(.17,.019,.089),steel,.008)
        panel('Sail',s*.904,.087,[(-1.659,.949),(-.554,.949),(-.604,1.431),(-.78,1.431)],shell)
        panel('A pillar',s*.899,.05,[(.954,.943),(1.104,.943),(.349,1.427),(.242,1.427)],coal)
        for j in (-1,1):
            z=1.084 if j<0 else 1.018
            rim=[(.794,.302),(.794,.602),(.969,.882),(1.08,.941),(1.618,.941),(1.876,.648),(1.876,.302),(2.292,.302),(2.292,.828),(1.852,z),(.803,z)]
            panel('Flared arch',s*(1.029 if j<0 else 1.006),.422,[(j*y,h) for y,h in rim],shell,.023)
            for k in range(3):
                if j<0:box('Square deck boss',(x,-1.117-k*.244,z+.014),(.159,.151,.049),shell,.012)
                else:box('Extractor',(x,1.001+k*.116,z+.003),(.222,.059,.023),coal,.006)
        box('Hood scoop',(s*.584,1.44,.941),(.206,.455,.04),coal,.014,(-.124,0,0))
        box('Lamp pocket',(s*.906,2.293,.726),(.557,.098,.183),coal)
        box('Light guide',(s*.915,2.349,.754),(.477,.037,.061),lamp,.011)
        box('Intake',(s*.979,2.306,.444),(.379,.118,.222),rubber)
        box('Fang',(s*1.193,2.248,.339),(.054,.269,.292),red)
        box('Wing upright',(s*.772,-2.017,1.156),(.088,.251,.374),coal,.014,(.27,0,0))
        box('End plate',(s*1.178,-2.057,1.325),(.075,.509,.196),coal)
        box('Red pin',(s*1.218,-2.057,1.337),(.01,.389,.049),red,.004)
        box('Light blade',(s*.837,-2.383,.797),(.636,.103,.194),scarlet,.021)
        for k in range(3):
            box('Light cell',(s*(.645+k*.191),-2.438,.798),(.167,.018,.107),fire,.009)
        box('Tail trim',(s*.927,-2.372,.488),(.474,.055,.202),coal,.01)
        disk('Pipe',(s*.885,-2.411,.33),.131,.193,steel,(pi/2,0,0))
        disk('Liner',(s*.885,-2.514,.33),.094,.026,rubber,(pi/2,0,0))
        for y,z,length,tilt in [(1.508,.929,1.578,-.124),(-.20,1.476,1.065,0),(-1.912,1.023,.81,0),(-2.363,.484,.219,pi/2)]:
            box('Rally stripe',(s*.163,y,z),(.254,length,.021),red,.008,(tilt,0,0))
    box('Aerofoil',(0,-2.052,1.316),(2.39,.345,.101),coal,.02,(-.09,0,0))
    box('Gurney flap',(0,-2.224,1.348),(2.334,.039,.1),coal,.01)
    export('Sprint')
if __name__=='__main__': sprint()