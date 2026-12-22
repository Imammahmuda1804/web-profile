"""Incremental CP22 props. Run only through Blender Lab in the open studio."""
from math import tau,sin,cos,pi,exp,sqrt
from mathutils import Matrix,Vector
import bmesh
studio=bpy.data.collections['Studio Imam']
prior=bpy.context.active_object
target=root/'studio/Studio-Imam-22.blend'
assert bpy.context.mode=='OBJECT' and not bpy.app.is_job_running('RENDER')
assert studio['edition']==21 and Path(bpy.data.filepath)==root/'studio/Studio-Imam-21.blend'
assert not target.exists()
checkpoint=root/'studio/checkpoints/CP22-active.blend'
if not checkpoint.exists():bpy.ops.wm.save_as_mainfile(filepath=str(checkpoint),copy=True)
assert checkpoint.exists()
exec((root/'studio/forms.py').read_text(encoding='utf8'))

built={}
def start(name,x,y,z,angle=0):
    global vertices,faces,colors,soft,frame,key
    vertices,faces,colors,soft=[],[],[],[]
    key=name
    frame=Matrix.Translation((x,y,z))@Matrix.Rotation(angle,4,'Z')

def vert(p):
    vertices.append(frame@Vector(p))
    return len(vertices)-1
def face(row,c,smooth=False):
    faces.append(tuple(row));colors.append(c);soft.append(smooth)
def bridge(a,b,c,smooth=False,loop=True):
    for i in range(0 if loop else 1,len(a)):
        face([a[i-1],a[i],b[i],b[i-1]],c,smooth)
def loft(rows,c,smooth=False,closed=False):
    rows=[[vert(p) for p in row] for row in rows]
    for i in range(0 if closed else 1,len(rows)):
        bridge(rows[i-1],rows[i],c if isinstance(c,str) else c[i-1],smooth)
    if not closed:
        face(rows[0],c if isinstance(c,str) else c[0])
        face(rows[-1],c if isinstance(c,str) else c[-1])
def pipe(path,r,c,n=5,closed=False):
    rows=[]
    for i,p in enumerate(path):
        d=Vector(path[(i+1)%len(path) if closed else min(i+1,len(path)-1)])-Vector(path[i-1 if i or closed else 0])
        d.normalize()
        ref=Vector((0,0,1)) if abs(d.z)<.92 else Vector((0,1,0))
        a=d.cross(ref).normalized()
        b=d.cross(a)
        rows.append([Vector(p)+r*(cos(tau*j/n)*a+sin(tau*j/n)*b) for j in range(n)])
    loft(rows,c,True,closed)
def rect(x,y,w,d):
    return [(x+i*w/2,y+j*d/2) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]
def layer(path,z,h,c,b=0):
    mx=sum(p[0] for p in path)/len(path)
    my=sum(p[1] for p in path)/len(path)
    limits=[(0,z),(0,z+h)] if not b else [(0,z),(0,z+h-b),(b,z+h)]
    half_width=max(abs(x-mx) for x,y in path)
    half_depth=max(abs(y-my) for x,y in path)
    radius=max(.001,min(half_width,half_depth))
    rows=[]
    for inset,height in limits:
        shrink=inset/radius
        rows.append([(x+(mx-x)*shrink,y+(my-y)*shrink,height) for x,y in path])
    loft(rows,c)
def cube(x,y,z,w,d,h,c):
    layer(rect(x,y,w,d),z-h/2,h,c)
def disc(x,y,z,r,h,c,n=16):
    layer([(x+r*cos(tau*i/n),y+r*sin(tau*i/n)) for i in range(n)],z,h,c,min(h*.3,r*.16))
def finish():
    data=bpy.data.meshes.new('SM_'+key+'_22')
    data.from_pydata(vertices,[],faces)
    palette=list(dict.fromkeys(colors))
    for c in palette:data.materials.append(mat(c))
    for poly,c,s in zip(data.polygons,colors,soft):
        poly.material_index=palette.index(c)
        poly.use_smooth=s
    data.update()
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bad=sum(not e.is_manifold for e in bm.edges)
    assert not bad,(key,bad)
    bm.to_mesh(data)
    bm.free()
    data.update()
    built[key]=data


navy='132449';royal='13368e';claret='a41538';lemon='ffdd55';linen='fff1d8';coal='23212a';gold='e0a039'
for c in (royal,claret,lemon,navy):mat(c,.84)
for c in (gold,'ffcf5c','b8761d'):mat(c,.27,.68)
# Woven cloth follows a double-sided grid. Back, selvage and edge band
# remain joined when the chair pivots or the curtain deforms on the web.
def weave(surface,paint,N,M,thickness,reverse=navy):
    sides=[]
    for offset in (Vector((0,0,0)),Vector(thickness)):
        grid=[[vert(Vector(surface(i/N,j/M))+offset) for i in range(N+1)] for j in range(M+1)]
        for j in range(M):
            for i in range(N):
                face([grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]],paint((i+.5)/N,(j+.5)/M) if not sides else reverse,True)
        sides.append(grid[0][:-1]+[line[-1] for line in grid[:-1]]+grid[-1][:0:-1]+[line[0] for line in grid[:0:-1]])
    bridge(*sides,reverse)
start('Jersey',.183,-1.79,2.035)
def shirt(u,v):
    a=2*u-1
    width=.452-.057*v+.037*v**4
    x=a*width+.025*sin(v*4)
    z=-.98*v-.04*(a*a)+.019*sin(9*a+2)*v**3
    depth=.072+.08*sin(pi*v)+(.007+.028*v)*sin(12*a+v*5)+.015*sin(18*a-2*v)*v+.008*a
    return x,-depth,z
def jersey(u,v):
    if v>.935:return navy
    return royal if int(u*7)%2==0 else claret
weave(shirt,jersey,28,14,(0,.012,0))
for sign in [-1,1]:
    def sleeve(u,v):
        x=sign*(.33+u*(.32-.093*v)+.10*v)
        y=-.07+.13*(u-.22)*v+.04*sin(7*u+v*4)-.04*v
        z=-.004-.13*u*v-.14*u*u-(.386 if sign<0 else .276)*v
        return x,y,z
    weave(sleeve,lambda u,v:lemon if v>.90 else (royal if u<.43 else claret),9,7,(0,.012,0))
# Fabric falls over the backrest, with a curved golden rib-knit collar.
def shoulder(u,v):
    x,y,z=shirt(u,0)
    return x,y+.242*v,z+.021*sin(pi*v)-.25*v**5
weave(shoulder,jersey,14,6,(0,0,-.01))
pipe([(.151*cos(pi*i/18),shirt(.5+.167*cos(pi*i/18),.013+.06*sin(pi*i/18))[1]-.018,-.012-.059*sin(pi*i/18)) for i in range(19)],.012,lemon,6)
# Raised marigold lettering conforms to the folds.
def mark(x,z,d=.01):
    a=(x-.025*sin(z*4))/(.452-.057*z+.037*z**4)
    return (x,shirt((a+1)/2,z)[1]-d,-z)
def glyph(path,width):
    for a,b in zip(path,path[1:]):
        dx,dy=b[0]-a[0],b[1]-a[1]
        s=.5*width/max(.001,sqrt(dx*dx+dy*dy))
        rows=[]
        for j in range(4):
            x,y=a[0]+dx*j/3,a[1]+dy*j/3
            rows.append([mark(x+dy*s*side,y-dx*s*side,t) for side,t in [(-1,.009),(1,.009),(1,.018),(-1,.018)]])
        loft(rows,lemon)
for i,lines in enumerate([[[[0,1],[0,0],[.5,.53],[1,0],[1,1]]],[[[1,0],[0,0],[0,1],[1,1]],[[0,.5],[.84,.5]]],[[[1,0],[0,0],[0,.5],[1,.5],[1,1],[0,1]]],[[[1,0],[0,0],[0,.5],[1,.5],[1,1],[0,1]]],[[[.5,0],[.5,1]]]]):
    for line in lines:glyph([((i-2)*.105+(x-.5)*.065,.145+.101*y+.009*(i-2)**2) for x,y in line],.017)
# Broad continuous piping with a mitred 1 and rounded rectangular 0.
one=[(-.236,.402),(-.15,.332),(-.095,.332),(-.095,.799),(-.168,.799),(-.168,.43),(-.203,.457)]
loft([[mark(x,y,depth) for x,y in one] for depth in [.014,.028]],lemon)
def number_ring(inset):
    output=[]
    for x,y,a in [(.153,.427,-.5),(.153,.696,0),(.086,.696,.5),(.086,.427,1)]:
        for step in range(6):
            angle=(a+step*.1)*pi
            output.append((x+(.096-inset)*cos(angle),y+(.096-inset)*sin(angle)))
    return output
loft([[mark(x,y,d) for x,y in number_ring(i)] for i,d in [(0,.013),(0,.028),(.067,.028),(.067,.013)]],lemon,False,True)
finish()

# Truncated icosahedron. Twelve dark pentagons share edges with twenty white hexagons.
def football(radius,bright=False):
    bm=bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1)
    bm.normal_update();bm.verts.ensure_lookup_table()
    corners={}
    for v in bm.verts:
        for e in v.link_edges:
            w=e.other_vert(v)
            corners[v,w]=vert((v.co*2+w.co).normalized()*radius)
    for f in bm.faces:
        p=[]
        for e in f.loops:
            a,b=e.vert,e.link_loop_next.vert
            p.extend((corners[a,b],corners[b,a]))
        face(p,'ffcf5c' if bright else 'f8efd7')
    for v in bm.verts:
        tangent=v.normal.orthogonal().normalized()
        cross=v.normal.cross(tangent)
        around=sorted((e.other_vert(v) for e in v.link_edges),key=lambda n:math.atan2(n.co.dot(cross),n.co.dot(tangent)))
        face([corners[v,n] for n in around],'b8761d' if bright else navy)
    bm.free()
start('Football',1.167,-1.017,.34)
football(.298)
finish()
# Book and golden award share a shallow walnut ledge, clear of monitor and poster.
start('HobbyShelf',-1.604,2.045,3.037)
cube(0,0,0,.86,.435,.032,walnut)
cube(0,-.217,0,.86,.009,.015,amber)
for x in [-.329,.329]:cube(x,.18,-.061,.046,.052,.108,coal)
finish()
start('GoldenBall',-1.838,1.988,3.263)
disc(0,0,-.21,.134,.036,navy,12)
disc(0,0,-.174,.122,.012,gold,12)
loft([[(r*cos(tau*i/9),r*sin(tau*i/9),z+.018*(i%2)) for i in range(9)] for r,z in [(.114,-.168),(.065,-.095)]],'a38767')
football(.127,True)
finish()
start('AfterHours',-1.435,1.947,3.218,-.064)
cube(0,0,0,.249,.063,.311,linen)
for y in (-.036,.036):cube(0,y,0,.264,.01,.33,'194947')
cube(-.129,0,0,.016,.081,.33,'123130')
for z in (-.125,.125):cube(-.132,0,z,.018,.084,.009,gold)
for z in (-.142,.142):cube(.005,-.042,z,.216,.002,.003,gold)
finish()
start('CampTicket',.924,2.053,2.622)
frame=frame@Matrix.Rotation(-.124,4,'Y')
cube(0,0,0,.434,.013,.187,'f6dfad')
cube(-.193,-.008,0,.043,.005,.188,claret)
cube(.164,-.008,0,.083,.005,.188,navy)
for i in range(9):cube(.165,-.012,-.064+.016*i,.052,.002,.003 if i%2 else .007,linen)
pipe([(0,.11,.081),(0,-.029,.081)],.013,claret,9)
finish()
# A hand-knit scarf over the front of the window rail.
start('Scarf',-2.754,-1.671,3.986)
for index in (0,1):
    def knit(u,v):
        return .038+.027*sin(7*u+v*3)+.082*v+.035*index,(u-.5)*.26+.141*index+.066*sin(v*5+index),-v*(1.55-.39*index)-.043*u
    def stripes(u,v):
        if v>.933 or u<.1 or u>.9:return lemon
        return claret if int(v*8+index)%2 else royal
    weave(knit,stripes,7,16,(-.012,0,0))
    for i in range(8):
        p=knit(i/7,1)
        pipe([p,(p[0]+.005,p[1]+.009,p[2]-.079-.012*(i%3))],.005,lemon,4)
pipe([(-.22,0,-.04),(.034,0,-.04)],.063,navy,10)
finish()
start('Curtain',-2.772,0,3.968)
for side in (-1,1):
    def fold(u,v):
        spread=.428-.221*exp(-((v-.63)/.19)**2)+.08*v
        return .019+.082*sin(17*u+.5*v)+.016*v,(-1.814 if side<0 else 1.052)-side*spread*u,-2.548*v+.02*cos(u*19)*v
    weave(fold,lambda u,v:'d6bd91' if .56<v<.664 else 'f5e9ce',15,9,(-.008,0,0),'dbcbae')
pipe([(.028,-1.948,.04),(.028,1.16,.04)],.035,'925735',9)
finish()
# Glazed cup, a small stained ring and soft leads by the existing headphone hook.
start('Coffee',-2.605,.523,1.583)
def arc(r,z):return [(r*cos(i*tau/20),r*sin(i*tau/20),z) for i in range(20)]
loft([arc(r,z) for r,z in [(.087,0),(.117,.212),(.114,.224),(.103,.224),(.095,.172),(.068,.025)]],['21615d','e8c48b',linen,linen,'e1c8a1','21615d'],True,True)
disc(0,0,.18,.098,.008,'532310',20)
pipe([(.01,-.098-.081*sin(pi*i/10),.116+.07*cos(pi*i/10)) for i in range(11)],.016,'21615d',7)
finish()
start('Cables',0,0,0)
loft([[(-2.597+r*cos(a),.238+r*sin(a),z) for a in [i*tau/24 for i in range(25-1)]] for r,z in [(.103,1.5821),(.104,1.583),(.092,1.583),(.091,1.5821)]],'c68e59',False,True)
for path in [[(-2.332,-.129,1.06),(-2.32,-.164,.86),(-2.41,-.167,.758),(-2.505,-.142,.802),(-2.55,-.124,.91),(-2.546,.034,1.404)],
             [(-2.464,.753,1.63),(-2.567,.916,1.601),(-2.578,1.062,1.595),(-2.485,1.31,1.595),(-2.27,1.486,1.595),(-1.58,1.626,1.595),(-.65,1.213,1.592)]]:
    pipe(path,.011,'293239',6)
finish()
start('Crest',2.687,-1.87,1.25)
frame=frame@Matrix.Diagonal(Vector((.84,1,.80,1)))
for i in range(5):cube((i-2)*.029,0,.009*abs(i-2),.029,.006,.117-.017*abs(i-2),royal if i%2 else claret)
cube(0,-.003,.061,.151,.003,.012,lemon)
finish()
# Additional meshes only, no scene reset or replaced user geometry.
assert all(not studio.all_objects.get(name) for name in built)
group=bpy.data.collections.new("After Hours 22")
studio.children.link(group)
for name,data in built.items():
    ob=bpy.data.objects.new(name,data)
    group.objects.link(ob);ob.location=anchor
studio['edition']=22
bpy.context.view_layer.update()
assert bpy.context.active_object==prior
bpy.ops.wm.save_as_mainfile(filepath=str(target))
result=dict(path=bpy.data.filepath,active=prior.name,tris={k:sum(len(p.vertices)-2 for p in m.polygons) for k,m in built.items()})
