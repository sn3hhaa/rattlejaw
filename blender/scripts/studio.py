import bpy,math,os
from mathutils import Vector
from parts import pos,U

def render(folder,views,size=560):
    os.makedirs(folder,exist_ok=True)
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=3;sc.view_settings.exposure=-.7;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3
    sc.render.resolution_percentage=100;sc.render.resolution_x=sc.render.resolution_y=size
    sc.view_settings.view_transform='Khronos PBR Neutral'
    world=bpy.data.worlds.new('softbox');sc.world=world;world.use_nodes=True
    bg=world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.46,.43,.41,1);bg.inputs[1].default_value=.64
    nodes=world.node_tree.nodes;link=world.node_tree.links
    sky=nodes.new('ShaderNodeMixRGB');sky.inputs[1].default_value=(.46,.43,.41,1);sky.inputs[2].default_value=(.002,.002,.002,1)
    link.new(nodes.new('ShaderNodeLightPath').outputs[0],sky.inputs[0]);link.new(sky.outputs[0],bg.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=80);floor=bpy.context.object
    mat=bpy.data.materials.new('studio');mat.use_nodes=True;b=mat.node_tree.nodes.get('Principled BSDF');b.inputs[0].default_value=(.004,.003,.003,1);b.inputs['Roughness'].default_value=.49;floor.data.materials.append(mat)
    bpy.ops.object.camera_add();cam=bpy.context.object;sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=925*U
    lights=[]
    for energy,width in [(220,2.6),(80,2.5),(215,2)]:
        bpy.ops.object.light_add(type='AREA');l=bpy.context.object;l.data.energy=energy;l.data.shape='DISK';l.data.size=width;lights.append(l)
    for name,angle in [('front',0),('back',180),('left',-84),('right',84),('three_quarter',-46)]:
        if name not in views:continue
        a=math.radians(angle);forward=Vector((math.sin(a),math.cos(a),0));side=Vector((math.cos(a),-math.sin(a),0));focus=pos((0,-54 if abs(angle)==84 else 0,606))
        cam.location=focus+forward*5+Vector((0,0,.24));cam.rotation_euler=(focus-cam.location).to_track_quat('-Z','Y').to_euler()
        for l,(x,y,z) in zip(lights,[(-1.6,2,3),(2,1,1),(.7,-2,2.7)]):
            l.location=focus+side*x+forward*y+Vector((0,0,z));l.rotation_euler=(focus-l.location).to_track_quat('-Z','Y').to_euler()
        sc.render.filepath=os.path.join(folder,name+'.png');bpy.ops.render.render(write_still=True)
