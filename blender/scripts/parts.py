"""Builders use turnaround units: lateral, forward, image row. Bake all transforms into local joint space."""
import bpy, bmesh, math
from math import pi, sin, cos, radians as rad
from mathutils import Vector, Matrix
U=1.5/800
M={}; piv={}; objects=[]
def pos(p):return Vector((p[0],p[1],1007-p[2]))*U
def material(key,h,rough=.31,metal=.08,glow=0):
    m=bpy.data.materials.new('mat_'+key); m.use_nodes=True
    rgb=tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
    m.diffuse_color=rgb;m.roughness=rough;m.metallic=metal
    b=m.node_tree.nodes.get('Principled BSDF').inputs
    for n,v in [('Base Color',rgb),('Roughness',rough),('Metallic',metal),('Emission Color',rgb),('Emission Strength',glow)]:b[n].default_value=v
    M[key]=m

def init(callback):
    global step
    step=callback
    for k,c in [('shell','fff9ef'),('ivory','eee8e1'),('trim','b6aba3'),('tooth','fffbef')]:material(k,c,.32 if k!='tooth' else .26)
    material('carbon','24212b',.36,.53);material('gunmetal','504d5a',.29,.62);material('silver','948d98',.26,.65)
    material('socket','1e1a20',.74,0);material('throat','291a1c',.65,0)
    for k,c in [('cyan','01e7fe'),('blue','1665ff'),('pink','ff109f'),('purple','b82aff'),('gold','ffad05'),('amber','ff7904')]:material(k,c,.2,.22,.13)
    material('brass','995015',.24,.58);material('glass','583008',.24,.46,.22);material('led','ffdc05',.24,.12,3.6)
    joint('dino',(0,0,1007),None)

def joint(name,p,parent='dino'):
    o=bpy.data.objects.new('pivot_'+name if parent else name,None);bpy.context.collection.objects.link(o)
    o.empty_display_type='PLAIN_AXES';o.empty_display_size=.023
    if parent:o.parent=piv[parent]
    o.location=pos(p)-(Vector(piv[parent]['world']) if parent else Vector())
    o['world']=pos(p);piv[name]=o
    return name

def mesh(name,parent,v,f,m='shell',bevel=0,sub=0,segments=2):
    name=parent+'_'+name;data=bpy.data.meshes.new(name);origin=Vector(piv[parent]['world'])
    data.from_pydata([pos(p)-origin for p in v],[],f);data.update()
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);o.parent=piv[parent];data.materials.append(M[m]);objects.append(o)
    for p in data.polygons:p.use_smooth=bool(sub or bevel or len(p.vertices)==4)
    if sub:
        mod=o.modifiers.new('ceramic','SUBSURF');mod.levels=sub;mod.render_levels=sub
    elif bevel:
        mod=o.modifiers.new('fillets','BEVEL');mod.width=U*bevel;mod.segments=1 if bevel<=3 or name.endswith('_facet') else segments;mod.limit_method='ANGLE';mod.angle_limit=.5;mod.harden_normals=True
        mod=o.modifiers.new('panels','WEIGHTED_NORMAL');mod.keep_sharp=True;mod.weight=75
    if sub==2 or name.startswith('tail_') and sub or name in {'skull_palate','jaw_hinge'}:
        reduce=o.modifiers.new('hero_budget','DECIMATE');reduce.ratio=.255 if sub==2 else .44
    step(name);return o

def bridge(a,b,close=True):return [(a[i-1],a[i],b[i],b[i-1]) for i in range(0 if close else 1,len(a))]
def loft(name,parent,rings,m='shell',bevel=0,sub=0,segments=2):
    n=len(rings[0]);v=[];f=[list(range(n))]
    for ring in rings:
        ids=list(range(len(v),len(v)+n))
        if v:f+=bridge(prev,ids)
        prev=ids;v.extend(ring)
    return mesh(name,parent,v,f+[ids],m,bevel,sub,segments)

def transform(p,rot):
    a,b,c=map(rad,rot);R=Matrix.Rotation(c,3,'Z')@Matrix.Rotation(b,3,'Y')@Matrix.Rotation(a,3,'X')
    return lambda v:Vector(p)+R@Vector(v)
def prism(name,parent,p,pts,depth,m='shell',bev=3,axis=1,rot=(0,0,0),seg=2):
    tr=transform(p,rot)
    return loft(name,parent,[[tr(((t,a,b),(a,t,b),(a,b,t))[axis]) for a,b in pts] for t in (-depth/2,depth/2)],m,bev,segments=seg)
def box(name,parent,p,d,m='shell',bev=3,rot=(0,0,0),seg=2):
    a,b,c=[x/2 for x in d];return prism(name,parent,p,[(-a,-c),(a,-c),(a,c),(-a,c)],d[1],m,bev,1,rot,seg)
def cyl(name,parent,p,r,l,m='carbon',axis=0,bev=2,rot=(0,0,0),n=16):
    if n==16:n=12 if r>=15 else 10
    if r<=11 or l<=5:bev=0;n=min(n,12)
    return prism(name,parent,p,[(r*cos(i*2*pi/n),r*sin(i*2*pi/n)) for i in range(n)],l,m,bev,axis,rot,1)
def both():return ((-1,'l'),(1,'r'))

def rounded(w,h,r):
    return [(sx*(w-dr*r),sy*(h-ds*r)) for sx,sy,corner in [(1,-1,0),(1,1,1),(-1,1,0),(-1,-1,1)] for dr,ds in ([(1,0),(0,0),(0,1)] if corner%2==0 else [(0,1),(0,0),(1,0)])]
