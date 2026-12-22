"""Blender Lab, CP24 open. Tailor the existing jersey at the neckline only."""
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import cos, sin, pi
import bpy
import bmesh

root = Path("D:/Keperluan/web-profile")
assert Path(bpy.data.filepath) == root / "studio/Studio-Imam-24.blend"
assert (root/"studio/checkpoints/CP25-jersey-before.blend").exists()
assert bpy.context.mode == "OBJECT" and not bpy.app.is_job_running("RENDER")
studio = bpy.data.collections["Studio Imam"]
shirt = studio.all_objects["Jersey"]
source = bpy.data.meshes["SM_Jersey_24"]
assert studio["edition"] == 24 and len(source.vertices) == 1382
assert shirt.data == source or shirt.data.name.startswith("SM_Jersey_25")
bm = bmesh.new()
bm.from_mesh(source)
v = list(bm.verts)
uv = bm.loops.layers.uv.active
weights = bm.verts.layers.deform.verify()
pin = shirt.vertex_groups["PIN_Cloth"].index

def back(col, layer=0):
    return v[425*layer+col]

def yoke(row,col, layer=0):
    return v[850+126*layer+21*row+col]

def paint(loop,x,y):
    loop[uv].uv=(x/736,1-y/1106)

def cloth(at):
    a = (at.co.x-.174)/.478
    return (max(177,min(557,365+210*a)),714+26*a*a)

# Unpick both top hems. Remove the fabric covering the opening, including
# the underside. The original side seams, lettering and draped sleeves stay.
closed = {back(i,k) for i in range(25) for k in range(2)}
bmesh.ops.delete(bm,geom=[f for f in bm.faces if all(x in closed for x in f.verts)],context='FACES_ONLY')
remove=[yoke(j,i,k) for k in range(2) for j in range(4) for i in range(21) if j==0 or 6<i<14]
bmesh.ops.delete(bm,geom=remove,context='VERTS')
for e in list(bm.edges):
    if not e.link_faces: bm.edges.remove(e)
# Two stitches for each shoulder join the 24-column back to the 20-column
# return, leaving one continuous double-sided boundary at the neck.
def stitch(vertices,smooth=True):
    f=bm.faces.new(vertices)
    f.smooth=smooth
    for l in f.loops: paint(l,*cloth(l.vert))
    return f

shoulder_seams=set()
for side in (-1,1):
    bi=lambda n: 12+side*(12-n)
    yi=lambda n: 10+side*(10-n)
    for k in (0,1):
        j=0
        for i in range(7):
            row=[back(bi(i),k),back(bi(i+1),k)]
            if i!=3:
                row.append(yoke(1,yi(j+1),k))
            row.append(yoke(1,yi(j),k))
            shoulder_seams.add(stitch(row))
            if i!=3:j+=1
    stitch([back(bi(0)),back(bi(0),1),yoke(1,yi(0),1),yoke(1,yi(0))],False)

# Contour follows the chair crest. In each section, specify the stitch line
# on the body and the free, rolled edge. The side arcs rest on the rail.
profile=[
    (0,-1.879,1.944, 0,-1.872,1.988),
    (.041,-1.877,1.948, .036,-1.870,1.991),
    (.082,-1.873,1.955, .071,-1.864,1.998),
    (.121,-1.866,1.968, .104,-1.853,2.011),
    (.155,-1.858,1.987, .129,-1.836,2.030),
    (.181,-1.845,2.011, .145,-1.817,2.044),
    (.198,-1.817,2.032, .154,-1.796,2.052),
    (.204,-1.777,2.038, .157,-1.772,2.054),
    (.194,-1.736,2.031, .150,-1.745,2.053),
    (.173,-1.698,2.014, .134,-1.719,2.049),
    (.139,-1.674,2.003, .108,-1.700,2.045),
    (.096,-1.655,1.996, .076,-1.685,2.041),
    (.049,-1.643,1.989, .039,-1.675,2.038),
    (0,-1.640,1.986, 0,-1.671,2.037),
]

def edge(i,k):
    if -5<=i<=5: return back(12+i,k)
    if abs(i)<=9: return yoke(abs(i)-5,14 if i>0 else 6,k)
    return yoke(4,23-i if i>0 else -3-i,k)

# Keep the original stripe motif immediately above MESSI; the yellow neck
# in the photograph must no longer be projected across the shoulder return.
for k in (0,1):
    for j in range(1,6):
        for i in range(21):
            p=yoke(j,i,k)
            if not p.is_valid: continue
            for l in p.link_loops:
                x,y=cloth(p)
                paint(l,x,y)
    for i in range(-4,5):
        t=cos(i*pi/10)**2
        back(37+i,k).co+=Vector((0,-.012*t,-.040*t))
        back(62+i,k).co+=Vector((0,-.004*t,-.008*t))

rings=[[] for _ in range(9)]
for i in range(-12,14):
    j=abs(i)
    sign=-1 if i<0 else 1
    x,y,z,rx,ry,rz=profile[j]
    theta=i*pi/13
    tilt=.004*sin(theta*2)-.003*sin(theta)
    a=Vector((.174+sign*x,y+.002*sin(theta),z+tilt))
    b=Vector((.174+sign*rx,ry+.003*sin(theta),rz+tilt+.002*cos(theta*4)))
    tiltAngle=pi*max(0,min(1,(j-3)/8))
    out=Vector((0,-cos(tiltAngle),sin(tiltAngle)))
    # The back binding runs a little narrower than the front of the neck.
    a=a.lerp(b,.095+.055*cos(theta))
    axis=(b-a).normalized()
    out=(out-out.dot(axis)*axis).normalized()
    # A narrow welt, the rib itself, rolled gold edge and a navy inside binding.
    cross=[a,a+.003*axis+.002*out,a+.006*axis+.002*out,
           b-.005*axis+.003*out,b+.001*out,b+.002*axis-.004*out,
           b-.003*axis-.009*out,a+.005*axis-.006*out,a-.005*out]
    for r,co in enumerate(cross):
        p=edge(i,r//8) if r in (0,8) else bm.verts.new(co)
        p.co=co
        p[weights][pin]=1.
        rings[r].append(p)
    if j<=5:
        for k in (0,1):
            for l in edge(i,k).link_loops:
                if l.face not in shoulder_seams:
                    paint(l,365+i*205/12,214-1.4*j)

# UV islands sample the supplied shirt, including the gold knit and the navy
# facing. Wrapping each loop closes the thickness without capping the hole.
swatches=[(312,202),(331,202),(365,200),(380,198),(368,201),(327,201),(392,241),(403,239)]
for r,(outer,inner) in enumerate(zip(rings,rings[1:])):
    for i in range(len(outer)):
        f=stitch([outer[i-1],outer[i],inner[i],inner[i-1]])
        x,y=swatches[r]
        for l,(du,dv) in zip(f.loops,[(-2,1),(2,1),(2,-1),(-2,-1)]):
            paint(l,x+du,y+dv)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.normal_update()
assert all(e.is_manifold and e.is_contiguous for e in bm.edges)
assert all(p.link_faces for p in bm.verts)
assert not any(f.calc_area()<1e-9 for f in bm.faces)
triangles=sum(len(f.verts)-2 for f in bm.faces)
assert triangles<3012
def tree(ob):
    tr=shirt.matrix_world.inverted()@ob.matrix_world
    return BVHTree.FromPolygons([tr@pt.co for pt in ob.data.vertices],[f.vertices[:] for f in ob.data.polygons])
bm.faces.index_update()
surface=BVHTree.FromBMesh(bm)
contacts={name:len(surface.overlap(tree(studio.all_objects[name]))) for name in ('Chair','Lumbar')}
clear=[surface.ray_cast(Vector((.174+dx,-1.778,2.30)),Vector((0,0,-1)),.60)[0] is None for dx in (-.09,0,.09)]
assert all(clear) and not any(contacts.values())
mesh=source.copy()
bm.to_mesh(mesh)
bm.free()
mesh.update()
prev=shirt.data
shirt.data=mesh
if prev!=source and not prev.users:bpy.data.meshes.remove(prev)
mesh.name='SM_Jersey_25'
bpy.context.view_layer.update()
result=dict(contacts=contacts,neck_clear=clear,triangles=triangles,name=shirt.data.name,active=bpy.context.active_object.name)
