"""Generate the studio from an empty background Blender session.
Run blender --background --factory-startup --python studio/build.py
"""
import bpy, bmesh, math, random, sys, traceback
from pathlib import Path
from math import sin, cos, pi, radians as rad
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

root = Path(__file__).resolve().parents[1]
out = root / 'public' / 'studio'
out.mkdir(exist_ok=True)
log = root / '.local-debug'
log.mkdir(exist_ok=True)
def note(msg):
    with (log / 'studio.log').open('a') as f:
        print(msg, file=f)
note('Start')
assert bpy.app.background
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.scale_length = .5
random.seed(44)
pick = random.choice
materials = {}
def mat(hexcode, rough=.53, metal=0, glow=0):
    if hexcode in materials:
        return materials[hexcode]
    color = tuple(((int(hexcode[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
    m = bpy.data.materials.new(hexcode)
    m.use_nodes=True
    m.diffuse_color=color
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=color
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if glow:
        bs.inputs['Emission Color'].default_value=color
        bs.inputs['Emission Strength'].default_value=glow
    materials[hexcode]=m
    return m
cream='eedebf'
white='fff4df'
bone='d4c09c'
walnut='86442a'
amber='cd8248'
oak='e4a464'
orange='ef561b'
rust='ba3d13'
olive='60673b'
green='374937'
black='222627'
ink='111b1d'
brass='c99043'
steel='a9aaa0'
glass='9dcec7'
red='a43018'
mat(steel,.23,.66)
mat(brass,.29,.47)
mat('ffbc54',.38,0,1.8)
mat('ffedbd',.5,0,1.6)
mat('ff8532',.3,0,.6)
mat(orange,.33)
mat(ink,.26)
group='Room'
parts={}
def make(mesh,pos,c,b=0,r=(0,0,0),seg=2):
    ob=bpy.data.objects.new('Part',mesh)
    scene.collection.objects.link(ob)
    ob.location=pos
    ob.rotation_euler=tuple(rad(v) for v in r)
    ob.data.materials.append(mat(c))
    if b:
        mod=ob.modifiers.new('Machined edges','BEVEL')
        mod.width=b
        mod.segments=seg
        mod.harden_normals=True
        mod.limit_method='ANGLE'
        mod.angle_limit=.54
    parts.setdefault(group,[]).append(ob)
    return ob
def prim(bm,*args):
    mesh=bpy.data.meshes.new('Body')
    bm.to_mesh(mesh)
    bm.free()
    return make(mesh,*args)
def box(x,y,z,w,d,h,c,b=.015,r=(0,0,0),seg=2):
    bm=bmesh.new()
    bmesh.ops.create_cube(bm,size=1, matrix=Matrix.Diagonal((w,d,h,1)))
    return prim(bm,(x,y,z),c,min(b,min(w,d,h)*.48),r,seg)
def cyl(x,y,z,a,h,c,r=(0,0,0),top=None,n=20,b=.006):
    bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=a,radius2=a if top is None else top,depth=h)
    return prim(bm,(x,y,z),c,b,r)
def ball(x,y,z,w,d,h,c,r=(0,0,0),n=14):
    bm=bmesh.new()
    bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=8,radius=1,matrix=Matrix.Diagonal((w,d,h,1)))
    ob=prim(bm,(x,y,z),c,0,r)
    for f in ob.data.polygons:f.use_smooth=True
    return ob
def rod(p,q,a,c,n=10):
    v=Vector(q)-Vector(p)
    ob=cyl(*((Vector(q)+Vector(p))*.5),a,v.length,c,n=n,b=0)
    ob.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    return ob
def cable(points,a,c):
    data=bpy.data.curves.new('Cord','CURVE')
    data.dimensions='3D'
    data.bevel_depth=a
    data.bevel_resolution=1
    data.resolution_u=5
    line=data.splines.new('BEZIER')
    line.bezier_points.add(len(points)-1)
    for p,pos in zip(line.bezier_points,points):
        p.co=pos
        p.handle_left_type='AUTO'
        p.handle_right_type='AUTO'
    make(data,(0,0,0),c)
def book(x,y,z,w,d,h,c):
    box(x,y,z+h*.5,w,d,h,c,.012)
    for i in [.14,.19,.84]:
        box(x,y-d*.5-.003,z+h*i,.8*w,.008,.014,cream,0)
def plant(x,y,z,s,pot):
    cyl(x,y,z+.23*s,.2*s,.46*s,pot,top=.275*s)
    cyl(x,y,z+.44*s,.287*s,.068*s,pot)
    cyl(x,y,z+.478*s,.252*s,.012*s,'55311c')
    for i in range(13):
        t=i*2.4
        dst=s*(.19+.19*(i%4)/3)
        height=s*(1.68-.072*i)
        tip=Vector((x+cos(t)*dst,y+sin(t)*dst,z+height))
        start=(x+.06*s*cos(t),y+.06*s*sin(t),z+.45*s)
        rod(start,tip,.012*s,green,7)
        size=(.16+i%3*.04)*s
        leaf=ball(*tip,size*.64,size*.19,size*1.5,pick([olive,'4d692d','769636','96a842',green]))
        leaf.rotation_euler=Vector((cos(t)*.82,sin(t)*.82,1)).to_track_quat('Z','Y').to_euler()

# Floating plinth, alternating oak boards and a woven mat
box(0,0,-.21,6.56,5.06,.34,walnut,.085,seg=4)
box(0,0,-.39,6.31,4.81,.07,black,.034)
for i in range(17):
    box(0,-2.37+i*.295,-.046,6.48,.29,.092,pick([amber,'c37742','d48b50','ce7e47','d88c50']),.009)
box(.28,-1.09,.014,3.94,2.35,.029,'c4ab7a')
box(.28,-1.09,.031,3.76,2.21,.012,cream)
for side in (-1,1):
    for off in (0,.09,.15):
        box(.28,-1.09+(1.04-off)*side,.04,3.7,.024,.006,rust,0)
    for j in range(42):
        box(.28+side*2,-2.212+j*.055,.018,.108,.026,.019,bone,0)
for i in range(11):
    box(-1.37+.32*i,-1.93,.041,.106,.106,.008,amber,0,(0,0,45))

# Corner walls and deep window reveal
wall='ebd7b7'
box(0,2.395,2.19,6.48,.23,4.42,wall,.044)
for y,d in [(-2.17,.68),(1.71,1.35)]:
    box(-3.125,y,2.19,.23,d,4.42,olive,.035)
box(-3.125,-.394,.695,.23,2.89,1.42,olive)
box(-3.125,-.394,4.15,.23,2.89,.5,olive)
box(-3.12,-.03,4.42,.27,5,.085,walnut)
box(.1,2.4,4.42,6.3,.27,.085,walnut)
box(-2.98,-.11,.135,.1,4.78,.27,walnut)
box(.1,2.24,.135,6.3,.1,.27,walnut)
for y in (-1.84,-.41,1.02):
    box(-3,y,2.65,.19,.09,2.58,cream)
for z in (1.41,2.67,3.92):
    box(-3,-.41,z,.19,2.96,.09,cream)
box(-2.985,-.41,1.39,.54,3.08,.11,oak)
box(-3.19,-.41,2.65,.022,2.89,2.52,'ffedbd')
for i in range(8):
    box(-2.88,-.41,3.93-i*.108,.172,3.02,.033,oak,.009,(0,-24,0))
for y in (-1.65,.84):
    rod((-2.85,y,3.96),(-2.85,y,3.1),.01,bone)
rod((-2.82,-1.81,3.94),(-2.82,-1.81,2.45),.012,white)
ball(-2.82,-1.81,2.43,.035,.035,.055,walnut)
plant(-2.55,-1.84,0,1.43,cream)
plant(-2.86,.6,1.45,.53,orange)

# Wall rail, shelf, books, camera and pot
box(-.95,2,3.48,3.87,.53,.1,amber,.023)
for x in (-2.53,.67):
    box(x,2.21,3.28,.055,.12,.4,black)
    rod((x,2.19,3.14),(x,1.8,3.45),.028,black)
for i in range(9):
    book(-1.96+.13*i,2,3.53,.125,.36,pick([.53,.66,.49,.59]),pick([cream,orange,black,olive,'648382',walnut]))
plant(.52,2,3.535,.6,cream)
box(-.33,1.99,3.726,.59,.3,.38,black,.037)
box(-.33,1.99,3.9,.58,.3,.073,steel)
box(-.34,2,3.97,.19,.19,.095,black)
for y,a,c in ((1.79,.14,steel),(1.72,.119,black),(1.665,.09,'395051')):
    cyl(-.34,y,3.72,a,.075,c,(90,0,0))
group='Memory'
box(1.57,2.23,2.89,1.87,.09,1.27,walnut,.04)
box(1.57,2.17,2.89,1.77,.044,1.17,'bb7e49')
for i,(x,z,a,c) in enumerate([(1,3.05,8,cream),(1.5,3.09,-5,white),(2.04,2.96,9,'ffce75'),(1.28,2.59,-7,'ffb43a'),(1.88,2.56,3,white)]):
    box(x,2.12-i*.009,z,.39,.02,.4,c,.008,(0,a,0))
    if i in (0,2):
        box(x,2.104-i*.009,z+.02,.325,.015,.264,green,.003,(0,a,0))
        cyl(x+.06,2.09-i*.009,z+.06,.055,.012,orange,(90,0,0))
    else:
        for j in range(3):
            box(x,2.102-i*.009,z+.057-j*.058,.24-j*.025,.012,.015,walnut,0,(0,a,0))
    ball(x,2.071-i*.009,z+.15,.038,.035,.038,red)
# Mechanical wall clock
group='Room'
for y,a,c in [(2.2,.42,black),(2.124,.374,cream)]:
    cyl(2.55,y,3.79,a,.09,c,(90,0,0),n=44,b=.016)
for j in range(12):
    t=j*pi/6
    box(2.55+.309*sin(t),2.07,3.79+.309*cos(t),.023,.016,.054,black,0,(0,30*j,0))
for deg,l in [(60,.265),(-60,.2)]:
    rod((2.55,2.04,3.79),(2.55+l*sin(rad(deg)),2.04,3.79+l*cos(rad(deg))),.017,black)
ball(2.55,2.02,3.79,.037,.03,.037,orange)

# Writing desk
box(-.57,.94,1.5,4.32,1.82,.165,amber,.044,seg=3)
box(-.57,.94,1.397,4.25,1.72,.05,walnut)
for x in (-2.47,1.32):
    for y in (.24,1.65):
        box(x,y,.7,.135,.135,1.4,black)
    box(x,.94,.118,.14,1.56,.095,black)
box(-.61,1.65,.83,3.71,.12,.16,walnut)
box(-.33,.57,1.595,2.09,.97,.025,green)
# CRT and controls
group='Monitor'
box(-.52,1.24,1.675,1.39,.79,.185,bone,.074)
box(-.52,1.27,2.316,1.69,.91,1.19,cream,.119,seg=5)
box(-.52,.825,2.316,1.72,.26,1.18,white,.09,seg=4)
box(-.634,.682,2.33,1.32,.084,.969,black,.042,seg=4)
box(-.634,.637,2.33,1.197,.045,.852,ink,.022,seg=4)
for sign in (-1,1):
    for j in (-1,1):
        rod((-.634+sign*.384,.599,2.33),(-.634+sign*.186,.599,2.33+j*.149),.032,'ff8532')
rod((-.7,.599,2.1),(-.568,.599,2.56),.031,'ff8532')
for z in [2.63,2.42]:
    cyl(.167,.667,z,.073,.087,black,(90,0,0))
    box(.17,.616,z+.034,.015,.016,.048,white)
for i in range(5):
    box(.16,.681,2.03+i*.044,.132,.034,.017,walnut)
for i in range(10):
    box(.326,1.03+i*.046,2.44,.018,.019,.52,black,.003)
ball(.166,.68,1.92,.028,.03,.026,'ffbc54')
box(-.52,.336,1.64,1.27,.431,.085,bone,.034)
for j in range(4):
    for i in range(14):
        if j==0 and 3<i<10:continue
        box(-1.096+i*.088,.194+j*.092,1.702,.079,.081,.05,orange if (i==13 or (i==0 and j==3)) else white,.009)
box(-.526,.194,1.702,.537,.081,.05,white)
ball(.325,.32,1.664,.095,.148,.072,cream)
cable([(.326,.41,1.642),(.39,.6,1.61),(.414,1.25,1.6),(.15,1.53,1.71)],.015,black)
# Folding work light
group='Lamp'
cyl(-2.075,1.25,1.64,.29,.11,black)
for off in (-.047,.047):
    rod((-2.075+off,1.25,1.7),(-2.39+off,1.22,2.55),.024,black)
    rod((-2.39,1.22+off,2.55),(-1.74,1+off,3.165),.024,black)
for p in [(-2.075,1.25,1.743),(-2.39,1.22,2.55),(-1.74,1,3.165)]:
    cyl(*p,.085,.16,brass,(90,0,0))
    cyl(p[0],p[1]-.08,p[2],.047,.032,black,(90,0,0))
cyl(-1.675,.95,3.018,.262,.31,orange,(23,-25,0),top=.112,n=32)
cyl(-1.606,.886,2.88,.232,.026,'ffedbd',(23,-25,0),n=32)
# Telephone and coiled cord
group='Phone'
box(-1.955,.385,1.68,.66,.486,.19,olive,.059)
for j in range(3):
    for i in range(4):
        box(-2.09+i*.086,.213+j*.072,1.792,.061,.051,.04,orange if i==3 else cream,.009)
cable([(-2.29,.38,1.72)]+[(-2.36+.038*cos(i*1.1),.45+.007*i,1.675+.036*sin(i*1.1)) for i in range(50)]+[(-2.174,.572,1.858)],.015,black)
group='Receiver'
box(-1.955,.539,1.911,.7,.14,.13,green,.063,seg=4)
for x in [-2.217,-1.693]:
    cyl(x,.539,1.86,.119,.17,green,top=.092,b=.022)
# Server rack
group='Server'
box(-1.977,.779,.67,.819,.94,1.324,black,.055)
for i in range(5):
    group='Module'+str(i)
    z=1.151-i*.244
    box(-1.977,.315,z,.745,.105,.214,'495052',.019)
    for j in range(8):
        box(-2.246+j*.045,.257,z,.027,.025,.125,ink,.004)
    for j in range(2):
        ball(-1.77+.079*j,.256,z,.019,.023,.02,'ffbc54' if i==j else '9dc791')
# QA press
group='Tester'
box(1.042,1.002,1.684,.77,.687,.20,olive,.04)
for x in (.762,1.325):
    cyl(x,1.145,2.135,.036,.77,steel)
    cyl(x,1.145,1.806,.061,.074,black)
box(1.042,1.053,2.484,.7,.388,.148,orange,.028)
box(1.042,.899,1.814,.344,.262,.067,black)
box(1.042,.899,1.881,.202,.2,.072,'ffbc54')
for i in range(3):ball(.91+i*.133,.649,1.69,.026,.03,.026,'ffbc54')
group='Probe'
cyl(1.042,.903,2.387,.047,.421,steel)
cyl(1.042,.903,2.171,.084,.071,black)
# ID resting near the keyboard
group='Pass'
box(1.012,.31,1.613,.496,.289,.037,white)
box(.89,.31,1.638,.153,.197,.016,olive)
for i in range(3):box(1.107,.25+i*.053,1.638,.161,.017,.012,black)
cable([(1.26,.31,1.629),(1.42,.38,1.62),(1.44,.05,1.6),(1.442,-.062,1.21),(1.301,-.07,.92),(1.246,-.06,1.14),(1.284,.01,1.551),(1.26,.31,1.629)],.023,orange)
# Filing cabinet, three suspended file drawers, sliding brass pulls
group='Cabinet'
for x in [1.995,2.928]:
    for y in (.22,1.238):
        cyl(x,y,.095,.065,.19,black)
box(2.462,.725,.202,1.267,1.36,.115,rust)
box(2.462,1.353,1.039,1.266,.108,1.72,orange)
for x in (1.868,3.056):box(x,.711,1.045,.093,1.34,1.71,orange,.027)
box(2.462,.719,1.905,1.27,1.376,.13,orange,.047)
for i in range(3):
    z=1.574-i*.529
    group='Drawer'+str(i)
    box(2.462,.054,z,1.074,.108,.506,orange,.024)
    box(2.462,.636,z-.215,1.054,1.08,.055,red)
    for x in (1.951,2.973):
        box(x,.633,z-.075,.035,1.12,.28,rust)
        box(x,.636,z-.034,.052,1.121,.048,steel)
    for x in [2.279,2.645]:box(x,-.063,z-.072,.053,.145,.078,brass)
    box(2.462,-.127,z-.076,.425,.062,.073,black)
    box(2.462,-.009,z+.104,.566,.032,.151,brass)
    box(2.462,-.031,z+.103,.5,.018,.094,white)
    for j in range(2):box(2.46,-.044,z+.122-j*.035,.342-.08*j,.009,.012,walnut,0)
    for j in range(6):
        if j==2:group='Folder'+str(i)
        box(2.462,.231+j*.141,z,.932,.093,.407,[bone,olive,cream,amber,bone,white][j])
        box(2.158+j%3*.29,.231+j*.141,z+.212,.255,.095,.05,cream)
        group='Drawer'+str(i)
group='Printer'
box(2.447,.833,2.152,1.06,.926,.368,cream,.057)
box(2.447,.841,2.376,1.055,.917,.094,black,.04)
box(2.447,.871,2.44,1.046,.891,.08,bone,.03)
box(2.444,.369,2.121,.873,.071,.115,ink)
box(2.444,.254,2.056,.87,.332,.038,black)
box(2.845,.366,2.26,.136,.055,.065,orange)
group='Paper'
box(2.445,.219,2.124,.762,.39,.012,white,.002)
for j in range(3):box(2.4,.071+j*.07,2.135,.523-j*.089,.016,.005,black,0)
# Round reading stool on casters
group='Chair'
cx,cy=.266,-1.187
for j in range(5):
    a=j*2*pi/5
    x=cx+.58*cos(a)
    y=cy+.58*sin(a)
    rod((cx,cy,.303),(x,y,.216),.044,black)
    cyl(x,y,.138,.091,.09,black,(90,0,72*j))
cyl(cx,cy,.524,.101,.569,black)
cyl(cx,cy,.654,.068,.427,steel)
box(cx,cy,.851,.94,.88,.132,walnut,.065,seg=3)
box(cx,cy,.949,1.028,.997,.185,olive,.092,seg=5)
for x in [cx-.34,cx+.34]:
    cable([(x,cy,.79),(x,cy-.46,.798),(x,cy-.553,1.05),(x,cy-.635,1.64)],.042,black)
box(cx,cy-.593,1.61,1.037,.152,.566,olive,.073,(9,0,0),seg=5)
for x in [cx-.34,cx+.34]:
    cyl(x,cy-.685,1.627,.038,.032,brass,(90,0,0))
# Model plinth on a low round side table to the right
group='Tray'
tx,ty=2.36,-1.534
for i in range(3):
    a=2*pi*i/3
    rod((tx+.485*cos(a),ty+.485*sin(a),.038),(tx+.363*cos(a),ty+.363*sin(a),.72),.056,walnut)
cyl(tx,ty,.74,.665,.12,amber,n=40,b=.028)
cyl(tx,ty,.819,.581,.061,green,n=40,b=.022)
group='Landscape'
cyl(tx,ty,.864,.54,.046,'519994',n=42)
for x,y,h,a in [(-.187,.086,.392,.314),(.17,.122,.277,.311),(-.053,-.166,.18,.243)]:
    cyl(tx+x,ty+y,.884+h*.46,a,h,olive,top=.053,n=9)
    cyl(tx+x,ty+y,.883+h*.87,a*.414,h*.269,'a6ab59',top=.044,n=9)
def hut(x,y,z,s):
    box(x,y,z+s*.09,s*.26,s*.242,s*.18,cream,.008)
    for j in [-1,1]:
        box(x+.083*j*s,y,z+.223*s,.211*s,.325*s,.037*s,orange,.005,(0,35*j,0))
        box(x+j*.069*s,y-.124*s,z+.096*s,s*.052,.012,s*.075,ink,.002)
hut(tx+.201,ty-.167,.902,.596)
for i in range(7):
    x=tx+sin(i*1.72)*.387
    y=ty+cos(i*1.72)*.356
    cyl(x,y,.962,.078,.209,green,top=.006,n=7)
group='House'
cyl(tx,ty,.869,.536,.065,olive,n=36)
hut(tx,ty,.895,2.24)
group='Classroom'
cyl(tx,ty,.869,.536,.065,bone,n=36)
box(tx,ty+.241,1.152,.676,.052,.4,green)
for i in range(3):
    for j in range(2):box(tx+(i-1)*.226,ty-.204+j*.2,.999,.193,.12,.198,walnut)

# Merge geometry by independently moving assembly. A single shared vertex color
# material keeps each assembly a single draw call in the browser.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
objects={}
for name,items in parts.items():
    combined=bmesh.new()
    palette=[]
    for ob in items:
        ev=ob.evaluated_get(deps)
        m=ev.to_mesh()
        for poly in m.polygons:poly.material_index=0
        c=ob.data.materials[0]
        if c not in palette:palette.append(c)
        m.transform(ob.matrix_world)
        for p in m.polygons:p.material_index=palette.index(c)
        combined.from_mesh(m)
        ev.to_mesh_clear()
    mesh=bpy.data.meshes.new(name)
    combined.to_mesh(mesh)
    combined.free()
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    objects[name]=obj
    for c in palette:mesh.materials.append(c)
    for ob in items:bpy.data.objects.remove(ob,do_unlink=True)
    note(name+' '+str(len(items))+' parts')
objects['House'].hide_render=objects['Classroom'].hide_render=True
objects['House'].hide_set(True)
objects['Classroom'].hide_set(True)
def face(ob,target):
    ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.objects.new('Studio camera',bpy.data.cameras.new('Ortho'))
scene.collection.objects.link(cam)
cam.data.type='ORTHO'
cam.data.ortho_scale=9
cam.location=(6.55,-11.85,8.69)
face(cam,(0,0,1.89))
scene.camera=cam
def light(name,pos,power,size,color,target):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=power
    data.shape='DISK'
    data.size=size
    data.color=color
    ob=bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    ob.location=pos
    face(ob,target)
light('Skylight',(-3,-4,8),970,4,(1,.88,.73),(0,0,1))
light('Softbox',(5,-3,5.5),560,5,(1,.95,.89),(0,0,1))
light('Window',(-2.7,-.32,2.7),182,2.2,(1,.78,.46),(1,0,1.22))
light('Task lamp',(-1.59,.88,2.8),21,.41,(1,.59,.23),(-1.41,.66,1.6))
scene.world=bpy.data.worlds.new('Studio light')
scene.world.color=(.4,.41,.45)
scene.render.engine='CYCLES'
scene.cycles.samples=10
scene.cycles.max_bounces=4
scene.cycles.use_denoising=True
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.resolution_x=scene.render.resolution_y=1240
scene.render.resolution_percentage=100
scene.render.filepath=str(log/'studio.png')
scene.render.threads_mode='FIXED'
scene.render.threads=6
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'studio'/'workshop.blend'),compress=True)
note('Blend saved')
# Preserve original shader materials in the editable source and render.
def occlusion_sampler():
    # Trace short rays against static surfaces. Exclude moving parts so
    # opening a drawer cannot leave a dark imprint on the other folders.
    vertices, faces = [], []
    for name, obj in objects.items():
        if name not in ('Room','Lamp','Monitor','Phone','Cabinet','Printer','Server','Tray','Memory','Tester'):
            continue
        start=len(vertices)
        vertices.extend(v.co.copy() for v in obj.data.vertices)
        faces.extend([[start+i for i in p.vertices] for p in obj.data.polygons])
    tree=BVHTree.FromPolygons(vertices,faces)
    directions=[]
    for j in range(32):
        z=1-2*(j+.5)/32
        r=(1-z*z)**.5
        directions.append(Vector((r*cos(j*2.39996),r*sin(j*2.39996),z)))
    def sample(co,normal):
        origin=co+normal*.004
        total=shade=0.
        for d in directions:
            w=normal.dot(d)
            if w<=0:continue
            total+=w
            dist=tree.ray_cast(origin,d,.49)[3]
            if dist is not None:shade+=w*(1-dist/.49)
        return 1-.59*shade/max(total,.01)
    return sample
def export():
    shared=mat('ffffff')
    sample=occlusion_sampler()
    for obj in objects.values():
        mesh=obj.data
        color=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
        factors=[sample(v.co,v.normal) for v in mesh.vertices]
        for p in mesh.polygons:
            rgba=mesh.materials[p.material_index].diffuse_color
            for loop in p.loop_indices:
                shade=factors[mesh.loops[loop].vertex_index]
                color.data[loop].color=(*(c*shade for c in rgba[:3]),1)
        mesh.materials.clear()
        mesh.materials.append(shared)
        obj.hide_set(False)
        obj.hide_render=False
    bpy.ops.export_scene.gltf(filepath=str(log/'studio.glb'),export_format='GLB',export_vertex_color='ACTIVE',export_cameras=False,export_lights=False,export_texcoords=False,export_animations=False,export_yup=True)
    note('GLB saved')
try:
    bpy.ops.render.render(write_still=True)
    note('Poster saved')
    export()
except Exception:
    note(traceback.format_exc())
    raise
