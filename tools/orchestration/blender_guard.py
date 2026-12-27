"""Runs one Astra-written script inside Blender with a runtime guard.

While a script runs, Python-level process launches, network connections and file writes outside
the project's asset folders are refused. This limits mistakes; it is not a full OS sandbox.
"""
import builtins, contextlib, io, json, os, runpy, sys, tempfile, time, traceback
import bpy

ROOT = os.path.realpath(os.path.join(os.path.dirname(__file__), "..", ".."))
WRITABLE = [os.path.realpath(p) for p in (
    os.path.join(ROOT, "blender"), os.path.join(ROOT, "app", "public"),
    tempfile.gettempdir(), bpy.app.tempdir or tempfile.gettempdir())]
active = False


def _inside(path, roots):
    p = os.path.normcase(os.path.realpath(path))
    return any(p == os.path.normcase(r) or p.startswith(os.path.normcase(r) + os.sep) for r in roots)


def _hook(event, args):
    if not active:
        return
    if event in ("subprocess.Popen", "os.system", "os.startfile", "os.exec", "os.posix_spawn", "os.spawn",
                 "socket.connect", "socket.getaddrinfo", "winreg.SetValue", "winreg.CreateKey"):
        raise PermissionError(f"blocked by project guard: {event}")
    if event == "open" and isinstance(args[0], (str, bytes)):
        path, mode, flags = os.fsdecode(args[0]), args[1], args[2] or 0
        if ".neon-dino" in path.lower():
            raise PermissionError("blocked by project guard: secret store")
        writing = any(c in mode for c in "wax+") if isinstance(mode, str) else bool(flags & (os.O_WRONLY | os.O_RDWR | os.O_CREAT))
        if writing and path.lower() not in ("nul", os.devnull) and not path.endswith(".pyc") and not _inside(path, WRITABLE):
            raise PermissionError(f"blocked by project guard: write to {path}")
    if event in ("os.remove", "os.rmdir", "shutil.rmtree", "os.rename", "shutil.move"):
        if not all(_inside(os.fsdecode(a), WRITABLE) for a in args[:2] if isinstance(a, (str, bytes))):
            raise PermissionError(f"blocked by project guard: {event}")


sys.addaudithook(_hook)


def frame_view():
    """Keep the recorded viewport close to what is being modelled (view only; the scene is untouched)."""
    from mathutils import Vector
    pts = [o.matrix_world @ Vector(c) for o in bpy.context.scene.objects
           if o.type == "MESH" and o.visible_get() and 0 < max(o.dimensions) < 60 and min(o.dimensions) > 0.0005
           and not (max(o.dimensions) > 4 and min(o.dimensions) < 0.2) for c in o.bound_box]
    if not pts:
        return
    lo, hi = (Vector(f(p[i] for p in pts) for i in range(3)) for f in (min, max))
    for area in bpy.context.window_manager.windows[0].screen.areas:
        if area.type == "VIEW_3D":
            r3d = area.spaces.active.region_3d
            r3d.view_location = (lo + hi) / 2
            r3d.view_distance = max((hi - lo).length * 1.35, 0.3)


def _step(label=""):
    """Available to scripts as neon_step('what was just built'): redraws the live viewport."""
    print(f"[step] {label}", flush=True)
    if not bpy.app.background:
        frame_view()
        bpy.ops.wm.redraw_timer(type="DRAW_WIN_SWAP", iterations=1)


builtins.neon_step = _step


def load_scene(blend):
    if blend:
        bpy.ops.wm.open_mainfile(filepath=blend)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)


def _context():
    """Full window context, which timers lack in live Blender."""
    if bpy.app.background:
        return contextlib.nullcontext()
    win = bpy.context.window_manager.windows[0]
    area = next(a for a in win.screen.areas if a.type == "VIEW_3D")
    region = next(r for r in area.regions if r.type == "WINDOW")
    return bpy.context.temp_override(window=win, area=area, region=region)


def run(script, args):
    global active
    out, start, ok, old = io.StringIO(), time.time(), True, sys.argv
    sys.argv = [script, *args]
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        active = True
        try:
            with _context():
                runpy.run_path(script, run_name="__main__")
        except SystemExit as e:
            ok = not e.code
        except BaseException:
            ok = False
            traceback.print_exc()
        finally:
            active = False
            sys.argv = old
    return {"ok": ok, "seconds": round(time.time() - start, 2), "output": out.getvalue()[-20000:]}


if "--neon-job" in sys.argv:
    i = sys.argv.index("--neon-job")
    script, result, blend, *rest = sys.argv[i + 1:]
    load_scene(blend if blend != "-" else "")
    res = run(script, rest)
    with open(result, "w", encoding="utf8") as f:
        json.dump(res, f)
