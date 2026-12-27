def belt(w,z,h,c,r=.18,d=6):B(0,0,z,w,d,h,c,r)
def fins(x,y,z,n,w,h,c):
    for i in range(n):B(x+(i-(n-1)/2)*w/n,y,z,.058,.09,h,c)
def trim(w,c,r=.2):
    belt(w,.13,.26,'night',r);belt(w-.04,.31,.1,'steel',r);belt(w-.06,3.65,.38,c,r);belt(w,3.91,.18,'navy',r)
def shell(w,c,r=.2):
    B(0,-.29,2,w-.15,5.4,3.96,c,r);trim(w,c,r)
    for s in both:B(s*(w/2-.25),2.61,1.92,.4,.64,3.22,c,.08)
# Curved diner with wraparound glazing, oriel upper storey.
for basefloor in (True,False):
    for simple in (False,True):
        w=8;r=1.16
        for z,h,c,depth in [(.45,.9,'ocean',5.84),(1.97,2.18,'night',5.56),(3.39,.76,'ocean',5.91),(3.88,.24,'steel',6)]:belt(w-(6-depth),z,h,c,r,depth)
        belt(7.84,1.95,1.85,'WINDOW' if not basefloor else 'BLIND',r,5.68)
        if not simple:
            for j in range(-3,4):
                B(j*.776,2.847,1.83,.72,.013,1.52,'glass' if j in [-2,1] else 'WINDOW')
                B(j*.776,2.924,2.75,.63,.021,.042,'BLUE')
                if basefloor:
                    B(j*.776,2.887,1.17,.66,.035,.181,'rust',.013)
                    B(j*.776,2.885,1.307,.73,.077,.039,'steel')
            for z in (.32,.406,2.901):belt(7.94,z,.022,'steel',r,5.946)
        for z,h,c in [(.79,.13,'ice'),(3.12,.09,'CY'),(3.61,.07,'PINK' if basefloor else 'CY')]:belt(w,z,h,c,r)
        if not simple:
            belt(7.94,2.48,.095,'navy',r,5.8)
            for s in both:
                for i in range(5):B(s*3.94,(i-2)*.86,1.95,.09,.1,2.1,'navy')
                for a in (0,.52,1.04,1.57):B(s*(2.76+1.13*cos(a)),1.68+1.14*sin(a),1.95,.11,.13,2.1,'navy',rot=a*s)
            for i in range(-3,4):B(i*.78,2.88,1.95,.085,.12,2.12,'navy')
            if basefloor:
                B(0,2.876,1.38,2.19,.16,2.76,'night',.04)
                for s in both:
                    B(.51*s,2.961,1.37,.935,.025,2.52,'glass');B(.51*s,2.982,1.73,.87,.021,1.68,'SEA');B(.135*s,2.99,1.14,.045,.02,.5,'white')
                B(0,2.966,3.36,3.46,.04,.72,'grape');word('ORBIT',0,2.995,3.36,.092,'MILK',.82)
                for i in (-1,1):
                    for j in range(4):B(i*3.31,2.53,.23+j*.118,.65,.04,.042,'steel',rot=-i*.57)
            else:
                for s in both:
                    for z in (.25,.43,.61):B(s*2,2.945,z,1.31,.03,.07,'navy')
        end(('orbit' if basefloor else 'halo')+('_far' if simple else ''),int(simple))
for w,c,lit,name in [(4,'grape','LILAC','flute'),(6,'teal','MINT','gallery'),(8,'rust','WARM','loft')]:
    for simple in (False,True):
        shell(w,c);n=w//2
        for i in range(n):
            x=2*i-n+1;h=2.6 if w==4 else 1.94;z=2.03 if w!=6 else 2.22
            B(x,2.52,z,1.72,.32,h+.26,'night',.06);B(x,2.694,z,1.51,.04,h,('BLIND' if w==8 or i==2 else 'WINDOW') if i%3!=1 else 'glass')
            if not simple:
                B(x,2.804,z+h/2,1.53,.147,.037,lit if i==0 else 'slate')
                for u in both:B(x+.777*u,2.783,z,.032,.19,h,'steel')
                for j in range(i%3+1):B(x,2.765,z+h/2-.14-j*.09,1.5,.086,.027,'slate')
            if simple:continue
            B(x,2.71,z+.43,1.6,.08,.086,'navy');fins(x,2.746,z,3 if w==4 else 2,1.53,h,'navy');B(x,2.73,z-h/2-.1,1.85,.43,.16,'steel',.08)
            if w==8:
                for j in range(5):B(x,2.58,.48+.103*j,1.6,.19,.056,'clay')
                for j in range(3):B(x,2.805,3.33-.12*j,1.71,.26,.076,'copper')
            if w==4:B(x+.85,2.81,1.91,.15,.33,3.18,'violet',.04)
        if w==6:
            B(0,2.69,.69,5.81,.62,.28,'navy',.12);B(0,2.95,1.66,5.81,.1,.1,'mint');B(0,2.996,.73,5.47,.008,.048,'CY')
            if not simple:fins(0,2.92,1.2,23,5.7,.85,'petrol')
        if not simple:
            for s in both:
                for i in (-1,0,1):
                    B(s*(w/2-.057),i*1.51,2,.04,1.29,1.91,'navy');B(s*(w/2-.028),i*1.51,2,.022,1.11,1.7,'SEA' if i==0 else 'glass');B(s*(w/2-.014),i*1.51,2.3,.014,1.2,.12,c)
        end(name+('_far' if simple else ''),int(simple))
def stock(x,y,z,n):
    for j in range(n):
        a=x+(j-(n-1)/2)*.196;h=rng.choice([.22,.32,.28]);c=rng.choice(['peach','rose','CY','gold','mint','white','lime','sky'])
        if j%3==1:
            D(a,y,z+h*.41,.068,h*.82,'teal' if j==1 else 'clay',8);D(a,y,z+h*.855,.068,.074,'steel',8,.032);D(a,y,z+h*.98,.039,.04,'gold',8)
        else:B(a,y,z+h/2,.152,.17,h,c if c!='CY' else 'sky',.01)
        B(a,y+.088,z+h*.46,.125,.009,h*.62,'label' if j%2 else 'white')
        if not j%2:B(a,y+.096,z+h*.46,.094,.01,h*.31,'rose' if j%3 else 'teal')
shell(6,'rust');B(0,2.42,1.61,5.24,.05,3.1,'ROOM');B(0,2.5,2.75,5.4,.2,.28,'WARM')
for s in both:
    x=s*1.84;B(x,2.65,.35,1.53,.5,.66,'teal');B(x,2.91,.52,1.48,.03,.07,'gold')
    for j in range(4):
        z=.71+j*.465;B(x,2.62,z,1.51,.39,.08,'navy');B(x,2.83,z,1.48,.034,.031,'WARM');stock(x,2.58,z+.04,7)
    for dx in (-.75,0,.75):B(x+dx,2.83,1.61,.063,.06,2.23,'wine')
    B(.529*s,2.75,1.32,1.05,.16,2.62,'teal');B(.531*s,2.84,1.57,.907,.04,1.93,'WINDOW' if s>0 else 'BLIND');B(.52*s,2.87,1.08,.94,.04,.039,'mint');B(.127*s,2.947,1.16,.031,.032,.48,'ice')
    for z in (.923,1.396):B(.127*s,2.908,z,.034,.086,.026,'steel')
    for j in range(4):
        for u in both:
            B(x+u*.433,2.855,.685+j*.465,.196,.014,.055,'white');B(x+u*.433,2.867,.694+j*.465,.13,.012,.014,'clay')
        B(s*1.84,2.89,.396+j*.087,1.28,.031,.027,'petrol')
    for z in (.632,2.49):B(.54*s,2.881,z,.94,.05,.032,'steel')
    B(.649*s,2.891,.848,.251,.011,.264,'label');B(.523*s,2.89,1.965,.61,.024,.279,'wine')
    word('OPEN' if s<0 else '24',.523*s,2.919,1.965,.024 if s<0 else .033,'WARM',.81)
    B(s*2.789,2.951,1.642,.318,.028,.474,'label')
    for j in range(7):B(s*2.753,2.95,2.179+j*.062,.317,.03,.028,'steel')
    for j in range(4):B(s*2.75,2.94,.54+.18*j,.29,.04,.1,'copper')
B(0,2.74,3.25,5.67,.46,.85,'wine',.15);word('NOVA 24',0,2.985,3.25,.087,'WARM',.66)
# Rolled casing, recessed sill, fluorescent header and ticket displays
for z,h,c in [(3.653,.026,'RED'),(3.708,.024,'WARM'),(2.852,.032,'MILK'),(2.79,.042,'steel')]:B(0,2.953,z,5.42,.08,h,c,.032)
for s in both:
    B(s*1.86,2.877,2.64,1.447,.051,.14,'petrol')
    for j in range(4):
        B(s*(1.337+.346*j),2.918,2.64,.31,.04,.093,'label' if j%2 else 'rose')
        B(s*(1.337+.346*j),2.945,2.65,.235,.01,.022,'ice')
    for z in (1.373,1.504,2.404):B(.521*s,2.889,z,.933,.029,.021,'steel')
    B(.812*s,2.888,1.592,.228,.018,.299,'navy')
    for j in range(4):B(.812*s,2.902,1.523+j*.042,.151,.014,.018,'ice' if j!=3 else 'orange')
    B(s*1.856,2.885,.634,1.5,.12,.023,'ice');B(s*2.602,2.907,1.555,.032,.075,2.13,'copper')
    for j in range(3):B(s*2.807,2.979,1.027+j*.222,.20,.017,.023,'steel')
for s in both:
    for j in range(3):B(s*2.41,2.99,3.06+.18*j,.56,.02,.075,'RED')
end('nova')
shell(4,'grape');B(0,2.55,1.53,3.13,.27,3,'navy')
for i in range(14):B(0,2.743,.12+i*.2,3.03,.13,.171,'slate' if i not in [5,6] else 'iris',.03)
B(0,2.72,3.24,3.61,.46,.66,'night',.1);word('VOLT',0,2.97,3.22,.092,'PINK');B(0,2.86,.4,.62,.11,.095,'steel')
for s in both:B(s*1.67,2.878,1.47,.073,.06,2.56,'LILAC')
end('volt')
# Portal section, through opening, shutter supplied separately
for s in both:
    B(s*2.75,0,1.99,2.5,1,3.98,'navy',.11);B(s*2.89,.51,1.58,2,.22,2.87,'teal',.09)
    B(s*1.68,.54,1.51,.33,.49,3.02,'steel',.06);B(s*1.68,.81,1.77,.11,.07,2.1,'CY')
    B(s*2.81,.63,2.32,1.46,.09,.89,'night');fins(s*2.81,.71,2.32,12,1.43,.8,'petrol')
    for i in (0,1):B(s*(3.38+i*.22),.67,.85,.136,.18,1.63,'copper',.04)
    B(s*2.11,.72,1.15,.41,.24,.72,'ink',.08)
    for i in both:B(s*2.11+.076*i,.86,1.16,.079,.04,.38,'GOLD')
B(0,0,3.5,8,1,1,'slate');B(0,.5,3.42,5.22,.7,.83,'petrol',.16);word('WORKSHOP',0,.882,3.44,.095,'CY')
for s in both:
    for i in range(3):bar(s*(2.74+i*.36),.56,3.14,s*(3.04+i*.36),3.74,.19,'orange')
end('workshop')
B(0,0,1.5,3,.16,3,'night')
for j in range(11):B(0,.095,.34+j*.247,2.94,.12,.226,'steel' if j in (5,6) else 'slate',.04)
B(0,.117,.131,2.99,.13,.25,'orange');disk(0,.19,1.58,.55,.1,'navy');disk(0,.26,1.58,.42,.063,'petrol')
for i in (-1,0,1):bar(i*.42-.15,.31,1.38,i*.42+.15,.31,1.76,.124,'GOLD')
end('shutter')
# Rooftop details and distant stepped blocks
for j,(w,h) in enumerate([(6,12),(4.61,5),(2.25,3)]):
    z=(0,12,17)[j];B(0,0,z+h/2,w,w,h,'denim' if j==1 else 'navy',.35)
    for i in range(int(h/2)):
        B(0,0,z+1+i*2,w+.06,w+.06,.37,'PURPLE' if (i+j)%3==0 else 'glass',.4)
    for s in both:B(s*w*.29,0,z+h/2,.42,w+.2,h,'night')
D(0,0,21,.103,2,'ink');D(0,0,22,.15,.3,'RED');end('spire')
for i in both:
    for j in both:B(i*.94,j*.94,.6,.18,.18,1.2,'night')
D(0,0,2.09,1.39,2.8,'teal',16);D(0,0,3.85,1.53,.74,'petrol',16,.38)
for j in range(5):D(0,0,.76+j*.67,1.434,.113,'steel' if j!=3 else 'CY',16)
for s in both:B(.21*s,1.51,1.94,.05,.05,3.88,'copper')
for i in range(11):B(0,1.53,.26+.33*i,.51,.05,.05,'tan')
end('cistern')
for i in range(3):
    a=i*tau/3;rod((.74*cos(a),.74*sin(a),0),(0,0,3.6),.091,'steel')
D(0,0,3.29,.132,5.7,'navy');D(0,0,6.24,.145,.24,'RED')
for i in range(4):B(0,0,3.56+i*.54,2.33-.38*i,.1,.1,'copper')
end('aerial')
