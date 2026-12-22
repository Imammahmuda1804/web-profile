"""Render the non-WebGL chapter views with the same lens and poses."""
import bpy, json
from pathlib import Path
from math import cos, sin
from mathutils import Vector

assert bpy.app.background
root = Path(__file__).resolve().parents[1]
shots = json.loads((root/'components/portfolio/studio/shots.json').read_text())
scene = bpy.context.scene
cam = scene.camera
scene.render.resolution_x = scene.render.resolution_y = 640
scene.cycles.samples = 5
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 87
objects = bpy.data.objects
for key, (x,y,z,width,yaw,pitch) in shots.items():
    if key=='home':continue
    target=Vector((x,-z,y))
    cam.data.ortho_scale=width
    cam.location=target+16*Vector((sin(yaw)*cos(pitch),-cos(yaw)*cos(pitch),sin(pitch)))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    objects['Drawer0'].location.y = -.84 if key=='portofolio' else 0
    objects['Folder0'].location = (0,-.84,.31) if key=='portofolio' else (0,0,0)
    objects['Module0'].location.y = -.26 if key=='skills' else 0
    objects['Probe'].location.z = -.16 if key=='approach' else 0
    objects['Receiver'].location.z = .23 if key=='connect' else 0
    objects['Paper'].location.y = -.29 if key=='cv' else 0
    models = ['House','Classroom','Landscape']
    for active in (models if key=='models' else ['Landscape']):
        for variant in models:objects[variant].hide_render=variant!=active
        name=active if key=='models' else key
        scene.render.filepath=str(root/'public'/'studio'/f'{name}.webp')
        bpy.ops.render.render(write_still=True)
