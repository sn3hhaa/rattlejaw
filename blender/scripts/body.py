from parts import *

def gem(parent,p,size,col,rot=(0,0,0),depth=None):
    d=depth or size*.81
    box(col,parent,p,(size,d,size),col,size*.14,rot)
    tr=transform(p,rot)
    box('facet',parent,tr((0,d*.485,0)),(size*.71,3,size*.71),col,1.4,rot,1)

def build():
    h=joint('pelvis',(0,-9,803));b=joint('chest',(0,0,750),h);n=joint('neck',(0,0,604),b)
    for i in range(5):cyl('vertebra',n,(0,0,550+14*i),56,15,'carbon' if i%2 else 'gunmetal',2)
    for s,k in both():
        cyl('rod',n,(43*s,-33,584),10,79,'gold',2)
        cyl('pipe',n,(43*s,32,584),9,79,'brass',2)
    box('reactor',b,(0,1,678),(188,176,149),'carbon',44,seg=4)
    for z,r in [(718,99),(733,103),(749,95),(766,88)]:cyl('rib',b,(0,1,z),r,15,'gunmetal' if z==733 else 'carbon',2,3,n=24)
    box('spine',b,(0,-88,671),(47,25,158),'gunmetal',8)
    for i,c in enumerate(['blue','gold','purple']):
        z=615+i*52;box('link',b,(0,-97,z),(103,23,14),'carbon',6);gem(b,(0,-113,z),32,c,(0,0,180))
    for s,k in both():
        prism('blade',b,(s*62,-68,650),[(s*x,z) for x,z in [(-39,-46),(-16,-59),(24,-53),(45,-18),(38,43),(-10,65),(-39,38)]],60,'shell',10,seg=3)
        for i,c in enumerate(['purple','cyan','gold']):gem(b,(s*74,-104,616+i*52),39,c,(0,0,s*(166+i*7)))
        for i,c in enumerate(['cyan','purple','cyan']):gem(b,(s*77,80,[585,610,721][i]),34,c,(0,0,-s*19))
        for i,c in enumerate(['blue','pink']):gem(b,(s*92,25,621+i*100),38,c,(0,0,-s*65))
        gem(b,(s*100,-46,715),31,'gold',(0,0,-s*110))
        for z in [685,698,710]:cyl('conduit',b,(s*79,0,z),5,96,'carbon',1)
    box('breast',b,(0,92,661),(125,52,157),'carbon',16)
    for y,w,d,l,c in [(116,106,14,154,'brass'),(124,100,10,148,'gold'),(131,96,9,141,'glass'),(134,148,8,89,'brass'),(140,136,7,81,'glass')]:box('screen',b,(0,y,661),(w,d,l),c,3,seg=1)
    for s,k in both():
        for i in range(6):box('contact',b,((i-2.5)*7,138,661+56*s),(5,5,10),'gold',1,seg=1)
        for i in (-1,1):
            box('corner',b,(41*s,142,661+i*48),(15,9,17),'brass',2,seg=1)
            box('pixel',b,(63*s,145,661+i*26),(11,6,12),'gold',2,seg=1)
        box('latch',b,(78*s,130,661),(14,19,31),'pink',3,seg=1)
    prism('moon',b,(0,146,661),[(-22,-38),(22,-38),(22,-25),(-9,-25),(-9,11),(34,11),(34,25),(22,25),(22,38),(-22,38),(-22,25),(-35,25),(-35,-25),(-22,-25)],6,'led',1,rot=(0,0,180),seg=1)
    for x,z,w in [(-13,659,8),(-39,643,12)]:box('star',b,(x,147,z),(w,6,12),'led',1,seg=1)
    box('core',h,(0,0,792),(162,155,122),'carbon',43,seg=3)
    profile=[(-110,-37),(-38,-36),(-27,-13),(27,-13),(38,-36),(110,-37),(105,-15),(60,14),(30,44),(-30,44),(-60,14),(-105,-15)]
    prism('girdle',h,(0,0,785),profile,176,'shell',7)
    prism('guard',h,(0,10,822),[(-47,-22),(47,-22),(30,26),(-30,26)],142,'ivory',10)
    for s,k in both():
        gem(h,(56*s,90,778),24,'blue' if s==1 else 'amber',(0,0,0),12)
        cyl('pin',h,(64*s,-88,767),5,4,'trim',1,1)
    tail(h)

def tail(parent):
    y,z=-62,782
    for i,(length,r,angle,c,side) in enumerate([(88,64,28,'pink','blue'),(83,53,25,'gold','gold'),(69,42,13,'purple','cyan'),(57,33,-4,'gold','pink'),(57,27,-18,None,None)]):
        t=joint('tail_'+str(i+1),(0,y,z),parent);tr=transform((0,y,z),(-angle,0,0))
        if i:cyl('knuckle',t,tr((0,0,0)),r*.88,35,'carbon',1,4,(-angle,0,0))
        rings=[]
        for u,a in ([(.08,.72),(.16,1),(.5,.99),(.78,.75),(.98,.35),(1,.1)] if i==4 else [(.06,.82),(.1,.99),(.22,1.05),(.81,.94),(.93,.9),(.94,.74)]):
            rings.append([tr((a*r*cos(j*pi/8),-length*u,a*r*sin(j*pi/8))) for j in range(16)])
        loft('cuff',t,rings,'shell',sub=1)
        if c:
            gem(t,tr((0,-length*.48,-r)),r*.55,c,(-90-angle,0,0))
            for s,k in both():gem(t,tr((s*r,-length*.48,0)),r*.55,side,(0,s*angle,-90*s),r*.28)
        _,y,z=tr((0,-length,0));parent=t
