# Four snow globes on a table, one for each season. python scene.py <light: sky left right lamp> <out .exr> <width> <samples> <font .ttf>
# One unit is the height of the picture. The camera stands 4 before the globes and a little higher; x right, y away, z up. Without the wall behind: the page paints it
import bpy,os,sys,math,random
import mathutils as mu,numpy as np
L,OUT,W,N,FONT=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; pi=math.pi; R=random.Random(4); G=np.random.default_rng(4); D=4.; EYE=.25; TOP=-.300
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=N; S.cycles.use_denoising=True; S.cycles.max_bounces=8; S.cycles.diffuse_bounces=4; S.cycles.transparent_max_bounces=12; S.cycles.sample_clamp_indirect=4; S.render.film_transparent=True; S.cycles.film_transparent_glass=True; S.render.resolution_x=W; S.render.resolution_y=W*9//16; f=S.render.image_settings; f.file_format='OPEN_EXR'; f.color_depth='16'; f.color_mode='RGBA'; S.view_settings.view_transform='Raw'
def rgb(h): h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255)/12.92 if int(h[i:i+2],16)<11 else ((int(h[i:i+2],16)/255+.055)/1.055)**2.4) for i in (0,2,4))+(1,)
def mat(name,c,rough=.7,c2=None,scale=(20,20,20),bump=0,metal=0,glow=None,coat=0,vary=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=rgb(c); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat
    if c2 or bump:
        co=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale; n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value=6; t.links.new(co.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],n.inputs['Vector'])
        if c2: r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.68; r.color_ramp.elements[0].color=rgb(c2); r.color_ramp.elements[1].color=rgb(c); t.links.new(n.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],p.inputs['Base Color'])
        if bump: b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.6; b.inputs['Distance'].default_value=bump; t.links.new(n.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],p.inputs['Normal'])
    if vary: a=t.nodes.new('ShaderNodeAttribute'); a.attribute_name='Col'; t.links.new(a.outputs[0],p.inputs['Base Color']); p.inputs['Subsurface Weight'].default_value=.0
    if glow and L=='lamp': p.inputs['Emission Color'].default_value=rgb(glow[0]); p.inputs['Emission Strength'].default_value=glow[1]
    return m
def put(o,m,at=None): o.data.materials.append(m); S.collection.objects.link(o) if o.name not in S.collection.objects else None; return o
def mesh(name,v,q,m,smooth=False): me=bpy.data.meshes.new(name); me.from_pydata([tuple(a) for a in v],[],q); me.materials.append(m); me.update(); o=bpy.data.objects.new(name,me); S.collection.objects.link(o); me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons)); return o
def box(x,y,z,a,b,c,m,rot=0,bev=.0): bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(a,b,c); o.rotation_euler.z=rot; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m); (lambda q:(setattr(q,'width',bev),setattr(q,'segments',2)))(o.modifiers.new('b','BEVEL')) if bev else None; return o
def turned(prof,m,n=96,at=(0,0,0)): v=[(at[0]+r*math.cos(i*2*pi/n),at[1]+r*math.sin(i*2*pi/n),at[2]+z) for r,z in prof for i in range(n)]; k=len(prof); return mesh('turned',v,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(k-1) for i in range(n)],m,True)
def ball(x,y,z,r,m,s=(1,1,1),seg=32): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=seg,ring_count=seg//2); o=bpy.context.object; o.scale=s; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def rod(p,rad,m,res=6): c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=res; c.use_fill_caps=True; s=c.splines.new('POLY' if len(p)<4 else 'NURBS'); s.points.add(len(p)-1); s.use_endpoint_u=True; s.order_u=3; [(setattr(s.points[i],'co',(*q,1)),setattr(s.points[i],'radius',r)) for i,(q,r) in enumerate(zip(p,rad))]; c.materials.append(m); o=bpy.data.objects.new('c',c); S.collection.objects.link(o); return o
def leaves(P,size,cols,m,flat=.45,up=None):                          # many small leaves or petals, each a bent diamond, a colour of its own
    P=np.array(P); n=len(P); a=G.normal(0,1,(n,3)); a/=np.linalg.norm(a,axis=1)[:,None]; b=np.cross(a,G.normal(0,1,(n,3))); b/=np.linalg.norm(b,axis=1)[:,None]; c=np.cross(a,b); s=size*G.uniform(.7,1.3,(n,1)); v=np.stack([P-a*s,P-b*s*.6+c*s*flat*.4,P+a*s,P+b*s*.6+c*s*flat*.4],1); me=bpy.data.meshes.new('l'); me.from_pydata(v.reshape(-1,3).tolist(),[],[(i*4,i*4+1,i*4+2,i*4+3) for i in range(n)]); at=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); q=np.array([rgb(k) for k in cols])[G.integers(0,len(cols),n)]; q[:,:3]*=G.uniform(.8,1.2,(n,1)); at.data.foreach_set('color',np.repeat(np.clip(q,0,1),4,0).ravel().astype('f4')); me.materials.append(m); o=bpy.data.objects.new('l',me); S.collection.objects.link(o); return o
def tree(x,y,z,h,m,seed,spread=.9,start=.42):                        # a trunk that forks; gives back the points of its twigs
    r=random.Random(seed); tips=[]
    def grow(p,d,l,w,n):
        q=[p]; 
        for i in range(4): d=(d+mu.Vector((r.gauss(0,.10),r.gauss(0,.10),.05))).normalized(); q.append(q[-1]+d*l/4)
        rod([tuple(a) for a in q],[w*(1-.09*i) for i in range(5)],m,3)
        if n<3: tips.extend(q[1:])
        if n:
            for k in range(3 if n>2 else 2+(r.random()<.5)): a=r.uniform(0,2*pi); grow(q[-1] if k else q[-2],(d*.75+mu.Vector((math.cos(a),math.sin(a),.25))*spread*.7).normalized(),l*r.uniform(.62,.80),w*.62,n-1)
    grow(mu.Vector((x,y,z)),mu.Vector((.08,0,1)),h*start,h*.045,4); return tips
bark=mat('bark','#5b4438',.9,'#3d2b23',(60,60,60),.01); wood=mat('base','#5a3320',.38,'#3a1f12',(3,3,26),.0004,coat=.25); brass=mat('brass','#c99b48',.28,metal=1); snow=mat('snow','#f4f7fb',.75,bump=.012,scale=(30,30,30)); stone=mat('stone','#9b978d',.85,'#7d7a72',(30,30,30),.01); cream=mat('cream','#efe5d0',.8); red=mat('red','#b8352b',.5); white=mat('white','#f3f1ec',.55); leafm=mat('leaf','#ffffff',.6,vary=True); dark=mat('dark','#2f3336',.6); lit=mat('lit','#ffe3a6',.5,glow=('#ffb454',26.)); beam=mat('beam','#7a4a30',.65); table=mat('table','#c99f70',.42,'#a97a4c',(1.2,16,16),.0010,coat=.15)
RAD=.162; X=(-.645,-.215,.215,.645); CZ=TOP+.076+RAD*.86
gl=bpy.data.materials.new('glass'); gl.use_nodes=True; t=gl.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); mx=t.nodes.new('ShaderNodeMixShader'); tr=t.nodes.new('ShaderNodeBsdfTransparent'); gs=t.nodes.new('ShaderNodeBsdfGlossy'); gs.inputs['Roughness'].default_value=.012; fr=t.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.45; lp=t.nodes.new('ShaderNodeLightPath'); mt=t.nodes.new('ShaderNodeMath'); mt.operation='MULTIPLY'; t.links.new(fr.outputs[0],mt.inputs[0]); t.links.new(lp.outputs['Is Camera Ray'],mt.inputs[1]); t.links.new(mt.outputs[0],mx.inputs[0]); t.links.new(tr.outputs[0],mx.inputs[1]); t.links.new(gs.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0])
def dome(gm,h=.10,z=-.46,lump=0):                                    # the ground in the globe
    n=72; k=22; rr=math.sqrt(1-z*z)*.985; f=lambda x,y:z+h*(1-(x*x+y*y)/rr/rr)+lump*(math.sin(x*7+1)*math.cos(y*6)+.5*math.sin(x*13+y*9)); v=[(0,0,f(0,0))]+[(rr*j/k*math.cos(i*2*pi/n),rr*j/k*math.sin(i*2*pi/n),f(rr*j/k*math.cos(i*2*pi/n),rr*j/k*math.sin(i*2*pi/n))) for j in range(1,k+1) for i in range(n)]; mesh('ground',v,[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+(j-1)*n+i,1+j*n+i,1+j*n+(i+1)%n,1+(j-1)*n+(i+1)%n) for j in range(1,k) for i in range(n)],gm,True); return f
def scatter(f,n,r0=.05,r1=.80): a=G.uniform(0,2*pi,n); r=np.sqrt(G.uniform(r0*r0,r1*r1,n)); return [(r_*math.cos(q),r_*math.sin(q),f(r_*math.cos(q),r_*math.sin(q))+.012) for q,r_ in zip(a,r)]
def roof(x,y,z,w,d,h,m,lift=.07,over=.0,snowy=False):               # a tiled roof with corners that rise
    n=28; k=10; V=[]; Q=[]
    for s in (-1,1):
        o=len(V)
        for j in range(k+1):
            for i in range(n+1): u=i/n*2-1; t=j/k; e=t**1.0; ww=w*(.62+.38*t); V.append((x+u*ww,y+s*d*t,z+h*(1-t)**1.35+lift*abs(u)**3*t*t+(.0 if snowy else .009*(math.cos(i*pi)*.5+.5)))) 
        Q+=[(o+j*(n+1)+i,o+j*(n+1)+i+1,o+(j+1)*(n+1)+i+1,o+(j+1)*(n+1)+i)[::s] for j in range(k) for i in range(n)]
    o=mesh('roof',V,Q,m,snowy); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.030; q.offset=1; rod([(x-w*.64,y,z+h+.03),(x,y,z+h+.012),(x+w*.64,y,z+h+.03)],[.022]*3,m); return o
def group(fn,cx,name):
    before=set(S.objects); fn(); got=[o for o in S.objects if o not in before]; e=bpy.data.objects.new('e',None); S.collection.objects.link(e)
    for o in got: o.parent=e
    e.location=(cx,0,CZ); e.scale=(RAD,RAD,RAD)
    turned([(0,0),(.142,0),(.146,.004),(.146,.014),(.137,.020),(.134,.030),(.128,.048),(.118,.060),(.116,.070),(.108,.076),(.0,.076)],wood,at=(cx,0,TOP)); turned([(.1165,0),(.1185,.0025),(.1165,.005)],brass,at=(cx,0,TOP+.063)); ball(cx,0,CZ,RAD,gl,seg=128); inside=ball(cx,0,CZ,RAD*.985,gl,seg=16); bpy.data.objects.remove(inside)
    c=bpy.data.curves.new('t','FONT'); c.font=F; c.body=name; c.size=.0265; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.0012; c.bevel_depth=.0003; c.materials.append(brass); o=bpy.data.objects.new('t',c); o.location=(cx,-.1345,TOP+.0385); o.rotation_euler=(pi/2-.12,0,0); S.collection.objects.link(o)
F=bpy.data.fonts.load(FONT)
def spring():
    f=dome(mat('grass1','#93b464',.9,'#7c9f52',(9,9,9),.02),lump=.012); tips=tree(-.18,.10,f(-.18,.1)-.02,1.22,bark,8,1.0,.36); P=[(p.x+G.normal(0,.055),p.y+G.normal(0,.055),p.z+G.normal(0,.045)) for p in tips for _ in range(22)]; P=[p for p in P if p[0]**2+p[1]**2+p[2]**2<.86 and p[2]>-.12]; leaves(P,.026,['#f7c6d3','#fbdde4','#f2a9bd','#fff1f3','#f6b9c9'],leafm); leaves(scatter(f,520),.018,['#f7c6d3','#fbdde4','#f2a9bd'],leafm,.1)
    x,y=.40,-.18; z=f(x,y); [box(x+i*.13,y+j*.05,z+.045,.018,.018,.10,dark) for i in (-1,1) for j in (-1,1)]; [box(x,y-.055+i*.036,z+.10,.36,.028,.016,beam,bev=.003) for i in range(4)]; [box(x,y+.075,z+.15+i*.042,.36,.014,.030,beam,bev=.003) for i in range(3)]
    x,y=.62,.18; z=f(x,y); rod([(x,y,z),(x,y,z+.56)],[.013,.011],dark); box(x,y,z+.62,.085,.085,.11,lit); ball(x,y,z+.70,.07,dark,(1,1,.35)); ball(x,y,z+.56,.055,dark,(1,1,.25))
    for i in range(46): a=G.uniform(0,2*pi); r=G.uniform(.45,.8); ball(r*math.cos(a),r*math.sin(a),f(r*math.cos(a),r*math.sin(a))+.012,.016,[cream,mat('y%d'%i,'#f5cf5a',.6)][i%2],seg=8)
def summer():
    sea=mat('sea','#2d86a6',.12,'#4fb3bf',(5,5,5),.045); f=dome(sea,.0,-.42,.006)
    for i in range(26): a=G.uniform(0,2*pi); r=G.uniform(0,.30)**.8; ball(.22+r*math.cos(a),.16+r*.8*math.sin(a),-.42+.10*(1-r/.34),G.uniform(.06,.13),stone,(1,1,.7),12)
    x,y=.22,.16; turned([(.115,0),(.082,.62),(.082,.62)],white,48,(x,y,-.32)); 
    for i in range(3): z0=.10+i*.20; g=lambda z:.115-.033*z/.62+.0016; turned([(g(z0),z0),(g(z0+.10),z0+.10)],red,48,(x,y,-.32))
    turned([(0,0),(.115,0),(.115,.022),(0,.022)],dark,40,(x,y,.30)); turned([(.0,0),(.062,0),(.062,.105),(0,.105)],lit,32,(x,y,.322)); [rod([(x+.066*math.cos(a),y+.066*math.sin(a),.32),(x+.066*math.cos(a),y+.066*math.sin(a),.43)],[.005]*2,dark) for a in [i*pi/3 for i in range(6)]]; turned([(.090,0),(.02,.075),(.0,.10)],red,40,(x,y,.427)); turned([(.105,.0),(.105,.004)],dark,40,(x,y,.375))
    hull=[(-.17,0,.07),(-.13,.05,.0),(.10,.05,.0),(.17,0,.07),(-.13,-.05,.0),(.10,-.05,.0),(-.15,.062,.07),(.11,.062,.07),(-.15,-.062,.07),(.11,-.062,.07)]; bx,by,bz=-.42,-.20,-.415; o=mesh('hull',[(bx+a,by+b,bz+c) for a,b,c in hull],[(0,6,1),(0,1,4),(0,4,8),(6,7,2,1),(8,4,5,9),(7,3,2),(9,5,3),(2,3,5),(0,8,9,3,7,6),(1,2,5,4)],white); rod([(bx,by,bz+.05),(bx,by,bz+.50)],[.008,.006],beam); mesh('sail',[(bx-.012,by,bz+.10),(bx-.012,by,bz+.49),(bx-.15,by+.03,bz+.11)],[(0,1,2)],white); mesh('sail2',[(bx+.012,by,bz+.10),(bx+.012,by,bz+.45),(bx+.13,by+.03,bz+.11)],[(0,1,2)],red)
    for cx,cy,cz,s in ((-.40,.35,.42,1.),(.52,.40,.12,.7)): [ball(cx+a*s,cy,cz+b*s,r*s,snow,(1,.7,.8),20) for a,b,r in ((-.13,0,.075),(0,.035,.105),(.12,.0,.08),(.03,-.02,.09))]
    leaves([(a,b,-.408+G.normal(0,.004)) for a,b,_ in scatter(lambda x,y:0,240,.1,.84)],.016,['#e8f6f6','#bfe4e6'],leafm,.05)
def autumn():
    f=dome(mat('grass3','#b48a4a',.9,'#94743c',(9,9,9),.02),lump=.012); x,y=.26,.05; z=f(x,y); box(x,y,z+.03,.62,.46,.08,stone,bev=.01); [rod([(x+i*.24,y+j*.16,z+.05),(x+i*.24,y+j*.16,z+.40)],[.018]*2,red) for i in (-1,0,1) for j in (-1,1)]; box(x,y,z+.40,.56,.40,.035,mat('green','#3f7a68',.6)); box(x,y,z+.105,.54,.37,.03,beam); [box(x,y+j*.17,z+.17,.52,.012,.012,beam) for j in (-1,1)]; roof(x,y,z+.42,.44,.34,.20,mat('tile','#4b5257',.6))
    ball(x,y,z+.33,.032,lit,(1,1,1.3))
    for (tx,ty,h,s,cols) in ((-.46,.12,1.05,5,['#d8432a','#e8692c','#b92d22','#f08a35']),(.02,.55,.95,12,['#f0b429','#f6cf4a','#e39a1f']),(-.12,-.42,.42,21,['#e8692c','#f0b429','#d8432a'])):
        tips=tree(tx,ty,f(tx,ty)-.02,h,bark,s,.95,.36); P=[(p.x+G.normal(0,.05),p.y+G.normal(0,.05),p.z+G.normal(0,.045)) for p in tips for _ in range(18 if h>.5 else 9)]; leaves([p for p in P if p[0]**2+p[1]**2+p[2]**2<.86],.026,cols,leafm)
    leaves(scatter(f,900),.021,['#d8432a','#e8692c','#f0b429','#b92d22'],leafm,.15)
def winter():
    f=dome(snow,lump=.018); x,y=.24,.10; z=f(x,y); box(x,y,z+.15,.44,.36,.34,mat('log','#8a5a3a',.7,'#6d4328',(4,4,40),.02)); mesh('gable',[(x-.22,y-.18,z+.32),(x+.22,y-.18,z+.32),(x,y-.18,z+.55),(x-.22,y+.18,z+.32),(x+.22,y+.18,z+.32),(x,y+.18,z+.55)],[(0,1,2),(3,5,4)],beam)
    for s in (-1,1): o=mesh('r',[(x,y-.24,z+.57),(x,y+.24,z+.57),(x+s*.31,y+.24,z+.29),(x+s*.31,y-.24,z+.29)],[(0,1,2,3)[::s]],snow); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.055; q.offset=0; q=o.modifiers.new('b','BEVEL'); q.width=.022; q.segments=4
    box(x-.10,y-.183,z+.18,.11,.012,.12,lit); box(x-.10,y-.187,z+.18,.012,.012,.12,beam); box(x-.10,y-.187,z+.18,.11,.012,.012,beam); box(x+.10,y-.183,z+.11,.11,.014,.22,red); box(x+.12,y+.06,z+.60,.07,.07,.16,stone); box(x+.12,y+.06,z+.69,.085,.085,.03,snow,bev=.01)
    pine=mat('pine','#2f5a45',.85,'#24483a',(20,20,20),.03)
    for tx,ty,h in ((-.46,.22,.98),(-.20,.52,.80),(.60,.40,.72),(-.66,-.10,.50)):
        z=f(tx,ty); rod([(tx,ty,z-.02),(tx,ty,z+h*.2)],[.03,.028],bark)
        for i in range(5): t=i/5; r=h*.27*(1-t*.80); zz=z+h*(.14+t*.70); hh=h*.30*(1-t*.30); n=22; prof=[(r*(1+.0),0),(r*.55,hh*.42),(.004,hh)]; turned(prof,pine,n,(tx,ty,zz)); turned([(r*.86,hh*.17),(r*.60,hh*.47),(.0,hh*1.04)],snow,n,(tx,ty,zz))
    x,y=-.16,-.40; z=f(x,y); ball(x,y,z+.075,.095,snow); ball(x,y,z+.205,.068,snow); ball(x,y,z+.305,.050,snow); [ball(x+i*.018,y-.046,z+.318,.007,dark,seg=8) for i in (-1,1)]; rod([(x,y-.046,z+.305),(x+.012,y-.095,z+.300)],[.009,.001],mat('carrot','#e8792c',.6)); turned([(.053,0),(.058,.012),(.053,.026)],red,24,(x,y,z+.250)); rod([(x+.03,y-.045,z+.26),(x+.045,y-.075,z+.17)],[.014,.012],red); [rod([(x+s*.06,y,z+.22),(x+s*.15,y-.02,z+.28)],[.006,.004],bark) for s in (-1,1)]
for fn,x,n in zip((spring,summer,autumn,winter),X,('봄','여름','가을','겨울')): group(fn,x,n)
box(0,.0,TOP-.03,5.,1.4,.06,table,bev=.006)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=1. if L=='sky' else 0
def window(x,z,e):                                                   # what the glass mirrors: a window with a cross
    m=bpy.data.materials.new('win'); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=(1,1,1,1); p.inputs['Emission Strength'].default_value=e
    for i in (-1,1):
        for j in (-1,1): bpy.ops.mesh.primitive_plane_add(size=1,location=(x+i*.55,-3.2,z+j*.75)); o=bpy.context.object; o.scale=(1.0,1.4,1); o.rotation_euler=(pi/2,0,-.5 if x<0 else .5); o.data.materials.append(m); o.visible_camera=False; o.visible_diffuse=False; o.visible_shadow=False; o.visible_transmission=False
if L=='sky': window(-3.4,2.4,5.)
SUN={'left':(-.80,-.62,.70),'right':(.80,-.62,.62)}
if L in SUN: l=bpy.data.lights.new('s','SUN'); l.energy=3.1; l.angle=.03; o=bpy.data.objects.new('s',l); o.rotation_euler=(-mu.Vector(SUN[L])).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
if L=='lamp':
    k=RAD
    for i,(a,b,c,e,r) in enumerate(((.62,.18,.22,.045,.012),(.22,.16,.40,.050,.012),(.26,.05,-.06,.040,.008),(.14,-.22,-.16,.030,.010),(.24,.05,-.02,.0,.01))):
        if e: l=bpy.data.lights.new('p','POINT'); l.energy=e; l.shadow_soft_size=r; l.color=(1,.72,.42); o=bpy.data.objects.new('p',l); j=(0,1,2,3)[i]; o.location=(X[j]+a*k,b*k-(.02 if i==0 else 0),CZ+c*k); S.collection.objects.link(o)
    l=bpy.data.lights.new('a','AREA'); l.energy=6.; l.size=.9; l.color=(1,.80,.56); o=bpy.data.objects.new('a',l); o.location=(0,-.7,1.6); o.rotation_euler=(-.35,0,0); S.collection.objects.link(o)
cc=bpy.data.cameras.new('c'); cc.sensor_width=36; cc.lens=36*D/(16/9); cc.shift_y=-EYE/(16/9); cam=bpy.data.objects.new('c',cc); cam.location=(0,-D,EYE); cam.rotation_euler=(pi/2,0,0); S.collection.objects.link(cam); S.camera=cam; S.render.filepath=OUT
if os.environ.get('PART'): R_=S.render; R_.use_border=True; R_.border_min_x,R_.border_max_x,R_.border_min_y,R_.border_max_y=[float(v) for v in os.environ['PART'].split(',')]
bpy.ops.render.render(write_still=True)
