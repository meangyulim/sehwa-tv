# A record player on a table, seen from straight above. python scene.py <base|arm> <light: sky left right all> <out .exr|.png> <width> <samples> <emblem.svg> <measures of the emblem>
import bpy,os,sys,math
PART,L,OUT,W,N,SVG=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]; pi=math.pi
BW,BX,BY,DR,DY,BXD=[float(v) for v in sys.argv[7].split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=N; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.render.resolution_x=W; S.render.resolution_y=W*9//16 if PART=='base' else W; f=S.render.image_settings; f.file_format='OPEN_EXR'; f.color_depth='16'; f.color_mode='RGB' if PART=='base' else 'RGBA'; S.view_settings.view_transform='Raw'; S.render.film_transparent=PART=='arm'
rgb=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in (1,3,5))
def mat(name,c,rough=.5,metal=0,coat=0,grain=None,aniso=0,speck=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*rgb(c),1); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.12
    tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); t.links.new(tc.outputs['Object'],mp.inputs[0]); n=t.nodes.new('ShaderNodeTexNoise'); t.links.new(mp.outputs[0],n.inputs['Vector']); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=6
    if grain: mp.inputs['Scale'].default_value=grain[0]; r=t.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.32; e[1].position=.68; e[0].color=(*rgb(grain[1]),1); e[1].color=(*rgb(c),1); t.links.new(n.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],p.inputs['Base Color'])
    if speck: mp.inputs['Scale'].default_value=(speck,)*3; b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.12; b.inputs['Distance'].default_value=.001; t.links.new(n.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],p.inputs['Normal'])
    if aniso: p.inputs['Anisotropic'].default_value=aniso; tg=t.nodes.new('ShaderNodeTangent'); tg.direction_type='RADIAL'; tg.axis='Z'; t.links.new(tg.outputs[0],p.inputs['Tangent'])
    return m
def add(o,m,bev=0,seg=4,smooth=True):
    o.data.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.harden_normals=False
    if smooth: o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def slab(x0,x1,y0,y1,z,h,r,m,bev=.003):                             # a board with round corners
    v=[]; 
    for cx,cy,a0 in ((x1-r,y1-r,0),(x0+r,y1-r,pi/2),(x0+r,y0+r,pi),(x1-r,y0+r,3*pi/2)): v+=[(cx+r*math.cos(a0+i*pi/2/12),cy+r*math.sin(a0+i*pi/2/12)) for i in range(13)]
    n=len(v); me=bpy.data.meshes.new('s'); me.from_pydata([(x,y,z) for x,y in v]+[(x,y,z+h) for x,y in v],[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]); o=bpy.data.objects.new('s',me); S.collection.objects.link(o); return add(o,m,bev)
def disc(x,y,z,r,h,m,bev=.0015,n=160): bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=(x,y,z+h/2)); return add(bpy.context.object,m,bev,3)
def lathe(x,y,prof,m,n=192):
    v=[(r*math.cos(i/n*2*pi),r*math.sin(i/n*2*pi),z) for r,z in prof for i in range(n)]; fc=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(prof)-1) for i in range(n)]; me=bpy.data.meshes.new('l'); me.from_pydata(v,[],fc); o=bpy.data.objects.new('l',me); o.location=(x,y,0); S.collection.objects.link(o); return add(o,m)
def tube(pts,r,m):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.use_fill_caps=True; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=3; c.resolution_u=24
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    c.materials.append(m); o=bpy.data.objects.new('t',c); S.collection.objects.link(o); return o
steel=mat('steel','#d9d9d6',.22,1); dark=mat('dark','#1d1f22',.35,coat=.3); brass=mat('brass','#d8ab58',.25,1); cream=mat('cream','#efe9dc',.38,coat=.25,speck=500); rubber=mat('rubber','#26282b',.75)
if PART=='base':
    table=mat('table','#b9d6d2',.75,speck=60); bpy.ops.mesh.primitive_plane_add(size=3,location=(0,0,0)); bpy.context.object.data.materials.append(table)
    wal=mat('walnut','#8a5532',.42,coat=.25,grain=((3,60,60),'#5a321c')); slab(-.325,.855,-.300,.222,0,.055,.026,wal,.004); slab(-.313,.843,-.288,.210,.0545,.004,.016,cream,.0012)
    CX,CY=-.045,-.039; lathe(CX,CY,[(0,.058),(.2475,.058),(.2495,.060),(.2495,.070),(.2475,.072),(0,.072)],steel); [disc(CX+.2486*math.cos(a),CY+.2486*math.sin(a),.0645,.0011,.003,dark,0,10) for a in [i*2*pi/150 for i in range(150)]]
    vin=mat('vinyl','#0b0b0d',.26,aniso=.88); disc(CX,CY,.072,.2385,.003,vin,.0009,256); disc(CX,CY,.0751,.0815,.0004,mat('label','#ffffff',.7),0); disc(CX,CY,.0751,.0032,.009,steel,.0016,40)
    # where the arm stands, its rest
    disc(.300,.120,.0585,.042,.006,steel,.002); disc(.300,.120,.0645,.030,.004,dark,.001)
    # sleeve
    slab(-.822,-.362,-.268,.192,0,.007,.0015,mat('sleeve','#ffffff',.8),.0006)
    # two meters, knobs, a lamp
    for x in (.470,.675): slab(x,x+.140,.018,.116,.0580,.0075,.008,dark,.002); slab(x+.006,x+.134,.024,.110,.0655,.0006,.004,mat('face'+str(x),'#ffffff',.6),0)
    for x,r in ((.500,.030),(.610,.030),(.745,.040)): lathe(x,-.120,[(r+.006,.0585),(r+.006,.0600),(r+.002,.0605),(r,.0615),(r*.96,.082),(r*.90,.0845),(0,.0845)],steel if r<.035 else brass); bpy.ops.mesh.primitive_cube_add(size=1,location=(x+r*.42*math.cos(2.2-x*3),-.120+r*.42*math.sin(2.2-x*3),.0850)); o=bpy.context.object; o.scale=(r*.62,.0022,.0014); o.rotation_euler.z=2.2-x*3; o.data.materials.append(dark)
    disc(.820,.185,.0585,.0052,.003,dark,.001,40)
    # emblem of brass on the table
    import addon_utils,numpy as np,mathutils as mu
    r,y=.100,.355; addon_utils.enable('io_curve_svg'); bpy.ops.import_curve.svg(filepath=SVG); got=[o for o in S.objects if o.type=='CURVE']; bpy.context.view_layer.update(); pts=np.array([o.matrix_world@mu.Vector(p.co) for o in got for s in o.data.splines for p in s.bezier_points]); lo,hi=pts.min(0),pts.max(0); k=(2*r*BW)/(hi[0]-lo[0])
    for i,o in enumerate(got):
        tall=(max(q[1] for q in o.bound_box)-min(q[1] for q in o.bound_box))*o.scale.y*k; o.data.dimensions='2D'; o.scale=[q*k for q in o.scale]; o.location=((o.location.x-(lo[0]+hi[0])/2)*k+BX*r-.0157,(o.location.y-(lo[1]+hi[1])/2)*k+y+BY*r,.006); c=o.data; c.extrude=.005/o.scale.x; c.bevel_depth=.0012/o.scale.x; c.bevel_resolution=2; c.fill_mode='BOTH'; c.materials.clear(); c.materials.append(brass)
        if tall<.045: c.bevel_depth=0; c.extrude=.0016/o.scale.x; o.location.z=.0026+i*.00008   # the strokes of the two letters are thin and one by one, or they run together
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.0026,major_segments=160,minor_segments=16,location=(-.0157,y,.006)); bpy.context.object.scale.z=2; add(bpy.context.object,brass); disc(-.0157,y+DY*r,0,r*DR,.011,brass,.002,96)
else:                                                               # the arm lies along −x from its pivot in the middle
    A=.3700; tube([(.085,0,.030),(.02,0,.030),(-.05,0,.030),(-.16,.004,.030),(-.27,.012,.028),(-A+.055,.006,.024),(-A+.040,0,.022)],.0043,steel); disc(0,0,.004,.0195,.030,dark,.003); disc(0,0,.034,.0125,.006,steel,.002)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.0205,depth=.040,location=(.075,0,.030),rotation=(0,pi/2,0)); add(bpy.context.object,steel,.003); bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.0207,depth=.006,location=(.062,0,.030),rotation=(0,pi/2,0)); add(bpy.context.object,dark,.001)
    o=slab(-.034,.030,-.0105,.0105,0,.009,.004,dark,.002); o.location=(-A+.012,-.0035,.016); o.rotation_euler.z=.36; o=slab(-.006,.006,-.004,.016,0,.002,.002,steel,.0006); o.location=(-A+.002,.006,.026); o.rotation_euler.z=.36; bpy.ops.mesh.primitive_cube_add(size=1,location=(-A+.004,-.0065,.0262)); o=bpy.context.object; o.scale=(.022,.0025,.0012); o.rotation_euler.z=.36; o.data.materials.append(mat('mark','#e8662a',.5))
import mathutils as mu
def area(p,to,sx,sy,power): l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.energy=power; l.size=sx; l.size_y=sy; o=bpy.data.objects.new('a',l); o.location=p; o.rotation_euler=(mu.Vector(to)-mu.Vector(p)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
def sun(s): l=bpy.data.lights.new('s','SUN'); l.energy=3.0; l.angle=.05; o=bpy.data.objects.new('s',l); o.rotation_euler=(mu.Vector((0,0,0))-mu.Vector((s*1.2,.9,1.5))).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); area((s*1.6,.9,1.9),(0,0,0),.7,.7,14)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value={'sky':1.,'all':.55}.get(L,0)
if L in('left','all'): sun(-1)
if L=='right': sun(1)
cc=bpy.data.cameras.new('c'); cc.type='ORTHO'; cc.ortho_scale=1.77778 if PART=='base' else .84; cam=bpy.data.objects.new('c',cc); cam.location=(0,0,3); S.collection.objects.link(cam); S.camera=cam
if PART=='arm': cam.location=(-.12,0,3)
S.render.filepath=OUT
if os.environ.get('PART'): R_=S.render; R_.use_border=True; R_.border_min_x,R_.border_max_x,R_.border_min_y,R_.border_max_y=[float(v) for v in os.environ['PART'].split(',')]   # only this part of the picture
bpy.ops.render.render(write_still=True)
