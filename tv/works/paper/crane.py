"""Folded and cut paper that moves: the emblem as a medal on threads, three clouds, a crane in six positions of its wings, an aeroplane in three, leaves. -> things.webp (1024 x 1024, RGBA)"""
import bpy,sys,math,os,numpy as np
from mathutils import Vector
sys.argv=[sys.argv[0],'pass=none']+sys.argv[1:]; D=os.path.dirname(os.path.abspath(__file__))+'/'
src=open(D+'scene.py').read(); exec(src[:src.index('# ── the school')])          # the same card, the same tools
def at(px,py): return (px-512)/100,(512-py)/100
WARM=mat('warm',(.86,.84,.80)); NAVY=mat("navy",(.020,.036,.098)); GOLDP=mat('goldp',(.72,.55,.28)); PALE=[mat(f'pale{i}',(c,c*1.005,c*1.02)) for i,c in enumerate((.70,.78,.86))]
# the crane, folded. x forward
def fold(name,V,F,m,loc,th=.012):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],F); o=obj(name,me,m,loc); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; return o
RED=mat('red',(.66,.10,.09))
for i in range(24):
    px,py=102+204*(i%5),102+204*(i//5); x,z=at(px,py); x-=.02; z+=.02; w_=i/24*TAU; a=math.radians(9-35*math.cos(w_)); a2=a-math.radians(20*math.sin(w_)-4); k_=1.12; ro=lambda v,al=math.radians(24),be=math.radians(20):(lambda q:(k_*q[0],k_*(q[1]*math.cos(be)-q[2]*math.sin(be)),k_*(q[1]*math.sin(be)+q[2]*math.cos(be))))((v[0]*math.cos(al)+v[1]*math.sin(al),-v[0]*math.sin(al)+v[1]*math.cos(al),v[2]))
    body=[(.34,0,.02),(-.34,0,.02),(0,.10,.10),(0,-.10,.10),(0,0,-.17),(0,0,.17)]; fold('b',[ro(v) for v in body],[(0,2,5),(0,5,3),(1,5,2),(1,3,5),(0,4,2),(0,3,4),(1,2,4),(1,4,3)],WARM,(x,0,z-.05))
    neck=[(.28,0,.03),(.20,0,-.06),(.62,0,.40),(.60,0,.45),(.24,.035,.0),(.24,-.035,.0)]; fold('n',[ro(v) for v in neck],[(0,3,2,4),(1,4,2),(0,5,2,3),(1,2,5)],WARM,(x,0,z-.05)); fold('h',[ro(v) for v in [(.62,0,.40),(.595,0,.455),(.78,0,.35),(.62,.02,.43),(.62,-.02,.43)]],[(0,2,3),(1,3,2),(0,4,2),(1,2,4)],RED,(x,0,z-.05)); fold('t',[ro(v) for v in [(-.26,0,.04),(-.18,0,-.06),(-.74,0,.36),(-.22,.04,0),(-.22,-.04,0)]],[(0,2,3),(1,3,2),(0,4,2),(1,2,4)],WARM,(x,0,z-.05))
    for sg in (-1,1):
        p=lambda x_,l,al,h0=.10,y0=.03:(x_,sg*(y0+l*math.cos(al)),h0+l*math.sin(al)); e1=.40; mid=lambda x_:p(x_,e1,a); q=mid(0); end=(-.10,q[1]+sg*.44*math.cos(a2),q[2]+.44*math.sin(a2)); fold('w',[ro(v) for v in [p(.25,0,a),p(-.25,0,a),(.15,q[1],q[2]),(-.21,q[1],q[2]),end]],[(0,1,3,2),(2,3,4)],WARM,(x,0,z-.05))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=10.24; co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); co.location=(0,-12,0); co.rotation_euler=(math.pi/2,0,0); S.camera=co
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; bg=next((x for x in t.nodes if x.type=='BACKGROUND'),None) or t.nodes.new('ShaderNodeBackground')
if not any(x.type=='OUTPUT_WORLD' for x in t.nodes): t.links.new(bg.outputs[0],t.nodes.new('ShaderNodeOutputWorld').inputs[0])
bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.62; l=bpy.data.lights.new('s','SUN'); l.energy=1.75; l.angle=.10; lo=bpy.data.objects.new('s',l); lo.rotation_euler=(math.radians(48),0,math.radians(-32)); S.collection.objects.link(lo)
S.render.film_transparent=True; S.render.engine='CYCLES'; S.cycles.samples=48; S.cycles.use_denoising=True; S.cycles.transparent_max_bounces=24; S.render.resolution_x=S.render.resolution_y=2048; S.render.threads_mode='FIXED'; S.render.threads=4; S.view_settings.view_transform='Raw'; im=S.render.image_settings; im.file_format='OPEN_EXR'; im.color_mode='RGBA'; im.color_depth='16'; S.render.filepath=D+'crane.exr'; bpy.ops.render.render(write_still=True)
import OpenEXR
from PIL import Image
c=OpenEXR.File(D+'crane.exr').channels(); p=np.nan_to_num(np.asarray(c['RGBA'].pixels,'f4')).reshape(1024,2,1024,2,4).mean((1,3)); a=np.clip(p[...,3],0,1); rgb=np.clip(p[...,:3]/np.maximum(a,1e-3)[...,None],0,1)
from scipy.ndimage import distance_transform_edt as E
ix=E(a<.02,return_distances=False,return_indices=True); rgb=rgb[ix[0],ix[1]]**(1/2.2); Image.fromarray((np.concatenate([rgb,a[...,None]],2)*255+.5).astype('u1'),'RGBA').save(D+'crane.webp',quality=90,alpha_quality=95,method=6,exact=True); Image.fromarray(((rgb*a[...,None]+np.array([.55,.68,.78])*(1-a[...,None]))*255).astype('u1')).save(D+'crane_look.png'); print(os.path.getsize(D+'crane.webp'))
