"""Bake static, grounded display meshes from the owner's downloaded GLBs.

blender -b --factory-startup -P scripts/blender/forecourt_props.py
"""
from pathlib import Path
from shutil import copyfile
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2] / "public/models"
OUT = ROOT / "forecourt"
OUT.mkdir(exist_ok=True)


def bake(source, name, keep, span, axis, face_budget):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ROOT.parents[1] / "extra_glbs" / source))
    deps = bpy.context.evaluated_depsgraph_get()
    pieces = []
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH" or not keep(obj.data.name):
            continue
        evaluated = obj.evaluated_get(deps)
        mesh = bpy.data.meshes.new_from_object(evaluated)
        mesh.transform(evaluated.matrix_world)
        piece = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(piece)
        pieces.append(piece)
    if not pieces:
        raise ValueError(f"No selected geometry for {name}")
    bpy.ops.object.select_all(action="DESELECT")
    for piece in pieces:
        piece.select_set(True)
    body = pieces[0]
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()
    corners = [Vector(point) for point in body.bound_box]
    low = Vector([min(v[i] for v in corners) for i in range(3)])
    high = Vector([max(v[i] for v in corners) for i in range(3)])
    anchor = (low + high) * 0.5
    anchor.z = low.z
    factor = span / (high - low)[axis] if axis is not None else span / max((high-low)[:2])
    for vertex in body.data.vertices:
        vertex.co = (vertex.co - anchor) * factor
    ratio = min(1, face_budget / max(1, len(body.data.polygons)))
    if ratio < 1:
        modifier = body.modifiers.new("Distance detail", "DECIMATE")
        modifier.ratio = ratio
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    # Retain painted color and alpha. At this distance tiny normal/roughness
    # details cost far more texture memory than they contribute to the image.
    images = set()
    for material in set(body.data.materials):
        if not material or not material.node_tree:
            continue
        nodes = material.node_tree.nodes
        shader = next((n for n in nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not shader:
            continue
        for socket in shader.inputs:
            if socket.name not in {"Base Color", "Alpha"}:
                for link in list(socket.links):
                    material.node_tree.links.remove(link)
        for n in nodes:
            if n.type == "TEX_IMAGE" and n.image:
                images.add(n.image)
        shader.inputs["Emission Strength"].default_value = 0
    for image in images:
        w, h = image.size
        if max(w,h) > 512:
            scale = 512 / max(w,h)
            image.scale(max(1,round(w*scale)), max(1,round(h*scale)))
            image.pack()
    bpy.ops.export_scene.gltf(filepath=str(OUT / (name + ".glb")),
                              use_selection=True, export_animations=False,
                              export_cameras=False, export_lights=False,
                              export_image_format="WEBP", export_image_quality=76,
                              export_draco_mesh_compression_enable=True,
                              export_draco_mesh_compression_level=6)


bake("mig-23_ub.glb", "apron", lambda _: True, 12, None, 18000)
bake("bus_traveler.glb", "camper", lambda _: True, 4.8, None, 15000)
bake("japanese_traffic_assets.glb", "vend", lambda n: n.startswith("vending_machine"), 1.9, 2, 2500)
bake("japanese_traffic_assets.glb", "lane-barrier", lambda n: n.startswith("jersey_shape1"), 2.6, None, 1400)
bake("t200_dieselpunk_mech_-_freebie.glb", "service-unit",
     lambda n: n.startswith(("Torso_Torso", "Legs_Legs", "Misc_Misc")), 2.55, 2, 13000)

decoder = ROOT.parent / "draco"
decoder.mkdir(exist_ok=True)
for file in ("draco_decoder.wasm", "draco_wasm_wrapper.js", "draco_decoder.js"):
    copyfile(ROOT.parents[1] / "node_modules/three/examples/jsm/libs/draco/gltf" / file, decoder / file)
