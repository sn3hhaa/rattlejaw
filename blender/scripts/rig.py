"""Run on dino.blend from dino.py (or dino_panels.blend for revisions)."""
import os,sys,bpy,io,contextlib
from math import *
from mathutils import Vector
here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,here);root=os.path.dirname(here)
for key in ('parts','publish','studio'):sys.modules.pop(key,None)
import parts,publish,studio
sc=bpy.context.scene;sc.render.fps=30
bpy.context.preferences.filepaths.save_version=0
if not bpy.data.filepath.endswith('dino_panels.blend'):bpy.ops.wm.save_as_mainfile(filepath=root+'/projects/dino_panels.blend',copy=True)
for m in bpy.data.materials:
    if m.name.startswith('mat_'):parts.M[m.name[4:].removeprefix('lit_')]=m
M=parts.M
for key in 'cyan blue pink purple gold amber'.split():M[key]=bpy.data.materials['mat_lit_'+key]
M['prisms']=m=M['cyan'].copy();m.name='mat_prisms';m.node_tree.nodes.get('Principled BSDF').inputs[0].default_value=(1,1,1,1)
piv={o:o.name.removeprefix('pivot_') for o in sc.objects if o.type=='EMPTY'}
arm=bpy.data.armatures.new('actuators');rig=bpy.data.objects.new('keeper',arm);sc.collection.objects.link(rig);rig.show_in_front=True;arm.display_type='STICK'
publish.select([rig]);bpy.ops.object.mode_set(mode='EDIT')
def joint(n,p):
    b=arm.edit_bones.new(n);b.head=p;b.tail=b.head+Vector((0,.062,0));return b
bones={o:joint(n,o['world']) for o,n in piv.items()}
for o,b in bones.items():
    if o.parent:b.parent=bones[o.parent]
for n,x,y,z,parent in [('crown',0,0,1.5,'skull'),('back',0,-.25,.62,'chest'),('wrist',.35,.08,.38,'hand_r')]:joint('socket_'+n,(x,y,z)).parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
for o in list(sc.objects):
    if o.type!='MESH':continue
    key=piv[o.parent];loc=o.matrix_world.copy();o.parent=rig;o.matrix_world=loc
    o.vertex_groups.new(name=key).add(range(len(o.data.vertices)),1,'REPLACE');o.modifiers.new('actuators','ARMATURE').object=rig;parts.objects.append(o)
for o in piv:bpy.data.objects.remove(o,do_unlink=True)
neon_step('rigid bindings')
P=rig.pose.bones
for b in P:b.rotation_mode='XYZ'
def rot(k,x=0,y=0,z=0):P[k].rotation_euler=tuple(map(radians,(x,y,z)))
# Sagittal two-link solve, rest offsets from physical bearings. Pin sole through stance.
def leg(k,fwd,lift,pitch,dip):
    a=hypot(73,19)*parts.U;b=hypot(67,25)*parts.U
    x=fwd-6*parts.U;h=140*parts.U+dip-lift
    d=max(.065,min(a+b,hypot(x,h)));r=atan2(x,h)
    t=r+acos(min(1,(a*a+d*d-b*b)/(2*a*d)))-atan2(19,73)
    s=r-acos(min(1,(b*b+d*d-a*a)/(2*b*d)))+atan2(25,67)
    rot('thigh_'+k,degrees(t));rot('shin_'+k,degrees(s-t));rot('foot_'+k,pitch-degrees(s))
    # Small telescoping ankle correction in shin-local space.
    extra=max(0,hypot(x,h)-d)
    P['foot_'+k].location=(0,sin(r-s)*extra,-cos(r-s)*extra)

def pose(name,u):
    t=tau*u;wave=sin(t);pulse=sin(pi*u)**2;beat=cos(2*t);air=name in ('jump','double_jump','fall');low=name in ('slide','crouch')
    gait={'walk':1,'turn':1,'run':2,'sprint':3}.get(name,0)
    dip=-.013+.01*wave;lean=-3+1.8*sin(t-.55);nod=2.5*sin(t-.9);bank=1.8*wave;twist=4*sin(t+.7);bite=1.3+sin(t-1);swing=5*wave;reach=0;fan=0;tail=-3;wag=6
    if gait:
        dip=-.042-(.016+.008*gait)*beat;lean=-gait*7-3*sin(2*t);nod=-gait*2-3*sin(2*t-.65);twist=-(5+gait*3)*wave;bank=3*cos(t);bite=2*gait+1.8*sin(2*t-.8);swing=(11+12*gait)*sin(t-.3);tail=-gait*4;wag=4;fan=6
    elif air:
        boost=name=='double_jump';v=1-u if name!='fall' else 0
        lean=-7-18*v;nod=-6+23*v+boost*10*pulse;bank=8*v+boost*14*pulse;bite=5+6*v;dip=-.018;reach=14+30*v;fan=32+18*wave;tail=-16+27*v;wag=3
    elif low:
        dip=-.118+.006*wave;lean=-99;nod=-10+2*wave;reach=-7;fan=7;tail=-23;wag=3;bank=0;twist=0;bite=.6
    elif name=='land':
        hit=sin(pi*u**.55)**2;dip=-.01-.118*hit;lean=-3-23*hit;nod=-12*pulse;tail=-20*hit;fan=23*hit
    elif name=='look_around':twist=42*sin(t)*pulse**.4;bank=-9*wave;nod=9*pulse
    elif name=='celebrate':reach=90*pulse;fan=36*pulse;nod=17*pulse;bite+=12*pulse;bank=10*wave;wag=12;dip-=.06*sin(t)**4
    elif name=='damage':lean=19*pulse;nod=-16*pulse;fan=34*pulse;dip-=.07*pulse;bank=13*pulse
    elif name=='collect':nod=14*pulse;reach=36*pulse;bite+=10*pulse
    elif name=='interact':lean=-20*pulse;nod=-12*pulse;swing=37*pulse;reach=30*pulse
    elif name=='tail':wag=12
    P['pelvis'].location.z=dip
    rot('chest',lean,0,twist*.38);rot('skull',nod-lean,bank,twist*.62);rot('jaw',-bite)
    for j in range(5):rot('tail_'+str(j+1),(tail if j==0 else 1)+2.2*sin(t-j*.64-1),0,wag*sin(t-j*.58-.75))
    for k,sign in [('l',-1),('r',1)]:
        rot('arm_'+k,reach+sign*swing,-sign*fan);rot('forearm_'+k,4+gait*7+4*sin(t-.45)*sign);rot('hand_'+k,6*sin(t-.85)*sign)
        x=lift=pitch=0
        if gait:
            q=(u+(0 if sign==1 else .5)+.5)%1-.5
            x=-[0,.192,.234,.263][gait]*sin(tau*q)
            if name=='turn':x*=.36
            a=max(0,(abs(q)-[0,.145,.104,.084][gait])/(.5-[0,.145,.104,.084][gait]))
            lift=(.032+.026*gait)*sin(pi*a)**1.4+.036*min(1,a*3)
            pitch=(-10*gait if q>0 else 5*gait)*sin(pi*a)
        elif air:x=sign*(.07+.09*v);lift=.046+(.076 if sign>0 else .025)*v;pitch=-12+sign*14
        elif name=='crouch':
            x=.062-sign*.103*wave;lift=.046*max(0,-sign*cos(t))
        elif low:x=.144+sign*.044
        leg(k,x,lift,pitch,dip)

clips=dict(idle=84,walk=20,run=12,sprint=10,jump=12,double_jump=11,fall=24,land=8,slide=20,crouch=44,turn=14,tail=54,look_around=84,collect=15,damage=14,celebrate=34,interact=21)
rig.animation_data_create()
for name,n in clips.items():
    action=bpy.data.actions.new(name);action.use_fake_user=True;rig.animation_data.action=action
    for i in range(n+1):
        pose(name,i/n)
        for b in P:
            if b.name.startswith(('socket','dino')):continue
            b.keyframe_insert('rotation_euler',frame=i+1,group=b.name)
            if b.name.startswith(('pelvis','foot')):b.keyframe_insert('location',frame=i+1,group=b.name)
    sc.frame_set(1+n//4);neon_step(name)
rig.animation_data.action=bpy.data.actions['idle'];sc.frame_set(1);sc.frame_end=84
bpy.ops.wm.save_as_mainfile(filepath=root+'/projects/dino.blend')
with contextlib.redirect_stdout(io.StringIO()):publish.export(root,rig)
neon_step('rigged glb')
# pose proof sheet
folder=root+'/exports/previews';studio.render(folder,[],256);cam=sc.camera;cam.data.ortho_scale=1.98
for o in sc.objects:
    if o.type=='LIGHT':
        o.location=[(-2,2,3),(2,-1,1),(.5,-2,3)][list(x for x in sc.objects if x.type=='LIGHT').index(o)];o.rotation_euler=(Vector((0,0,.7))-o.location).to_track_quat('-Z','Y').to_euler()
images=[]
for name,i,angle in [('idle',15,2),('run',1,5),('sprint',3,4),('jump',2,-3),('slide',6,5),('land',3,4)]:
    rig.animation_data.action=bpy.data.actions[name];sc.frame_set(i);neon_step(name+' proof');cam.location=(angle,2,1.08);cam.rotation_euler=(Vector((0,0,.78))-cam.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath=folder+'/pose.png';bpy.ops.render.render(write_still=True);images.append(list(bpy.data.images.load(sc.render.filepath).pixels))
sheet=bpy.data.images.new('proof',768,512);sheet.pixels.foreach_set([v for row in [3,0] for i in range(256) for p in images[row:row+3] for v in p[i*1024:(i+1)*1024]]);sheet.filepath_raw=folder+'/rig.png';sheet.save()
