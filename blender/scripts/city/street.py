# Pavement and lane grid. All units are regular metres except trim.
for w,d,n in [(6.6,8,'runner_road'),(5,6,'lane_road'),(1.5,4,'sidewalk')]:
    B(0,0,.08,w,d,.16,'road' if n!='sidewalk' else 'pave')
    if n=='sidewalk':
        for i in range(8):B(0,(i-3.5)*.5,.162,1.476,.479,.025,'curb' if i not in (1,5) else 'steel')
        B(.7,0,.17,.068,d,.043,'navy')
    else:
        for s in both:
            B(s*(w/2-.17),0,.163,.055,d,.011,'sky')
            for j in range(4):
                B(s*(1.1 if w>6 else .02),(j-1.5)*d/4,.163,.042,d*.094,.014,'ice')
                B(s*(w/2-.4),(j-1.5)*d/4,.165,.079,.32,.014,'steel')
        for j in range(2):B(w*.22,-d*.2+j*.54,.162,.53,.38,.009,'denim',.055,rot=.12)
    end(n)
B(0,0,.09,.28,4,.18,'curb');B(0,0,.174,.3,3.96,.05,'ice');end('kerb')
# Shallow crossing paint and lane arrows
for j in range(8):B((j-3.5)*.534,0,.003,.346,1.43,.006,'curb')
for s in both:B(0,.863*s,.003,4.68,.063,.006,'sky')
end('crossing')
for j in range(2):
    for s in both:B(.197*s,j*.43,.003,.551,.091,.006,'orange',rot=-s*.73)
end('arrows')
D(0,0,.025,.385,.05,'ink',16);D(0,0,.053,.34,.018,'steel',16)
for i in range(-4,5):B(0,i*.064,.066,.52 if abs(i)<4 else .36,.033,.012,'ink')
end('drain')
# One-bay stairs and glue pieces for balcony and runner.
for j in range(10):
    B(0,1.44-j*.32,(j+1)*.1,2.4,.32,(j+1)*.2,'steel');B(0,1.58-j*.32,(j+1)*.2,.0+2.37,.046,.012,'CY' if j in (0,9) else 'ice')
end('stair')
for s in both:
    B(0,s*1.3,0,6,.16,.25,'navy');B(0,s*1.3,1.04,6,.105,.12,'steel')
    for i in range(7):B((i-3)*.976,s*1.3,.55,.072,.072,1.05,'navy')
    B(0,s*1.36,.15,5.92,.03,.057,'CY')
B(0,0,0,6,2.7,.23,'navy');B(0,0,.12,5.98,2.5,.067,'steel');end('walkway')
# NC raised transit ribbon; vehicle not part of this kit.
B(0,0,.34,8,3.22,.68,'jade',.15)
for s in both:
    B(0,s*1.56,.52,8,.19,.35,'teal');B(0,s*1.672,.59,8,.042,.111,'ACID');B(0,s*.99,.756,8,.16,.08,'steel')
    for j in range(8):B(j-3.5,s*1.61,.27,.24,.18,.32,'night')
end('tram_deck')
B(0,0,.35,1.89,1.19,.7,'navy',.19);B(0,0,4.77,1.25,.9,9,'jade',.12);B(0,0,9.56,2.8,2.9,.75,'navy',.26)
for s in both:B(s*.53,.46,4.7,.096,.14,8,'teal');B(s*.28,.48,2.16,.105,.11,2.6,'copper')
end('tram_pier')
# Street service modules
B(0,0,.62,1.3,.61,1.23,'steel',.08);B(0,.31,.63,1.13,.08,1.04,'navy',.08)
for z in (.35,.88):
    disk(-.19,.36,z,.245,.077,'ice');disk(-.19,.407,z,.214,.041,'ink')
    for j in range(6):
        a=j*pi/3;bar(-.19,.437,z,-.19+.172*sin(a),.437,z+.172*cos(a),.083,'slate')
    disk(-.19,.455,z,.059,.041,'steel',10)
for j in range(8):B(.344,.402,.299+j*.086,.234,.045,.041,'steel')
end('ac_twin')
for x in (-.27,.22):
    rod((x,0,0),(x,0,3.24),.1,'copper');rod((x,0,3.24),(x,-.15,3.39),.1,'copper');rod((x,-.15,3.39),(x,-.53,3.39),.1,'copper')
    for z in (.35,1.76,2.93):D(x,0,z,.14,.105,'slate',8);B(x,0,z,.4,.17,.075,'steel')
disk(.22,.132,1.16,.22,.098,'orange',8);disk(.22,.186,1.16,.12,.04,'navy',8);end('riser')
for i,h in enumerate((.45,.72)):
    for j in range(16):
        def p(k):return (k/2-4,.08*sin(k/2)+i*.14,h+(.62+h)*((k-8)/8)**2)
        rod(p(j),p(j+1),.032,'ink',6)
end('cable_span')
# Festival pennants sewn onto a messenger wire.
for j in range(14):
    a=j*8/14-4;b=a+8/14;z=lambda x:.93+.046*x*x
    rod((a,0,z(a)),(b,0,z(b)),.024,'navy',5)
    solid([(x,y,h) for y in (-.013,.013) for x,h in [(a+.046,z(a)),(b-.046,z(b)),((a+b)*.5,z((a+b)*.5)-.68)]],3,('rose','orange','mint','ice','violet')[j%5])
end('pennants')
# Roof edge and heat exchanger
for s in both:B(0,0,.54+s*.466,4,.096,.104,'steel')
for j in range(9):B((j-4)*.486,0,.537,.086,.11,1.074,'navy')
B(0,0,.17,4,.151,.073,'teal');end('roof_rail')
B(0,0,.35,2.45,1.39,.7,'slate',.107);B(0,0,.166,2.54,1.42,.142,'navy',.07)
for s in both:
    D(s*.594,0,.715,.517,.086,'steel',12);D(s*.594,0,.764,.429,.038,'ink',12)
    for j in range(6):
        a=j*pi/3;B(s*.594+.208*cos(a),.208*sin(a),.795,.308,.093,.036,'slate',.032,a+.26)
    D(s*.594,0,.83,.11,.079,'teal',10)
    for j in range(4):B(0,s*.696,.32+.083*j,2.1,.036,.04,'ink')
end('heat_pump')
# Low striped fabric and a separate snack umbrella
for i in range(12):
    c='ice' if i%3==1 else 'rose' if i%3==2 else 'wine';B((i-5.5)*.3,0,.45,.297,1.6,.105,c,0)
    B((i-5.5)*.3,.78,.241,.296,.08,.41,c,.025)
for s in both:rod((s*1.7,-.76,0),(s*1.7,.74,.43),.038,'steel',6)
B(0,.736,.025,3.58,.053,.05,'CY');end('awning')
D(0,0,.17,.28,.34,'navy');D(0,0,1.58,.057,2.9,'steel');D(0,0,3.34,1.82,.73,'rose',12,.12)
for j in range(12):
    a=j*tau/12;k=(j+1)*tau/12;c='peach' if j%2 else 'wine'
    solid([(r*cos(l),r*sin(l),z) for dz in (-.023,.023) for r,l,z in [(1.795,a,2.99+dz),(1.795,k,2.99+dz),(.115,k,3.72+dz),(.115,a,3.72+dz)]],4,c)
    rod((1.83*cos(a),1.83*sin(a),2.94),(1.83*cos(k),1.83*sin(k),2.94),.046,'WARM')
D(0,0,3.75,.13,.13,'orange');end('parasol')
D(0,0,.101,.08,.2,'gold',10);D(0,0,.199,.266,.14,'FIRE',12,.32);D(0,0,.382,.32,.226,'WARM',12);D(0,0,.557,.32,.124,'FIRE',12,.24)
for z in (.28,.36,.45,.52):D(0,0,z,.323,.016,'orange',12)
D(0,0,.645,.207,.051,'wine',12);D(0,0,.725,.035,.14,'steel',8);end('lantern')
D(0,0,.14,.26,.28,'navy',8);D(0,0,1.81,.103,3.43,'slate',8,.068)
rod((0,0,3.47),(0,.76,3.77),.068,'steel');rod((0,.76,3.77),(0,1.09,3.77),.068,'steel');B(0,1.05,3.75,.69,.62,.19,'steel',.11);B(0,1.052,3.64,.54,.47,.063,'MILK',.09)
B(0,.09,1.47,.17,.12,.48,'petrol',.04);B(0,.158,1.48,.08,.04,.28,'CY');end('lamp')
# Signs: double sided blade, diner glyph and large highway plate
B(0,0,1.31,.98,.24,2.62,'night',.11)
for s in both:
    B(0,s*.14,1.31,.82,.072,2.49,'jade',.087)
    for j,c in enumerate('TEA'):
        # rear copy is rotated as a mesh in place
        idx=len(V);word(c,0,s*.19,2.062-j*.74,.101,'ACID',.69)
        if s==-1:
            for k in range(idx,len(V)):x,y,z=V[k];V[k]=(-x,-y-.38,z)
    for q in both:B(q*.388,s*.19,1.31,.035,.038,2.12,'MINT')
for z in (.35,2.3):B(-.62,0,z,.53,.14,.11,'slate')
end('tea_blade')
disk(0,0,.89,.89,.165,'ink',24);disk(0,.092,.89,.805,.05,'grape',24)
arc(0,.131,.89,.738,.048,'PINK',n=24);arc(0,.136,.87,.43,.073,'CY',pi*.98,pi*2.02,12)
bar(-.51,.135,.873,.51,.135,.873,.07,'CY')
for j in range(3):
    x=j*.21-.22;bar(x,.136,1,x+.088,.136,1.31,.045,'WARM')
end('bowl_sign')
for s in both:B(s*1.73,-.25,.72,.25,.31,1.44,'navy',.04)
B(0,0,2.43,6,.39,2.69,'ink',.17);B(0,.218,2.43,5.76,.074,2.43,'petrol',.115)
for s in both:B(0,.268,2.43+s*1.108,5.49,.038,.06,'CY');B(s*2.72,.268,2.43,.06,.038,2.22,'CY')
word('SHELTER',.529,.286,2.902,.096,'MILK',.67);word('SERVICE',.529,.286,1.99,.096,'MINT',.67)
for j in range(3):B(-1.946,.279,1.67+j*.095,.65,.029,.026,'steel')
arc(-1.945,.275,2.457,.38,.048,'ACID',n=16);bar(-2.13,.275,2.44,-1.76,.275,2.44,.055,'ACID');bar(-1.9,.275,2.58,-1.76,.275,2.44,.075,'ACID');bar(-1.9,.275,2.30,-1.76,.275,2.44,.075,'ACID');end('shelter_board')
# Street commerce. Surfaces and food are opaque silhouettes.
B(0,0,.544,2.69,1.2,.952,'wine',.12);B(0,0,1.06,2.94,1.42,.12,'tan',.119)
for s in both:
    for q in both:B(s*1.106,q*.443,.076,.138,.147,.152,'ink',.035)
    B(s*1.205,.598,.537,.039,.055,.818,'copper');B(s*1.348,0,.553,.02,1.01,.74,'clay')
    for j in range(11):B(s*1.369,-.458+j*.092,.553,.023,.028,.74,'copper')
    for j in range(3):B(s*(.88+.137*j),-.29,2.04,.129,.027,.436-.043*j,'label' if j!=1 else 'white')
    B(s*.823,-.344,2.206,.85,.05,.029,'steel')
for z in (.195,.936):B(0,.619,z,2.496,.041,.032,'copper')
B(0,.692,1.036,2.739,.031,.024,'steel')
B(0,.62,.58,2.31,.067,.68,'clay',.12);word('BROTH',0,.669,.59,.071,'WARM',.81)
for i in range(9):B((i-4)*.256,.668,.245,.137,.024,.044,'orange')
for s in both:
    B(s*1.23,-.49,1.4,.073,.073,2.8,'copper');B(s*.91,-.53,.22,.22,.18,.31,'navy',.045)
B(0,-.48,2.64,2.82,.21,.55,'wine',.11);word('SIMMER',0,-.354,2.65,.067,'WARM',.73)
for i in range(5):D((i-2)*.47,-.34,2.37,.115,.12,'WARM',10)
D(-.76,-.13,1.35,.36,.42,'steel');D(-.76,-.13,1.55,.377,.07,'ink');D(-.76,-.13,1.594,.321,.052,'FIRE')
for j in range(4):
    D(.17+j*.23,.23,1.21,.112,.13,'ice',8,.152);D(.17+j*.23,.23,1.281,.118,.018,'peach',8)
B(.77,-.23,1.28,.57,.42,.24,'teal',.08);stock(.64,-.23,1.44,3);end('broth_cart')
B(0,0,.14,2.62,1.76,.28,'navy',.24);B(0,-.06,1.49,2.38,1.44,2.66,'ocean',.24)
B(0,.75,1.56,2.02,.21,1.36,'night',.12);B(0,.876,1.67,1.68,.05,.92,'teal',.08)
for i in (-1,0,1):
    B(i*.39,.912,1.67,.054,.031,.7,'CY');B(i*.39,.94,1.56+.14*(i%2),.155,.046,.14,'ACID',.026)
B(0,.86,1.069,2.01,.53,.157,'steel',.094)
for s in both:
    B(s*.19,1.075,1.15,.126,.11,.038,'GOLD',.035);B(s*.99,.812,.603,.077,.076,.51,'CY');B(s*.92,.873,1.67,.098,.056,.97,'BLUE')
B(0,.079,2.82,2.81,1.76,.58,'jade',.22);B(0,.965,2.815,2.52,.074,.43,'navy',.075);word('SKY LIFT',0,1.014,2.816,.046,'ACID',.92)
B(0,.98,2.573,2.33,.022,.036,'CY');end('sky_lift')
B(0,0,1.04,1.05,.61,2.08,'rose',.14);B(0,.308,1.24,.85,.071,1.36,'wine',.09);B(-.105,.355,1.29,.52,.033,.96,'petrol',.032)
for j in range(3):
    for i in range(3):
        a=-.265+i*.158;z=.98+j*.31;B(a,.376,z,.104,.06,.209,rng.choice(['WARM','CY','CORAL','MINT']),.018);B(a,.407,z,.085,.008,.109,'label' if i!=j else 'teal')
        B(a,.384,z+.114,.068,.04,.022,'ice')
    B(.272,.388,1.089-.052*j,.071,.025,.017,'ice');B(.281,.367,.74-.056*j,.193,.047,.021,'steel')
    B(-.104,.422,.861+j*.31,.5,.046,.044,'steel')
B(.275,.36,1.16,.14,.048,.56,'ink');B(.275,.394,1.345,.087,.042,.12,'ACID');B(0,.361,.36,.65,.076,.29,'ink',.05);word('FIZZ',0,.371,1.92,.027,'MILK',.93);end('vending')
B(0,0,.47,.99,.8,.94,'petrol',.07)
for s in both:
    for t in both:B(s*.416,t*.328,.471,.161,.145,.94,'steel',.04)
    for z in (.086,.85):B(0,s*.391,z,.98,.038,.16,'navy',.037)
    B(0,s*.42,.46,.427,.049,.36,'ink',.045)
for i in both:B(i*.091,.45,.46,.066,.04,.22,'GOLD')
end('battery_crate')
B(0,0,.355,.93,.76,.71,'ochre',.047)
for s in both:
    for i in both:B(i*.384,s*.388,.355,.12,.08,.7,'tan',.02);B(0,s*.416,.355+i*.24,.886,.053,.097,'copper')
bar(-.38,.421,.112,.38,.421,.59,.095,'tan');end('cargo_crate')
D(0,0,.08,.26,.16,'ink',10);D(0,0,.5,.26,.84,'teal',10,.34);D(0,0,.95,.357,.109,'slate',10)
for j in range(10):a=j*tau/10;rod((.267*cos(a),.267*sin(a),.124),(.346*cos(a),.346*sin(a),.917),.026,'petrol',6)
B(0,.027,1.06,.32,.1,.111,'steel',.03);end('bin')
for s in both:
    B(s*.72,0,.061,.31,.62,.122,'ink',.04);B(s*.72,0,.41,.162,.173,.74,'steel',.04);B(s*.72,0,.784,.193,.202,.079,'FIRE',.035)
B(0,0,.48,1.89,.19,.408,'wine',.067)
for i in range(6):bar(i*.28-.83,.11,.295,i*.28-.65,.11,.665,.144,'white' if i%2==0 else 'RED')
end('jump_barrier')
for s in both:
    B(s*1.02,0,.085,.23,.59,.17,'navy',.04);B(s*1.02,0,.75,.118,.146,1.29,'steel')
B(0,0,1.32,2.16,.38,.54,'wine',.08)
for i in range(7):bar(i*.26-.9,.2,1.104,i*.26-.691,.2,1.537,.13,'RED' if i%2 else 'white')
B(0,.15,1.054,1.9,.093,.008,'RED');end('slide_barrier')
# Bottom-centred pickups; runtime floats and spins the root.
B(0,0,.24,.43,.43,.412,'CHARGE',.044)
for s in both:
    B(0,0,.24+s*.214,.48,.48,.052,'navy',.062)
    B(0,0,.24+s*.165,.459,.459,.019,'CHARGE',.05)
    for t in both:B(s*.187,t*.187,.24,.085,.085,.406,'ocean',.026)
    B(0,s*.217,.24,.151,.017,.151,'ink');B(0,s*.23,.24,.094,.01,.094,'CY')
    B(s*.218,0,.24,.017,.151,.151,'ink');B(s*.23,0,.24,.01,.094,.094,'CY')
end('energy_cube')
disk(0,0,.305,.305,.12,'copper',12)
for s in both:
    disk(0,s*.07,.305,.271,.045,'gold',12);disk(0,s*.098,.305,.208,.026,'ochre',12);arc(0,s*.12,.305,.14,.034,'GOLD',n=8)
    bar(-.04,s*.124,.217,.09,s*.124,.371,.065,'GOLD')
end('token')
D(0,0,.102,.31,.2,'navy',8,.4);D(0,0,.48,.407,.56,'MINT',8,.371);D(0,0,.86,.375,.199,'jade',8,.245)
for i in range(4):
    a=i*pi/2+pi/4
    rod((.28*cos(a),.28*sin(a),.086),(.462*cos(a),.462*sin(a),.36),.054,'steel',6)
    rod((.462*cos(a),.462*sin(a),.36),(.462*cos(a),.462*sin(a),.66),.054,'steel',6)
    rod((.462*cos(a),.462*sin(a),.66),(.251*cos(a),.251*sin(a),.925),.054,'steel',6)
for z in (.348,.61):D(0,0,z,.433,.054,'jade',8);D(0,0,z+.051,.421,.028,'CY',8)
D(0,0,.996,.176,.09,'CY',8,.139);end('relay_core')
# Planter and a low-poly hardy tree. Leaf whorls break up the built forms.
D(0,0,.27,.94,.54,'teal',12,1.04);D(0,0,.519,1.082,.19,'steel');D(0,0,.628,.952,.036,'tar')
for j in range(10):
    a=j*tau/10;x=.57*cos(a);y=.57*sin(a);rod((x,y,.63),(x*1.39,y*1.39,.84+j%3*.08),.13,'leaf' if j%2 else 'grass',5,0)
end('planter')
D(0,0,.285,1.45,.57,'navy',12,1.6);D(0,0,.543,1.64,.19,'steel');D(0,0,.66,1.51,.08,'tar');rod((0,0,.63),(.25,.22,4.72),.288,'copper',8,.107)
def spray(p,u):
    # Folded, two-sided blades with alternating tints; no transparent cards.
    for j in range(9):
        a=j*2.4+u;d=Vector((cos(a),sin(a),rng.uniform(-.41,.99)))*rng.uniform(.34,.66);w=Vector((sin(a),-cos(a),0))*rng.uniform(.096,.182)
        q=p+d*.51;tip=p+d-Vector((0,0,.074));idx=len(V);V.extend((p,q+w,tip,q-w,q+Vector((0,0,.066))))
        c=rng.choice(['jade','leaf','leaf','grass','teal'] if d.z<.18 else ['leaf','grass','grass','mint'])
        for k in range(4):
            tri=(idx+k,idx+(k+1)%4,idx+4);poly(tri,c);poly(tri[::-1],c)
for i in range(12):
    a=i*2.399;r=1.3+.25*cos(i) if i<10 else .61;x,y=r*cos(a),r*sin(a);z=3+i*.226
    b=Vector((x*.68,y*.68,z-.52));rod((.1,.11,min(4.4,z-1.24)),b,.105,'clay',7,.064)
    for j in range(6):
        p=Vector((x+.497*cos(j*2.4+i),y+.51*sin(j*2.4+i),z+rng.uniform(-.2,.42)))
        rod(b,p,.044,'clay',5,.018);spray(p,a+j)
for i in range(12):
    a=i*tau/12;spray(Vector((.83*cos(a),.83*sin(a),.743)),a)
end('relay_tree')
