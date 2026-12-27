"""Run on projects/dino.blend. Export just the flight kit and its full-body actions."""
import bpy, os, math, io, contextlib
from math import radians as rad, sin, pi
from mathutils import Vector
sc=bpy.context.scene
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rig=sc.objects['keeper']; rig.animation_data_clear()
for a in list(bpy.data.actions):bpy.data.actions.remove(a)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT'); bones=rig.data.edit_bones
for k in ('chest','pelvis','arm_r'):print(k,bones[k].head[:])
for s in (-1,1):
    for i in range(2):
        n=('foil' if not i else 'tip')+str(s+2)
        b=bones.new(n);b.head=(s*(.2+i*.87),-.15-i*.11,.694+i*.062);b.tail=b.head+Vector((0,.1,0));b.parent=bones['pelvis' if not i else 'foil'+str(s+2)]
bpy.ops.object.mode_set(mode='OBJECT');sc.frame_set(1);neon_step('Shoulder couplings')
mat=bpy.data.materials.new('Pearl & graphite');mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Metallic'].default_value=.36;bs.inputs['Roughness'].default_value=.29
led=bpy.data.materials.new('Pulse capacitor');led.use_nodes=True
bs=led.node_tree.nodes.get('Principled BSDF');bs.inputs['Emission Strength'].default_value=1
points=[];polys=[];groups={};tints=[];slots=[]
carbon=(.029,.036,.091);white=(.91,.86,.79);blue=(.07,.21,.48);cyan=(.012,.96,1);pink=(1,.025,.27);gold=(1,.48,.022)
def panel(coords,z,h,col,hot=False):
    offset=len(points);n=len(coords)
    for layer in [-1,1]:
        for x,y in coords:
            groups.setdefault(joint,[]).append(len(points));points.append((s*x,y,z+.071*(x-.2)+h*.5*layer));tints.append(col)
    for face in [list(reversed(range(n))),list(range(n,2*n))]+[[j,(j+1)%n,(j+1)%n+n,j+n] for j in range(n)]:
        polys.append([offset+i for i in (face if s>0 else face[::-1])]);slots.append(int(hot))
def tile(x,y,z,w,d,h,c,hot=False):panel([(x-w,y-d),(x+w,y-d),(x+w,y+d),(x-w,y+d)],z,h,c,hot)
for s in [-1,1]:
    joint='foil'+str(s+2)
    panel([(.16,-.26),(.86,-.54),(1.07,-.49),(1.07,-.13),(.4,.04),(.16,-.04)],.694,.104,carbon)
    panel([(.25,-.08),(.84,-.28),(1,-.26),(1,-.13),(.41,.022),(.25,-.016)],.747,.043,white)
    panel([(.27,-.18),(.99,-.422),(.99,-.364),(.27,-.128)],.751,.024,cyan,True)
    for j in range(3):
        x=.35+j*.222;y=-.28-j*.092
        panel([(x-.092,y),(x-.012,y-.24),(x+.11,y-.31),(x+.096,y-.069)],.69,.065,white)
        tile(x+.019,y-.156,.731,.054,.055,.05,[gold,pink,cyan][j],True)
    tile(.28,-.139,.705,.084,.105,.104,blue);tile(.28,-.139,.783,.048,.064,.053,gold,True)
    tile(1.04,-.264,.71,.069,.128,.11,blue);tile(1.04,-.264,.78,.05,.062,.04,pink,True)
    joint='tip'+str(s+2)
    panel([(1.095,-.48),(1.88,-.82),(2.22,-.69),(1.88,-.45),(1.095,-.14)],.691,.08,carbon)
    panel([(1.103,-.291),(1.87,-.57),(2.209,-.68),(1.85,-.45),(1.103,-.145)],.742,.043,white)
    panel([(1.13,-.39),(2.16,-.727),(2.21,-.686),(1.13,-.31)],.743,.028,cyan,True)
    for j in range(4):
        x=1.11+j*.21;y=-.399-j*.072
        panel([(x,y),(x+.028,y-.272),(x+.22,y-.422+j*.037),(x+.194,y-.074)],.699,.062,white)
        panel([(x+.019,y-.041),(x+.052,y-.225),(x+.176,y-.304+j*.024),(x+.164,y-.092)],.738,.026,[pink,blue,cyan,cyan][j],True)
    tile(2.14,-.692,.745,.048,.045,.045,pink,True)
    mesh=bpy.data.meshes.new('Kestrel');mesh.from_pydata(points,[],polys);mesh.materials.append(mat);mesh.materials.append(led)
    obj=bpy.data.objects.new('prism_sails',mesh);sc.collection.objects.link(obj)
    for p,i in zip(mesh.polygons,slots):p.material_index=i
    color=mesh.color_attributes.new(name='enamel',type='BYTE_COLOR',domain='POINT');mesh.color_attributes.active_color=color
    for k,c in enumerate(tints):color.data[k].color=(*c,1)
    for k,idx in groups.items():obj.vertex_groups.new(name=k).add(idx,1,'REPLACE')
    bevel=obj.modifiers.new('Ceramic edge','BEVEL');bevel.width=.011;bevel.segments=2
    obj.parent=rig;obj.modifiers.new('flight','ARMATURE').object=rig;neon_step('Port blade fan' if s<0 else 'Starboard blade fan')
    if s<0:bpy.data.objects.remove(obj,do_unlink=True)
P=rig.pose.bones;rig.animation_data_create()
def rot(k,x=0,y=0,z=0):P[k].rotation_euler=tuple(map(rad,(x,y,z)))
for name,n,bank in [('deploy',14,0),('soar',52,0),('roll_left',32,-1),('roll_right',32,1),('touchdown',12,0)]:
    a=bpy.data.actions.new(name);a.use_fake_user=True;rig.animation_data.action=a
    for i in range(n+1):
        t=i/n;wave=sin(2*pi*t);v=t if name=='deploy' else (1-t if name=='touchdown' else 1);f=v*v*(3-2*v)
        dip=-.09*(1-f) if name=='touchdown' else 0
        P['pelvis'].location.z=dip;rot('pelvis',0,20*bank);rot('chest',-12-21*f+wave*2);rot('skull',9+20*f,-10*bank,bank*-11);rot('jaw',-4-2*wave)
        for j in range(5):rot('tail_'+str(j+1),(-17*f if j==0 else 1)+2*sin(t*2*pi-j*.48),0,bank*4+2*sin(t*2*pi-j*.6))
        for s,k in [(-1,'l'),(1,'r')]:
            rot('arm_'+k,20+35*f,-s*(18+31*f));rot('forearm_'+k,14);rot('hand_'+k,-15)
            rot('thigh_'+k,18-51*f+s*8);rot('shin_'+k,-36-23*f);rot('foot_'+k,18+23*f)
            wing=P['foil'+str(s+2)];wing.scale=(.018+.982*f,)*3
            rot(wing.name,5,-s*(5+3*wave+31*(1-f)),s*(-63*(1-f)+wave*2));rot('tip'+str(s+2),0,-s*(14+wave*4+83*(1-f)),s*(-44*(1-f)))
        for b in P:
            if b.name.startswith(('socket','dino')):continue
            b.keyframe_insert('rotation_euler',frame=i+1,group=b.name)
            if b.name=='pelvis':b.keyframe_insert('location',frame=i+1,group=b.name)
            if b.name.startswith('foil'):b.keyframe_insert('scale',frame=i+1,group=b.name)
    sc.frame_set(n//2);neon_step(name)
rig.animation_data.action=bpy.data.actions['soar'];sc.frame_set(1);sc.frame_end=53
bpy.context.preferences.filepaths.save_version=0
obj.select_set(True);rig.select_set(True)
bpy.ops.wm.save_as_mainfile(filepath=root+'/projects/glide.blend')
with contextlib.redirect_stdout(io.StringIO()):bpy.ops.export_scene.gltf(filepath=os.path.abspath(root+'/../app/public/assets/hero/glide.glb'),use_selection=True,export_format='GLB',export_vertex_color='ACTIVE',export_apply=True,export_animations=True,export_animation_mode='ACTIONS',export_frame_range=False)
neon_step('Kestrel flight module')