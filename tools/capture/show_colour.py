"""View only: show materials in the recorded viewport, now and after every later neon_step. Changes no asset."""
import builtins
import bpy

original = getattr(builtins, "_neon_step_plain", builtins.neon_step)
builtins._neon_step_plain = original


def step(label=""):
    for area in bpy.context.window_manager.windows[0].screen.areas:
        if area.type == "VIEW_3D":
            shading = area.spaces.active.shading
            if shading.type == "SOLID":
                shading.type = "MATERIAL"
    original(label)


builtins.neon_step = step
step("showing the saved model")
