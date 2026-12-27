# Run from an empty scene. Internal coordinates are screen-right, out, up;
# mirror X and reverse winding at mesh commit for the +Y exterior contract.
import bpy, os, math, random, contextlib, io
from mathutils import Vector,Matrix
from math import sin,cos,pi,tau
from pathlib import Path
here=Path(__file__).resolve().parent
base=here.parents[1]
project=base/'projects/city'; previews=base/'exports/previews/city'; public=base.parent/'app/public/assets/city'
for p in (project,previews,public):p.mkdir(parents=True,exist_ok=True)
sc=bpy.context.scene
lib=bpy.data.collections.new('01 • Prototypes'); sc.collection.children.link(lib)
# 8x8 palette; upper-case swatches also in emission map
swatches='''ink 12142d night 232143 navy 303761 slate 45537b steel 7585a8 ice c1e2ef white fff1d9 glass 183962
iris 6646af grape 462d71 ocean 2457ab sky 4399d8 teal 16818b mint 4bceb4 grass 75c852 leaf 239c74
clay a84f40 rust 853a50 rose d83261 peach f79169 orange f6952d gold fbc04d lime c1e33a tan e6ac7d
road 404361 pave 60678c curb 9193b2 petrol 234d64 wine 64234a copper c26946 violet b364e6 tar 23223b
CY 29edff BLUE 448aff PINK ff339c RED ff4931 FIRE ff862c WARM ffd48a ACID aaff32 MINT 30ffad
LILAC af61ff MILK c1efff CORAL ff735a denim 313e6d jade 184951 ochre b27534 plum 812c74 corn 83adff
ROOM bb774b SEA 3c9fc2 PURPLE 7256c6 GOLD ffb938'''.split()
pal=dict(zip(swatches[::2],swatches[1::2])); keys=list(pal)
mat=bpy.data.materials.new('mat_relay');mat.use_nodes=True
nodes=mat.node_tree.nodes; bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.43;bs.inputs['Metallic'].default_value=.19;bs.inputs['Emission Strength'].default_value=4
bs.inputs['Emission Strength'].default_value=3
mat.use_backface_culling=True
exec(compile((here/'finish.py').read_bytes(),'finish.py','exec'))
assets={};V=[];F=[];C=[]; both=(-1,1);rng=random.Random(218)
def poly(ids,c):F.append(tuple(reversed(ids)));C.append(c)
def solid(points,n,c):
    k=len(V);V.extend(points);poly(range(k+n-1,k-1,-1),c);poly(range(k+n,k+2*n),c)
    for i in range(n):
        a=k+i;b=k+(i+1)%n;poly((a,b,b+n,a+n),c)
def B(x,y,z,w,d,h,c,r=0,rot=0):
    a,b=w/2,d/2;r=min(r,a*.98,b*.98)
    pts=[(-a,-b),(a,-b),(a,b),(-a,b)] if not r else [(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),(a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]
    solid([(x+i*cos(rot)-j*sin(rot),y+i*sin(rot)+j*cos(rot),z+l*h/2) for l in both for i,j in pts],len(pts),c)
def rod(a,b,r,c,n=8,end=None):
    a=Vector(a);b=Vector(b);u=(b-a).normalized();v=u.orthogonal().normalized();w=u.cross(v)
    solid([p+rad*(v*cos(i*tau/n)+w*sin(i*tau/n)) for p,rad in [(a,r),(b,r if end is None else end)] for i in range(n)],n,c)
def D(x,y,z,r,h,c,n=12,t=None):rod((x,y,z-h/2),(x,y,z+h/2),r,c,n,t)
def disk(x,y,z,r,d,c,n=16):rod((x,y-d/2,z),(x,y+d/2,z),r,c,n)
def bar(x,y,z,u,h,t,c,d=None):
    # Accept a second y for calls using two full 3D endpoints.
    if isinstance(d,str):
        assert h==y
        h,t,c,d=t,c,d,None
    # rectangular luminous stroke in facade plane
    a=Vector((x,y,z));b=Vector((u,y,h));w=Vector((0,1,0)).cross((b-a).normalized())*t/2
    solid([p+v*w+Vector((0,s*(d or t)/2,0)) for s in both for p,v in [(a,-1),(b,-1),(b,1),(a,1)]],4,c)
def arc(x,y,z,r,t,c,a=0,b=tau,n=16):
    for i in range(n):
        l=a+(b-a)*i/n;h=a+(b-a)*(i+1)/n;bar(x+r*cos(l),y,z+r*sin(l),x+r*cos(h),z+r*sin(h),t,c)
# Hand-drawn single stroke display type on 3x5 grid.
font={'A':'00584440 0242','B':'00053443232000 0323','C':'453505000040','D':'00052543412000','E':'45050040 0323','F':'000545 0333','G':'450500404222','H':'0005 4045 0242','I':'0545 2520 0040','J':'4541100001','K':'0005 0245 0240','L':'050040','M':'0005234540','N':'00054045','O':'1001041545444110','P':'000535442302','R':'00053544421303 2340','S':'450503434000','T':'0545 2520','U':'050110304145','V':'052045','W':'0500224045','X':'0540 0045','Y':'052245 2220','Z':'05450040','1':'142520 1040','2':'054543020040','4':'050242 3540','+':'2242 3234'}
font.update(A='000415354440 0242',B='00053544433303 33324000',O='100104153544413010',P='00053544433202',R='00053544433202 2240',U='050110304145',S='4515040333413000',G='4515040110404222')
font.update(A='000415354440 0242',S='450503434000',E='45050040 0333',T='0545 2520',B='000535444303 33413000',V='0502204245')
def word(txt,x,y,z,s,c,t=.65):
    for i,ch in enumerate(txt):
        for path in font.get(ch,'').split():
            pts=[(x+(i*6+int(a)-len(txt)*3+1)*s,z+(int(b)-2.5)*s) for a,b in zip(path[::2],path[1::2])]
            for (a,b),(p,q) in zip(pts,pts[1:]):
                dx=(p-a)*.035;dz=(q-b)*.035;bar(a-dx,y,b-dz,p+dx,q+dz,t*s,c,.035)
def end(name,level=0):
    mesh=bpy.data.meshes.new(name);ob=bpy.data.objects.new(name+'_lod'+str(level),mesh);lib.objects.link(ob)
    lo=[min(p[j] for p in V) for j in range(3)];hi=[max(p[j] for p in V) for j in range(3)]
    mx,my=[(a+b)/2 for a,b in zip(lo,hi)][:2];mesh.from_pydata([(mx-x,y-my,z-lo[2]) for x,y,z in V],[],F);mesh.materials.append(mat);mesh.update()
    uv=mesh.uv_layers.new(name='UVMap')
    for face,key in zip(mesh.polygons,C):
        i=keys.index(key);ax=max(range(3),key=lambda j:abs(face.normal[j]));axes=[j for j in range(3) if j!=ax];pts=[mesh.vertices[k].co for k in face.vertices]
        for j,k in enumerate(axes):
            a=min(p[k] for p in pts);b=max(p[k] for p in pts)
            box=rect(i);pad=.057
            for p,l in zip(pts,face.loop_indices):uv.data[l].uv[j]=(box[j]+box[j+2]*(pad+(1-2*pad)*(p[k]-a)/max(b-a,1e-6)))/8
    assets[mesh.name]=ob;V.clear();F.clear();C.clear();neon_step(name)
def run(file):exec(compile((here/file).read_text(encoding='utf8'),str(here/file),'exec'),globals())
with contextlib.redirect_stdout(io.StringIO()):
    run('facades.py');run('street.py');run('quarter.py')
# All GLB transforms identity. Only the editable copy gets a display grid.
bpy.context.view_layer.update();bpy.ops.object.select_all(action='SELECT')
with contextlib.redirect_stdout(io.StringIO()):
    bpy.ops.export_scene.gltf(filepath=str(public/'relay.glb'),use_selection=True,export_yup=True,export_animations=False,export_cameras=False,export_lights=False)
import struct,json
raw=(public/'relay.glb').read_bytes();g=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
assert len(g['materials'])==1 and len(g['images'])==4 and all(len(m['primitives'])==1 for m in g['meshes'])
print(g['materials'],[n['name'] for n in g['nodes'] if '_lod' not in n['name']])
for i,(name,o) in enumerate(assets.items()):
    print(name,*(round(x,3) for x in o.dimensions),len(o.data.loop_triangles))
    o.location=(170-12*(i%7),-12*(i//7),0)
print('Meshes, triangles, bytes:',len(assets),sum(len(o.data.loop_triangles) for o in assets.values()),(public/'relay.glb').stat().st_size)
lib.hide_render=True
run('preview.py')
