"""Keeps a visible Blender window open and runs queued Astra scripts in it, so real work is filmable."""
import ctypes, json, os, sys, time
import bpy
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "orchestration"))
import blender_guard

# Long renders must not make Windows swap in a "not responding" window: that freezes the recording.
ctypes.windll.user32.DisableProcessWindowsGhosting()

QUEUE = os.path.join(blender_guard.ROOT, "blender", os.environ.get("NEON_BRIDGE", ".bridge"))
os.makedirs(QUEUE, exist_ok=True)
bpy.context.preferences.use_preferences_save = False
bpy.context.preferences.view.show_splash = False


pending = None


def finish(job, res):
    tmp = os.path.join(QUEUE, job["id"] + ".tmp")
    with open(tmp, "w", encoding="utf8") as f:
        json.dump(res, f)
    os.replace(tmp, os.path.join(QUEUE, job["id"] + ".result.json"))


def tick():
    global pending
    with open(os.path.join(QUEUE, "alive"), "w") as f:
        f.write(f"{os.getpid()} {time.time()}")
    if pending:
        job, pending = pending, None
        finish(job, blender_guard.run(job["script"], job["args"]))
        return 0.3
    # Redraw while idle: window capture only receives frames when the window paints.
    for win in bpy.context.window_manager.windows:
        for area in win.screen.areas:
            area.tag_redraw()
    names = sorted(n for n in os.listdir(QUEUE) if n.endswith(".job.json"))
    if names:
        path = os.path.join(QUEUE, names[0])
        with open(path, encoding="utf8") as f:
            job = json.load(f)
        os.remove(path)
        # Load now, run on the next tick: Blender rebuilds its windows after a file load.
        try:
            blender_guard.load_scene(job["blend"])
            pending = job
        except Exception as e:
            finish(job, {"ok": False, "seconds": 0, "output": f"Could not open {job['blend']}: {e}"})
        return 0.1
    return 0.5


bpy.app.timers.register(tick, first_interval=0.5, persistent=True)
