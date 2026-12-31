# The name of the day, made of the thing the day is named after. python scene.py <mon|tue|thu|fri|sat> <light: sky left right glow> <out .exr> <width> <samples> <font .ttf folder> <emblem.svg>
import bpy,os,sys,math,random
import numpy as np
D,L,OUT,W,N,FD,SVG=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),sys.argv[6],sys.argv[7]; pi=math.pi; R=random.Random(7); G=np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=N; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.render.resolution_x=W; S.render.resolution_y=W*9//16; f=S.render.image_settings; f.file_format='OPEN_EXR'; f.color_depth='16'; S.view_settings.view_transform='Raw'
rgb=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in (1,3,5))
class M:                                                            # small helper for node trees
    def __init__(s,name): s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.p=s.t.nodes['Principled BSDF']; s.c=s.n('ShaderNodeTexCoord').outputs['Object']
    def n(s,k,**a):
        o=s.t.nodes.new(k)
        for q,v in a.items(): setattr(o,q,v)
        return o
    def link(s,a,b): s.t.links.new(a,b); return b
    def map(s,sc,rot=(0,0,0),src=None): o=s.n('ShaderNodeMapping'); o.inputs['Scale'].default_value=sc; o.inputs['Rotation'].default_value=rot; s.link(src or s.c,o.inputs[0]); return o.outputs[0]
    def noise(s,scale,det=6,v=None,rough=.55,dist=0): o=s.n('ShaderNodeTexNoise'); o.inputs['Scale'].default_value=scale; o.inputs['Detail'].default_value=det; o.inputs['Roughness'].default_value=rough; o.inputs['Distortion'].default_value=dist; s.link(v or s.c,o.inputs['Vector']); return o.outputs[0]
    def voro(s,scale,feature='F1',v=None,rand=1): o=s.n('ShaderNodeTexVoronoi',feature=feature); o.inputs['Scale'].default_value=scale; o.inputs['Randomness'].default_value=rand; s.link(v or s.c,o.inputs['Vector']); return o.outputs['Distance']
    def ramp(s,x,stops): o=s.n('ShaderNodeValToRGB'); e=o.color_ramp.elements; [e.new(.5) for _ in stops[2:]]; [(setattr(e[i],'position',p),setattr(e[i],'color',(*(rgb(c) if isinstance(c,str) else (c,)*3),1))) for i,(p,c) in enumerate(stops)]; s.link(x,o.inputs[0]); return o.outputs[0]
    def math(s,op,a,b=0): o=s.n('ShaderNodeMath',operation=op); [s.link(q,o.inputs[i]) if not isinstance(q,(int,float)) else setattr(o.inputs[i],'default_value',q) for i,q in enumerate((a,b))]; return o.outputs[0]
    def mix(s,k,a,b,how='MIX'): o=s.n('ShaderNodeMix',data_type='RGBA',blend_type=how); q=[i for i in o.inputs if i.enabled]; s.link(k,q[0]) if not isinstance(k,(int,float)) else setattr(q[0],'default_value',k); s.link(a,q[1]); s.link(b,q[2]); return [i for i in o.outputs if i.enabled][0]
    def bump(s,h,st,di=.01,after=None):
        o=s.n('ShaderNodeBump'); o.inputs['Strength'].default_value=st; o.inputs['Distance'].default_value=di; s.link(h,o.inputs['Height'])
        if after: s.link(after,o.inputs['Normal'])
        s.link(o.outputs[0],s.p.inputs['Normal']); return o.outputs[0]
    def set(s,**a):
        for q,v in a.items(): i=s.p.inputs[q.replace('_',' ')]; s.link(v,i) if hasattr(v,'is_output') else setattr(i,'default_value',(*rgb(v),1) if isinstance(v,str) else v)
        return s
# --- the word, and the emblem above it ------------------------------------------------------------
WORD={'mon':'월','tue':'화','wed':'수','thu':'목','fri':'금','sat':'토','sun':'일'}[D]+'요일'; parts=[]
def solid(o,depth,bev,m,z=0):
    c=o.data; c.fill_mode='BOTH'; c.extrude=depth/2; c.bevel_depth=bev; c.bevel_resolution=3; c.resolution_u=24; c.materials.clear(); c.materials.append(m); o.location.z=z+depth/2+bev; parts.append(o)
def word(m,depth,bev,H=.40,y=-.045,z=0,gap=.030 if D!='sat' else .040):
    os=[]
    for ch in WORD: c=bpy.data.curves.new('t','FONT'); c.font=bpy.data.fonts.load(f'{FD}/{"do-hyeon" if D=="sat" else "black-han-sans"}-{ord(ch):x}.ttf'); c.body=ch; c.size=1; o=bpy.data.objects.new('t',c); S.collection.objects.link(o); os.append(o)
    bpy.context.view_layer.update(); b=[np.array(o.bound_box) for o in os]; k=H/max(q[:,1].max()-q[:,1].min() for q in b); ws=[(q[:,0].max()-q[:,0].min())*k for q in b]; x=-(sum(ws)+gap*2)/2; lo=min(q[:,1].min() for q in b); hi=max(q[:,1].max() for q in b)
    for o,q,w in zip(os,b,ws): o.data.size=k; o.data.offset=-bev*(1.25 if D=='sat' else .6); o.location=(x-q[:,0].min()*k,y-(lo+hi)/2*k,0); x+=w+gap; solid(o,depth,bev,m,z)
def emblem(m,depth,bev,z=0,r=.106,y=.356):
    import addon_utils; addon_utils.enable('io_curve_svg'); bpy.ops.import_curve.svg(filepath=SVG); got=[o for o in S.objects if o.type=='CURVE']; bpy.context.view_layer.update()
    # svg units → one millimetre and more: find the scale from the known box of the book
    pts=np.array([o.matrix_world@__import__('mathutils').Vector(p.co) for o in got for s in o.data.splines for p in s.bezier_points]); lo,hi=pts.min(0),pts.max(0); k=(2*r*BW)/(hi[0]-lo[0])
    for i,o in enumerate(got):
        tall=(max(q[1] for q in o.bound_box)-min(q[1] for q in o.bound_box))*o.scale.y*k; o.data.dimensions='2D'; o.scale=[q*k for q in o.scale]; o.location=((o.location.x-(lo[0]+hi[0])/2)*k+BX*r,(o.location.y-(lo[1]+hi[1])/2)*k+y+BY*r,0); c=o.data; c.extrude=depth/2/o.scale.x; c.bevel_depth=bev/o.scale.x*.5; c.bevel_resolution=2; c.fill_mode='BOTH'; c.materials.clear(); c.materials.append(m); o.location.z=z+depth/2+bev; parts.append(o)
        if tall<.05: c.bevel_depth=0; c.extrude=depth*.15/o.scale.x; o.location.z=z+depth*.15+.0008+i*.0001   # the strokes of the two letters are thin and one by one, or they run together
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.0026,major_segments=160,minor_segments=16,location=(0,y,z+depth*.6)); o=bpy.context.object; o.scale.z=2.2; o.data.materials.append(m); parts.append(o)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r*DR,depth=depth,location=(BXD*r,y+DY*r,z+depth/2)); o=bpy.context.object; b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); parts.append(o)
BW,BX,BY,DR,DY,BXD=[float(v) for v in sys.argv[8].split(',')]
def ground(m,z=0): bpy.ops.mesh.primitive_plane_add(size=2.6,location=(0,0,z)); o=bpy.context.object; o.data.materials.append(m); return o
def grown(objs,count,make,m,up=.35):                                # points all over the visible faces, a small thing on each
    dg=bpy.context.evaluated_depsgraph_get(); T=[]
    for o in objs: e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); co=np.array([o.matrix_world@v.co for v in me.vertices]); T.append(co[np.array([t.vertices[:] for t in me.loop_triangles])]); e.to_mesh_clear()
    t=np.concatenate(T); n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); a=np.linalg.norm(n,axis=1); n/=a[:,None]+1e-12; w=a*(n[:,2]>-.2)*(t[:,:,2].mean(1)>.002); i=G.choice(len(t),count,p=w/w.sum()); u=G.random((count,2)); u=np.where(u.sum(1,keepdims=True)>1,1-u,u); p=t[i,0]+u[:,:1]*(t[i,1]-t[i,0])+u[:,1:]*(t[i,2]-t[i,0]); return p,n[i]
def blades(p,n,length,width,cols,spread=.8,k=3):
    c=len(p); v=np.empty((c,k,5,3),'f4'); col=np.empty((c,k,5,4),'f4'); col[...,3]=1; base=np.array([rgb(q) for q in cols]); pick=base[G.integers(0,len(base),c)]*G.uniform(.75,1.25,(c,1))
    for j in range(k):
        d=n+G.normal(0,spread,(c,3))*.55+np.array((0,0,.35)); d/=np.linalg.norm(d,axis=1,keepdims=True); s=np.cross(d,G.normal(0,1,(c,3))); s/=np.linalg.norm(s,axis=1,keepdims=True); l=length*G.uniform(.55,1.25,(c,1)); w=width*G.uniform(.7,1.2,(c,1)); bend=np.cross(s,d)*l*.25
        v[:,j,0]=p-s*w*.5; v[:,j,1]=p+s*w*.5; v[:,j,2]=p+d*l*.55-s*w*.6+bend*.4; v[:,j,3]=p+d*l*.55+s*w*.6+bend*.4; v[:,j,4]=p+d*l+bend; col[:,j,0:2,:3]=(pick*.35)[:,None]; col[:,j,2:4,:3]=pick[:,None]; col[:,j,4,:3]=pick*1.5
    m=c*k; o=np.arange(m)[:,None]*5; tri=np.concatenate([o+[0,1,2],o+[1,3,2],o+[2,3,4]]); me=bpy.data.meshes.new('b'); me.vertices.add(m*5); me.vertices.foreach_set('co',v.ravel()); me.loops.add(len(tri)*3); me.loops.foreach_set('vertex_index',tri.ravel().astype('i4')); me.polygons.add(len(tri)); me.polygons.foreach_set('loop_start',np.arange(0,len(tri)*3,3,dtype='i4')); a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.clip(col,0,1).ravel()); me.update(); q=bpy.data.objects.new('b',me); S.collection.objects.link(q); return q
KEY=1; EMIT=None
if D=='mon':
    a=M('rock'); v=a.map((1,1,1)); big=a.ramp(a.voro(13,v=v),[(0,.0),(.20,.12),(.33,1.),(.45,.62),(1,.6)]); mid=a.ramp(a.voro(34,v=v),[(0,.1),(.22,.2),(.34,1.),(.46,.66),(1,.62)]); sm=a.ramp(a.voro(95,v=v),[(0,.1),(.24,.3),(.36,1.),(.5,.7),(1,.7)]); h=a.math('ADD',a.math('ADD',a.math('MULTIPLY',big,1.),a.math('MULTIPLY',mid,.42)),a.math('ADD',a.math('MULTIPLY',sm,.13),a.math('MULTIPLY',a.noise(60,8),.35))); a.bump(h,.95,.020); a.set(Base_Color=a.mix(.55,a.ramp(a.noise(5,8),[(.32,'#8e8f94'),(.62,'#e6e3da')]),a.ramp(big,[(0,'#77787e'),(1,'#f4f1e8')]),'MULTIPLY'),Roughness=.95); word(a.m,.075,.014); emblem(a.m,.014,.002)
    b=M('night'); b.set(Base_Color=b.ramp(b.noise(2.2,5),[(.3,'#161d33'),(.7,'#212c49')]),Roughness=.8); b.bump(b.noise(260,3),.10,.002); ground(b.m)
elif D=='tue':
    a=M('coal'); warp=a.mix(.10,a.c,a.n('ShaderNodeTexNoise').outputs[1]); cr=a.voro(17,'DISTANCE_TO_EDGE',v=warp); c2=a.voro(46,'DISTANCE_TO_EDGE',v=warp); crack=a.ramp(cr,[(0,1.),(.035,.55),(.13,0.)]); fine=a.ramp(c2,[(0,.55),(.05,.0)]); hot=a.math('MULTIPLY',a.math('ADD',crack,a.math('MULTIPLY',fine,.35)),a.ramp(a.noise(4.5,3),[(.36,.10),(.62,1.)])); a.bump(a.math('ADD',a.ramp(cr,[(0,0.),(.16,1.)]),a.math('MULTIPLY',a.noise(48,9,rough=.7),.55)),.9,.016); a.set(Base_Color=a.ramp(a.noise(26,8),[(.35,'#16110f'),(.60,'#3a322e'),(.80,'#8d857c')]),Roughness=.78,Emission_Color=a.ramp(hot,[(0,'#000000'),(.25,'#7a1206'),(.6,'#f0560f'),(1,'#ffc565')]),Emission_Strength=a.math('MULTIPLY',hot,5.5 if L=='glow' else 0)); word(a.m,.070,.012); e=M('ember'); g_=e.ramp(e.noise(16,5),[(.30,.30),(.70,1.)]); e.set(Base_Color='#5a2a18',Roughness=.7,Emission_Color=e.ramp(g_,[(0,'#7a1206'),(.45,'#e0480e'),(1,'#ffb450')]),Emission_Strength=1.6 if L=='glow' else 0); emblem(e.m,.014,.002)
    b=M('ash'); b.set(Base_Color=b.ramp(b.noise(7,9,rough=.65),[(.3,'#1b1614'),(.7,'#2f2723')]),Roughness=.9); b.bump(b.noise(70,8,rough=.7),.5,.006); ground(b.m)
elif D=='thu':
    def wood(name,c1,c2,c3,sc,rot=0,rough=.45,rnd=0):
        a=M(name); v=a.map((sc*.10,sc,sc),(0,0,rot)); o=a.n('ShaderNodeObjectInfo'); q=a.n('ShaderNodeVectorMath',operation='ADD'); a.link(v,q.inputs[0]); z=a.n('ShaderNodeVectorMath',operation='SCALE'); a.link(o.outputs['Location'],z.inputs[0]); z.inputs['Scale'].default_value=9.7; a.link(z.outputs[0],q.inputs[1]); v=q.outputs[0]
        w=a.noise(1.15,3,v=v,dist=.5); ring=a.math('PINGPONG',a.math('MULTIPLY',w,7.5),.5); g=a.math('MULTIPLY',ring,2.); fib=a.noise(1,4,v=a.map((sc*1.2,sc*26,sc*26),(0,0,rot))); a.set(Base_Color=a.mix(.55,a.ramp(g,[(0,c1),(.55,c2),(1,c3)]),a.ramp(fib,[(.30,'#8c7460' if rough<.5 else '#d8c8b4'),(.62,'#ffffff')]),'MULTIPLY'),Roughness=rough,Coat_Weight=.15); a.bump(fib,.28,.0016); return a.m
    word(wood('walnut','#4a2d1c','#6e4529','#8a5a37',7.5),.085,.007); emblem(wood('walnut2','#4a2d1c','#6e4529','#8a5a37',16),.014,.0018); m=wood('oak','#d8b583','#e3c597','#ecd4ab',3.4,rough=.55)
    for i in range(9): bpy.ops.mesh.primitive_cube_add(size=1,location=(R.uniform(-.2,.2),-.56+i*.14,-.03)); o=bpy.context.object; o.scale=(2.6,.1385,.06); b=o.modifiers.new('b','BEVEL'); b.width=.0016; b.segments=2; o.data.materials.append(m); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
elif D=='fri':
    a=M('gold'); a.set(Base_Color='#e9b85c',Metallic=1.,Roughness=a.ramp(a.noise(9,6),[(.3,.17),(.7,.26)])); o_=a.voro(19,'SMOOTH_F1'); a.bump(a.math('ADD',a.math('MULTIPLY',a.math('POWER',o_,2),1.),a.math('MULTIPLY',a.noise(120,4),.02)),.55,.030); word(a.m,.095,.016); emblem(a.m,.016,.0022)
    b=M('green'); b.set(Base_Color=b.ramp(b.noise(3,7,dist=.8),[(.3,'#0f3a34'),(.7,'#17504a')]),Roughness=.85); b.bump(b.noise(180,4),.08,.002); ground(b.m)
elif D=='sat':
    b=M('stone'); b.set(Base_Color=b.mix(.5,b.ramp(b.noise(2.6,9,dist=1.4),[(.28,'#cbbfa9'),(.5,'#ddd3c0'),(.74,'#ebe4d6')]),b.ramp(b.noise(120,3),[(.3,'#d9d0c2'),(.6,'#ffffff')]),'MULTIPLY'),Roughness=.85); b.bump(b.math('ADD',b.ramp(b.voro(60),[(0,0.),(.16,.0),(.24,1.),(1,1.)]),b.math('MULTIPLY',b.noise(90,6),.5)),.30,.003); ground(b.m); a=M('soil'); a.set(Base_Color='#33401d',Roughness=1.); word(a.m,.055,.016); emblem(a.m,.006,.0008); objs=[o for o in parts]; big=objs[:3]; small=objs[3:]
    m=M('moss'); at=m.n('ShaderNodeAttribute',attribute_name='Col'); m.set(Base_Color=at.outputs[0],Roughness=.6); tr=m.n('ShaderNodeBsdfTranslucent'); x=m.n('ShaderNodeMixShader'); x.inputs[0].default_value=.35; m.link(at.outputs[0],tr.inputs[0]); m.link(m.p.outputs[0],x.inputs[1]); m.link(tr.outputs[0],x.inputs[2]); m.link(x.outputs[0],m.t.nodes['Material Output'].inputs[0])
    p,n=grown(big,int(230000),None,None); lump=np.sin(p[:,0]*41+np.sin(p[:,1]*33)*2)*np.sin(p[:,1]*47+np.sin(p[:,0]*29)*2); p=p+n*(.004*np.clip(lump,0,1))[:,None]; o=blades(p,n,.0092,.0017,['#5d7f2b','#6f9632','#87ab3d','#4a6b27','#9dba4c']); o.data.materials.append(m.m); q,n2=grown(small,42000,None,None); o=blades(q,n2,.0030,.0008,['#4f7027','#64862f','#45622a']); o.data.materials.append(m.m)
    i=np.flatnonzero((n[:,2]>.9))[:: max(1,int((n[:,2]>.9).sum()/85))]; fl=bpy.data.meshes.new('f'); v=[];fc=[];cc=[]
    for c in p[i]:                                                  # small white flowers, five petals
        h=np.array(c)+(0,0,.014+R.random()*.006); r=R.uniform(.0048,.0075); ph=R.random()*6; t=np.array((R.uniform(-.3,.3),R.uniform(-.3,.3)))
        for k in range(5):
            a0=ph+k*2*pi/5; b0=len(v)
            for (ra,da) in ((.12,0),(.75,-.42),(1.,0),(.75,.42)): x_,y_=math.cos(a0+da)*ra*r,math.sin(a0+da)*ra*r; v.append((h[0]+x_,h[1]+y_,h[2]+x_*t[0]+y_*t[1]+.0012*ra)); cc.append((.93,.92,.86,1) if ra>.2 else (.80,.62,.12,1))
            fc.append((b0,b0+1,b0+2,b0+3))
    fl.from_pydata(v,[],fc); at=fl.color_attributes.new('Col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.array(cc,'f4').ravel()); fl.materials.append(m.m); S.collection.objects.link(bpy.data.objects.new('f',fl))
# --- light ------------------------------------------------------------------------------------------
import mathutils as mu
def area(p,to,sx,sy,power): l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.energy=power; l.size=sx; l.size_y=sy; o=bpy.data.objects.new('a',l); o.location=p; o.rotation_euler=(mu.Vector(to)-mu.Vector(p)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=1. if L=='sky' else 0.
if L in('left','right'):
    s=-1 if L=='left' else 1
    if D=='fri': area((s*1.5,1.0,1.5),(0,0,0),1.6,.25,46); area((s*.5,-.4,2.4),(0,0,0),.16,2.2,16)
    else: l=bpy.data.lights.new('s','SUN'); l.energy=3.2; l.angle=.035; o=bpy.data.objects.new('s',l); o.rotation_euler=(mu.Vector((0,0,0))-mu.Vector((s*1.25,.75,.80 if D=='mon' else 1.75))).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
if D=='fri' and L=='sky':                                          # something for the gold to mirror: bright above, dark towards the floor
    t=w.node_tree; g_=t.nodes.new('ShaderNodeTexGradient'); mp=t.nodes.new('ShaderNodeMapping'); tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Generated'],mp.inputs[0]); mp.inputs['Rotation'].default_value=(0,0,pi/2); mp.inputs['Location'].default_value=(.35,0,0); r_=t.nodes.new('ShaderNodeValToRGB'); e=r_.color_ramp.elements; e[0].position=.15; e[0].color=(.10,.10,.10,1); e[1].position=.75; e[1].color=(1.15,1.15,1.15,1); t.links.new(mp.outputs[0],g_.inputs[0]); t.links.new(g_.outputs[0],r_.inputs[0]); t.links.new(r_.outputs[0],t.nodes['Background'].inputs[0])
cc=bpy.data.cameras.new('c'); cc.type='ORTHO'; cc.ortho_scale=1.77778; cam=bpy.data.objects.new('c',cc); cam.location=(0,0,3); S.collection.objects.link(cam); S.camera=cam; S.render.filepath=OUT
if os.environ.get('PART'): R_=S.render; R_.use_border=True; R_.border_min_x,R_.border_max_x,R_.border_min_y,R_.border_max_y=[float(v) for v in os.environ['PART'].split(',')]   # only this part of the picture
bpy.ops.render.render(write_still=True)
