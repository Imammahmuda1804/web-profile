"""Material pass on the live collection. Reusable local box UVs for the wood grain."""
import math, bmesh
from mathutils import Vector
s=bpy.context.scene
studio=bpy.data.collections["Studio Imam"]
assert studio.get("remodel")==2
s.camera=studio.all_objects["Studio camera"]
s.camera.data.ortho_scale=9.35
s.render.engine='CYCLES'
s.cycles.samples=10
s.cycles.max_bounces=4
s.cycles.use_denoising=True
s.render.threads_mode='FIXED'
s.render.threads=6
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.render.resolution_x=s.render.resolution_y=1320
s.render.resolution_percentage=100
s.world=bpy.data.worlds.new('Studio · skylight')
s.world.color=(.38,.405,.455)
bpy.data.objects['Light'].hide_render=True
for key,energy in [('Skylight',1010),('Softbox',540),('Window',165),('Task lamp',24)]:studio.all_objects[key].data.energy=energy
for key in ('Room','Desk','Tablet','Tray','Memory','Cabinet','Books','Certificates'):
    mesh=studio.all_objects[key].data
    uv=mesh.uv_layers.get('Grain') or mesh.uv_layers.new(name='Grain')
    for p in mesh.polygons:
        n=p.normal
        axis=max(range(3),key=lambda i:abs(n[i]))
        a,b=[i for i in range(3) if i!=axis]
        for j in p.loop_indices:
            point=mesh.vertices[mesh.loops[j].vertex_index].co
            uv.data[j].uv=(point[a]*.5,point[b]*.5)
for m in bpy.data.materials:
    name=m.name.removeprefix('MAT_Studio_')
    if name not in ('a16c48','86442a','cd8248','c37742','d48b50','ce7e47','d88c50','e4a464','bb7e49'):continue
    nodes=m.node_tree.nodes
    link=m.node_tree.links.new
    base=nodes.get('Principled BSDF')
    noise=nodes.new('ShaderNodeTexNoise')
    noise.location=(-610,0)
    noise.inputs['Scale'].default_value=9
    noise.inputs['Detail'].default_value=3
    scale=nodes.new('ShaderNodeVectorMath')
    scale.operation='MULTIPLY'
    scale.inputs[1].default_value=(.55,18.,1.)
    scale.location=(-830,0)
    coord=nodes.new('ShaderNodeTexCoord')
    coord.location=(-1020,0)
    link(coord.outputs['UV'],scale.inputs[0])
    link(scale.outputs[0],noise.inputs['Vector'])
    ramp=nodes.new('ShaderNodeValToRGB')
    ramp.location=(-370,0)
    for elem,k in zip(ramp.color_ramp.elements,[.62,1.18]):
        elem.color=(*(v*k for v in m.diffuse_color[:3]),1)
    link(noise.outputs[0],ramp.inputs[0])
    link(ramp.outputs[0],base.inputs['Base Color'])
    base.inputs['Roughness'].default_value=.42
for m in bpy.data.materials:
    if m.name.endswith("b9bdbd"):
        bs=m.node_tree.nodes.get('Principled BSDF')
        if bs.inputs.get('Anisotropic IOR Level'):bs.inputs['Anisotropic IOR Level'].default_value=.35
for area in bpy.context.window_manager.windows[0].screen.areas:
    if area.type=='VIEW_3D':
        r=area.spaces.active.region_3d
        r.view_location=(14,0,1.89)
        r.view_rotation=s.camera.rotation_euler.to_quaternion()
        r.view_distance=11.55
        r.view_perspective='ORTHO'
        area.tag_redraw()
studio['remodel']=3
result=dict(materials=len(bpy.data.materials),engine=s.render.engine)
