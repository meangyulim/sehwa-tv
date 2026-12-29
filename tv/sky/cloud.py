# clouds with a body: a block of air, denser and thinner, and three lamps that shine through it: from the upper left, from the upper right, and the whole sky from above. One picture: R left, G right, B sky, A how much is hidden
import numpy as np, sys
from PIL import Image
from scipy.ndimage import zoom, gaussian_filter
from scipy.spatial import cKDTree
name,seed,W,H,kind=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; Dp=176; r=np.random.default_rng(seed)
def value(cell):          # soft noise, cells of so many points
    s=[int(np.ceil(n/cell))+4 for n in (H,W,Dp)]; a=r.random(s).astype(np.float32); return zoom(a,cell,order=1)[:H,:W,:Dp] if cell>=1 else a
def perlin(cell): v=value(cell); return gaussian_filter(v,cell*.33)
def worley(cell):         # round lumps: near a point 1, between them 0
    n=max(8,int(W*H*Dp/cell**3)); p=r.random((n,3))*[H,W,Dp]; q=np.stack(np.meshgrid(np.arange(0,H,2),np.arange(0,W,2),np.arange(0,Dp,2),indexing='ij'),-1).reshape(-1,3); d,_=cKDTree(p).query(q,workers=-1); d=d.reshape(len(range(0,H,2)),len(range(0,W,2)),len(range(0,Dp,2))).astype(np.float32); return np.clip(1-zoom(d,2,order=1)[:H,:W,:Dp]/(cell*.95),0,1)
y,x,z=np.meshgrid(np.arange(H,dtype=np.float32),np.arange(W,dtype=np.float32),np.arange(Dp,dtype=np.float32),indexing='ij'); base=H*.80; WIDE=1.25 if kind=='heap' else 1.9 if kind=='bank' else 1.6
shape=np.full((H,W,Dp),-9,np.float32)
if kind=='heap': lumps=[(W*(.5+.33*(2*r.random()-1)*(.4+.6*r.random())),None) for _ in range(15)]
elif kind=='bank': lumps=[(W*(.10+.80*(i+.5*r.random())/22),None) for i in range(22)]
else: lumps=[(W*(.5+.26*(2*r.random()-1)),None) for _ in range(7)]
for cx,_ in lumps:
    c=1-abs(cx/W-.5)*2; R=H*((.13+.20*r.random())*(.45+.75*c) if kind!='bank' else .07+.13*r.random()); cy=base-R*(.55+r.random()*(1.15*c if kind=='heap' else .5)); cz=Dp*(.5+.22*(2*r.random()-1)); e=1-np.sqrt(((x-cx)/(R*WIDE))**2+((y-cy)/R)**2+((z-cz)/(min(R,Dp*.34)))**2); shape=np.maximum(shape,e*R) if False else np.logaddexp(shape*7,e*7)/7
del x,z
flat=np.clip((base+26*(perlin(44)-.5)-y)/(H*.085),-2,1); del y
w1=worley(46); w2=worley(22); w3=worley(11); p1=perlin(30); p2=perlin(12); p3=perlin(5)
er=.40*(1-w1)+.23*(1-w2)+.05*(1-w3)+.42*p1+.24*p2+.13*p3; del w1,w2,w3,p1,p2,p3
D=np.clip((shape*1.0+.66-er)*2.1,0,1)*np.clip(flat*.7+.45,0,1); del shape,er,flat
for ax in (0,1): 
    n=D.shape[ax]; f=np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/(n*.05),0,1).astype(np.float32); D*=f[:,None,None] if ax==0 else f[None,:,None]
SG=.05
def lamp(dx,sig):        # downwards through the block, so many points sideways at each step
    L=np.empty_like(D); cur=np.ones((W,Dp),np.float32)
    for j in range(H):
        L[j]=cur; cur=cur*np.exp(-sig*D[j]); 
        if dx: k=int(np.floor((j+1)*dx))-int(np.floor(j*dx)); cur=np.roll(cur,k,0) if k else cur
        if dx and k>0: cur[:k]=1
        if dx and k<0: cur[k:]=1
        if j%3==0: cur=gaussian_filter(cur,.8)
    return L
def light(dx): return .50*lamp(dx,SG*.8)+.30*lamp(dx,SG*.25)+.20*lamp(dx,SG*.06)
T=np.exp(-SG*1.6*np.cumsum(D,2)); T=np.concatenate([np.ones((H,W,1),np.float32),T[...,:-1]],2); a=(1-np.exp(-SG*1.6*D))*T; al=a.sum(2)
out=np.zeros((H,W,4),np.float32); out[...,3]=al
for i,dx in enumerate((.9,-.9)): out[...,i]=(light(dx)*a).sum(2)/np.maximum(al,1e-4)
amb=.5*lamp(0,SG*.35)+.5*lamp(0,SG*.10); h=np.linspace(1,.62,H,dtype=np.float32)[:,None,None]; out[...,2]=(amb*h*a).sum(2)/np.maximum(al,1e-4)
for i in range(3): out[...,i]=np.where(al>.004,out[...,i],out[...,i].max()*.6)
print(name,'alpha',round(float(al.max()),2),[round(float(np.percentile(out[...,i][al>.3],q)),2) for i in range(3) for q in (5,50,95)])
Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8),'RGBA').save(f'raw/{name}.png')
