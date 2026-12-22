"""One-time detail pass inside the already open Blender Lab session."""
target=root/'studio/Studio-Imam-18.blend'
assert Path(bpy.data.filepath)==root/'studio/Studio-Imam-17.blend'
assert not target.exists() and (root/'studio/checkpoints/CP18-start.blend').exists()
assert bpy.context.active_object.name=='Chair' and bpy.context.mode=='OBJECT'
exec((root/'studio/forms.py').read_text())
assert studio['edition']==17
assert not bpy.data.is_dirty
selected=bpy.context.view_layer.objects.active
crimson='bd2036'
scarlet='e32638'
rubber='141625'
navy='1f2d48'
silver='c7c8c5'
paper='fff9e7'
mat(silver,.24,.72)
mat(crimson,.35,.16)
mat('defaff',.23,.05,1.65)
mat('f45f1a',.38,0,3)
def shell(rings,c,smooth=True):
    """Closed loft with independently shaped sections and correct end caps."""
    bm=bmesh.new()
    vs=[[bm.verts.new(p) for p in row] for row in rings]
    for row,nextrow in zip(vs,vs[1:]):
        for j in range(len(row)):
            face=bm.faces.new((row[j-1],row[j],nextrow[j],nextrow[j-1]))
            face.smooth=smooth
    bm.faces.new(vs[0]);bm.faces.new(vs[-1])
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    return prim(bm,(0,0,0),c)
def lace(points,r,c,n=6):
    for p,q in zip(points,points[1:]):rod(p,q,r,c,n)
def disc(x,y,z,a,h,c,n=16):
    cyl(x,y,z,a,h,c,n=n,b=0)
def front(x,y,z,a,h,c,n=16):
    cyl(x,y,z,a,h,c,(90,0,0),n=n,b=0)
def glass_profile(x,y,z,r,profile,c,n=14):
    shell([[(x+r*w*cos(t*2*pi/n),y+r*w*sin(t*2*pi/n),z+h) for t in range(n)] for h,w in profile],c)
# Replace the flat digital indicator with eight independent discharge tubes.
group='Clock'
box(2.545,2.081,3.619,1.174,.31,.152,'555454',.023)
box(2.545,1.926,3.62,1.144,.022,.124,silver,.008)
box(2.545,2.078,3.699,1.145,.287,.018,'294c40',.005)
box(2.545,1.923,3.558,1.175,.039,.018,ink,.005)
for x in [2.014,3.076]:
    for y in [1.969,2.171]:disc(x,y,3.718,.018,.03,brass,10)
    front(x,1.913,3.624,.017,.015,ink,12)
    box(x,1.901,3.624,.024,.004,.004,silver,0,(0,34,0))
for i in range(16):
    x=2.061+i*.064
    box(x,1.968,3.716,.034,.014,.018,amber if i%3 else crimson,0)
    box(x,1.967,3.726,.005,.015,.004,brass,0)
for i in range(8):
    x=2.545+(i-3.5)*.133
    for h,w,d,c in [(3.726,.063,.033,ink),(3.749,.059,.014,brass),(3.766,.056,.019,'3d2c28'),(3.961,.046,.008,steel)]:
        disc(x,2.061,h,w,d,c)
    for sign in [-1,1]:
        rod((x+sign*.039,2.06,3.769),(x+sign*.039,2.06,3.964),.0029,steel,6)
    cyl(x,2.078,3.864,.044,.189,'322425',n=12,b=0)
group='Tubes'
tube=mat('9ba7b2',.16,0)
bs=tube.node_tree.nodes.get('Principled BSDF')
bs.inputs['Alpha'].default_value=.19
bs.inputs['Transmission Weight'].default_value=.13
for i in range(8):
    glass_profile(2.545+(i-3.5)*.133,2.061,3.751,.057,[(0,.89),(.018,1),(.209,1),(.229,.89),(.245,.63),(.252,.21),(.271,.12),(.275,.05)],'9ba7b2',16)

# Foreground paperbacks with sewn signatures, folded endpapers and rolled spines.
group='Books'
for i in range(7):
    book(-1.701+i*.158,2.066,3.53,.145,.185,.515+i%2*.048,[walnut,olive,amber][i%3])
for i,c in enumerate(['662e25','176761','343332','935267']):
    group='Manga'+(str(i) if i else '')
    x=-2.019+i*.413
    box(x,1.884,3.828,.372,.119,.569,paper,.005)
    for y in (1.819,1.949):box(x,y,3.828,.391,.011,.59,c,.004)
    box(x-.188,1.884,3.828,.017,.137,.59,c,.007)
    for j in range(3):
        box(x-.001,1.853+.03*j,4.113,.366,.003,.001,bone,0)
        box(x+.186,1.853+.03*j,3.828,.001,.003,.558,bone,0)
group='Metro'
box(-1.146,1.983,4.142,.778,.207,.04,ink,.006)
box(-1.146,1.97,4.241,.711,.177,.143,silver,.028)
box(-1.146,1.879,4.21,.69,.01,.018,orange,0)
for j in range(9):box(-1.454+j*.077,1.878,4.261,.054,.009,.048,navy,.006,seg=1)
for dx in [-.245,.245]:front(-1.146+dx,1.945,4.175,.035,.115,black,10)

# Film camera with two finders, knurled focusing ring, and a loose striped strap.
group='Photo'
x=-.213
box(x,1.981,3.731,.587,.282,.368,'222226',.034,seg=3)
box(x,1.981,3.945,.602,.297,.089,silver,.016)
box(x,1.981,3.553,.594,.287,.042,silver,.012)
for dx in [-.207,.196]:
    disc(x+dx,1.982,4.005,.061,.035,ink)
    disc(x+dx,1.982,4.024,.056,.012,silver)
for dx,w in [(.05,.081),(.175,.118)]:
    box(x+dx,1.828,3.947,w+.024,.017,.074,ink,.006)
    box(x+dx,1.817,3.947,w,.008,.057,'395668',.004)
    box(x+dx-.012,1.811,3.966,w*.7,.002,.006,glass,0)
disc(x-.091,1.951,3.999,.029,.024,crimson)
for yy,r,c,t in [(1.828,.167,silver,.055),(1.782,.155,ink,.058),(1.747,.157,steel,.017),(1.708,.154,'282629',.077),(1.669,.148,silver,.012),(1.656,.14,black,.017),(1.646,.103,ink,.014),(1.636,.088,'192639',.008)]:
    front(x+.012,yy,3.725,r,t,c,32)
for i in range(28):
    a=2*pi*i/28
    rod((x+.012+.155*cos(a),1.678,3.725+.155*sin(a)),(x+.012+.155*cos(a),1.735,3.725+.155*sin(a)),.006,steel if i%7==0 else ink,5)
ball(x+.012,1.635,3.725,.079,.024,.079,'28455e')
ball(x-.015,1.611,3.755,.022,.004,.013,'bbdcca')
front(x-.186,1.83,3.835,.033,.02,brass)
front(x-.186,1.815,3.835,.022,.014,ink)
group='Strap'
for sign in (-1,1):
    x0=x+.299*sign
    pts=[(x0,1.942,3.83),(x0+.024*sign,1.839,3.689),(x0+.032*sign,1.755,3.557),(x+.226*sign,1.687,3.552),(x+.13*sign,1.681,3.551)]
    lace(pts,.019,navy)
    lace([(a,b-.014,c+.004) for a,b,c in pts],.009,crimson)
    front(x0,1.929,3.841,.024,.036,brass)
rod((x-.251,1.817,3.807),(x-.249,1.809,3.744),.006,brass)
ball(x-.249,1.798,3.705,.019,.008,.038,scarlet,n=8)
for side in (-1,1):
    for i in range(4):rod((x-.249,1.797,3.708),(x-.249+.04*side,1.795,3.708+(i-1.5)*.027),.004,scarlet,5)
group='Decal'
disc(-1.626,.308,1.66155,.073,.0008,white,36)

# Low-slung crawler, body panels, reflective split eye lenses and articulated legs.
group='SpiderBot'
x,y=-2.535,1.924
box(x,y,3.575,.494,.368,.09,'783d2c',.012)
for j in range(2):
    for i in range(5):box(x+(i-2)*.097,y-.186,3.556+j*.041,.091,.011,.035,['985338','ba6946','80422e'][(i+j)%3],0)
ball(x,y,3.742,.141,.151,.086,rubber,n=18)
ball(x,y-.022,3.798,.156,.153,.117,crimson,n=20)
def head(a,b):
    return (x+.1575*sin(a)*cos(b),y-.022-.155*cos(a)*cos(b),3.798+.119*sin(b))
for i in range(-3,4):
    lace([head(i*.41,j*.205) for j in range(1,9)],.0028,ink,5)
for j in (2,4,6):
    lace([head(i*.205,.21*j) for i in range(-7,8)],.0029,ink,5)
for side in (-1,1):
    for i in range(4):
        u=i-1.5
        p=(x+side*.109,y+u*.046,3.745)
        q=(x+side*(.221-.025*abs(u)),y+u*.101,3.83-.011*i)
        r=(x+side*(.298-.028*abs(u)),y+u*.142,3.713)
        t=(x+side*(.226-.008*abs(u)),y+u*.111,3.617)
        if i==0:t=(x+side*.218,y-.235,3.557)
        rod(p,q,.018,rubber,8);rod(q,r,.02,navy,8);rod(r,t,.014,ink,8)
        rod(Vector(q).lerp(Vector(r),.28),Vector(q).lerp(Vector(r),.79),.021,crimson,8)
        rod(Vector(p).lerp(Vector(q),.28),Vector(p).lerp(Vector(q),.72),.019,silver,8)
        for node in (q,r):
            front(*node,.029,.037,rubber,10)
            front(node[0],node[1]-.02,node[2],.014,.009,scarlet,10)
    for scale,c,d in [(1.16,ink,0),(.94,'defaff',-.006)]:
        base=[(.015,.0),(.044,.007),(.085,.029),(.126,.053),(.109,.003),(.091,-.022),(.062,-.033),(.033,-.022)]
        ring=[(x+side*(.068+(a-.068)*scale),y-.186+.39*a+d,3.793+b*scale) for a,b in base]
        shell([ring,[(a,b+.021,c0) for a,b,c0 in ring]],c,False)

# Foot-shaped lasts. Profiles vary independently at the toes, arch and heel.
group='Sneakers'
for side,center,theta in [(-1,(.216,.251),-.295),(1,(.556,.432),.36)]:
    def foot(x,y,z):
        return (center[0]+x*cos(theta)-y*sin(theta),center[1]+x*sin(theta)+y*cos(theta),z)
    def profile(cy,rx,ry,h,curve=0,shift=0,n=24):
        ring=[]
        for i in range(n):
            a=i*2*pi/n
            vx=math.copysign(abs(cos(a))**.79,cos(a))
            vy=math.copysign(abs(sin(a))**.82,sin(a))
            w=rx*(1-.13*vy-.105*math.exp(-((vy-.21)/.27)**2))
            ring.append(foot(w*vx+side*(.014*vy+shift),cy+ry*vy,h+curve*vy+.016*max(0,-vy)**5))
        return ring
    def layer(c,*rows):shell([profile(*row) for row in rows],c)
    layer('9d1c2b',(0,.122,.277,.043),(0,.132,.283,.05),(0,.132,.284,.07))
    layer('f7ebd6',(0,.132,.284,.069),(0,.134,.286,.079),(0,.132,.282,.111),(0,.127,.279,.115))
    layer('e9e4d8',(0,.128,.277,.112),(0,.126,.274,.155,.016),(.012,.121,.251,.195,.037),(.073,.111,.192,.247,.059),(.13,.113,.125,.301,.04))
    layer(crimson,(0,.131,.281,.111),(0,.133,.281,.141,.01),(.001,.13,.272,.173,.022),(.024,.119,.246,.183,.025))
    layer(navy,(.121,.112,.139,.245,.037),(.129,.119,.139,.323,.018),(.132,.12,.133,.382,.012),(.133,.114,.124,.405,.006))
    layer(crimson,(.128,.123,.136,.292,.027),(.131,.125,.136,.355,.022),(.132,.123,.131,.37,.018))
    layer(rubber,(.133,.116,.128,.39,.014),(.132,.119,.13,.401,.012),(.132,.103,.116,.415,.008),(.132,.085,.092,.411,.006),(.132,.072,.082,.368))
    # Inset and tongue
    layer('1b1921',(.131,.08,.089,.366),(.131,.079,.088,.376))
    tongue=box(*foot(0,-.035,.299),.158,.039,.241,rubber,.017,(-29,0,theta*180/pi))
    box(*foot(0,.003,.397),.088,.011,.052,scarlet,.005,(-29,0,theta*180/pi))
    for sign in (-1,1):
        # Side panel inlays and racing chevrons.
        def panel(shape,c,depth):
            shell([[foot(sign*(dist+d),yy,zz) for dist,yy,zz in shape] for d in (depth,depth+.004)],c,False)
        panel([(.122,-.144,.17),(.124,-.113,.217),(.114,.029,.298),(.116,.147,.282),(.112,.177,.185),(.116,.009,.151)],paper,.002)
        panel([(.121,-.13,.214),(.122,-.041,.201),(.122,.142,.264),(.109,.21,.286),(.12,.143,.279),(.123,-.038,.224)],rubber,.007)
        panel([(.126,.088,.127),(.125,.123,.198),(.118,.18,.261),(.096,.236,.264),(.097,.24,.136)],crimson,.003)
        for i in range(7):
            v=-.121+i*.023
            p=foot(sign*(.075+.014*i/6),v,.213+i*.029)
            q=foot(-sign*(.074+.012*i/6),v+.025,.228+i*.029)
            ball(*p,.014,.012,.014,crimson,n=7)
            lace([p,foot(0,v+.008,.232+i*.029+sign*.004),q],.0068,rubber,6)
        lace([foot(sign*.043,-.006,.37),foot(sign*.087,-.054,.33),foot(sign*.126,-.092,.266),foot(sign*.135,-.082,.208)],.0054,black)
        for j in range(3):
            for i in range(5):
                yy=.066+i*.024+(j%2)*.012
                rod(foot(sign*.119,yy,.319+j*.017),foot(sign*.129,yy,.319+j*.017),.0038,'741e2d',6)
        for i in range(9):
            rod(foot(sign*.126,-.125+.03*i,.092),foot(sign*.128,-.11+.03*i,.092),.0017,bone,5)
    for j in range(2):
        for i in range(-2,3):
            yy=-.188+j*.023
            rod(foot(i*.018,yy,.166),foot(i*.018,yy,.18+j*.006),.003,black,6)
# The board has two separate photographic mounts. Retain the artist's notes and ticket.
group='Memento'
for i,(x,z,a) in enumerate([(1.014,3.063,7),(2.045,2.988,-7)]):
    box(x,2.042,z,.474,.022,.465,paper,.004,(0,a,0))
    front(x-.026,2.013,z+.198,.022,.026,crimson if not i else brass)
    box(x+.131,2.019,z+.212,.144,.009,.047,'d6bb88',.002,(0,16 if not i else -15,0))
assemble()
# Attach flat printed faces to the real objects in Blender. The site replaces
# these surfaces with live CMS textures on the same meshes.
sheets=bpy.data.collections.new('CP18 · Cetakan')
studio.children.link(sheets)
texture=bpy.data.images.load(str(root/'studio/prints18.png'))
texture.pack()
def print_face(name,parent,center,w,h,col,row,flat=False):
    x,y,z=center
    material=bpy.data.materials.new('Print · '+name)
    material.use_nodes=True
    image=material.node_tree.nodes.new('ShaderNodeTexImage')
    image.image=texture
    bs=material.node_tree.nodes.get('Principled BSDF')
    material.node_tree.links.new(image.outputs[0],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=.58
    if flat:
        uv=[(.5+.493*cos(i*2*pi/40),.5+.493*sin(i*2*pi/40)) for i in range(40)]
    else:uv=[(0,0),(1,0),(1,1),(0,1)]
    verts=[(x+(u-.5)*w,y+(v-.5)*h if flat else y,z if flat else z+(v-.5)*h) for u,v in uv]
    mesh=bpy.data.meshes.new('Ink · '+name)
    mesh.from_pydata(verts,[],[list(range(len(verts)))])
    mesh.materials.append(material)
    coords=mesh.uv_layers.new()
    for j,(u,v) in enumerate(uv):
        coords.data[j].uv=((col+.005+u*.99)/3,(1-row+.5+(v-.5)*(.66 if flat else .99))/2)
    ob=bpy.data.objects.new('Print · '+name,mesh)
    sheets.objects.link(ob);ob.parent=studio.all_objects[parent];ob['print18']=True
for i,name in enumerate(['AoT','Frieren','Steins;Gate','Oregairu']):
    print_face(name,'Manga'+(str(i) if i else ''),(-2.019+i*.413,1.8127,3.828),.386,.584,i%3,i//3)
print_face('Brooklyn','CityPrint',(-2.464,2.167,2.791),.607,.875,1,1)
print_face('Vinyl','Decal',(-1.626,.308,1.6621),.145,.145,2,1,True)
def label(parent,name,body,x,y,z,size,c):
    font=bpy.data.curves.new(name,'FONT')
    font.body=body;font.size=size;font.align_x='CENTER';font.align_y='CENTER';font.extrude=.0006
    ob=bpy.data.objects.new(name,font);sheets.objects.link(ob);ob.parent=studio.all_objects[parent]
    ob.location=(x,y,z);ob.rotation_euler=(pi/2,0,0)
    font.materials.append(mat(c))
for i,n in enumerate('1.048596'):label('Clock','Digit '+str(i),n,2.545+(i-3.5)*.133,2.024,3.864,.136,'f45f1a')
label('Photo','Rangefinder','ELECTRO 35',-.374,1.83,3.947,.03,ink)
label('Clock','Nameplate','DIVERGENCE     METER',2.545,1.913,3.615,.047,ink)
label('Memento','Work','INOVINDO',1.01,2.026,2.922,.036,ink)
label('Memento','Exchange','PMM  04',2.04,2.026,2.845,.036,ink)
studio['edition']=18
bpy.context.view_layer.objects.active=selected
bpy.context.view_layer.update()
exported=[o for o in studio.all_objects if o.type=='MESH' and not o.get('print18')]
triangles=sum(len(f.vertices)-2 for o in exported for f in o.data.polygons)
result=dict(parts=len(exported),triangles=triangles,active=selected.name)
bpy.ops.wm.save_as_mainfile(filepath=str(target))
result['file']=bpy.data.filepath
