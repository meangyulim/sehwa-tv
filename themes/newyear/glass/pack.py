import json, sys, math, os
import numpy as np
from PIL import Image, ImageFilter
B='glass/bake/'; P=json.load(open(B+'parts.json')); meta=[p for p in P if p['name']=='meta'][0]; P=[p for p in P if p['name']!='meta']
def shelf(items, W, gap=3):                                    # items: (key, w, h) -> places
    items=sorted(items,key=lambda t:-t[2]); x=y=0; row=0; out={}
    for k,w,h in items:
        if x+w>W: x=0; y+=row+gap; row=0
        out[k]=(x,y,w,h); x+=w+gap; row=max(row,h)
    return out, y+row
load=lambda f: np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255
frames=[]; 
for p in P:
    for k in range(len(p['angles'])):
        a=load(f"{B}{p['name']}_{k:02d}_a.png"); b=load(f"{B}{p['name']}_{k:02d}_b.png"); L=np.median(np.concatenate([a[:3].reshape(-1,3),a[-3:].reshape(-1,3)]),axis=0); T=np.clip((a-b)/L,0,1); R=np.clip(b,0,1); frames.append(((p['name'],k),T,R))
W=4096; places,H=shelf([(k,T.shape[1],T.shape[0]) for k,T,R in frames],W); print('atlas',W,H,'wall seen as',L)
HH=int(math.ceil(H/2/8)*8)
t=np.ones((H,W,3),np.float32); r=np.zeros((H,W,3),np.float32)
for k,T,R in frames: x,y,w,h=places[k]; t[y:y+h,x:x+w]=T; r[y:y+h,x:x+w]=R
os.makedirs('glass/out',exist_ok=True)
for n,m,q in (('glass',t,88),('shine',r,84)): Image.fromarray((m*255+.5).astype(np.uint8)).save(f'glass/out/{n}.webp',quality=q,method=6)
# light on the wall
lp=[(p['name'],np.asarray(Image.open(f"glass/light/{p['name']}.png")).astype(np.float32)) for p in P]; print(lp[0][1].dtype,lp[0][1].max(),lp[0][1].shape)
def blur(m,s):
    k=np.exp(-np.arange(-6,7)**2/(2*s*s)); k/=k.sum(); m=np.pad(m,((6,6),(6,6),(0,0)),mode='edge'); m=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),0,m); return np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),1,m)
amb=np.array([.105,.120,.150]); out=[]
for n,m in lp:
    m=m[...,:3]; m=m/(65535 if m.max()>300 else 255)/.7; m=blur(m,1.7); m=1-(1-m)*(.74 if n=='frame' else 1); m=((amb+(1-amb)*m)**(1/2.2)); out.append((n,np.clip(m/1.15,0,1)))
lw=2048; lplaces,lh=shelf([(n,m.shape[1],m.shape[0]) for n,m in out],lw); L=np.full((lh,lw,3),1/1.15,np.float32)
for n,m in out: x,y,w,h=lplaces[n]; L[y:y+h,x:x+w]=m
Image.fromarray((L*255+.5).astype(np.uint8)).save('glass/out/light.webp',quality=92,method=6); print('light',lw,lh)
q=lambda v: round(v,4)
data=dict(atlas=[W,H],wall=[lw,lh],K=q(meta['K']),far=meta['ZC'],hang=meta['DIST'],lamp=[q(v) for v in meta['LAMP']],at=[q(v) for v in meta['C']],legs=[[q(v) for v in l] for l in meta['legs']],top=meta['top'],parts=[dict(n=p['name'],j=[q(v) for v in p['joint']],a=q(p['axis']),q=[p['angles'][0],(p['angles'][1]-p['angles'][0]) if len(p['angles'])>1 else 1],m=[q(v) for v in p['mid']],s=[q(v) for v in p['size']],f=[list(places[(p['name'],k)]) for k in range(len(p['angles']))],l=list(lplaces[p['name']])) for p in P])
open('glass/out/parts.json','w').write(json.dumps(data,separators=(',',':'))); print(os.popen('ls -la glass/out').read())
