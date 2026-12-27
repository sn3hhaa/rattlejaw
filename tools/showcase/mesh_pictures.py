"""Pictures of the finished models: once in full colour, once as a wireframe over grey clay.

blender --background --factory-startup --python tools/showcase/mesh_pictures.py -- <out folder> [name ...]
"""
import bpy, math, os, sys
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ARGS = sys.argv[sys.argv.index('--') + 1:]
OUT, ONLY = os.path.abspath(ARGS[0]), ARGS[1:]
os.makedirs(OUT, exist_ok=True)
HERO, CITY = os.path.join(ROOT, 'app/public/assets/hero'), os.path.join(ROOT, 'app/public/assets/city')
BUILDINGS = ['nova', 'orbit', 'gallery', 'loft', 'halo']
LANDMARKS = ['relay_core', 'sky_lift', 'smelter', 'torii', 'workshop']
PROPS = ['broth_cart', 'vending', 'relay_tree', 'parasol', 'lantern', 'lamp', 'bowl_sign', 'energy_cube', 'planter', 'bistro']


def emission(name, colour, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    n.clear()
    e, o = n.new('ShaderNodeEmission'), n.new('ShaderNodeOutputMaterial')
    e.inputs[0].default_value, e.inputs[1].default_value = (*colour, 1), strength
    m.node_tree.links.new(e.outputs[0], o.inputs[0])
    return m


def clay():
    m = bpy.data.materials.new('clay')
    m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value = (.2, .2, .235, 1), .75
    return m


def bounds(objs):
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in objs:
        e = o.evaluated_get(dg)
        me = e.to_mesh()
        pts += [e.matrix_world @ v.co for v in me.vertices]
        e.to_mesh_clear()
    lo, hi = (Vector(f(p[i] for p in pts) for i in range(3)) for f in (min, max))
    return pts, lo, hi


def shoot(name, path, keep=None, yaw=35, pitch=12, pose=None, wire=.0022, size=(1600, 1200)):
    if ONLY and name not in ONLY:
        return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=path)
    # The importer adds a small helper mesh for bones; it is not part of the model.
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and (o.name.startswith('Icosphere') or (keep and o.name.removesuffix('_lod0') not in keep))]:
        bpy.data.objects.remove(o)
    objs = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in bpy.data.objects:
        if o.type == 'ARMATURE':
            o.hide_render = True
            for t in (o.animation_data.nla_tracks if o.animation_data else []):
                t.mute = True
            act = bpy.data.actions.get(pose) if pose else None
            if act:
                o.animation_data.action = act
                if act.slots:
                    o.animation_data.action_slot = act.slots[0]
    sc.frame_set(1)
    if keep:  # stand the pieces in a row, in the order given
        x = 0
        for o in sorted(objs, key=lambda o: keep.index(o.name.removesuffix('_lod0'))):
            o.rotation_mode = 'XYZ'
            bpy.context.view_layer.update()
            _, lo, hi = bounds([o])
            o.location += Vector((x - lo.x, -(lo.y + hi.y) / 2, -lo.z))
            x += hi.x - lo.x + max(.35, .12 * (hi.x - lo.x))
        bpy.context.view_layer.update()
    pts, lo, hi = bounds(objs)
    mid, r = (lo + hi) / 2, (hi - lo).length / 2
    world = bpy.data.worlds.new('w')
    sc.world, world.use_nodes = world, True
    world.node_tree.nodes['Background'].inputs[0].default_value = (.012, .009, .026, 1)
    for loc, power, colour in [((-1.6, -2.2, 2.2), 260, (1, .93, .86)), ((2.4, -1.2, 1), 120, (.45, .85, 1)), ((.6, 2.4, 1.8), 220, (1, .4, .85))]:
        d = bpy.data.lights.new('l', 'AREA')
        d.energy, d.color, d.size = power * r * r * .55, colour, r * 1.6
        l = bpy.data.objects.new('l', d)
        l.location = mid + Vector((-loc[0], -loc[1], loc[2])) * r
        l.rotation_euler = (mid - l.location).to_track_quat('-Z', 'Y').to_euler()
        sc.collection.objects.link(l)
    a, p = math.radians(yaw + 180), math.radians(pitch)  # the models face +Y here
    way = Vector((math.sin(a) * math.cos(p), -math.cos(a) * math.cos(p), math.sin(p)))
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
    sc.collection.objects.link(cam)
    sc.camera, cam.data.type, cam.data.sensor_fit = cam, 'ORTHO', 'HORIZONTAL'
    cam.location, cam.data.clip_end = mid + way * r * 6, r * 20
    cam.rotation_euler = (-way).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.view_layer.update()
    inv = cam.matrix_world.inverted()
    q = [inv @ v for v in pts]
    w, h = max(v.x for v in q) - min(v.x for v in q), max(v.y for v in q) - min(v.y for v in q)
    cam.location += cam.matrix_world.to_3x3() @ Vector(((max(v.x for v in q) + min(v.x for v in q)) / 2, (max(v.y for v in q) + min(v.y for v in q)) / 2, 0))
    cam.data.ortho_scale = max(w, h * size[0] / size[1]) * 1.1
    sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in sc.render.bl_rna.properties['engine'].enum_items else 'BLENDER_EEVEE_NEXT'
    sc.eevee.taa_render_samples = 48
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.threads_mode, sc.render.threads = 'FIXED', 4
    sc.view_settings.view_transform = 'Standard'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = os.path.join(OUT, name + '_colour.png')
    bpy.ops.render.render(write_still=True)
    grey, line = clay(), emission('line', (.12, .85, 1), 1)
    tris = 0
    for o in objs:
        o.data.calc_loop_triangles()
        tris += len(o.data.loop_triangles)
        o.data.materials.clear()
        o.data.materials.append(grey)
        o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons))
        c = o.copy()
        c.data = o.data.copy()
        c.data.materials.clear()
        c.data.materials.append(line)
        sc.collection.objects.link(c)
        m = c.modifiers.new('wire', 'WIREFRAME')
        m.thickness, m.use_even_offset, m.offset = cam.data.ortho_scale * wire, False, 0
    sc.render.filepath = os.path.join(OUT, name + '_mesh.png')
    bpy.ops.render.render(write_still=True)
    print('PICTURE', name, len(objs), 'objects', tris, 'triangles', flush=True)


DINO, GLIDE, KIT = os.path.join(HERO, 'dino.glb'), os.path.join(HERO, 'glide.glb'), os.path.join(CITY, 'relay.glb')
shoot('dino_front', DINO, yaw=0, pitch=4, pose='idle', wire=.0009, size=(1200, 1400))
shoot('dino_three_quarter', DINO, yaw=35, pitch=10, pose='idle', wire=.0009, size=(1200, 1400))
shoot('dino_side', DINO, yaw=90, pitch=4, pose='idle', wire=.0009, size=(1400, 1400))
shoot('dino_sprint', DINO, yaw=60, pitch=8, pose='sprint', wire=.0009, size=(1400, 1200))
shoot('glide_wings', GLIDE, yaw=-30, pitch=30, pose='soar', wire=.0012)
shoot('city_buildings', KIT, BUILDINGS, yaw=22, pitch=14, wire=.0008, size=(2000, 760))
shoot('city_landmarks', KIT, LANDMARKS, yaw=22, pitch=14, wire=.0009, size=(2000, 760))
shoot('city_props', KIT, PROPS, yaw=22, pitch=14, wire=.0009, size=(2000, 760))
shoot('city_diner', KIT, ['orbit'], yaw=24, pitch=14, wire=.0011, size=(1400, 1200))
