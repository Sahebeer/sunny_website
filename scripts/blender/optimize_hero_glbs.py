"""Optimize hero car.glb, station.glb, and prototype vehicle GLB for fast web loading.

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/blender/optimize_hero_glbs.py
"""
import hashlib
from pathlib import Path
import bpy

ROOT = Path(__file__).resolve().parents[2]
ORIG = ROOT / "extra_glbs" / "originals"
MODELS = ROOT / "public" / "models"


def deduplicate_and_resize_images(max_size: int):
    """Deduplicate packed images by raw content hash and cap resolution."""
    seen = {}
    remap = {}
    for img in list(bpy.data.images):
        if img.size[0] == 0 or img.size[1] == 0:
            continue
        if img.packed_file is None:
            try:
                img.pack()
            except Exception:
                continue
        raw = bytes(img.packed_file.data)
        digest = hashlib.md5(raw).hexdigest()
        if digest in seen:
            remap[img] = seen[digest]
        else:
            seen[digest] = img

    if remap:
        for mat in bpy.data.materials:
            if not mat or not mat.node_tree:
                continue
            for node in mat.node_tree.nodes:
                if node.type == "TEX_IMAGE" and node.image in remap:
                    node.image = remap[node.image]
        for dup in list(remap.keys()):
            if dup.users == 0:
                bpy.data.images.remove(dup)

    for img in list(seen.values()):
        w, h = img.size
        if max(w, h) > max_size:
            scale = max_size / max(w, h)
            nw = max(1, round(w * scale))
            nh = max(1, round(h * scale))
            img.scale(nw, nh)
            img.pack()


def join_objects_preserving_world(objs, name):
    """Evaluate and join a list of mesh objects into one object in world space."""
    deps = bpy.context.evaluated_depsgraph_get()
    pieces = []
    for obj in objs:
        evaluated = obj.evaluated_get(deps)
        mesh = bpy.data.meshes.new_from_object(evaluated)
        mesh.transform(evaluated.matrix_world)
        piece = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(piece)
        pieces.append(piece)
    if not pieces:
        return None
    bpy.ops.object.select_all(action="DESELECT")
    for p in pieces:
        p.select_set(True)
    body = pieces[0]
    bpy.context.view_layer.objects.active = body
    if len(pieces) > 1:
        bpy.ops.object.join()
    body.name = name
    return body


def optimize_car():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ORIG / "car.glb"))

    deduplicate_and_resize_images(max_size=512)

    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    # Strip stray station Pump_Island slab accidentally exported inside car.glb
    for o in list(mesh_objs):
        if "PUMP_ISLAND" in o.name.upper():
            bpy.data.objects.remove(o, do_unlink=True)
            mesh_objs.remove(o)
    total_polys = sum(len(o.data.polygons) for o in mesh_objs)
    target_polys = 48000
    print(f"[car] Before: {len(mesh_objs)} meshes, {total_polys} polys, {len(bpy.data.images)} unique images")

    # Join all car meshes into a single multi-material mesh (Model does not branch on car mesh names)
    body = join_objects_preserving_world(mesh_objs, "Car_Body")
    for o in mesh_objs:
        bpy.data.objects.remove(o, do_unlink=True)

    # Decimate smoothly to target polygon budget
    if body and len(body.data.polygons) > target_polys:
        ratio = target_polys / len(body.data.polygons)
        mod = body.modifiers.new("WebDecimate", "DECIMATE")
        mod.ratio = ratio
        mod.use_collapse_triangulate = True
        bpy.context.view_layer.objects.active = body
        bpy.ops.object.modifier_apply(modifier=mod.name)

    # Remove unused datablocks
    bpy.ops.outliner.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True)
    print(f"[car] After: 1 mesh, {len(body.data.polygons)} polys, {len(bpy.data.images)} images")

    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.export_scene.gltf(
        filepath=str(MODELS / "car.glb"),
        use_selection=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
        export_image_format="WEBP",
        export_image_quality=78,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )


def station_bucket(obj):
    """Preserve the exact naming buckets used by Model() in portfolio-scene.tsx."""
    uname = obj.name.upper()
    mats = [m.name.upper() for m in obj.data.materials if m]
    mlabel = " ".join(mats)
    if "COLD_EMISSIVE" in uname or "COLD FLUORESCENT" in mlabel:
        return "COLD_EMISSIVE"
    if "CAR_REAR_LIGHT" in uname or "REAR RED" in mlabel:
        return "CAR_REAR_LIGHT"
    if "ORANGE_EDGE" in uname or "SIDE_LIVERY" in uname or "WARM ORANGE" in mlabel or "CAR ORANGE" in mlabel:
        return "ORANGE_EDGE"
    if "SNOW" in uname:
        return "SNOW"
    if "CANOPY" in uname or "PILLAR" in uname or "JUNCTION" in uname:
        return "CANOPY"
    if "PUMP" in uname or "BOLLARD" in uname:
        return "PUMP"
    return "STATION_DETAIL"


def optimize_station():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ORIG / "station.glb"))

    deduplicate_and_resize_images(max_size=512)

    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    print(f"[station] Before: {len(mesh_objs)} meshes, {len(bpy.data.images)} unique images")

    buckets = {}
    for obj in mesh_objs:
        buckets.setdefault(station_bucket(obj), []).append(obj)

    joined = []
    for bname, objs in buckets.items():
        res = join_objects_preserving_world(objs, bname)
        if res:
            joined.append(res)

    for o in mesh_objs:
        bpy.data.objects.remove(o, do_unlink=True)

    bpy.ops.outliner.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True)
    print(f"[station] After: {len(joined)} meshes, {len(bpy.data.images)} images")

    bpy.ops.object.select_all(action="DESELECT")
    for obj in joined:
        obj.select_set(True)
    if joined:
        bpy.context.view_layer.objects.active = joined[0]

    bpy.ops.export_scene.gltf(
        filepath=str(MODELS / "station.glb"),
        use_selection=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
        export_image_format="WEBP",
        export_image_quality=76,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )


def optimize_scifi_car():
    src = ORIG / "free_sci-fi_vehicle_007_-_public_domain_cc0.glb"
    dst = MODELS / "extra_glbs" / "free_sci-fi_vehicle_007_-_public_domain_cc0.glb"
    if not src.exists():
        return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(src))
    bpy.ops.export_scene.gltf(
        filepath=str(dst),
        export_animations=False,
        export_cameras=False,
        export_lights=False,
        export_image_format="WEBP",
        export_image_quality=78,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )


optimize_car()
optimize_station()
optimize_scifi_car()
print("Done optimizing hero GLBs.")
