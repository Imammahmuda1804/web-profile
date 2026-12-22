"""MCP run. Never save temporary poses into the artist's scene."""
from mathutils import Vector
from math import cos,sin
import json
s=bpy.context.scene
objects=bpy.data.collections["Studio Imam"].all_objects
shots=json.loads((root/'components/portfolio/studio/shots.json').read_text())
out=root/'studio/renders/revision'
def capture(key,variant='Projector'):
    cam=s.camera
    x,y,z,width,yaw,pitch=shots['home' if key=='night' else key]
    target=Vector((14+x,-z,y))
    names=["Cap","Tassel","Thesis","Diploma","ThesisCover",'Drawer0','Folder0','Module0','Receiver','Paper','Certificate','Pass','Stand','Tablet','Gamepad','Tray','Projector','Optics','Crest']
    lights=[objects[k].data for k in ['Skylight','Softbox','Window','Task lamp']]
    lightstate=[(l.energy,l.color[:]) for l in lights]
    offsets={k:objects[k].location.copy() for k in names}
    original=(cam.location.copy(),cam.rotation_euler.copy(),cam.data.ortho_scale,s.render.filepath,s.render.resolution_x,s.render.resolution_y,s.cycles.samples,s.world.color[:])
    try:
        night=key=='night'
        if night:
            for light,(energy,c) in zip(lights,[(252,(.42,.55,1)),(225,(.68,.78,1)),(93,(.25,.42,1)),(49,(1,.47,.16))]):
                light.energy,light.color=energy,c
            s.world.color=(.024,.037,.074)
        elif key!='home':
            cam.data.ortho_scale=width*1.34
            cam.location=target+16*Vector((sin(yaw)*cos(pitch),-cos(yaw)*cos(pitch),sin(pitch)))
            cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
        if key=='education':
            for name in ['Cap','Tassel','Thesis','Diploma','ThesisCover']:
                objects[name].location.y-=.602
            for name in ['Cap','Tassel']:
                objects[name].location.z+=.184
        if key=='skills':
            for n in ('Stand','Tablet','Gamepad'):objects[n].location.x-=1.36
        if key=='portofolio':
            for n in ('Tray','Projector','Optics','Crest'):objects[n].location.x-=.44
            objects['Drawer0'].location.y-=.84
            objects['Folder0'].location.y-=.84
            objects['Folder0'].location.z+=.31
        for match,n,axis,value in [('skills','Module0',1,-.26),('connect','Receiver',2,.115),('cv','Paper',1,-.27),('about','Pass',2,.12),('certifications','Certificate',2,.268)]:
            if key==match:objects[n].location[axis]+=value
        file='day' if key=='home' else (variant if key=='models' else key)
        s.render.resolution_x=s.render.resolution_y=1320 if key in ('home','night') else 800
        s.cycles.samples=6 if key in ('home','night') else 3
        s.render.filepath=str(out/(file+'.png'))
        bpy.ops.render.render(write_still=True)
    finally:
        cam.location,cam.rotation_euler,cam.data.ortho_scale,s.render.filepath,s.render.resolution_x,s.render.resolution_y,s.cycles.samples,s.world.color=original
        for n,position in offsets.items():objects[n].location=position
        for l,(energy,color) in zip(lights,lightstate):l.energy,l.color=energy,color
        bpy.context.view_layer.update()

queue=[('models','Projector')]+[(k,'Projector') for k in ['home','night',*(k for k in shots if k not in ('home','models'))]]
if globals().get('overview_only'):
    queue=[job for job in queue if job[0] in ('home','night')]
elif globals().get('pending_only'):
    queue=[job for job in queue if job[0] not in ('home','music')]
def next_view():
    if bpy.context.scene!=s or Path(bpy.data.filepath)!=root/'studio/Studio-Imam-26.blend':return None
    if bpy.app.is_job_running('RENDER'):return 1.
    try:
        capture(*queue.pop(0))
    except Exception as error:
        (out/'rendererror.txt').write_text(str(error))
        return None
    return 1.2 if queue else None
bpy.app.timers.register(next_view,first_interval=.7)
result=dict(views=len(queue))
