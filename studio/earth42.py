"""CP19. Add the pendant in the open Blender Lab studio only, retaining every CP18 mesh."""
import bpy
from pathlib import Path
root=Path(bpy.data.filepath).parent.parent
assert root==Path("D:/Keperluan/web-profile")
target=root/'studio/Studio-Imam-19.blend'
assert Path(bpy.data.filepath)==root/'studio/Studio-Imam-18.blend'
assert (root/'studio/checkpoints/CP19-start.blend').exists() and not target.exists()
assert not bpy.data.is_dirty and not bpy.app.is_job_running("RENDER")
assert bpy.context.mode=="OBJECT" and bpy.context.active_object.name=="Chair"
exec((root/'studio/forms.py').read_text(encoding='utf8'))
assert studio['edition']==18 and not studio.all_objects.get("Earth42")
before=bpy.context.view_layer.objects.active
# The short return on the open roof gives the web a vertical load path.
group="WebBeam"
X,Y,Z=-2.48,-1.47,3.09
yaw=.775
box(-2.746,Y,4.418,.59,.16,.084,walnut,.012)
box(-2.746,Y,4.373,.57,.124,.024,'6a3725',.006)
cyl(X,Y,4.352,.028,.022,'83512d',n=12,b=.002)
cyl(X,Y,4.339,.019,.009,brass,n=12,b=0)

group="Earth42"
k=.00108
blue='151638';shell='222855';base='0b102b';navy='1d265b';iris='323d88'
red='c02c55';wine='7f1f48';aqua='36eaff';neon='9cffff';edge='3678cc'
for c,r,m,e in [(base,.32,.23,0),(blue,.39,.17,0),(shell,.32,.14,0),(navy,.36,.18,0),
                (iris,.28,.19,0),(wine,.31,.17,0),(red,.35,.13,0),(edge,.21,.22,.22),
                (aqua,.27,.15,2.3),(neon,.28,.08,2.0)]:
    mat(c,r,m,e)
def pt(x,y,d=0):
    return Vector((X+k*(x*cos(yaw)+d*sin(yaw)),Y+k*(x*sin(yaw)-d*cos(yaw)),Z+(420-y)*k))
def loft(rings,c,tones=None):
    bm=bmesh.new()
    rows=[[bm.verts.new(p) for p in ring] for ring in rings]
    for j,(row,nxt) in enumerate(zip(rows,rows[1:])):
        for i in range(len(row)):
            f=bm.faces.new([row[i-1],row[i],nxt[i],nxt[i-1]])
            f.smooth=True
            if tones:f.material_index=tones[j]
    bm.faces.new(rows[0])
    bm.faces.new(rows[-1])
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    ob=prim(bm,(0,0,0),c)
    return ob

def tube(path,c,n=8,flatten=1):
    # Transport a ring frame along each joint, with a variable cross section.
    positions=[pt(*v[:3]) for v in path]
    rings=[]
    normal=Vector((sin(yaw),-cos(yaw),0))
    for i,p in enumerate(positions):
        tangent=(positions[min(i+1,len(path)-1)]-positions[max(i-1,0)]).normalized()
        u=tangent.cross(normal).normalized()
        normal=u.cross(tangent).normalized()
        rings.append([p+(u*cos(j*2*pi/n)+normal*sin(j*2*pi/n)*flatten)*path[i][3]*k for j in range(n)])
    loft(rings,c)
def pod(rows,c,n=20):
    loft([[pt(rx*cos(j*2*pi/n),y,d+rd*sin(j*2*pi/n)) for j in range(n)] for y,rx,rd,d in rows],c)
def bead(x,y,d,w,h,t,c,n=9):
    ball(*pt(x,y,d),k*w,k*t,k*h,c,(0,0,math.degrees(yaw)),n=n)

# Pear-shaped abdomen, narrow waist, overlapping thorax and mouth plates.
pod([(252,6,5,-3),(257,23,21,-3),(270,39,34,-3),(291,54,46,-2),
     (318,65,55,0),(344,68,59,1),(366,66,56,1),(384,58,50,0),
     (401,43,37,0),(412,23,20,0),(415,9,9,0)],blue,24)
pod([(399,15,14,0),(414,22,20,0),(430,21,17,0),(449,37,24,0)],base,12)
pod([(434,20,20,0),(442,39,34,0),(464,51,43,2),(487,53,44,4),(508,47,39,4),
     (535,36,31,9),(552,22,20,10),(555,8,7,10)],shell,18)
for s in [-1,1]:
    def side(points,c,n=8,flatten=1):
        tube([(s*x,y,d,r) for x,y,d,r in points],c,n,flatten)
    side([(1,254,2,1),(23,258,7,2.2),(39,271,9,2.8),(54,292,9,2.4),(64,317,10,2.2),
          (67,343,12,2.3),(64,366,12,2.2),(57,384,11,2.2),(42,400,10,1)],iris,6)
    side([(0,455,40,1),(19,459,39,3),(35,468,33,4),(48,481,22,2)],navy,7)
    bead(16*s,534,35,19,31,15,navy,12)
    bead(33*s,520,30,8,9,8,base)
    bead(33*s,518,37,3,4,3,aqua,7)
    side([(21,550,40,6),(24,563,45,8),(27,580,53,8),(26,598,57,6),(23,616,59,4),(16,631,58,.7)],aqua,10)
    side([(26,576,60,1),(26,595,63,2.1),(22,615,63,1.6),(17,628,60,.5)],neon,5)
    side([(42,499,12,9),(49,529,15,7),(47,563,17,5),(40,582,20,4),(30,591,23,.6)],base)
    side([(47,558,22,1.6),(42,577,25,2),(32,591,23,.5)],edge,5)
    # Front contour follows the supplied spider 42.jpg. Distinct depths
    # separate the four articulations even in the side view.
    limbs=[
      ([(12,425,-6,12),(63,402,-14,9),(99,390,-5,8),(118,384,7,9),(123,368,10,11),
        (122,329,20,7),(108,221,38,6),(104,199,41,9),(99,176,46,7),(85,135,49,6)],
       [(86,140,49,6),(82,126,51,9),(73,110,53,8),(60,97,52,5),(43,91,50,.6)]),
      ([(16,430,4,12),(61,439,28,10),(115,442,44,7),(139,442,46,10),(155,434,47,8),
        (204,405,50,7),(216,394,53,8),(219,381,56,8),(231,355,62,5),(244,323,61,7)],
       [(243,328,61,6),(244,313,65,9),(241,297,68,7),(232,278,70,4),(220,264,69,.5)]),
      ([(24,445,-10,12),(70,474,-6,10),(120,504,3,8),(139,514,10,11),(156,524,15,8),
        (213,538,24,6),(246,541,27,8),(257,536,28,10),(275,521,29,6),(299,501,30,7)],
       [(296,505,30,6),(305,494,32,10),(311,478,34,9),(311,459,36,5),(306,442,35,.6)]),
      ([(27,453,9,12),(57,493,20,9),(91,559,16,8),(104,589,15,11),(105,617,10,7),
        (103,663,5,6),(97,699,4,8),(95,710,6,11),(90,725,10,7),(78,748,14,7)],
       [(81,741,14,6),(72,758,16,10),(60,771,20,8),(45,781,22,5),(30,787,25,.6)])]
    for j,(leg,tip) in enumerate(limbs):
        offset=(j%2*7-3)*s
        def bend(seq):
            return [(x,y+offset*min(1,x/90),d,r) for x,y,d,r in seq]
        leg=bend(leg);tip=bend(tip)
        side(leg,base,9)
        side([(x,y,d+r*.74,r*.5) for x,y,d,r in leg[:5]],red if j%2 else wine,6,.68)
        side([(x,y,d+r*.81,r*.41) for x,y,d,r in leg[4:]],iris,6,.66)
        side([(x+1,y,d+r*.95,1.25) for x,y,d,r in leg[1:5]],red,5)
        for idx in ([4,7] if j==0 else [3,7]):
            x,y,d,r=leg[idx]
            bead(s*x,y,d,r*1.13,r*1.23,r*1.15,navy,8)
            bead(s*x,y+1,d+r*.96,3.9,4.6,2.4,edge,6)
        side(tip,aqua,9)
        side([(x,y,d+r*.87,max(.35,r*.29)) for x,y,d,r in tip],neon,5,.64)
        side([(x-1,y,d+r*.88,1.5) for x,y,d,r in leg[-3:]],edge,5)
# Cyan etched identification follows the compound curvature of the back.
def surface(x,y):
    radius=65.1+.13*(y-318) if y<344 else 68-.1*(y-344)
    depth=55+.19*(y-318) if y<344 else 59-.15*(y-344)
    return 2.1+depth*math.sqrt(max(.01,1-(x/radius)**2))
letters={
'A':[[(0,1),(.5,0),(1,1)],[(.2,.62),(.8,.62)]],
'L':[[(0,0),(0,1),(1,1)]],
'C':[[(1,.08),(.25,.03),(0,.26),(0,.78),(.25,1),(1,.94)]],
'H':[[(0,0),(0,1)],[(1,0),(1,1)],[(0,.5),(1,.5)]],
'E':[[(1,0),(0,0),(0,1),(1,1)],[(0,.5),(.8,.5)]],
'M':[[(0,1),(0,0),(.5,.55),(1,0),(1,1)]],
'X':[[(0,0),(1,1)],[(1,0),(0,1)]],
'4':[[(.06,.02),(0,.57),(.98,.57)],[(.77,0),(.77,1)]],
'2':[[(0,.2),(.22,0),(.72,.01),(.98,.2),(.89,.46),(.05,.99),(1,1)]]}
for word,y0,w,h,step,r in [('ALCHEMAX',317,8,10,11.2,.95),('42',344,17,26,24,2.05)]:
    for i,letter in enumerate(word):
        for path in letters[letter]:
            coords=[]
            for a,b in path:
                x=(i+.5-len(word)/2)*step+(a-.5)*w
                y=y0+b*h+.0014*x*x-.043*x
                coords.append((x,y,surface(x,y),r))
            for p,q in zip(coords,coords[1:]):
                x,y=(p[0]+q[0])*.5,(p[1]+q[1])*.5
                tube([p,(x,y,surface(x,y),r),q],neon if word=='42' else aqua,6)
# Taut single strand and a fan of silken filaments at the fixing.
rod((X,Y,4.34),pt(0,254),.0052,'d8f6ff',9)
for shift in [-1,1]:
    rod((X-.061,Y+shift*.05,4.369),(X,Y,4.225),.0029,'d8f6ff',6)
bead(0,255,0,8,11,9,navy)
assemble()
for key in ['WebBeam','Earth42']:
    obj=studio.all_objects[key]
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    assert all(e.is_manifold for e in bm.edges)
    bm.free()
studio['edition']=19
bpy.context.view_layer.objects.active=before
bpy.context.view_layer.update()
exported=[o for o in studio.all_objects if o.type=='MESH' and not o.get('print18')]
triangles=sum(len(f.vertices)-2 for o in exported for f in o.data.polygons)
result=dict(parts=len(exported),triangles=triangles,active=before.name)
bpy.ops.wm.save_as_mainfile(filepath=str(target))
result['file']=bpy.data.filepath
