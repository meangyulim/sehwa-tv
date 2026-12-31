# The yard of a wooden house, seen from the hall through its open doors. python scene.py <light: sky left noon right lamp up> <out .exr> <width> <samples> [twigs.json]
# The picture: one unit is its height, 4.4 m at the doors (y=0); the camera stands 7 m before them. x to the right, y away from us, z up; the floor of the hall is z=0, the yard lies half a metre lower
import bpy,os,sys,math,random,json
import mathutils as mu
L,OUT,W,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); pi=math.pi; H=4.4; D=7.; EYE=.285*H
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=N; S.cycles.use_denoising=L!='up'; S.cycles.max_bounces=6; S.cycles.diffuse_bounces=4; S.cycles.sample_clamp_indirect=4; S.render.film_transparent=True; S.render.resolution_x=W; S.render.resolution_y=W*9//16; f=S.render.image_settings; f.file_format='OPEN_EXR'; f.color_depth='16'; f.color_mode='RGBA'; S.view_settings.view_transform='Raw'
rgb=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in (1,3,5)); INSIDE=set()
def mat(name,c,rough=.5,coat=0,grain=None,bump=0,strength=.35,inside=False):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*rgb(c),1); p.inputs['Roughness'].default_value=rough; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.25
    if L=='up':                                                     # how far a face looks to the sky; nothing for what stands under the roof
        t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs[0]); g=t.nodes.new('ShaderNodeNewGeometry'); s=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Normal'],s.inputs[0])
        if inside: e.inputs[0].default_value=(0,0,0,1)
        else: v=t.nodes.new('ShaderNodeCombineXYZ'); t.links.new(s.outputs[2],v.inputs[0]); v.inputs[1].default_value=1; t.links.new(v.outputs[0],e.inputs[0])
        return m
    tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); t.links.new(tc.outputs['Object'],mp.inputs[0]); n=t.nodes.new('ShaderNodeTexNoise'); t.links.new(mp.outputs[0],n.inputs['Vector']); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=7; n.inputs['Roughness'].default_value=.6
    if grain: mp.inputs['Scale'].default_value=grain[0]; r=t.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.30; e[1].position=.70; e[0].color=(*rgb(grain[1]),1); e[1].color=(*rgb(c),1); t.links.new(n.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],p.inputs['Base Color'])
    if bump: mp2=t.nodes.new('ShaderNodeMapping'); t.links.new(tc.outputs['Object'],mp2.inputs[0]); mp2.inputs['Scale'].default_value=(bump,)*3; n2=t.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=1; n2.inputs['Detail'].default_value=6; t.links.new(mp2.outputs[0],n2.inputs['Vector']); b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=strength; b.inputs['Distance'].default_value=.02; t.links.new(n2.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],p.inputs['Normal'])
    return m
WX,WY,WZ=[mat('w'+a,'#8a5a36',.5,.12,(s,'#5c3820'),40,.10,True) for a,s in (('x',(1.2,26,26)),('y',(26,1.2,26)),('z',(26,26,1.2)))]
board=[mat(f'b{i}',c,.34,.35,((22,1.0,22),d),30,.06,True) for i,(c,d) in enumerate((('#8f5d37','#64401f'),('#83532f','#58361c'),('#996741','#6d4626'),('#7a4c2b','#54331b')))]
plaster=mat('plaster','#efe7d8',.95,0,((3,3,3),'#e4d9c6'),18,.22,True); soil=mat('soil','#cdb898',.95,0,((1.1,1.1,1.1),'#b9a180'),7,.6); stone=mat('stone','#a8a39a',.85,0,((5,5,5),'#837f78'),9,.7); tile=mat('tile','#4a4f55',.55,.1,((9,9,9),'#363b41'),14,.3); jar=mat('jar','#5a3420',.22,.6,((3,3,9),'#41230f'),6,.12); bark=mat('bark','#5b4a3e',.9,0,((14,14,5),'#3a2e27'),22,.8); white=mat('white','#f2efe8',.25,.6,inside=True); lacq=mat('lacq','#4a2415',.22,.7,((3,20,20),'#35170c'),0,0,True); lime=mat('lime','#e9dfcd',.95,0,((2,2,2),'#d8cbb4'),12,.3)
def paper():                                                        # paper of mulberry bark: light comes through
    m=mat('paper','#f5ecd9',.9,0,((30,30,30),'#eadfc7'),0,0,True)
    if L=='up': return m
    t=m.node_tree; p=t.nodes['Principled BSDF']; tr=t.nodes.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value=(.90,.82,.68,1); mx=t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.55; t.links.new(p.outputs[0],mx.inputs[1]); t.links.new(tr.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0]); return m
hanji=paper()
def obj(me,m,bev=0,smooth=False):
    o=bpy.data.objects.new('o',me); S.collection.objects.link(o); me.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def box(x0,x1,y0,y1,z0,z1,m,bev=.006):
    v=[(x-(x0+x1)/2,y-(y0+y1)/2,z-(z0+z1)/2) for z in (z0,z1) for y in (y0,y1) for x in (x0,x1)]; me=bpy.data.meshes.new('b'); me.from_pydata(v,[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]); o=obj(me,m,bev); o.location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); return o
def tube(a,b,r,m,n=20,r2=None):
    a,b=mu.Vector(a),mu.Vector(b); d=b-a; bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2); o=bpy.context.object; o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[len(p.vertices)==4 for p in o.data.polygons]); return o
def lathe(prof,m,at,n=64,s=1): v=[(r*s*math.cos(i/n*2*pi),r*s*math.sin(i/n*2*pi),h*s) for r,h in prof for i in range(n)]; me=bpy.data.meshes.new('l'); me.from_pydata(v,[],[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(prof)-1) for i in range(n)]); o=obj(me,m,0,True); o.location=at; return o
R=random.Random(4)
# the hall: floor of boards set between long beams, posts, lintel, the wall above with its members
OX=.612*H; top=.205*H+EYE
for k in range(-3,4): box(k*1.9-.95-.11,k*1.9-.95+.11,-6.9,1.25,-.12,0,WY,.006)
for k in range(-4,4):
    x0,x1=k*1.9+.95+.115,k*1.9+2.85-.115; y=-6.9
    while y<1.2: w=.23+R.random()*.06; b=box(x0,x1,y+.003,min(1.25,y+w-.003),-.10,-.004-R.random()*.003,WX if R.random()<.0 else board[R.randrange(4)],.005); b.data.materials[0]=board[R.randrange(4)]; y+=w
box(-6,6,1.18,1.32,-.20,.012,WX,.01)
for s in (-1,1): tube((s*OX,0,-.1),(s*OX,0,top+.05),.145,WZ,40)
box(-6,6,-.10,.10,top,top+.20,WX,.012); box(-6,6,-.02,.04,top+.2,4.4,plaster,0); box(-6,6,-.07,.07,3.62,3.80,WX,.012); 
for x in (-.166*H,.146*H): box(x-.075,x+.075,-.055,.055,top+.2,3.62,WZ,.01)
box(-6,6,-.09,.11,-.02,.055,WX,.01)                                # sill
# doors: a frame, close upright bars, level bars in three groups
def door(x0,x1):
    z0,z1=.06,top-.005; w=.07; box(x0,x0+w,-.03,.03,z0,z1,WZ); box(x1-w,x1,-.03,.03,z0,z1,WZ); box(x0+w,x1-w,-.03,.03,z0,z0+.11,WX); box(x0+w,x1-w,-.03,.03,z1-w,z1,WX); box(x0+w,x1-w,.006,.0075,z0+.11,z1-w,hanji,0); n=9
    for i in range(1,n): x=x0+w+(x1-x0-2*w)*i/n; box(x-.0085,x+.0085,-.020,.005,z0+.11,z1-w,WZ,.002)
    for g,c in ((.14,3),(.50,5),(.86,3)):
        for j in range(c): z=z0+.11+(z1-z0-w-.11)*g+(j-(c-1)/2)*.062; box(x0+w,x1-w,-.020,.005,z-.0085,z+.0085,WX,.002)
for s in (-1,1): a=[s*(OX+.15),s*(OX+.15+.70),s*(OX+.15+1.40)]; door(min(a[0],a[1]),max(a[0],a[1])); door(min(a[1],a[2]),max(a[1],a[2]))
# a small table with a jar of white porcelain and a cup
tx,ty=0.,-2.75; bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=.25,depth=.022,location=(tx,ty,.285)); bpy.context.object.data.materials.append(lacq); bpy.ops.mesh.primitive_torus_add(major_radius=.247,minor_radius=.011,major_segments=12,minor_segments=10,location=(tx,ty,.300)); bpy.context.object.data.materials.append(lacq)
for i in range(4): a=pi/4+i*pi/2; tube((tx+.17*math.cos(a),ty+.17*math.sin(a),.28),(tx+.215*math.cos(a),ty+.215*math.sin(a),.0),.017,lacq,12,.013)
lathe([(0,0),(.034,0),(.036,.006),(.060,.030),(.078,.062),(.080,.086),(.070,.112),(.048,.132),(.032,.140),(.034,.150),(.030,.150),(.028,.138),(.0,.130)],white,(tx-.06,ty+.03,.297),64); lathe([(0,0),(.018,0),(.020,.008),(.034,.022),(.040,.044),(.037,.044),(.030,.022),(0,.012)],white,(tx+.115,ty-.05,.297),48)
# eaves: rafters under dark boards, seen from below
for i in range(-14,15): x=i*.40+.2; tube((x,.14,2.60),(x,2.15,2.13),.066,WY,18)
o=box(-6,6,-1.03,1.03,-.02,.02,WX,0); o.location=(0,1.17,2.455); o.rotation_euler.x=-math.atan2(.53,2.25); box(-6,6,2.12,2.24,2.18,2.30,WX,.01)
# the yard: sand, a step of stone, stepping stones, the wall with its tiled cap
box(-14,14,1.3,26,-.6,-.5,soil,0); box(-1.1,1.1,1.45,2.05,-.5,-.24,stone,.04)
for x,y,r in ((-.1,4.75,.34),(.35,5.6,.36),(.95,6.5,.33),(1.35,7.5,.36),(2.05,8.4,.34),(2.55,9.4,.33)): bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=20,radius=r,location=(x,y,-.51)); o=bpy.context.object; o.scale=(1.15,.9,.16); o.rotation_euler.z=R.random()*3; o.data.materials.append(stone); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
YW=11.; z=-.5; row=0
while z<.62:
    h=.20+R.random()*.05; x=-9.+R.random()*.2
    while x<9: w=.24+R.random()*.20; box(x+.012,x+w-.012,YW-.05-R.random()*.02,YW+.2,z+.012,z+h-.012,stone,.035); x+=w
    z+=h
box(-9,9,YW,YW+.3,-.5,.62,lime,0); box(-9,9,YW-.03,YW+.33,.62,1.12,lime,.01); 
o=box(-9,9,-.36,.0,-.03,.03,tile,0); o.location=(0,YW-.03,1.22); o.rotation_euler.x=.55; box(-9,9,YW+.08,YW+.24,1.30,1.44,tile,.05)
for i in range(-46,47): x=i*.195; tube((x,YW+.12,1.37),(x,YW-.36,1.075),.055,tile,14)
for i in range(-46,47): x=i*.195+.0975; tube((x,YW-.33,1.08),(x,YW-.37,1.055),.036,tile,12)
# jars on a low terrace
box(-5.4,-2.55,8.6,10.5,-.5,-.34,stone,.05)
J=[(.0,0),(.15,0),(.17,.01),(.27,.14),(.335,.30),(.345,.42),(.31,.56),(.235,.66),(.215,.685),(.235,.70),(.240,.715),(.225,.73),(.24,.745),(.21,.775),(.12,.80),(.05,.808),(.045,.830),(.02,.838),(0,.838)]
for x,y,s in ((-4.75,9.95,1.32),(-3.95,10.05,1.45),(-3.15,9.95,1.22),(-4.45,9.25,.98),(-3.65,9.30,1.05),(-2.98,9.20,.80),(-4.98,8.95,.62),(-4.05,8.88,.60),(-3.42,8.85,.52)): lathe(J,jar,(x,y,-.34),72,s)
# a stone lantern
lx,ly=-1.35,9.2; box(lx-.27,lx+.27,ly-.27,ly+.27,-.5,-.38,stone,.03); tube((lx,ly,-.38),(lx,ly,.22),.095,stone,8); box(lx-.22,lx+.22,ly-.22,ly+.22,.22,.29,stone,.02)
for a in (-1,1):
    for b in (-1,1): box(lx+a*.135-.035,lx+a*.135+.035,ly+b*.135-.035,ly+b*.135+.035,.29,.56,stone,.01)
o=lathe([(0,.0),(.36,.0),(.37,.035),(.20,.13),(.08,.19),(.06,.24),(.085,.28),(.05,.34),(0,.36)],stone,(lx,ly,.56),8); o.rotation_euler.z=pi/8
# an old tree by the wall: twigs reach for points strewn through the crown
rnd=random.Random(11); goal=[]
while len(goal)<900:
    a,b,c=[rnd.random()*2-1 for _ in range(3)]
    if a*a+b*b+c*c<1 and (a*a+b*b+c*c)>.06: goal.append(mu.Vector((2.55+a*2.75,9.3+b*1.5,2.55+c*1.35)))
P=[mu.Vector((3.55,9.7,-.55))]; K=[-1]
for i in range(9): P.append(P[-1]+mu.Vector((-.055-.02*math.sin(i*.9),-.02,.185))); K.append(len(P)-2)
kd=[None]*len(goal); near=[(-1,1e9)]*len(goal)
def note(i):
    for j,q in enumerate(goal):
        if q is not None:
            d=(q-P[i]).length
            if d<near[j][1]: near[j]=(i,d)
for i in range(len(P)): note(i)
for it in range(120):
    pull={}
    for j,q in enumerate(goal):
        if q is None: continue
        i,d=near[j]
        if d<.13: goal[j]=None; continue
        if d>2.4 and it>0: continue
        pull.setdefault(i,mu.Vector((0,0,0))); pull[i]+=(q-P[i]).normalized()
    if not pull or len(P)>4200: break
    for i,v in pull.items(): P.append(P[i]+(v.normalized()+mu.Vector((rnd.random()-.5,rnd.random()-.5,rnd.random()-.4))*.55).normalized()*.085); K.append(i); note(len(P)-1)
load=[0]*len(P); kids=[0]*len(P)
for i in range(len(P)-1,0,-1):
    if not kids[i]: load[i]=1
    load[K[i]]+=load[i]; kids[K[i]]+=1
rad=lambda i:.0052*max(1,load[i])**.52
V=[];F=[];m=7
for i in range(1,len(P)):
    a,b=P[K[i]],P[i]; d=(b-a).normalized(); u=d.orthogonal().normalized(); w=d.cross(u); q=len(V); ra,rb=min(rad(K[i]),rad(i)*1.35),rad(i)
    for c,r in ((a-d*.01,ra),(b+d*.01,rb)): V+=[c+(u*math.cos(k/m*2*pi)+w*math.sin(k/m*2*pi))*r for k in range(m)]
    F+=[(q+k,q+(k+1)%m,q+m+(k+1)%m,q+m+k) for k in range(m)]
me=bpy.data.meshes.new('t'); me.from_pydata(V,[],F); obj(me,bark,0,True)
if len(sys.argv)>5:                                                 # where the thin twigs stand in the picture: x, y, distance
    pr=lambda p:(p.x*D/(p.y+D)/H,(p.z-EYE)*D/(p.y+D)/H,p.y); out=[[round(v,4) for v in pr(P[i])] for i in range(1,len(P)) if rad(i)<.016]; json.dump(out,open(sys.argv[5],'w')); print('twigs',len(out),'of',len(P))
if len(sys.argv)>7:                                                 # the emblem, of walnut in a ring of brass, on the wall
    import addon_utils,numpy as np
    BW,BX,BY,DR,DY,BXD=[float(v) for v in sys.argv[7].split(',')]; r,y=.100,.355; wal=mat('walnut','#5d3822',.4,.2,((60,5,60),'#3c2312'),inside=True); brass=mat('brass','#c99b48',.3,inside=True)
    if L!='up': brass.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
    root=bpy.data.objects.new('e',None); S.collection.objects.link(root); addon_utils.enable('io_curve_svg'); before=set(S.objects); bpy.ops.import_curve.svg(filepath=sys.argv[6]); got=[o for o in S.objects if o.type=='CURVE' and o not in before]; bpy.context.view_layer.update(); pts=np.array([o.matrix_world@mu.Vector(p.co) for o in got for q in o.data.splines for p in q.bezier_points]); lo,hi=pts.min(0),pts.max(0); k=(2*r*BW)/(hi[0]-lo[0]); mine=list(got)
    for i,o in enumerate(got):
        tall=(max(q[1] for q in o.bound_box)-min(q[1] for q in o.bound_box))*o.scale.y*k; o.data.dimensions='2D'; o.scale=[q*k for q in o.scale]; o.location=((o.location.x-(lo[0]+hi[0])/2)*k+BX*r,(o.location.y-(lo[1]+hi[1])/2)*k+BY*r,.006); c=o.data; c.extrude=.005/o.scale.x; c.bevel_depth=.0012/o.scale.x; c.bevel_resolution=2; c.fill_mode='BOTH'; c.materials.clear(); c.materials.append(wal)
        if tall<.045: c.bevel_depth=0; c.extrude=.0016/o.scale.x; o.location.z=.0026+i*.00008                    # the strokes of the two letters are thin, or they run together
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.0026,major_segments=160,minor_segments=16,location=(0,0,.006)); o=bpy.context.object; o.scale.z=2; o.data.materials.append(brass); mine.append(o); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r*DR,depth=.011,location=(0,DY*r,.0055)); o=bpy.context.object; o.data.materials.append(wal); mine.append(o)
    for o in mine: o.parent=root
    root.scale=(H,H,H); root.rotation_euler=(pi/2,0,0); root.location=(-.0157*H,-.02,EYE+y*H)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=1. if L=='sky' else 0
SUN={'left':(-.72,.95,.37),'noon':(.10,.95,1.15),'right':(.72,.95,.33)}
if L in SUN: l=bpy.data.lights.new('s','SUN'); l.energy=3.1; l.angle=.02; o=bpy.data.objects.new('s',l); o.rotation_euler=(-mu.Vector(SUN[L])).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
if L=='lamp':
    for at,e,r in (((lx,ly,.42),34,.05),((-2.2,-3.4,1.9),30,.16),((2.2,-3.4,1.9),30,.16),((0,1.5,1.7),6,.12)): l=bpy.data.lights.new('p','POINT'); l.energy=e; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); o.location=at; S.collection.objects.link(o)
cc=bpy.data.cameras.new('c'); cc.sensor_width=36; cc.lens=36*D/(H*16/9); cam=bpy.data.objects.new('c',cc); cam.location=(0,-D,EYE); cam.rotation_euler=(pi/2,0,0); S.collection.objects.link(cam); S.camera=cam; cc.clip_end=200; S.render.filepath=OUT
if os.environ.get('PART'): R=S.render; R.use_border=True; R.border_min_x,R.border_max_x,R.border_min_y,R.border_max_y=[float(v) for v in os.environ['PART'].split(',')]   # only this part of the picture
bpy.ops.render.render(write_still=True)
