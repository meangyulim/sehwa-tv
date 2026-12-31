# A clock of rolling beads on a wall, seen straight from the front. python scene.py <light: sky left right> <out .exr> <width> <samples> <emblem.svg> <measures of the emblem> <font .ttf>
import bpy,os,sys,math
import mathutils as mu
L,OUT,W,N,SVG=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; pi=math.pi
BW,BX,BY,DR,DY,BXD=[float(v) for v in sys.argv[6].split(',')]; FONT=sys.argv[7]
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=N; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.render.resolution_x=W; S.render.resolution_y=W*9//16; f=S.render.image_settings; f.file_format='OPEN_EXR'; f.color_depth='16'; f.color_mode='RGB'; S.view_settings.view_transform='Raw'
rgb=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in (1,3,5))
def mat(name,c,rough=.5,metal=0,coat=0,grain=None,bump=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*rgb(c),1); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat
    tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); t.links.new(tc.outputs['Object'],mp.inputs[0]); n=t.nodes.new('ShaderNodeTexNoise'); t.links.new(mp.outputs[0],n.inputs['Vector']); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=7; n.inputs['Roughness'].default_value=.6
    if grain: mp.inputs['Scale'].default_value=grain[0]; r=t.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.30; e[1].position=.70; e[0].color=(*rgb(grain[1]),1); e[1].color=(*rgb(c),1); t.links.new(n.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],p.inputs['Base Color'])
    if bump: mp.inputs['Scale'].default_value=(bump,)*3; b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.004; t.links.new(n.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],p.inputs['Normal'])
    return m
oak=mat('oak','#d9ab72',.45,coat=.15,grain=((5,70,70),'#b57f48')); wal=mat('walnut','#7a4a2c',.42,coat=.2,grain=((60,5,60),'#4f2d19')); brass=mat('brass','#d8a94e',.25,1); wall=mat('wall','#ece4d6',.9,bump=9); glass=None
def obj(me,m,bev=0,smooth=False):
    o=bpy.data.objects.new('o',me); S.collection.objects.link(o); me.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def strip(pts,d0,d1,m,z0=0,z1=.034,bev=.0022):                       # a rail that follows the ball: from d0 to d1 under its middle
    n=len(pts); nor=[]
    for i in range(n): a,b=pts[max(0,i-1)],pts[min(n-1,i+1)]; t=mu.Vector((b[0]-a[0],b[1]-a[1])); t.normalize(); nor.append((t.y,-t.x))
    v=[]; 
    for z in (z0,z1):
        for d in (d0,d1): v+=[(p[0]-q[0]*d,p[1]-q[1]*d,z) for p,q in zip(pts,nor)]
    A=lambda k,i:k*n+i; fc=[]
    for i in range(n-1): fc+=[(A(0,i),A(0,i+1),A(1,i+1),A(1,i)),(A(2,i),A(3,i),A(3,i+1),A(2,i+1)),(A(0,i),A(2,i),A(2,i+1),A(0,i+1)),(A(1,i),A(1,i+1),A(3,i+1),A(3,i))]
    fc+=[(A(0,0),A(1,0),A(3,0),A(2,0)),(A(0,n-1),A(2,n-1),A(3,n-1),A(1,n-1))]; me=bpy.data.meshes.new('r'); me.from_pydata(v,[],fc); return obj(me,m,bev,True)
R=.0205; ROWS=[.128,-.030,-.198]; line=lambda k,x:ROWS[k]+.024*(x+.78)
def path(k):                                                        # the same way as in themes/marble/index.html: from the pipe to the first seat and out on the left
    p=[(.80-.045+.045*math.cos(a),line(k,.755)+.045-.045*math.sin(a)) for a in [i/16*pi/2 for i in range(17)]]
    x=.755; loop=k==1
    while x>-1.0:
        x-=.004
        if loop and x<=.36:
            c=(.36,line(1,.36)+.038); p+=[(c[0]-.038*math.sin(a),c[1]-.038*math.cos(a)) for a in [i/64*2*pi for i in range(65)]]; loop=False; continue
        y=line(k,x)
        if k==2 and .02<x<.62: y+=.024*math.sin((x-.02)/.60*3*pi)**2
        p.append((x,y))
    return p
bpy.ops.mesh.primitive_plane_add(size=3); bpy.context.object.data.materials.append(wall)
for k in range(3):
    P=path(k)
    if k==1:                                                        # the loop stands a little before the rail so that both can be seen
        i=next(i for i,p in enumerate(P) if p[0]<=.3601); a,b,c=P[:i],P[i:i+65],P[i+65:]; strip([q for q in a if True]+c,R,R+.0125,oak); strip(b[2:-2],R,R+.0085,wal,.004,.040)
    else: strip(P,R,R+.0125,oak)
    for x in (-.62,-.30,.12,.50) if k!=1 else (-.62,-.30,.08,.60):  # brass nails
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=.0042,location=(x,line(k,x)+(.024*math.sin((x-.02)/.60*3*pi)**2 if k==2 and .02<x<.62 else 0)-R-.0062,.0345)); o=bpy.context.object; o.scale.z=.5; o.data.materials.append(brass)
# the board the beads fall along, and the box above it
bpy.ops.mesh.primitive_cube_add(size=1,location=(.80,-.002,.003)); o=bpy.context.object; o.scale=(.066,.37,.006); o.data.materials.append(wal); o.modifiers.new('b','BEVEL').width=.002
bpy.ops.mesh.primitive_cube_add(size=1,location=(.80+R+.0085,-.002,.020)); o=bpy.context.object; o.scale=(.0085,.37,.040); o.data.materials.append(oak); o.modifiers.new('b','BEVEL').width=.0018
bpy.ops.mesh.primitive_cube_add(size=1,location=(.80,.188,.034)); o=bpy.context.object; o.scale=(.095,.038,.068); o.data.materials.append(wal); b=o.modifiers.new('b','BEVEL'); b.width=.004; b.segments=3
# the cradle for the seconds
C=[(.150*u,-.392+.34-math.sqrt(.34**2-(.150*u)**2)) for u in [1.22-i/60*2.44 for i in range(61)]]; strip(C,R,R+.0125,oak)
# a bell over the first rail
prof=[(0,.040),(.006,.040),(.012,.036),(.016,.026),(.019,.012),(.024,.002),(.029,-.003),(.0285,-.0055),(.024,-.004)]; n=96; v=[(r*math.cos(i/n*2*pi),h,r*math.sin(i/n*2*pi)) for r,h in prof for i in range(n)]; me=bpy.data.meshes.new('b'); me.from_pydata(v,[],[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(len(prof)-1) for i in range(n)]); o=obj(me,brass,0,True); o.location=(.46,line(0,.46)+.030,.030)
# numbers of brass under the seats
def text(s,x,y,size): c=bpy.data.curves.new('t','FONT'); c.font=F; c.body=s; c.size=size; c.align_x='CENTER'; c.extrude=.0012; c.bevel_depth=.0004; c.materials.append(wal); o=bpy.data.objects.new('t',c); o.location=(x,y,.0016); S.collection.objects.link(o)
F=bpy.data.fonts.load(FONT); ST=.0505
for i in range(12): text(str(i+1),-.78+i*ST,line(0,-.78+i*ST)-.077,.030)
for i in range(11): text(str((i+1)*5),-.78+i*ST,line(1,-.78+i*ST)-.077,.030)
for i in range(4): text(str(i+1),-.78+i*ST,line(2,-.78+i*ST)-.077,.030)
# stops at the first seats
for k in range(3): bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.0045,depth=.042,location=(-.78-R-.0050,line(k,-.80)-.002,.021)); o=bpy.context.object; o.data.materials.append(brass); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
import addon_utils,numpy as np
r,y=.100,.355; addon_utils.enable('io_curve_svg'); before=set(S.objects); bpy.ops.import_curve.svg(filepath=SVG); got=[o for o in S.objects if o.type=='CURVE' and o not in before]; bpy.context.view_layer.update(); pts=np.array([o.matrix_world@mu.Vector(p.co) for o in got for s in o.data.splines for p in s.bezier_points]); lo,hi=pts.min(0),pts.max(0); k=(2*r*BW)/(hi[0]-lo[0])
for i,o in enumerate(got):
    tall=(max(q[1] for q in o.bound_box)-min(q[1] for q in o.bound_box))*o.scale.y*k; o.data.dimensions='2D'; o.scale=[q*k for q in o.scale]; o.location=((o.location.x-(lo[0]+hi[0])/2)*k+BX*r-.0157,(o.location.y-(lo[1]+hi[1])/2)*k+y+BY*r,.006); c=o.data; c.extrude=.005/o.scale.x; c.bevel_depth=.0012/o.scale.x; c.bevel_resolution=2; c.fill_mode='BOTH'; c.materials.clear(); c.materials.append(wal)
    if tall<.045: c.bevel_depth=0; c.extrude=.0016/o.scale.x; o.location.z=.0026+i*.00008   # the strokes of the two letters are thin and one by one, or they run together
bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.0026,major_segments=160,minor_segments=16,location=(-.0157,y,.006)); o=bpy.context.object; o.scale.z=2; o.data.materials.append(brass); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r*DR,depth=.011,location=(-.0157,y+DY*r,.0055)); o=bpy.context.object; o.data.materials.append(wal); o.modifiers.new('b','BEVEL').width=.0015
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=1. if L=='sky' else 0
if L!='sky': s=-1 if L=='left' else 1; l=bpy.data.lights.new('s','SUN'); l.energy=3.1; l.angle=.045; o=bpy.data.objects.new('s',l); o.rotation_euler=(mu.Vector((0,0,0))-mu.Vector((s*.95,1.05,2.0))).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
cc=bpy.data.cameras.new('c'); cc.type='ORTHO'; cc.ortho_scale=1.77778; cam=bpy.data.objects.new('c',cc); cam.location=(0,0,3); S.collection.objects.link(cam); S.camera=cam; S.render.filepath=OUT
if os.environ.get('PART'): R_=S.render; R_.use_border=True; R_.border_min_x,R_.border_max_x,R_.border_min_y,R_.border_max_y=[float(v) for v in os.environ['PART'].split(',')]   # only this part of the picture
bpy.ops.render.render(write_still=True)
