# Needs Blender as a module (pip install bpy) and glass/emblem.png, the figure of the emblem white on black, 1024 x 1024.
# Modes: python glass.py scene out/ first last [scale%] [samples] | python glass.py bake out/ part,part [samples] | python glass.py light out/ all
# The work "light": a ram of coloured glass on a frame of brass wire hangs before a white wall; its own light and shadow stand on the wall beside it. Usage: python glass.py out/ first last [scale%] [samples] [step]
import bpy, math, sys, os, re, random
from mathutils import Vector, Matrix
MODE, OUT = sys.argv[1], sys.argv[2]; F0, F1, PCT, SPP, STEP = 0, 0, 100, 24, 1
if MODE == 'scene': F0, F1 = int(sys.argv[3]), int(sys.argv[4]); PCT = int(sys.argv[5]) if len(sys.argv) > 5 else 100; SPP = int(sys.argv[6]) if len(sys.argv) > 6 else 24
FPS, SECONDS = 30, 20; N = FPS * SECONDS; TAU = math.tau; D = math.pi / 180
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; R = S.render
# lengths in heights of the picture. The wall is the plane y = 0; the camera looks along +y; z is up
ZC = 4.6; SH = Vector((.055, 0, .432)); DIST = .62; LAMP = Vector((-1.772, -2.02, .611)); RATIO = 1 - DIST / -LAMP.y
def at_wall(p): return Vector((p.x, 0, p.z))
C = Vector((SH.x + (LAMP.x - SH.x) * (1 - RATIO), -DIST, SH.z + (LAMP.z - SH.z) * (1 - RATIO)))      # where the emblem hangs, so that its light falls on SH
print('ratio', RATIO, 'centre', tuple(C), 'seen at', C.x * ZC / (ZC - DIST), .5 + (C.z - .5) * ZC / (ZC - DIST), 'size', RATIO * ZC / (ZC - DIST))
K = RATIO                                                       # the ram on the wall has the size 1 (emblem: .125)
# ── colours and materials ──
def nodes(m): m.use_nodes = True; t = m.node_tree; t.nodes.clear(); return t.nodes, t.links
def glass(name, tint, figure=None, rough=.0, deep=1.0):
    m = bpy.data.materials.new(name); n, l = nodes(m); o = n.new('ShaderNodeOutputMaterial'); mix = n.new('ShaderNodeMixShader'); lp = n.new('ShaderNodeLightPath'); geo = n.new('ShaderNodeNewGeometry')
    tc = n.new('ShaderNodeTexCoord'); wav = n.new('ShaderNodeTexNoise'); wav.inputs['Scale'].default_value = 16; wav.inputs['Detail'].default_value = 1.5; l.new(tc.outputs['Object'], wav.inputs['Vector']); bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .16; bump.inputs['Distance'].default_value = .012; l.new(wav.outputs['Fac'], bump.inputs['Height'])
    g = n.new('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = 1.46; g.inputs['Roughness'].default_value = rough; g.inputs['Color'].default_value = (*[pow(c, .5 * deep) for c in tint], 1); l.new(bump.outputs['Normal'], g.inputs['Normal'])
    # for the light on its way to the wall the glass is a coloured window: darker where its edge is round, with bright veins where its surface gathers the light
    tr = n.new('ShaderNodeBsdfTransparent'); lw = n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
    edge = n.new('ShaderNodeMapRange'); edge.inputs['From Min'].default_value = .45; edge.inputs['From Max'].default_value = 1.0; edge.inputs['To Min'].default_value = 1.0; edge.inputs['To Max'].default_value = .34; edge.interpolation_type = 'SMOOTHSTEP'; l.new(lw.outputs['Facing'], edge.inputs['Value'])
    v = n.new('ShaderNodeTexNoise'); v.inputs['Scale'].default_value = 11; v.inputs['Detail'].default_value = 1; v.inputs['Distortion'].default_value = 1.4; l.new(tc.outputs['Object'], v.inputs['Vector'])
    ab = n.new('ShaderNodeMath'); ab.operation = 'SUBTRACT'; ab.inputs[1].default_value = .5; l.new(v.outputs['Fac'], ab.inputs[0]); ab2 = n.new('ShaderNodeMath'); ab2.operation = 'ABSOLUTE'; l.new(ab.outputs[0], ab2.inputs[0])
    ridge = n.new('ShaderNodeMapRange'); ridge.inputs['From Min'].default_value = 0; ridge.inputs['From Max'].default_value = .11; ridge.inputs['To Min'].default_value = 1.30 if not figure else 1.12; ridge.inputs['To Max'].default_value = .94 if not figure else .98; ridge.interpolation_type = 'SMOOTHSTEP'; l.new(ab2.outputs[0], ridge.inputs['Value'])
    k = n.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; l.new(edge.outputs[0], k.inputs[0]); l.new(ridge.outputs[0], k.inputs[1])
    col = n.new('ShaderNodeVectorMath'); col.operation = 'SCALE'; col.inputs[0].default_value = [pow(c, .5) for c in tint]; l.new(k.outputs[0], col.inputs['Scale']); l.new(col.outputs[0], tr.inputs['Color'])
    face = g
    if figure:
        im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(figure); im.image.colorspace_settings.name = 'Non-Color'; im.extension = 'CLIP'; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / (.236 * RATIO), 1 / (.236 * RATIO), 1); mp.inputs['Location'].default_value = (.5, .5 + .13 / .236, 0); l.new(tc.outputs['Object'], mp.inputs['Vector']); l.new(mp.outputs[0], im.inputs['Vector'])
        a = n.new('ShaderNodeMixRGB'); a.inputs[1].default_value = g.inputs['Color'].default_value; a.inputs[2].default_value = (1, 1, 1, 1); l.new(im.outputs['Color'], a.inputs[0]); l.new(a.outputs[0], g.inputs['Color'])
        b = n.new('ShaderNodeMixRGB'); b.inputs[1].default_value = (*[pow(c, .5) for c in tint], 1); b.inputs[2].default_value = (1, 1, 1, 1); l.new(im.outputs['Color'], b.inputs[0]); l.new(b.outputs[0], col.inputs[0])
        milk = n.new('ShaderNodeBsdfPrincipled'); milk.inputs['Base Color'].default_value = (.93, .92, .89, 1); milk.inputs['Roughness'].default_value = .22; milk.inputs['Emission Color'].default_value = (1, .98, .95, 1); milk.inputs['Emission Strength'].default_value = .30
        face = n.new('ShaderNodeMixShader'); l.new(im.outputs['Color'], face.inputs[0]); l.new(g.outputs[0], face.inputs[1]); l.new(milk.outputs[0], face.inputs[2])
    l.new(lp.outputs['Is Shadow Ray'], mix.inputs[0]); l.new(face.outputs[0], mix.inputs[1]); l.new(tr.outputs[0], mix.inputs[2]); l.new(mix.outputs[0], o.inputs['Surface']); return m
def opal(name, tint, milk):
    m = glass(name, tint); n, l = m.node_tree.nodes, m.node_tree.links; out = [q for q in n if q.type == 'OUTPUT_MATERIAL'][0]; mix = out.inputs['Surface'].links[0].from_node; g = mix.inputs[1].links[0].from_socket
    d = n.new('ShaderNodeBsdfPrincipled'); d.inputs['Base Color'].default_value = (*milk, 1); d.inputs['Roughness'].default_value = .16; d.inputs['Emission Color'].default_value = (*milk, 1); d.inputs['Emission Strength'].default_value = .34; k = n.new('ShaderNodeMixShader'); k.inputs[0].default_value = .56; l.new(g, k.inputs[1]); l.new(d.outputs[0], k.inputs[2]); l.new(k.outputs[0], mix.inputs[1]); return m
def metal(name, color, rough):
    m = bpy.data.materials.new(name); n, l = nodes(m); o = n.new('ShaderNodeOutputMaterial'); p = n.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Metallic'].default_value = 1; p.inputs['Roughness'].default_value = rough; l.new(p.outputs[0], o.inputs['Surface']); return m
RED, CORAL, WINE, ROSE, SMOKE, AMBER, BLUE = (.90, .060, .030), (.98, .26, .10), (.56, .012, .035), (.97, .45, .34), (.13, .022, .045), (1.0, .62, .17), (.010, .100, .46)
BRASS = metal('brass', (.86, .58, .22), .22); THREAD = metal('thread', (.10, .10, .11), .5)
# ── outlines, as they stand on the wall ──
polar = lambda r, a, x=0, y=0: (x + r * math.cos(a), y + r * math.sin(a))
def tuft(to, high, long=84, start=.1360):
    a1, a0 = to * D, (to - long) * D; h = lambda s: high * math.sqrt(max(0, math.sin(math.pi * s ** 1.75))); return [polar(start + h(i / 40), a0 + (a1 - a0) * i / 40) for i in range(41)] + [polar(start, a1 + (a0 - a1) * i / 18) for i in range(1, 18)]
def path(d, n=14):
    t = re.findall(r'[MCLZ]|-?\d*\.?\d+', d); out = []; i = 0; cur = None; c = None
    while i < len(t):
        if t[i] in 'MCLZ': c = t[i]; i += 1
        if c == 'Z': continue
        if c in 'ML': cur = (float(t[i]), float(t[i + 1])); i += 2; out.append(cur)
        else:
            p = [cur] + [(float(t[i + 2 * j]), float(t[i + 2 * j + 1])) for j in range(3)]; i += 6
            for q in range(1, n + 1): s = q / n; w = ((1 - s) ** 3, 3 * s * (1 - s) ** 2, 3 * s * s * (1 - s), s ** 3); out.append((sum(w[j] * p[j][0] for j in range(4)), sum(w[j] * p[j][1] for j in range(4))))
            cur = p[3]
    if math.dist(out[0], out[-1]) < 1e-5: out.pop()
    return out
circle = lambda r, x=0, y=0, n=96: [polar(r, i / n * TAU, x, y) for i in range(n)]
HEAD = path("M.292 .286 C.334 .284 .376 .246 .408 .196 C.428 .164 .456 .134 .444 .106 C.432 .080 .398 .080 .368 .088 C.336 .096 .300 .092 .262 .078 C.268 .120 .270 .200 .292 .286 Z")
EAR = path("M.300 .108 C.288 .078 .262 .052 .226 .040 C.220 .070 .238 .104 .276 .124 Z")
LEG = path("M-.022 .004 C-.008 .012 .012 .012 .024 .002 C.026 -.040 .014 -.080 .012 -.122 L.017 -.143 C.011 -.150 -.011 -.150 -.017 -.143 L-.012 -.122 C-.010 -.082 -.020 -.040 -.022 .004 Z")
# ── objects. Every part gets a holder; the holders move ──
root = bpy.data.objects.new('ram', None); S.collection.objects.link(root); root.location = C
def holder(x, y, depth=0, parent=root):                        # a joint at x, y of the ram; depth: towards the camera
    e = bpy.data.objects.new('joint', None); S.collection.objects.link(e); e.parent = parent; e.location = (x * K, -depth, y * K); e.rotation_mode = 'YXZ'; return e
part = ['frame']
def PART(name): part[0] = name
def slab(name, lines, mat, joint, about, thick=.0085, round_=.0075):       # a poured piece: flat in the middle, round at the edge. about: the joint's place in the ram
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = max(0, thick - round_); cu.bevel_depth = round_; cu.bevel_resolution = 7; cu.offset = -round_
    for L in lines:
        sp = cu.splines.new('POLY'); sp.points.add(len(L) - 1); sp.use_cyclic_u = True
        for q, (x, y) in zip(sp.points, L): q.co = ((x - about[0]) * K, (y - about[1]) * K, 0, 1)
    tmp = bpy.data.objects.new(name, cu); S.collection.objects.link(tmp); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(tmp)
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.materials.clear(); me.materials.append(mat); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); o.parent = joint; o.rotation_euler = (math.pi / 2, 0, 0); o['part'] = part[0]; return o
def wire(points, r, mat, parent=root, taper=None, cyclic=False):           # points: x, y of the ram, depth
    cu = bpy.data.curves.new('wire', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; sp = cu.splines.new('NURBS' if len(points) > 3 else 'POLY'); sp.points.add(len(points) - 1); sp.use_cyclic_u = cyclic; sp.use_endpoint_u = True; sp.order_u = 4; sp.resolution_u = 6
    for i, (q, p) in enumerate(zip(sp.points, points)): q.co = (p[0] * K, -(p[2] if len(p) > 2 else 0), p[1] * K, 1); q.radius = taper(i / (len(points) - 1)) if taper else 1
    o = bpy.data.objects.new('wire', cu); cu.materials.append(mat); S.collection.objects.link(o); o.parent = parent; o['part'] = part[0]; return o
mats = dict(red=glass('red', RED), coral=glass('coral', CORAL), wine=glass('wine', WINE), rose=glass('rose', ROSE), smoke=glass('smoke', SMOKE), amber=opal('amber', AMBER, (.90, .50, .13)), white=opal('white', (.95, .95, .95), (.93, .90, .84)), blue=glass('blue', BLUE, figure=os.path.abspath('glass/emblem.png')))
TUFTS = []; WIRE = .0030
wire([(*polar(.1300, i / 40 * TAU), 0) for i in range(40)], WIRE * 1.15, BRASS, cyclic=True)                                 # the ring that carries everything
CURLS = [(polar(d, a * D), r, col, way, z) for a, d, r, col, way, z in [(113, .252, .054, 'red', -1, -.030), (149, .256, .056, 'coral', 1, -.030), (185, .262, .054, 'red', -1, -.030), (221, .246, .052, 'wine', 1, -.030), (78, .244, .048, 'wine', 1, -.030), (173, .312, .036, 'rose', 1, -.040),
    (62, .196, .067, 'red', 1, .012), (95, .200, .072, 'coral', -1, -.010), (131, .202, .075, 'red', 1, .012), (167, .202, .074, 'wine', -1, -.010), (203, .202, .075, 'coral', 1, .012), (239, .200, .072, 'red', -1, -.010), (274, .196, .068, 'wine', 1, .012), (308, .196, .068, 'coral', -1, -.010), (341, .195, .067, 'red', 1, .012), (18, .190, .060, 'rose', -1, -.010)]]
def coil(r, rod, way, to):                                     # a glass rod wound up like wool, its thick end towards the ring
    turns = (r - rod) / (2.10 * rod); n = int(turns * 40); out = []
    for k in range(n + 1):
        t = k / n; q = rod * .55 + (r - rod * 1.55) * t; a = to + way * (t - 1) * turns * TAU; out.append((q * math.cos(a), q * math.sin(a), 0))
    return out
for i, ((x, y), r, col, way, z) in enumerate(CURLS):
    a = math.atan2(y, x); d = math.hypot(x, y); near = d - r * .97; PART(f'curl{i:02d}'); j = holder(*polar(max(.131, near), a), depth=z); rod = r * .155; P = coil(r, rod, way, a + math.pi); wire([(px + x - polar(max(.131, near), a)[0], py + y - polar(max(.131, near), a)[1], 0) for px, py, _ in P], rod * K * .985, mats[col], j, taper=lambda t: min(1, .62 + t * 1.6) * (1 if t < .985 else .82)); TUFTS.append((j, a, i))
    PART('frame'); wire([(*polar(.130, a), 0), (*polar(max(.134, near + .006), a), z)], WIRE * .62, BRASS)
PART('emblem'); E = holder(0, .1300); slab('emblem', [circle(.1170)], mats['blue'], E, (0, .13), .0085, .0055); bpy.data.objects['emblem'].location = (0, 0, 0)
wire([(0, .001, 0), (0, -.0135, 0)], WIRE * .7, BRASS, E); PART('frame')
NECK = holder(.196, .118, .012); hp = lambda t: polar(.0900 * (1 - t) ** .72 + .0105, (58 + 540 * t) * D, .250, .186)
wire([(.110, .069, 0), (.150, .092, .006), (.196, .118, .012)], WIRE, BRASS); PART('head'); wire([(0, 0, 0), (.030, .030, 0), (.054, .068, 0)], WIRE, BRASS, NECK)
slab('head', [HEAD], mats['smoke'], NECK, (.196, .118)); eye = slab('eye', [circle(.0125, .376, .188, 40)], mats['white'], NECK, (.196, .118), .006, .0055); eye.location.y = -.0100; pup = slab('pupil', [circle(.0060, .379, .187, 32)], metal('pupil', (.02, .015, .02), .15), NECK, (.196, .118), .004, .0035); pup.location.y = -.0165; slab('ear', [EAR], mats['wine'], NECK, (.196, .118), .006, .0055); bpy.data.objects['ear'].location.y = -.020
wire([((hp(i / 180)[0] - .196), (hp(i / 180)[1] - .118), .024 + .030 * (i / 180)) for i in range(181)], .0168, mats['amber'], NECK, taper=lambda t: (.98 * (1 - t) ** .62 + .10) * (1 + .055 * math.sin(t ** .8 * 150)) * min(1, .55 + t * 30))
LEGS = []; PART('frame'); wire([(-.150, -.146, 0), (-.10, -.166, 0), (0, -.172, 0), (.10, -.166, 0), (.150, -.146, 0)], WIRE, BRASS); wire([(-.076, -.106, 0), (-.084, -.168, 0)], WIRE, BRASS); wire([(.076, -.106, 0), (.084, -.168, 0)], WIRE, BRASS)
for i, (x, d) in enumerate([(-.118, .014), (-.060, -.014), (.066, .014), (.122, -.014)]): y = -.158 - .012 * (1 - abs(x) / .15); PART(f'leg{i}'); j = holder(x, y, d); slab('leg', [[(p[0], p[1] - .012) for p in LEG]], mats['smoke'], j, (0, 0)); wire([(0, .002, -d), (0, -.004, 0), (0, -.016, 0)], WIRE * .7, BRASS, j); LEGS.append((j, i))
PART('frame'); top = (.060, .262); wire([(.060, .1156, 0), (.060, .20, -.030), (.060, .262, -.030)], WIRE * .8, BRASS); PART('thread'); wire([(*top, -.030), (top[0], 1.4, -.030)], .0011, THREAD)
# ── the wall, the light, what is mirrored in the glass ──
bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, .5), rotation=(math.pi / 2, 0, 0)); wall = bpy.context.object; m = bpy.data.materials.new('wall'); n, l = nodes(m); o = n.new('ShaderNodeOutputMaterial'); p = n.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value = .92; p.inputs['Specular IOR Level'].default_value = .15; tc = n.new('ShaderNodeTexCoord')
a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 95; a.inputs['Detail'].default_value = 5; b = n.new('ShaderNodeTexNoise'); b.inputs['Scale'].default_value = 9; b.inputs['Detail'].default_value = 3
for q in (a, b): l.new(tc.outputs['Object'], q.inputs['Vector'])
bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .22; bu.inputs['Distance'].default_value = .0022; l.new(a.outputs['Fac'], bu.inputs['Height']); bu2 = n.new('ShaderNodeBump'); bu2.inputs['Strength'].default_value = .20; bu2.inputs['Distance'].default_value = .012; l.new(b.outputs['Fac'], bu2.inputs['Height']); l.new(bu.outputs[0], bu2.inputs['Normal']); l.new(bu2.outputs[0], p.inputs['Normal'])
p.inputs['Base Color'].default_value = (.80, .775, .735, 1); l.new(p.outputs[0], o.inputs['Surface']); wall.data.materials.append(m)
la = bpy.data.lights.new('lamp', 'SPOT'); la.energy = 330; la.color = (1, .95, .88); la.shadow_soft_size = .0045; la.spot_size = 62 * D; la.spot_blend = .95; lo = bpy.data.objects.new('lamp', la); S.collection.objects.link(lo); lo.location = LAMP; lo.rotation_euler = (Vector((.10, 0, .47)) - LAMP).to_track_quat('-Z', 'Y').to_euler()
def panel(loc, target, w, h, power, color=(1, 1, 1)):          # seen only in the glass and the brass
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc); e = bpy.context.object; e.scale = (w, h, 1); e.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); q = bpy.data.materials.new('panel'); n, l = nodes(q); o = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (*color, 1); em.inputs[1].default_value = power; l.new(em.outputs[0], o.inputs[0]); e.data.materials.append(q); e.visible_diffuse = False; e.visible_shadow = False; e.visible_camera = False; q.cycles.emission_sampling = 'NONE'; return e
for dx in (-.40, .40):
    for dz in (-.44, .44): panel((-2.0 + dx * .8, -2.5 + dx * -.5, 1.75 + dz), C, .72, .78, 11, (.95, .98, 1))          # a window with four panes
panel((2.4, -2.0, .5), C, .45, 2.8, 5, (1, .90, .76)); panel((0, -1.4, -1.5), C, 3, 1.2, 1.2, (1, .95, .9))
W = bpy.data.worlds.new('w'); S.world = W; n, l = nodes(W); o = n.new('ShaderNodeOutputWorld'); bg = n.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.80, .87, 1.0, 1); bg.inputs[1].default_value = .17; l.new(bg.outputs[0], o.inputs[0])
cam = bpy.data.cameras.new('c'); cam.type = 'PERSP'; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24; cam.lens = 24 * ZC; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); co.location = (0, -ZC, .5); co.rotation_euler = (math.pi / 2, 0, 0); S.camera = co
# ── the wind: whole turns within the loop, so its end meets its beginning ──
random.seed(3); ph = [[random.random() * TAU for _ in range(4)] for _ in range(24)]
def pose(f):
    t = f / N * TAU; w = lambda k, p=0: math.sin(k * t + p); gust = .72 + .28 * w(1, .6) + .16 * w(2, 2.1)
    root.rotation_euler = (1.2 * D * w(3, .4), 1.5 * D * w(4, 1.2), (8.5 * w(1) + 4.5 * w(3, 1.1)) * D)
    for j, a, i in TUFTS:                                       # each tuft trembles on its stem, one after the other round the body
        q = (13 * w(6, -i * .72) + 9 * w(9, ph[i][0]) + 8 * w(4, ph[i][1])) * gust * D; j.rotation_mode = 'QUATERNION'; ax = Vector((math.cos(a), 0, math.sin(a))); j.rotation_quaternion = Matrix.Rotation(q, 4, ax).to_quaternion() @ Matrix.Rotation(3.2 * D * w(5, -i * .72 + 1) * gust, 4, 'Y').to_quaternion()
    E.rotation_euler = (3 * D * w(5, .3), 0, (6 * w(2, .9) + 3 * w(5, 2.2)) * D)
    NECK.rotation_euler = (0, (5.5 * w(3, 2.4) + 2.2 * w(7, .5)) * D, (7 * w(2, 2.0) + 4 * w(5, .8)) * D)
    for j, i in LEGS: s = w(8, [0, math.pi, math.pi * .92, -.12][i]); j.rotation_euler = (2 * D * w(7, i), (11.5 * s + 2.5 * w(5, ph[i + 10][0])) * gust * D, (9 * w(4, ph[i + 10][1]) + 6 * w(7, ph[i + 10][2])) * D)
S.cycles.samples = SPP; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .02; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 10; S.cycles.transmission_bounces = 10; S.cycles.transparent_max_bounces = 24; S.cycles.diffuse_bounces = 1; S.cycles.caustics_reflective = False; S.cycles.caustics_refractive = False; R.engine = 'CYCLES'; S.cycles.blur_glossy = .3; S.cycles.sample_clamp_indirect = 6
R.threads_mode = 'FIXED' if os.environ.get('TH') else 'AUTO'; R.threads = int(os.environ.get('TH', 4)); R.resolution_x, R.resolution_y, R.resolution_percentage = 1920, 1080, PCT; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGB'; R.use_persistent_data = True; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = 0; R.film_transparent = False
import time, json
if MODE == 'scene':
    for f in range(F0, F1 + 1, STEP):
        name = f'{OUT}/{f:04d}.png'
        if os.path.exists(name): continue
        a = time.time(); pose(f); S.frame_set(1); bpy.context.view_layer.update(); R.filepath = os.path.abspath(name); bpy.ops.render.render(write_still=True); print('frame', f, round(time.time() - a, 1), 's', flush=True)
    sys.exit()
# ── the parts one by one: name, joint, axis, angles, middle and size in the ram ──
PARTS = [(f'curl{i:02d}', j, a, [q * 5 for q in range(-7, 8)], CURLS[i][0], (CURLS[i][1] * 2.22,) * 2) for j, a, i in TUFTS]
PARTS += [('emblem', E, math.pi / 2, [q * 3 for q in range(-6, 7)], (0, 0), (.256, .256)), ('head', NECK, math.pi / 2, [q * 3 for q in range(-5, 6)], (.300, .163), (.336, .290)), ('leg0', LEGS[0][0], math.pi / 2, [q * 4 for q in range(-4, 5)], (-.118, -.158 - .012 * (1 - .118 / .15) - .078), (.070, .180)), ('frame', root, math.pi / 2, [0], (-.030, .035), (.62, .50))]
def only(name):
    for o in bpy.data.objects:
        if 'part' in o: o.hide_render = o['part'] != name
def backdrop(v):
    m = bpy.data.materials.new('back'); n, l = nodes(m); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*v, 1); l.new(e.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE'; return m
root.rotation_euler = (0, 0, 0); cam.type = 'ORTHO'; S.cycles.adaptive_threshold = .01; R.resolution_percentage = 100
def view(mid, size, scale):
    w, h = (int(math.ceil(q * scale / 2)) * 2 for q in size); R.resolution_x, R.resolution_y = w, h; cam.sensor_fit = 'HORIZONTAL'; cam.ortho_scale = w / scale * K if w >= h else w / scale * K; co.location = (C.x + mid[0] * K, -ZC, C.z + mid[1] * K); return w, h
if MODE == 'bake':
    want = sys.argv[3].split(','); S.cycles.samples = int(sys.argv[4]) if len(sys.argv) > 4 else 48; os.makedirs(OUT, exist_ok=True); white, black = backdrop((.86, .83, .78)), backdrop((0, 0, 0)); info = {}
    for name, j, a, angles, mid, size in PARTS:
        if not any(name.startswith(w) for w in want): continue
        only(name); t0 = time.time(); w, h = view(mid, size, 1125); ax = Vector((math.cos(a), 0, math.sin(a)))
        for k, q in enumerate(angles):
            j.rotation_mode = 'QUATERNION'; j.rotation_quaternion = Matrix.Rotation(q * D, 4, ax).to_quaternion()
            for tag, mt in (('a', white), ('b', black)):
                f = f'{OUT}/{name}_{k:02d}_{tag}.png'
                if os.path.exists(f): continue
                wall.data.materials[0] = mt; R.filepath = os.path.abspath(f); bpy.ops.render.render(write_still=True)
        j.rotation_quaternion = (1, 0, 0, 0); print(name, w, h, len(angles), round(time.time() - t0, 1), 's', flush=True)
if MODE == 'light':                                            # what each part lets through, seen straight from the front; linear, 1.0 = .7
    os.makedirs(OUT, exist_ok=True); wall.data.materials[0] = backdrop((.7, .7, .7)); W.node_tree.nodes['Background'].inputs[1].default_value = 0; la.energy = 0; S.view_settings.view_transform = 'Raw'; R.image_settings.color_depth = '16'; S.cycles.samples = 32
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith('panel'): o.hide_render = True
    for m in bpy.data.materials:
        for q in m.node_tree.nodes:
            if q.type == 'MIX_SHADER' and q.inputs[0].links and q.inputs[0].links[0].from_node.type == 'LIGHT_PATH': m.node_tree.links.remove(q.inputs[0].links[0]); q.inputs[0].default_value = 1
    dark = backdrop((0, 0, 0)); 
    for o in bpy.data.objects:
        if o.type in ('CURVE', 'MESH') and o.data.materials and o.data.materials[0].name.split('.')[0] in ('brass', 'thread', 'pupil'): o.data.materials[0] = dark
    for name, j, a, angles, mid, size in PARTS: only(name); w, h = view(mid, tuple(q * 1.10 for q in size), 1296); R.filepath = os.path.abspath(f'{OUT}/{name}.png'); bpy.ops.render.render(write_still=True); print(name, w, h, flush=True)
json.dump([dict(name=n, joint=[j.location.x / K, j.location.z / K, -j.location.y] if j is not root else [0, 0, 0], axis=a, angles=q, mid=m, size=z) for n, j, a, q, m, z in PARTS] + [dict(name='meta', K=K, ZC=ZC, DIST=DIST, SH=list(SH), LAMP=list(LAMP), C=list(C), legs=[[l.location.x / K, l.location.z / K, -l.location.y] for l, _ in LEGS], top=list(top))], open(f'{OUT}/parts.json', 'w'))
