"""CP21. Shape three existing props in the open Studio Imam session only."""
import math
from math import sin,cos,pi,exp,sqrt,tau
import bmesh
from mathutils import Vector,Matrix

base=root/'studio/Studio-Imam-20.blend'
target=root/'studio/Studio-Imam-21.blend'
studio=bpy.data.collections["Studio Imam"]
assert bpy.context.mode=='OBJECT' and not bpy.app.is_job_running('RENDER')
assert (Path(bpy.data.filepath),studio.get('edition')) in [(base,20),(target,21)]
active=bpy.context.active_object
assert active and active.name not in ('Watch','Gadang','Mask')
if Path(bpy.data.filepath)==base:
    assert [len(studio.all_objects[k].data.vertices) for k in ('Mask','Watch','Gadang')]==[2648,2484,5432]
    copy=root/'studio/checkpoints/CP21-active.blend'
    if not copy.exists():
        bpy.ops.wm.save_as_mainfile(filepath=str(copy),copy=True)
    assert copy.exists() and Path(bpy.data.filepath)==base
else:
    assert not bpy.data.is_dirty
    assert all(studio.all_objects[k].data.name.startswith('SM_'+k+'_21') for k in ('Watch','Gadang','Mask'))
assert Path(bpy.data.filepath)==target or not target.exists()
exec((root/'studio/forms.py').read_text(encoding='utf8'))

# Work on fresh mesh data until all three manifold checks pass. Keep object
# IDs and transforms intact so the artist's scene and CMS pick targets survive.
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
    data=bpy.data.meshes.new('SM_'+key+'_21')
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

# Rest shape of a thin hood with an uneven gathered neck, stiff eye pieces
# and a double folded hem. The lower layer is compressed against the paper.
start('Mask',2.21,.904,2.502,.265)
scarlet='b7122c'; shadow='710e24'; piping='321e29'; edge='131321'; silver='e5eff5'
mat(scarlet,.8);mat(shadow,.93);mat(piping,.34,.19);mat(edge,.24,.21);mat(silver,.37,.3)
def gauss(t,w):return exp(-(t/w)**2)
def rest(u,v):
    neck=gauss(v-.045,.24)
    crown=max(0,(v-.702)/.298)
    width=(.199-.040*gauss(v-.22,.161)+.012*cos(v*13+.4)+.009*sin(v*19))
    width*=sqrt(max(.012,1-crown**2))
    x=u*width+.018*sin(v*5.8+.62)+.006*sin(v*27+u*3)*neck
    y=-.268+.527*v+.019*sin(6*u+.76)*neck+.013*u**2*neck+.008*sin(u*4+v*6)*(1-v)
    envelope=max(0,1-abs(u)**2.7)**.52*max(.03,1-crown**2)**.65
    puff=.046+.055*gauss(v-.583,.23)+.023*gauss(v-.54,.124)*gauss(u,.19)
    folds=.023*sin(u*9+v*8+.8)*gauss(v-.095,.22)+.013*cos(u*15-v*14)*neck
    folds+=.031*gauss(v-.282-.078*u-.045*sin(u*6),.043)-.018*gauss(v-.344-.084*u,.04)
    folds+=.024*gauss(v-.835+.098*u,.047)*(.25+abs(u))+.009*sin(u*12+v*19)*gauss(v-.895,.104)
    z=.009+.007*(.5+.5*sin(v*23+u*2))+.008*sin(17*v+u*4)*abs(u)**4
    z+=max(.014,puff+folds)*envelope+.011*neck*(.5+.5*cos(9*u-1))
    return Vector((x,y,max(.012,z)))

# Short constrained gravity settle. The lens zones stay stiff and the folds
# relax towards their rest curvature, with the lower fabric as collision plane.
nx,ny=30,38
cloth=[[rest(2*i/nx-1,j/ny) for i in range(nx+1)] for j in range(ny+1)]
ref=[[p.z for p in row] for row in cloth]
speed=[[0.]*(nx+1) for row in cloth]
for step in range(22):
    for j,row in enumerate(cloth):
        for i,p in enumerate(row):
            if .44<j/ny<.76 and abs(i/nx-.5)<.42:continue
            adj=[cloth[b][a].z for a,b in ((i-1,j),(i+1,j),(i,j-1),(i,j+1)) if 0<=a<=nx and 0<=b<=ny]
            speed[j][i]=.67*speed[j][i]+.16*(sum(adj)/len(adj)-p.z)+.095*(ref[j][i]-p.z)-.00066
            p.z=max(.009,p.z+speed[j][i])
def textile(u,v,d=0):
    a=max(0,min(nx,(u+1)*nx*.5));b=max(0,min(ny,v*ny))
    i,j=min(nx-1,int(a)),min(ny-1,int(b))
    p,q=cloth[j],cloth[j+1]
    return p[i].lerp(p[i+1],a-i).lerp(q[i].lerp(q[i+1],a-i),b-j)+Vector((0,0,d))
rows=[[vert(p) for p in line] for line in cloth]
for a,b in zip(rows,rows[1:]):bridge(a,b,scarlet,True,False)
outline=cloth[0][:-1]+[r[-1] for r in cloth[:-1]]+cloth[-1][:0:-1]+[r[0] for r in cloth[:0:-1]]
border=rows[0][:-1]+[r[-1] for r in rows[:-1]]+rows[-1][:0:-1]+[r[0] for r in rows[:0:-1]]
under=[vert((p.x*.972,p.y*.989,.001)) for p in outline]
# Roll the lip inward. The dark fabric recedes inside the open end.
bridge(border[nx:]+border[:1],under[nx:]+under[:1],shadow,True,False)
lip=border[:nx+1]
ends=[[lip[0]],[lip[-1]]]  # End caps for the folded opening.
for fraction,inset,colour in [(.83,.003,scarlet),(.68,.020,'500e1d'),(.27,.025,'290e1d'),(.16,.004,'600e1c'),(.1,0,scarlet)]:
    strand=[]
    for i,p in enumerate(cloth[0]):
        opening=.12+.88*sin(pi*i/nx)**.7
        strand.append(vert((p.x*(.972+.028*fraction),p.y*(.989+.011*fraction)+opening*inset,.001+(p.z-.001)*fraction)))
    bridge(lip,strand,colour,True,False)
    ends[0].append(strand[0]);ends[1].append(strand[-1])
    lip=strand
bridge(lip,under[:nx+1],shadow,True,False)
for e,bottom in zip(ends,[under[0],under[nx]]):face(e+[bottom],shadow)
# Project the underside onto the paper with the same boundary as the folds.
face(under,shadow)
pipe([textile(i/15-1,.015,.0003) for i in range(31)],.0034,shadow,7)
pipe([textile(i/15-1,.038,.0003) for i in range(31)],.0013,'ef5f58',5)

# Raised web ribs follow the settled cloth, around a small centre lozenge.
def web(theta,r,d=.0014):
    return textile(r*cos(theta),.555+r*sin(theta)*.417,d)
for i in range(14):
    a=tau*i/14+pi/14
    reach=min(.993/max(.001,abs(cos(a))),(.435 if sin(a)>0 else .528)/(.417*abs(sin(a))))
    pipe([web(a,.063+(reach-.063)*j/23) for j in range(24)],.00165,piping)
for r in (.073,.28,.486,.704,.938):
    path=[]
    for i in range(14):
        for j in range(4):
            path.append(web((i+j/4)*tau/14+pi/14,r*(1-.058*sin(pi*j/4))))
    pipe(path,.00155,piping,closed=True)
for sign in (-1,1):
    pipe([textile(sign*(.99-.186*j/12),.301-.273*j/12,.001) for j in range(13)],.0015,piping)
pipe([textile(i/15-1,.092-.032*cos(i*pi/5),.001) for i in range(31)],.0015,piping)
# Curved, upswept eye rims with a raised black gasket and an inset silver lens.
def curve(a,b,c,d,n):
    return [tuple((1-t)**3*p+3*t*(1-t)**2*q+3*t*t*(1-t)*r+t**3*s for p,q,r,s in zip(a,b,c,d)) for t in [i/n for i in range(n)]]
lens=curve((.089,.552),(.199,.599),(.633,.701),(.848,.783),12)+curve((.848,.783),(.921,.664),(.824,.504),(.565,.46),10)+curve((.565,.46),(.388,.427),(.204,.486),(.089,.552),9)
for sign in (-1,1):
    def rim(k,lift):
        return [textile(sign*(.505+(x-.505)*k),.591+(y-.591)*k,lift) for x,y in lens]
    loft([rim(1,-.005),rim(1,.009),rim(.961,.015),rim(.831,.015),rim(.795,.011),rim(.795,-.005)],[edge,edge,edge,'3d414a',edge,edge],True,True)
    rings=[[vert(p) for p in rim(k,d)] for k,d in [(.826,.002),(.826,.011),(.61,.017),(.32,.021)]]
    for a,b in zip(rings,rings[1:]):bridge(a,b,silver,True)
    face(rings[0],edge)
    centre=vert(textile(sign*.505,.591,.022))
    for i,k in enumerate(rings[-1]):face([rings[-1][i-1],k,centre],silver,True)
finish()

# Hollow dimensional cuff. Sections run along the forearm, with a broad
# flat on top for the display, a dark inner sleeve and segmented end caps.
start('Watch',2.677,.87,2.4865,-.627)
alloy='c2c9d9';chrome='eef2fb';rubber='242433';steelblue='6a728a';rose='c01c3a';ruby='ed2636';shade='424351'
for col,r,m,e in [(alloy,.28,.38,0),(chrome,.23,.43,0),(steelblue,.29,.52,0),(rubber,.55,.18,0),(ruby,.24,.22,0),(rose,.28,.42,0),('ff841c',.22,.06,1.25),('ffec99',.25,0,1.3)]:
    mat(col,r,m,e)
def section(x,r=1):
    points=[]
    for i in range(32):
        a=tau*i/32
        y=cos(a);z=sin(a)
        points.append((x,.162*r*math.copysign(abs(y)**.815,y),.144+.144*r*math.copysign(min(abs(z)**.77,.865),z)))
    return points
def shell(spec,inks):
    loft([section(x,r) for x,r in spec],inks,False,True)
shell([(-.163,.735),(-.163,.942),(-.154,1),(.149,1),(.161,.933),(.161,.735)],[shade,chrome,alloy,steelblue,rubber,rubber])
for side in [-1,1]:
    def edge_band(x1,x2,r1,r2,c):
        shell([(side*x1,.88),(side*x1,r1),(side*x2,r2),(side*x2,.88)],[shade,c,shade,rubber])
    edge_band(.144,.152,1.003,1.003,shade)
    edge_band(.151,.16,1.004,.984,alloy)
    edge_band(.16,.167,.971,.92,steelblue)
    for i in range(10):
        a=tau*i/10
        def arc(t):
            return [(side*x,r*cos(t),.144+r*sin(t)) for x,r in ((.161,.107),(.174,.109),(.176,.124),(.16,.129))]
        loft([arc(a+.05+.54*j/3) for j in range(4)],rose)
edge_band(-.125,-.121,1.003,1.003,shade)
edge_band(-.147,-.129,1.005,1.005,chrome)
# The joints follow the sleeve instead of ending at the flat top plate.
def side_seam(path,r,col):
    pts=[(x,-.162*cos(a)**.815,.144+.144*math.copysign(min(.865,abs(sin(a))**.77),a)) for x,a in path]
    pipe(pts,r,col,5)
side_seam([(-.118,-.19),(-.075,-.19),(-.027,.057),(.023,.057),(.07,.252),(.147,.252)],.0022,shade)
side_seam([(-.118,-.24),(-.075,-.24),(-.027,.009),(.023,.009),(.07,.201),(.147,.201)],.0017,chrome)
for x in (.032,.044,.056):
    side_seam([(x,-.22),(x,-.135),(x,-.05)],.0023,steelblue)
for x in (-.05,.108):
    side_seam([(x,.116),(x,.28),(x,.45),(x,.62),(x,.83)],.0019,steelblue)
# Faceted top case and bevel around the screen.
def bevelpath(x,y,w,h,b):
    l,r=x-w/2,x+w/2
    a,t=y-h/2,y+h/2
    return [(l+b,a),(r-b,a),(r,a+b),(r,t-b),(r-b,t),(l+b,t),(l,t-b),(l,a+b)]
layer(bevelpath(.005,0,.3,.271,.035),.223,.046,steelblue,.008)
layer(bevelpath(.005,0,.296,.265,.032),.244,.036,alloy,.014)
layer(bevelpath(-.132,0,.047,.246,.01),.259,.024,chrome,.004)
cube(-.106,0,.28,.005,.233,.003,rubber)
cube(-.139,.015,.284,.003,.181,.0018,rose)
for y in [.083,.061,-.063]:cube(-.131,y,.284,.019,.006,.002,rose)
pipe([(-.14,-.073,.284),(-.128,-.087,.284),(-.128,-.106,.284)],.002,rose,6)
screen=[(-.089,-.085),(-.071,-.105),(-.048,-.105),(.104,.035),(.104,.088),(.089,.103),(-.076,.103),(-.089,.088)]
def window(scale):
    return [((x+.01)*scale-.01,(y-.017)*scale+.017) for x,y in screen]
layer(window(1.055),.278,.006,rubber,.002)
layer(window(1.007),.281,.009,chrome,.004)
layer(window(.934),.288,.005,rubber,.002)
layer(window(.857),.292,.004,'a8321b')
# Warm display, engraved ticks, micro display and triangular locator.
layer(window(.807),.295,.002,'f25910')
layer([(-.063,-.066),(.065,.067),(-.063,.067)],.2967,.001,'ff841c')
layer([(-.061,-.026),(.003,.059),(-.061,.059)],.2976,.0006,'ffbb39')
for j in range(7):
    cube(-.05+.012*j,.076,.298,.006,.003,.001,'ffec99')
for j in range(6):
    cube(-.063,-.03+.014*j,.2988,.008 if j%2 else .013,.0014,.001,'ffc94d')
segments=[(0,1,1,0),(.5,.5,0,1),(.5,-.5,0,1),(0,-1,1,0),(-.5,-.5,0,1),(-.5,.5,0,1),(0,0,1,0)]
for i,digit in enumerate(["03456","6","12","023456","12","012345"]):
    for idx in digit:
        x,y,w,h=segments[int(idx)]
        cube(-.043+i*.016+x*.01,.044+y*.011,.2994,.0023+.008*w,.0024+.01*h,.001,'5c2521')
pipe([(-.05,.023,.299),(.038,.023,.299)],.0013,'ffec99',5)
disc(.066,.061,.297,.013,.001,'654158',10)
disc(.066,.061,.298,.009,.001,'8996d4',10)
for x,y,r,c in [(.076,-.059,.034,ruby),(.008,-.085,.021,chrome)]:
    disc(x,y,.28,r+.005,.005,chrome,20)
    disc(x,y,.284,r,.005,rubber,20)
    disc(x,y,.288,r-.003,.009,rose if c==ruby else steelblue,20)
    disc(x,y,.296,r-.006,.005,c,20)
for path in [[(.009,-.121),(.098,-.121),(.137,-.082),(.137,-.039)],[(.122,-.024),(.122,.077),(.134,.091)]]:
    pipe([(x,y,.281) for x,y in path],.0019,shade)
finish()

# Rumah Gadang. Three nested concave roof spans and one projecting porch,
# stepped up from the undercroft. Carved arches, panels and repeated inlay.
start('Gadang',1.441,2.002,3.53)
teak='451728';inlay='e8a945';dark='24192b';tile='243548';copper='c66833'
wine='882739'; saffron='fccb70';trim='6a2a27'
cube(0,-.012,.016,.999,.536,.032,'49231b')
cube(0,-.012,.035,.987,.521,.008,inlay)
cube(0,-.012,.043,.993,.53,.01,trim)
# Piered open lower storey.
for side in (-1,1):
    for i in range(5):
        x=side*(.088+.092*i)
        for y in (-.148,.145):
            cube(x,y,.101,.019,.032,.109,dark)
            cube(x,y,.063,.025,.036,.037,'55393a')
            cube(x,y,.141,.026,.041,.011,inlay)
    for i in range(4):
        x=side*(.134+i*.092)
        arch=[(x+.046*cos(pi*j/10),.084+.049*sin(pi*j/10)**.65) for j in range(11)]
        loft([[(a,y,b) for a,b in arch+[(x-.046,.152),(x+.046,.152)]] for y in (-.163,-.142)],wine)
        pipe([(a,-.164,b) for a,b in arch],.0028,saffron,4)
cube(0,0,.154,.916,.354,.023,dark)
cube(0,0,.257,.896,.33,.183,teak)
cube(0,0,.34,.896,.252,.014,trim)
cube(0,-.176,.329,.908,.009,.007,copper)
for z,h,c in [(.166,.008,inlay),(.187,.007,copper),(.196,.008,dark),(.321,.007,inlay),(.333,.009,wine)]:
    cube(0,0,z,.924,.36,h,c)
def diamond(x,y,z,w,h,ink):
    loft([[(x+w,y+d,z),(x,y+d,z+h),(x-w,y+d,z),(x,y+d,z-h)] for d in (0,.004)],ink)
for side in [-1,1]:
    for i in range(4):
        x=side*(.134+.092*i)
        cube(x,-.168,.247,.056,.014,.093,inlay)
        cube(x,-.177,.247,.047,.009,.087,'180f20')
        cube(x,-.183,.203,.055,.012,.004,saffron)
        cube(x,-.182,.284,.049,.008,.003,copper)
        for j in (-1,0,1):
            diamond(x+j*.025,-.177,.176,.009,.007,saffron)
            diamond(x+j*.025,-.175,.305,.01,.01,'eda557' if j else 'f1c6a0')
        for t in (-1,1):
            x1=x+t*.035
            cube(x1,-.171,.256,.009,.014,.121,wine)
            cube(x1,-.179,.256,.0028,.004,.119,inlay)
            for j in range(5):diamond(x1,-.183,.211+j*.022,.0055,.0068,'f5be71')
    for y in (-.086,.026,.122):
        cube(side*.45,y,.255,.009,.067,.115,inlay)
        cube(side*.456,y,.255,.005,.052,.096,dark)
    cube(side*.455,-.172,.248,.011,.016,.174,trim)
    cube(side*.46,-.178,.243,.005,.009,.157,inlay)

# Each span narrows into two needle-like peaks. Different eave depths keep
# all six silhouettes distinct in the three-quarter overview.
for order,(half,depth,baseZ,tip,shift) in enumerate([(.508,.203,.348,.701,.024),(.36,.212,.34,.664,.006),(.215,.218,.332,.626,-.003)]):
    samples=[-1,-.993,-.98,-.956,-.918,-.862,-.79,-.685,-.55,-.39,-.21,0,.21,.39,.55,.685,.79,.862,.918,.956,.98,.993,1]
    def roof(u,v,offset=0):
        k=abs(u)
        x=u*half*(1-.108*abs(v)**2.4)
        f=(1-sqrt(max(0,1-k*k)))**1.52
        y=shift+v*depth*(1-.048*k)
        eave=baseZ+.007*k*k+.02*k**9
        h=eave+(.117+.025*k)*(1-abs(v))**1.53
        z=h+(tip-h)*f*(1-abs(v))**2.1+offset
        return (x,y,z)
    # A dark triangular gable closes the space under each pitched end.
    for end_side in (-1,1):
        curve_end=[roof(end_side,i/12,-.009) for i in range(-12,13)]
        loft([[(x+end_side*dx,y,h) for x,y,h in curve_end]+[(curve_end[-1][0]+end_side*dx,curve_end[-1][1],.335),(curve_end[0][0]+end_side*dx,curve_end[0][1],.335)] for dx in (-.004,0)],trim)
    for side in [-1,1]:
        bands=[0,.14,.3,.51,.75,1]
        spans=[]
        for u in samples:
            spans.append([roof(u,v*side) for v in bands]+[roof(u,v*side,-.011) for v in reversed(bands)])
        loft(spans,tile if order%2==0 else '29394c',True)
        pipe([roof(u,side,-.0055) for u in samples],.005,copper,5)
        for tip_side in (-1,1):
            pipe([roof(tip_side,side*v/10) for v in range(11)],.0036,copper,5)
        for v in ((.21,.418,.613,.81) if side==-1 else ()):
            pipe([roof(u,side*v,.00045) for u in samples[2:-2]],.0021,'405065',4)
        end=roof(side,0)
        pipe([end,(end[0],end[1],tip+.029)],.0022,inlay,6)
        pipe([(end[0],end[1],tip+.012),(end[0],end[1],tip+.017)],.0045,saffron,6)
    pipe([roof(u,0) for u in samples],.0046,'40526b',6)
# The entrance and forward-facing seventh peak are on the axis of the stairs.
cube(0,-.189,.252,.154,.088,.195,trim)
cube(0,-.235,.222,.089,.012,.14,'170f1b')
cube(0,-.246,.222,.004,.008,.122,'955137')
for side in (-1,1):
    cube(side*.064,-.243,.244,.026,.033,.194,dark)
    cube(side*.064,-.26,.253,.016,.004,.175,wine)
    cube(side*.064,-.263,.238,.003,.003,.163,inlay)
    for j in range(7):diamond(side*.064,-.266,.174+j*.023,.007,.009,saffron)
for i in range(8):
    h=.0135*(i+1)
    cube(0,-.304+i*.0107,.048+h/2,.136,.016,h,'a4492c')
    cube(0,-.304+i*.0107,.049+h,.131,.016,.0027,copper)
    cube(0,-.307+i*.0107,.045+h,.052,.016,.015,dark)
for side in (-1,1):
    pipe([(side*.071,-.318,.067),(side*.071,-.235,.172)],.0048,inlay,6)
cube(0,-.232,.317,.147,.053,.066,wine)
arch=[(.051*cos(pi*j/14),-.264,.267+.038*sin(pi*j/14)**.64) for j in range(15)]
pipe(arch,.004,inlay)
for y,z in [(-.27,.328),(-.27,.353)]:cube(0,y,z,.158,.006,.006,saffron)
outline=[(0,.661),(.007,.569),(.015,.496),(.029,.439),(.052,.39),(.08,.354),(.104,.332)]
front=[(-x,z) for x,z in reversed(outline[1:])]+outline
loft([[(x,y,z) for x,z in front] for y in (-.269,-.141)],wine)
for side in (-1,1):
    loft([[(side*x,y,z+dz) for y,dz in [(-.284,0),(-.126,-.032),(-.126,-.045),(-.284,-.014)]] for x,z in outline],tile)
    pipe([(side*x,-.284,z) for x,z in outline],.009,copper,7)
    pipe([(side*x,-.291,z-.003) for x,z in outline],.0023,saffron)
for j in range(7):
    for i in range(7-j):
        x=(i-(6-j)*.5)*.018
        diamond(x,-.275,.342+.019*j,.0075,.008,saffron if (i+j)%2 else 'c77745')
pipe([(0,-.282,.653),(0,-.282,.688)],.0027,saffron)
finish()

for name,mesh in built.items():
    obj=studio.all_objects[name]
    assert tuple(obj.location)==(14,0,0) and obj.type=='MESH' and obj.data.users==1
for name,mesh in built.items():
    studio.all_objects[name].data=mesh
studio['edition']=21
bpy.context.view_layer.update()
result=dict(meshes={name:sum(len(p.vertices)-2 for p in data.polygons) for name,data in built.items()})
bpy.ops.wm.save_as_mainfile(filepath=str(target))
result['path']=bpy.data.filepath
