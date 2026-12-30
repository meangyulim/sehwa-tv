"""Folded and cut paper that moves: the emblem as a medal on threads, three clouds, a crane in six positions of its wings, an aeroplane in three, leaves. -> things.webp (1024 x 1024, RGBA)"""
import bpy,sys,math,os,numpy as np
from mathutils import Vector
sys.argv=[sys.argv[0],'pass=none']+sys.argv[1:]; D=os.path.dirname(os.path.abspath(__file__))+'/'
src=open(D+'scene.py').read(); exec(src[:src.index('# ── the school')])          # the same card, the same tools
def at(px,py): return (px-512)/100,(512-py)/100
WARM=mat('warm',(.86,.84,.80)); NAVY=mat("navy",(.020,.036,.098)); GOLDP=mat('goldp',(.72,.55,.28)); PALE=[mat(f'pale{i}',(c,c*1.005,c*1.02)) for i,c in enumerate((.70,.78,.86))]
# the medal
cx,cz=at(256,256); cut(circ(cx,cz,2.38,128),.10,GOLDP,.03,bevel=.012); cut(circ(cx,cz,2.24,128),.04,WARM,.02,bevel=.008); cut(circ(cx,cz,2.12,128),-.02,NAVY,.02,bevel=.008); cut(circ(cx,cz,2.00,128),-.045,WARM,.006,[circ(cx,cz,1.965,128)[::-1]],bevel=0)
m=mat('mark',(.90,.88,.83)); T=m.node_tree; o=next(x for x in T.nodes if x.type=='OUTPUT_MATERIAL'); b=next(x for x in T.nodes if x.type=='BSDF_PRINCIPLED'); im_=T.nodes.new('ShaderNodeTexImage'); im_.image=bpy.data.images.load(D+'../dial/medal.png'); im_.image.colorspace_settings.name='Non-Color'; uv=T.nodes.new('ShaderNodeUVMap'); T.links.new(uv.outputs[0],im_.inputs[0]); th=T.nodes.new('ShaderNodeMath'); th.operation='GREATER_THAN'; th.inputs[1].default_value=.5; T.links.new(im_.outputs[0],th.inputs[0]); tr=T.nodes.new('ShaderNodeBsdfTransparent'); mx=T.nodes.new('ShaderNodeMixShader'); T.links.new(th.outputs[0],mx.inputs[0]); T.links.new(tr.outputs[0],mx.inputs[1]); T.links.new(b.outputs[0],mx.inputs[2]); T.links.new(mx.outputs[0],o.inputs[0])
r=1.92; k=r*104/99.6; cutr=.795
for i in range(12):                                                                       # card upon card: the marks stand out a little. Only the inner part of the drawing: the ring is cut above
    n=72; V=[(cx,-.050-i*.0045,cz)]+[(cx+r*cutr*math.cos(t),-.050-i*.0045,cz+r*cutr*math.sin(t)) for t in np.linspace(0,TAU,n,endpoint=False)]; me=bpy.data.meshes.new('mark'); me.from_pydata(V,[],[(0,q+1,(q+1)%n+1) for q in range(n)]); l=me.uv_layers.new(name='uv')
    for q in me.loops: v=V[q.vertex_index]; l.data[q.index].uv=((v[0]-cx)/k/2+.5,(v[2]-cz)/k/2+.5)
    obj('mark',me,m)
# clouds: three sheets each, rounded like cut by hand
def cloud(px,py,w,h,seed):
    r_=np.random.default_rng(seed); cx,cz=at(px,py)
    for j in range(3):
        k=1-.20*j; bumps=[(-.40+.80*i/5+r_.normal()*.02,(.30+.55*math.sin(math.pi*(i+.6)/6.2))*r_.uniform(.85,1.1)) for i in range(6)]; xs=np.linspace(-.5,.5,260); top=np.zeros(260)
        for a,b in bumps: q=1-((xs-a)/(.115+.045*b))**2; top=np.maximum(top,np.sqrt(np.maximum(q,0))*.36*b+b*.44*(q>0))
        on=top>.0; e=np.minimum(1,(.5-np.abs(xs))/.05); top=np.maximum(top,.12)*np.sqrt(np.clip(e,0,1)); P=[(cx+x*w*k+(.05*w*(j-1)),cz-h*.40+z*h*k-.02*j) for x,z in zip(xs,top)]; low=[(cx+x*w*k+(.05*w*(j-1)),cz-h*.40-.07*h*math.sqrt(max(0,min(1,(.5-abs(x))/.06)))-.02*j) for x in xs[::-6]]; cut(P[::-1]+low[::-1],.12-.12*j,PALE[j],.02,bevel=.006)
cloud(768,150,4.4,1.75,2); cloud(768,400,4.0,1.55,5); cloud(256,650,4.3,1.6,9)
# the crane, folded. x forward
def fold(name,V,F,m,loc,th=.012):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],F); o=obj(name,me,m,loc); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; return o
RED=mat('red',(.66,.10,.09))
for i in range(6):
    px,py=512+85+170*(i%3),512+85+170*(i//3); x,z=at(px,py); a=math.radians([-30,-6,20,46,20,-6][i]); a2=a-math.radians([-14,8,14,6,-10,-16][i]); ro=lambda v,al=math.radians(24),be=math.radians(20):(lambda q:(q[0],q[1]*math.cos(be)-q[2]*math.sin(be),q[1]*math.sin(be)+q[2]*math.cos(be)))((v[0]*math.cos(al)+v[1]*math.sin(al),-v[0]*math.sin(al)+v[1]*math.cos(al),v[2]))
    body=[(.34,0,.02),(-.34,0,.02),(0,.10,.10),(0,-.10,.10),(0,0,-.17),(0,0,.17)]; fold('b',[ro(v) for v in body],[(0,2,5),(0,5,3),(1,5,2),(1,3,5),(0,4,2),(0,3,4),(1,2,4),(1,4,3)],WARM,(x,0,z-.05))
    neck=[(.28,0,.03),(.20,0,-.06),(.62,0,.40),(.60,0,.45),(.24,.035,.0),(.24,-.035,.0)]; fold('n',[ro(v) for v in neck],[(0,3,2,4),(1,4,2),(0,5,2,3),(1,2,5)],WARM,(x,0,z-.05)); fold('h',[ro(v) for v in [(.62,0,.40),(.595,0,.455),(.78,0,.35),(.62,.02,.43),(.62,-.02,.43)]],[(0,2,3),(1,3,2),(0,4,2),(1,2,4)],RED,(x,0,z-.05)); fold('t',[ro(v) for v in [(-.26,0,.04),(-.18,0,-.06),(-.74,0,.36),(-.22,.04,0),(-.22,-.04,0)]],[(0,2,3),(1,3,2),(0,4,2),(1,2,4)],WARM,(x,0,z-.05))
    for sg in (-1,1):
        p=lambda x_,l,al,h0=.10,y0=.03:(x_,sg*(y0+l*math.cos(al)),h0+l*math.sin(al)); e1=.40; mid=lambda x_:p(x_,e1,a); q=mid(0); end=(-.10,q[1]+sg*.44*math.cos(a2),q[2]+.44*math.sin(a2)); fold('w',[ro(v) for v in [p(.25,0,a),p(-.25,0,a),(.15,q[1],q[2]),(-.21,q[1],q[2]),end]],[(0,1,3,2),(2,3,4)],WARM,(x,0,z-.05))
# the aeroplane
for i in range(3):
    x,z=at(100+170*i,850); ro=lambda v,al=math.radians(14),be=math.radians([34,18,50][i]):(lambda q:(q[0],q[1]*math.cos(be)-q[2]*math.sin(be),q[1]*math.sin(be)+q[2]*math.cos(be)))((v[0]*math.cos(al)-v[2]*math.sin(al),v[1],v[0]*math.sin(al)+v[2]*math.cos(al)))
    for sg in (-1,1): fold('p',[ro(v) for v in [(.70,0,0),(-.55,0,.02),(-.60,sg*.48,.10),(-.55,sg*.10,.0)]],[(0,3,2)],WARM,(x,0,z)); fold('p',[ro(v) for v in [(.70,0,0),(-.55,sg*.10,0),(-.55,0,-.20)]],[(0,1,2)],WARM,(x,0,z))
# leaves of card: petal, green, maple-red, gold are tinted by the page
for i in range(4):
    x,z=at(560+100*i,930); q=[(0,-.30),(.17,-.12),(.20,.08),(.10,.26),(0,.34 if i else .22),(-.10,.26),(-.20,.08),(-.17,-.12)]; t=.5*i; me=bpy.data.meshes.new('lf'); me.from_pydata([(a*math.cos(t)-b*math.sin(t),-.07+abs(a)*.55,a*math.sin(t)+b*math.cos(t)) for a,b in q]+[(0,-.07,0)],[],[(j,(j+1)%8,8) for j in range(8)]); o=obj('lf',me,WARM,(x,0,z)); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.012
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=10.24; co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); co.location=(0,-12,0); co.rotation_euler=(math.pi/2,0,0); S.camera=co
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; bg=next((x for x in t.nodes if x.type=='BACKGROUND'),None) or t.nodes.new('ShaderNodeBackground')
if not any(x.type=='OUTPUT_WORLD' for x in t.nodes): t.links.new(bg.outputs[0],t.nodes.new('ShaderNodeOutputWorld').inputs[0])
bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.62; l=bpy.data.lights.new('s','SUN'); l.energy=1.75; l.angle=.10; lo=bpy.data.objects.new('s',l); lo.rotation_euler=(math.radians(48),0,math.radians(-32)); S.collection.objects.link(lo)
S.render.film_transparent=True; S.render.engine='CYCLES'; S.cycles.samples=48; S.cycles.use_denoising=True; S.cycles.transparent_max_bounces=24; S.render.resolution_x=S.render.resolution_y=2048; S.render.threads_mode='FIXED'; S.render.threads=4; S.view_settings.view_transform='Raw'; im=S.render.image_settings; im.file_format='OPEN_EXR'; im.color_mode='RGBA'; im.color_depth='16'; S.render.filepath=D+'things.exr'; bpy.ops.render.render(write_still=True)
import OpenEXR
from PIL import Image
c=OpenEXR.File(D+'things.exr').channels(); p=np.nan_to_num(np.asarray(c['RGBA'].pixels,'f4')).reshape(1024,2,1024,2,4).mean((1,3)); a=np.clip(p[...,3],0,1); rgb=np.clip(p[...,:3]/np.maximum(a,1e-3)[...,None],0,1)
from scipy.ndimage import distance_transform_edt as E
ix=E(a<.02,return_distances=False,return_indices=True); rgb=rgb[ix[0],ix[1]]**(1/2.2); Image.fromarray((np.concatenate([rgb,a[...,None]],2)*255+.5).astype('u1'),'RGBA').save(D+'things.webp',quality=90,alpha_quality=95,method=6,exact=True); Image.fromarray(((rgb*a[...,None]+np.array([.55,.68,.78])*(1-a[...,None]))*255).astype('u1')).save(D+'things_look.png'); print(os.path.getsize(D+'things.webp'))
