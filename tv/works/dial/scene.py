import bpy,numpy as np,math,sys,json
from mathutils import Vector
arg=dict(a.split('=') for a in sys.argv[1:] if '=' in a); what=arg.get('pass','sky'); H=int(arg.get('h',648)); spp=int(arg.get('spp',48)); W=int(H*2816/1296)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
def mesh(name,v,f,uv=None,smooth=True):
    m=bpy.data.meshes.new(name); m.from_pydata(v,[],f); m.validate(); o=bpy.data.objects.new(name,m); S.collection.objects.link(o)
    if smooth: m.shade_smooth()
    if uv is not None:
        l=m.uv_layers.new(name='uv'); idx=np.empty(len(m.loops),int); m.loops.foreach_get('vertex_index',idx); l.data.foreach_set('uv',np.asarray(uv,'f4')[idx].ravel())
    return o
def spin(name,prof,n=256,uvf=None):
    v=[];uv=[]
    for r,z in prof:
        for k in range(n):
            a=2*math.pi*k/n; v.append((r*math.sin(a),r*math.cos(a),z)); uv.append(uvf(r*math.sin(a),r*math.cos(a),z) if uvf else (0,0))
    f=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(prof)-1) for k in range(n)]
    return mesh(name,v,f,uv)
def img(f,data=False):
    i=bpy.data.images.load(D+f); i.colorspace_settings.name='Non-Color' if data else 'sRGB'; return i
class N:                                                                                         # small helper for node trees
    def __init__(s,name): s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear(); s.out=s.add('ShaderNodeOutputMaterial'); s.b=s.add('ShaderNodeBsdfPrincipled'); s.t.links.new(s.b.outputs[0],s.out.inputs[0])
    def add(s,k,**p):
        n=s.t.nodes.new(k)
        for a,b in p.items(): setattr(n,a,b)
        return n
    def link(s,a,b): s.t.links.new(a,b)
    def tex(s,f,data=False,ext='CLIP'):
        n=s.add('ShaderNodeTexImage',extension=ext,interpolation='Cubic'); n.image=img(f,data); u=s.add('ShaderNodeUVMap'); u.uv_map='uv'; s.link(u.outputs[0],n.inputs[0]); return n.outputs[0]
    def noise(s,scale,detail=6,rough=.6): n=s.add('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; n.inputs['Roughness'].default_value=rough; c=s.add('ShaderNodeTexCoord'); s.link(c.outputs['Object'],n.inputs['Vector']); return n.outputs[0]
    def ramp(s,x,stops):
        n=s.add('ShaderNodeValToRGB'); r=n.color_ramp
        while len(r.elements)<len(stops): r.elements.new(.5)
        for e,(p,c) in zip(r.elements,stops): e.position=p; e.color=(*c,1) if len(c)==3 else c
        s.link(x,n.inputs[0]); return n.outputs[0]
    def mix(s,f,a,b):
        n=s.add('ShaderNodeMix',data_type='RGBA'); s.link(f,n.inputs[0]); 
        for i,q in ((6,a),(7,b)):
            if isinstance(q,tuple): n.inputs[i].default_value=(*q,1)
            else: s.link(q,n.inputs[i])
        return n.outputs[2]
    def fmix(s,f,a,b): n=s.add('ShaderNodeMix',data_type='FLOAT'); s.link(f,n.inputs[0]); n.inputs[2].default_value=a; n.inputs[3].default_value=b; return n.outputs[0]
    def bump(s,h,dist,strength=1,normal=None): n=s.add('ShaderNodeBump'); n.inputs['Distance'].default_value=dist; n.inputs['Strength'].default_value=strength; s.link(h,n.inputs['Height']); normal and s.link(normal,n.inputs['Normal']); return n.outputs[0]
def bronze(name,inlay=None):
    n=N(name); patina=n.ramp(n.noise(3.2,8,.62),[(.30,(.075,.050,.032)),(.52,(.135,.088,.052)),(.74,(.10,.082,.058))]); wear=n.bump(n.noise(26,8,.65),.010,.55); n2=n.bump(n.noise(150,3,.5),.003,.35,wear)
    n.b.inputs['Metallic'].default_value=.55; n.b.inputs['Roughness'].default_value=.46
    if inlay: t=n.tex(inlay,True); n.link(n.mix(t,patina,(.72,.71,.66)),n.b.inputs['Base Color']); n.link(n.fmix(t,.46,.36),n.b.inputs['Roughness']); n.link(n.bump(t,.004,.6,n2),n.b.inputs['Normal'])
    else: n.link(patina,n.b.inputs['Base Color']); n.link(n2,n.b.inputs['Normal'])
    return n.m
# the bowl
th=np.linspace(0.0005,math.pi/2-.012,110); inner=[(math.sin(t),-math.cos(t)) for t in th]
b=spin('inner',inner,320,lambda x,y,z:(.5+.5*math.atan2(x,y)*0+.5*(math.acos(max(-1,min(1,-z)))/(math.pi/2))*x/max(1e-6,math.hypot(x,y)),.5+.5*(math.acos(max(-1,min(1,-z)))/(math.pi/2))*y/max(1e-6,math.hypot(x,y)))); b.data.materials.append(bronze('bronze-lines','lines.png'))
prof=[(math.sin(th[-1]),-math.cos(th[-1])),(1.0008,-.004),(1.004,-.0008),(1.010,.0)]+[(r,0) for r in np.linspace(1.03,1.235,8)]+[(1.246,-.001),(1.254,-.006),(1.258,-.014),(1.258,-.060),(1.250,-.072),(1.235,-.078),(1.17,-.082),(1.135,-.095)]+[(1.12*math.sin(t),-1.12*math.cos(t)) for t in np.linspace(math.pi/2-.1,.001,60)]
o=spin('rim',prof,320,lambda x,y,z:(.5+x/2.6,.5+y/2.6) if z>-.02 else (0,0)); o.data.materials.append(bronze('bronze-rim','rim.png'))
# the pointer: rises from the south pole of the sky, its tip is the centre of the sphere
phi=37.502*math.pi/180; ax=Vector((0,math.cos(phi),math.sin(phi))); q=ax.to_track_quat('Z','Y'); P=[]
for s,r in [(0,.150),(.012,.150),(.03,.128),(.05,.098),(.075,.080),(.10,.086),(.13,.092),(.16,.080),(.20,.058),(.26,.044),(.34,.047),(.42,.050),(.50,.044),(.62,.034),(.74,.025),(.86,.015),(.94,.0085),(.985,.0045),(1.0,.0008)]: P.append((r,s-1.0))
g=spin('pointer',P,64); g.rotation_mode='QUATERNION'; g.rotation_quaternion=q; g.data.materials.append(bronze('bronze-pointer'))
# four legs
def tube(name,pts,rad,n=20):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u=4; s.use_endpoint_u=True; s.resolution_u=12
    for p,q,r in zip(s.points,pts,rad): p.co=(*q,1); p.radius=r
    o=bpy.data.objects.new(name,c); S.collection.objects.link(o); return o
leg=bronze('bronze-leg')
for k in range(4):
    a=math.radians(45+90*k); u=lambda r,z:(r*math.sin(a),r*math.cos(a),z)
    t=tube('leg',[u(1.0,-.30),u(1.12,-.42),u(1.16,-.60),u(1.06,-.82),u(.96,-.98),u(.98,-1.10),u(1.08,-1.185),u(1.17,-1.20),u(1.235,-1.185),u(1.25,-1.13),u(1.215,-1.10)],[.085,.088,.08,.062,.050,.046,.050,.056,.045,.028,.012]); t.data.materials.append(leg)
    t=tube('beam',[u(0,-1.21),u(.4,-1.21),u(.8,-1.21),u(1.0,-1.21)],[.042]*4); t.data.materials.append(leg)
# the ground
ZG=-1.25; hx,hy=5.2,3.4; h=np.asarray(img('g_h.png',True).pixels[:],'f4').reshape(4080,6240,4)[...,0]*.06; st=4; h=h[::st,::st]; ny,nx=h.shape; gx=np.linspace(-hx,hx,nx); gy=np.linspace(-hy,hy,ny); X,Y=np.meshgrid(gx,gy)
v=np.stack([X,Y,ZG-.030+h],-1).reshape(-1,3); i=np.arange((ny-1)*nx).reshape(ny-1,nx)[:,:-1].ravel(); f=np.stack([i,i+1,i+nx+1,i+nx],-1); m=bpy.data.meshes.new('ground'); m.from_pydata(v.tolist(),[],f.tolist()); G=bpy.data.objects.new('ground',m); S.collection.objects.link(G); m.shade_smooth()
l=m.uv_layers.new(name='uv'); idx=np.empty(len(m.loops),int); m.loops.foreach_get('vertex_index',idx); l.data.foreach_set('uv',np.stack([(v[:,0]/hx+1)/2,(v[:,1]/hy+1)/2],-1).astype('f4')[idx].ravel())
n=N('stone'); e=n.tex('g_e.png',True,'EXTEND'); n.link(n.mix(e,n.tex('g_c.png',False,'EXTEND'),(.90,.70,.40)),n.b.inputs['Base Color']); n.link(n.fmix(e,.82,.36),n.b.inputs['Roughness']); n.link(n.fmix(e,0,.7),n.b.inputs['Metallic']); n.link(n.bump(n.tex('g_h.png',True,'EXTEND'),.05,.32),n.b.inputs['Normal']); m.materials.append(n.m)
# the eye: from the south, high up
e=math.radians(64); far=14; up=Vector((0,math.sin(e),math.cos(e))); back=Vector((0,-math.cos(e),math.sin(e))); target=-up*(40/270); cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); co.location=target+back*far; co.rotation_mode='QUATERNION'; co.rotation_quaternion=back.to_track_quat('Z','Y'); cam.sensor_fit='VERTICAL'; cam.angle=2*math.atan(2/far); S.camera=co
# light
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; bg=t.nodes['Background'] if 'Background' in t.nodes else t.nodes.new('ShaderNodeBackground')
if not any(x.type=='OUTPUT_WORLD' for x in t.nodes): t.links.new(bg.outputs[0],t.nodes.new('ShaderNodeOutputWorld').inputs[0])
if what=='sky':
    c=t.nodes.new('ShaderNodeTexCoord'); s=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(c.outputs['Generated'],s.inputs[0]); r=t.nodes.new('ShaderNodeValToRGB'); 
    for p,k in zip(r.color_ramp.elements,((.0,.12),(.26,.62))): p.position=k[0]; p.color=(k[1],)*3+(1,)
    x=r.color_ramp.elements.new(1.); x.color=(1.05,1.05,1.05,1); t.links.new(s.outputs[2],r.inputs[0]); t.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1.0
else:
    bg.inputs[1].default_value=0; L=bpy.data.lights.new('lamp','POINT'); L.energy=520; L.shadow_soft_size=.20; q=bpy.data.objects.new('lamp',L); q.location=(-2.75,-.55,.55); S.collection.objects.link(q)
S.render.engine='CYCLES'; S.cycles.samples=spp; S.cycles.use_denoising=True; S.cycles.max_bounces=6; S.render.resolution_x=W; S.render.resolution_y=H; S.render.threads_mode='FIXED'; S.render.threads=4; S.view_settings.view_transform='Raw'; V=S.view_layers[0]
for p in ('use_pass_normal','use_pass_diffuse_color','use_pass_glossy_color'): setattr(V,p,True)
im=S.render.image_settings
if hasattr(im,'media_type'): im.media_type='MULTI_LAYER_IMAGE'
im.file_format='OPEN_EXR_MULTILAYER'; im.color_depth='16'; S.render.filepath=D+f'{what}_{H}.exr'; bpy.ops.render.render(write_still=True)
