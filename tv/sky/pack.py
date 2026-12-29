import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
O='../../themes/sky/'
P={'c1':(0,0),'c3':(640,0),'c2':(1216,0),'c6':(0,288),'c4':(640,288),'c5':(1024,288)}; L=np.zeros((512,2048,3),np.float32); A=np.zeros((512,2048),np.float32)
for n,(x,y) in P.items():
    a=np.asarray(Image.open(f'raw/{n}.png')).astype(np.float32)/255; al=a[...,3]; w=al+1e-5; c=a[...,:3]; f=c.copy()          # the light goes on past the edge of the cloud
    for s in (3,8,24,70):
        b=np.stack([gaussian_filter(c[...,i]*w,s)/gaussian_filter(w,s) for i in range(3)],-1); k=np.clip(gaussian_filter(w,s)*8,0,1)[...,None] if s<70 else 1; m=(al<.02)[...,None]; f=np.where(m&(f==c),b*1.,f) if s==3 else f
    h,wd=al.shape; al=np.where(al<.012,0,al); L[y:y+h,x:x+wd]=f; A[y:y+h,x:x+wd]=al
sv=lambda a,n,q: Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(O+n,quality=q,method=6)
sv(L,'cloud.webp',86); sv(A,'cloud-a.webp',90)
for a,b,q in (('land_rgb','land.webp',90),('land_a','land-a.webp',92),('mw','milky.webp',88),('moonface','moon.webp',88)): Image.open(f'raw/{a}.png').save(O+b,quality=q,method=6)
# noise that repeats without a seam: R soft lumps, G long threads for the high clouds, B fine grain
N=512
def tile(f,k): 
    v=np.random.default_rng(k).random((f[1],f[0])).astype(np.float32); y,x=np.mgrid[0:N,0:N]; return map_coordinates(v,[y/N*f[1],x/N*f[0]],order=3,mode='grid-wrap')
R=sum(tile((4*2**i,4*2**i),i)*.55**i for i in range(6)); wx=tile((4,4),20)-.5; wy=tile((5,5),21)-.5
G=sum(tile((3*2**i,14*2**i),40+i)*.6**i for i in range(5)); y,x=np.mgrid[0:N,0:N]; G=map_coordinates(G,[y+70*wy,x+90*wx],order=1,mode='grid-wrap'); B=sum(tile((24*2**i,24*2**i),60+i)*.6**i for i in range(4))
n=np.stack([(q-np.percentile(q,1))/(np.percentile(q,99)-np.percentile(q,1)) for q in (R,G,B)],-1); Image.fromarray((np.clip(n,0,1)*255).astype(np.uint8)).save(O+'noise.webp',quality=90,method=6)
