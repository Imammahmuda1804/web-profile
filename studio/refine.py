"""Silhouette and glare adjustments after the first two reviews."""
exec((root/"studio/forms.py").read_text())
assert studio.get('remodel')==3
group='Lumbar'
box(.183,-1.856,1.406,.352,.072,.168,black,.034)
box(.183,-1.898,1.416,.112,.021,.033,orange,.009)
for j in range(9):
    t=.104*j-.4
    rod((-.14,-1.69,1.462+t),(.505,-1.69,1.462+t),.004,'526047',6)
group='Stand'
box(-.578,1.164,1.776,.157,.102,.39,steel,.034)
box(-.578,1.18,1.598,.608,.299,.032,steel)
group='Clock'
box(2.54,2.139,3.797,1.12,.162,.452,black,.07,seg=4)
box(2.54,2.047,3.797,1.058,.034,.386,ink,.015)
for x,digit in zip([2.207,2.413,2.663,2.863],("1","0","1","8")):
    for i in range(2):
        for j in (-1,1):
            if digit!="1" or j>0:box(x+j*.071,2.021,3.863-i*.13,.018,.012,.104,'ffbc54',.004)
    if digit!="1":
        for k in (-1,0,1):
            if k or digit=="8":box(x,2.021,3.798+k*.13,.14,.012,.017,'ffbc54',.004)
for i in (-1,1):ball(2.546,2.016,3.795+i*.047,.015,.008,.015,orange)
assemble()
studio.all_objects["Task lamp"].data.energy=13
studio.all_objects["Softbox"].data.energy=503
studio.all_objects["Window"].data.energy=127
studio['remodel']=4
result=dict(objects=len(studio.all_objects))
