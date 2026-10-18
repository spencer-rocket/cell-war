import bpy
import math
import os
from mathutils import Vector


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLEND_PATH = os.path.join(ROOT, "blender", "voidbreaker_fleet.blend")
GLB_PATH = os.path.join(ROOT, "dist", "assets", "ships", "voidbreaker_fleet.glb")
GRAYBOX_PATH = os.path.join(ROOT, "art", "voidbreaker-fleet-graybox.png")


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        pass


def material(name, base, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.diffuse_color = (*base, 1)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission:
        emission_input = bsdf.inputs.get("Emission Color") or bsdf.inputs.get("Emission")
        if emission_input:
            emission_input.default_value = (*emission, 1)
        strength_input = bsdf.inputs.get("Emission Strength")
        if strength_input:
            strength_input.default_value = emission_strength
    return mat


def apply_bevel(obj, width=0.08, segments=2):
    modifier = obj.modifiers.new(name="Edge Softening", type="BEVEL")
    modifier.width = width
    modifier.segments = segments


def add_box(name, size, location, parent, mat, rotation=(0, 0, 0), bevel=0.08):
    bpy.ops.mesh.primitive_cube_add(location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        apply_bevel(obj, min(bevel, min(size) * 0.2))
    obj.data.materials.append(mat)
    obj.parent = parent
    return obj


def add_cylinder(name, radius, depth, location, parent, mat, vertices=16, rotation=(math.pi / 2, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    obj.parent = parent
    return obj


def add_wedge(name, length, width, height, location, parent, mat, nose=0.10, rear=0.72, bevel=0.08):
    half_l = length / 2
    front_w = width * nose / 2
    rear_w = width * rear / 2
    front_h = height * 0.12
    rear_h = height / 2
    verts = [
        (-front_w, -half_l, -front_h), (front_w, -half_l, -front_h),
        (-front_w, -half_l, front_h), (front_w, -half_l, front_h),
        (-rear_w, half_l, -rear_h), (rear_w, half_l, -rear_h),
        (-rear_w, half_l, rear_h), (rear_w, half_l, rear_h),
    ]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    mesh = bpy.data.meshes.new(f"{name}_Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.data.materials.append(mat)
    obj.parent = parent
    if bevel:
        apply_bevel(obj, bevel)
    return obj


def add_fin(name, length, height, thickness, location, parent, mat, side=1):
    obj = add_box(name, (thickness, length, height), location, parent, mat, rotation=(0, 0, side * math.radians(11)), bevel=0.04)
    return obj


def empty_root(name, location):
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    root.empty_display_type = "PLAIN_AXES"
    root.location = location
    return root


def animate_root(root, bank=0.12, drift=0.6, frame_offset=0):
    start = Vector(root.location)
    keys = [(1, 0, 0), (30, drift, bank), (60, -drift * 0.55, -bank), (90, 0, 0)]
    for frame, x_offset, roll in keys:
        root.location = start + Vector((x_offset, 0, math.sin(frame / 20) * 0.12))
        root.rotation_euler = (0, 0, roll)
        root.keyframe_insert(data_path="location", frame=frame + frame_offset)
        root.keyframe_insert(data_path="rotation_euler", frame=frame + frame_offset)
    root.location = start
    root.rotation_euler = (0, 0, 0)


def build_interceptor(mats):
    root = empty_root("Interceptor_ROOT", (-11, 2, 2.7))
    add_wedge("Interceptor_Hull", 6.2, 5.0, 1.0, (0, 0, 0), root, mats["allied_body"], nose=0.03, rear=0.62, bevel=0.13)
    add_wedge("Interceptor_Cockpit", 2.7, 1.3, 0.7, (0, -0.9, 0.55), root, mats["dark"], nose=0.16, rear=0.8, bevel=0.09)
    add_box("Interceptor_LeftWing", (2.6, 2.8, 0.18), (-2.4, 0.45, -0.12), root, mats["allied_body"], rotation=(0, 0, math.radians(-17)), bevel=0.09)
    add_box("Interceptor_RightWing", (2.6, 2.8, 0.18), (2.4, 0.45, -0.12), root, mats["allied_body"], rotation=(0, 0, math.radians(17)), bevel=0.09)
    for x in (-1.12, 1.12):
        add_cylinder("Interceptor_Engine", 0.34, 0.8, (x, 2.78, -0.15), root, mats["engine_cyan"], vertices=20)
        add_box("Interceptor_Weapon", (0.16, 2.2, 0.16), (x * 1.8, -0.5, -0.18), root, mats["orange"], bevel=0.03)
    for x in (-2.15, 2.15):
        add_box("Interceptor_MissileRail", (0.24, 1.9, 0.18), (x, 0.72, -0.36), root, mats["dark"], bevel=0.04)
        add_cylinder("Interceptor_Missile", 0.10, 1.15, (x, -0.05, -0.48), root, mats["allied_light"], vertices=12)
    animate_root(root, bank=0.22, drift=1.2)
    return root


def build_wraith(mats):
    root = empty_root("Wraith_ROOT", (-14.5, -8.0, 5.0))
    add_wedge("Wraith_Core", 5.5, 3.1, 0.9, (0, 0, 0), root, mats["enemy_body"], nose=0.02, rear=0.72, bevel=0.11)
    add_box("Wraith_LeftBlade", (2.7, 2.8, 0.20), (-2.0, 0.35, -0.08), root, mats["enemy_armor"], rotation=(0, 0, math.radians(28)), bevel=0.07)
    add_box("Wraith_RightBlade", (2.7, 2.8, 0.20), (2.0, 0.35, -0.08), root, mats["enemy_armor"], rotation=(0, 0, math.radians(-28)), bevel=0.07)
    add_wedge("Wraith_RedCanopy", 2.0, 0.9, 0.42, (0, -0.65, 0.52), root, mats["engine_red"], nose=0.08, rear=0.76, bevel=0.05)
    for x in (-0.72, 0.72):
        add_cylinder("Wraith_Engine", 0.28, 0.66, (x, 2.42, -0.12), root, mats["engine_red"], vertices=16)
    animate_root(root, bank=0.34, drift=1.55, frame_offset=2)
    return root


def build_lancer(mats):
    root = empty_root("Lancer_ROOT", (-6.5, -8.5, 3.4))
    add_wedge("Lancer_CenterHull", 10.5, 4.5, 1.8, (0, 0, 0), root, mats["enemy_body"], nose=0.05, rear=0.82, bevel=0.16)
    for x in (-2.7, 2.7):
        add_wedge("Lancer_AttackBoom", 8.0, 2.3, 1.25, (x, 0.65, -0.08), root, mats["enemy_armor"], nose=0.04, rear=0.78, bevel=0.13)
        add_box("Lancer_MissilePod", (1.25, 2.6, 0.75), (x, 1.4, 0.72), root, mats["dark"], bevel=0.12)
        for offset in (-0.28, 0.28):
            add_cylinder("Lancer_PodLight", 0.11, 0.35, (x + offset, 0.02, 0.72), root, mats["engine_red"], vertices=12)
        add_cylinder("Lancer_Engine", 0.48, 1.0, (x, 4.45, -0.16), root, mats["engine_red"], vertices=20)
    add_box("Lancer_TargetSpine", (0.28, 5.8, 0.32), (0, 0.6, 1.22), root, mats["engine_red"], bevel=0.04)
    animate_root(root, bank=0.15, drift=1.0, frame_offset=6)
    return root


def build_bulwark(mats):
    root = empty_root("Bulwark_ROOT", (5.5, -10.0, 1.2))
    add_wedge("Bulwark_ArmoredHull", 18.0, 11.5, 4.2, (0, 0, 0), root, mats["enemy_body"], nose=0.18, rear=0.9, bevel=0.28)
    add_box("Bulwark_UpperBastion", (7.2, 8.2, 3.1), (0, 1.4, 3.1), root, mats["enemy_armor"], bevel=0.32)
    turret = add_cylinder("Bulwark_Turret", 1.65, 1.2, (0, -1.0, 5.15), root, mats["enemy_armor"], vertices=24, rotation=(0, 0, 0))
    for x in (-0.62, 0.62):
        add_box("Bulwark_ArtilleryBarrel", (0.36, 7.0, 0.38), (x, -3.1, 0.05), turret, mats["dark"], bevel=0.06)
    for x in (-4.1, -1.35, 1.35, 4.1):
        add_cylinder("Bulwark_Engine", 0.72, 1.3, (x, 8.25, -0.55), root, mats["engine_red"], vertices=22)
    for x in (-4.8, 4.8):
        add_box("Bulwark_Broadside", (1.4, 8.2, 1.6), (x, 1.4, 0.65), root, mats["enemy_armor"], bevel=0.18)
        add_box("Bulwark_BroadsideGlow", (0.18, 5.0, 0.28), (x * 1.01, 0.4, 0.7), root, mats["engine_red"], bevel=0.03)
    for frame, angle in [(1, -0.12), (28, 0.12), (55, -0.08), (82, 0.10), (102, -0.12)]:
        turret.rotation_euler[2] = angle
        turret.keyframe_insert(data_path="rotation_euler", frame=frame)
    animate_root(root, bank=0.045, drift=0.42, frame_offset=10)
    return root


def build_corvette(mats):
    root = empty_root("Corvette_ROOT", (-4.5, 2, 2.0))
    add_wedge("Corvette_MainHull", 11.5, 6.4, 2.0, (0, 0, 0), root, mats["allied_body"], nose=0.05, rear=0.8, bevel=0.18)
    add_wedge("Corvette_UpperArmor", 7.0, 3.5, 1.2, (0, 0.65, 1.1), root, mats["allied_light"], nose=0.08, rear=0.78, bevel=0.12)
    add_box("Corvette_Bridge", (1.8, 2.2, 0.9), (0, 0.7, 1.75), root, mats["dark"], bevel=0.16)
    for x in (-2.45, 2.45):
        add_box("Corvette_Wing", (1.8, 5.0, 0.36), (x, 0.7, -0.15), root, mats["allied_light"], rotation=(0, 0, math.radians(6 * (1 if x > 0 else -1))), bevel=0.1)
        add_cylinder("Corvette_Engine", 0.55, 1.2, (x * .75, 5.2, -0.35), root, mats["engine_cyan"], vertices=24)
    add_box("Corvette_Spine", (0.36, 7.0, 0.34), (0, 0.5, 2.2), root, mats["orange"], bevel=0.04)
    animate_root(root, bank=0.10, drift=.8, frame_offset=4)
    return root


def build_cruiser(mats):
    root = empty_root("Cruiser_ROOT", (6, 4, 0.2))
    add_wedge("Cruiser_MainHull", 23.0, 13.5, 3.4, (0, 0, 0), root, mats["allied_body"], nose=0.10, rear=0.84, bevel=0.25)
    add_wedge("Cruiser_UpperDeck", 15.0, 7.5, 2.2, (0, 1.8, 2.3), root, mats["allied_light"], nose=0.14, rear=0.8, bevel=0.2)
    add_box("Cruiser_Bridge", (3.2, 4.4, 2.3), (0, 3.5, 4.25), root, mats["dark"], bevel=0.3)
    add_box("Cruiser_CommandSpine", (0.8, 7.0, 1.3), (0, 2.5, 5.65), root, mats["allied_body"], bevel=0.12)
    for x in (-5.0, 5.0):
        add_box("Cruiser_WingArmor", (4.2, 11.0, 0.8), (x, 2.0, -0.25), root, mats["allied_light"], rotation=(0, 0, math.radians(5 * (1 if x > 0 else -1))), bevel=0.18)
        add_box("Cruiser_Railgun", (0.45, 7.5, 0.45), (x * 1.18, -2.0, 0.3), root, mats["dark"], bevel=0.06)
    for x in (-4.0, -1.35, 1.35, 4.0):
        add_cylinder("Cruiser_Engine", 0.82, 1.6, (x, 10.4, -0.4), root, mats["engine_cyan"], vertices=24)
    for x in (-3.4, 3.4):
        add_box("Cruiser_EnergyChannel", (0.25, 9.0, 0.2), (x, 2.0, 1.8), root, mats["engine_cyan"], bevel=0.04)
    animate_root(root, bank=0.055, drift=.48, frame_offset=8)
    return root


def build_dreadnought(mats):
    root = empty_root("Dreadnought_ROOT", (21, 8, -3.0))
    add_wedge("Dreadnought_CoreHull", 38.0, 21.0, 7.0, (0, 0, 0), root, mats["enemy_body"], nose=0.32, rear=0.9, bevel=0.36)
    for x in (-8.5, -5.4, 5.4, 8.5):
        add_box("Dreadnought_ArmorPylon", (3.2, 24.0, 5.5), (x, 2.2, 0), root, mats["enemy_armor"], rotation=(0, 0, math.radians(2 * (1 if x > 0 else -1))), bevel=0.28)
    for x in (-7.5, -3.2, 0, 3.2, 7.5):
        height = 12.0 if x == 0 else 8.5 - abs(x) * .25
        add_box("Dreadnought_CathedralTower", (2.0, 4.2, height), (x, 4.0 + abs(x) * .15, 4.0 + height / 2), root, mats["enemy_armor"], bevel=0.18)
        add_box("Dreadnought_TowerLight", (0.3, 3.0, height * .55), (x, 1.8 + abs(x) * .15, 4.0 + height / 2), root, mats["engine_red"], bevel=0.02)
    for x in (-8.6, -4.3, 0, 4.3, 8.6):
        add_cylinder("Dreadnought_Engine", 1.35, 2.0, (x, 18.0, -1.0), root, mats["engine_red"], vertices=24)
    core = add_cylinder("Dreadnought_LivingCore", 2.5, 1.3, (0, -18.6, 0), root, mats["engine_red"], vertices=32)
    core.rotation_euler = (math.pi / 2, 0, 0)
    for frame, scale in [(1, 1.0), (22, 1.18), (45, .94), (68, 1.14), (90, 1.0)]:
        core.scale = (scale, scale, scale)
        core.keyframe_insert(data_path="scale", frame=frame)
    animate_root(root, bank=0.018, drift=.22, frame_offset=12)
    return root


def add_camera_and_lights():
    bpy.ops.object.camera_add(location=(38, 45, 39))
    camera = bpy.context.object
    camera.name = "Fleet_Camera"
    bpy.context.scene.camera = camera
    target = Vector((6, 3, 1.0))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = 53

    bpy.ops.object.light_add(type="AREA", location=(-18, -22, 26))
    key = bpy.context.object
    key.name = "Cold_Rim_Light"
    key.data.energy = 2200
    key.data.color = (0.35, 0.82, 1.0)
    key.data.shape = "DISK"
    key.data.size = 18
    key.rotation_euler = ((Vector((3, 4, 0)) - key.location).to_track_quat("-Z", "Y").to_euler())

    bpy.ops.object.light_add(type="AREA", location=(30, 14, 22))
    rim = bpy.context.object
    rim.name = "Warm_Back_Light"
    rim.data.energy = 3000
    rim.data.color = (1.0, 0.19, 0.05)
    rim.data.size = 20
    rim.rotation_euler = ((Vector((10, 5, 0)) - rim.location).to_track_quat("-Z", "Y").to_euler())

    bpy.ops.object.light_add(type="AREA", location=(0, 8, 35))
    fill = bpy.context.object
    fill.name = "Neutral_Fill"
    fill.data.energy = 1200
    fill.data.color = (0.75, 0.84, 0.9)
    fill.data.size = 30
    fill.rotation_euler = ((Vector((0, 4, 0)) - fill.location).to_track_quat("-Z", "Y").to_euler())


def configure_scene():
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = 102
    scene.frame_set(1)
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1600
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = GRAYBOX_PATH
    scene.render.film_transparent = False
    scene.world.color = (0.006, 0.009, 0.014)
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.render.image_settings.color_mode = "RGBA"


def main():
    clear_scene()
    mats = {
        "allied_body": material("Clay Allied Hull", (0.27, 0.30, 0.31), metallic=.18, roughness=.58),
        "allied_light": material("Clay Allied Armor", (0.42, 0.44, 0.43), metallic=.12, roughness=.52),
        "enemy_body": material("Clay Enemy Hull", (0.10, 0.09, 0.10), metallic=.28, roughness=.6),
        "enemy_armor": material("Clay Enemy Armor", (0.18, 0.17, 0.18), metallic=.25, roughness=.5),
        "dark": material("Canopy Dark", (0.015, 0.035, 0.043), metallic=.45, roughness=.22),
        "engine_cyan": material("Cyan Emissive", (0.02, 0.18, 0.20), metallic=.2, roughness=.28, emission=(0.05, .95, 1.0), emission_strength=6.0),
        "engine_red": material("Crimson Emissive", (0.22, 0.015, 0.02), metallic=.2, roughness=.3, emission=(1.0, .025, .01), emission_strength=8.0),
        "orange": material("Orange Marking", (.35, .09, .02), metallic=.15, roughness=.35, emission=(1.0, .18, .02), emission_strength=2.0),
    }
    build_interceptor(mats)
    build_corvette(mats)
    build_cruiser(mats)
    build_wraith(mats)
    build_lancer(mats)
    build_bulwark(mats)
    build_dreadnought(mats)
    add_camera_and_lights()
    configure_scene()
    os.makedirs(os.path.dirname(BLEND_PATH), exist_ok=True)
    os.makedirs(os.path.dirname(GLB_PATH), exist_ok=True)
    os.makedirs(os.path.dirname(GRAYBOX_PATH), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    bpy.ops.export_scene.gltf(
        filepath=GLB_PATH,
        export_format="GLB",
        export_animations=True,
        export_frame_range=True,
        export_apply=True,
        export_cameras=False,
        export_lights=False,
    )
    bpy.context.scene.render.filepath = GRAYBOX_PATH
    bpy.ops.render.render(write_still=True)
    print(f"BLEND={BLEND_PATH}")
    print(f"GLB={GLB_PATH}")
    print(f"GRAYBOX={GRAYBOX_PATH}")


if __name__ == "__main__":
    main()
