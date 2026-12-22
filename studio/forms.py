"""Small-scale machined parts for interactive edits in the current scene."""
import bmesh, random, math
from math import sin, cos, pi, radians as rad
from mathutils import Vector, Matrix
scene = bpy.context.scene
studio = bpy.data.collections["Studio Imam"]
anchor = bpy.data.objects["Room"].location.copy()
assert bpy.context.mode=='OBJECT'
pick = random.Random(44).choice
materials = {m.name.removeprefix('MAT_Studio_'): m for m in bpy.data.materials}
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
    ob=bpy.data.objects.new('SM_'+group,mesh)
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


def assemble():
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    for name,items in parts.items():
        merged=bmesh.new()
        palette=[]
        for ob in items:
            ev=ob.evaluated_get(deps)
            mesh=ev.to_mesh()
            c=ob.data.materials[0]
            if c not in palette:palette.append(c)
            for p in mesh.polygons:p.material_index=palette.index(c)
            mesh.transform(ob.matrix_world)
            merged.from_mesh(mesh)
            ev.to_mesh_clear()
        data=bpy.data.meshes.new("SM_"+name)
        merged.to_mesh(data)
        merged.free()
        for c in palette:data.materials.append(c)
        ob=studio.all_objects.get(name)
        if ob:
            ob.data=data
        else:
            ob=bpy.data.objects.new(name,data)
            studio.children["Perangkat"].objects.link(ob)
            ob.location=anchor
        for temp in items:
            bpy.data.objects.remove(temp,do_unlink=True)
    bpy.context.view_layer.update()
def isolate(name, key):
    mesh=studio.all_objects[name].data
    bm=bmesh.new()
    bm.from_mesh(mesh)
    visited=set()
    remove=[]
    for v in bm.verts:
        if v in visited:continue
        queue=[v]
        island=[]
        while queue:
            node=queue.pop()
            if node in visited:continue
            visited.add(node)
            island.append(node)
            queue.extend(edge.other_vert(node) for edge in node.link_edges)
        lo=[min(v.co[i] for v in island) for i in range(3)]
        hi=[max(v.co[i] for v in island) for i in range(3)]
        x,y,z=[(a+b)/2 for a,b in zip(lo,hi)]
        if key(x,y,z,lo,hi):remove.extend(island)
    bmesh.ops.delete(bm,geom=remove,context='VERTS')
    bm.to_mesh(mesh)
    bm.free()
