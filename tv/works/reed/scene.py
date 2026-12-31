# Flowers on a long table, to be seen through a window of clear and of reeded glass. python scene.py <season 0 winter … 3 autumn> <out folder> <width> <samples> [night]
import bpy,sys,math,random
import numpy as np
K,OUT,W,N=int(sys.argv[1]),sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); NIGHT=len(sys.argv)>5; R=random.Random(20+K); pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=N; S.cycles.use_denoising=True; S.cycles.max_bounces=4; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.render.resolution_x=W; S.render.resolution_y=W*9//16; S.render.image_settings.file_format='PNG'; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'
rgb=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in (1,3,5))
def mat(name,c=None,rough=.6,thin=0,coat=0,metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; p.inputs['Roughness'].default_value=rough; p.inputs['Coat Weight'].default_value=coat; p.inputs['Metallic'].default_value=metal
    if c is not None: p.inputs['Base Color'].default_value=(*c,1)
    else: a=t.nodes.new('ShaderNodeAttribute'); a.attribute_name='Col'; t.links.new(a.outputs['Color'],p.inputs['Base Color'])
    if thin:                                                       # light comes through leaves and petals
        o=t.nodes['Material Output']; tr=t.nodes.new('ShaderNodeBsdfTranslucent'); x=t.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value=thin; t.links.new(p.outputs[0],x.inputs[1]); t.links.new(tr.outputs[0],x.inputs[2]); t.links.new(x.outputs[0],o.inputs[0])
        if c is not None: tr.inputs[0].default_value=(*c,1)
        else: t.links.new(a.outputs['Color'],tr.inputs[0])
    return m
PETAL=mat('petal',None,.55,.38); LEAF=mat('leaf',None,.42,.30); STEM=mat('stem',rgb('#5d7a45'),.6); BARK=mat('bark',rgb('#5b4434'),.9)
def mesh(v,f,c,m):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(q) for q in v],[],f); a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([np.array(c,'f4'),np.ones((len(c),1),'f4')],1).ravel()); me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o=bpy.data.objects.new('o',me); S.collection.objects.link(o); return o
def frame(n):
    n=np.array(n,float); n/=np.linalg.norm(n); a=np.cross(n,(0,0,1) if abs(n[2])<.9 else (1,0,0)); a/=np.linalg.norm(a); return n,a,np.cross(n,a)
# a flower of many petals. rows: (how many, how far open 0…1.6, length, width, how much the tip bends out)
def flower(p,n,r,rows,ca,cb,heart=None,frill=0):
    n,a,b=frame(n); v=[];f=[];c=[]; ph=R.random()*6; p=np.array(p,float); ca,cb=np.array(ca),np.array(cb)
    for k,(num,open_,L,wd,curl) in enumerate(rows):
        for i in range(num):
            t=ph+k*2.4+i*2*pi/num+R.uniform(-.08,.08); e=math.cos(t)*a+math.sin(t)*b; s=np.cross(n,e); o=open_+R.uniform(-.06,.06); base=len(v); q=p.copy()*1.; pos=p+e*r*.06*(1+.4*k); nu=7
            for u in range(nu):
                x=u/(nu-1); ang=o+curl*(x-.5); d=n*math.cos(ang)+e*math.sin(ang); up=e*math.cos(ang)*-1+n*math.sin(ang)
                if u: pos=pos+d*r*L/(nu-1)
                w=wd*r*max(.02,math.sin(pi*min(1,.10+.84*x**.85)))**.62
                for j in range(-2,3): y=j/2; v.append(pos+s*y*w+up*(w*.42*y*y)+n*frill*r*math.sin(j*3+u*2+i)*x); c.append((ca*(1-x)+cb*x)*R.uniform(.96,1.04))
            for u in range(nu-1):
                for j in range(4): f.append((base+u*5+j,base+u*5+j+1,base+u*5+j+6,base+u*5+j+5))
    mesh(v,f,np.clip(c,0,1),PETAL)
    if heart is not None:
        for i in range(26): t=i*2.4; q=r*.17*math.sqrt(i/26); ball(p+a*q*math.cos(t)+b*q*math.sin(t)+n*r*.10,r*.040,heart)
MATS={}; import bmesh
def ball(p,r,h):
    if h not in MATS: b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=2,radius=1); me=bpy.data.meshes.new('b'); b.to_mesh(me); b.free(); me.materials.append(mat('b'+h,rgb(h),.6)); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); MATS[h]=me
    o=bpy.data.objects.new('b',MATS[h]); o.location=tuple(p); o.scale=(r,r,r); S.collection.objects.link(o)
def leaf(p,d,L,w,ca,cb,droop=.5,side=None):
    d=np.array(d,float); d/=np.linalg.norm(d); s=np.cross(d,side if side is not None else (0,-1,.3)); s/=np.linalg.norm(s)+1e-9; n=np.cross(s,d); v=[];f=[];c=[]; pos=np.array(p,float); nu=11; ca,cb=np.array(rgb(ca)),np.array(rgb(cb))
    for u in range(nu):
        x=u/(nu-1)
        if u: d=d+np.array((0,0,-droop/nu)); d/=np.linalg.norm(d); pos=pos+d*L/(nu-1)
        ww=w*math.sin(pi*min(1,.02+.96*x**.75))**.8
        for j in range(-2,3): y=j/2; v.append(pos+s*y*ww+n*abs(y)*ww*.35); c.append((ca*(1-abs(y))*.9+cb*(.35+.65*abs(y)))*(.85+.25*x)*(1.12 if j==0 else 1))
    for u in range(nu-1):
        for j in range(4): f.append((u*5+j,u*5+j+1,u*5+j+6,u*5+j+5))
    mesh(v,f,np.clip(c,0,1),LEAF)
def tube(pts,r,m,end=.6):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=3
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=1+(end-1)*i/(len(pts)-1)
    c.materials.append(m); S.collection.objects.link(bpy.data.objects.new('t',c))
def vase(x,y,prof,m,s=1):
    from scipy.interpolate import PchipInterpolator as C
    p=np.array(prof,float)*s; d=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T)+1e-6)]); u=np.linspace(0,d[-1],60); p=np.stack([C(d,p[:,0])(u),C(d,p[:,1])(u)],-1); n=64; v=[(q*math.cos(i/n*2*pi),q*math.sin(i/n*2*pi),h) for q,h in p for i in range(n)]; f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(p)-1) for i in range(n)]; me=bpy.data.meshes.new('v'); me.from_pydata(v,[],f); me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*len(f)); o=bpy.data.objects.new('v',me); o.location=(x,y,0); S.collection.objects.link(o); return max(q[1] for q in p)
TALL=[(0,0),(.055,0),(.060,.01),(.078,.10),(.074,.20),(.045,.28),(.036,.31),(.046,.33),(.040,.33),(.030,.30)]; ROUND=[(0,0),(.05,0),(.055,.006),(.105,.07),(.110,.12),(.080,.175),(.050,.19),(.056,.205),(.050,.205),(.040,.18)]; CYL=[(0,0),(.060,0),(.064,.006),(.064,.21),(.060,.215),(.055,.21),(.055,.05)]
# a bouquet: heads on a dome over the mouth of the vase
def dome(x,y,z,n,spread,high,make,tilt=1.0):
    for i in range(n):
        t=i*2.39996+R.uniform(-.2,.2); q=math.sqrt((i+.5)/n); a=q*tilt; d=np.array((math.sin(a)*math.cos(t),math.sin(a)*math.sin(t)*.8-.15,math.cos(a))); p=np.array((x,y,z))+d*np.array((spread,spread*.7,high))*R.uniform(.88,1.08); tube([(x,y,z-.06),(x+d[0]*spread*.3,y+d[1]*.1,z+high*.35),tuple(p-d*.01)],.0032,STEM); make(p,d+np.array((0,-.55,0)),i)
P=[dict(bg='#c9d3da',table='#b9bcbd',a='#e9ecee',b='#7d98a6',c='#33505c'),dict(bg='#f3e3d8',table='#e2cdbd',a='#f7f1e8',b='#e4a78f',c='#8fb3a4'),dict(bg='#cfe5e2',table='#c5d6cf',a='#f1f5f0',b='#5f9fb0',c='#2f6f86'),dict(bg='#ead8bd',table='#c9a67c',a='#efe3cd',b='#a9603a',c='#6b4a35')][K]
A,B,C_=[mat('v'+q,rgb(P[q]),.22,coat=.4) for q in 'abc']; T=mat('table',rgb(P['table']),.35,coat=.2)
cam_y=-3.0; bpy.ops.mesh.primitive_plane_add(size=1,location=(0,.55,-.001)); o=bpy.context.object; o.scale=(7,4.4,1); o.data.materials.append(T); bpy.ops.mesh.primitive_plane_add(size=1,location=(0,1.6,1),rotation=(pi/2,0,0)); o=bpy.context.object; o.scale=(9,5,1); o.data.materials.append(mat('wall',rgb(P['bg']),.95))
LT,MD,RT=-.75,-.017,.735; c=rgb; mum=[(12,1.35,1.0,.12,.5),(12,1.10,.92,.12,.4),(11,.85,.82,.12,.2),(9,.58,.70,.11,0),(6,.30,.55,.10,-.2)]; rose=[(6,1.35,.95,.42,.5),(6,1.05,.90,.40,.2),(5,.75,.80,.36,-.2),(4,.45,.66,.30,-.5),(3,.2,.5,.22,-.6)]; tulip=[(3,.42,1.25,.42,-.75),(3,.34,1.2,.40,-.70)]; daisy=[(11,1.42,1.0,.17,.2)]; open5=[(5,1.25,1.0,.46,.35)]
if K==1:
    z=vase(MD,.10,TALL,B); [tube([(MD,.1,z-.05),(MD+dx*.3,.1,z+h*.4),(MD+dx,.08,z+h)],.0065,BARK,.35) for dx,h in ((-.30,.52),(.05,.62),(.30,.42),(-.12,.60))]
    for dx,h in ((-.30,.52),(.05,.62),(.30,.42),(-.12,.60)):
        for i in range(26): k=R.uniform(.30,1.02); q=np.array((MD+dx*k*k*.6+dx*k*.4+R.uniform(-.045,.045),.09+R.uniform(-.05,.04),z-.03+(h+.03)*k+R.uniform(-.03,.03))); flower(q,(R.uniform(-.6,.6),-1,R.uniform(-.2,.7)),R.uniform(.022,.030),open5,c('#e98aa4'),c('#fbdfe6'),'#d98a2b')
    z=vase(LT,0,ROUND,A,1.15); dome(LT,0,z,17,.30,.34,lambda p,d,i:flower(p-np.array((0,0,.02)),(d[0]*.6,-.25,1),.072,tulip,c(['#f08a6c','#f4b24e','#e9607a','#f7e4c8'][i%4]),c(['#f7a68c','#f9cf6a','#f58ba0','#fff4e4'][i%4]))); [leaf((LT+dx*.1,-.02,z-.02),(dx,-.2,1.2),.34,.030,'#5f8f5a','#9cc07f',.9) for dx in (-.9,-.5,.4,.8,.1)]
    z=vase(RT,.08,CYL,C_,1.05); dome(RT,.08,z,20,.24,.24,lambda p,d,i:flower(p,d,.062,rose,c('#f2c0b0' if i%3 else '#f6e2b8'),c('#fbe3da' if i%3 else '#fff5dc')))
elif K==2:
    z=vase(LT,.08,ROUND,C_,1.25); 
    def hyd(p,d,i):
        n,a,b=frame(d); col=[('#5f7fd0','#a9bdf0'),('#8a78cc','#cfc4f0'),('#6fa6cf','#c3e0ee')][i%3]
        for k in range(54): u=1-k/54*1.15; t=k*2.4; e=np.array(a)*math.cos(t)*math.sqrt(max(0,1-u*u))+np.array(b)*math.sin(t)*math.sqrt(max(0,1-u*u))+np.array(n)*u; flower(np.array(p)+e*.092,e,.026,[(4,1.35,1,.50,.2)],c(col[0]),c(col[1]))
    dome(LT,.08,z,6,.21,.20,hyd,.95); [leaf((LT+dx*.12,.0,z),(dx,-.6,.35),.21,.062,'#3f7a45','#8ab86a',.8) for dx in (-1.2,-.7,.7,1.2,.1)]
    z=vase(MD,.05,TALL,A,1.1); [ (tube([(MD,.05,z-.05),(MD+dx*.4,.05,z+h*.5),(MD+dx,.02,z+h)],.004,STEM),leaf((MD+dx,.02,z+h),(dx*2.2,-.7,.25-.3*abs(dx)),L,w,'#2f7a4c','#8fc77a',.9)) for dx,h,L,w in ((-.20,.30,.34,.085),(.22,.34,.36,.090),(.02,.46,.30,.080),(-.08,.18,.28,.075),(.13,.16,.30,.080),(-.28,.12,.26,.07))]
    z=vase(RT,.06,CYL,B,1.1); dome(RT,.06,z,15,.27,.28,lambda p,d,i:flower(p,(d[0]*.7,-1,.35),.070,daisy+[(11,1.30,.94,.16,.2)],c('#f0b62c' if i%3 else '#f3f1e4'),c('#f9d75c' if i%3 else '#ffffff'),'#6b4420' if i%3 else '#e2a62c')); [leaf((RT+dx*.1,.0,z-.01),(dx,-.5,.7),.22,.040,'#4d8a4f','#9cc67c',.9) for dx in (-1,-.5,.5,1)]
elif K==3:
    z=vase(MD,.10,TALL,C_,1.1)
    for dx,h in ((-.32,.42),(.02,.58),(.30,.46),(-.14,.54),(.16,.60)):
        tube([(MD,.1,z-.05),(MD+dx*.3,.1,z+h*.4),(MD+dx,.08,z+h)],.0055,BARK,.35)
        for i in range(17):
            k=R.uniform(.25,1.03); q=np.array((MD+dx*(k*k*.6+k*.4)+R.uniform(-.05,.05),.08+R.uniform(-.05,.04),z+h*k+R.uniform(-.04,.03))); a0=R.uniform(-2.6,-.5); col=R.choice((('#a8301c','#e2622c'),('#c8501f','#f0a03c'),('#8f2418','#c8402a')))
            for w,l in ((0,1),(.75,.85),(-.75,.85),(1.5,.6),(-1.5,.6)): leaf(q,(math.cos(a0+w),-.35,math.sin(a0+w)),.062*l,.0105,*col,.2)
    z=vase(LT,0,ROUND,A,1.2); dome(LT,0,z,15,.27,.27,lambda p,d,i:flower(p,d,.082,mum,c(['#c25a1e','#d99a26','#a83a26','#e9d2a6'][i%4]),c(['#ef9a4a','#f7cf62','#e0684a','#fdf2da'][i%4]))); [leaf((LT+dx*.12,-.02,z),(dx,-.6,.4),.19,.040,'#5b6f3a','#a5a860',.8) for dx in (-1.2,-.6,.6,1.2)]
    z=vase(RT,.08,TALL,B,.95)
    for i in range(9):                                             # pampas grass
        dx=(i-4)*.062; h=.52-.05*abs(i-4)+R.uniform(-.04,.04); top=np.array((RT+dx*1.3,.06,z+h)); tube([(RT,.08,z-.05),(RT+dx*.3,.08,z+h*.5),tuple(top)],.0022,STEM)
        for k in range(70): u=R.random(); q=top+np.array((dx*.25*(u-.6),0,-.26*(1-u)+.03)); leaf(q,(R.uniform(-.5,.5)+dx,-.2,1.1),.055*(1.2-u*.5),.0024,'#d8bf97','#f4e7cf',1.0)
else:
    z=vase(MD,.08,TALL,A,1.1)
    for dx,h in ((-.30,.44),(.04,.60),(.30,.40),(-.12,.56),(.17,.54)):  # eucalyptus and pine
        tube([(MD,.08,z-.05),(MD+dx*.3,.08,z+h*.4),(MD+dx,.06,z+h)],.004,BARK,.4)
        for i in range(15): k=.2+i*.055; q=np.array((MD+dx*(k*k*.6+k*.4),.07,z+h*k)); s=1 if i%2 else -1; leaf(q,(s*1.0+dx,-.5,.45),.078*(1.1-k*.4),.027,'#6f8f86','#b9cbc2',.3)
    z=vase(LT,0,ROUND,C_,1.2); dome(LT,0,z,13,.27,.26,lambda p,d,i:flower(p,d,.084,rose,c('#8f1420' if i%4 else '#e6ddd2'),c('#d22b36' if i%4 else '#fffaf2'),'#e2b244')); [leaf((LT+dx*.12,-.02,z),(dx,-.6,.4),.20,.050,'#234f36','#5f8a62',.6) for dx in (-1.2,-.8,-.4,.5,.9,1.3)]
    z=vase(RT,.08,CYL,B,1.1)
    for i in range(17):                                            # cotton, and red berries
        dx=R.uniform(-.30,.30); h=R.uniform(.10,.46)*(1.15-abs(dx)*1.6); top=np.array((RT+dx,.06+R.uniform(-.05,.05),z+h)); tube([(RT,.08,z-.05),(RT+dx*.35,.08,z+h*.5),tuple(top)],.0028,BARK)
        if i%3: [ball(top+np.array((R.uniform(-.018,.018),R.uniform(-.02,.01),R.uniform(-.014,.018))),.0235,'#f4f0e8') for _ in range(5)]
        else: [ball(top+np.array((R.uniform(-.035,.035),R.uniform(-.02,.02),-R.uniform(0,.12))),.0105,'#b5202a') for _ in range(9)]
import mathutils as mu
def area(p,to,size,power,col): l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=col; o=bpy.data.objects.new('a',l); o.location=p; o.rotation_euler=(mu.Vector(to)-mu.Vector(p)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
if NIGHT: area((-.75,-.35,1.75),(-.75,.05,.2),.22,9,(1,.77,.50)); area((-.017,-.35,1.95),(-.017,.05,.2),.22,12,(1,.77,.50)); area((.735,-.35,1.75),(.735,.05,.2),.22,9,(1,.77,.50)); area((2.4,-1.5,1.2),(0,.1,.4),1.4,5,(.45,.60,1))
else: area((-2.2,-1.4,2.4),(0,.1,.4),1.2,95,(1,.95,.88)); area((1.8,.9,1.9),(0,.1,.4),.9,45,(1,.97,.92))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.86,.93,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.02 if NIGHT else .75
cc=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cc); cam.location=(0,cam_y,.62); cam.rotation_euler=(math.radians(84.9),0,0); cc.lens=45; S.collection.objects.link(cam); S.camera=cam; S.render.filepath=f'{OUT}/{K}'+('n' if NIGHT else '')+'.png'; bpy.ops.render.render(write_still=True)
