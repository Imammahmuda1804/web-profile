"""MCP Blender Lab edit on the saved CP25 shirt. All distances in chair-local units."""
import bpy, bmesh
import numpy as np
from pathlib import Path
from math import sin, cos, pi, exp
from mathutils import Vector
from mathutils.bvhtree import BVHTree

root = Path('D:/Keperluan/web-profile')
studio = bpy.data.collections['Studio Imam']
shirt = studio.all_objects['Jersey']
assert Path(bpy.data.filepath) == root/'studio/Studio-Imam-25.blend'
assert (root/'studio/checkpoints/CP26-shirt-before.blend').is_file()
assert bpy.context.mode=='OBJECT' and not bpy.app.is_job_running('RENDER')
source=bpy.data.meshes['SM_Jersey_25']
assert len(source.vertices)==1480 and shirt.scale[:]==(1,1,1)
assert shirt.data==source or shirt.data.name.startswith('SM_Jersey_26')
bm=bmesh.new()
bm.from_mesh(source)
bm.verts.ensure_lookup_table()
bm.faces.ensure_lookup_table()
uv=bm.loops.layers.uv.active
V=list(bm.verts)
weights=bm.verts.layers.deform.verify()
pin=shirt.vertex_groups['PIN_Cloth'].index
for p in V:
    if pin in p[weights]: del p[weights][pin]
def g(x): return exp(-x*x)
def sat(x): return min(1,max(x,0))
def ease(x):
    t=sat(x)
    return t*t*(3-2*t)

def collider(ob):
    tr=shirt.matrix_world.inverted() @ ob.matrix_world
    return BVHTree.FromPolygons([tr@v.co for v in ob.data.vertices],[p.vertices[:] for p in ob.data.polygons])
trees={k:collider(studio.all_objects[k]) for k in ('Chair','Lumbar')}

# s is signed arc length measured from the chair crest towards the viewer.
# The left shoulder slips backwards. The right shoulder catches on the rail.
R=.074
quarter=R*pi/2
def bias(a):
    return .050-.112*a-.045*a*a+.018*sin(6*a+.6)
def across(a,s):
    d=max(0,s-.065)
    gather=.037*g((a-.76+d*.33)/.22)-.018*g((a+.6-.24*d)/.26)
    return .154+.418*a-.040*a**3-.073*d+.019*sin(3*d)*a-gather*ease(d*3.2)+.009*sin(10*a+.5)*g(s/.25)+.043*ease(d)*g((a+.81)/.24)
def lift(a,s):
    d=max(0,s-.04)
    # Paired ridges radiate from the two loaded shoulders towards the hem.
    l=a+.65-.30*d
    r=a-.73+.33*d
    ridge=.060*g(l/.141)-.016*g((l-.155)/.135)+.064*g(r/.135)-.021*g((r+.15)/.13)
    ridge+=.042*g((a-.27+.32*d)/.115)*g((d-.19)/.21)
    ridge+=.030*sin(24*a-7*d+.65)*g((a+.59-.41*d)/.34)*g((d-.29)/.22)
    ridge+=.037*sin(14*a+6*d-.5)*ease(d*1.7)+.025*sin(21*a-4*d)*ease(d*1.24)
    return ridge*ease(s/.33)+(.017*g((a+.47)/.15)+.029*g((a-.79)/.119)+.014*g((a-.51)/.12)+.010*sin(21*a-9*s)*g((a-.66)/.24))*g(s/.21)
def rest_at(a,s,h=0):
    x=across(a,s)
    phi=min(pi/2,max(-pi/2,s/R))
    extra=lift(a,s)+h
    y=-1.79-(R+extra)*sin(phi)
    z=1.963+(R+extra-(.009+.008*g((a+1)/.42)+.004*g((a-.85)/.20))*g(s/.089))*cos(phi)
    if s>quarter:
        d=s-quarter
        z-=d
        y-=ease(d/.45)*(.058-.091*ease((abs(a)-.51)/.49))
        y-=.012*ease(d/.58)+.008*g((d-.45)/.22)
    elif s < -quarter:
        d=-s-quarter
        y+=.30*d+.039*ease(d/.065)*g((a-.35)/.33)
        z-=d
    return np.array([x,y,z])
def skin(a,s,h=0):
    outside=rest_at(a,s,h)
    return outside,rest_at(a,s,h-.005)

# Flatten the old broad, free front flap into the folded shoulder. The last
# row turns under the fabric, ending close to the crest rather than below it.
def yoke(row,col,k=0):
    return 850+126*k+21*row+col
def seam(i,k=0):
    if abs(i)<=5:return 12+i+425*k
    if abs(i)<=9:return yoke(abs(i)-5,14 if i>0 else 6,k)
    return yoke(4,23-i if i>0 else -3-i,k)

visited=set()
def put(index,co,hold=False):
    V[index].co=co
    visited.add(index)
    if hold: V[index][weights][pin]=1.
for row in range(1,6):
    for col in range(21):
        if row<=4 and 6<=col<=14: continue
        a=col/10-1
        length=.123+.010*sin(5*a)-.016*g((a+.57)/.24)-.052*ease((a-.44)/.5)
        s=bias(a)-length*[0,.23,.52,.80,1,1.08][row]
        if row==5:s-=.060*g(a/.38)
        h=[0,.004,.005,.008,.010,.001][row]
        for k,pt in enumerate(skin(a,s,h)):
            put(yoke(row,col,k),pt,True)

# Retain CP25's sewn opening and binding loops, tilted with the folds.
# abscissae and distances from the low point of the back neckline
outline=[(0,.042,0,.017),(.041,.039,.036,.015),(.082,.035,.070,.011),
         (.121,.027,.103,.004),(.155,.016,.129,-.006),(.181,0,.145,-.020),
         (.198,-.026,.154,-.037),(.204,-.057,.157,-.057),
         (.194,-.089,.150,-.075),(.173,-.112,.135,-.091),
         (.139,-.134,.109,-.102),(.096,-.147,.076,-.112),
         (.049,-.154,.039,-.119),(0,-.156,0,-.121)]
def is_strip(n):
    if n<850 or 1102<=n<1382: return False
    if n>=1382:return True
    j,i=divmod((n-850)%126,21)
    return j==0 or (j<4 and 6<i<14)
for i in range(-12,14):
    x,s,rx,rs=outline[abs(i)]
    direction=-1 if i<0 else 1
    path=[seam(i)]
    while len(path)<8:
        choices=[e.other_vert(V[path[-1]]).index for e in V[path[-1]].link_edges]
        choices=[n for n in choices if is_strip(n) and n not in path]
        if len(path)>1:
            # Across the binding, the two neighbours along the same ring
            # already share a quad with the previous vertex in this column.
            choices=[n for n in choices if not set(V[n].link_faces)&set(V[path[-2]].link_faces)]
        assert len(choices)==1,(i,path,choices)
        path.append(choices[0])
    path.append(seam(i,1))
    assert V[path[-1]] in [e.other_vert(V[path[-2]]) for e in V[path[-2]].link_edges]
    for n,(f,h) in zip(path,[(0,0),(.08,.002),(.14,.002),(.88,.004),(1,.002),(1.04,-.002),(.92,-.006),(.10,-.006),(0,-.005)]):
        a=direction*(x+(rx-x)*f)/.478
        d=bias(a)+s+(rs-s)*f
        p=rest_at(a,d,h+.009+.006*cos(i*.9)+.008*f)
        put(n,p,True)

# Settle the existing quad panel. Keep the original sleeve and torso UV
# islands. In-plane constraints resist stretch and shear across the print.
grid=np.arange(425).reshape(17,25)
rest=[]
for j in range(17):
    t=j/16
    for i in range(25):
        a=i/12-1
        s=bias(a)+.974*t+.022*t*sin(5*a+2*t)-.036*t*a
        s+=.043*g(a/.27)*g(t/.10)-.054*g((a-.72)/.24)*t**3
        s+=.018*sin(12*a-.65)*t**4+.022*sin(19*a+1)*t**6
        if j==0 and 7<=i<=17:
            rest.append(V[i].co[:])
        else:
            rest.append(rest_at(a,s))
rest=np.array(rest)
pos=rest.copy()
prev=pos.copy()
springs=[]
def add_springs(a,b,k,nominal):
    i,j=a.ravel(),b.ravel()
    distance=np.linalg.norm(rest[i]-rest[j],axis=1)
    lengths=.74*distance+.26*nominal
    springs.append((i,j,lengths[:,None],k))
for q,spacing in [(grid,.040),(grid.T,.061)]:
    add_springs(q[:,:-1],q[:,1:],.92,spacing)
    add_springs(q[:,:-2],q[:,2:],.17,2*spacing)
add_springs(grid[1:,1:],grid[:-1,:-1],.37,.073)
add_springs(grid[1:,:-1],grid[:-1,1:],.37,.073)
holds=(pos[:,2]>2.014)|(np.arange(len(pos))<25)
def limit():
    bounds=[]
    for x,y,z in pos:
        probes=[tree.ray_cast((x,-2.5,z),(0,1,0),.97)[0] for tree in trees.values()] if z<1.972 and y<-1.80 else []
        bounds.append(min([hit.y-.024 for hit in probes if hit]+[0]))
    return np.array(bounds)
for frame in range(64):
    old=pos.copy()
    pos+=(pos-prev)*.79+(rest-pos)*.043
    pos[:,2]-=.00076
    prev=old
    if frame%6==0: bounds=limit()
    for _ in range(5):
        dp=np.zeros_like(pos)
        for i,j,target,k in springs:
            line=pos[j]-pos[i]
            c=line*(1-target/np.linalg.norm(line,axis=1)[:,None])*.235*k
            dp[i]+=c
            dp[j]-=c
        pos+=dp
        pos[:,1]=np.minimum(pos[:,1],bounds)
        pos[holds]=rest[holds]
# Offset the second face along its local normal. Map to unprinted fabric on
# the reverse so the back number never shows through the chair slats.
for j in range(17):
    for i in range(25):
        n=25*j+i
        if n in visited:continue
        dx=pos[grid[j,min(24,i+1)]]-pos[grid[j,max(0,i-1)]]
        dy=pos[grid[min(16,j+1),i]]-pos[grid[max(0,j-1),i]]
        norm=np.cross(dx,dy)
        norm/=np.linalg.norm(norm)
        put(n,pos[n],holds[n])
        put(n+425,pos[n]+.005*norm,holds[n])

for n in range(425,850):
    j,i=divmod(n-425,25)
    for loop in V[n].link_loops:
        if all(425<=p.index<850 for p in loop.face.verts):
            loop[uv].uv=((176+380*i/24)/736,1-(649+183*j/16)/1106)

# Cuff on the lowered shoulder falls towards the viewer. The other one
# turns over the end of the rail. Shape thickness follows the sleeve seam.
for side,first in [(-1,1102),(1,1242)]:
    sleeve=np.zeros((7,10,3))
    for j in range(7):
        v=j/6
        edge=pos[j*25+(0 if side<0 else 24)]
        for i in range(10):
            u=i/9
            roll=sin(pi*u)
            if side<0:
                x=edge[0]-.001-(.115-.067*v)*(1-(1-u)**2)-.010*u*sin(7*v+1.6*u)
                y=edge[1]*(1-u)+u*(-1.816-.207*v)-.013*roll*sin(5*v+.6)
                z=edge[2]*(1-u)+u*(1.575-.161*v+.028*sin(5*v+.4))+.022*roll
            else:
                t=u*u
                x=edge[0]+.001+.205*(1-(1-u)**3.8)+.017*u*sin(7*v+2*u)+.014*g((v-.34)/.24)*roll-.026*(1-v)*t
                y=edge[1]*(1-t)+t*(-1.595-.264*v)+.013*roll*cos(7*v)+.012*roll*cos(3*v)
                z=edge[2]*(1-t)+t*(1.708-.188*v+.025*sin(5*v))+.029*roll*g((v-.37)/.22)
            sleeve[j,i]=(x,y,z)
    ds,dt=np.gradient(sleeve,axis=(0,1))
    normals=np.cross(ds,dt)
    normals/=np.linalg.norm(normals,axis=2,keepdims=True)
    for n,(p,normal) in enumerate(zip(sleeve.reshape(-1,3),normals.reshape(-1,3))):
        put(first+n,p+.0025*normal)
        put(first+n+70,p-.0025*normal)

assert len(visited)==len(V),len(visited)

# Keep the swatches from the sleeves out of the side seams of the torso.
for j in range(7):
    for i in [0,1,23,24]:
        for loop in V[25*j+i].link_loops:
            if all(p.index<425 for p in loop.face.verts):
                loop[uv].uv.x=(185+i*8 if i<2 else 545-(24-i)*8)/736

# Unpick the two coincident side hems and sew the matching armhole edges.
# The collapsed front of the kit sits behind the printed back. The undersides
# of both cuffs open to a recessed, navy inner lining.
join={}
for side,first in [(-1,1102),(1,1242)]:
    seam_body=[25*j+(0 if side<0 else 24) for j in range(7)]
    seam_sleeve=[first+10*j for j in range(7)]
    for row,stride in [(seam_body,425),(seam_sleeve,70)]:
        strip={V[n+d] for n in row for d in (0,stride)}
        cut=[f for f in bm.faces if set(f.verts)<=strip]
        assert len(cut)==6
        bmesh.ops.delete(bm,geom=cut,context='FACES')
    for x,y in zip(seam_sleeve,seam_body):
        join[V[x]]=V[y+(425 if side<0 else 0)]
        join[V[x+70]]=V[y+(0 if side<0 else 425)]
    for j in range(7):
        for i in range(3,10):
            n=first+j*10+i
            u=(i-3)/6
            v=j/6
            axis=(V[n].co-V[n+70].co).normalized()
            depth=(.009+.023*sin(pi*v)**2)*u*u
            V[n].co+=axis*depth
            V[n+70].co-=axis*depth
    lip=[V[first+j*10+9] for j in range(7)]+[V[first+79+j*10] for j in reversed(range(7))]
    cut=[f for f in bm.faces if set(f.verts)<=set(lip)]
    assert len(cut)==6
    bmesh.ops.delete(bm,geom=cut,context='FACES')
    def navy(poly,shade):
        f=bm.faces.new(poly)
        f.smooth=False
        for loop in f.loops:loop[uv].uv=(shade/736,1-730/1106)
    inside=[]
    for k,p in enumerate(lip):
        along=V[first+(9+10*k if k<7 else 79+10*(13-k))-1].co-p.co
        end=(lip[k+1].co-p.co if k in (0,7) else lip[k-1].co-p.co if k in (6,13) else Vector())
        inside.append(bm.verts.new(p.co+.22*along+.14*end+.18*(lip[13-k].co-p.co)))
    for i in range(14):
        navy([lip[i-1],lip[i],inside[i],inside[i-1]],511)
    for i in range(6):
        navy([inside[i],inside[i+1],inside[12-i],inside[13-i]],343)
bmesh.ops.weld_verts(bm,targetmap=join)
bm.verts.index_update()
bm.faces.ensure_lookup_table()

bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.normal_update()
assert all(e.is_manifold and e.is_contiguous for e in bm.edges)
assert min(f.calc_area() for f in bm.faces)>1e-9
bm.faces.index_update()
surface=BVHTree.FromBMesh(bm)
contacts={k:[i for i,j in surface.overlap(t)] for k,t in trees.items()}
pairs=[(i,j) for i,j in surface.overlap(surface) if i<j and not set(bm.faces[i].verts)&set(bm.faces[j].verts)]
def ix(i):return [p.index for p in bm.faces[i].verts]
result=dict(contacts={k:[len(v),[ix(i) for i in sorted(set(v))[:9]]] for k,v in contacts.items()},
            overlaps=len(pairs),sample=[(ix(i),ix(j)) for i,j in pairs[:10]],pinned=int(holds.sum()))
assert not pairs and not any(contacts.values()), result
mesh=source.copy()
bm.to_mesh(mesh)
bm.free()
mesh.update()
prev=shirt.data
shirt.data=mesh
if prev!=source and prev.users==0:bpy.data.meshes.remove(prev)
mesh.name='SM_Jersey_26'

# Use the supplied kit photograph for colour. Knit relief affects the light,
# not the logo or the number. Only this jersey receives the material.
fabric=bpy.data.materials.get('MAT_Jersey_26')
if fabric is None:
    fabric=source.materials[0].copy()
    fabric.name='MAT_Jersey_26'
    nodes=fabric.node_tree.nodes
    connect=fabric.node_tree.links.new
    pbr=nodes.get("Principled BSDF")
    pbr.inputs['Sheen Weight'].default_value=.24
    pbr.inputs['Sheen Roughness'].default_value=.67
    pbr.inputs['Roughness'].default_value=.72
    pbr.inputs['IOR'].default_value=1.44
    tex=nodes.new('ShaderNodeTexCoord')
    tex.location=(-1120,-420)
    scale=nodes.new('ShaderNodeVectorMath')
    scale.operation='MULTIPLY'
    scale.location=(-910,-410)
    scale.inputs[1].default_value=(1,1.5,1)
    connect(tex.outputs['UV'],scale.inputs[0])
    knit=nodes.new('ShaderNodeTexWave')
    knit.label='Fine polyester knit'
    knit.location=(-690,-400)
    knit.inputs['Scale'].default_value=132
    knit.inputs['Distortion'].default_value=2.3
    knit.inputs['Detail'].default_value=2.
    knit.inputs['Detail Scale'].default_value=1.3
    connect(scale.outputs[0],knit.inputs['Vector'])
    bump=nodes.new('ShaderNodeBump')
    bump.location=(-340,-450)
    bump.inputs['Strength'].default_value=.19
    bump.inputs['Distance'].default_value=.0009
    connect(knit.outputs['Fac'],bump.inputs['Height'])
    connect(bump.outputs['Normal'],pbr.inputs['Normal'])
mesh.materials[0]=fabric

shirt['drape']='CP26, bias fold. Pinned top rail, 64 relaxation steps with chair and lumbar contact, baked vertices.'
bpy.context.view_layer.update()
