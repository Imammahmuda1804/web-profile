"""CP23. Run in the current Studio Imam scene with Blender Lab. Preserve the rest of the room."""
import bpy, bmesh, random
from math import pi, tau, sin, cos, exp
from mathutils import Vector, Matrix

studio=bpy.data.collections['Studio Imam']
previous=bpy.context.active_object
dest=root/'studio/Studio-Imam-23.blend'
assert bpy.context.mode=='OBJECT' and not bpy.app.is_job_running('RENDER')
assert studio['edition']==22 and Path(bpy.data.filepath)==root/'studio/Studio-Imam-22.blend'
assert not dest.exists()
snapshot=root/'studio/checkpoints/CP23-active.blend'
if not snapshot.exists():
    bpy.ops.wm.save_as_mainfile(filepath=str(snapshot),copy=True)
assert snapshot.exists()
web=root/'public/studio'
replacement={}
rng=random.Random(1899)
def material(name,color,metal=0,rough=.7):
    m=bpy.data.materials.new('MAT_'+name)
    m.use_nodes=True
    m.diffuse_color=(*color,1)
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs['Base Color'].default_value=m.diffuse_color
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    return m,p
def bitmap(name,raw=False):
    image=bpy.data.images.load(str(web/name))
    if raw:image.colorspace_settings.name='Non-Color'
    image.pack()
    return image
def sampler(m,img):
    pic=m.node_tree.nodes.new('ShaderNodeTexImage')
    pic.image=img
    pic.location=(-780,200)
    return pic.outputs[0]
def cloth(name):
    m,p=material('Fabric_'+name,(1,1,1),0,.78)
    m.node_tree.links.new(sampler(m,bitmap(name+'23.jpg')),p.inputs['Base Color'])
    p.inputs['Sheen Weight'].default_value=.16
    return m
kit=cloth('jersey')
knit=cloth('scarf')
maps=bitmap('panels23.png',True)
def sphere_finish(trophy):
    m,p=material('Metal_Ballon' if trophy else 'Leather_Match',(1,.64,.17) if trophy else (1,1,1),1 if trophy else 0,.18 if trophy else .47)
    nodes,link=m.node_tree.nodes,m.node_tree.links.new
    split=nodes.new('ShaderNodeSeparateColor')
    split.location=(-550,200)
    link(sampler(m,maps),split.inputs[0])
    relief=nodes.new('ShaderNodeBump')
    relief.location=(-300,-280)
    relief.inputs['Distance'].default_value=.0018 if trophy else .0039
    link(split.outputs[0],relief.inputs['Height'])
    link(relief.outputs[0],p.inputs["Normal"])
    mix=nodes.new('ShaderNodeMixRGB')
    mix.location=(-310,230)
    mix.inputs[1].default_value=m.diffuse_color if trophy else (.002,.006,.014,1)
    mix.inputs[2].default_value=(1,.92,.64,1) if trophy else (.94,.91,.835,1)
    link(split.outputs[2 if trophy else 1],mix.inputs[0])
    link(mix.outputs[0],p.inputs['Base Color'])
    if trophy:
        p.inputs['Emission Color'].default_value=(1,.81,.48,1)
        link(split.outputs[2],p.inputs['Emission Strength'])
    return m
leather=sphere_finish(False)
polish=sphere_finish(True)
crystals=[material('Metal_Pyrite%02d'%i,c,.93,.24)[0] for i,c in enumerate([
    (.51,.359,.172),(.84,.693,.457),(.293,.203,.107),(.96,.82,.55)])]

def begin(name,inks,center):
    global vs,fs,coords,indices,smooth,group,materials,offset
    vs,fs,coords,indices,smooth=[],[],[],[],[]
    group=name
    materials=inks
    offset=Vector(center)
def point(p):
    vs.append(offset+Vector(p))
    return len(vs)-1
def face(corners,uv=None,mat=0,soft=True):
    fs.append(corners)
    coords.extend(uv or [(.5,.34)]*len(corners))
    indices.append(mat);smooth.append(soft)
def build():
    mesh=bpy.data.meshes.new('SM_'+group+'_23')
    mesh.from_pydata(vs,[],fs)
    for m in materials:mesh.materials.append(m)
    layer=mesh.uv_layers.new(name='UVMap')
    for item,v in zip(layer.data,coords):item.uv=v
    for p,j,s in zip(mesh.polygons,indices,smooth):p.material_index=j;p.use_smooth=s
    mesh.update()
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert not any(not e.is_manifold for e in bm.edges),group
    assert all(v.link_faces for v in bm.verts)
    bm.to_mesh(mesh);bm.free()
    mesh.update()
    replacement[group]=mesh

# Each longitude seam shares vertices. UVs are split per face, including the pole fans.
def ball(radius,count,bands,tilt,yaw):
    matrix=Matrix.Rotation(yaw,3,'Z')@Matrix.Rotation(tilt,3,'X')
    south=point(matrix@Vector((0,0,-radius)))
    north=point(matrix@Vector((0,0,radius)))
    prev=None
    for j in range(1,bands):
        b=pi*(j/bands-.5)
        row=[]
        for i in range(count):
            a=tau*(i/count-.5)
            row.append(point(matrix@Vector((sin(a)*cos(b),-cos(a)*cos(b),sin(b)))*radius))
        for i in range(count):
            k=(i+1)%count
            u,w=i/count,(i+1)/count
            v=j/bands
            if prev is None:
                face((south,row[k],row[i]),[((u+w)/2,0),(w,v),(u,v)])
            else:
                face((prev[i],prev[k],row[k],row[i]),[(u,(j-1)/bands),(w,(j-1)/bands),(w,v),(u,v)])
            if j==bands-1:face((row[i],row[k],north),[(u,v),(w,v),((u+w)/2,1)])
        prev=row
begin('Football',[leather],(1.167,-1.017,.34))
ball(.298,72,36,-.21,-.093)
build()

# Slender gold foot, tapered mineral core and interlocking rotated pyrite crystals.
begin('GoldenBall',[polish,*crystals],(-1.838,1.988,3.284))
ball(.118,56,30,-.355,.135)
def stone(rows,mat,soft=False):
    prev=None
    for path in rows:
        row=[point(p) for p in path]
        if prev is None:face(row,mat=mat,soft=False)
        else:
            for i in range(len(row)):face((prev[i-1],prev[i],row[i],row[i-1]),mat=mat,soft=soft)
        prev=row
    face(prev,mat=mat,soft=False)
stone([[(r*cos(tau*i/32),r*sin(tau*i/32),z) for i in range(32)] for r,z in [(.100,-.231),(.103,-.229),(.103,-.224),(.098,-.222)]],2,True)
stone([[((r+rng.uniform(-.004,.004))*cos(tau*i/14),(r+rng.uniform(-.004,.004))*sin(tau*i/14),z+rng.uniform(-.002,.002)) for i in range(14)] for r,z in [(.088,-.221),(.093,-.196),(.072,-.145),(.054,-.111)]],3)
for layer,(z,r,n) in enumerate([(-.208,.086,24),(-.18,.082,22),(-.155,.073,20),(-.132,.058,17),(-.114,.042,14)]):
    for i in range(n):
        a=tau*(i+.38*layer)/n
        axis=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(rng.uniform(-.86,.86),3,'X')@Matrix.Rotation(rng.uniform(-.59,.59),3,'Y')
        center=Vector((r*cos(a),r*sin(a),z+rng.uniform(-.005,.005)))
        dx,dy,dz=[rng.uniform(.007,.016) for j in range(3)]
        stone([[center+axis@Vector((dx*x,dy*y,height)) for x,y in [(-1,-1),(1,-1),(1,1),(-1,1)]] for height in (-dz,dz)],rng.choice([1,2,2,3,4]))
# Smaller intergrown grains break up the edges between the larger facets.
for i in range(68):
    a=2.4*i
    v=rng.random()
    r=.094-.049*v*v
    center=Vector((r*cos(a),r*sin(a),-.215+.102*v))
    axis=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(rng.uniform(-1.,1.),3,'X')@Matrix.Rotation(rng.uniform(-1.,1.),3,'Y')
    dx,dy,dz=[rng.uniform(.0038,.009) for k in range(3)]
    stone([[center+axis@Vector((dx*x,dy*y,z)) for x,y in [(-1,-1),(1,-1),(1,1),(-1,1)]] for z in (-dz,dz)],rng.choice([1,2,3,4]))
build()

# Stable sewn shapes with shared folded edges and per-corner print UVs.
def fabric(pattern,n,m,lining,cuff=False):
    points=[];uv=[]
    for j in range(m+1):
        for i in range(n+1):
            p,px,py=pattern(i/n,j/m)
            points.append(Vector(p))
            uv.append((px/736,1-py/(1106 if group=='Jersey' else 920)))
    rows=[]
    for side in (0,1):
        verts=[point(p+Vector(lining)*side) for p in points]
        for j in range(m):
            for i in range(n):
                k=j*(n+1)+i
                f=[k,k+1,k+n+2,k+n+1]
                face([verts[h] for h in f],[(.416,.52)]*4 if cuff and i==n-1 else [uv[h] for h in f])
        rows.append(verts)
    ring=list(range(n))+[j*(n+1)+n for j in range(m)]+[m*(n+1)+i for i in range(n,0,-1)]+[j*(n+1) for j in range(m,0,-1)]
    for i,b in enumerate(ring):
        a=ring[i-1]
        face((rows[0][a],rows[0][b],rows[1][b],rows[1][a]),[uv[a],uv[b],uv[b],uv[a]],soft=False)

begin('Jersey',[kit],(.183,-1.79,2.035))
def back(u,v):
    a=2*u-1
    x=a*(.446-.044*sin(v*pi)+.009*v)+.02*sin(v*4.7)
    depth=.085+.081*sin(pi*v)+(.006+.019*v)*sin(12*a+v*5)+.014*v*sin(18*a-v*2)
    depth+=.034*v**3+.014*abs(a)**2*sin(v*16+a*7)
    z=-1.007*v-.062*a*a*(1-v)+.022*sin(9*a+2)*v**3-.014*v*a
    crown=abs(a)
    # Match the curved neck on the reference without including the white background.
    top=188+8*cos(min(1,crown/.37)*pi/2) if crown<=.37 else 195+101*(crown-.37)
    return (x,-depth,z),365+a*(205+9*v),top+(848-5*a*a-top)*v
fabric(back,24,16,(0,.01,0))
def shoulders(u,v):
    (x,y,z),px,py=back(u,0)
    return (x,y+.244*v,z+.021*sin(pi*v)-.234*v**5),px,py+v*5
fabric(shoulders,20,5,(0,0,-.008))
for side in (-1,1):
    def sleeve(u,v):
        # A diagonal cuff and a side seam that curves behind the back panel.
        sx=.363+.321*u+.041*v-.104*v*u
        sy=-.065+.07*u*v+.016*sin(7*u+2*v)-.026*v
        sz=-.042-.22*u-(.317-.118*u)*v-.026*sin(pi*v)*u+.029*side*u
        if side<0:
            px=(182-164*u)*(1-v)+(177-85*u)*v
        else:
            px=(550+157*u)*(1-v)+(552+86*u)*v
        py=(254+122*u+8*sin(pi*u))*(1-v)+(392+78*u)*v
        if side>0:py-=5*sin(pi*u)*(1-v)
        return (side*sx,sy,sz),px,py
    fabric(sleeve,9,6,(0,.013,0),True)
build()

begin('Scarf',[knit],(-2.755,-1.565,3.991))
def scarf(u,v):
    a=u-.5
    # Bring the front tail clear of the blind and let the second tail turn behind it.
    x=.132+.018*sin(8*u+v*4)+.052*v+.014*sin(11*v)
    y=.314*a+.024*sin(v*6)-.023*v
    z=-v*1.542-.017*u+.02*sin(7*u)*v**4
    return (x,y,z),311+102*u,89+758*v
fabric(scarf,9,21,(-.009,0,0))
def return_fold(u,v):
    (x,y,z),px,py=scarf(u,0)
    return (x-.19*v,y+.105*v,z+.038*sin(v*pi)-.012*v),px,py+114*v
fabric(return_fold,8,4,(0,0,-.006))
def tail(u,v):
    (x,y,z),px,py=return_fold(u,1)
    return (x+.045*v,y+.026*sin(6*v),z-v*1.07),px,py+554*v
fabric(tail,5,10,(-.009,0,0))
for edge in (scarf,tail):
    for i in range(22):
        (x,y,z),px,py=edge((i+.5)/22,1)
        def strand(u,v):
            return (x+.005*sin(4*v+i),y+.009*u+.014*sin(3*v+i)*v,z-.069*v-.005*(i%4)*v),px,855+19*v
        fabric(strand,1,1,(-.005,0,0))
build()

assert set(replacement)=={'Jersey','Scarf','Football','GoldenBall'}
for name in replacement:
    obj=studio.all_objects[name]
    assert tuple(obj.location)==(14,0,0) and obj.type=='MESH' and obj.data.users==1
for name,data in replacement.items():studio.all_objects[name].data=data
studio['edition']=23
bpy.context.view_layer.update()
assert bpy.context.active_object==previous
bpy.ops.wm.save_as_mainfile(filepath=str(dest))
result=dict(path=bpy.data.filepath,active=previous.name,tris={n:sum(len(p.vertices)-2 for p in d.polygons) for n,d in replacement.items()})
