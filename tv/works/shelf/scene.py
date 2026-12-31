# A scholar's shelf, after the painted shelves (chaekgado) of Joseon. python scene.py <light> <season> <out folder> <width> <samples> [crop]
# light: sky, left, right, lantern, candle, mask. season: 0 plum, 1 cherry, 2 lotus leaf and white flowers, 3 maple. crop: only the part with the branch
import bpy,sys,math,random
import numpy as np
from PIL import Image,ImageDraw
from fontTools.svgLib.path import parse_path
from fontTools.pens.recordingPen import RecordingPen
LIGHT,SEASON,OUT,W,N=sys.argv[1],int(sys.argv[2]),sys.argv[3],int(sys.argv[4]),int(sys.argv[5]); CROP=len(sys.argv)>6; random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; pi=math.pi
S.render.engine='CYCLES'; S.cycles.samples=N; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.cycles.diffuse_bounces=3; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.render.resolution_x=W; S.render.resolution_y=W*9//16; S.render.image_settings.file_format='OPEN_EXR'; S.render.image_settings.color_mode='RGB'; S.render.image_settings.color_depth='16'; S.view_settings.view_transform='Raw'
# ── materials ──
def mat(name,c,rough=.6,metal=0,coat=0,noise=0,scale=30,stretch=(1,1,1),c2=None,bump=0,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; p=t.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.08; p.inputs['Specular IOR Level'].default_value=spec
    if noise:
        co=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=[scale*s for s in stretch]; n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value=6; n.inputs['Roughness'].default_value=.6; r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.70; d=c2 or [q*(1-noise) for q in c]; r.color_ramp.elements[0].color=(*d,1); r.color_ramp.elements[1].color=(*c,1); L=t.links; L.new(co.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],n.inputs['Vector']); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Base Color'])
        if bump: b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.002; L.new(n.outputs[0],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal'])
    return m
wood=mat('wood',(.215,.088,.036),.38,coat=.35,noise=.62,scale=7,stretch=(1,9,9),bump=.25); woodv=mat('woodv',(.215,.088,.036),.38,coat=.35,noise=.62,scale=7,stretch=(9,9,1),bump=.25); back=mat('back',(.020,.052,.060),.85,noise=.28,scale=11,bump=.3); inner=mat('inner',(.030,.070,.078),.85,noise=.25,scale=11)
paper=mat('paper',(.72,.63,.47),.9,noise=.30,scale=5,stretch=(1,1,60)); covers=[mat('c%d'%i,c,.72,noise=.25,scale=22,bump=.4) for i,c in enumerate(((.050,.105,.215),(.42,.245,.075),(.30,.045,.030),(.095,.165,.125),(.030,.055,.110),(.52,.40,.21)))]; thread=mat('thread',(.80,.74,.62),.7); label=mat('label',(.80,.73,.58),.85)
white=mat('white',(.82,.81,.77),.16,coat=.5,noise=.06,scale=4); celadon=mat('celadon',(.265,.430,.345),.10,coat=.7,noise=.22,scale=5); bronze=mat('bronze',(.105,.080,.045),.42,metal=.85,noise=.5,scale=14,c2=(.050,.085,.065)); brass=mat('brass',(.62,.40,.13),.24,metal=1); black=mat('black',(.012,.012,.014),.30,coat=.4); red=mat('red',(.33,.030,.018),.22,coat=.6); jade=mat('jade',(.22,.42,.30),.2,coat=.5); hair=mat('hair',(.055,.042,.034),.7); bamboo=mat('bamboo',(.46,.30,.115),.4,noise=.25,scale=18,stretch=(1,1,.2)); wax=mat('wax',(.80,.70,.52),.5); stone=mat('stone',(.035,.037,.042),.45,noise=.3,scale=30); orange=mat('orange',(.80,.255,.022),.38,noise=.12,scale=40,bump=.35); leafm=mat('leaf',(.050,.130,.045),.42,noise=.35,scale=12); bark=mat('bark',(.060,.036,.024),.8,noise=.5,scale=60,bump=.8); silver=mat('silver',(.70,.70,.69),.2,metal=1); gold=mat('gold',(.80,.52,.17),.26,metal=1); silk=mat('silk',(.36,.070,.075),.5,noise=.2,scale=40); water=mat('water',(.10,.20,.20),.08); cream=mat('cream',(.74,.66,.50),.7,noise=.15,scale=9)
wax.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.4
# ── shapes ──
def add(me,m,loc=(0,0,0),rot=(0,0,0),smooth=False):
    me.materials.append(m); o=bpy.data.objects.new('o',me); o.location=loc; o.rotation_euler=rot; S.collection.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def box(x0,x1,y0,y1,z0,z1,m,bevel=.0015,rot=0,seg=2):
    a,b,c=(x1-x0)/2,(y1-y0)/2,(z1-z0)/2; v=[(sx*a,sy*b,sz*c) for sx in (-1,1) for sy in (-1,1) for sz in (-1,1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; me=bpy.data.meshes.new('b'); me.from_pydata(v,[],f); o=add(me,m,((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),(0,0,rot))
    if bevel: q=o.modifiers.new('b','BEVEL'); q.width=bevel; q.segments=seg
    return o
def lathe(profile,m,x,y,z,n=72,smooth=2,squash=1,open_=False):
    p=np.array(profile,float); t=np.arange(len(p)); k=np.linspace(0,len(p)-1,(len(p)-1)*8+1) if smooth else t
    if smooth:
        from scipy.interpolate import PchipInterpolator as C
        d=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T)+1e-6)]); s=np.linspace(0,d[-1],70); p=np.stack([C(d,p[:,0])(s),C(d,p[:,1])(s)],-1)
    v=[];f=[]
    for r,h in p:
        for i in range(n): a=i/n*2*pi; v.append((r*math.cos(a),r*math.sin(a)*squash,h))
    for j in range(len(p)-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); return add(me,m,(x,y,z),smooth=True)
def ball(x,y,z,r,m,sq=1,n=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n,radius=r,location=(x,y,z)); o=bpy.context.object; o.scale=(1,1,sq); o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def tube(points,r,m,taper=None,res=3):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True; s=c.splines.new('NURBS' if len(points)>3 else 'POLY'); s.points.add(len(points)-1)
    for i,p in enumerate(points): s.points[i].co=(*p,1); s.points[i].radius=1 if taper is None else 1+(taper-1)*i/(len(points)-1)
    if len(points)>3: s.use_endpoint_u=True; s.order_u=3
    o=bpy.data.objects.new('t',c); c.materials.append(m); S.collection.objects.link(o); return o
# a book of five holes, lying: the side with the pages, or the back with its thread, looks out
def book(x,y,z,w,d,h,c,rot=0,spine=False,strip=True):
    e=.0040; box(x-w/2,x+w/2,y-d/2,y+d/2,z,z+e,c,.0006,rot); box(x-w/2,x+w/2,y-d/2,y+d/2,z+h-e,z+h,c,.0006,rot); q=box(x-w/2+.002,x+w/2-.002,y-d/2+.0015,y+d/2-.0015,z+e,z+h-e,paper,0,rot)
    ca,sa=math.cos(rot),math.sin(rot); P=lambda a,b,k:(x+a*ca-b*sa,y+a*sa+b*ca,k)
    if spine:
        for i in range(5): a=(-.42+.21*i)*w; tube([P(a,-d/2+.012,z+h+.0004),P(a,-d/2-.0006,z+h),P(a,-d/2-.0008,z),P(a,-d/2+.004,z-.0002)],.0008,thread,res=1)
    return z+h
def pile(x,y,z,w,d,hs,cs,turn=.05,spine=()):
    for i,(h,c) in enumerate(zip(hs,cs)): z=book(x+random.uniform(-.004,.004),y+random.uniform(0,.004),z,w*random.uniform(.95,1),d,h,covers[c],random.uniform(-turn,turn),i in spine)
    return z
# books in a case of cloth, standing
def case(x0,x1,z,h,c,y=.045,d=.115):
    box(x0,x1,y,y+d,z,z+h,covers[c],.0018); w=x1-x0; n=max(2,int(w/.013)); box(x0+w*.5-min(.011,w*.3),x0+w*.5+min(.011,w*.3),y-.0012,y,z+h*.50,z+h*.92,label,.0004); box(x0+.0002,x1-.0002,y-.0008,y,z+h*.12,z+h*.135,thread,0); box(x0+.0002,x1-.0002,y-.0008,y,z+h*.30,z+h*.315,thread,0)
# ── the shelf ──
D=.20; T=.0065
def shelf(x0,x1,z,t=T,m=wood): box(x0,x1,0,D,z-t,z+t,m,.0016)
def post(x,z0,z1,t=T): box(x-t,x+t,.0006,D,z0,z1,woodv,.0016)
box(-1.3,1.3,D,D+.02,-.9,.9,back,0)
TL,TR,TC,BB=.205,.225,.262,-.285
shelf(-1.2,-.228,TL); shelf(.228,1.2,TR); shelf(-.228,.228,TC); shelf(-1.2,1.2,BB,.0085); post(-.228,-.28,.8); post(.228,-.28,.8,T); post(-.262,-.8,BB); post(.190,-.8,BB)
post(-.600,BB,TL); post(.430,BB,TR); shelf(-.600,-.228,-.040); shelf(.228,.430,-.030); shelf(.430,1.2,-.055); shelf(-1.2,-.600,-.085); shelf(-.262,.190,-.487,.010); 
f=BB+.0085                                                         # the floor of the middle row
# far left: books below, the moon jar above
pile(-.765,.105,f,.225,.135,[.030,.026,.034,.024,.028],[0,5,1,4,3],.03,(1,4)); fl=-.085+T; jar=[(0,0),(.052,0),(.056,.008),(.100,.055),(.1235,.105),(.118,.155),(.082,.200),(.056,.218),(.056,.232),(.050,.232),(.050,.214)]; lathe([(a,b*1.02) for a,b in jar],white,-.745,.105,fl)
# second column: brushes in a jade holder, a pile of books, below cases of books and scrolls
u=-.040+T; pile(-.335,.105,u,.150,.130,[.018,.022,.016],[2,0,5],.06,(1,)); ball(-.352,.09,u+.056+.022,.022,orange,.93); ball(-.307,.100,u+.056+.021,.021,orange,.93)
lathe([(0,0),(.036,0),(.040,.004),(.037,.05),(.040,.088),(.041,.092),(.036,.092),(.034,.06),(0,.055)],white,-.500,.100,u)
for i in range(7):
    a=i/7*2*pi; r=.017; lx,ly=math.cos(a)*r,math.sin(a)*r*.8; h=random.uniform(.165,.205); x,y=-.500+lx,.100+ly; tx,ty=x+lx*1.5,y+ly*.8; tube([(x,y,u+.06),(tx,ty,u+h-.032)],random.uniform(.0030,.0046),[bamboo,black,red,bamboo][i%4],res=3); dx,dy=(tx-x)/(h-.09),(ty-y)/(h-.09); tube([(tx,ty,u+h-.032),(tx+dx*.010,ty+dy*.010,u+h-.022),(tx+dx*.022,ty+dy*.022,u+h-.010),(tx+dx*.034,ty+dy*.034,u+h+.004)],.0062,[hair,cream][i%2],.06)
case(-.590,-.560,f,.195,4); case(-.5585,-.522,f,.205,1); case(-.520,-.492,f,.190,3); case(-.4905,-.450,f,.200,0)
lathe([(0,0),(.052,0),(.060,.01),(.066,.05),(.058,.085),(.050,.092),(.045,.092),(.05,.05),(0,.02)],celadon,-.340,.105,f)
for i,(dx,dy,l,k) in enumerate(((-.020,.0,.19,.05),(.012,.012,.215,-.03),(.024,-.012,.18,-.10),(-.004,-.016,.20,.03))): x,y=-.340+dx,.105+dy; e=(x-k*l*.9,y+.01,f+l); tube([(x,y,f+.03),e],.0098,[cream,silk,cream,covers[0]][i]); tube([(e[0],e[1],e[2]-.001),(e[0]-k*.012,e[1],e[2]+.009)],.0040,black)
# the high place in the middle: the branch in a vase of celadon
vase=[(0,0),(.040,0),(.043,.006),(.037,.03),(.036,.06),(.050,.115),(.071,.160),(.070,.185),(.045,.203),(.022,.209),(.0205,.216),(.028,.224),(.027,.227),(.018,.220),(.017,.20)]; vx,vy=-.035,.105; lathe([(a*1.02,b*.98) for a,b in vase],celadon,vx,vy,f+.022); box(-.120,.050,.045,.165,f+.012,f+.022,black,.002); [box(a-.006,a+.006,b-.006,b+.006,f,f+.013,black,.001) for a in (-.110,.040) for b in (.055,.155)]
rr=random.Random(5); PINK={0:((.86,.80,.76),(.62,.10,.14)),1:((.90,.62,.68),(.75,.18,.32)),2:((.86,.84,.74),(.75,.55,.15)),3:((.62,.10,.025),(.75,.28,.03))}[SEASON]; petal=mat('petal',PINK[0],.55); petal2=mat('petal2',PINK[1],.55); heart=mat('heart',(.80,.55,.12),.6); green=mat('green',(.115,.250,.055),.45)
def flower(p,n,r,m,five=5):
    n=np.array(n,float); n/=np.linalg.norm(n); a=np.cross(n,(0,0,1) if abs(n[2])<.9 else (1,0,0)); a/=np.linalg.norm(a); b=np.cross(n,a); v=[];f_=[]; ph=rr.random()*6
    for k in range(five):
        t=ph+k*2*pi/five; e=math.cos(t)*a+math.sin(t)*b; s=np.cross(n,e); base=len(v)
        for i in range(6):
            q=i/5; w=math.sin(pi*min(1,q**.85*.93+.02))**.7*.55
            for j in range(-2,3): c=j/2; v.append(np.array(p)+r*(e*(.12+q*.95-(.10*c*c*0 if q<1 else .10*(1-abs(c))))+s*c*w+n*(.35*q*q+.16*c*c)))
        for i in range(5):
            for j in range(4): f_.append((base+i*5+j,base+i*5+j+1,base+i*5+j+6,base+i*5+j+5))
    me=bpy.data.meshes.new('f'); me.from_pydata([tuple(q) for q in v],[],f_); add(me,m,smooth=True); ball(*(np.array(p)+n*r*.14),r*.20,heart,n=2)
def leaf(p,d,l,w,m,lobes=0):
    d=np.array(d,float); d/=np.linalg.norm(d); s=np.cross(d,(0,-1,.25)); s/=np.linalg.norm(s); n=np.cross(s,d); v=[];f_=[]; k=9
    for i in range(k+1):
        q=i/k; ww=math.sin(pi*q**.8)**.85*w
        for c in (-1,0,1): v.append(tuple(np.array(p)+d*l*q+s*c*ww+n*(-.22*l*q*q+.18*ww*abs(c))))
    for i in range(k):
        for c in (0,1): f_.append((i*3+c,i*3+c+1,i*3+c+4,i*3+c+3))
    me=bpy.data.meshes.new('lf'); me.from_pydata(v,[],f_); add(me,m,smooth=True)
def maple(p,d,l,m):
    d=np.array(d,float); a0=math.atan2(d[2],d[0])
    for q,k in ((0,1),(.75,.86),(-.75,.86),(1.5,.6),(-1.5,.6)): leaf(p,(math.cos(a0+q),-.25,math.sin(a0+q)),l*k,l*.16,m)
top=f+.022+.215; twigs=[]
def grow(p,d,l,r,depth):
    pts=[p]; q=np.array(p,float); d=np.array(d,float); n=5
    for i in range(n): d+=np.array([rr.uniform(-.22,.22),rr.uniform(-.10,.10),rr.uniform(-.10,.16)]); d/=np.linalg.norm(d); q=q+d*l/n; q[1]=min(max(q[1],.035),.175); q[2]=min(q[2],TC-.024); q[0]=min(max(q[0],-.200),.200); pts.append(tuple(q))
    tube(pts,r,bark,.45); twigs.append((pts,depth))
    if depth<2:
        for i in range(2,n+1):
            if rr.random()<(.85 if depth==0 else .5): s=rr.choice((-1,1)); e=np.array([s*rr.uniform(.5,1.1),rr.uniform(-.3,.2),rr.uniform(.2,.9)])+d*.6; grow(pts[i],e/np.linalg.norm(e),l*rr.uniform(.42,.62),r*.58,depth+1)
if SEASON!=2:
    grow((vx,vy,top-.03),(-.34,-.05,1),.205,.0052,0); grow((vx+.004,vy,top-.03),(.70,.0,.80),.215,.0046,0)
    for pts,dep in twigs:
        for i in range(1,len(pts)):
            p=np.array(pts[i])
            if dep==0 and i<2: continue
            for _ in range(2):
                if rr.random()<(.86 if SEASON!=0 else .92):
                    n=np.array([rr.uniform(-.8,.8),-rr.uniform(.6,1.2),rr.uniform(-.2,.8)]); q=p+n/np.linalg.norm(n)*.008
                    if SEASON==3: maple(q,(rr.uniform(-1,1),0,rr.uniform(-1,.5)),rr.uniform(.018,.027),petal if rr.random()<.65 else petal2)
                    elif rr.random()<.80: flower(q,n,rr.uniform(.0115,.0150),petal if rr.random()<(.85 if SEASON==1 else .0) or SEASON==1 else petal2 if SEASON==0 and False else petal)
                    else: ball(*q,.0052,petal2,1.15,2)
                if SEASON==1 and rr.random()<.35: leaf(p,(rr.uniform(-1,1),-.5,rr.uniform(-.2,1)),.020,.0055,green)
else:
    for i,(dx,h,w) in enumerate(((-.115,.150,.052),(.090,.185,.060),(-.030,.225,.045),(.150,.090,.040))):       # leaves of the lotus on long stems, two flowers
        c=np.array((vx+dx,.095+.02*(i%2),top+h)); tube([(vx,vy,top-.03),(vx+dx*.2,vy,top+h*.4),(vx+dx*.8,vy,top+h*.85),tuple(c)],.0022,green); v=[(0,0,0)];ff=[]; n=40; tilt=(-.55 if i%2 else -.8)
        for j in range(1,5):
            for k in range(n): a=k/n*2*pi; r_=w*j/4*(1+.05*math.sin(a*7)*(j==4)); v.append((r_*math.cos(a),r_*math.sin(a),.012*(j/4)**2*(1+.8*math.sin(a*5+i))-.004*j))
        for k in range(n): ff.append((0,1+k,1+(k+1)%n)); [ff.append((1+(j-1)*n+k,1+j*n+k,1+j*n+(k+1)%n,1+(j-1)*n+(k+1)%n)) for j in range(1,4)]
        me=bpy.data.meshes.new('lo'); me.from_pydata(v,[],ff); add(me,green,tuple(c),(1.57+tilt,.25*(-1)**i,0),True)
    for dx,h in ((-.075,.232),(.040,.240)):
        c=np.array((vx+dx,.075,top+h-.045)); tube([(vx,vy,top-.03),(vx+dx*.4,vy-.01,top+h*.4),tuple(c)],.0022,green)
        for ring,(k,o,l) in enumerate(((8,1.15,.040),(8,.70,.041),(6,.35,.038))):
            for j in range(k): a=j/k*2*pi+ring*.4; d=np.array((math.cos(a)*math.sin(o),math.sin(a)*math.sin(o),math.cos(o))); leaf(tuple(c),tuple(d),l,.0125,petal)
        ball(*(c+np.array((0,0,.010))),.008,heart,.8,2)
# to the right of it: the bowl for the goldfish above, books and a clock below
bx,by,bz=.329,.100,-.030+T; box(bx-.052,bx+.052,by-.045,by+.045,bz,bz+.010,black,.002); glass=bpy.data.materials.new('glass'); glass.use_nodes=True; t=glass.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); a=t.nodes.new('ShaderNodeBsdfTransparent'); a.inputs[0].default_value=(.90,.96,.95,1); b=t.nodes.new('ShaderNodeBsdfGlossy'); b.inputs[1].default_value=.03; k=t.nodes.new('ShaderNodeMixShader'); fr=t.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.38; t.links.new(fr.outputs[0],k.inputs[0]); t.links.new(a.outputs[0],k.inputs[1]); t.links.new(b.outputs[0],k.inputs[2]); t.links.new(k.outputs[0],o.inputs[0])
lathe([(0,0),(.036,0),(.044,.006),(.075,.045),(.0835,.085),(.076,.125),(.062,.150),(.066,.160),(.068,.161)],glass,bx,by,bz+.010); lathe([(0,.129),(.0725,.129)],water,bx,by,bz+.010,smooth=0).data.materials.clear(); o=[q for q in S.collection.objects][-1]; o.data.materials.append(glass)
for i in range(60): a=rr.random()*6.28; q=rr.random()**.5*.043; ball(bx+q*math.cos(a),by+q*math.sin(a),bz+.0165+rr.random()*.003,rr.uniform(.003,.0055),[white,stone,cream,jade][i%4],.7,1)
for i in range(5): x=bx+.026+rr.uniform(-.010,.012); y=by+.012+rr.uniform(-.01,.01); tube([(x,y,bz+.018),(x+rr.uniform(-.006,.006),y,bz+.05),(x+rr.uniform(-.012,.010),y,bz+.075),(x+rr.uniform(-.012,.012),y,bz+rr.uniform(.09,.125))],.0019,green,.3)
z=pile(.330,.105,f,.165,.130,[.026,.030,.022],[3,2,0],.04,(0,)); 
lathe([(0,0),(.030,0),(.034,.004),(.030,.012),(.045,.022),(.064,.050),(.066,.075),(.060,.090),(.064,.096),(.058,.097),(.052,.090),(0,.085)],bronze,.330,.100,z); lathe([(.056,.097),(.050,.112),(.030,.124),(.010,.130),(.008,.136),(.013,.146),(.009,.156),(0,.158)],bronze,.330,.100,z); [tube([(.330+s*.060,.1,z+.066),(.330+s*.088,.1,z+.075),(.330+s*.092,.1,z+.106),(.330+s*.080,.1,z+.112)],.0046,bronze) for s in (-1,1)]
# far right above: piles of books, a bowl of tangerines, a fan; below: the candle, glasses, tea
r0=-.055+T; pile(.560,.105,r0,.205,.140,[.030,.024,.034,.026,.030,.022],[1,0,3,5,4,2],.03,(1,3)); pile(.735,.110,r0,.120,.135,[.022,.026,.020],[0,1,4],.05,(1,)); q=r0+.068; lathe([(0,0),(.026,0),(.027,.008),(.050,.022),(.066,.045),(.068,.047),(.063,.046),(.045,.026),(0,.014)],white,.735,.100,q)
for x,y,h in ((-.030,-.012,.044),(.006,-.022,.046),(.036,.002,.045),(-.008,.022,.046),(.010,.002,.078)): o=ball(.735+x,.100+y,q+h,.0245,orange,.92); 
leaf((.735+.010,.090,q+.100),(.8,-.3,.5),.030,.009,leafm); leaf((.735+.008,.092,q+.100),(-.7,-.4,.4),.026,.008,leafm); case(.812,.846,r0,.200,2); case(.848,.880,r0,.212,4); case(.882,.93,r0,.195,3)
cz=f; cx=.515; lathe([(0,0),(.046,0),(.048,.006),(.034,.012),(.012,.020),(.009,.040),(.014,.052),(.008,.062),(.008,.084),(.026,.092),(.028,.097),(.012,.098),(0,.098)],brass,cx,.085,cz); lathe([(0,0),(.0105,0),(.0105,.060),(.009,.064),(0,.062)],wax,cx,.085,cz+.098,smooth=0); tube([(cx,.085,cz+.158),(cx,.085,cz+.169)],.0009,black)
lathe([(0,0),(.022,0),(.023,.005),(.040,.018),(.044,.040),(.041,.041),(.036,.02),(0,.010)],celadon,.830,.075,cz); lathe([(0,.030),(.040,.030)],mat('tea',(.24,.10,.02),.1),.830,.075,cz,smooth=0); pot=[(0,0),(.034,0),(.038,.004),(.056,.030),(.058,.050),(.044,.074),(.026,.080),(.026,.084),(.010,.092),(.008,.097),(.011,.104),(0,.108)]; lathe(pot,celadon,.720,.105,cz); tube([(.720-.050,.100,cz+.038),(.720-.078,.098,cz+.050),(.720-.088,.097,cz+.072),(.720-.098,.096,cz+.080)],.0088,celadon,.55); tube([(.720+.048,.100,cz+.066),(.720+.076,.100,cz+.074),(.720+.080,.100,cz+.040),(.720+.052,.100,cz+.024)],.0050,celadon)
pile(.615,.120,cz,.085,.12,[.016,.020],[1,4],.1); 
# below in the middle: inkstone, water dropper, a brush on its rest
b0=-.487+.010; box(-.150,-.030,.045,.150,b0,b0+.018,stone,.004); lathe([(0,.0186),(.036,.0186),(.040,.0205),(.043,.0186)],black,-.095,.098,b0,smooth=0); box(-.052,-.036,.062,.130,b0+.018,b0+.026,black,.002,.12); lathe([(0,0),(.018,0),(.028,.012),(.026,.026),(.010,.033),(0,.034)],white,-.195,.085,b0); box(.020,.150,.080,.096,b0,b0+.014,red,.003); tube([(.030,.040,b0+.0195),(.110,.125,b0+.0225)],.0044,bamboo); tube([(.030,.040,b0+.0195),(.022,.0315,b0+.0190),(.014,.0235,b0+.0180),(.006,.0150,b0+.0160)],.0066,hair,.06); tube([(.075,.045,b0+.0190),(.150,.120,b0+.0225)],.0038,black); tube([(.075,.045,b0+.0190),(.068,.038,b0+.0186),(.061,.031,b0+.018),(.054,.024,b0+.0165)],.0056,cream,.06)
# the emblem: a round tablet of black lacquer, inlaid with gold
n=1200; im=Image.new('L',(n,n),0); d=ImageDraw.Draw(im); R=99.6; K=n/2/R; c_=lambda x,y:((x-109.7)*K+n/2,(y-110)*K+n/2)
def rings(path):
    p=RecordingPen(); parse_path(path,p); out=[];cur=[]
    for op,a in p.value:
        if op=='moveTo': cur=[a[0]]
        elif op=='lineTo': cur.append(a[0])
        elif op=='curveTo':
            p0=cur[-1]
            for i in range(1,17): t_=i/16; cur.append(tuple((1-t_)**3*p0[k]+3*(1-t_)**2*t_*a[0][k]+3*(1-t_)*t_*t_*a[1][k]+t_**3*a[2][k] for k in (0,1)))
        elif op in('closePath','endPath'): out.append(cur)
    return out
import re; src=open('themes/common.js',encoding='utf8').read(); BOOK=re.search(r'book: "([^"]+)"',src).group(1); NAME=re.search(r'name: "([^"]+)"',src).group(1)
for q in rings(BOOK)+rings(NAME): d.polygon([c_(*p) for p in q],fill=255)
e=c_(109.7,57.6); d.ellipse([e[0]-17.4*K,e[1]-17.4*K,e[0]+17.4*K,e[1]+17.4*K],fill=255); [d.ellipse([n/2-r*K,n/2-r*K,n/2+r*K,n/2+r*K],outline=255,width=int(w*K)) for r,w in ((92.5,4.2),)]
a_=np.asarray(im.transpose(Image.FLIP_TOP_BOTTOM),'f4')/255; bi=bpy.data.images.new('em',n,n,float_buffer=True); bi.colorspace_settings.name='Non-Color'; bi.pixels.foreach_set(np.repeat(a_[...,None],4,-1).ravel())
m=mat('tablet',(.010,.011,.016),.30,coat=.10,spec=.25); t=m.node_tree; p=t.nodes['Principled BSDF']; im_=t.nodes.new('ShaderNodeTexImage'); im_.image=bi; co=t.nodes.new('ShaderNodeUVMap'); L=t.links; L.new(co.outputs[0],im_.inputs[0]); mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.010,.012,.020,1); mx.inputs[7].default_value=(.86,.60,.24,1); L.new(im_.outputs[0],mx.inputs[0]); L.new(mx.outputs[2],p.inputs['Base Color']); L.new(im_.outputs[0],p.inputs['Metallic']); r_=t.nodes.new('ShaderNodeMath'); r_.operation='MULTIPLY_ADD'; r_.inputs[1].default_value=.16; r_.inputs[2].default_value=.20; L.new(im_.outputs[0],r_.inputs[0]); L.new(r_.outputs[0],p.inputs['Roughness']); L.new(im_.outputs[0],p.inputs['Coat Weight']) if False else None
er=.098; ex,ez=0,.3855; v=[(0,0,0)]+[(er*math.cos(i/96*2*pi),0,er*math.sin(i/96*2*pi)) for i in range(96)]; me=bpy.data.meshes.new('d'); me.from_pydata(v,[],[(0,1+i,1+(i+1)%96) for i in range(96)]); uv=me.uv_layers.new(name='UVMap')
for l in me.loops: c0=v[l.vertex_index]; uv.data[l.index].uv=(c0[0]/er*.5+.5,c0[2]/er*.5+.5)
add(me,m,(ex,.0985,ez)); o=lathe([(0,0),(er+.004,0),(er+.0065,.004),(er+.0065,.012),(er+.003,.0165),(er-.001,.0150)],black,ex,.114,ez,n=128,smooth=0); o.rotation_euler=(pi/2,0,0); box(-.045,.045,.085,.150,TC+T,TC+T+.012,red,.002); box(-.034,-.024,.090,.130,TC+T+.010,TC+T+.045,red,.002); box(.024,.034,.090,.130,TC+T+.010,TC+T+.045,red,.002)
# ── camera and light ──
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); cam.location=(0,-3.4,0); cam.rotation_euler=(pi/2,0,0); c.sensor_width=36; c.lens=36*3.4/1.77778; S.collection.objects.link(cam); S.camera=cam
if CROP: S.render.use_border=True; S.render.use_crop_to_border=True; S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=.375,.625,.375,.765
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[1].default_value=0
def area(p,to,size,power,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=col
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); o.location=p; import mathutils as mu; o.rotation_euler=(mu.Vector(to)-mu.Vector(p)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
def sun(d,power,angle):
    l=bpy.data.lights.new('s','SUN'); l.energy=power; l.angle=angle; o=bpy.data.objects.new('s',l); import mathutils as mu; o.rotation_euler=mu.Vector(d).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
if LIGHT=='sky': area((-.6,-3.0,1.2),(0,0,-.05),3.4,95); bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.16
if LIGHT=='left': sun((.62,1,-.52),3.6,.035)
if LIGHT=='right': sun((-.70,1,-.36),3.6,.035)
if LIGHT=='lantern': area((0,-1.15,1.05),(0,.1,-.10),.55,27)
if LIGHT=='candle': l=bpy.data.lights.new('p','POINT'); l.energy=.62; l.shadow_soft_size=.008; o=bpy.data.objects.new('p',l); o.location=(cx,.078,cz+.182); S.collection.objects.link(o)
S.render.filepath=f'{OUT}/{LIGHT}{SEASON}'+('c' if CROP else ''); bpy.ops.render.render(write_still=True)
