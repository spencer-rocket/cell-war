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


def material(name, base, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0, coat=0.0, coat_roughness=0.12):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.diffuse_color = (*base, 1)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    coat_input = bsdf.inputs.get("Coat Weight") or bsdf.inputs.get("Clearcoat")
    if coat_input:
        coat_input.default_value = coat
    coat_roughness_input = bsdf.inputs.get("Coat Roughness") or bsdf.inputs.get("Clearcoat Roughness")
    if coat_roughness_input:
        coat_roughness_input.default_value = coat_roughness
    ior_input = bsdf.inputs.get("IOR")
    if ior_input:
        ior_input.default_value = 1.46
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
    apply_bevel(obj, min(radius * .10, depth * .06), segments=2)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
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


def add_sphere(name, radius, location, parent, mat, segments=12, rings=8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=radius, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    obj.parent = parent
    return obj


def add_vent_bank(name, center, count, spacing, size, parent, mat, axis="x"):
    for index in range(count):
        offset = (index - (count - 1) / 2) * spacing
        location = (center[0] + (offset if axis == "x" else 0), center[1] + (offset if axis == "y" else 0), center[2])
        add_box(f"{name}_{index + 1}", size, location, parent, mat, bevel=0.018)


def add_rivet_row(name, center, count, spacing, parent, mat, axis="x", radius=.045, depth=.035):
    for index in range(count):
        offset = (index - (count - 1) / 2) * spacing
        location = (center[0] + (offset if axis == "x" else 0), center[1] + (offset if axis == "y" else 0), center[2])
        add_cylinder(f"{name}_{index + 1}", radius, depth, location, parent, mat, vertices=8, rotation=(0, 0, 0))


def add_turret(name, location, parent, base_mat, barrel_mat, scale=1.0, barrels=2, facing=-1):
    base = add_cylinder(f"{name}_Base", 0.46 * scale, 0.24 * scale, location, parent, base_mat, vertices=16, rotation=(0, 0, 0))
    add_box(f"{name}_Housing", (0.72 * scale, 0.74 * scale, 0.30 * scale), (0, 0, 0.18 * scale), base, base_mat, bevel=0.07 * scale)
    for index in range(barrels):
        x = (index - (barrels - 1) / 2) * 0.22 * scale
        add_box(f"{name}_Barrel_{index + 1}", (0.10 * scale, 1.45 * scale, 0.10 * scale), (x, facing * 0.86 * scale, 0.22 * scale), base, barrel_mat, bevel=0.018 * scale)
    return base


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
    add_wedge("Interceptor_Cockpit", 2.7, 1.3, 0.7, (0, -0.9, 0.55), root, mats["canopy"], nose=0.16, rear=0.8, bevel=0.09)
    add_box("Interceptor_LeftWing", (2.6, 2.8, 0.18), (-2.4, 0.45, -0.12), root, mats["allied_body"], rotation=(0, 0, math.radians(-17)), bevel=0.09)
    add_box("Interceptor_RightWing", (2.6, 2.8, 0.18), (2.4, 0.45, -0.12), root, mats["allied_body"], rotation=(0, 0, math.radians(17)), bevel=0.09)
    for x in (-1.12, 1.12):
        add_cylinder("Interceptor_Engine", 0.34, 0.8, (x, 2.78, -0.15), root, mats["engine_cyan"], vertices=20)
        add_box("Interceptor_Weapon", (0.16, 2.2, 0.16), (x * 1.8, -0.5, -0.18), root, mats["orange"], bevel=0.03)
    for x in (-2.15, 2.15):
        add_box("Interceptor_MissileRail", (0.24, 1.9, 0.18), (x, 0.72, -0.36), root, mats["dark"], bevel=0.04)
        add_cylinder("Interceptor_Missile", 0.10, 1.15, (x, -0.05, -0.48), root, mats["allied_light"], vertices=12)
    for y, width in ((-1.72, 0.72), (-.72, 1.18), (.35, 1.55), (1.35, 1.82)):
        add_box("Interceptor_DorsalPlate", (width, .62, .10), (0, y, .57), root, mats["allied_light"], bevel=.035)
    for side in (-1, 1):
        add_box("Interceptor_WingInset", (1.18, 1.55, .055), (side * 2.35, .38, .03), root, mats["dark"], rotation=(0, 0, math.radians(side * 17)), bevel=.025)
        add_box("Interceptor_WingStripe", (.11, 1.72, .07), (side * 2.23, .22, .08), root, mats["orange"], rotation=(0, 0, math.radians(side * 17)), bevel=.015)
        add_cylinder("Interceptor_EngineCowl", .43, .36, (side * 1.12, 2.54, -.15), root, mats["dark"], vertices=20)
        add_cylinder("Interceptor_EngineCore", .22, .18, (side * 1.12, 2.91, -.15), root, mats["engine_cyan"], vertices=20)
        add_rivet_row("Interceptor_WingFastener", (side * 2.32, .18, .14), 5, .31, root, mats["fastener"], axis="y", radius=.035, depth=.028)
        add_sphere("Interceptor_NavLight", .075, (side * 3.42, .62, .04), root, mats["nav_green" if side > 0 else "nav_red"], segments=10, rings=6)
    add_box("Interceptor_NoseSeam", (.055, 2.25, .045), (0, -1.48, .49), root, mats["dark"], bevel=.012)
    add_vent_bank("Interceptor_Intake", (0, .92, .68), 4, .23, (.12, .46, .08), root, mats["dark"], axis="x")
    add_sphere("Interceptor_NoseSensor", .18, (0, -2.94, .08), root, mats["engine_cyan"])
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
        add_cylinder("Wraith_EngineCowl", .37, .30, (x, 2.20, -.12), root, mats["enemy_armor"], vertices=16)
    for side in (-1, 1):
        for y, width in ((-.65, .78), (.18, .94), (1.02, .66)):
            add_box("Wraith_BladeSegment", (width, .54, .10), (side * (1.43 + y * .28), y, .08), root, mats["dark"], rotation=(0, 0, math.radians(-side * 28)), bevel=.025)
        add_cylinder("Wraith_WingCannon", .09, 1.28, (side * 2.48, -.88, -.02), root, mats["enemy_armor"], vertices=10)
        add_rivet_row("Wraith_BladeFastener", (side * 1.82, .28, .13), 4, .34, root, mats["enemy_fastener"], axis="y", radius=.036, depth=.028)
        add_box("Wraith_BladeSeam", (.045, 1.82, .04), (side * 2.0, .25, .12), root, mats["dark"], rotation=(0, 0, math.radians(-side * 28)), bevel=.01)
    add_box("Wraith_SensorSpine", (.15, 2.9, .16), (0, .34, .67), root, mats["engine_red"], bevel=.025)
    add_sphere("Wraith_Eye", .16, (0, -2.28, .19), root, mats["engine_red"])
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
        add_cylinder("Lancer_EngineCowl", .62, .42, (x, 4.12, -.16), root, mats["enemy_armor"], vertices=20)
        for col in (-.34, 0, .34):
            for row in (-.52, 0, .52):
                add_cylinder("Lancer_MissileCell", .09, .18, (x + col, 1.32 + row, 1.15), root, mats["engine_red"], vertices=10, rotation=(0, 0, 0))
        add_box("Lancer_BoomPanel", (1.14, 1.55, .09), (x, -.84, .54), root, mats["dark"], bevel=.035)
        add_box("Lancer_RailCannon", (.18, 3.9, .20), (x * 1.22, -2.38, -.18), root, mats["enemy_armor"], bevel=.035)
        add_rivet_row("Lancer_PodFastener", (x, 1.34, 1.16), 4, .28, root, mats["enemy_fastener"], axis="y", radius=.052, depth=.04)
    add_box("Lancer_TargetSpine", (0.28, 5.8, 0.32), (0, 0.6, 1.22), root, mats["engine_red"], bevel=0.04)
    for y, width in ((-3.0, .82), (-1.65, 1.22), (-.15, 1.48), (1.45, 1.68), (2.82, 1.36)):
        add_box("Lancer_SpineArmor", (width, .76, .12), (0, y, 1.07), root, mats["enemy_armor"], bevel=.045)
    add_sphere("Lancer_Tracker", .25, (0, -3.72, .58), root, mats["engine_red"])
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
        add_vent_bank("Bulwark_BroadsideVent", (x * 1.015, 2.2, 1.68), 5, .72, (.16, .38, .28), root, mats["dark"], axis="y")
    for x in (-3.15, 3.15):
        add_turret("Bulwark_DefenseTurret", (x, -1.4, 4.75), root, mats["enemy_armor"], mats["dark"], scale=.86, barrels=2)
    for x in (-3.0, 0, 3.0):
        for y in (-1.0, 1.8, 4.4):
            add_box("Bulwark_DeckPlate", (2.1, 1.65, .14), (x, y, 4.72), root, mats["enemy_body"], bevel=.055)
            add_rivet_row("Bulwark_DeckBolts", (x, y, 4.81), 4, .42, root, mats["enemy_fastener"], axis="x", radius=.065, depth=.05)
    add_box("Bulwark_TrenchLight", (.22, 10.5, .18), (0, 2.15, 4.83), root, mats["engine_red"], bevel=.025)
    add_sphere("Bulwark_Radar", .42, (0, 4.4, 5.25), root, mats["engine_red"], segments=16, rings=10)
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
    for y, width in ((-3.5, .95), (-2.0, 1.65), (-.4, 2.15), (1.4, 2.48), (3.0, 2.05)):
        add_box("Corvette_DorsalPlate", (width, 1.0, .12), (0, y, 1.73), root, mats["allied_body"], bevel=.045)
    for side in (-1, 1):
        add_box("Corvette_Hangar", (.52, 2.55, .28), (side * 2.82, 1.18, .38), root, mats["dark"], bevel=.06)
        add_turret("Corvette_PointDefense", (side * 1.58, -1.28, 1.72), root, mats["allied_light"], mats["dark"], scale=.48, barrels=1)
        add_rivet_row("Corvette_WingFastener", (side * 2.42, .72, .12), 6, .52, root, mats["fastener"], axis="y", radius=.045, depth=.035)
        add_sphere("Corvette_NavLight", .10, (side * 3.25, -.85, .12), root, mats["nav_green" if side > 0 else "nav_red"], segments=10, rings=6)
    add_box("Corvette_BridgeGlass", (1.22, .58, .26), (0, -.12, 2.06), root, mats["engine_cyan"], bevel=.05)
    add_sphere("Corvette_Sensor", .22, (0, 2.2, 2.42), root, mats["engine_cyan"])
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
    for x in (-3.9, 0, 3.9):
        for y in (-4.6, -1.2, 2.2, 5.6):
            add_box("Cruiser_DeckPlate", (2.6, 2.25, .16), (x, y, 2.05 if x else 3.48), root, mats["allied_body"], bevel=.065)
            add_rivet_row("Cruiser_DeckBolts", (x, y, (2.15 if x else 3.58)), 4, .52, root, mats["fastener"], axis="x", radius=.055, depth=.04)
    for side in (-1, 1):
        add_box("Cruiser_HangarBay", (1.1, 4.8, .70), (side * 6.1, 3.0, .62), root, mats["dark"], bevel=.10)
        add_turret("Cruiser_HeavyTurret", (side * 3.55, -3.6, 3.05), root, mats["allied_light"], mats["dark"], scale=1.15, barrels=2)
        add_turret("Cruiser_AftTurret", (side * 2.35, 5.8, 3.95), root, mats["allied_light"], mats["dark"], scale=.72, barrels=1, facing=1)
    add_box("Cruiser_BridgeGlass", (2.5, .65, .48), (0, 1.2, 4.68), root, mats["engine_cyan"], bevel=.075)
    add_cylinder("Cruiser_AntennaMast", .10, 2.6, (0, 4.0, 6.9), root, mats["allied_light"], vertices=10, rotation=(0, 0, 0))
    add_sphere("Cruiser_AntennaTip", .23, (0, 4.0, 8.22), root, mats["engine_cyan"])
    add_vent_bank("Cruiser_AftVent", (0, 8.4, 3.18), 7, .62, (.34, .72, .15), root, mats["dark"], axis="x")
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
        add_cylinder("Dreadnought_EngineCowl", 1.62, .68, (x, 17.35, -1.0), root, mats["enemy_armor"], vertices=24)
    for x in (-8.0, -4.0, 0, 4.0, 8.0):
        for y in (-11.5, -5.5, .5, 6.5, 12.0):
            width = 2.55 if x else 3.2
            add_box("Dreadnought_ArmorTile", (width, 4.4, .28), (x, y, 3.74), root, mats["enemy_armor" if (int(abs(x + y)) % 2) else "enemy_body"], bevel=.10)
            add_rivet_row("Dreadnought_ArmorBolts", (x, y, 3.92), 4, width * .22, root, mats["enemy_fastener"], axis="x", radius=.075, depth=.055)
    for side in (-1, 1):
        for y, scale in ((-9.0, 1.25), (-2.5, 1.0), (6.0, .92)):
            add_turret("Dreadnought_Battery", (side * 7.0, y, 5.5), root, mats["enemy_armor"], mats["dark"], scale=scale, barrels=3)
        add_box("Dreadnought_Trench", (.30, 26.0, .32), (side * 5.1, 1.0, 5.05), root, mats["engine_red"], bevel=.035)
        add_vent_bank("Dreadnought_VentBank", (side * 8.65, 7.5, 4.45), 8, 1.0, (.48, .58, .40), root, mats["dark"], axis="y")
    for y in (-10.0, -4.0, 2.0, 8.0):
        add_box("Dreadnought_CenterTrench", (.34, 3.9, .30), (0, y, 4.2), root, mats["engine_red"], bevel=.04)
    add_cylinder("Dreadnought_CommandMast", .20, 5.0, (0, 6.0, 15.0), root, mats["enemy_armor"], vertices=12, rotation=(0, 0, 0))
    add_sphere("Dreadnought_CommandBeacon", .52, (0, 6.0, 17.55), root, mats["engine_red"], segments=16, rings=10)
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
        "allied_body": material("Allied Gunmetal Hull", (0.055, 0.075, 0.086), metallic=.82, roughness=.31, coat=.16, coat_roughness=.2),
        "allied_light": material("Allied Titanium Armor", (0.24, 0.285, 0.30), metallic=.76, roughness=.25, coat=.12, coat_roughness=.18),
        "enemy_body": material("Dominion Black Iron", (0.014, 0.018, 0.024), metallic=.86, roughness=.34, coat=.08, coat_roughness=.22),
        "enemy_armor": material("Dominion Carbon Armor", (0.07, 0.078, 0.092), metallic=.80, roughness=.27, coat=.10, coat_roughness=.17),
        "dark": material("Recessed Black Metal", (0.006, 0.010, 0.014), metallic=.74, roughness=.19, coat=.08, coat_roughness=.12),
        "canopy": material("Polarized Canopy Glass", (0.004, 0.024, 0.034), metallic=.18, roughness=.065, coat=.82, coat_roughness=.055),
        "fastener": material("Titanium Fasteners", (0.32, 0.35, 0.36), metallic=.92, roughness=.18),
        "enemy_fastener": material("Dark Steel Fasteners", (0.12, 0.13, 0.14), metallic=.94, roughness=.20),
        "engine_cyan": material("Ion Engine Plasma", (0.006, 0.10, 0.13), metallic=.15, roughness=.16, emission=(0.03, .72, 1.0), emission_strength=9.0),
        "engine_red": material("Dominion Reactor Glow", (0.15, 0.004, 0.008), metallic=.18, roughness=.20, emission=(1.0, .012, .006), emission_strength=10.0),
        "orange": material("Ceramic Warning Marking", (.30, .055, .008), metallic=.42, roughness=.28, emission=(1.0, .10, .012), emission_strength=.8),
        "nav_red": material("Port Navigation Light", (.15, .001, .002), roughness=.12, emission=(1.0, .005, .002), emission_strength=12.0),
        "nav_green": material("Starboard Navigation Light", (.002, .12, .035), roughness=.12, emission=(.01, 1.0, .18), emission_strength=12.0),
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
