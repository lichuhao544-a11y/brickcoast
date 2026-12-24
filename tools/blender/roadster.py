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
            disk('Machined lip',(s*.177,0,0),radius*.71,.034,steel,parent=hub)
            disk('Inlay',(s*.192,0,0),radius*.60,.035,coal,parent=hub)
            for k in range(6):
                a=k*pi/3
                box('Spoke',(s*.216,.134*cos(a),.134*sin(a)),(.036,.19,.065),shell,.009,(a,0,0),hub)
            disk('Lock',(s*.23,0,0),.083,.046,red,parent=hub)
def sprint():
    reset()
    palette()
    wheels()
    box('Floor',(0,0,.34),(1.73,4.43,.24),coal,.065)
    box('Tub',(0,0,.63),(1.69,4.36,.51),shell,.085)
    box('Nose splitter',(0,2.14,.28),(2.19,.32,.115),coal)
    box('Hood',(0,1.36,.84),(1.72,1.66,.21),shell,.055,(-.11,0,0))
    box('Carbon intake',(0,2.19,.53),(1.46,.09,.22),coal)
    box('Cabin',(0,-.16,1.12),(1.79,1.79,.59),glass,.15)
    box('Raked windshield',(0,.675,1.15),(1.7,.35,.73),glass,.064,(.71,0,0))
    box('Rear window',(0,-1.035,1.14),(1.72,.44,.7),glass,.065,(-.72,0,0))
    box('Roof',(0,-.195,1.426),(1.78,1.38,.124),shell,.07)
    box('Rear deck',(0,-1.69,.92),(2.24,1.11,.215),shell,.05)
    box('Taillight surround',(0,-2.216,.76),(2.2,.126,.36),coal,.045)
    box('Lower valance',(0,-2.185,.495),(2.22,.23,.2),shell,.035)
    box('Diffuser',(0,-2.214,.306),(2.09,.22,.18),coal)
    box('Rear plate',(0,-2.318,.583),(.54,.04,.16),amber,.012)
    for n in range(-3,4):
        box('Plate ink',(n*.055,-2.342,.582),(.024,.009,.085 if n%2 else .061),coal,.003)
        box('Air fin',(n*.185,-2.317,.303),(.045,.114,.16),rubber,.009)
    for s in (-1,1):
        x=s*.988
        box('Sill',(x,0,.36),(.29,1.8,.19),red)
        box('Door',(x,0,.717),(.26,1.77,.55),shell,.046)
        box('Flank slash',(s*1.123,-.39,.672),(.026,.63,.27),red,.01,(-.34,0,0))
        box('Mirror stem',(s*.97,.503,1.056),(.26,.084,.09),coal)
        box('Aero mirror',(s*1.146,.5,1.105),(.229,.27,.145),red,.044)
        for j in (-1,1):
            box('Fender',(x,j*1.34,.931),(.42,1.12,.19),shell,.05)
            box('Bumper end',(x,j*2.01,.617),(.364,.412,.543),shell,.04)
            for k in range(3):
                box('Square stud',(x,j*(1.05+k*.27),1.037),(.17,.175,.055),shell,.014)
        box('Lens socket',(s*.84,2.191,.754),(.56,.075,.177),coal)
        box('Daylight',(s*.84,2.234,.76),(.466,.047,.087),ice,.012)
        box('Deck bracket',(s*.698,-1.948,1.096),(.068,.227,.256),coal)
        box('Wing tip',(s*1.144,-1.96,1.238),(.078,.48,.212),red)
        box('Tail bar',(s*.72,-2.297,.784),(.762,.087,.14),red,.024)
        for k in range(3):
            box('Tail flute',(s*(.49+k*.216),-2.348,.796),(.136,.023,.076),amber,.008)
        disk('Exhaust',(s*.841,-2.305,.35),.105,.166,steel,(pi/2,0,0))
        disk('Pipe liner',(s*.841,-2.394,.35),.072,.02,rubber,(pi/2,0,0))
        for y,z,length,tilt in [(1.363,.952,1.653,-.11),(-.192,1.498,1.34,0),(-1.73,1.04,.94,0)]:
            box('Twin racing stripes',(s*.163,y,z),(.253,length,.029),red,.009,(tilt,0,0))
    box('Wing',(0,-1.965,1.219),(2.3,.372,.081),red,.03)
    box('Wing edge',(0,-2.137,1.239),(2.21,.066,.076),coal,.015)
    export('Sprint')
if __name__=='__main__': sprint()
