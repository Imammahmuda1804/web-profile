"""Apply once through Blender Lab to the open studio, leaving the source untouched."""
target=root/'studio/Studio-Imam-17.blend'
assert Path(bpy.data.filepath)==root/'studio/Studio-Imam-15.blend' and not bpy.data.is_dirty
assert not target.exists() and (root/'studio/checkpoints/CP-17-before.blend').is_file()
exec((root/'studio/forms.py').read_text())
assert studio.get('edition')!=17
archive=bpy.data.collections.new('Arsip - Diorama')
scene.collection.children.link(archive)
for key in ['Landscape','Classroom','MiniStudio','House','Roof']:
    obj=studio.all_objects[key]
    archive.objects.link(obj)
    for col in list(obj.users_collection):
        if col!=archive:col.objects.unlink(obj)
archive.hide_render=archive.hide_viewport=True

def split(original,name,test):
    o=studio.all_objects[original]
    sub=o.copy()
    sub.data=o.data.copy()
    sub.name=name
    studio.children['Perangkat'].objects.link(sub)
    isolate(name,lambda *args:not test(*args))
    isolate(original,test)

split('Player','Arm',lambda x,y,z,a,b:x>1.21 and y<.84 and z>2)
split('Room','Photo',lambda x,y,z,a,b:-.69<x<.04 and 1.59<y<2.21 and 3.52<z<4.06 and b[0]-a[0]<.73)
split('Monitor','Keyboard',lambda x,y,z,a,b:-1.33<x<.08 and .18<y<.72 and 1.59<z<1.72)
isolate('Books',lambda x,*a:x<-1.5)
teal='234044'
group='Projector'
x,y=2.36,-1.53
cyl(x,y,.89,.425,.075,teal,n=36)
cyl(x,y,.942,.371,.038,brass,n=36)
for sign in (-1,1):
    box(x+sign*.49,y,1.092,.061,.19,.403,teal,.026,(16,0,0))
    cyl(x+sign*.514,y-.05,1.222,.091,.075,brass,(0,90,0))
    cyl(x+sign*.557,y-.05,1.222,.062,.022,ink,(0,90,0))
    box(x+sign*.57,y-.05,1.222,.008,.083,.014,steel,0,(29,0,0))
box(x,y,1.241,.919,.627,.477,cream,.071,seg=4)
box(x,y-.30,1.241,.855,.073,.399,teal,.035,seg=3)
box(x-.14,y-.343,1.24,.426,.009,.26,ink,.004)
for i in range(13):box(x-.33+i*.032,y-.354,1.24,.014,.017,.25,'526869',.003,seg=1)
for i,c in enumerate([red,'ffbc54','8fbea1']):
    cyl(x+.135+.077*i,y-.351,1.338,.021,.03,c,(90,0,0),n=12,b=0)
for i in range(3):box(x+.146+i*.082,y-.355,1.154,.058,.042,.076,[bone,orange,bone][i],.008)
for i in range(10):box(x-.362+i*.04,y,1.48,.018,.405,.009,teal,.002,seg=1)
for dx,s,c in [(.286,.095,orange),(.098,.057,black)]:
    cyl(x+dx,y-.147,1.507,s,.078,c,n=24)
    box(x+dx,y-.147-s*.58,1.55,.009,s*.6,.008,white,0)
# Compound lens pitched towards the retracting screen
group='Optics'
def ring(d,r,t,c):
    cyl(x,y+.291+.83*d,1.268+.558*d,r,t,c,(-56,0,0),n=32,b=.003)
for args in [(.026,.21,.143,teal),(.10,.203,.028,brass),(.165,.18,.106,ink),(.231,.19,.039,teal),(.256,.163,.024,brass),(.273,.152,.019,ink),(.286,.121,.008,glass)]:ring(*args)
for i in range(24):
    a=i*pi/12
    p=(x+.183*cos(a),y+.405-.10*sin(a),1.343+.152*sin(a))
    rod(p,(p[0],p[1]+.057,p[2]+.038),.007,steel,6)

group='Gamepad'
x,y=-1.42,-.88
box(x-.09,y,.77,.74,.535,.094,walnut,.034)
box(x-.08,y,.826,.722,.52,.026,oak,.011)
box(x,y,.907,.51,.26,.108,cream,.051,seg=3)
for sign in (-1,1):
    ball(x+sign*.204,y-.055,.904,.105,.223,.074,cream,(0,0,sign*15))
    cyl(x+sign*.079,y-.067,.97,.047,.048,teal,n=16)
    cyl(x+sign*.079,y-.067,.996,.033,.009,black,n=16,b=0)
    box(x+sign*.176,y+.13,.92,.12,.038,.048,black)
for i,c in enumerate([orange,olive,'4c7896',brass]):
    cyl(x+.196+.042*cos(i*pi/2),y+.047+.04*sin(i*pi/2),.98,.018,.029,c,n=10,b=0)
for a in [0,90]:box(x-.184,y+.035,.982,.106,.029,.023,ink,.004,(0,0,a))
box(x,y+.044,.963,.076,.019,.01,'ff8532',0)

group='Manga'
for i,c in enumerate(['64342d','6a9891',teal]):
    book(-1.98+.193*i,1.985,3.53,.173,.371,.62,c)
box(-1.79,1.985,4.226,.631,.381,.14,'a15b67')
box(-1.79,1.972,4.226,.614,.342,.107,cream)
group='Metro'
box(-.986,1.964,4.205,.69,.196,.164,steel,.028)
box(-.986,1.863,4.184,.665,.011,.023,orange,0)
for i in range(8):box(-1.268+i*.08,1.862,4.236,.059,.013,.052,teal,.005,seg=1)
for dx in [-.234,.234]:
    cyl(-.986+dx,1.939,4.122,.04,.161,black,(90,0,0),n=12,b=0)

group='Strap'
for i in [-1,1]:
    rod((-.33+i*.281,1.821,3.84),(-.33+i*.273,1.695,3.542),.018,red)
    rod((-.33+i*.273,1.695,3.542),(-.33+i*.147,1.661,3.543),.018,teal)
group='Launcher'
x,y=-1.238,1.11
box(x,y,1.633,.386,.275,.088,teal,.023)
box(x,y,1.679,.352,.241,.018,ink,.006)
box(x,y,1.707,.118,.226,.047,red,.016)
for d in [-.093,.093]:
    cyl(x+d,y,1.722,.037,.15,steel,(90,0,0),n=14)
    cyl(x+d,y-.069,1.722,.041,.018,brass,(90,0,0),n=14,b=0)
cyl(x,y,1.746,.077,.026,teal)
cyl(x,y,1.764,.042,.016,'ff8532')
group='Decal'
x,y=-1.629,.313
cyl(x,y,1.704,.077,.003,'902f29',n=24,b=0)
for s in [-1,1]:
    for i in range(4):rod((x,y,1.708),(x+s*.049,y+(i-1.5)*.03,1.708),.004,white,6)
ball(x,y,1.708,.021,.04,.005,ink)

group='SpiderBot'
x,y=-2.49,1.975
box(x,y,3.572,.428,.34,.084,'863627')
for j in range(3):
    for i in range(4):box(x+(i-1.5)*.102,y-.168,3.549+j*.03,.094,.012,.023,amber,0)
ball(x,y,3.784,.119,.126,.118,teal)
ball(x,y+.042,3.84,.107,.112,.085,red)
cyl(x,y-.11,3.776,.072,.063,brass,(90,0,0))
cyl(x,y-.146,3.776,.051,.016,'ffbc54',(90,0,0))
for s in [-1,1]:
    for i in range(4):
        j=i-1.5
        knee=(x+s*(.202-.018*abs(j)),y+j*.117,3.807)
        rod((x,y,3.754),knee,.015,brass)
        rod(knee,(x+s*.183,y+j*.085,3.623),.017,teal)
        ball(*knee,.027,.027,.027,red,n=8)
group='Sneakers'
for x,y in [(.28,.32),(.581,.462)]:
    box(x,y,.098,.239,.486,.092,cream,.041,seg=3)
    box(x,y+.021,.169,.224,.44,.128,'882c30',.056,seg=3)
    box(x,y+.098,.239,.222,.242,.235,'882c30',.058)
    ball(x,y-.135,.165,.115,.107,.066,white)
    ball(x,y+.104,.355,.087,.092,.015,ink)
    for i in range(4):
        rod((x-.075,y-.083+i*.025,.22+i*.021),(x+.072,y-.076+i*.025,.223+i*.021),.009,cream)
    cyl(x+.108,y+.109,.268,.055,.009,white,(0,90,0),b=0)
group='CityPrint'
box(-2.464,2.206,2.791,.754,.043,.974,walnut,.018)
box(-2.464,2.18,2.791,.718,.023,.937,cream,.011)
assemble()
studio['edition']=17
bpy.context.view_layer.update()
result=dict(objects={k:len(studio.all_objects[k].data.vertices) for k in ('Photo','Keyboard','Arm',*parts)})
if min(result['objects'].values())>0:
    bpy.ops.wm.save_as_mainfile(filepath=str(target))
    result['file']=bpy.data.filepath
