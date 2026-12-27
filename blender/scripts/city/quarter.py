# High-rise: a four metre drum with continuous light fins and an inset strip of offices
B(0,0,2,19.7,7.6,4,'night',1.25)
for s in both:
    B(0,0,2+s*1.84,20,8,.32,'steel',1.28)
    B(0,0,2+s*1.62,19.9,7.9,.1,'CY',1.25)
    for i in range(-8,9):
        x=i*.965
        B(x,s*3.82,2,.864,.08,2.62,('SEA','PURPLE','BLUE','navy','SEA','ink','ROOM')[(i+int(s))%7])
        for j in range(3):B(x,s*3.88,.97+j*.29,.86,.06,.08,'navy')
    for t in both:
        for i in range(3):
            x=t*(5.6+.9*i);B(x,s*3.92,2,.52,.16,4,'ocean');B(x,s*4.01,2,.12,.035,4,'PINK' if i==1 else 'CY')
    for j in range(-2,3):B(s*9.91,j,2,.15,.7,2.9,'SEA' if j else 'PINK')
end('crown')
# Enamelled lift deck
B(0,0,.12,4,4,.24,'navy',.28);B(0,0,.22,3.92,3.92,.06,'teal',.24)
for i,c in enumerate(['steel','ACID','navy','jade']):D(0,0,.255+i*.01,1.89-.12*i,.01,c,24)
for j in range(2):
    for s in both:B(.374*s,j*.69-.48,.297,.99,.16,.014,'ACID',rot=-s*.72)
end('lift_pad')
# Market seating
D(0,0,.067,.34,.134,'navy');D(0,0,.47,.07,.7,'copper');D(0,0,.84,.61,.11,'tan',16)
for s in both:
    for i in both:
        for j in both:B(s*1.05+.19*i,.19*j,.235,.06,.06,.47,'copper')
    B(s*1.05,0,.5,.49,.49,.08,'rose',.05);B(s*1.31,0,.76,.06,.46,.52,'wine',.036)
    D(s*.32,0,.986,.084,.182,'ice',8,.109);D(s*.32,0,1.084,.089,.016,'ochre',8)
end('bistro')
# Tiled hipped roof, corners capped with gilded ends
for i in range(9):
    w=7.98-.43*i;d=5.98-.62*i
    B(0,0,.27+i*.19,w,d,.28,'jade' if i%3 else 'petrol',.09)
    for s in both:
        B(0,s*(d/2-.04),.325+i*.19,w,.08,.07,'copper')
        for t in both:D(s*(w/2-.1),t*(d/2-.1),.47+i*.19,.1,.22,'gold',6,.05)
for s in both:B(0,s*2.8,.065,7.7,.1,.13,'WARM')
B(0,0,2,5.2,.27,.36,'clay');end('eaves')
D(0,0,1.5,1.45,3,'slate',16,1.32);D(0,0,6.4,1.28,9,'copper',16,.74)
for j in range(6):
    D(0,0,3+j*1.52,1.36-.09*j,.49,'navy',16);D(0,0,3.27+j*1.52,1.36-.09*j,.073,'RED',16)
D(0,0,10.92,.65,.17,'ink');end('smelter')
# Counterweighted lantern gate, clear span 8 m
for s in both:
    D(s*4.3,0,3,.23,6,'clay');D(s*4.3,0,.59,.38,1.18,'navy');D(s*4.3,0,1.2,.32,.12,'GOLD')
B(0,0,4.57,9.8,.43,.38,'clay');B(0,0,5.96,10.4,.72,.53,'wine');B(0,0,5.79,10.51,.75,.088,'WARM');B(0,0,6.39,11,.92,.42,'jade')
for i in range(-6,7):B(i*.61,0,5.26,.12,.28,1,'copper')
end('torii')
