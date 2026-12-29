# the ground as it is seen from the school towards the south, from the north-east round to the north-west: for every point of the picture which way the slope faces, how far it is, and whether there is ground
import numpy as np, math, os, sys
from PIL import Image
from scipy.ndimage import gaussian_filter
sys.argv=['x']; Z=12; LAT,LON=37.5020,126.9910; D='dem'
n=2**Z; tx=(LON+180)/360*n; ty=(1-math.asinh(math.tan(math.radians(LAT)))/math.pi)/2*n
fs=[f[:-4].split('_') for f in os.listdir(D) if f.endswith('.png')]; xs=sorted({int(a) for a,b in fs}); ys=sorted({int(b) for a,b in fs})
def rd(x,y): a=np.asarray(Image.open(f'{D}/{x}_{y}.png').convert('RGB')).astype(np.float32); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
H=np.vstack([np.hstack([rd(x,y) for x in xs]) for y in ys]); H=np.maximum(H,0)
m=156543.03392*math.cos(math.radians(LAT))/2**Z; X=(tx-xs[0])*256; Y=(ty-ys[0])*256
S=gaussian_filter(H,1.5); gy,gx=np.gradient(S,m)              # gx: rises to the east, gy: rises to the south
def at(F,px,py):
    px=np.clip(px,0,F.shape[1]-2); py=np.clip(py,0,F.shape[0]-2); i=px.astype(int); j=py.astype(int); a=px-i; b=py-j
    return (F[j,i]*(1-a)+F[j,i+1]*a)*(1-b)+(F[j+1,i]*(1-a)+F[j+1,i+1]*a)*b
W,HH=2048,512; SPAN=252.; LOW,TOP=-.9,5.3                    # degrees
az=(np.arange(W)+.5)/W*SPAN+180-SPAN/2; alt=TOP-(np.arange(HH)+.5)/HH*(TOP-LOW)
dist=np.concatenate([np.arange(700,5000,12),np.arange(5000,14000,20),np.arange(14000,43000,50)]).astype(np.float32); eye=float(at(H,np.array([X]),np.array([Y]))[0])+25
out=np.zeros((HH,W,4),np.float32); far=np.zeros((HH,W),np.float32)
for k,q in enumerate(az):
    r=math.radians(q); px=X+dist*math.sin(r)/m; py=Y-dist*math.cos(r)/m; e=at(S,px,py); a=np.degrees(np.arctan2(e-eye-dist**2/(2*6371000)*.87,dist)); top=np.maximum.accumulate(a)
    i=np.searchsorted(top,alt); ok=i<len(dist); i=np.minimum(i,len(dist)-1); far[:,k]=np.where(ok,dist[i],0); sx=at(gx,px[i],py[i]); sy=at(gy,px[i],py[i])
    # the slope across the view (falls to the right: lit from the right) and towards the eye
    across=sx*math.cos(r)*1+sy*math.sin(r); out[:,k,0]=-(sx*(-math.cos(r))-sy*(math.sin(r)))*-1; out[:,k,1]=np.hypot(sx,sy); out[:,k,3]=ok
    out[:,k,0]=sx*(-math.cos(r))+sy*(-math.sin(r))           # how much it rises towards the right hand (west when looking south)
np.savez_compressed('land.npz',far=far,right=out[...,0],steep=out[...,1],ok=out[...,3],alt=alt,az=az)
lum=np.where(far>0,np.clip(.5-out[...,0]*1.2,0,1),1); hz=np.exp(-far/9000); pic=np.where(far>0,lum*hz*.8+(1-hz)*.85,1)
Image.fromarray((pic*255).astype(np.uint8)).resize((2048,224*2)).save('out/land.png')
print('distances',[int(x) for x in np.percentile(far[far>0],[0,10,50,90,100])])
# for the screen, half as high again: R how much the slope rises to the right, G how steep, B how far, A ground
def half(a,w=None):
    b=a.reshape(HH//2,2,W); 
    if w is None: return b.mean(1)
    c=w.reshape(HH//2,2,W); return (b*c).sum(1)/np.maximum(c.sum(1),1e-6)
ok=(far>0).astype(np.float32); A=half(ok); R=half(out[...,0],ok); G=half(out[...,1],ok); B=half(np.sqrt(np.clip(far/43000,0,1)),ok)
# above the edge the colours go on, so the edge never mixes with nothing
for a in (R,G,B):
    for k in range(W):
        i=np.argmax(A[:,k]>0); a[:i,k]=a[i,k]
a=np.stack([np.clip(.5+R*.9,0,1),np.clip(G*1.1,0,1),B],-1); Image.fromarray((a*255).astype(np.uint8)).save('raw/land_rgb.png'); Image.fromarray((A*255).astype(np.uint8)).save('raw/land_a.png'); print('land',a.shape,a.reshape(-1,3).min(0),a.reshape(-1,3).max(0))
