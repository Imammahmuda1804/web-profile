"""CP-02. Operate on the live Studio Imam collection only."""
exec((root/'studio/forms.py').read_text())
assert studio.get('remodel') in [1,2]
graphite='303431'
aluminium='b9bdbd'
mat(aluminium,.35,.67)
group='Monitor'
box(-.568,1.078,2.47,1.797,.089,1.069,graphite,.042,seg=4)
box(-.568,1.029,2.48,1.76,.02,1.004,ink,.009)
box(-.568,1.079,1.943,1.73,.083,.042,steel)
ball(.222,1.034,1.943,.012,.01,.008,'9dc791')
cyl(-1.26,1.666,1.66,.132,.146,black)
rod((-1.26,1.666,1.66),(-1.26,1.666,2.19),.061,steel)
rod((-1.26,1.666,2.19),(-.893,1.47,2.65),.068,black)
rod((-.893,1.47,2.65),(-.568,1.16,2.423),.063,aluminium)
box(-.568,1.16,2.47,.32,.104,.33,black)
cable([(-.55,1.14,2.25),(-.98,1.48,2.31),(-1.31,1.66,2.143),(-1.34,1.71,1.62)],.012,ink)
# Key deck, individual caps and rotary dial.
box(-.629,.454,1.648,1.372,.517,.084,graphite,.04,seg=4)
for j in range(5):
    for i in range(15):
        if j==0 and 3<i<10 or j==4 and i==14: continue
        c=orange if (i,j) in [(0,4),(13,2),(13,0)] else (bone if j==4 or i in (0,14) else white)
        box(-1.244+.088*i,.274+j*.089,1.707,.076,.078,.056,c,.009,seg=1)
box(-.671,.274,1.707,.594,.078,.056,cream)
cyl(-.009,.632,1.713,.048,.07,aluminium,n=16)
ball(.238,.451,1.65,.116,.182,.079,cream, n=24)
cyl(.238,.51,1.727,.017,.047,black,(90,0,0))
# Original studio glyph on the screen in Blender. The web display covers it.
for sign in [-1,1]:
    for j in [-1,1]:rod((-.568+sign*.277,1.01,2.48),(-.568+sign*.142,1.01,2.48+j*.105),.018,'ff8532')
rod((-.616,1.01,2.33),(-.52,1.01,2.63),.018,'ff8532')
group='Laptop'
box(-1.966,.532,1.626,1.044,.676,.07,aluminium,.032,seg=4)
box(-1.966,.598,1.666,.927,.36,.016,ink,.006)
for row in range(4):
    for col in range(11):
        box(-2.376+col*.082,.478+row*.08,1.678,.074,.067,.014,graphite,0)
box(-1.966,.315,1.663,.325,.15,.007,steel,0)
cyl(-1.966,.858,1.666,.031,.89,black,(0,90,0))
group='Lid'
box(-1.966,.862,1.98,1.048,.046,.656,aluminium,.02,seg=3)
box(-1.966,.835,1.98,1.028,.013,.63,black,.006)
box(-1.966,.824,1.977,.96,.011,.557,'26363b',0)
for i in range(9):
    x=-2.38+i%3*.054
    w=[.45,.39,.6,.3][i%4]
    box(x+w*.5,.813,2.165-i*.047,w,.004,.015,['ff8532',glass,cream][i%3],0)
group='Lamp'
cyl(-2.406,1.333,1.63,.253,.088,graphite)
for a,b in [((-2.406,1.333,1.62),(-2.586,1.24,2.61)),((-2.586,1.24,2.61),(-2.007,1.08,3.042))]:
    rod(a,b,.037,graphite)
    cyl(*b,.067,.083,orange,(90,0,0))
box(-2,1.054,3.017,.766,.185,.092,graphite,.044,seg=4)
box(-2,1.054,2.963,.72,.143,.019,'ffedbd')
group='Phone'
box(.603,.525,1.618,.316,.343,.067,graphite,.033)
rod((.604,.637,1.621),(.604,.604,1.91),.039,aluminium)
cyl(.603,.546,1.935,.112,.051,black,(90,0,0))
group='Receiver'
box(.603,.497,1.946,.308,.045,.612,steel,.022,seg=4)
box(.603,.47,1.946,.295,.016,.599,ink,.007)
box(.603,.458,1.94,.269,.011,.53,'274038',.005)
for i in range(3):
    for j in range(2):
        box(.53+i*.074,.447,1.846+j*.079,.048,.012,.048,[cream,orange,glass][(j+i)%3])
group="Audio"
# Compact speaker on the left and headphones hanging from a hook.
box(-1.568,1.253,1.85,.282,.226,.498,graphite,.042,seg=3)
for z,r in [(1.772,.097),(1.977,.06)]:
    cyl(-1.568,1.124,z,r,.064,ink,(90,0,0))
    cyl(-1.568,1.091,z,r*.53,.015,steel,(90,0,0))
rod((-2.52,.12,1.491),(-2.52,-.145,1.491),.024,black)
cable([(-2.71,-.116,1.12),(-2.706,-.116,1.421),(-2.52,-.116,1.515),(-2.34,-.116,1.426),(-2.34,-.116,1.12)],.03,graphite)
for x in [-2.71,-2.34]:
    ball(x,-.116,1.094,.066,.115,.145,black)
    cyl(x,-.116,1.094,.085,.146,orange,(0,90,0))
group='Printer'
box(2.447,.833,2.15,1.133,.977,.356,'e2ded1',.066,seg=4)
box(2.447,.841,2.336,1.088,.899,.055,black,.023)
box(2.447,.862,2.396,1.109,.933,.099,'eeeade',.047,seg=3)
box(2.444,.33,2.124,.859,.07,.12,ink)
box(2.444,.259,2.061,.85,.343,.042,graphite)
box(2.74,.333,2.264,.31,.05,.091,black)
box(2.741,.304,2.264,.221,.012,.054,glass,.005)
group='Certificates'
box(2.842,2.135,2.914,.553,.13,.971,walnut,.033)
for i in range(3):box(2.842,2.022-i*.038,2.864+i*.074,.512,.032,.652,[olive,bone,cream][i])
box(2.842,1.898,2.715,.566,.063,.33,graphite,.02)
for x in (2.598,3.086):rod((x,1.908,2.61),(x,2.144,2.61),.026,steel)
group='Certificate'
box(2.842,1.915,2.973,.483,.016,.652,white,.007)
for i in range(4):box(2.84,1.902,3.19-i*.046,.262 if not i else .34,.006,.01,walnut,0)
group="Tablet"
for x in [-2.475,-1.829]:
    for y in [-1.134,-.55]:
        rod((x,y,.052),(x,y,.777),.041,graphite)
box(-2.152,-.842,.775,.872,.785,.106,"a16c48",.041)
box(-2.152,-.833,.858,.744,.574,.047,black,.023)
box(-2.152,-.833,.884,.682,.512,.009,glass,0)
for j in range(3):box(-2.152,-.95+j*.124,.892,.496,.095,.009,[olive,white,orange][j],0)
rod((-1.768,-1.137,.85),(-1.768,-.595,.85),.019,white)
group='Chair'
cx,cy=.183,-1.24
for i in range(5):
    a=i*2*pi/5
    x,y=cx+.54*cos(a),cy+.54*sin(a)
    rod((cx,cy,.296),(x,y,.197),.036,black)
    cyl(x,y,.129,.081,.109,black,(90,0,0))
    cyl(x,y,.129,.034,.111,steel,(90,0,0))
cyl(cx,cy,.52,.063,.532,steel)
cyl(cx,cy,.345,.097,.256,black)
box(cx,cy,.836,1.017,.928,.194,'515f49',.092,seg=5)
for side in [-1,1]:
    x=cx+side*.536
    rod((cx+side*.37,cy,.777),(x,cy,.812),.044,graphite)
    rod((x,cy,.824),(x,cy,1.245),.041,graphite)
    box(x,cy,1.265,.127,.471,.081,graphite,.038)
    cable([(cx+side*.341,cy-.465,.935),(cx+side*.421,cy-.431,1.309),(cx+side*.456,cy-.556,1.978)],.042,black)
for z,y,w in [(1.955,-.55,.918),(.976,-.449,.702),(1.246,-.412,.819)]:
    box(cx,cy+y,z,w,.092,.118,black,.041)
for i in range(21):
    x=cx+(i-10)*.041
    cable([(cx+(i-10)*.031,cy-.458,.969),(cx+(i-10)*.037,cy-.393,1.26),(x,cy-.553,1.964)],.012,'526047')
rod((cx,cy-.34,.793),(cx,cy-.58,1.376),.044,graphite)
box(cx,cy-.585,1.353,.459,.104,.148,'3f453c',.036)
for i in range(3):
    group="Drawer"+str(i)
    z=1.574-i*.529
    box(2.462,-.009,z-.111,.492,.06,.069,graphite,.029)
    box(2.462,-.045,z-.077,.49,.043,.034,brass,.016)
assemble()
with bpy.data.libraries.load(str(root/"studio/checkpoints/CP-01.blend"),link=False) as (source,loaded):
    loaded.objects=["Drawer"+str(i) for i in range(3)]
for i,origin in enumerate(loaded.objects):
    key="Drawer"+str(i)
    drawer=studio.all_objects[key]
    handle=drawer.data
    drawer.data=origin.data
    z=1.574-i*.529
    isolate(key,lambda x,y,h,low,high:y<-.05 and h<z)
    offset=len(drawer.data.materials)
    for m in handle.materials:drawer.data.materials.append(m)
    for p in handle.polygons:p.material_index+=offset
    bm=bmesh.new()
    bm.from_mesh(drawer.data)
    bm.from_mesh(handle)
    bm.to_mesh(drawer.data)
    bm.free()
    bpy.data.objects.remove(origin,do_unlink=True)
studio["pulls"]=1
studio["remodel"]=2
studio.all_objects['Task lamp'].location=(12.02,1.04,2.837)
studio.all_objects["Task lamp"].rotation_euler=Vector((0,-.6,-1.5)).to_track_quat('-Z','Y').to_euler()
result={'parts':list(parts),'revision':studio['remodel']}
