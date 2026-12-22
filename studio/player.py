"""Run inside the active Studio Imam scene with the geometry helpers in forms.py."""
assert Path(bpy.data.filepath)==root/'studio/Studio-Imam.blend'
assert studio.all_objects.get('Tester') and studio.all_objects.get('Probe')
assert not any(bpy.data.objects.get(k) for k in ['Player','Record'])
active=bpy.context.view_layer.objects.active
# Freestanding vertical turntable. The web hinge goes through the spindle.
group='Player'
rot=(90,0,0)
for x in [.74,1.35]:
    for y in [.806,1.212]:cyl(x,y,1.605,.053,.041,ink,n=16)
box(1.045,1.021,1.696,.837,.577,.162,walnut,.045,seg=4)
box(1.045,1.012,1.714,.849,.579,.126,cream,.036,seg=4)
box(1.045,1.077,2.134,.801,.211,.808,oak,.062,seg=4)
box(1.045,1.008,2.134,.788,.128,.80,cream,.053,seg=4)
# Fabric speaker grille and controls
box(.954,.719,1.712,.412,.023,.080,black,.011)
for j in range(18):
    box(.765+j*.022,.704,1.711,.009,.011,.065,amber,.004)
for i,color in enumerate(['ffbc54',orange]):
    cyl(1.216+i*.048,.714,1.71,.015,.022,color,rot,n=16,b=.003)
cyl(1.357,.707,1.711,.05,.058,ink,rot,n=32)
cyl(1.357,.674,1.711,.044,.023,brass,rot,n=32)
box(1.365,.661,1.732,.005,.007,.023,ink,.002,r=(0,23,0))
cx,cy,cz=1.007,.882,2.146
cyl(cx,.935,cz,.344,.044,brass,rot,n=64)
cyl(cx,.905,cz,.339,.027,black,rot,n=64)
# Tone arm and cartridge, raised above the spinning surface
cyl(1.348,.894,2.42,.048,.15,ink,rot,n=32)
cyl(1.348,.811,2.42,.033,.022,brass,rot,n=24)
rod((1.348,.802,2.42),(1.348,.802,2.17),.012,steel)
rod((1.348,.802,2.17),(1.251,.802,2.046),.012,steel)
box(1.249,.811,2.044,.045,.058,.08,orange,.008,r=(0,37,0))
cyl(cx,.836,cz,.016,.061,steel,rot,n=20,b=.004)
group='Record'
cyl(cx,cy,cz,.33,.028,'151b20',rot,n=80,b=.004)
for i,(radius,color) in enumerate([(.31,'252b30'),(.306,'151b20'),(.277,'252b30'),(.273,'151b20'),(.231,'252b30'),(.227,'151b20'),(.121,cream),(.111,orange)]):
    cyl(cx,.866-i*.0015,cz,radius,.005,color,rot,n=80,b=0)
for i,w in enumerate([.028,.049,.037,.055,.024]):
    box(cx+(i-2)*.018,.849,cz+.055,.009,.006,w,cream,.002)
for x in [-.035,0,.035]:
    cyl(cx+x,.849,cz-.062,.007,.006,ink,rot,n=12,b=0)
assemble()
# Keep the original tester intact for later use, outside the live export collection.
backup=bpy.data.collections.new('Archive - Test bench')
scene.collection.children.link(backup)
backup.hide_render=True
backup.hide_viewport=True
for key in ('Tester','Probe'):
    obj=studio.all_objects[key]
    backup.objects.link(obj)
    for collection in list(obj.users_collection):
        if collection!=backup and (collection==studio or collection in studio.children_recursive):
            collection.objects.unlink(obj)
bpy.context.view_layer.objects.active=active
bpy.context.view_layer.update()
result=dict(active=active.name,archive=[o.name for o in backup.objects],new=[(n,len(studio.all_objects[n].data.polygons)) for n in ['Player','Record']])
