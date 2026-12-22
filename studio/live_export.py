"""Bake short-range occlusion into web-only mesh copies and preserve all edited originals."""
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import cos,sin
import bmesh
studio=bpy.data.collections["Studio Imam"]
s=bpy.context.scene
assert studio.get("remodel")==4
objects={o.name:o for o in studio.all_objects if o.type=='MESH' and not o.get('print18')}
def occlusion_sampler(include, samples=20, reach=.49, strength=.59):
    # Trace short rays against static surfaces. Exclude moving parts so
    # opening a drawer cannot leave a dark imprint on the other folders.
    vertices, faces = [], []
    for name, obj in objects.items():
        if name not in include:
            continue
        start=len(vertices)
        vertices.extend(v.co.copy() for v in obj.data.vertices)
        faces.extend([[start+i for i in p.vertices] for p in obj.data.polygons])
    tree=BVHTree.FromPolygons(vertices,faces)
    directions=[]
    for j in range(samples):
        z=1-2*(j+.5)/samples
        r=(1-z*z)**.5
        directions.append(Vector((r*cos(j*2.39996),r*sin(j*2.39996),z)))
    def sample(co,normal):
        origin=co+normal*.004
        total=shade=0.
        for d in directions:
            w=normal.dot(d)
            if w<=0:continue
            total+=w
            dist=tree.ray_cast(origin,d,reach)[3]
            if dist is not None:shade+=w*(1-dist/reach)
        return 1-strength*shade/max(total,.01)
    return sample

view=bpy.context.view_layer
selected=list(bpy.context.selected_objects)
active=view.objects.active
copies=[]
shared=bpy.data.materials.new('MAT_Web')
errors={}
triangles=0
try:
    bpy.ops.object.select_all(action='DESELECT')
    sample=occlusion_sampler(('Room','Lamp','Monitor','Phone','Cabinet','Printer','Server','Tray','Memory','Player','Desk','Laptop','Stand','Hills','Books','Clock','Photo','SpiderBot','Sneakers','Projector'))
    # The shirt and chair pivot together. Only bake their short-range contact
    # into the shirt, leaving the room unchanged when the chair slides away.
    fold=occlusion_sampler(('Jersey','Chair','Lumbar'),samples=96,reach=.23,strength=.85)
    for name,original in objects.items():
        mesh=original.data.copy()
        obj=bpy.data.objects.new("SM_Web_"+name,mesh)
        copies.append(obj)
        s.collection.objects.link(obj)
        # Simplify only temporary copies. Protect silhouettes of small hero props.
        if name in {'Curtain','Chair','Room','Gadang','SpiderBot','Earth42','Keyboard','Player','Record','Grove','Clouds','Hills','Memento','Sneakers','Strap','Drawer0','Drawer1','Drawer2','Projector','Optics','Lamp','Module0','Module1','Module2','Module3','Module4','Leaves','Clock','Photo','Launcher','Watch','Mask'}:
            mod=obj.modifiers.new("Web detail","DECIMATE")
            # Use a gentler reduction where .55 produced non-manifold edges and
            # forced a return to the full source mesh. Never reduce printed fabric.
            mod.ratio=.80 if name in ('Mask','Launcher','Watch','Photo','Earth42','Sneakers') else .55
            mod.ratio={'Room':.67,'Gadang':.73,'Clock':.88}.get(name,mod.ratio)
            deps=bpy.context.evaluated_depsgraph_get()
            reduced=bpy.data.meshes.new_from_object(obj.evaluated_get(deps))
            obj.modifiers.remove(mod)
            verify=bmesh.new()
            verify.from_mesh(reduced)
            if not any(not e.is_manifold for e in verify.edges):
                obj.data=reduced
                bpy.data.meshes.remove(mesh)
                mesh=reduced
            else:
                bpy.data.meshes.remove(reduced)
            verify.free()
        if name not in ('Jersey','Scarf','GoldenBall','Football'):
            for uv in list(mesh.uv_layers):mesh.uv_layers.remove(uv)
        mesh.transform(original.matrix_world)
        for vertex in mesh.vertices:vertex.co.x-=14
        mesh.update()
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bad=sum(not edge.is_manifold for edge in bm.edges)
        if bad:errors[name]=bad
        triangles+=sum(len(f.verts)-2 for f in bm.faces)
        bm.free()
        color=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
        factors=[sample(v.co,v.normal) for v in mesh.vertices]
        if name=='Jersey':
            factors=[a*fold(v.co,v.normal) for a,v in zip(factors,mesh.vertices)]
        for p in mesh.polygons:
            base=mesh.materials[p.material_index].diffuse_color
            for j in p.loop_indices:
                k=factors[mesh.loops[j].vertex_index]
                color.data[j].color=(*(v*k for v in base[:3]),1)
        mesh.materials.clear()
        mesh.materials.append(shared)
        obj.select_set(True)
    view.objects.active=copies[0]
    assert not errors,errors
    assert triangles<150000,triangles
    target=root/'studio/renders/revision/raw.glb'
    status=bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_selection=True,export_vertex_color='ACTIVE',export_cameras=False,export_lights=False,export_texcoords=True,export_animations=False,export_yup=True)
    result=dict(count=len(copies),triangles=triangles,open_edges=errors,bytes=target.stat().st_size,status=list(status))
finally:
    for ob in copies:
        m=ob.data
        bpy.data.objects.remove(ob,do_unlink=True)
        bpy.data.meshes.remove(m)
    bpy.data.materials.remove(shared)
    for ob in selected:ob.select_set(True)
    view.objects.active=active
