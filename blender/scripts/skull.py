from parts import *

def patch(v,f,idx,a,b,c,d,loops):
    rim=([idx[i,c] for i in range(b,a,-1)]+[idx[a,j] for j in range(c,d)]+[idx[i,d] for i in range(a,b)]+[idx[b,j] for j in range(d,c,-1)])
    for ring in loops:
        ids=list(range(len(v),len(v)+len(ring)));v.extend(ring)
        if len(ids)==len(rim):f.extend(bridge(rim,ids))
        else:
            for i in range(len(rim)):
                f.append((rim[i-1],rim[i],ids[2*i],ids[2*i-1],ids[2*i-2]))
        rim=ids
    f.append(rim)

def face():
    # Stations along the muzzle: crown row, lip row, brow span & rise, temple and flare.
    stations=[(-123,269,433,65,290,123,119),(-105,230,450,75,260,147,142),
    (-91,218,460,81,240,158,157),(-62,210,466,83,226,174,167),(-30,207,464,83,222,176,178),(4,207,461,80,222,162,184),(37,211,461,75,232,141,177),(72,220,463,65,254,113,153),(102,245,465,57,280,98,131),
    (124,270,466,49,291,94,119),(145,283,467,46,298,94,116),(171,291,468,44,302,95,115),(201,299,470,43,308,96,114),(228,307,471,42,317,96,111),(251,324,473,37,337,92,106),(271,349,475,33,362,80,97),(285,386,475,25,396,61,77),(290,416,474,17,418,39,54),(290,445,471,8,444,17,23)]
    v=[];f=[];idx={}
    for i,(y,t,b,w,h,m,l) in enumerate(stations):
        row=[(0,t+1.8),(1,t),(4,t),(.61*w,t+.5),(w,h)]
        for k,frac in enumerate([.065,.21,.39,.59,.79,.91,.98]):
            x=[.5*(w+m),m*.96,m,m,.68*m+.32*l,l,l][k]
            row.append((x,h+(b-h)*frac))
        row += [(l-6,b),(w,b),(4,b),(1,b),(0,b-2)]
        for j,(x,z) in enumerate(row):
            y=stations[i][0]
            if i>=7 and 4<=j<=9:
                x-=min(1,(i-6)/2)*[7,10,12,12,6,1][j-4]
                if i>=12:x-=[3,9,15,18,13,5][j-4]*min(1,(i-12)/2)*min(1,(18-i)/2)
            if j>=10 and i<8:x*=.96
            if 1<i<8 and j in (8,9,10,11,12):
                x+=([9,16,11,2,0][j-8])*min(1,(8-i)/2)
                z+=([0,0,1,1,0][j-8])
            if i>=13 and j>=10:z-=min(6,(i-12)*2)
            if i>=13 and j in (4,5,6,7,8,9):x+=[3,6,6,9,11,8][j-4]*min(1,(18-i)/2)
            if i>=14 and j>=10:y-=min((j-9)*1.5,7)
            if j<=3 and i<8:z+=[1,1,1,0,0,0,1,5][i]
            if j>=9 and i>=13:
                x-=max(0,min(14,x*.21))*min(1,(i-12)/3)
                if j in (10,11):z-=2
            if 10<=j<=12 and i<8:
                x-=([4,1,-2][j-10] if i>1 else 0)
                if j==10:z-=4
            if 9<=j<=12 and i>=8 and i<=13:x+=4
            if j==11 and i>=8:z-=5
            if j<=2 and i>=13:y-=1.5 if j==0 else 0
            idx[i,j]=len(v);v.append((x,y,z))
            if i and j and not(2<i<=8 and 4<j<=10 or 9<i<=15 and 4<j<=10):f.append((idx[i-1,j-1],idx[i-1,j],idx[i,j],idx[i,j-1]))
    # Stepped cross, reverse-wound to follow the opening, with a raised rounded orbital ridge.
    path=[(0,-78),(26,-78),(22,-45),(46,-49),(43,-18),(68,-21),(68,0)]
    cross=path+[(x,-z) for x,z in path[-2::-1]];cross+= [(-x,z) for x,z in cross[-2:0:-1]]
    cross=cross[-3:]+cross[:-3]
    def orbit(i,x,z,d,curve):
        a=(i-3)*pi/12
        y=7-x*(1-curve)-82*sin(a)*curve;h=343+z*(1-curve)-110*cos(a)*curve
        return (127-.51*y+d-.00048*(h-343)**2,y,h-10*curve)
    eye=[[orbit(i,x*s,z*s,d,c) for i,(x,z) in enumerate(cross)] for s,d,c in [(1,8,1),(1,14,.78),(1,12,.28),(1,6,.02),(1,1,0),(1,-5,0),(.93,-6,0)]]
    for k,ring in enumerate(eye[2:],2):
        eye[k]=[tuple(a*(1-t)+b*t for a,b in zip(p,ring[(i+1)%24])) for i,p in enumerate(ring) for t in (0,.5)]
    patch(v,f,idx,2,8,4,10,eye)
    # Shared topology through the nostril bevel.
    def nose(i,s,d):
        a=(i-3)*pi/12;z=-28*cos(a)*s;y=197-23*sin(a)*s+.36*z
        return (73+d-.59*(y-197)+.22*z,y,372+z)
    nostril=[[nose(i,s,d) for i in range(24)] for s,d in [(1.58,9),(1.2,7),(1,5),(.97,1),(.94,-7)]]
    patch(v,f,idx,9,15,4,10,nostril)
    # Weld centre and nose end.
    other={}
    for i,(x,y,z) in enumerate(v[:]):
        other[i]=len(v) if x else i
        if x:v.append((-x,y,z))
    f+=[tuple(other[i] for i in face) for face in f[:]]
    for i in (0,len(stations)-1):
        for j in range(len(row)-1):f.append(tuple(dict.fromkeys((idx[i,j],idx[i,j+1],other[idx[i,j+1]],other[idx[i,j]]))))
    obj=mesh('mask','skull',v,f,sub=2)
    obj.data.materials.append(M['socket'])
    obj.modifiers.remove(obj.modifiers['hero_budget'])
    obj.modifiers['ceramic'].levels=1;obj.modifiers['ceramic'].render_levels=1
    for poly in obj.data.polygons:
        if len(poly.vertices) in (24,48):
            poly.material_index=1
            for i in range(poly.index-len(poly.vertices),poly.index):obj.data.polygons[i].material_index=1
    # discard unused grid vertices
    bm=bmesh.new();bm.from_mesh(obj.data);bmesh.ops.delete(bm,geom=[p for p in bm.verts if not p.link_faces],context='VERTS');bm.to_mesh(obj.data);bm.free()

def brain():
    # Horizontally lofted occipital shield with interlocking central panel and recessed seams
    layers=[(209,35,36,18,0),(214,74,67,48,0),(228,110,90,75,0),(255,139,113,68,0),(277,151,122,64,0),(280,152,122,64,3),(283,153,123,64,0),(324,166,130,71,0),(327,167,130,72,0),(358,170,131,105,0),(360,170,131,106,0),(400,168,128,106,0),(402,168,128,105,0),(430,167,126,74,0),(432,167,126,73,0),(458,171,121,69,0),(482,174,115,64,0),(486,174,114,63,3),(490,174,113,65,0),(521,161,96,101,0),(547,143,76,93,0),(566,114,51,81,0),(575,85,34,62,0),(577,51,21,34,0)]
    rings=[]
    for z,w,r,e,g in layers:
        half=[]
        for x in [0,e*.5,e-6,e-2,e,e+2,e+6,(e+w)*.5,.92*w,w]:
            y=-42-r*max(.001,1-(x/w)**2.35)**.46
            half.append((x,y+max(g if x<=e else 0,4 if x==e else 0),z))
        recess=min(1,max(0,(z-230)/50),max(0,(465-z)/36))
        half[-1]=(w-37*recess,-42-23*recess,z)
        half.extend([(w-92*recess,-3,z),(.68*w-63*recess,37,z),(0,54,z)])
        rings.append(half+[(-x,y,z) for x,y,z in half[-2:0:-1]])
    loft('occiput','skull',rings,sub=2)
    for s,k in both():
        for i,(z,y) in enumerate([(270,-157),(294,-161),(472,-156),(497,-144)]):
            cyl('fastener_'+k+str(i),'skull',(s*52,y,z),5,4,'trim',1,1,(-14 if z<300 else 19,0,s*11),12)

def jaw():
    joint('jaw', (0,-48,459),'skull')
    def band(name,parent,stations,m):
        rings=[]
        for y,w,t,b in stations:
            h=b-t
            half=[(0,t),(w*.66,t),(w*.9,t),(w,t+h*.05),(w,t+h*.29),(w*.92,t+h*.68),(w*.73,b-h*.05),(w*.53,b),(4,b),(1,b),(0,b-1.4)]
            rings.append([(x,y,z) for x,z in half]+[(-x,y,z) for x,z in half[-2:0:-1]])
        loft(name,parent,rings,m,sub=1)
    band('mandible','jaw',[(-101,113,444,530),(-75,152,441,562),(-45,173,447,573),(-14,181,453,579),(8,177,458,581),(44,156,481,583),(85,134,503,586),(138,117,514,586),(193,109,521,582),(224,101,523,578),(236,80,525,566),(238,44,526,551),(238,6,531,538)],'shell')
    band('palate','skull',[(-31,145,435,489),(6,149,445,478),(66,113,449,489),(135,77,459,488),(216,58,466,484),(248,23,467,476)],'throat')
    band('hinge','jaw',[(-18,164,447,490),(18,154,448,493),(70,111,452,510),(112,62,467,525),(142,42,478,537)],'throat')
    for s,k in both():
        for upper,teeth in [(True,[(125,76,460,31,16),(99,131,463,35,17),(89,181,467,36,17),(73,231,468,36,17),(31,250,469,36,18)]),(False,[(102,105,516,23,13),(86,157,524,23,14),(68,205,529,25,13),(31,216,531,24,14)])]:
            for i,(x,y,z,h,r) in enumerate(teeth):
                if upper:
                    h-=4;z-=3 if i>=2 else 0
                else:h-=3
                if i>=2:y-=6
                rings=[[(s*x+r*a*cos(j*pi/4),y+r*a*sin(j*pi/4),z+h*b*(1 if upper else -1)) for j in range(8)] for a,b in [(1.2,-.22),(1.12,.19),(.44,.94),(.21,1),(.1,1)]]
                loft('fang_'+k+str(i),'skull' if upper else 'jaw',rings,'tooth',sub=1)

def build():
    joint('skull',(0,4,577),'neck');brain();face();jaw()
