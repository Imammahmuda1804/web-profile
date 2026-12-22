"""Run in background against workshop.blend to render the evening cover."""
import bpy
from pathlib import Path
assert bpy.app.background
scene=bpy.context.scene
scene.world.color=(.045,.052,.088)
for name, power, color in [
    ('Skylight',260,(.41,.57,1)), ('Softbox',235,(.68,.78,1)),
    ('Window',110,(.25,.44,1)), ('Task lamp',66,(1,.44,.1))]:
    light=bpy.data.lights[name]
    light.energy=power
    light.color=color
glass=bpy.data.materials['ffedbd'].node_tree.nodes.get('Principled BSDF').inputs
glass['Emission Color'].default_value=(.21,.44,1,1)
glass['Emission Strength'].default_value=.58
glass['Base Color'].default_value=(.16,.26,.53,1)
scene.render.filepath=str(Path(__file__).resolve().parents[1]/'.local-debug'/'night.png')
bpy.ops.render.render(write_still=True)
