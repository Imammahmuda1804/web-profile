"""CP20, incremental prop pass for the active studio. Never start a new scene."""
assert Path(bpy.data.filepath)==root/'studio/Studio-Imam-19.blend'
assert bpy.context.mode=='OBJECT' and bpy.context.active_object.name=='Earth42'
assert (root/'studio/checkpoints/CP20-active.blend').exists()
target=root/'studio/Studio-Imam-20.blend'
assert not target.exists()
exec((root/'studio/forms.py').read_text())
assert studio.get("edition")==19 and not studio.all_objects.get('Cap')
selected=bpy.context.view_layer.objects.active
# Keep the user's articulated geometry. Only replace the original strand and its fixing.
isolate('Earth42',lambda x,y,z,lo,hi: hi[2]>4.2)
spider=studio.all_objects['Earth42']
center=Vector((-.696,1.677,3.231))
spider.data.transform(Matrix.Translation(center) @ Matrix.Rotation(.19-.775,4,'Z') @ Matrix.Scale(.465,4) @ Matrix.Translation((2.48,1.47,-3.09)))
group='WebBeam'
rod((-.696,1.677,3.444),(-.696,1.677,3.312),.0035,'d8f6ff',8)
for side in [-1,1]:rod((-.696+side*.039,1.747,3.436),(-.696,1.677,3.415),.003,'d8f6ff',6)
# Compact display plinth and fabric-covered thesis. The title and tassel have separate pivots.
midnight='142035';blue='183558';ruby='b11329'; bright='db2831'; carbon='141722'
gold='e6ad42'; titanium='556376'; pewter='acb8c4'; paper='f9e9cf'
for col,r,m,e in [(gold,.25,.62,0),(ruby,.35,.2,0),(carbon,.51,.18,0),(titanium,.26,.66,0),(pewter,.24,.68,0),
                  ('ff6426',.3,.1,2),('52ffd4',.25,.1,2),('ff1f17',.32,.08,1.3)]:
    mat(col,r,m,e)
def ring(x,y,z,rx,ry,width,c,n=28,start=0,end=2*pi):
    points=[(x+rx*cos(start+(end-start)*j/n),y+ry*sin(start+(end-start)*j/n),z) for j in range(n+1)]
    for a,b in zip(points,points[1:]):rod(a,b,width,c,5)
def disk(x,y,z,r,h,col,n=20):
    cyl(x,y,z,r,h,col,n=n,b=0)
def plate(points,z,h,col,bevel=.002):
    bm=bmesh.new()
    rows=[[bm.verts.new((x,y,z+offset)) for x,y in points] for offset in [0,h]]
    for i in range(len(points)):bm.faces.new((rows[0][i-1],rows[0][i],rows[1][i],rows[1][i-1]))
    for row in rows:bm.faces.new(row)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    prim(bm,(0,0,0),col,bevel,(0,0,0),1)
group='Calendar'
box(.221,1.972,3.036,.749,.607,.042,walnut,.01)
box(.221,1.665,3.038,.748,.019,.028,amber,.005)
for x in [-.07,.511]:
    box(x,2.222,2.96,.045,.041,.146,titanium,.004)
    rod((x,2.21,2.906),(x,1.901,3.022),.011,titanium,6)
group='Thesis'
box(.196,1.957,3.104,.572,.399,.068,paper,.004)
box(.19,1.957,3.066,.594,.42,.017,blue,.004)
box(.19,1.753,3.106,.597,.024,.085,blue,.005)
box(-.103,1.956,3.104,.024,.417,.082,blue,.007)
for x in [-.059,-.042,.429,.445]:box(x,1.739,3.106,.006,.004,.068,gold,0)
for i in range(3):box(.483,1.955,3.084+.017*i,.002,.381,.002,'cfb994',0)
group='ThesisCover'
box(.19,1.957,3.148,.592,.419,.017,blue,.004)
for x in [-.081,.461]:box(x,1.957,3.157,.004,.374,.002,gold,0)
for y in [1.771,2.143]:box(.19,y,3.157,.54,.004,.002,gold,0)
group='Cap'
cyl(.143,1.937,3.214,.128,.112,midnight,top=.148,n=22,b=.004)
disk(.143,1.937,3.169,.129,.016,'213858')
box(.143,1.937,3.277,.373,.373,.023,midnight,.007,(0,0,35))
box(.143,1.937,3.264,.365,.365,.005,'2a405a',.002,(0,0,35))
disk(.143,1.937,3.295,.016,.012,gold,12)
rod((.143,1.937,3.295),(.306,1.821,3.294),.005,gold,7)
group='Tassel'
rod((.306,1.821,3.294),(.319,1.799,3.214),.0045,gold,7)
disk(.319,1.799,3.214,.014,.02,amber,8)
for i in range(8):
    a=i*pi/4
    rod((.319+.006*cos(a),1.799+.006*sin(a),3.207),(.33+.021*cos(a),1.794+.018*sin(a),3.135),.0043,gold,5)
group='Diploma'
cyl(.435,1.95,3.2,.041,.368,paper,(90,0,0),n=16,b=.002)
for i in range(3):cyl(.435,1.763-i*.001,3.2,.032-.008*i,.003,walnut if i%2==0 else paper,(90,0,0),n=14,b=0)
cyl(.435,1.952,3.2,.044,.052,ruby,(90,0,0),n=16,b=0)
for side in [-1,1]:box(.435+side*.022,1.927,3.247,.021,.056,.009,bright,.002,(0,0,side*35))

# Folded, printed paper supports both props. Each can lift independently.
group='Bugle'
for i in range(3):
    box(2.429,.858,2.457+i*.018,.918,.726,.017,['c7b696','e2cbab',paper][i],.005,(0,0,[3,-2,0][i]))
    cyl(2.43,.501,2.457+i*.018,.009,.906,paper,(0,90,0),n=8,b=0)
group='Mask'
disk(2.219,.955,2.516,.154,.027,carbon,22)
disk(2.219,.955,2.53,.135,.006,titanium,20)
disk(2.219,.955,2.56,.066,.063,carbon,14)
# Crimson display mask. Curves, silver rims and fine dark seams follow the shell.
profile=[(2.57,.056,.069,-.047),(2.596,.089,.104,-.036),(2.66,.136,.15,-.013),(2.73,.165,.17,0),
         (2.83,.168,.174,.002),(2.902,.155,.159,.006),(2.975,.114,.128,.012),(3.012,.069,.075,.013),(3.026,.012,.013,.015)]
def maskpoint(angle,z,out=0):
    for (h,a,b,d),(H,A,B,D) in zip(profile,profile[1:]):
        if h<=z<=H:
            t=(z-h)/(H-h)
            return (2.219+(a+(A-a)*t+out)*sin(angle),.955+d+(D-d)*t-(b+(B-b)*t+out)*cos(angle),z)
    raise ValueError(z)
bm=bmesh.new()
rows=[[bm.verts.new(maskpoint(i*pi/14,z)) for i in range(28)] for z,*_ in profile]
for a,b in zip(rows,rows[1:]):
    for j in range(28):
        f=bm.faces.new((a[j-1],a[j],b[j],b[j-1]));f.smooth=True
bm.faces.new(rows[0]);bm.faces.new(rows[-1])
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
prim(bm,(0,0,0),ruby)
def seam(points,c=carbon,r=.0024):
    for a,b in zip(points,points[1:]):rod(a,b,r,c,5)
for i in range(-4,5):
    seam([maskpoint(i*f,z,.002) for f,z in [(.46,2.584),(.37,2.66),(.31,2.73),(.30,2.83),(.34,2.902),(.39,2.975),(.41,3.012)]])
for z in [2.635,2.702,2.778,2.868,2.949]:
    seam([maskpoint(i*.09,z-.011*abs(sin(i*pi/4)),.003) for i in range(-16,17)],'45192b',.002)
for side in [-1,1]:
    # Curved lens shells inset inside double rims.
    shape=[(.085,2.78),(.13,2.752),(.28,2.726),(.47,2.721),(.64,2.733),(.82,2.759),(.94,2.792),(1.035,2.867),(.79,2.843),(.56,2.831),(.32,2.811)]
    for scale,offset,col in [(1.1,.011,carbon),(.91,.019,pewter),(.79,.026,'edfbff')]:
        bm=bmesh.new()
        rows=[[bm.verts.new(maskpoint(side*(.51+(x-.51)*scale),2.786+(z-2.786)*scale,offset+e)) for x,z in shape] for e in [-.009,0]]
        for j in range(len(shape)):bm.faces.new((rows[0][j-1],rows[0][j],rows[1][j],rows[1][j-1]))
        for row,depth in zip(rows,[-.01,.009]):
            hub=bm.verts.new(maskpoint(side*.51,2.786,offset+depth))
            for j in range(len(shape)):bm.faces.new((hub,row[j-1],row[j]))
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        prim(bm,(0,0,0),col)
group='Watch'
# Dark linked bracelet, amber faceted bezel and a recessed dial.
x,y=2.655,.94
for i in range(-4,5):
    box(x,y+i*.056,2.524,.148,.054,.044,midnight,.007)
    box(x,y+i*.056,2.549,.089,.05,.01,titanium,.002)
    for s in [-1,1]:box(x+s*.064,y+i*.056,2.548,.014,.045,.012,amber if i%2 else carbon,.002)
for r,z,h,col,n in [(.151,2.56,.067,carbon,10),(.138,2.594,.017,amber,10),(.129,2.608,.015,titanium,10),
                    (.117,2.619,.012,'ff6426',10),(.108,2.627,.009,'311729',30),(.017,2.634,.004,gold,14)]:
    disk(x,y,z,r,h,col,n)
for i in range(20):
    a=2*pi*i/20
    rod((x+.087*cos(a),y+.087*sin(a),2.634),(x+.101*cos(a),y+.101*sin(a),2.634),.0026,'ff6426',5)
for i in range(3):
    a=2*pi*i/3
    seam([(x+.069*cos(a+j*pi/3),y+.069*sin(a+j*pi/3),2.636) for j in [0,1,2]],'ff6426',.0035)
for s in [-1,1]:cyl(x+.147,y+s*.038,2.57,.016,.026,amber,(0,90,0),n=10,b=0)

# Hybrid wrist prop from the three supplied photographs. Decorative geometry only.
group='Launcher'
x,y=-1.238,1.114
def panel(outline,z,h,col):
    plate([(x+a,y+b) for a,b in outline],z,h,col)
for i in range(-7,8):
    box(x+i*.024,y,1.629,.023,.168,.039,carbon,.003)
    for edge in [-1,1]:box(x+i*.024,y+edge*.073,1.649,.012,.004,.0018,'606576',0)
box(x,y,1.602,.36,.156,.026,carbon,.008)
for s in [-1,1]:
    box(x+s*.146,y,1.665,.021,.179,.038,titanium,.005)
    panel([(s*a,b) for a,b in [(.021,-.095),(.09,-.091),(.123,-.043),(.124,.073),(.052,.112),(.017,.101)]],1.648,.044,'311c2a')
    panel([(s*a,b) for a,b in [(.026,-.079),(.087,-.074),(.117,-.03),(.114,.067),(.053,.097),(.025,.076)]],1.688,.03,ruby)
    panel([(s*a,b) for a,b in [(.02,.067),(.085,.047),(.115,.002),(.119,.071),(.049,.107)]],1.718,.015,bright)
    panel([(s*a,b) for a,b in [(.047,-.048),(.084,-.064),(.12,-.026),(.118,.028),(.095,.011)]],1.717,.01,'86162c')
    for j in range(3):box(x+s*(.086+j*.005),y+.033-.009*j,1.721,.009,.005,.004,'d2f4ff',0,(0,0,-s*35))
    for b in [-.045,.064]:disk(x+s*.098,y+b,1.735 if b>0 else 1.73,.005,.005,carbon,8)
    cyl(x+s*.022,y+.088,1.684,.019,.105,titanium,(90,0,0),n=12,b=0)
    cyl(x+s*.022,y+.142,1.684,.014,.006,carbon,(90,0,0),n=10,b=0)
panel([(-.04,.102),(-.044,-.058),(-.024,-.115),(.024,-.115),(.044,-.058),(.04,.102)],1.657,.066,bright)
for offset,radius,l,col in [(-.096,.025,.057,ruby),(-.129,.023,.018,bright),(-.14,.018,.006,carbon)]:
    cyl(x,y+offset,1.694,radius,l,col,(90,0,0),n=14,b=0)
for i in range(5):
    a=2*pi*i/5
    cyl(x+.011*sin(a),y-.144,1.694+.011*cos(a),.0036,.004,titanium,(90,0,0),n=7,b=0)
for xx,yy,r in [(-.055,.032,.021),(.05,.038,.018),(.055,-.028,.014),(-.051,-.037,.014)]:
    disk(x+xx,y+yy,1.737,r,.008,brass,16)
    for i in range(12):
        a=i*pi/6
        box(x+xx+r*cos(a),y+yy+r*sin(a),1.737,.007,.004,.007,gold,0,(0,0,30*i))
    disk(x+xx,y+yy,1.742,r*.74,.003,carbon,12)
    for i in range(4):
        a=i*pi/2+.35
        rod((x+xx,y+yy,1.745),(x+xx+r*.85*cos(a),y+yy+r*.85*sin(a),1.745),.0017,gold,5)
for r,z,h,c in [(.059,1.739,.029,carbon),(.051,1.754,.008,titanium),(.046,1.759,.008,'84091e'),(.041,1.764,.003,'230e21')]:
    disk(x,y,z,r,h,c,28)
for r in [.012,.022,.032]:ring(x,y,1.767,r,r,.0014,'ff1f17',20)
for j in range(10):
    a=j*pi/5
    box(x+.039*cos(a),y+.039*sin(a),1.767,.004,.009,.002,'ff1f17',0,(0,0,36*j))
rod((x,y,1.769),(x+.012,y+.031,1.769),.0015,'ff1f17',5)
box(x,y-.061,1.739,.071,.03,.021,carbon,.003)
for i in range(5):box(x-.023+i*.0115,y-.061,1.75,.007,.018,.003,'52ffd4' if i==4 else titanium,0)
cable([(x+.123,y+.02,1.66),(x+.17,y+.022,1.69),(x+.173,y-.057,1.74),(x+.143,y-.096,1.75)],.005,carbon)
disk(x+.143,y-.096,1.753,.022,.013,ruby,14)
disk(x+.143,y-.096,1.76,.015,.003,'8ccaff',14)
assemble()
import bmesh
mesh=bpy.data.objects['Launcher'].data
bm=bmesh.new()
bm.from_mesh(mesh)
ends=[e for e in bm.edges if e.is_boundary]
if ends:bmesh.ops.holes_fill(bm,edges=ends,sides=6)
assert all(e.is_manifold for e in bm.edges)
bm.to_mesh(mesh)
bm.free()
mesh.update()
# Static type is for Blender and fallback renders. Web printing is driven by the CMS.
prints=bpy.data.collections.new('CP20 · Lettering')
studio.children.link(prints)
def inkprint(parent,text,pos,size,color,front=False):
    font=bpy.data.curves.new(text,'FONT')
    font.body=text;font.align_x='CENTER';font.align_y='CENTER';font.size=size
    obj=bpy.data.objects.new(text,font)
    prints.objects.link(obj);obj.parent=studio.all_objects[parent];obj.location=pos
    obj.rotation_euler.x=pi/2 if front else 0
    font.materials.append(mat(color))
inkprint('Thesis','TUGAS AKHIR',(.19,1.738,3.104),.043,gold,True)
inkprint('Bugle','DAILY BUGLE',(2.43,.587,2.503),.101,ruby)
studio['edition']=20
bpy.context.view_layer.objects.active=selected
bpy.context.view_layer.update()
objs=[o for o in studio.all_objects if o.type=='MESH' and not o.get('print18')]
result=dict(parts=len(objs),triangles=sum(len(p.vertices)-2 for o in objs for p in o.data.polygons),active=selected.name)
bpy.ops.wm.save_as_mainfile(filepath=str(target))
result['path']=bpy.data.filepath
