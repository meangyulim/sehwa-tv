"""A school of folded paper, seen from the front and a little from above, without its sky. scene.py pass=sky|lamp [h=1296] [spp=64] -> EXR with colour, normal, depth and masks.
One unit = 100 pixels on a picture 1080 high. Trees and hills are white here: the page gives them the colour of the season."""
import bpy,bmesh,sys,math,os,numpy as np
from mathutils import Vector,Matrix,noise
D=os.path.dirname(os.path.abspath(__file__))+'/'; A=dict(x.split('=') for x in sys.argv[1:]); H=int(A.get('h',1296)); W=round(H*2816/1296); spp=int(A.get('spp',64)); what=A.get('pass','sky'); R=np.random.default_rng(4); TAU=2*math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; TILT=math.radians(13); hw=1080*2816/1296/200
MAT={}
def mat(name,col,emit=0,mask=0,rough=.85,trans=0):
    if name in MAT: return MAT[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; T=m.node_tree; b=next((x for x in T.nodes if x.type=='BSDF_PRINCIPLED'),None) or T.nodes.new('ShaderNodeBsdfPrincipled'); L=T.links.new; add=T.nodes.new
    tc=add('ShaderNodeTexCoord'); n1=add('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=30; n1.inputs['Detail'].default_value=6; n2=add('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=1.1; n2.inputs['Detail'].default_value=3
    for n in (n1,n2): L(tc.outputs['Object'],n.inputs['Vector'])
    r=add('ShaderNodeMapRange'); r.inputs[1].default_value=.35; r.inputs[2].default_value=.65; r.inputs[3].default_value=.955; r.inputs[4].default_value=1.045; L(n2.outputs[0],r.inputs[0]); r1=add('ShaderNodeMapRange'); r1.inputs[1].default_value=.3; r1.inputs[2].default_value=.7; r1.inputs[3].default_value=.96; r1.inputs[4].default_value=1.04; L(n1.outputs[0],r1.inputs[0]); mu=add('ShaderNodeMath'); mu.operation='MULTIPLY'; L(r.outputs[0],mu.inputs[0]); L(r1.outputs[0],mu.inputs[1])
    sc=add('ShaderNodeVectorMath'); sc.operation='SCALE'; sc.inputs[0].default_value=col; L(mu.outputs[0],sc.inputs['Scale']); L(sc.outputs[0],b.inputs['Base Color']); bp=add('ShaderNodeBump'); bp.inputs['Strength'].default_value=.22; bp.inputs['Distance'].default_value=.02; L(n1.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.15
    if emit: b.inputs['Emission Color'].default_value=(1,.60,.26,1); b.inputs['Emission Strength'].default_value=emit if what=='lamp' else 0
    m['mask']=mask; m.pass_index=mask; MAT[name]=m; return m
WHITE=mat('white',(.83,.81,.77)); CREAM=mat('cream',(.80,.75,.66)); SLATE=mat('slate',(.23,.29,.38)); DARK=mat('dark',(.12,.14,.18)); GLASS=mat('glass',(.40,.47,.53),emit=2.6,mask=3); CORAL=mat('coral',(.70,.36,.27)); GOLD=mat('gold',(.78,.60,.30)); BARK=mat('bark',(.44,.36,.29)); LEAF=mat('leaf',(.80,.80,.80),mask=1); LEAF2=mat('leaf2',(.66,.66,.66),mask=1); HILL=[mat(f'hill{i}',(c,c,c),mask=2) for i,c in enumerate((.80,.72,.64,.56))]; FAR=[mat(f'far{i}',(c,c,c),mask=4) for i,c in enumerate((.60,.70,.80))]; PATH=mat('path',(.78,.72,.62)); EVER=mat('ever',(.30,.42,.36)); LAMP=mat('lampglass',(.86,.80,.66),emit=9,mask=3)
def obj(name,me,m,loc=(0,0,0),rot=(0,0,0),scale=(1,1,1)):
    o=bpy.data.objects.new(name,me); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=scale
    if m and not me.materials: me.materials.append(m)
    o.pass_index=(me.materials[0].get('mask',0) if me.materials else 0); return o
def cut(pts,y,m,thick=.022,holes=(),loc=(0,0),name='cut',bevel=.004,axis='front'):
    """a piece of card with this outline (x,z), standing at the depth y"""
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=thick; c.bevel_depth=bevel; c.bevel_resolution=1
    for q in (pts,*holes): s=c.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u=True; [setattr(p,'co',(a,b,0,1)) for p,(a,b) in zip(s.points,q)]
    o=bpy.data.objects.new(name,c); S.collection.objects.link(o); c.materials.append(m); o.pass_index=m['mask']
    if axis=='front': o.rotation_euler=(math.pi/2,0,0); o.location=(loc[0],y,loc[1])
    else: o.location=(loc[0],loc[1],y)
    return o
def box(x,y,z,w,d,h,m,bev=.008):
    """x middle, y front, z foot"""
    me=bpy.data.meshes.new('box'); b=bmesh.new(); bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=(w,d,h),verts=b.verts); bmesh.ops.bevel(b,geom=b.edges[:],offset=bev,segments=1,affect='EDGES'); b.to_mesh(me); b.free(); return obj('box',me,m,(x,y+d/2,z+h/2))
rect=lambda x,z,w,h:[(x-w/2,z),(x+w/2,z),(x+w/2,z+h),(x-w/2,z+h)]
arch=lambda x,z,w,h,n=14:[(x-w/2,z),(x+w/2,z)]+[(x+w/2*math.cos(t),z+h-w/2+w/2*math.sin(t)) for t in np.linspace(0,math.pi,n)]
circ=lambda x,z,r,n=64:[(x+r*math.cos(t),z+r*math.sin(t)) for t in np.linspace(0,TAU,n,endpoint=False)]
# ── the school: a middle part with a tower, two long wings ──
def front(x,y,z,w,h,cols,rows,ww,wh,m,depth,top=.16,foot=.20,gap=.0):
    """a wall of card with its windows cut out, glass behind, cross bars and sills"""
    holes=[]; dx=w/cols; dz=(h-top-foot)/rows
    for i in range(cols):
        for j in range(rows): holes.append(rect(x-w/2+dx*(i+.5),z+foot+dz*j+(dz-wh)/2,ww,wh)[::-1])
    cut(rect(x,z,w,h),y,m,.03,holes,name='wall'); box(x,y+.10,z,w-.04,depth-.12,h-.02,WHITE); 
    for i in range(cols):
        for j in range(rows):
            cx=x-w/2+dx*(i+.5); cz=z+foot+dz*j+(dz-wh)/2; box(cx,y+.07,cz-.02,ww+.05,.03,wh+.04,GLASS,.001); box(cx,y+.030,cz,.018,.03,wh,WHITE,.002); box(cx,y+.030,cz+wh*.60,ww,.03,.018,WHITE,.002); box(cx,y-.075,cz-.045,ww+.07,.10,.028,WHITE,.004)
            if R.random()<.38: box(cx,y+.052,cz+wh*(1-.34*R.uniform(.5,1.3)),ww,.012,wh*.5,CREAM,.001)
F=0; ZB=0
for sg in (-1,1):
    front(sg*3.12,.34,ZB,3.90,2.36,9,4,.265,.335,WHITE,1.3); box(sg*3.12,.20,2.36,4.06,1.55,.075,WHITE); box(sg*3.12,.26,2.435,3.94,1.42,.12,SLATE); 
    for j in range(1,4): box(sg*3.12,.275,.20+j*.5-.012,3.92,.05,.022,CREAM,.002)
    front(sg*5.42,.10,ZB,.86,2.52,2,4,.24,.335,CREAM,1.5,.24); cut([(sg*5.42-.50,2.52),(sg*5.42+.50,2.52),(sg*5.42,2.92)],.08,SLATE,.04); 
    p=bpy.data.meshes.new('roof'); p.from_pydata([(sg*5.42-.52,.04,2.50),(sg*5.42,.04,2.93),(sg*5.42+.52,.04,2.50),(sg*5.42-.52,1.7,2.50),(sg*5.42,1.7,2.93),(sg*5.42+.52,1.7,2.50)],[],[(0,1,4,3),(1,2,5,4)]); o=obj('roof',p,SLATE); k=o.modifiers.new('s','SOLIDIFY'); k.thickness=.03
front(0,0,ZB,2.36,2.84,5,4,.27,.36,CREAM,1.9,.30,.42); box(0,-.10,2.84,2.52,2.1,.08,WHITE)
gable=[(-1.27,2.92),(1.27,2.92),(0,3.52)]; cut(gable,-.06,WHITE,.05); cut([(-1.06,2.97),(1.06,2.97),(0,3.44)],-.12,SLATE,.02)
p=bpy.data.meshes.new('roof'); p.from_pydata([(-1.32,-.16,2.90),(0,-.16,3.54),(1.32,-.16,2.90),(-1.32,1.9,2.90),(0,1.9,3.54),(1.32,1.9,2.90)],[],[(0,1,4,3),(1,2,5,4)]); o=obj('roof',p,SLATE); k=o.modifiers.new('s','SOLIDIFY'); k.thickness=.035
# the tower with the clock (its hands are drawn by the page)
box(0,.45,3.1,.98,.98,1.22,CREAM); cut(rect(0,3.42,.98,.90),.42,WHITE,.03,[circ(0,3.86,.345)[::-1]]); cut(circ(0,3.86,.36),.47,WHITE,.02); 
for i in range(12): t=i/12*TAU; q=.285; w=.020 if i%3 else .034; l=.03 if i%3 else .05; n=Vector((math.sin(t),math.cos(t))); e=Vector((n.y,-n.x)); a=Vector((0,3.86))+n*q; cut([tuple(a+e*w/2),tuple(a+e*w/2+n*l),tuple(a-e*w/2+n*l),tuple(a-e*w/2)],.44,DARK,.004,bevel=.0)
box(0,.36,4.32,1.14,1.14,.06,WHITE)
def pyramid(x,y,z,w,h,m):
    me=bpy.data.meshes.new('pyr'); a=w/2; me.from_pydata([(-a,-a,0),(a,-a,0),(a,a,0),(-a,a,0),(0,0,h)],[],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(0,3,2,1)]); return obj('pyr',me,m,(x,y,z))
pyramid(0,.94,4.38,1.12,.62,SLATE); box(0,.93,4.95,.02,.02,.42,GOLD,.002); cut([(.01,5.13),(.30,5.20),(.27,5.265),(.31,5.33),(.01,5.35)],.94,CORAL,.004,bevel=0)
# the entrance: porch, steps, doors
box(0,-.62,.78,1.42,.66,.07,WHITE); box(0,-.60,.85,1.34,.62,.05,SLATE)
for x in (-.60,-.22,.22,.60): box(x,-.56,.06,.065,.065,.72,WHITE)
cut(rect(0,.02,1.16,.72),-.045,CREAM,.02,[arch(x,.03,.25,.60)[::-1] for x in (-.34,0,.34)])
for x in (-.34,0,.34): box(x,-.02,.03,.27,.02,.60,GLASS,.001); box(x,-.036,.03,.012,.02,.56,WHITE,.001)
for i in range(3): box(0,-.80-.13*i,-.02-.05*i,1.70+.26*i,.9,.06,WHITE)
# ── ground ──
def ground(y,top,seed,m,amp=.16,x0=-13,x1=13,low=-6.5):
    xs=np.linspace(x0,x1,220); z=[top+amp*(math.sin(x*.42+seed)+.55*math.sin(x*.91+seed*2.3)+.22*math.sin(x*1.9+seed*3.1)) for x in xs]; cut([(x0,low)]+[(x1,low)]+[(x,q) for x,q in zip(xs[::-1],z[::-1])],y,m,.03,name='hill'); return lambda x:float(np.interp(x,xs,z))
lawn=[(9.6*math.cos(t)*(1+.03*math.sin(5*t)),-.35+2.5*math.sin(t)*(1+.05*math.sin(3*t+1))) for t in np.linspace(0,TAU,120,endpoint=False)]; cut(lawn,-.10,HILL[0],.05,axis='flat',loc=(0,0)); cut([(x*1.05,q*1.12-.05) for x,q in lawn],-.24,HILL[1],.05,axis='flat')
cut([(-.62,-1.0),(.62,-1.0),(.80,-1.7),(1.05,-2.30),(1.22,-2.86),(-.72,-2.86),(-.60,-2.30),(-.62,-1.7)],-.035,PATH,.012,axis='flat')
h1=ground(-2.55,-.42,1.4,HILL[1],.10); h2=ground(-3.05,-1.02,3.9,HILL[2],.15); h3=ground(-3.55,-1.70,5.6,HILL[3],.17); h4=ground(-4.05,-2.42,7.7,HILL[2],.15)
def ridge(y,top,seed,m,amp):
    xs=np.linspace(-13,13,300); z=[top+amp*(abs(math.sin(x*.21+seed))**1.4*1.2+.35*math.sin(x*.7+seed*2)+.10*math.sin(x*2.1+seed)) for x in xs]; cut([(-13,-4),(13,-4)]+list(zip(xs[::-1],z[::-1])),y,m,.03,name='ridge')
ridge(2.4,1.45,.8,FAR[0],.55); ridge(3.0,2.10,2.2,FAR[1],.62); ridge(3.6,2.75,4.4,FAR[2],.66)
# ── trees: a trunk of rolled paper and a crown of single leaves ──
lf=bpy.data.meshes.new('leaf'); q=[(0,0),(.26,.16),(.36,.42),(.24,.74),(0,1),(-.24,.74),(-.36,.42),(-.26,.16)]; lf.from_pydata([(x,.10*abs(x)*2,z) for x,z in q]+[(0,0,.5)],[],[(i,(i+1)%8,8) for i in range(8)]); lf.materials.append(LEAF); lf2=lf.copy(); lf2.materials.clear(); lf2.materials.append(LEAF2)
def tube(pts,r,m):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=3; s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for p,a,b in zip(s.points,pts,r): p.co=(*a,1); p.radius=b
    o=bpy.data.objects.new('t',c); S.collection.objects.link(o); c.materials.append(m); o.pass_index=m['mask']; return o
def tree(x,y,z,h,rad,n=300,seed=0):
    r=np.random.default_rng(seed); tube([(x,y,z-.1),(x+.02*h,y,z+h*.3),(x-.02*h,y,z+h*.62),(x,y,z+h*.8)],[.050*h**.6,.040*h**.6,.028*h**.6,.012],BARK)
    for k in range(5): a=k*2.4+seed; tube([(x,y,z+h*(.38+.07*k)),(x+rad*.35*math.cos(a),y+rad*.25*math.sin(a),z+h*(.52+.07*k)),(x+rad*.62*math.cos(a),y+rad*.5*math.sin(a),z+h*(.64+.07*k))],[.020,.014,.007],BARK)
    balls=[(0,0,.72,1.)]+[(.55*math.cos(k*2.1+seed),.4*math.sin(k*2.1+seed),.60+.13*math.sin(k*1.7+seed),.66) for k in range(4)]
    for i in range(n):
        bx,by,bz,bs=balls[r.integers(5)] if i%2 else balls[0]; v=r.normal(size=3); v/=np.linalg.norm(v); q=rad*bs*(.72+.32*r.random()); p=Vector((x+bx*rad+v[0]*q,y+by*rad+v[1]*q*.8,z+h*bz+v[2]*q*.88)); d=Vector(v)+Vector(r.normal(size=3)*.45)+Vector((0,0,-.35)); rot=d.to_track_quat('Z','Y').to_euler(); s=.150*r.uniform(.75,1.25)*(.8+.25*rad); obj('l',lf if r.random()<.72 else lf2,None,p,rot,(s,s,s))
def cone(x,y,z,h,w,seed=0):
    tube([(x,y,z-.1),(x,y,z+h*.3)],[.05,.045],BARK)
    for k in range(5):
        t=k/5; rr=w/2*(1-t*.80); zz=z+h*(.16+.80*t*.92); hh=h*.34*(1-.35*t); n=12; me=bpy.data.meshes.new('c'); V=[(0,0,hh)]+[(rr*(1 if i%2 else .82)*math.cos(i/(2*n)*TAU),rr*(1 if i%2 else .82)*math.sin(i/(2*n)*TAU),(-.05 if i%2 else 0)*h*.3) for i in range(2*n)]; me.from_pydata(V,[],[(0,i+1,(i+1)%(2*n)+1) for i in range(2*n)]); o=obj('c',me,EVER,(x,y,zz),(0,0,seed+k)); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.015
T=[(-6.75,-.5,-.1,2.3,.78),(-8.1,.2,-.1,2.8,.92),(-9.6,-.7,-.15,2.4,.86),(-10.9,.3,-.2,2.9,.95),(6.75,-.4,-.1,2.4,.80),(8.2,.3,-.1,2.9,.95),(9.7,-.6,-.15,2.5,.86),(10.9,.2,-.2,2.8,.92),(-4.35,-1.35,-.05,1.45,.50),(-2.55,-1.55,-.05,1.25,.44),(2.75,-1.5,-.05,1.3,.45),(4.45,-1.35,-.05,1.5,.52),(-7.4,-1.7,-.1,1.7,.58),(7.6,-1.65,-.1,1.65,.56)]
for i,t in enumerate(T): tree(*t,n=int(520+900*t[4]),seed=i+1)
for x,y,h,w in ((-5.95,-.9,1.5,.74),(-8.85,-1.5,1.35,.66),(5.98,-.8,1.6,.78),(8.95,-1.45,1.4,.68),(-3.45,-1.0,.75,.42),(3.55,-1.0,.78,.42)): cone(x,y,-.08,h,w,x)
# hedge, fence and lamps, gate posts
for sg in (-1,1):
    for i in range(16): x=sg*(1.55+i*.42); box(x,-2.42,-.34,.05,.03,.40,WHITE,.004)
    box(sg*4.7,-2.40,-.14,6.4,.02,.035,WHITE,.003); box(sg*4.7,-2.40,-.02,6.4,.02,.035,WHITE,.003)
    box(sg*1.12+.25,-2.60,-.50,.26,.26,.95,CREAM); box(sg*1.12+.25,-2.64,.45,.34,.34,.05,SLATE)
    for x,y in ((sg*1.35,-1.55),(sg*3.55,-1.95)): tube([(x,y,-.05),(x,y,.72)],[.018,.014],DARK); box(x,y-.05,.72,.10,.10,.14,LAMP,.003); pyramid(x,y,.86,.17,.09,DARK)
# ── eye, light ──
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=2*hw; co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); up=Vector((0,math.sin(TILT),math.cos(TILT))); back=Vector((0,-math.cos(TILT),math.sin(TILT))); target=up*2.55; co.location=target+back*12; co.rotation_euler=(math.pi/2-TILT,0,0); cam.clip_end=60; S.camera=co
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; bg=next((x for x in t.nodes if x.type=='BACKGROUND'),None) or t.nodes.new('ShaderNodeBackground')
if not any(x.type=='OUTPUT_WORLD' for x in t.nodes): t.links.new(bg.outputs[0],t.nodes.new('ShaderNodeOutputWorld').inputs[0])
bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=1. if what=='sky' else 0
if what=='lamp':
    for o in [o for o in S.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==LAMP]: l=bpy.data.lights.new('l','POINT'); l.energy=14; l.color=(1,.62,.30); l.shadow_soft_size=.05; q=bpy.data.objects.new('l',l); q.location=o.location+Vector((0,-.12,0)); S.collection.objects.link(q)
S.render.film_transparent=True; S.render.engine='CYCLES'; S.cycles.samples=spp; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.render.resolution_x=W; S.render.resolution_y=H; S.render.threads_mode='FIXED'; S.render.threads=4; S.view_settings.view_transform='Raw'; V=S.view_layers[0]
for p in ('use_pass_normal','use_pass_diffuse_color','use_pass_z','use_pass_object_index'): setattr(V,p,what=='sky')
im=S.render.image_settings
if hasattr(im,'media_type'): im.media_type='MULTI_LAYER_IMAGE'
im.file_format='OPEN_EXR_MULTILAYER'; im.color_depth='32' if what=='sky' else '16'; S.render.filepath=D+f'{what}_{H}.exr'; print(len(S.objects),flush=True); bpy.ops.render.render(write_still=True)
