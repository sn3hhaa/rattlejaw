import os,sys,bpy
here=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,here)
root=os.path.dirname(here)
for module in ['parts','skull','studio','body','limbs','publish','glow']:sys.modules.pop(module,None)
import parts,skull,studio,body,limbs
parts.init(neon_step)
import contextlib,io
# Keep the per-part redraw log out of the build report.
with contextlib.redirect_stdout(io.StringIO()):
    body.build();limbs.build();skull.build()
views=['front','left','right','back','three_quarter']
dg=bpy.context.evaluated_depsgraph_get()
counts=[(o.name,len(o.evaluated_get(dg).data.loop_triangles)) for o in parts.objects]
print(sum(n for k,n in counts),sorted(counts,key=lambda x:-x[1])[:10])
import publish
publish.save(root)
publish.export(root)
studio.render(root+'/exports/previews',views,760)
