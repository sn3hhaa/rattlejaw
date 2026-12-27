"""Six light-guide colours share one packed HDR-scaled emissive map on UV1."""
from parts import *

def finish():
    palette=['cyan','blue','pink','purple','gold','amber']
    hues=[(.002,.84,1),(.004,.15,1),(1,.006,.38),(.49,.015,1),(1,.48,.004),(1,.26,.002)]
    image=bpy.data.images.new('prism_core',width=384,height=64,alpha=False)
    pixels=[]
    for j in range(64):
        for c in hues:
            for i in range(64):
                x,y=(i-31.5)/25,(j-31.5)/25
                r=(x**6+y**6)**(1/6)
                k=.065+.76*max(0,min(1,(.97-r)*2))**1.6+.12*math.exp(-((r-.91)/.045)**2)
                pixels.extend([1.055*(a*k+.09*k**3)**(1/2.4)-.055 for a in c]+[1])
    image.pixels.foreach_set(pixels);image.pack()
    material('prisms','ffffff',.135,.24)
    m=M['prisms'];tree=m.node_tree;shader=tree.nodes.get('Principled BSDF').inputs
    shader['Emission Strength'].default_value=2.35;shader['Coat Weight'].default_value=.46;shader['Coat Roughness'].default_value=.12
    uv=tree.nodes.new('ShaderNodeUVMap');uv.uv_map='glow';uv.location=(-750,0)
    tex=tree.nodes.new('ShaderNodeTexImage');tex.image=image;tex.location=(-530,0)
    tree.links.new(uv.outputs[0],tex.inputs[0]);tree.links.new(tex.outputs[0],shader['Emission Color'])
    for i,key in enumerate(palette):
        old=M[key];new=m.copy();new.name='mat_lit_'+key;new.diffuse_color=old.diffuse_color
        new.node_tree.nodes.get('Principled BSDF').inputs[0].default_value=old.diffuse_color
        M[key]=new
        for o in objects:
            if o.data.materials[0]!=old or any(a in o.name for a in ('contact','pixel','rod','screen')):continue
            o.data.materials[0]=new;d=o.data;layer=d.uv_layers.new(name='glow',do_init=False)
            d.uv_layers.active_index=0;d.uv_layers[0].active_render=True
            for face in d.polygons:
                corners=[(-1,-1),(1,-1),(1,1),(-1,1)] if len(face.vertices)==4 and face.area>.00018 else [(1,0)]*len(face.vertices)
                for idx,(x,y) in zip(face.loop_indices,corners):layer.data[idx].uv=((i+.5+.39*x)/6,.5+.39*y)
            step('illuminate '+o.name)
