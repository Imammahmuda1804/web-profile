"""Additional pieces for the open Studio Imam collection. Run once through MCP."""
assert Path(bpy.data.filepath)==root/'studio/Studio-Imam.blend'
assert (root/'studio/checkpoints/CP-15-before.blend').exists()
assert not (root/'studio/Studio-Imam-15.blend').exists()
assert 'Gadang' not in bpy.data.objects
exec((root/'studio/forms.py').read_text(encoding='utf8'))
active=bpy.context.active_object
# The shelf extension supports posts, steps, two doors, three windows, paired eaves,
# four upturned tips, a gold ridge, fascia pins and carved timber balusters.
group='Gadang'
cx=1.449
box(cx,2.0,3.574,1.01,.527,.088,walnut,.019)
box(cx,1.995,3.636,.902,.424,.046,oak,.011)
for i in range(6):
    for y in (1.861,2.119):
        box(cx-.325+i*.13,y,3.716,.025,.028,.118,walnut,.003)
box(cx,1.99,3.782,.78,.334,.046,brass,.007)
box(cx,1.99,3.885,.728,.292,.198,rust,.012)
for i in range(5):
    x=cx-.284+.142*i
    box(x,1.84,3.893,.085,.018,.119,ink,.004)
    box(x,1.827,3.89,.01,.01,.12,oak,.002)
    box(x,1.827,3.89,.083,.01,.011,brass,.002)
    box(x,1.823,3.816,.11,.017,.014,cream,.002)
for i in range(4):
    box(cx,1.821-.023*i,3.758-.026*i,.125,.054,.024,amber,.004)
# Swept roof with shaped ridges. Each segment closes its own end faces.
for side in (-1,1):
    for row in (-1,1):
        for j in range(9):
            bm=bmesh.new()
            vs=[]
            for k in (j,j+1):
                u=k/9
                for sign,z in ((0,0),(1,0),(1,-.024),(0,-.024)):
                    v=bm.verts.new((cx+side*(.475*u-.048*sign*u),1.99+row*sign*.223,4.081+.201*(u**3)-.014*u-sign*(.126+.041*u*u)+z))
                    vs.append(v)
            for face in [(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]:
                bm.faces.new([vs[i] for i in face])
            bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
            pts=[v.co.copy() for v in vs]
            prim(bm,(0,0,0),'374145',.001)
            if row==1:rod(pts[0],pts[4],.009,brass,8)
            rod(pts[1],pts[5],.008,orange,8)
for side in (-1,1):
    for x,z in ((.475,4.268),(.177,4.106)):
        rod((cx+side*x,1.99,z),(cx+side*(x+.025),1.99,z+.072),.009,brass)
        ball(cx+side*(x+.025),1.99,z+.073,.011,.011,.012,brass,n=8)
group='Textiles'
for j in range(30):
    x=-1.502+.123*j
    for z,w,c in [(.041,.068,rust),(.044,.039,cream),(.047,.018,brass)]:
        box(x,-2.087,z,w,w,.003,c,0,r=(0,0,45))
    box(x,-2.169,.041,.016,.053,.004,rust,0)
# Sunlit foothills and separate movable cloud and tree groups beyond the glass.
group='Clouds'
for y,z,s in [(-.52,3.48,1),(.554,3.31,.65),(-1.4,2.97,.53)]:
    for j in range(4):
        ball(-3.062,y+(j-1.5)*.119*s,z+(.028 if j==1 else 0),.018,.132*s,[.061,.102,.075,.044][j]*s,'fff4df',n=12)
group='Grove'
for i,(y,z) in enumerate([(-1.55,1.68),(-1.24,1.69),(-.94,1.66),(-.21,1.69),(.19,1.7),(.5,1.66),(.81,1.7)]):
    cyl(-3.021,y,z,.018,.42,walnut,n=8,b=0)
    for j in range(2):cyl(-3.021,y,z+.148+j*.147,.135-j*.022,.407,'36594d' if i%2==0 else '567656',top=.009,n=9,b=0)
group='Calendar'
box(.356,2.19,3.063,.433,.118,.56,walnut,.023)
box(.356,2.121,3.065,.405,.029,.499,cream,.006)
box(.356,2.098,3.261,.412,.025,.111,orange,.005)
for x in (.231,.314,.397,.480):cyl(x,2.076,3.314,.011,.103,ink,n=12,b=.003)
for i in range(5):
    for j in range(4):
        box(.207+i*.073,2.098,3.145-j*.081,.044,.009,.03,rust if (j==2 and i==1) else bone,.003)
group='Ticket'
box(1.884,2.031,2.538,.565,.031,.221,'fff0c8',.009,r=(0,-8,0))
for i in range(5):box(2.012,2.008,2.479+i*.034,.008,.011,.016,walnut,.001)
for i in range(7):box(2.043+i*.014,2.005,2.564+i*.002,.007,.012,.106,ink,.001)
box(1.806,2.005,2.534,.328,.011,.033,rust,.004,r=(0,-8,0))
cyl(1.786,1.998,2.587,.023,.015,brass,(90,0,0),n=12)
# Studio within the studio on the same 1.07-unit turntable.
group='MiniStudio'
x,y=2.36,-1.534
cyl(x,y,.869,.536,.065,green,n=44)
box(x,y,.916,.77,.66,.039,oak,.012)
box(x,y+.31,1.192,.77,.041,.551,cream,.009)
box(x-.362,y,1.192,.042,.65,.551,cream,.009)
box(x-.335,y,1.254,.011,.451,.247,glass,.002)
for i in (-1,0,1):box(x-.326,y+.222*i,1.254,.019,.016,.256,walnut,.003)
box(x-.064,y+.099,1.118,.533,.243,.028,walnut,.005)
for i in [-1,1]:
    box(x-.064+i*.229,y+.12,1.024,.031,.188,.174,ink,.003)
box(x-.061,y+.182,1.218,.034,.035,.184,steel,.002)
box(x-.061,y+.143,1.255,.264,.036,.154,black,.008)
box(x-.061,y+.118,1.255,.238,.022,.127,ink,.005)
for i in range(3):
    box(x-.102+i*.006,y+.104,1.285-i*.025,.128-.019*i,.005,.008,orange if i==1 else cream,0)
    box(x+.273,y+.111,.975+i*.073,.156,.201,.071,orange,.005)
    box(x+.273,y+.006,.983+i*.073,.068,.016,.011,brass,.002)
box(x-.061,y+.011,1.145,.184,.042,.011,white,.003)
cyl(x-.062,y-.14,1.015,.019,.166,black,n=10)
box(x-.062,y-.14,1.074,.151,.149,.039,olive,.012)
box(x-.062,y-.21,1.153,.148,.032,.175,green,.012)
box(x-.087,y+.243,1.365,.453,.094,.018,walnut,.003)
for i in range(5):book(x-.275+.039*i,y+.245,1.374,.034,.062,.065+.008*(i%3),[olive,cream,rust,brass,green][i])
assemble()
# Keep separate moving parts on the original pivot without rebuilding their parents.
def split(key,name,predicate):
    source=studio.all_objects[key]
    child=source.copy()
    child.data=source.data.copy()
    child.name=name
    studio.children["Perangkat"].objects.link(child)
    isolate(name,lambda *args:not predicate(*args))
    isolate(key,predicate)
    assert len(child.data.vertices)>0
split('Player','Dial',lambda x,y,z,lo,hi:x>1.3 and y<.75)
split('House','Roof',lambda x,y,z,lo,hi:z>1.28)
split('Room','Leaves',lambda x,y,z,lo,hi:z>3.838 and .12<x<.95 and 1.52<y<2.36 and lo[2]>3.78 and hi[0]-lo[0]<.42)
studio.all_objects['MiniStudio'].hide_render=True
studio.all_objects['MiniStudio'].hide_set(True)
studio['edition']=15
bpy.context.view_layer.objects.active=active
bpy.context.view_layer.update()
result=dict(active=active.name,objects={k:len(studio.all_objects[k].data.vertices) for k in list(parts)+['Leaves','Roof','Dial']})
