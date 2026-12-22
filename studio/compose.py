"""CP-01. Preserve the architecture, floor, accessories and the hand-edited collection."""
exec((root/'studio/forms.py').read_text())
assert not studio.get('remodel')
isolate('Room',lambda x,y,z,lo,hi:
    (lo[0]>2.08 and lo[2]>3.3 and y>1.95)
    or (-2.12<x<-.5 and lo[2]>3.45 and y>1.64 and hi[1]<2.26)
    or (abs(x+2.47)<.05 or abs(x-1.32)<.05) and .06<z<1.36 and lo[1]>0
    or (abs(x+.57)<.01 and abs(z-1.5)<.01)
    or (abs(x+.61)<.03 and abs(z-1.595)<.01))
group="Desk"
wood="a16c48"
box(-.57,.94,1.5,4.32,1.82,.165,wood,.059,seg=4)
box(-.61,.56,1.594,2.04,.964,.023,"344438",.01)
for x in (-2.39,1.26):
    box(x,.96,.1,.205,1.46,.096,black,.039)
    for y in (.37,1.56):cyl(x,y,.041,.072,.079,ink)
    box(x,.96,.516,.185,.222,.761,black,.023)
    box(x,.96,1.113,.153,.186,.602,"656862",.015)
    box(x,.96,1.379,.194,1.22,.068,black)
box(-.5,1.39,1.296,3.68,.214,.182,black,.034)
box(-2.21,.023,1.41,.5,.085,.092,black,.013)
for i in range(4):box(-2.36+i*.093,-.024,1.416,.055,.01,.021,orange if i==3 else steel)
group='Clock'
box(2.54,2.139,3.797,1.12,.162,.452,black,.07,seg=4)
box(2.54,2.047,3.797,1.058,.034,.386,ink,.015)
for i in range(2):
    for x in (2.218,2.419,2.673,2.87):
        for j in (-1,1):box(x+j*.071,2.021,3.863-i*.13,.018,.012,.104,'ffbc54',.004)
        box(x,2.021,3.928-i*.26,.14,.012,.017,'ffbc54',.004)
    ball(2.546,2.016,3.85-i*.11,.015,.008,.015,orange)
group='Books'
for i,c in enumerate([olive,cream,orange,white,walnut,steel,green]):
    book(-1.98+.193*i,1.98,3.53,.173,.371,[.64,.585,.68,.565,.628,.534,.516][i],c)
group="Hills"
for i,(y,z,w,h,c) in enumerate([(-1.12,2.12,.67,.77,'b9bca3'),(-.268,2.128,.92,1.10,'b2b99c'),(.46,2.18,.557,.772,'8ea394'),(-1.16,1.898,.695,.698,'71856f'),(-.22,1.716,.98,.81,'657e66'),(.49,1.823,.531,.77,'6e8764')]):
    ball(-3.156+i*.016,y,z,.014,w,h,c,n=28)
cyl(-3.129,-1.139,3.151,.171,.012,'ffbc54',(0,90,0),n=40,b=0)
assemble()
studio['remodel']=1
result=dict(parts=list(parts))
