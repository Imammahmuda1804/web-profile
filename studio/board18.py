"""Apply once via MCP Blender Lab in the active CP18 studio after checking user state."""
from math import radians, cos, sin
sheets=bpy.data.collections['CP18 · Cetakan']
parent=bpy.data.objects['Memento']
assert bpy.context.view_layer.objects.active.name=='Chair'
assert not bpy.data.is_dirty and not any(o.get('board18') for o in sheets.objects)
for name,x,z,angle,label in [('internship',1.014,3.063,7,'Work'),('exchange',2.045,2.988,-7,'Exchange')]:
    a=radians(angle)
    image=bpy.data.images.load(str(root/'studio/renders/revision'/(name+'-print.png')))
    image.pack()
    material=bpy.data.materials.new('Illustration · '+name)
    material.use_nodes=True
    tree=material.node_tree
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.image=image
    bs=tree.nodes.get('Principled BSDF')
    tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=.78
    uv=[(0,0),(1,0),(1,1),(0,1)]
    mesh=bpy.data.meshes.new('Paper · '+name)
    mesh.from_pydata([((u-.5)*.426,0,(v-.5)*.3) for u,v in uv],[],[(0,1,2,3)])
    mesh.materials.append(material)
    coords=mesh.uv_layers.new()
    for i,value in enumerate(uv):coords.data[i].uv=value
    ob=bpy.data.objects.new('Photo · '+name,mesh)
    ob.parent=parent
    ob.location=(x+.03*sin(a),2.028,z+.03*cos(a))
    ob.rotation_euler.y=a
    ob['print18']=ob['board18']=True
    sheets.objects.link(ob)
    title=bpy.data.objects[label]
    title.location=(x-.167*sin(a),2.026,z-.167*cos(a))
    title.rotation_euler.y=a
bpy.context.view_layer.update()
bpy.ops.wm.save_mainfile()
result=dict(photos=[ob.name for ob in sheets.objects if ob.get('board18')],path=bpy.data.filepath,active=bpy.context.view_layer.objects.active.name)
