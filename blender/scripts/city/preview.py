# Instance the published geometry only. Street camera looks toward +Y.
street=bpy.data.collections.new('02 • Lantern bend');sc.collection.children.link(street)
lib.hide_viewport=True
def place(key,x,y,z,a=0):
    ob=bpy.data.objects.new('demo_'+key,assets[key].data);street.objects.link(ob);ob.location=(x,y,z);ob.rotation_euler.z=math.radians(a);return ob
def glow(x,y,z,c,p,r=1):
    b=bpy.data.lights.new('Pool','POINT');b.energy=p;b.color=c;b.shadow_soft_size=r;o=bpy.data.objects.new('Pool',b);street.objects.link(o);o.location=(x,y,z)
blue=(.07,.49,1);pink=(1,.055,.23);amber=(1,.31,.094);green=(.11,1,.37)
for i in range(-2,5):place('lane_road',0,i*6,-.16)
for s in both:
    for j in range(-4,8):
        place('sidewalk',s*3.25,4*j+1,-.097,180 if s==1 else 0);place('kerb',s*2.58,4*j+1,-.102)
    place('drain',2.116*s,4*s,-.046)
for s,sequence in [(-1,['orbit','nova','volt','orbit','nova','volt']), (1,['volt','orbit','nova','volt','orbit','nova'])]:
    y=-16 if s<0 else -14
    for j,key in enumerate(sequence):
        w=round(assets[key].dimensions.x);yc=y+w/2;a=-90*s*-1;floors=[3,4,5,3,5,4][j-(s+1)//2]
        place(key,s*7,yc,0,a)
        up={'volt':'flute','orbit':'halo','nova':'gallery'}[key]
        for i in range(1,floors):place('loft' if w==8 and (i+j)%3==0 else up,s*7,yc,i*4,a)
        place('aerial' if j%2 else 'cistern',s*7.41,yc+.99,floors*4)
        place('heat_pump',s*5.49,yc-1.04,floors*4,a);place('roof_rail',s*4.27,yc,floors*4,a)
        if j in (2,3):glow(s*5,yc,4*floors+2,blue if s<0 else pink,570,2)
        place('riser',s*3.786,y+.65,4,a);place('ac_twin',s*3.66,y+1.59,4.37,a)
        if w==4:place('awning',s*3.29,yc,2.54,a);place('tea_blade',s*3.17,yc+.92,5.57,180 if s>0 else 0);glow(s*2.92,yc,5.72,green,187,.86)
        if key=='nova':
            for i in (-2,-1,1,2):
                bulb=place('lantern',s*3.813,yc+(1.16+.49*abs(i))*(1 if i>0 else -1),2.33);bulb.scale=(.65,.65,.665)
            for j in both:glow(s*3.53,yc+1.74*j,2.315,amber,59,.49)
        if key=='orbit':place('bowl_sign',s*3.55,yc+2.5,4.7,a*.53)
        glow(s*2.91,yc,2.81,{'orbit':blue,'volt':pink,'nova':(.42,.82,1)}[key],164,.79)
        y+=w
place('sky_lift',2.54,3.96,.106,153);place('parasol',-3.38,1.44,.103);place('broth_cart',-2.83,1.11,.103,-119)
place('crossing',0,6.5,.014);place('arrows',-1.65,-4,.016);place('arrows',1.65,-4,.016)
place('pennants',0,5.62,4.27,-6);place('pennants',0,15,5,5)
place('vending',3.35,-2.19,.1,112);place('bin',-3.2,-2.9,.1);place('cargo_crate',-2.94,-2.26,.1);place('battery_crate',3.12,6.79,.1)
for y in (-5,1,8,16):
    place('cable_span',0,y,5.2 if y==8 else 7.6+y%2)
    if y!=1:place('lamp',2.99,y+.3,.099,90);glow(1.87,y+.3,3.58,blue,155,.72)
for y in (3.5,8,18):place('planter',-2.95,y,.103)
place('relay_tree',-1.19,12,0);place('tram_deck',0,10,9);place('shelter_board',0,10,9.8,180)
glow(-2,1.2,1.71,amber,183);glow(2.27,3.49,2.15,green,310);glow(.01,11,6,green,625)
for j in range(5):place('energy_cube',0,-3+1.6*j,.58,32)
place('workshop',0,22,0,180);place('shutter',0,22,0,180)
for i in range(5):place('loft' if i%2 else 'halo',0,24.4,4+i*4,180)
for i in range(-5,6):
    for j in (-1,1):
        ob=place('spire',7*i,34*j,0);ob.scale.z=rng.uniform(.9,2.4)
        if abs(i)<4:ob=place('spire',j*18,7*i,0,90);ob.scale.z=rng.uniform(.9,2)
neon_step('Sample stretch')
sun=bpy.data.lights.new('Moon','SUN');sun.color=(.32,.46,1);sun.energy=1.35;sun.angle=.4
moon=bpy.data.objects.new('Moon',sun);street.objects.link(moon);moon.rotation_euler=(.41,.16,.24)
sc.render.engine='CYCLES';sc.cycles.samples=3;sc.cycles.max_bounces=2;sc.cycles.use_denoising=True;sc.render.resolution_percentage=100;sc.render.resolution_x=960;sc.render.resolution_y=600
world=bpy.data.worlds.new('Twilight');sc.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.093,.089,.29,1)
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
cam=bpy.data.objects.new('Street level',bpy.data.cameras.new('Wide'));street.objects.link(cam);sc.camera=cam
ng=bpy.data.node_groups.new('Halation','CompositorNodeTree');sc.compositing_node_group=ng
ng.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor');src=ng.nodes.new('CompositorNodeRLayers');gl=ng.nodes.new('CompositorNodeGlare');
try:
    gl.inputs['Type'].default_value='Fog Glow';gl.inputs['Threshold'].default_value=1.3;gl.inputs['Strength'].default_value=.54
except Exception as e:print(e,[i.name for i in gl.inputs]);gl.mute=True
out=ng.nodes.new('NodeGroupOutput');ng.links.new(src.outputs[0],gl.inputs[0]);ng.links.new(gl.outputs[0],out.inputs[0]);src.location.x=-320;out.location.x=310
bpy.context.preferences.filepaths.save_version=0
for view,loc,aim,lens in [('eye',(0,-7.5,1.5),(.1,3.5,3.18),17),('above',(-.95,-11.9,18),(0,5.6,5),18),('shop',(.33,-6.72,1.50),(-4,-4.99,1.92),20)]:
    cam.location=loc;cam.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens
    sc.render.filepath=str(previews/(view+'.png'))
    if view=='eye':bpy.ops.wm.save_as_mainfile(filepath=str(project/'relay.blend'))
    bpy.ops.render.render(write_still=True);neon_step(view)
