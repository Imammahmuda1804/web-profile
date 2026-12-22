"""MCP Blender Lab only. Fit the existing CP23 UV islands in place, in chair-local metres."""
import bpy, bmesh, numpy as np
from math import sin, cos, exp, pi
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree

root = Path('D:/Keperluan/web-profile')
studio = bpy.data.collections['Studio Imam']
shirt = studio.all_objects['Jersey']
assert Path(bpy.data.filepath) == root/'studio/Studio-Imam-23.blend'
assert (root/'studio/checkpoints/CP24-before-jersey.blend').exists()
assert bpy.context.mode == 'OBJECT' and not bpy.app.is_job_running('RENDER')
assert len(shirt.data.vertices)==1382 and shirt.scale[:] == (1,1,1)
mesh = shirt.data.copy()
mesh.name = 'SM_Jersey_24'
# Keep the original collar, torso and sleeve patterns, printed UVs and double seams.
# Local origin is on the top rail. The seat is 1.08 below the rail.
center = np.array([.183, -1.79, 2.014])
def gauss(x):
    return exp(-x*x)

# Hang the shoulders from the curved rail, with slightly more material on the left.
def rail(a):
    return (.478*a-.009, -.058-.008*gauss(a*6)-.008*a, .007+.006*gauss(5*a)+.004*sin(9*a)-.017*abs(a)**12)

def panel(a,t):
    x,y,z = rail(a)
    x += -.037*t+.014*sin(pi*t)*a-.072*t*abs(a)**3*a+.015*t*sin(6*a-2*t)
    # Folds start under two support points and fan out below the lumbar pad.
    l = a+.60-.22*t
    r = a-.72+.25*t
    fold = .047*gauss(l/.123)-.021*gauss((l+.15)/.13)+.037*gauss(r/.13)-.016*gauss((r-.15)/.116)
    fold += .024*sin(19*a-8*t+.3)*gauss((a+.49+.37*t)/.19) + .026*gauss((a-.83+.58*t)/.092)*gauss((t-.32)/.3)
    fold += .021*sin(14*a+4*t+.9)*t+.014*sin(22*a-4*t)*t*t
    y -= (1-exp(-12*t))*(.019+.050*gauss((t-.60)/.22)+fold+.018*t)
    z -= .976*t + .028*t*cos(4*a-.8)-.038*t*a+.011*sin(12*a+3*t)*t**3+.013*gauss((a+.58)/.16)*t
    return [x,y,z]

# Position-based cloth relaxation on the outer skin. Keep seam tension, gravity,
# shear resistance and a soft art-directed rest bias. Pin the contact strip.
pos = np.array([panel(i/12-1,j/16) for j in range(17) for i in range(25)])
rest = pos.copy()
prev = pos.copy()
ij = np.arange(425).reshape(17,25)
pairs = []
for grid in (ij,ij.T):
    pairs.extend([(grid[:,:-1],grid[:,1:],.87),(grid[:,:-2],grid[:,2:],.17)])
pairs.extend([(ij[:-1,:-1],ij[1:,1:],.32),(ij[1:,:-1],ij[:-1,1:],.32)])
springs=[]
for a,b,k in pairs:
    i,j = a.ravel(),b.ravel()
    springs.append((i,j,np.linalg.norm(rest[i]-rest[j],axis=1)[:,None],k))
# Sample a conservative collision envelope from the actual chair, including the lumbar pad.
trees=[]
for name in ('Chair','Lumbar'):
    obj=studio.all_objects[name]
    tr=shirt.matrix_world.inverted() @ obj.matrix_world
    trees.append(BVHTree.FromPolygons([tr@v.co for v in obj.data.vertices],[p.vertices[:] for p in obj.data.polygons]))
def contact():
    limit=[]
    for x,y,z in pos+center:
        hits=[t.ray_cast((x,-2.5,z),(0,1,0),1.1)[0] for t in trees]
        limit.append(min([p.y-center[1]-.013 for p in hits if p is not None]+[0.]))
    return np.array(limit)
for frame in range(48):
    last = pos.copy()
    pos += (pos-prev)*.78 + (rest-pos)*.085
    pos[:,2] -= .00125
    prev = last
    if frame%8==0: barrier=contact()
    for _ in range(4):
        delta=np.zeros_like(pos)
        for i,j,length,k in springs:
            v=pos[j]-pos[i]
            correction=v*(1-length/np.linalg.norm(v,axis=1)[:,None])*.24*k
            delta[i]+=correction
            delta[j]-=correction
        pos+=delta
        pos[:,1]=np.minimum(pos[:,1],barrier)
        pos[:25]=rest[:25]
pos[:,1]=np.minimum(pos[:,1],contact())
def sew(first,points,lining):
    for j,v in enumerate(points):
        mesh.vertices[first+j].co=center+v
        mesh.vertices[first+j+len(points)].co=center+v+lining[j]
sew(0,pos,np.tile([0,.005,0],(425,1)))

# Wrap over the top and let the return hang down the chair front.
shoulder=[]; inset=[]
for dy,dz,iy,iz in [(-.002,-.008,.005,0),(.026,.013,0,-.006),(.079,.014,0,-.006),(.145,-.004,-.004,-.005),(.210,-.103,-.006,0),(.262,-.246,-.006,0)]:
    for i in range(21):
        a=i/10-1
        x,y,z=rail(a)
        shoulder.append([x+.011*dy*sin(6*a),y+dy+.055*dy*sin(10*a+1),z+dz+.054*dy*sin(6*a)+.008*gauss((abs(a)-.88)/.13)])
        inset.append([0,iy,iz])
sew(850,np.array(shoulder),np.array(inset))
# Sleeve heads stay sewn to the sides. Cuffs fall around the uprights instead
# of projecting out in a rigid T pose. The nearer cuff is slightly turned up.
for side,first in [(-1,1102),(1,1242)]:
    sleeve=[]; backing=[]
    for j in range(7):
        v=j/6
        edge=pos[j*25+(24 if side>0 else 0)]
        for i in range(10):
            u=i/9
            roll=sin(pi*u)
            x0=abs(edge[0])-.024
            x1=.569+.018*side-.080*v
            x=side*((1-u)*x0+u*x1+roll*(.033+.015*sin(8*v+side)))
            z=edge[2]*(1-u)+u*(-.399+.024*side-.127*v+.023*sin(pi*v))+.010*roll
            y=edge[1]*(1-u)+u*(.023+.017*side-.176*v+.018*sin(pi*v*3+side))-.013-.046*roll*(.4+v)+.019*sin(12*v-3*u+side)*roll
            y=min(y,-.079+.255*max(0,abs(x)-.49)*4)
            sleeve.append([x,y,z])
            backing.append([-side*.005*u,.006*(1-u)+.002,.003*u])
    sew(first,np.array(sleeve),np.array(backing))
mesh.update()
bm=bmesh.new()
bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
assert all(e.is_manifold for e in bm.edges)
assert min(f.calc_area() for f in bm.faces)>1e-9
bm.to_mesh(mesh)
bm.free()
mesh.update()
old=shirt.data
shirt.data=mesh
if old.name.startswith('SM_Jersey_24') and old.users==0:
    bpy.data.meshes.remove(old)
pin=shirt.vertex_groups.get('PIN_Cloth') or shirt.vertex_groups.new(name='PIN_Cloth')
pin.add(list(range(25))+list(range(425,450))+list(range(850,913))+list(range(976,1039)),1,'REPLACE')
shirt['drape']='CP24, 48 settling steps, pinned shoulder strip. Baked vertex positions.'
bpy.context.view_layer.update()
result=dict(mesh=mesh.name,vertices=len(mesh.vertices),triangles=sum(len(p.vertices)-2 for p in mesh.polygons),active=bpy.context.active_object.name)
