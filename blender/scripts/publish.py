"""Freeze evaluated panels with joint-local origins, atlas UV0 and export a separate batched snapshot."""
import bpy,os
from parts import objects,piv,M,material

def select(items):
    bpy.ops.object.select_all(action='DESELECT')
    for o in items:o.select_set(True)
    bpy.context.view_layer.objects.active=items[0]

def save(root):
    select(objects);bpy.ops.object.convert(target='MESH')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0012,area_weight=.1,scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    tris=sum(len(o.data.loop_triangles) for o in objects)
    print('Evaluated triangles',tris,'parts',len(objects),'joints',len(piv)-1)
    select([piv['dino']]);os.makedirs(root+'/projects',exist_ok=True)
    import glow,contextlib,io
    with contextlib.redirect_stdout(io.StringIO()):glow.finish()
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=root+'/projects/dino.blend')

def export(root,rig=None):
    groups={}
    for k,keys,rough,metal in [('ceramic','shell ivory tooth trim',.32,.08),('mechanics','carbon gunmetal silver brass glass',.31,.54),('cavities','socket throat',.72,0),('prisms','cyan blue pink purple gold amber',.2,.22)]:
        if k!='prisms':material(k,'ffffff',rough,metal)
        for key in keys.split():groups[M[key]]=M[k]
    groups[M['led']]=M['led']
    for o in objects:
        for m in o.data.materials:
            if m not in groups:groups[m]=M['mechanics']
    copies=[]
    for o in objects:
        c=o.copy();c.data=o.data.copy();bpy.context.collection.objects.link(c);copies.append(c)
    select(copies);bpy.ops.object.join();o=bpy.context.object
    world=o.matrix_world.copy();o.parent=None;o.data.transform(world);o.matrix_world.identity();o.location=(0,0,0);o.name='dino_lod0'
    data=o.data;slots=list(dict.fromkeys(groups.values()));source=list(data.materials)
    colors=data.color_attributes.new(name='enamel',type='BYTE_COLOR',domain='CORNER')
    indices=[]
    for face in data.polygons:
        m=source[face.material_index];indices.append(slots.index(groups[m]))
        tint=m.diffuse_color if m!=M['led'] else (1,1,1,1)
        for idx in face.loop_indices:colors.data[idx].color=tint
    data.materials.clear()
    for mat in slots:data.materials.append(mat)
    for p,i in zip(data.polygons,indices):p.material_index=i
    data.color_attributes.active_color=colors
    if rig:o.parent=rig
    select([o,rig] if rig else [o]);folder=os.path.abspath(root+'/../app/public/assets/hero');os.makedirs(folder,exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=folder+'/dino.glb',use_selection=True,export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_cameras=False,export_lights=False,export_animations=bool(rig),export_animation_mode='ACTIONS',export_force_sampling=True,export_frame_range=False)
    bpy.data.objects.remove(o,do_unlink=True)
