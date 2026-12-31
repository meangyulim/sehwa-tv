# What there is outside the misted window: a street in front of a school, blocks of flats, hills. python view.py <pass> <out folder> <width> <samples>; pass: day, night, mask, dist
import bpy,sys,math,random
import numpy as np
which,out,W,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); random.seed(3); bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.samples=N; S.cycles.use_denoising=which in ('day','night'); S.cycles.max_bounces=3; S.render.resolution_x=W; S.render.resolution_y=W*9//16; S.render.film_transparent=True; S.render.image_settings.file_format='OPEN_EXR'; S.render.image_settings.color_depth='16'; S.render.image_settings.color_mode='RGBA'; S.render.threads_mode='AUTO'; S.render.use_persistent_data=False
def away(m):
    t=m.node_tree; o=t.nodes.new('ShaderNodeOutputMaterial'); e=t.nodes.new('ShaderNodeEmission'); c=t.nodes.new('ShaderNodeCameraData'); q=t.nodes.new('ShaderNodeMath'); q.operation='DIVIDE'; q.inputs[1].default_value=1000; t.links.new(c.outputs[2],q.inputs[0]); t.links.new(q.outputs[0],e.inputs[1]); t.links.new(e.outputs[0],o.inputs[0]); return m
def mat(name,colour,kind,rough=.8,lights=None):
    # kind: what the mask says about it. red: leaves, green: where snow stays, blue: glass and light
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial')
    if which=='dist': return away(m)
    if which=='mask': e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*kind,1); t.links.new(e.outputs[0],o.inputs[0]); return m
    if which=='night':
        e=t.nodes.new('ShaderNodeEmission'); d=t.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(*[c*.55 for c in colour],1); a=t.nodes.new('ShaderNodeAddShader'); t.links.new(d.outputs[0],a.inputs[0]); t.links.new(e.outputs[0],a.inputs[1]); t.links.new(a.outputs[0],o.inputs[0]); e.inputs[0].default_value=(*(lights or (0,0,0)),1); e.inputs[1].default_value=1 if lights else 0; return m
    p=t.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value=(*colour,1); p.inputs['Roughness'].default_value=rough; t.links.new(p.outputs[0],o.inputs[0]); return m
def flats(name,wall,cols,rows,share):
    # a wall with windows, by functions of the place on it
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear()
    if which=='dist': return away(m)
    L=t.links; new=t.nodes.new; o=new('ShaderNodeOutputMaterial')
    def M(op,a,b=None,c=None):
        n=new('ShaderNodeMath'); n.operation=op
        for i,v in enumerate((a,b,c)):
            if v is None: continue
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: L.new(v,n.inputs[i])
        return n.outputs[0]
    uv=new('ShaderNodeUVMap'); s=new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0],s.inputs[0]); u=M('MULTIPLY',s.outputs[0],1.0); v=M('MULTIPLY',s.outputs[1],1.0); fu=M('FRACT',u); fv=M('FRACT',v)
    box=lambda f,a,b:M('MULTIPLY',M('GREATER_THAN',f,a),M('LESS_THAN',f,b)); win=M('MULTIPLY',box(fu,.14,.86),box(fv,.26,.82)); bar=M('SUBTRACT',1,box(fu,.485,.515)); win=M('MULTIPLY',win,bar); ge=new('ShaderNodeNewGeometry'); g=new('ShaderNodeSeparateXYZ'); L.new(ge.outputs['Normal'],g.inputs[0]); side=M('LESS_THAN',M('ABSOLUTE',g.outputs[2]),.5); win=M('MULTIPLY',win,side)
    cv=new('ShaderNodeCombineXYZ'); L.new(M('FLOOR',u),cv.inputs[0]); L.new(M('FLOOR',v),cv.inputs[1]); oi=new('ShaderNodeObjectInfo'); L.new(M('MULTIPLY',oi.outputs['Random'],97),cv.inputs[2]); w=new('ShaderNodeTexWhiteNoise'); L.new(cv.outputs[0],w.inputs[0]); lit=M('MULTIPLY',win,M('LESS_THAN',w.outputs[0],share))
    if which=='mask':
        e=new('ShaderNodeEmission'); c=new('ShaderNodeCombineColor'); L.new(M('SUBTRACT',1,side),c.inputs[1]); L.new(win,c.inputs[2]); L.new(c.outputs[0],e.inputs[0]); L.new(e.outputs[0],o.inputs[0]); return m
    if which=='night':
        r=new('ShaderNodeValToRGB'); L.new(w.outputs[1],r.inputs[0]); r.color_ramp.elements[0].color=(1,.52,.18,1); r.color_ramp.elements[1].color=(.80,.90,1,1); k=r.color_ramp.elements.new(.55); k.color=(1,.74,.38,1); e=new('ShaderNodeEmission'); L.new(r.outputs[0],e.inputs[0]); L.new(M('MULTIPLY',lit,1.25),e.inputs[1]); d=new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(*[c*.5 for c in wall],1); a=new('ShaderNodeAddShader'); L.new(d.outputs[0],a.inputs[0]); L.new(e.outputs[0],a.inputs[1]); L.new(a.outputs[0],o.inputs[0]); return m
    p=new('ShaderNodeBsdfPrincipled'); x=new('ShaderNodeMix'); x.data_type='RGBA'; L.new(win,x.inputs[0]); x.inputs[6].default_value=(*wall,1); x.inputs[7].default_value=(.10,.14,.18,1); L.new(x.outputs[2],p.inputs['Base Color']); L.new(M('SUBTRACT',.8,M('MULTIPLY',win,.65)),p.inputs['Roughness']); L.new(p.outputs[0],o.inputs[0]); return m
def box(x,y,z,a,b,c,m,cell=None,turn=0):
    hx,hy=a/2,b/2; v=[(-hx,-hy,0),(hx,-hy,0),(hx,hy,0),(-hx,hy,0),(-hx,-hy,c),(hx,-hy,c),(hx,hy,c),(-hx,hy,c)]; f=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)]; me=bpy.data.meshes.new('b'); me.from_pydata(v,[],f); uv=me.uv_layers.new(name='UVMap'); W_=cell or (3.6,3.0)
    for i,l in enumerate((a,b,a,b)):
        n=max(1,round(l/W_[0])); h=max(1,round(c/W_[1])); k=i*4
        for j,(p,q) in enumerate(((0,0),(n,0),(n,h),(0,h))): uv.data[k+j].uv=(p+i*40,q)
    o=bpy.data.objects.new('b',me); o.location=(x,y,z); o.rotation_euler[2]=turn; me.materials.append(m); S.collection.objects.link(o); return o
walls=[flats('w%d'%i,c,0,0,s) for i,(c,s) in enumerate((((.72,.70,.66),.42),((.62,.58,.52),.50),((.78,.77,.75),.36),((.50,.36,.29),.55),((.55,.60,.64),.45)))]
ground=mat('ground',(.16,.17,.17),(0,.75,0)); yard=mat('yard',(.42,.34,.25),(0,1,0)); road=mat('road',(.075,.078,.085),(0,.30,0),.5); line=mat('line',(.7,.7,.66),(0,.35,0)); green=mat('leaf',(.17,.22,.09),(1,.35,0)); far=mat('hill',(.15,.20,.17),(.55,.55,0)); wood=mat('wood',(.10,.075,.055),(0,0,0)); dark=mat('dark',(.10,.10,.11),(0,0,0)); wallm=mat('fence',(.60,.42,.33),(0,.2,0))
def plane(x,y,a,b,z,m,turn=0): o=box(x,y,z-.02,a,b,.02,m,turn=turn); return o
plane(0,600,3000,1400,0,ground); plane(0,26,150,46,.04,yard); plane(0,72,900,17,.05,road); plane(46,300,13,440,.06,road,-.10)
for i in range(-60,61): plane(i*7,72,3.2,.22,.09,line)
for i in range(8): plane(30+i*0,65.5+i*1.9,5,.9,.10,line)
box(0,58,0,220,.5,1.6,wallm)
# the blocks: each row farther off and taller
for r,(y,n,h0,h1,sp) in enumerate(((108,9,7,14,27),(150,8,10,24,34),(215,9,18,38,42),(300,11,24,50,50),(420,13,30,64,66))):
    for i in range(n):
        x=(i-(n-1)/2)*sp+random.uniform(-6,6)+(r%2)*sp*.4
        if abs(x-46+ (y-72)*.10*-1)<13: x+=22
        a=random.uniform(.55,.86)*sp; h=random.uniform(h0,h1); m=walls[(i*3+r*2+random.randrange(2))%5]; t=random.uniform(-.16,.16); box(x,y+random.uniform(-6,6),0,a,12+random.random()*4,h,m,(3.4,2.9),t); box(x+a*.15,y,h,a*.22,5,3,m,(30,30),t)
# a hill with a tower on it
n=90; X=np.linspace(-1100,1100,n); Y=np.linspace(560,1300,40); v=[]; rr=np.random.default_rng(5); ph=rr.uniform(0,6.28,(7,2)); 
for yy in Y:
    for xx in X:
        z=sum(np.sin(xx/(260/(k+1))+ph[k,0])*np.sin(yy/(240/(k+1))+ph[k,1])/(k+1)**1.3 for k in range(7)); e=np.exp(-((xx+230)/230)**2)*125+np.exp(-((xx-560)/300)**2)*105+45; v.append((xx,yy,max(0,(e+z*20)*np.sin(np.clip((yy-560)/420,0,1)*np.pi/2))))
f=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(39) for i in range(n-1)]; me=bpy.data.meshes.new('hill'); me.from_pydata(v,[],f); me.materials.append(far); S.collection.objects.link(bpy.data.objects.new('hill',me)); [setattr(p,'use_smooth',True) for p in me.polygons]
tower=mat('tower',(.55,.55,.56),(0,.2,0),lights=(.25,.55,1.0)); top=max((q for q in v if -300<q[0]<-150),key=lambda q:q[2]); box(top[0],top[1],top[2]-5,5,5,48,tower); box(top[0],top[1],top[2]+38,17,17,9,tower); box(top[0],top[1],top[2]+44,2,2,40,tower)
# trees: heaps of leaves
def ball():
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1); o=bpy.context.object; k=np.random.default_rng(1)
    for w in o.data.vertices: w.co*=1+.16*math.sin(w.co.x*9+1)*math.sin(w.co.y*8+2)*math.sin(w.co.z*9)+k.normal(0,.05)
    [setattr(p,'use_smooth',True) for p in o.data.polygons]; o.data.materials.append(green); me=o.data; bpy.data.objects.remove(o); return me
B=ball()
def tree(x,y,h):
    for k in range(16):
        a=random.random()*6.28; q=random.random()**.5*h*.20; o=bpy.data.objects.new('t',B); r=h*random.uniform(.09,.17); o.location=(x+q*math.cos(a),y+q*math.sin(a),h*.62+random.uniform(-.18,.26)*h); o.scale=(r,r,r*.85); o.rotation_euler=(random.random()*6,random.random()*6,0); S.collection.objects.link(o)
    box(x,y,0,h*.035,h*.035,h*.6,wood)
for i in range(-16,17): tree(i*9.5+random.uniform(-2,2),61+random.uniform(-.8,.8),random.uniform(7,10.5))
for i in range(-16,17): tree(i*10.5+random.uniform(-2,2),84+random.uniform(-1,1),random.uniform(6,9))
for x,y,h in ((-26,33,13),(-33,40,11),(27,30,12.5),(35,38,12),(-15,47,8),(16,49,8)): tree(x,y,h)
# lamps, cars, signs
lamp=mat('lamp',(.8,.8,.8),(0,0,1),lights=(34,21,9)); red=mat('red',(.6,.05,.04),(0,0,1),lights=(16,.7,.4)); white=mat('white',(.9,.9,.9),(0,0,1),lights=(22,21,18)); go=mat('go',(.05,.5,.25),(0,0,1),lights=(1.2,14,7)); signs=[mat('s%d'%i,c,(0,0,1),lights=tuple(q*9 for q in c)) for i,c in enumerate(((.9,.2,.12),(.95,.62,.12),(.12,.55,.75),(.85,.25,.5),(.2,.7,.45)))]
for i in range(-9,10): x=i*21+5; box(x,63.2,0,.16,.16,8.2,dark); box(x,64.4,8.1,.34,2.0,.16,lamp)
for i in range(12): y=95+i*28; x=46+(y-300)*.10+7.4; box(x,y,0,.2,.2,8.5,dark); box(x-1,y,8.4,1.8,.4,.18,lamp)
for i in range(0): # the cars of the street are not in the picture: they drive
    x=random.uniform(-150,150); d=random.choice((-1,1)); y=72+d*random.choice((2.4,5.6)); c=mat('car%d'%i,random.choice(((.75,.76,.78),(.06,.06,.07),(.35,.37,.40),(.12,.18,.32),(.5,.08,.07))),(0,.7,0),.3); box(x,y,.35,4.4,1.8,.75,c); box(x-.2,y,1.1,2.4,1.6,.62,dark)
    for s in (-.6,.6): box(x+d*2.22,y+s,.72,.08,.40,.22,white); box(x-d*2.22,y+s,.80,.08,.42,.20,red)
for i in range(26):
    y=90+i*13+random.random()*6; s=random.choice((-1,1)); x=46+(y-300)*.10+s*2.6
    for q in (-.6,.6): box(x+q,y,.72,.40,.08,.24,white if s<0 else red)
for i in range(17): x=(i-8)*17+random.uniform(-4,4); box(x,100.4+random.uniform(-.5,.5),random.uniform(3.2,7.5),random.uniform(3,7),.25,random.uniform(.9,1.7),random.choice(signs))
for x in (30,60): box(x,64.3,0,.18,.18,6,dark); box(x-2,64.2,5.9,1.4,.2,.42,go)
c=bpy.data.cameras.new('c'); c.lens=36; cam=bpy.data.objects.new('c',c); cam.location=(0,-6,15.5); cam.rotation_euler=(math.radians(90.2),0,math.radians(-2)); S.collection.objects.link(cam); S.camera=cam; c.clip_end=5000
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
if which=='day':
    bg.inputs[0].default_value=(.62,.76,1,1); bg.inputs[1].default_value=.75; l=bpy.data.lights.new('sun','SUN'); l.energy=3.2; l.angle=.03; l.color=(1,.94,.84); o=bpy.data.objects.new('sun',l); o.rotation_euler=(math.radians(50),0,math.radians(-48)); S.collection.objects.link(o)
elif which=='night': bg.inputs[0].default_value=(.10,.16,.30,1); bg.inputs[1].default_value=.05
else: bg.inputs[1].default_value=0
S.view_settings.view_transform='Raw' if which in ('mask','dist') else 'Standard'; S.render.filepath=out+'/'+which; bpy.ops.render.render(write_still=True)
