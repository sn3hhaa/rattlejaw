from body import *

def hub(p,x,y,z,r,d,s):
    for a,w,l,m in [(0,1,d,'carbon'),(.45,1.02,10,'gunmetal'),(.52,.76,5,'carbon'),(.57,.55,4,'silver'),(.6,.4,3,'gunmetal')]:cyl('bearing',p,(s*(x+d*a),y,z),r*w,l,m,0,1.4,n=16)

def leg(s,k):
    color='purple' if s>0 else 'amber'
    t=joint('thigh_'+k,(s*79,0,810),'pelvis');hub(t,80,0,816,56,66,s)
    cyl('shock',t,(s*88,0,841),38,80,'carbon',2)
    profile=[(-54,-53),(-14,-60),(29,-52),(51,-29),(59,11),(33,41),(-43,38),(-63,19)]
    prism('cuirass',t,(s*94,0,843),profile,78,'ivory',10,0,(0,s*13,0),3)
    box('hatch',t,(s*96,56,830),(48,15,41),'shell',5,(-20,s*12,0))
    for offset in (-11,11):cyl('rivet',t,(s*96+offset,68,841),2,3,'trim',1,.5,n=8)
    gem(t,(s*126,-1,814),34,'purple' if s>0 else 'blue',(0,0,-s*90),22)
    l=joint('shin_'+k,(s*91,19,883),t);hub(l,90,19,883,28,88,s)
    box('piston',l,(s*91,7,915),(62,65,84),'carbon',16)
    box('kneecap',l,(s*96,49,881),(49,34,49),'carbon',7)
    gem(l,(s*101,69,883),45,color,(-10,s*6,0),30)
    profile=[(-43,-29),(-26,-34),(-13,-20),(12,-19),(29,-30),(43,-25),(42,24),(25,28),(12,19),(-17,19),(-28,31),(-43,26)]
    prism('greave',l,(s*91,6,912),profile,79,'shell',5,0,(15,0,0))
    f=joint('foot_'+k,(s*93,-6,950),l);hub(f,93,-6,950,25,88,s)
    box('sole',f,(95*s,16,988),(84,117,36),'ivory',7)
    box('instep',f,(95*s,40,968),(56,70,44),'carbon',10)
    for i in [-1,0,1]:
        x=s*(96+i*35);y=41-(9 if i else 0);rot=(0,0,-s*(6+i*6))
        prism('toe',f,(x,y,1007),[(-36,-20),(-18,-52),(14,-55),(31,-38),(42,-2),(-36,0)],36,'shell',5,0,rot)
        prism('talon',f,(x+s*(7+i*6),y+5,1007),[(24,-34),(38,-33),(56,-21),(65,-7),(66,0),(31,0)],30,'shell',4,0,rot)
    box('inlay',f,(96*s,49,951),(30,37,9),color,3,(13,0,0))
    cyl('rivet',f,(s*149,35,988),4,3,'trim',0,1,n=10)

def arm(s,k):
    a=joint('arm_'+k,(s*124,0,649),'chest');hub(a,131,0,650,35,57,s)
    cyl('collar',a,(s*113,0,650),39,17,'gunmetal',0)
    box('servo',a,(s*142,0,684),(45,45,79),'gunmetal',9,(0,22*s,0))
    for dy in [-1,1]:box('strut',a,(s*149,20*dy,686),(36,9,54),'silver',3,(0,24*s,0),1)
    for i,c in enumerate(['pink','blue','blue'] if s==1 else ['gold','pink','pink']):gem(a,(s*125,25+i*8,614+i*23),28,c,(45-i*27,0,0),26)
    e=joint('forearm_'+k,(s*156,0,714),a);hub(e,157,0,713,24,49,s)
    box('cuff',e,(s*170,17,747),(64,64,69),'ivory',11,(-25,23*s,0),3)
    box('flap',e,(s*171,42,733),(30,11,28),'shell',4,(-25,23*s,0))
    gem(e,(s*198,22,737),33,'cyan' if s==1 else 'purple',(-16,20*s,-80*s),16)
    h=joint('hand_'+k,(s*183,29,776),e)
    cyl('wrist',h,(s*183,29,776),24,27,'carbon',2,2,(-18,s*17,0))
    box('palm',h,(s*186,41,798),(45,50,44),'carbon',11,(-15,11*s,0))
    box('glove',h,(s*197,42,798),(32,60,46),'shell',8,(-15,s*14,0))
    for i in range(3):
        y=24+20*i;z=825+4*(i%2);x=199+s*0-i*3
        cyl('joint',h,(s*x,y,z-6),10,19,'gunmetal',1,1,n=10)
        box('digit',h,(s*x,y,z+5),(22,18,24),'ivory',4,(0,-s*14,0))
        cyl('joint',h,(s*(x-4),y,z+17),9,17,'carbon',1,1,n=10)
        box('tip',h,(s*(x-11),y,z+26),(17,17,24),'shell',5,(0,-s*42,0))
    for i,(x,z,m) in enumerate([(160,793,'shell'),(154,806,'carbon'),(156,819,'shell')]):box('thumb',h,(x*s,61,z),(20,22,26 if i!=1 else 13),m,5,(0,s*(i*22-20),0))

def build():
    for s,k in both():leg(s,k);arm(s,k)
