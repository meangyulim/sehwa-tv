"""The bottom of the pond: some thousand pebbles, laid by hand in the middle as the school emblem. floor.py [height=1296] [spp=64] -> floor.exr, floor.webp. 1 unit = 100 pixels on a picture 1080 high; the emblem at (0,480), radius 225"""
import bpy,sys,math,os,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))+'/'; A=dict(x.split('=') for x in sys.argv[1:]); H=int(A.get('h',1296)); W=round(H*2816/1296); spp=int(A.get('spp',64)); R=np.random.default_rng(12)
EX,EY,ER=0,480,225; hw,hh=1080*2816/1296/2,540
# where the light stones of the emblem lie
n=ER*2+60; E=np.asarray(Image.open(D+'../dial/medal.png').convert('L').resize((round(2*ER*2*104/99.6),)*2,Image.LANCZOS)).astype('f4')/255; m=E.shape[0]; yy,xx=np.mgrid[0:m,0:m]; rr=np.hypot(xx-m/2,yy-m/2)/2; light=(E>.5)&(rr<ER*.80); light|=np.abs(rr-ER*.955)<ER*.055; light|=np.abs(rr-ER*.835)<ER*.013; disc=rr<ER*1.015
st=[]   # x,y,angle,a,b,kind
def pack(mask,cell,kind,it=14,jit=.0):
    ys,xs=np.nonzero(mask); px=xs/2-m/4+EX; py=ys/2-m/4+EY; k=max(1,int(len(xs)/4/cell**2)); i=R.choice(len(xs),k,False); sx,sy=px[i].copy(),py[i].copy()
    for _ in range(it): j=cKDTree(np.stack([sx,sy],1)).query(np.stack([px,py],1))[1]; c=np.maximum(np.bincount(j,minlength=k),1); sx=np.bincount(j,px,k)/c; sy=np.bincount(j,py,k)/c
    j=cKDTree(np.stack([sx,sy],1)).query(np.stack([px,py],1))[1]; c=np.maximum(np.bincount(j,minlength=k),1); dx,dy=px-sx[j],py-sy[j]; xx_,yy_,xy=np.bincount(j,dx*dx,k)/c,np.bincount(j,dy*dy,k)/c,np.bincount(j,dx*dy,k)/c
    for q in range(k):
        w,v=np.linalg.eigh([[xx_[q],xy[q]],[xy[q],yy_[q]]]); a,b=2.0*math.sqrt(max(w[1],.4)),2.0*math.sqrt(max(w[0],.4)); st.append((sx[q],sy[q],math.atan2(v[1,1],v[0,1]),a*1.0,b*1.0,kind))
name=light.copy(); name[:int(m*.66)]=False; name&=(rr<ER*.80); book=light&~name; ringo=np.abs(rr-ER*.955)<ER*.055; ringi=np.abs(rr-ER*.835)<ER*.013; body=book&~ringo&~ringi
pack(name,6.2,1,20); pack(body,11.5,1,16); pack(ringo,12.5,1,18); pack(ringi,6.0,1,20); near=disc&~light; pack(near,10.,2,12)
# around it: any stone the river brought, big ones first
P=[]; r=[]; N=0; X=np.zeros((0,2)); RR=np.zeros(0)
for size,tries in ((46,500),(36,900),(28,1800),(21,4200),(15,9000),(10.5,16000),(7.5,16000)):
    q=np.stack([R.uniform(-hw-30,hw+30,tries),R.uniform(-30,1110,tries)],1); s=size*R.uniform(.86,1.16,tries); s=s*np.where(np.hypot(q[:,0]-EX,q[:,1]-EY)<ER+120,.80,1); ok=np.hypot(q[:,0]-EX,q[:,1]-EY)>ER*1.02+s*.8; q,s=q[ok],s[ok]
    for a,b in zip(q,s):
        if len(P):
            d=np.hypot(X[:N,0]-a[0],X[:N,1]-a[1])
            if (d<(RR[:N]+b)*.90).any(): continue
        P.append(a); r.append(b); N+=1
        if N>len(X): X=np.concatenate([X,np.zeros((4000,2))]); RR=np.concatenate([RR,np.zeros(4000)])
        X[N-1]=a; RR[N-1]=b
    print(size,N,flush=True)
for a,b in zip(P,r): e=R.uniform(1.0,1.42); st.append((a[0],a[1],R.uniform(0,math.pi),b*math.sqrt(e),b/math.sqrt(e),0))
# a second bed under them fills the gaps
for a in np.stack([R.uniform(-hw,hw,5200),R.uniform(0,1080,5200)],1): b=R.uniform(8,17); st.append((a[0],a[1],R.uniform(0,3.1),b*1.15,b*.9,3))
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
from mathutils import noise
forms=[]
for k in range(12):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1); o=bpy.context.object; me=o.data; ex=R.uniform(2.1,3.1)
    for v in me.vertices:
        c=v.co.copy(); p=abs(c.x)**ex+abs(c.y)**ex; f=1+.14*noise.noise(c*1.1+Vector((k*7,0,0)))+.05*noise.noise(c*2.6+Vector((0,k*5,0))); v.co=c*f; rxy=math.hypot(v.co.x,v.co.y); v.co.z=math.copysign(abs(v.co.z)**.80,v.co.z)
    me.shade_smooth(); forms.append(me); bpy.data.objects.remove(o)
M=bpy.data.materials.new('stone'); M.use_nodes=True; T=M.node_tree; b=T.nodes.get('Principled BSDF') or next(x for x in T.nodes if x.type=='BSDF_PRINCIPLED'); L=T.links.new; add=T.nodes.new
oi=add('ShaderNodeObjectInfo'); tc=add('ShaderNodeTexCoord'); va=add('ShaderNodeVectorMath'); va.operation='ADD'; L(tc.outputs['Object'],va.inputs[0]); cr=add('ShaderNodeCombineXYZ'); mu=add('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=90; L(oi.outputs['Random'],mu.inputs[0]); L(mu.outputs[0],cr.inputs[0]); L(cr.outputs[0],va.inputs[1])
def ns(sc,de,lo,hi,a,b_):
    x=add('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=sc; x.inputs['Detail'].default_value=de; L(va.outputs[0],x.inputs['Vector']); r=add('ShaderNodeMapRange'); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; r.inputs[3].default_value=a; r.inputs[4].default_value=b_; L(x.outputs[0],r.inputs[0]); return r.outputs[0]
wv=add('ShaderNodeTexWave'); wv.inputs['Scale'].default_value=.30; wv.inputs['Distortion'].default_value=5.5; wv.inputs['Detail'].default_value=3; L(va.outputs[0],wv.inputs['Vector']); vr=add('ShaderNodeMapRange'); vr.inputs[1].default_value=.90; vr.inputs[2].default_value=.99; vr.inputs[3].default_value=1; vr.inputs[4].default_value=1.55; L(wv.outputs[1],vr.inputs[0])
m1=add('ShaderNodeMath'); m1.operation='MULTIPLY'; L(ns(1.3,4,.3,.7,.74,1.22),m1.inputs[0]); L(ns(17,3,.35,.65,.82,1.14),m1.inputs[1]); m2=add('ShaderNodeMath'); m2.operation='MULTIPLY'; L(m1.outputs[0],m2.inputs[0]); fr=add('ShaderNodeMath'); fr.operation='FRACT'; m3=add('ShaderNodeMath'); m3.operation='MULTIPLY'; m3.inputs[1].default_value=37.3; L(oi.outputs['Random'],m3.inputs[0]); L(m3.outputs[0],fr.inputs[0]); th=add('ShaderNodeMath'); th.operation='LESS_THAN'; th.inputs[1].default_value=.22; L(fr.outputs[0],th.inputs[0]); lp=add('ShaderNodeMapRange'); L(th.outputs[0],lp.inputs[0]); lp.inputs[3].default_value=1; L(vr.outputs[0],lp.inputs[4]); L(lp.outputs[0],m2.inputs[1])
sc=add('ShaderNodeVectorMath'); sc.operation='SCALE'; L(oi.outputs['Color'],sc.inputs[0]); L(m2.outputs[0],sc.inputs['Scale']); L(sc.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.55; b.inputs['Specular IOR Level'].default_value=.25
for f in forms: f.materials.append(M)
pal=np.array([[.20,.21,.20],[.13,.15,.155],[.27,.25,.21],[.33,.31,.27],[.17,.19,.165],[.22,.18,.14],[.10,.115,.125],[.36,.35,.33],[.24,.255,.235]])
for i,(x,y,a,p,q,kind) in enumerate(st):
    o=bpy.data.objects.new('s',forms[R.integers(12)]); S.collection.objects.link(o); z={0:0,1:.030,2:-.005,3:-.17}[kind]; flat={0:.50,1:.52,2:.50,3:.5}[kind]; o.scale=(p/100,q/100,min(p,q)/100*flat); o.location=(x/100,(540-y)/100,z+R.uniform(-.02,.02)*(kind==0)); o.rotation_euler=(R.normal()*.10*(kind in(0,3)),R.normal()*.10*(kind in(0,3)),-a)
    if kind==1: c=np.array([.80,.79,.74])*R.uniform(.88,1.05)
    elif kind==2: c=np.array([.060,.082,.098])*R.uniform(.7,1.4)
    else: c=pal[R.choice(9,p=[.16,.16,.12,.06,.15,.07,.13,.03,.12])]*R.uniform(.72,1.18)*(.6 if kind==3 else 1)
    o.color=(*c,1)
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.32)); g=bpy.context.object; gm=bpy.data.materials.new('sand'); gm.use_nodes=True; next(x for x in gm.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=(.09,.085,.07,1); g.data.materials.append(gm)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=2*hw/100; co=bpy.data.objects.new('c',cam); co.location=(0,0,10); S.collection.objects.link(co); S.camera=co
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; bg=next((x for x in t.nodes if x.type=='BACKGROUND'),None) or t.nodes.new('ShaderNodeBackground')
if not any(x.type=='OUTPUT_WORLD' for x in t.nodes): t.links.new(bg.outputs[0],t.nodes.new('ShaderNodeOutputWorld').inputs[0])
bg.inputs[0].default_value=(.86,.95,1,1); bg.inputs[1].default_value=.62
l=bpy.data.lights.new('s','SUN'); l.energy=2.3; l.angle=.32; l.color=(1,.97,.9); lo=bpy.data.objects.new('s',l); lo.rotation_euler=(math.radians(34),math.radians(-30),0); S.collection.objects.link(lo)
S.render.engine='CYCLES'; S.cycles.samples=spp; S.cycles.use_denoising=True; S.cycles.max_bounces=4; S.render.resolution_x=W; S.render.resolution_y=H; S.render.threads_mode='FIXED'; S.render.threads=4; S.view_settings.view_transform='Raw'
im=S.render.image_settings; im.file_format='OPEN_EXR'; im.color_depth='16'; S.render.filepath=D+'floor.exr'; bpy.ops.render.render(write_still=True)
import OpenEXR
f=OpenEXR.File(D+'floor.exr'); ch=f.channels(); px=ch['RGBA'].pixels[...,:3] if 'RGBA' in ch else (ch['RGB'].pixels if 'RGB' in ch else np.stack([ch[c].pixels for c in 'RGB'],-1)); px=np.clip(np.nan_to_num(np.asarray(px,'f4')),0,1)**(1/2.2); Image.fromarray((px*255+.5).astype('u1')).save(D+'floor.webp',quality=82,method=6); Image.fromarray((px*255+.5).astype('u1')).save(D+'floor.png'); print(len(st),os.path.getsize(D+'floor.webp'),px.mean())
